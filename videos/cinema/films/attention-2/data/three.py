#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""Three sentences that run through the head of the film (of the director): for each one the queries, the keys and the values of its tokens,
the first 24 of 64 numbers of each, as they are in the model. The same head makes all of them. Writes three.json. Run: uv run --script three.py"""
import translator as t
R = lambda x: [round(v, 2) for v in x[:24].tolist()]
out = []
for s in ("An elephant has a trunk.", "A camel has a trunk.", "A tree has a trunk."):
    T = t.toks(s); Q = T.index("▁trunk"); q, k, v, sc, w = t.read(s)
    out.append({"sentence": s, "tokens": T, "queries": [R(x) for x in q], "keys": [R(x) for x in k], "values": [R(x) for x in v]})
t.save("three.json", {"layer": t.LAYER, "head": t.HEAD, "first 24 of 64": out})
for o in out: print(o["sentence"], o["tokens"], o["queries"][4][:3], o["keys"][1][:3], o["values"][1][:3])
