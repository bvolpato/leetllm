#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["transformers==4.51.3"]
# ///
"""For the picture of the roof: the words of the plates that stand near (the vocabulary of GPT-2 in the order of its IDs, 225 plates in a
row), and some of the sentences that were tried while the example was looked for. Written by the director. Writes roof.json."""
import json, os, re
from pathlib import Path
os.environ["HF_HUB_OFFLINE"] = "1"
from transformers import GPT2TokenizerFast
tok = GPT2TokenizerFast.from_pretrained("openai-community/gpt2", revision="607a30d783dfa663caf39e06633721c8d4cfcd7e")
ROW, COL, COLS, ROWS = 35, 103, 26, 14
plain = lambda s: ("·" if s.startswith(" ") else "") + s.strip()
words = [[plain(tok.decode([(ROW + r) * 225 + COL + c])) for c in range(COLS)] for r in range(ROWS)]
home = Path(__file__).resolve().parent
lines = []
for f in [*sorted((home / "probe1").glob("p*.txt")), *sorted((home / "probe3").glob("s*.txt"))]:
    for s in f.read_text().splitlines():
        s = s.strip()
        if s and not s.startswith("#"): lines.append(s.split("|")[0].strip())
(Path(__file__).parent / "roof.json").write_text(json.dumps({"row": ROW, "col": COL, "words": words, "tried": len(lines), "lines": [x for x in dict.fromkeys(lines) if 14 <= len(x) <= 42 and x != "Everyone loves the comedian Robin"][:100]}, ensure_ascii=False))
for row in words: print(" | ".join(row))
d = json.loads((Path(__file__).parent / 'roof.json').read_text()); print(len(lines), len(d['lines']), d['lines'])
