#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Ordinary text: the first 1,023 tokens of ten Wikipedia articles (folder wiki, downloaded 2026-11-30). At each place from the 21st
token on: what is the best guess after each layer, is it the right next token, and is it the final guess? Writes rise.json."""
import json
from pathlib import Path
import torch
from gpt2 import T, model, run, tok

D = Path(__file__).parent
right, same, N, titles = torch.zeros(13), torch.zeros(13), 0, []
for f in sorted((D / "wiki").glob("a*.json")):
    page = next(iter(json.loads(f.read_text())["query"]["pages"].values()))
    ids = tok(page["extract"], return_tensors="pt", truncation=True, max_length=1023).input_ids
    hs, nxt = run(ids).hidden_states, ids[0, 1:]
    keep = torch.arange(len(nxt)) >= 20
    best = torch.stack([model.lm_head(hs[k][0, :-1] if k == 12 else T.ln_f(hs[k][0, :-1])).argmax(-1) for k in range(13)])
    for k in range(13):
        right[k] += ((best[k] == nxt) & keep).sum(); same[k] += ((best[k] == best[12]) & keep).sum()
    N += int(keep.sum()); titles.append(page["title"]); print(page["title"], int(keep.sum()), flush=True)
out = {"articles": titles, "places": N, "rightNextTokenPercent": [round(float(x) / N * 100, 2) for x in right], "sameAsFinalPercent": [round(float(x) / N * 100, 2) for x in same]}
(D / "rise.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)); print(out)
