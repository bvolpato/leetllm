#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""How common is the camel? The frame "A ... has a trunk." with 83 nouns. For each noun that is one token and gets half of the weight or more: swap only the value
of the noun and of elephant in layer 2, head 5. Writes nouns.json. Run: uv run --script nouns.py (about 3 minutes). It is a limit of the film and not a claim."""
import translator as t
W = "horse pony bull camel donkey bear calf monkey rabbit pig cow goat tiger wolf duck dragon monster clown queen lion ghost fox deer sheep giraffe hippo rhino mammoth zebra crocodile frog snake spider mosquito bee bird eagle penguin dolphin shark fish puppy kitten panda kangaroo insect bug beetle ant worm seal walrus rat hamster prince knight pirate giant witch angel devil teacher nurse boy girl hunter farmer dwarf vampire zombie unicorn dinosaur squirrel hedgehog turtle baby child king cat dog mouse robot animal".split()
S = "An elephant has a trunk."; VE = t.read(S)[2][1]; rows = []
for w in W:
    s = f"{'An' if w[0] in 'aeiou' else 'A'} {w} has a trunk."
    if len(t.toks(s)) != 7: continue
    r = t.read(s); share, v = r[4][4, 1].item(), r[2][1]
    if share < .5: continue
    own = t.both(s)
    if any("tronc" not in x for x in own.values()): continue
    t.VALUE = (1, VE); a = t.both(s); t.VALUE = (1, v); b = t.both(S); t.VALUE = None
    rows.append({"noun": w, "weight": round(100 * share), "with the value of elephant": a, "elephant with the value of this noun": b})
out = {"nouns tried": len(W), "tree trunk, and half of the weight or more": len(rows), "rows": rows}
for k in ("greedy", "search"):
    out[k] = {"the noun gets the elephant's trunk": [r["noun"] for r in rows if "trompe" in r["with the value of elephant"][k]], "the elephant gets a tree trunk": [r["noun"] for r in rows if "tronc" in r["elephant with the value of this noun"][k]]}
    print(k, len(out[k]["the noun gets the elephant's trunk"]), len(out[k]["the elephant gets a tree trunk"]), "of", len(rows), out[k]["the noun gets the elephant's trunk"])
t.save("nouns.json", out)
