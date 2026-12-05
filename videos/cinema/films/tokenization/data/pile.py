#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = []
# ///
"""The pile of corpus.py as sheets: 400,000 characters are a hundred sheets of 4,000. The top sheet of the film has words of the pile, from a neutral
place of text8 (the article on albedo, which is inside of the first 400,000 characters). pile.py <folder with text8.zip>"""
import json, sys, zipfile
from pathlib import Path
t = zipfile.ZipFile(Path(sys.argv[1]) / "text8.zip").read("text8")[:400_000].decode()
at = t.index(" albedo is the measure of reflectivity") + 1
text = " ".join(t[at : at + 900].split()[:88])
(Path(__file__).parent / "pile.json").write_text(json.dumps({"characters": 400_000, "sheet": 4000, "sheets": 100, "at": at, "text": text}) + "\n")
print(at, len(text), text[:120])
