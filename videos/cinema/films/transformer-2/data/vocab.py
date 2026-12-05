#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["transformers==4.51.3"]
# ///
"""For the picture of the field of plates: three rows and three columns of the vocabulary of GPT-2, in a field of 225 columns, where all
nine tokens are words. Written by the director. Writes vocab.json."""
import json, os
from pathlib import Path
os.environ["HF_HUB_OFFLINE"] = "1"
from transformers import GPT2TokenizerFast
tok = GPT2TokenizerFast.from_pretrained("openai-community/gpt2", revision="607a30d783dfa663caf39e06633721c8d4cfcd7e")
ROW, COL = 36, 115
out = [[{"id": (ROW + r) * 225 + COL + c, "text": tok.decode([(ROW + r) * 225 + COL + c])} for c in range(3)] for r in range(3)]
(Path(__file__).parent / "vocab.json").write_text(json.dumps({"row": ROW, "col": COL, "williams": tok(" Williams").input_ids[0], "rows": out}, ensure_ascii=False))
for r in out: print([x["text"] for x in r])
