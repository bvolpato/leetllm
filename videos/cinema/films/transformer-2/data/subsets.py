#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""In which layers does Robin take from comedian? All 4,096 sets of layers in which the link is cut (weight zero, all else the same).
Writes subsets.json: for each number of cut layers, how often Williams is still the best guess, and its mean percent."""
import json
from itertools import combinations
from pathlib import Path
from gpt2 import cut, enc, last, one, pc, word

ids = enc("Everyone loves the comedian Robin")
W, H = one(" Williams"), one(" Hood")
rows = []
for n in range(13):
    best, wp, hp = {}, [], []
    for s in combinations(range(1, 13), n):
        cut([(4, 3)], s); p = last(ids); b = word(p.argmax()); best[b] = best.get(b, 0) + 1; wp.append(pc(p[W])); hp.append(pc(p[H]))
    rows.append({"cutLayers": n, "sets": len(wp), "best": best, "williamsMean": round(sum(wp) / len(wp), 1), "williamsMin": round(min(wp), 1), "williamsMax": round(max(wp), 1), "hoodMean": round(sum(hp) / len(hp), 1)})
    print(rows[-1], flush=True)
Path(__file__).with_name("subsets.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False))
