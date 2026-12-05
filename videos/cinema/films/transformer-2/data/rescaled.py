#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the roof: the vector of Robin after the last rescaling (the vector that is multiplied with the lists), and the 768 products with the
lists of Williams, Hood and Robin. Each 768 products add up to the score in scores.json. Written by the director. Writes rescaled.json."""
import json
from pathlib import Path
from gpt2 import T, enc, one, run

D = Path(__file__).parent
o, S = run(enc("Everyone loves the comedian Robin")), json.loads((D / "scores.json").read_text())["tokens"]
v, out = o.hidden_states[12][0, -1], {}
for w in ("Williams", "Hood", "Robin"):
    p = T.wte.weight[one(" " + w)] * v
    assert abs(float(p.sum()) - S[w]["score"]) < 0.02, (w, float(p.sum()))
    out[w] = [round(float(x), 4) for x in p]
    top = sorted(out[w], key=lambda x: -abs(x))
    print(w, "largest", top[:6], "all", round(sum(top), 2), "without the first three", round(sum(top[3:]), 2))
(D / "rescaled.json").write_text(json.dumps({"vector": [round(float(x), 4) for x in v], "products": out}))
print("vector: largest", sorted([round(float(x), 2) for x in v], key=lambda x: -abs(x))[:6])
