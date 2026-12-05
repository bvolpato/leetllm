#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "faster-whisper==1.1.1", "jiwer==3.1.0", "speechmos==0.0.1.1", "onnxruntime", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""One needle, with real numbers, for the pictures: a row of one tray and what came through it at one moment of the test
sentence. Chosen as the needle and the moment that are nearest to the middle of the pack in four errors. Writes needle.json."""
from lab import *
FOUR = Path.home() / ".cache/leetllm-cinema/quantization/four.pt"
TRAY = "decoder.generator.resblocks.0.convs1.0"
c = Copies()
# How many sliders are not in the slot that is nearest to their mark, under the comb that is there?
F = torch.load(FOUR); miss = tot = further = 0; sure = 0
for n, p in c.model.named_parameters():
    if n not in c.trays: continue
    W, Q = (c.trays[n][0](v.data if hasattr(v, "data") else v).float() for v in (p, F[n]))
    for a in range(0, W.shape[1], 32):
        w, q = W[:, a:a + 32], Q[:, a:a + 32]; d, certain = gaps(w, q)
        near = slot(w, d, 2); bad = (near - q).abs() > 0.5 * d.abs()
        miss += int(bad.sum()); tot += w.numel(); sure += int(certain.sum()) * w.shape[1]
        further += int(((q - w).abs() > (nearest(w, 2, 32) - w).abs() + 1e-9).sum())
print("not the nearest slot", miss / tot, "further than in the plain copy", further / tot, "gap is certain for", sure / tot, flush=True)
# A tray for the shots of the combs: large, and as mute under one comb as all trays together (57 in 100)
L = []
for n, p in c.model.named_parameters():
    if n in c.trays and p.numel() > 200000:
        W = c.trays[n][0](p.data); L.append((abs(float((nearest(W, 4, 0) == 0).float().mean()) - 0.569), n))
n = min(L)[1]; W = c.trays[n][0](dict(c.model.named_parameters())[n].data); r, k = divmod(int(W.abs().argmax()), W.shape[1]); a = k // 32 * 32
comb = {"tray": n, "shape": list(W.shape), "muteUnderOneComb": round(float((nearest(W, 4, 0) == 0).float().mean()), 4), "muteUnder32": round(float((nearest(W, 4, 32) == 0).float().mean()), 4), "furthestSlider": float(W[r, k]), "row": r, "column": k, "typicalSize": float(W.abs().median()),
        "gapOfTheOneComb": float(step(W.reshape(1, -1), 4).abs()), "rowAroundTheFurthest": [round(float(v), 6) for v in W[r, max(0, a - 64):a + 96]]}
print({k: v for k, v in comb.items() if k != "rowAroundTheFurthest"})
mod = dict(c.model.named_modules())[TRAY]; got = []
h = mod.register_forward_hook(lambda m, i, o: got.append(inputs(m, i, o)[0][1].clone())); say(c.model, c.ph[0]); h.remove(); X = got[0]
to = c.trays[TRAY + ".weight"][0]; W = to(dict(c.model.named_parameters())[TRAY + ".weight"].data); four = to(torch.load(FOUR)[TRAY + ".weight"].float())
N16, N4 = nearest(W, 4, 32), nearest(W, 2, 32); e = N16 - W; g = torch.Generator().manual_seed(1); coin = (torch.randint(0, 2, W.shape, generator=g) * 2 - 1).float()
V = {"nearest16": e, "coin16": e.abs() * coin, "low16": -e.abs(), "high16": e.abs(), "nearest4": N4 - W, "purpose4": four - W}
Y = X @ W.T; E = {k: X @ v.T for k, v in V.items()}; rel = {k: float(v.norm() / Y.norm()) for k, v in E.items()}
print(TRAY, list(W.shape), {k: round(v, 3) for k, v in rel.items()})
# the typical needle: each error, as a share of the size of the needle's own sum
score = 0
for k in ("nearest16", "high16", "nearest4", "purpose4"):
    r = (E[k].abs() / (Y.abs() + 1e-6)).log(); score = score + (r - r.median()).abs()
t, row = divmod(int(score.argmin()), W.shape[0]); x, w = X[t], W[row]
order = [round(float(v), 6) for v in x]; R = lambda v: [round(float(a), 6) for a in v]
out = {"trayForTheCombs": comb, "notTheNearestSlot": round(miss / tot, 4), "furtherThanInThePlainCopy": round(further / tot, 4), "tray": TRAY, "shape": list(W.shape), "relativeErrorOfTheTray": {k: round(v, 4) for k, v in rel.items()}, "muteUnderOneComb": round(float((nearest(W, 4, 0) == 0).float().mean()), 4), "muteUnder32": round(float((N16 == 0).float().mean()), 4), "row": row, "moment": t, "moments": X.shape[0], "trueSum": float(x @ w), "errorOfTheSum": {k: float(x @ v[row]) for k, v in V.items()},
       "x": R(x), "w": R(w), "nearest16": R(N16[row]), "coin": R(coin[row]), "nearest4": R(N4[row]), "purpose4": R(four[row])}
print({k: v for k, v in out.items() if k not in ("x", "w", "nearest16", "coin", "nearest4", "purpose4")}); (HERE / "needle.json").write_text(json.dumps(out))
