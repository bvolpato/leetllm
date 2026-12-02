"""The patient: Kokoro-82M, the voice of these films, and all that the experiments share. Everything that makes sound runs on
the CPU. The model has a little noise of its own: two takes of one text by the same numbers differ by about -20 dB, with the same
words, the same length and the same marks (facts-review.md). The weights have none: only the coins are random, with seeds.

A tray is one weight matrix, written so that a row is one sum and the columns are what it sums. A comb has 2**bits slots that
are equally far apart. Its spacing is set by the value that is furthest from zero among the sliders under it, as in the format
Q4_0 of llama.cpp: step = that value / -2**(bits-1), code = round(value / step), from -2**(bits-1) to 2**(bits-1) - 1."""
import os
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1"); os.environ.setdefault("HF_HUB_OFFLINE", "1")
import json, re, sys, time, warnings
from pathlib import Path
import numpy as np, torch, torch.nn as nn
warnings.filterwarnings("ignore")
from kokoro import KModel, KPipeline
torch.set_grad_enabled(False); torch.set_num_threads(6)

HERE = Path(__file__).parent
TEXTS = ["Two plus two is four, and the capital of France is Paris.",
         "The voice you are listening to is a machine, and there is nobody at this microphone.",
         "Every evening the old ferry crosses the river with seven passengers and one sleeping dog.",
         "Please remember to close the window before the storm arrives from the north."]
# For the method that needs to see what comes through: the first list of the Harvard sentences (IEEE, 1969). None is in TEXTS.
PRACTICE = ["The birch canoe slid on the smooth planks.", "Glue the sheet to the dark blue background.", "It's easy to tell the depth of a well.",
            "These days a chicken leg is a rare dish.", "Rice is often served in round bowls.", "The juice of lemons makes fine punch.",
            "The box was thrown beside the parked truck.", "The hogs were fed chopped corn and garbage.", "Four hours of steady work faced us.",
            "A large size in stockings is hard to sell."]


def load():
    """The voice model. The weight norm is folded, so that a weight is one number and not a product of two."""
    model = KModel(repo_id="hexgrad/Kokoro-82M").eval()
    for mod in model.modules():
        if hasattr(mod, "weight_g") and hasattr(mod, "weight_v"): torch.nn.utils.remove_weight_norm(mod)
    return model


_pipe = None
def pipe():
    global _pipe
    if _pipe is None: _pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", model=False)
    return _pipe


def phonemes(text): return " ".join(r.phonemes for r in pipe()(text, voice="af_heart"))


def say(model, ph, speed=1.1):
    voice = pipe().load_voice("af_heart")
    out = model(ph, voice[len(ph) - 1], speed, return_output=True)
    return np.nan_to_num(out.audio.numpy()), out.pred_dur.numpy()


def trays(model):
    """name -> (to a matrix, back). 205 of them. Left alone: biases, the gains of norms, and the 'alpha' of the snake
    activations, which divide, so a zero there is no number at all. They are 2 numbers in a thousand."""
    out = {}
    for mn, mod in model.named_modules():
        for pn, p in mod.named_parameters(recurse=False):
            n = f"{mn}.{pn}" if mn else pn
            if p.dim() < 2 or "alpha" in n: continue
            if isinstance(mod, nn.ConvTranspose1d) and mod.groups == 1:
                s, (i, o, k) = mod.stride[0], p.shape; m = k // s
                out[n] = (lambda w, i=i, o=o, s=s, m=m: w.reshape(i, o, m, s).permute(1, 3, 0, 2).reshape(o * s, i * m),
                          lambda x, i=i, o=o, s=s, m=m: x.reshape(o, s, i, m).permute(2, 0, 3, 1).reshape(i, o, m * s))
            else:
                out[n] = (lambda w: w.reshape(w.shape[0], -1), lambda x, sh=p.shape: x.reshape(sh))
    return out


def step(x, bits):
    """x: rows x sliders under one comb. The distance between two slots, with a sign."""
    far = x.gather(-1, x.abs().argmax(-1, keepdim=True)) / -2 ** (bits - 1)
    return torch.where(far == 0, torch.ones_like(far), far)


def slot(x, d, bits): return torch.round(x / d).clamp(-2 ** (bits - 1), 2 ** (bits - 1) - 1) * d


def nearest(W, bits, comb):
    """Each slider into the nearest slot. comb: sliders under one comb, along a row. 0: one comb for the tray."""
    if comb == 0: return slot(W, step(W.reshape(1, -1), bits), bits)
    out = torch.empty_like(W)
    for a in range(0, W.shape[1], comb):
        x = W[:, a:a + comb]; out[:, a:a + comb] = slot(x, step(x, bits), bits)
    return out


def on_purpose(W, H, bits, comb, damp=0.01):
    """GPTQ (Frantar and others, 2022). Column after column: put it in a slot, then move the columns that are still free so
    that the sum comes out right again for what came through. H: the sum of x times x over what came through."""
    dev = "cpu"
    H = H.double(); dead = H.diagonal() == 0; H.diagonal()[dead] = 1
    H.diagonal().add_(damp * H.diagonal().mean())
    U = torch.linalg.cholesky(torch.cholesky_inverse(torch.linalg.cholesky(H)), upper=True)
    U = (U / U.diagonal()[:, None]).float().to(dev)
    W = W.float().to(dev).clone(); R, C = W.shape; out = torch.empty_like(W); B = 128
    for b in range(0, C, B):
        e = min(b + B, C); err = torch.empty(R, e - b, device=dev); Wb = W[:, b:e].clone(); Ub = U[b:e, b:e]
        for j in range(e - b):
            c = b + j
            if c % comb == 0: d = step(Wb[:, j:j + comb], bits)
            w = Wb[:, j:j + 1]; q = slot(w, d, bits); out[:, c:c + 1] = q; er = w - q
            Wb[:, j:] -= er @ Ub[j:j + 1, j:]; err[:, j:j + 1] = er
        if e < C: W[:, e:] -= err @ U[b:e, e:]
    return out.cpu()


def gaps(w, q):
    """The gap d of a comb with four slots, read back from the slots in use, -2d, -d, 0 and d. w: the marks, q: where the
    sliders are. Where that leaves two answers (3 sliders in 10,000), the gap of the plain comb decides."""
    d0 = step(w, 2); m = q.abs()
    lo = torch.where(m > 1e-9, m, torch.full_like(m, float("inf"))).amin(-1, keepdim=True); hi = m.amax(-1, keepdim=True)
    two = hi > 1.5 * lo; pos, neg = (q > 1e-9).any(-1, keepdim=True), (q < -1e-9).any(-1, keepdim=True)
    big = torch.where(m > 1.5 * lo, q, torch.zeros_like(q)).sum(-1, keepdim=True)
    mag = torch.where(two, lo, torch.where(pos & neg, lo, torch.where((lo - d0.abs()).abs() < (lo / 2 - d0.abs()).abs(), lo, lo / 2)))
    sign = torch.where(two, -big.sign(), torch.where(~(pos & neg) & (mag < 0.75 * lo), -q.sum(-1, keepdim=True).sign(), d0.sign()))
    return torch.where(torch.isfinite(mag) & (mag > 0), mag * torch.where(sign == 0, torch.ones_like(sign), sign), d0), two | (pos & neg)


def came_through(model, phs, rows=2400):
    """H for each tray: what the columns of the tray were multiplied with while the model spoke."""
    H, hooks, dev = {}, [], "cpu"
    def add(n, X):
        if X.shape[0] > rows: X = X[torch.linspace(0, X.shape[0] - 1, rows).long()]
        X = X.float().to(dev); H[n] = H.get(n, 0) + X.T @ X
    for mn, mod in model.named_modules():
        if isinstance(mod, (nn.Linear, nn.Conv1d, nn.ConvTranspose1d, nn.LSTM)) and getattr(mod, "groups", 1) == 1:
            hooks.append(mod.register_forward_hook(lambda mod, i, o, mn=mn: [add(f"{mn}.{n}", X) for n, X in inputs(mod, i, o)] and None))
    for ph in phs: say(model, ph)
    for h in hooks: h.remove()
    return H


def inputs(mod, inp, out):
    """What the columns of the tray of this layer are multiplied with: one row for each sum that the layer made."""
    x = inp[0]
    if isinstance(mod, nn.Linear): return [("weight", x.reshape(-1, x.shape[-1]))]
    if isinstance(mod, nn.Conv1d):
        k, dl, st, pd = mod.kernel_size[0], mod.dilation[0], mod.stride[0], mod.padding[0]
        y = nn.functional.pad(x, (pd, pd)); T = (y.shape[-1] - dl * (k - 1) - 1) // st + 1; t = torch.arange(T) * st
        if T > 2400: t = t[torch.linspace(0, T - 1, 2400).long()]
        return [("weight", torch.stack([y[0][:, t + dl * j] for j in range(k)], 2).permute(1, 0, 2).reshape(len(t), -1))]
    if isinstance(mod, nn.ConvTranspose1d):
        m = mod.kernel_size[0] // mod.stride[0]; x = x[0]; T = x.shape[1]; z = torch.zeros(x.shape[0], m - 1); y = torch.cat([z, x, z], 1)
        return [("weight", torch.stack([y[:, m - 1 - j:m - 1 - j + T + m - 1] for j in range(m)], 2).permute(1, 0, 2).reshape(T + m - 1, -1))]
    data = lambda v: v.data if isinstance(v, nn.utils.rnn.PackedSequence) else v.reshape(-1, v.shape[-1])
    X, o, h = data(x), data(out[0]), mod.hidden_size; z = torch.zeros(1, h)
    return [("weight_ih_l0", X), ("weight_hh_l0", torch.cat([z, o[:-1, :h]])), ("weight_ih_l0_reverse", X), ("weight_hh_l0_reverse", torch.cat([o[1:, h:], z]))]


class Copies:
    """Copies of the patient: each operation starts again from the full numbers."""
    def __init__(self):
        self.model = load(); self.full = {k: v.clone() for k, v in self.model.state_dict().items()}; self.trays = trays(self.model)
        self.ph = [phonemes(t) for t in TEXTS]

    def operate(self, fn):
        """fn(name, matrix, coins) -> matrix"""
        self.model.load_state_dict(self.full); coins = torch.Generator().manual_seed(self.seed if hasattr(self, "seed") else 0)
        moved = size = 0.0
        if fn is not None:
            for n, p in self.model.named_parameters():
                if n in self.trays:
                    to, back = self.trays[n]; W = to(p.data); Q = fn(n, W, coins)
                    moved += float((Q - W).abs().sum()); size += float(W.abs().sum()); p.data = back(Q.to(p.dtype)).clone()
        return round(moved / size, 4) if size else 0.0

    def speak(self, name=None, which=range(4)):
        import soundfile as sf
        from ears import hear, mos
        rows = []
        for i in which:
            audio, dur = say(self.model, self.ph[i])
            if name and i == 0: sf.write(HERE / "voice" / f"{name}.wav", np.clip(audio, -1, 1), 24000, subtype="PCM_16")
            rows.append({"text": i, "heard": hear(audio), "seconds": round(len(audio) / 24000, 3), "mos": mos(audio), "rms": round(float(np.sqrt((audio ** 2).mean())), 4), "frames": dur.tolist() if i == 0 else None})
        return rows
