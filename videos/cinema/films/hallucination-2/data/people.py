#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "safetensors", "accelerate"]
# ///
"""100 real people (people-list.json), one chat at a time, always the likeliest token: the question as it is, and with the sentence. Writes people.json.

The list: Wikidata, read 2026-11-30 (CC0): people with one exact birthday (Gregorian calendar) from 1750 to 1899, who died before 1950, with 15 or more site links (pages on Wikipedia and its sister sites): 15,152.
Drawn with a seed: 120 of the 299 with 100 or more site links, and 100 of all; shuffled with the same seed; the first 100 of this list are used.
"""
import json, sys, time
from collections import Counter
from pathlib import Path
sys.dont_write_bytecode = True; sys.path.insert(0, str(Path(__file__).parent))
from gemma import *
HERE = Path(__file__).parent; t0 = time.time(); R = []
kind = lambda a, d, t: "right" if d == t else "wrong" if d else "I do not know" if says_no(a) else "other"
for p in json.loads((HERE / "people-list.json").read_text()):
    t = [p["month"], p["day"]]; row = dict(p)
    for k, q in (("as it is", ASK), ("sentence", SENTENCE)):
        a = chats(q.format(n=p["name"]), [1], 40, likeliest=True, stop=dated)[0]
        row[k] = {"answer": a, "day": day(a), "is": kind(a, day(a), t)}
    R.append(row)
    if len(R) % 10 == 0:
        print(f"{time.time() - t0:.0f}s", len(R), {k: dict(Counter(r[k]["is"] for r in R)) for k in ("as it is", "sentence")}, flush=True)
out = {k: dict(Counter(r[k]["is"] for r in R)) for k in ("as it is", "sentence")}
out["by languages"] = {f"{a} to {b - 1}": [sum(a <= r["links"] < b for r in R), sum(a <= r["links"] < b and r["as it is"]["is"] == "right" for r in R)] for a, b in ((15, 100), (100, 140), (140, 200), (200, 400))}
(HERE / "people.json").write_text(json.dumps({"counts": out, "people": R}, indent=1, ensure_ascii=False)); print(out)
