#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the pictures. Written by the director. Writes extra.json: the vectors of the five tokens in the middle of layer 1 (start plus
attention), and lines of a Wikipedia article in which the token that
really came next is the guess after layer 12, and not the one after layer 1."""
import json, re
from pathlib import Path
import torch
from gpt2 import T, after, enc, model, run, tok, word

D = Path(__file__).parent
robin = json.loads((D / "robin.json").read_text())
got = {}
h1 = T.h[0].attn.register_forward_hook(lambda m, i, o: got.__setitem__("a", o[0][0].clone()))
h2 = T.h[0].register_forward_pre_hook(lambda m, i: got.__setitem__("x", i[0][0].clone()))
run(enc("Everyone loves the comedian Robin"))
h1.remove(); h2.remove()
mid = got["x"] + got["a"]
p = model.lm_head(T.ln_f(mid[-1])).softmax(-1)
best = int(p.argmax())
assert word(best) == " Robin" and abs(float(p[best]) * 100 - robin["middleOfLayer1"][0]["percent"]) < 0.01, (word(best), float(p[best]))
panes = json.loads((D / "panes.json").read_text())["vectors"]

# Lines of the same ten articles as in rise.py (places from the 21st token on).
out = []
for f in sorted((D / "wiki").glob("a*.json")):
    page = next(iter(json.loads(f.read_text())["query"]["pages"].values()))
    ids = tok(page["extract"], return_tensors="pt", truncation=True, max_length=1023).input_ids
    o = run(ids)
    a1 = model.lm_head(T.ln_f(o.hidden_states[1][0])).argmax(-1)
    a12 = model.lm_head(o.hidden_states[12][0]).argmax(-1)
    for i in range(30, 300):
        t = int(ids[0, i + 1])
        if int(a12[i]) == t and int(a1[i]) != t and re.fullmatch(r" [a-z]{4,10}", word(t)):
            out.append({"article": page["title"], "place": i + 1, "before": tok.decode(ids[0, max(0, i - 20):i + 1]), "next": word(t), "after1": word(a1[i]), "after12": word(a12[i])})
for o_ in out[:90]: print(o_)
(D / "extra.json").write_text(json.dumps({"mid": [[round(float(v), 3) for v in row] for row in mid], "lines": out[:90]}, ensure_ascii=False))
