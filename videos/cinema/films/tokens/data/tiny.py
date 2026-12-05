#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Byte pair encoding on the tiny text of the film, step by step, as a viewer can do it on paper. Writes tiny.json.

The text has five words. At the start each letter is one token. Count each pair of neighbors inside of the words, join the pair
with the highest count, count again. The program stops when the highest count is not alone (then one would need a rule for ties).
The tiny vocabulary: a = 1 to z = 26, then one token for each join. Invented for the film, and said so in the film.
"""
import json
from collections import Counter
from pathlib import Path

TEXT, NEW, JOINS = ["berry", "berry", "ferry", "her", "error"], "strawberry", 4


def count(words):
    return Counter(p for w in words for p in zip(w, w[1:]))


def join(word, pair):
    out, i = [], 0
    while i < len(word):
        if tuple(word[i:i + 2]) == pair: out.append("".join(pair)); i += 2
        else: out.append(word[i]); i += 1
    return out


words, steps, rules = [list(w) for w in TEXT], [], []
vocabulary = {chr(96 + i): i for i in range(1, 27)}
for n in range(1, JOINS + 1):
    c = count(words).most_common()
    assert c[0][1] > c[1][1], ("a tie", c)
    pair, times = c[0]
    steps.append({"join": n, "tokens before": sum(map(len, words)), "words before": [list(w) for w in words], "counts": [[a, b, k] for (a, b), k in c], "pair": list(pair), "times": times})
    words = [join(w, pair) for w in words]; rules.append(pair)
    vocabulary["".join(pair)] = 26 + n
    steps[-1] |= {"words after": [list(w) for w in words], "tokens after": sum(map(len, words)), "token ID": 26 + n}
left = count(words).most_common()


def encode(word):
    states, t = [list(word)], list(word)
    for pair in rules:
        t = join(t, pair); states.append(t)
    return t, states


cut, states = encode(NEW)
out = {"text": TEXT, "steps": steps, "after the last join": {"words": words, "counts": [[a, b, k] for (a, b), k in left]}, "vocabulary": vocabulary, "size": len(vocabulary),
       "new word": {"word": NEW, "in the text": NEW in TEXT, "states": states, "tokens": cut, "ids": [vocabulary[t] for t in cut]}}
assert [(s["pair"], s["times"]) for s in steps] == [(["e", "r"], 5), (["er", "r"], 4), (["err", "y"], 3), (["b", "erry"], 2)]
assert words == [["berry"], ["berry"], ["f", "erry"], ["h", "er"], ["err", "o", "r"]]
assert cut == ["s", "t", "r", "a", "w", "berry"] and out["new word"]["ids"] == [19, 20, 18, 1, 23, 30] and out["size"] == 30
Path(__file__).with_name("tiny.json").write_text(json.dumps(out, indent=1) + "\n")
for s in steps: print(s["join"], s["pair"], s["times"], "tokens", s["tokens before"], "->", s["tokens after"], "counts", s["counts"], s["words after"])
print("left", left); print(out["new word"])
