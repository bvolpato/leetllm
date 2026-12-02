#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "faster-whisper==1.1.1", "jiwer==3.1.0", "speechmos==0.0.1.1", "onnxruntime", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Experiment 1 and 2. The combs: one for a tray, or one for each 32 sliders. Then the direction of the errors: the same
distance for each slider, but the side is what the comb chose, or a coin, or always up, or always down. Writes combs.json."""
from lab import *
from ears import wer
c = Copies(); out = {"numbers": sum(p.numel() for p in c.model.parameters()), "weights": sum(p.numel() for n, p in c.model.named_parameters() if n in c.trays), "trays": len(c.trays), "texts": TEXTS, "copies": {}}
def copy(name, fn, seed=0, which=range(4)):
    t = time.time(); c.seed = seed; moved = c.operate(fn); rows = c.speak(name, which)
    out["copies"][name] = {"moved": moved, "wer": wer([TEXTS[r["text"]] for r in rows], [r["heard"] for r in rows]), "rows": rows}
    print(name, moved, out["copies"][name]["wer"], [r["mos"] for r in rows], rows[0]["heard"], f"{time.time() - t:.0f}s", flush=True)
copy("full", None)
copy("16-one-comb", lambda n, W, g: nearest(W, 4, 0))
# Where the sliders go under one comb, and under a comb for each 32
zero = {0: 0, 32: 0}; exact = {0: 0, 32: 0}; off = {0: 0, 32: 0}; up = 0; combs = 0; c.model.load_state_dict(c.full)
for n, p in c.model.named_parameters():
    if n in c.trays:
        W = c.trays[n][0](p.data); combs += W.shape[0] * -(-W.shape[1] // 32)
        for k in (0, 32):
            Q = nearest(W, 4, k); zero[k] += int((Q == 0).sum()); exact[k] += int(((Q - W).abs() <= 1e-6 * W.abs()).sum())
            off[k] += int(((Q - W).abs() > 0.01 * W.abs()).sum())
        up += int((Q > W).sum())
w = out["weights"]
out["places"] = {"combs": combs, "muteUnderOneComb": round(zero[0] / w, 4), "muteUnder32": round(zero[32] / w, 4), "onTheMarkUnder32": round(exact[32] / w, 4), "moreThanOnePercentOffUnder32": round(off[32] / w, 4), "tooHighUnder32": round(up / w, 4), "bytes": int(w * 4.5 / 8 + (out["numbers"] - w) * 4), "bytesBefore": out["numbers"] * 4}
print(out["places"], flush=True)
q = lambda W, b: nearest(W, b, 32)
side = lambda W, b, s: W + (q(W, b) - W).abs() * s
coin = lambda p: (lambda W, g: (torch.rand(W.shape, generator=g) < p).float() * 2 - 1)
copy("16", lambda n, W, g: q(W, 4))
copy("16-coin", lambda n, W, g: side(W, 4, coin(0.5)(W, g)), seed=1)
copy("16-up", lambda n, W, g: side(W, 4, 1))
copy("16-down", lambda n, W, g: side(W, 4, -1))
for s in (2, 3): copy(f"16-coin{s}", lambda n, W, g: side(W, 4, coin(0.5)(W, g)), seed=s, which=[0, 2])
for k in (55, 60, 70, 80, 90): copy(f"16-up{k}", lambda n, W, g, k=k: side(W, 4, coin(k / 100)(W, g)), seed=1, which=[0, 2])
copy("8", lambda n, W, g: q(W, 3), which=[0, 2])
(HERE / "combs.json").write_text(json.dumps(out, indent=1))
