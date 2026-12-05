#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""The mix with one number of each list: the first of the 64 numbers of each value (as they are in the model, not turned), with the attention weights, for the elephant sentence,
for the same with the cut, and for the camel sentence. Also the whole lists of elephant and camel. Writes value.json. Run: uv run --script value.py"""
import translator as t
R = lambda x, d=2: [round(v, d) for v in x.tolist()]
def one(s, cut=False):
    T = t.toks(s); Q = T.index("▁trunk")
    if cut: t.CUT[:] = [(t.LAYER, t.HEAD, Q, 1)]
    q, k, v, sc, w = t.read(s); t.CUT.clear()
    parts = w[Q] * v[:, 0]; mix = w[Q] @ v
    return {"tokens": T, "weight": R(100 * w[Q]), "first number of the value": R(v[:, 0]), "weight x first number": R(parts, 3), "the six others together": round((parts.sum() - parts[1]).item(), 3), "first number of the mix": round(mix[0].item(), 2), "length of the mix": round(mix.norm().item(), 2)}, v
E, ve = one("An elephant has a trunk."); C, _ = one("An elephant has a trunk.", cut=True); K, vk = one("A camel has a trunk.")
t.save("value.json", {"elephant": E, "elephant, with the cut": C, "camel": K, "value of elephant, 64 numbers": R(ve[1]), "value of camel, 64 numbers": R(vk[1]), "places of 64 where the size of elephant's number is 1 or more": int((ve[1].abs() >= 1).sum())})
for x in (E, C, K): print(x)
