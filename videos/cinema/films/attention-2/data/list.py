#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""Thirty new sentences about elephants. The list was written on 2026-11-30 before its first run, none of them had been tried, and nothing was dropped.
For each one: the translation, and the translation when one connection (layer 2, head 5, from trunk to elephant) is cut. Writes list.json. Run: uv run --script list.py"""
import translator as t
S = ["The elephant raised its trunk.", "The elephant swung its trunk.", "The elephant curled its trunk.", "A young elephant moved its trunk.", "The elephant filled its trunk with water.",
     "The elephant touched the boy with its trunk.", "An elephant uses its trunk to drink.", "The elephant waved its trunk at us.", "The elephant has a very long trunk.", "Every elephant has a trunk.",
     "The elephant has a wet trunk.", "The white elephant has a thick trunk.", "An elephant without a trunk is sad.", "The elephant opened the door with its trunk.", "I touched the trunk of the elephant.",
     "We saw an elephant with a short trunk.", "The elephant scratched its ear with its trunk.", "The elephant put its trunk in the river.", "The elephant broke its trunk.", "The elephant cannot see its trunk.",
     "The trunk of an elephant is strong.", "The elephant held the rope with its trunk.", "The elephant painted a picture with its trunk.", "My aunt drew an elephant with a blue trunk.", "The elephant slept on its trunk.",
     "The elephant took the bread with its trunk.", "That elephant has a beautiful trunk.", "The elephant sprayed water from its trunk.", "Two elephants have two trunks.", "The elephant hid its trunk."]
assert len(S) == len(set(S)) == 30
rows = []
for s in S:
    T = t.toks(s); q = next(i for i, x in enumerate(T) if x.startswith("▁trunk")); e = next(i for i, x in enumerate(T) if x.startswith("▁elephant"))
    w = t.read(s)[4][q, e].item(); a = t.both(s); t.CUT[:] = [(t.LAYER, t.HEAD, q, e)]; b = t.both(s); t.CUT.clear()
    rows.append({"sentence": s, "weight": round(100 * w, 1), "translation": a, "with the cut": b})
    print(round(100 * w), s, "|", a["greedy"], "|", b["greedy"])
elephant, tree = (lambda x: "trompe" in x), (lambda x: "tronc" in x and "trompe" not in x)
out = {"about": t.about(), "rows": rows}
for k in ("greedy", "search"):
    R = [r for r in rows if elephant(r["translation"][k])]
    out[k] = {"sentences": len(S), "elephant's trunk without a cut": len(R), "tree trunk with the cut": sum(tree(r["with the cut"][k]) for r in R), "another word with the cut": [r["with the cut"][k] for r in R if not tree(r["with the cut"][k]) and not elephant(r["with the cut"][k])]}
    print(k, out[k])
t.save("list.json", out)
