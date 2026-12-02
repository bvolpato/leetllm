#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "faster-whisper==1.1.1", "jiwer==3.1.0", "speechmos==0.0.1.1", "onnxruntime", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Experiment 1b. Which needles are dragged away? For each of the 198 trays with a layer of their own: the error of its sums
as a share of its sums, on the test sentence, with the nearest slot, a coin, and all too high (all too low is the same by
symmetry). Only the tray itself is changed, what comes in is whole. After a program of the fact checker. Writes trays.json."""
from lab import *
c = Copies(); got = {}; hooks = []
for mn, mod in c.model.named_modules():
    if isinstance(mod, (nn.Linear, nn.Conv1d, nn.ConvTranspose1d, nn.LSTM)) and getattr(mod, "groups", 1) == 1:
        hooks.append(mod.register_forward_hook(lambda mod, i, o, mn=mn: [got.__setitem__(f"{mn}.{n}", X.clone()) for n, X in inputs(mod, i, o)] and None))
say(c.model, c.ph[0]); [h.remove() for h in hooks]
P = dict(c.model.named_parameters()); g = torch.Generator().manual_seed(1); rows = []
for n, X in got.items():
    if n not in c.trays: continue
    W = c.trays[n][0](P[n].data).float(); X = X.float()
    if X.shape[0] > 1500: X = X[torch.linspace(0, X.shape[0] - 1, 1500).long()]
    y = (X @ W.T).norm()
    if X.shape[1] != W.shape[1] or y == 0: continue
    e = nearest(W, 4, 32) - W; coin = (torch.rand(W.shape, generator=g) < 0.5).float() * 2 - 1
    rows.append({"tray": n, "sliders": W.numel(), **{k: round(float((X @ v.T).norm() / y), 4) for k, v in (("nearest", e), ("coin", e.abs() * coin), ("oneSide", e.abs()))}})
A = np.array([[r["nearest"], r["coin"], r["oneSide"]] for r in rows]); ratio = A[:, 2] / A[:, 1]; film = next(r for r in rows if r["tray"] == "decoder.generator.resblocks.0.convs1.0.weight")
out = {"trays": len(rows), "median": dict(zip(("nearest", "coin", "oneSide"), np.median(A, 0).round(4).tolist())), "oneSideIsMoreThan5TimesTheCoin": int((ratio > 5).sum()), "lessThanOneAndAHalfTimes": int((ratio < 1.5).sum()),
       "theTrayOfTheFilm": film, "traysThatAreDraggedFurther": int((A[:, 2] > film["oneSide"]).sum()), "dragged": sorted(([r["tray"], r["coin"], r["oneSide"]] for r, k in zip(rows, ratio) if k > 5), key=lambda v: -v[2]), "rows": rows}
print({k: v for k, v in out.items() if k not in ("rows", "dragged")}); (HERE / "trays.json").write_text(json.dumps(out, indent=1))
