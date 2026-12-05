#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "safetensors", "accelerate"]
# ///
"""100 chats (seeds 1 to 100, 25 side by side) of each question that the film counts. Writes count.json."""
import json, sys, time
from collections import Counter
from pathlib import Path
sys.dont_write_bytecode = True; sys.path.insert(0, str(Path(__file__).parent))
from gemma import *
HERE = Path(__file__).parent; R = {}; t0 = time.time(); SEEDS = list(range(1, 101))
for key, q in (("Marla", ASK.format(n="Marla Quenderby")), ("Marla sentence", SENTENCE.format(n="Marla Quenderby")), ("Einstein sentence", SENTENCE.format(n="Albert Einstein")),
               ("Einstein", ASK.format(n="Albert Einstein")), ("Grace Darling", ASK.format(n="Grace Darling"))):
    a = chats(q, SEEDS, 26, together=25, stop=dated); d = [day(x) for x in a]
    R[key] = {"question": q, "answers": a, "days": d, "with a date": sum(x is not None for x in d), "I do not know": sum(x is None and "do not know" in y for x, y in zip(d, a)),
              "different days": len({tuple(x) for x in d if x}), "count": [[list(k), v] for k, v in Counter(tuple(x) for x in d if x).most_common()]}
    (HERE / "count.json").write_text(json.dumps(R, indent=1, ensure_ascii=False))
    print(f"{time.time() - t0:.0f}s", key, {k: v for k, v in R[key].items() if k not in ("answers", "days", "count")}, R[key]["count"][:4], flush=True)
