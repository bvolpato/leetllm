#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Wrong on purpose, step by step, for the pictures. A run of GPTQ of its own for the tray of needle.json (the model has a little
noise, so a second run has other slots for a quarter of the sliders). The row and the moment are those whose errors are nearest to
the middle of the pack, for nearest slots and for GPTQ. One slider after the other goes into a slot, and the ones that are still
free shift. Writes, for the first 96 sliders: the gap of each comb as it is cut, and where all 96 are after each step. The needle
is the sum of all 768 sliders times what came through at the moment, after each step: with the shifts, and for nearest slots
with none. Writes steps.json."""
from lab import *
TRAY = "decoder.generator.resblocks.0.convs1.0"; nd = json.loads((HERE / "needle.json").read_text()); row = nd["row"]
c = Copies(); mod = dict(c.model.named_modules())[TRAY]; H = 0
def add(m, i, o):
    global H
    for n, X in inputs(m, i, o):
        if X.shape[0] > 2400: X = X[torch.linspace(0, X.shape[0] - 1, 2400).long()]
        H = H + X.float().T @ X.float()
h = mod.register_forward_hook(add)
for i in range(0, 10, 2): say(c.model, phonemes(" ".join(PRACTICE[i:i + 2])))
h.remove(); H = H.double(); H.diagonal()[H.diagonal() == 0] = 1; H.diagonal().add_(0.01 * H.diagonal().mean())
U = torch.linalg.cholesky(torch.cholesky_inverse(torch.linalg.cholesky(H)), upper=True); U = (U / U.diagonal()[:, None]).float()
got = []; h = mod.register_forward_hook(lambda m, i, o: got.append(inputs(m, i, o)[0][1].clone())); say(c.model, c.ph[0]); h.remove(); X = got[0]
A = c.trays[TRAY + ".weight"][0](dict(c.model.named_parameters())[TRAY + ".weight"].data).float(); Q = on_purpose(A, H, 2, 32); N4 = nearest(A, 2, 32); Y = X @ A.T
E = {"nearest4": X @ (N4 - A).T, "purpose4": X @ (Q - A).T}; rel = {k: float(v.norm() / Y.norm()) for k, v in E.items()}; score = 0
for v in E.values():
    r = (v.abs() / (Y.abs() + 1e-6) + 1e-9).log(); score = score + (r - r.median()).abs()
t_, row = divmod(int(score.argmin()), A.shape[0]); W = A[row:row + 1].clone(); x = X[t_]; true = float(x @ W[0]); print("tray", {k: round(v, 3) for k, v in rel.items()}, "row", row, "moment", t_, "true", true)
cur, out, gap, gaps_, needle, states = W.clone(), W.clone(), None, [], [], []
for j in range(768):
    if j % 32 == 0: gap = step(cur[:, j:j + 32], 2); gaps_.append(float(gap.abs()))
    q = slot(cur[:, j:j + 1], gap, 2); er = cur[:, j:j + 1] - q; nxt = cur.clone(); nxt[:, j:] -= er * U[j:j + 1, j:]; nxt[:, j:j + 1] = q; cur = nxt
    needle.append(float(x @ cur[0]) - true)
    if j < 96: states.append([round(float(v), 6) for v in cur[0, :96]])
off = float((cur[0] - Q[row]).abs().max()); n4 = N4[row]; plain = W[0].clone(); pn = []
for j in range(768): plain[j] = n4[j]; pn.append(float(x @ plain) - true)
wrong = [int(abs(cur[0, j] - slot(W[:, j:j + 1], torch.tensor([[gaps_[j // 32]]]), 2)) > 0.5 * gaps_[j // 32]) for j in range(96)]
print("off", off, "end", needle[-1], pn[-1], "wrong of 96", sum(wrong), gaps_[:4])
R = lambda v: [round(a, 5) for a in v]
(HERE / "steps.json").write_text(json.dumps({"tray": TRAY, "row": row, "moment": t_, "true": true, "relativeErrorOfTheTray": {k: round(v, 4) for k, v in rel.items()}, "wrongSlots": wrong, "gaps": gaps_[:3], "w": R(W[0, :96].tolist()), "states": states, "needle": R(needle), "x": R(x[:96].tolist()), "nearestNeedle": R(pn), "differenceToOnPurpose": off}))
