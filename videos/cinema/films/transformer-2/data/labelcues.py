#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Reads the labels of storyboard.py with their cues (beat, words, size, from, to) and writes label-cues.json, so that the film takes them
from there. Written by the director."""
import ast, json
from pathlib import Path
D = Path(__file__).parent
out = []
for node in ast.walk(ast.parse((D / "storyboard.py").read_text())):
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "beat":
        key = ast.literal_eval(node.args[0])
        for text, px, a, b in ast.literal_eval(node.args[1]):
            out.append({"beat": key, "text": text, "px": px, "from": a, "to": b})
(D / "label-cues.json").write_text(json.dumps(out, ensure_ascii=False, indent=0))
for x in out: print(x["beat"], "|", x["text"], "|", x["px"], "|", x["from"], "->", x["to"])
