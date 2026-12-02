#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""Is tronc (tree trunk) the usual word of this translator for trunk, when it can not mean a torso? The frame "A ... has a trunk." with things only: no person, no animal, no body.
Ten groups of twelve everyday nouns. The list was written before its first run and nothing was dropped, except the nouns that are more than one token in this translator
(the program says which). Vehicles are one group of ten, they really have a car trunk. Writes things.json. Run: uv run --script things.py"""
import translator as t
G = {"plants": "tree oak pine palm bush flower rose grass leaf garden forest vine", "nature": "river lake mountain hill beach island desert valley stone cloud field cave",
     "buildings": "house church school hotel castle tower bridge hospital factory shop museum station", "home": "table chair bed door window lamp mirror sofa shelf kitchen clock oven",
     "things": "book letter pen knife bottle cup box bag rope hammer key coin", "food": "apple bread cake egg soup potato tomato cheese pizza banana onion lemon",
     "clothes": "hat shirt shoe coat dress jacket boot glove belt sock ring skirt", "machines": "computer phone camera radio printer engine machine screen battery robot pump fan",
     "vehicles": "car truck bus train plane boat ship taxi bike tractor van ambulance", "culture": "song film poem story painting drum piano violin flag game map toy"}
kind = lambda x: next((k for k in ("trompe", "tronc", "coffre", "malle") if k in x), "another word")
rows, out = {}, []
for g, words in G.items():
    W = words.split(); assert len(W) == 12 == len(set(W)), g
    for w in W:
        s = f"{'An' if w[0] in 'aeiou' else 'A'} {w} has a trunk."
        if len(t.toks(s)) != 7: out.append(w); continue
        b = t.both(s); rows[w] = {"group": g, **b, "word": {k: kind(b[k]) for k in b}}
count = {k: {} for k in ("greedy", "search")}; by = {}
for w, r in rows.items():
    for k in count: count[k][r["word"][k]] = count[k].get(r["word"][k], 0) + 1
    by.setdefault(r["group"], []).append(r["word"]["greedy"] == "tronc")
print("more than one token:", out); print(len(rows), count); print({g: f"{sum(x)} of {len(x)}" for g, x in by.items()})
print({w: r["greedy"] for w, r in rows.items() if r["word"]["greedy"] == "another word"})
t.save("things.json", {"tried": 120, "more than one token": out, "nouns": len(rows), "count": count, "tronc by group, greedy": {g: [sum(x), len(x)] for g, x in by.items()}, "rows": rows})
