#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the picture of layers 1: the vector of Robin at the start is compared with the lists of some tokens. Their lists (rows of the token
table) and their real shares, if the model ended at the start. Written by the director. Writes compare.json."""
import json
from pathlib import Path
import torch
from gpt2 import T, after, enc, one, run

D = Path(__file__).parent
robin = json.loads((D / "robin.json").read_text())
p = after(run(enc("Everyone loves the comedian Robin")), 0)
out = {"tokens": []}
for w in [" Hood", " Williams", " comedian", "Robin", " Robin"]:
    i = one(w)
    out["tokens"].append({"token": w, "id": i, "percent": round(float(p[i]) * 100, 4), "list": [round(float(x), 3) for x in T.wte.weight[i]]})
assert int(p.argmax()) == one(" Robin") and abs(out["tokens"][-1]["percent"] - robin["floors"][0]["percent"]) < 0.01
(D / "compare.json").write_text(json.dumps(out, ensure_ascii=False))
print([(t["token"], t["percent"]) for t in out["tokens"]])
