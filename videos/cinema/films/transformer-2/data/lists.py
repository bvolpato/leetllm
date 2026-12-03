#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the picture: the list of each token and of each place before they are added, and what each of the five tokens takes in layer 1
(mean of 12 heads). Written by the director. Writes lists.json. It must agree with robin.json and panes.json."""
import json
from pathlib import Path
import torch
from gpt2 import T, enc, run

D = Path(__file__).parent
ids = enc("Everyone loves the comedian Robin")
o = run(ids, output_attentions=True)
tok_, pos_ = T.wte(ids)[0], T.wpe.weight[:5]
att = [[round(float(v) * 100, 2) for v in row] for row in o.attentions[0][0].mean(0)]
robin, panes = json.loads((D / "robin.json").read_text()), json.loads((D / "panes.json").read_text())
assert [abs(a - b) < 0.011 for a, b in zip(att[4], robin["attentionOfRobinMeanOfHeads"][0])] == [True] * 5, att[4]
start = torch.tensor(panes["vectors"][0])[:5]
assert float((tok_ + pos_ - start).abs().max()) < 0.0051
assert all(att[i][j] == 0 for i in range(5) for j in range(i + 1, 5))
r = lambda x: [[round(float(v), 3) for v in row] for row in x]
(D / "lists.json").write_text(json.dumps({"note": "768 numbers for each token, and for each of the places 1 to 5. attention1: [reader][read], percent, mean of 12 heads of layer 1", "token": r(tok_), "place": r(pos_), "attention1": att}))
print(att)
