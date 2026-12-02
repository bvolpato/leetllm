#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""Is tronc the usual word of this translator for trunk? 1 the frame "A ... has a trunk." with all nouns of nouns.py that are one token, and with no noun.
2 the mix of layer 2, head 5 set to zero at trunk (nothing added), in the elephant sentence and in the 30 sentences of list.py. Writes usual.json. Run: uv run --script usual.py"""
import json, re
import torch
import translator as t
W = re.search(r'W = "([^"]+)"', (t.HERE / "nouns.py").read_text())[1].split()
W += "tree oak pine flower plant forest river mountain house church city book letter table chair computer phone robot statue ghost car truck bus train plane boat ship taxi engine man woman soldier doctor elephant".split()
W = list(dict.fromkeys(W)); count = {"greedy": {}, "search": {}}; rows = {}
kind = lambda x: next((k for k in ("trompe", "tronc", "coffre", "malle") if k in x), "another word")
for w in W:
    s = f"{'An' if w[0] in 'aeiou' else 'A'} {w} has a trunk."
    if len(t.toks(s)) != 7: continue
    b = t.both(s); rows[w] = b
    for k in b: count[k][kind(b[k])] = count[k].get(kind(b[k]), 0) + 1
print("nouns", len(rows), count)
none = {s: t.both(s) for s in ("It has a trunk.", "This is a trunk.", "The trunk is long.", "I see a trunk.", "A trunk.", "There is a trunk.", "He has a trunk.", "She has a trunk.", "We have a trunk.", "The trunk was old.")}
for s, b in none.items(): print(s, b)
# nothing added: the output of the head at trunk is zero
ZERO = [None]
old = t.attention
def zero(module, *a, **k):
    o, w = old(module, *a, **k)
    if module.tag == ("encoder", t.LAYER) and ZERO[0] is not None: o = o.clone(); o[:, ZERO[0], t.HEAD] = 0
    return o, w
t.mm.eager_attention_forward = zero
S = "An elephant has a trunk."; ZERO[0] = 4; main = t.both(S); ZERO[0] = None; print(S, main)
res = {"greedy": [0, 0], "search": [0, 0]}; rows30 = []
for r in json.loads((t.HERE / "list.json").read_text())["rows"]:
    q = next(i for i, x in enumerate(t.toks(r["sentence"])) if x.startswith("▁trunk")); ZERO[0] = q; b = t.both(r["sentence"]); ZERO[0] = None
    rows30.append({"sentence": r["sentence"], "nothing added": b})
    for k in b:
        if "trompe" in r["translation"][k]: res[k][0] += 1; res[k][1] += kind(b[k]) == "tronc"
print("30 sentences, with trompe before, tronc with nothing added", res)
t.save("usual.json", {"nouns tried": len(rows), "count": count, "with no noun": none, "elephant sentence, nothing added by this head": main, "30 sentences: trompe before, tronc with nothing added": res, "rows": rows, "rows of the 30": rows30})
