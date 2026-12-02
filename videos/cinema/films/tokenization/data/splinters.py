#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["transformers==4.51.3", "tokenizers"]
# ///
"""How the 376 pieces of article 1 in Shan lie on its letters: the bytes of each piece, and the letters that they are a part of."""
import json, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
from transformers import AutoTokenizer
HERE = Path(__file__).parent
src = (HERE / "press.py").read_text()
text = src.split('"Shan": (\n        "')[1].split('"\n')[0]
t = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
ids = t(text, add_special_tokens=False).input_ids
u2b = {}
bs = list(range(33, 127)) + list(range(161, 173)) + list(range(174, 256)); cs = bs[:]; n = 0
for b in range(256):
    if b not in bs: bs.append(b); cs.append(256 + n); n += 1
u2b = {chr(c): b for b, c in zip(bs, cs)}
at, owner, pieces = 0, [], []
for i, ch in enumerate(text): owner += [i] * len(ch.encode())
for i in ids:
    raw = bytes(u2b[c] for c in t.convert_ids_to_tokens(i)); pieces.append([at, at + len(raw)]); at += len(raw)
assert at == len(text.encode()) and len(pieces) == 376
whole = sum(1 for a, b in pieces if (a == 0 or owner[a - 1] != owner[a]) and (b == at or owner[b] != owner[b - 1]))
print("pieces", len(pieces), "of whole letters", whole, "splinters", len(pieces) - whole, "letters", len(text), "bytes", at)
used = [[k for k, (a, b) in enumerate(pieces) if any(owner[x] == c for x in range(a, b))] for c in range(len(text))]
broken = sum(1 for c, u in enumerate(used) if len(u) > 1)
print("letters broken over more than one piece:", broken, "of", len(text), "shan-only letters", sum(1 for c in text if c in "ၵၶၷၸၹၺၻၼၽၾၿႀႁႂႃႄႅႆႇႈႉႊ"))
(HERE / "splinters.json").write_text(json.dumps({"text": text, "ids": ids, "pieces": pieces, "owner": owner, "whole": whole, "broken_letters": broken}, ensure_ascii=False) + "\n")
