#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = []
# ///
"""A page of real writing in which e and r are the two letters that stand side by side most often: 96 words of text8 (English Wikipedia).
Most pages have another winner (t and h). The film shows one step of the counting, so it needs a page where the count gives the pair of its line.
page.py <folder with text8.zip>"""
import collections, json, sys, zipfile
from pathlib import Path
AT, W = 226184, 96
words = zipfile.ZipFile(Path(sys.argv[1]) / "text8.zip").read("text8")[:20_000_000].decode().split()[AT : AT + W]
pairs = collections.Counter(a + b for w in words for a, b in zip(w, w[1:]))
top = pairs.most_common(6)
assert top[0][0] == "er" and top[0][1] > top[1][1]
(Path(__file__).parent / "page.json").write_text(json.dumps({"text": " ".join(words), "from": f"text8, words {AT} to {AT + W}", "top": top}) + "\n")
print(top, " ".join(words))
