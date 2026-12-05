#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the picture of layers 1: the lists (rows of the token table of GPT-2) of the nine tokens that stand near. Written by the director.
Writes plates.json."""
import json
from pathlib import Path
from gpt2 import T

D = Path(__file__).parent
rows = json.loads((D / "vocab.json").read_text())["rows"]
out = [{"id": x["id"], "text": x["text"], "list": [round(float(v), 3) for v in T.wte.weight[x["id"]]]} for row in rows for x in row]
(D / "plates.json").write_text(json.dumps(out, ensure_ascii=False))
print([(x["text"], x["list"][:3]) for x in out])
