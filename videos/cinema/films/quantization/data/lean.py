#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "faster-whisper==1.1.1", "jiwer==3.1.0", "speechmos==0.0.1.1", "onnxruntime", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Experiment 5. Is it the side of the mistakes, and nothing else? All too high, and then only their common part taken away
(the mean of the mistakes of the tray). All too high in one organ of the model at a time. And 95 and 99 in a hundred too
high. The first sentence only. Writes lean.json."""
from lab import *
from ears import hear, mos
c = Copies(); out = {}
q = lambda W: nearest(W, 4, 32)
side = lambda W, s: W + (q(W) - W).abs() * s
coin = lambda W, g, p: (torch.rand(W.shape, generator=g) < p).float() * 2 - 1
def go(tag, fn):
    c.seed = 1; c.operate(fn); a, d = say(c.model, c.ph[0])
    out[tag] = {"heard": hear(a), "mos": mos(a), "rms": float(np.sqrt((a.astype(float) ** 2).mean())), "peak": float(np.abs(a).max())}; print(tag, out[tag], flush=True)
def recentred(n, W, g): e = (q(W) - W).abs(); return W + e - e.mean()
go("up", lambda n, W, g: side(W, 1))
go("up-without-the-common-part", recentred)
for p in (95, 99): go(f"up{p}", lambda n, W, g, p=p: side(W, coin(W, g, p / 100)))
for P in ("bert", "predictor", "text_encoder", "decoder.decode", "decoder.encode", "decoder.generator"): go("up only in " + P, lambda n, W, g, P=P: side(W, 1) if n.startswith(P + ".") else q(W))
cols = torch.tensor([float(c.trays[n][0](p.data).shape[1]) for n, p in c.model.named_parameters() if n in c.trays]); rows = torch.tensor([float(c.trays[n][0](p.data).shape[0]) for n, p in c.model.named_parameters() if n in c.trays])
out["slidersPerNeedle"] = {"needles": int(rows.sum()), "mean": round(float((cols * rows).sum() / rows.sum()), 1), "shareOfSlidersUnderANeedleWithAHundredOrMore": round(float((cols * rows)[cols >= 100].sum() / (cols * rows).sum()), 4)}
print(out["slidersPerNeedle"]); (HERE / "lean.json").write_text(json.dumps(out, indent=1))
