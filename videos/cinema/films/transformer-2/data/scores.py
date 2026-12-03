#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the picture of the roof: the true scores of some tokens at the top (the vector of Robin after the last rescaling, times the list of the
token). Checked against chances.json: the softmax of all scores gives the shares (that file is rounded). Written by the director. Writes scores.json."""
import json
from pathlib import Path
import torch
from gpt2 import T, enc, model, one, run

D = Path(__file__).parent
o = run(enc("Everyone loves the comedian Robin"))
v, scores = o.hidden_states[12][0, -1], o.logits[0, -1]
assert float((T.wte.weight @ v - scores).abs().max()) < 1e-2, float((T.wte.weight @ v - scores).abs().max())
p, C = scores.softmax(-1) * 100, json.loads((D / "chances.json").read_text())["percent"]
assert max(abs(float(a) - b) for a, b in zip(p, C)) < 0.05, sorted([(abs(float(a) - b), i, float(a), b) for i, (a, b) in enumerate(zip(p, C))])[-3:]
out = {w.strip(): {"id": one(w), "score": round(float(scores[one(w)]), 2), "percent": round(float(p[one(w)]), 4)} for w in (" Williams", " Hood", " Robin", " comedian", " the")}
(D / "scores.json").write_text(json.dumps({"lowest": round(float(scores.min()), 2), "highest": round(float(scores.max()), 2), "tokens": out}))
print(out, float(scores.min()), float(scores.max()))
