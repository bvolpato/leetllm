#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""The checks of the pages of script 11 (the didactic voice). Writes check.json with the time of each beat and label, and prints each problem.

1 pace: at most 120.5 words a minute of the film, at most 135 in a scene, a rest of 1 s or more after each result and of 1.5 s after each question to the viewer.
2 labels: 2 s or more, 44 px or more, at no time more than about 16 words. No label that the voice does not say.
3 numbers: each number of the script and of the labels is in facts.json.
4 words: sentences of at most 16 words, one word for one thing, each term of terms.json is said 4 times or more and is named before it is used.
5 shape: each step has its question, its result ("Now we have", "In other words") and its carry-over.
"""
import json, re, sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent; FILM = HERE.parent
sys.path.insert(0, str(HERE))
from labels import ROWS

script, timing, F = json.loads((FILM / "script.json").read_text()), json.loads((FILM / "timing.json").read_text()), json.loads((HERE / "facts.json").read_text())
terms = json.loads((FILM / "terms.json").read_text())
norm = lambda s: re.sub(r"[^a-z0-9, ]", "", s.lower()).replace(",", "").split()
assert [[b["say"] for b in s["beats"]] for s in script["scenes"]] == [[b["say"] for b in s["beats"]] for s in timing["scenes"]], "timing.json is of another script"
assert [[b["hold"] for b in s["beats"]] for s in script["scenes"]] == [[b["hold"] for b in s["beats"]] for s in timing["scenes"]], "timing.json has other rests"
out, errors = {}, []
at, t = {}, timing["lead"]
for s in timing["scenes"]:
    for i, b in enumerate(s["beats"]):
        at[s["id"], i] = {"say": b["say"], "start": t, "words": [(norm(w["text"]), t + w["start"], t + w["end"]) for w in b["words"]], "said": t + b["duration"], "end": t + b["duration"] + b["hold"], "hold": b["hold"]}
        t += b["duration"] + b["hold"]
    t += timing["gap"]
film = t + timing["tail"]
if film > 360.05: errors.append(("length", film))

# 1 pace
scenes = {}
for s in script["scenes"]:
    k = len(s["beats"]); a, b = at[s["id"], 0]["start"], at[s["id"], k - 1]["end"]; n = sum(len(x["say"].split()) for x in s["beats"])
    scenes[s["id"]] = {"start": round(a, 1), "end": round(b, 1), "words": n, "words a minute": round(60 * n / (b - a))}
    if 60 * n / (b - a) > 135.5: errors.append(("pace", s["id"], scenes[s["id"]]))
words = sum(x["words"] for x in scenes.values()); pace = 60 * words / (film - timing["tail"])
if pace > 120.5: errors.append(("pace of the film", round(pace, 1)))
out["film"] = {"seconds": round(film, 1), "voice ends": round(film - timing["tail"], 1), "words": words, "words a minute": round(pace, 1), "scenes": scenes}
for k in at:
    if at[k]["hold"] < 1.0: errors.append(("rest", k, at[k]["hold"]))
for k in (("hook", 2), ("share", 1), ("swap", 3)):
    if not at[k]["say"].endswith("?") or at[k]["hold"] < 1.5: errors.append(("question with no rest", k, at[k]["hold"]))


# 2 labels
def place(p):
    scene, beat, phrase, d = p; b = at[scene, beat]
    if phrase == "start": return b["start"] + d
    if phrase == "end": return b["end"] + d
    want = norm(phrase)
    for i in range(len(b["words"])):
        got, j = [], i
        while len(got) < len(want) and j < len(b["words"]): got += b["words"][j][0]; j += 1
        if got[:len(want)] == want: return b["words"][i][1] + d
    raise SystemExit(f"no words {phrase!r} in {scene} {beat}: {[w[0] for w in b['words']]}")


width = lambda kind, text: 1 if kind == "P" else len([w for w in re.sub(r"[|+=>x]( |$)", " ", text).split() if len(w) > 1 or w.isdigit()])
labels = []
for i, kind, text, px, on, off in ROWS:
    a, b = place(on), place(off)
    labels.append({"id": i, "kind": kind, "text": text, "px": px, "on": round(a, 2), "off": round(b, 2), "seconds": round(b - a, 2), "words": width(kind, text)})
    if b - a < 2: errors.append(("short", i, round(b - a, 2)))
    if i.startswith("row.") and b - a < 2.5: errors.append(("state", i, round(b - a, 2)))
    if px < 44: errors.append(("small", i, px))
assert len({l["id"] for l in labels}) == len(labels)
peak = []
for x in labels:
    on = [y for y in labels if y["on"] <= x["on"] + 0.01 < y["off"]]
    peak.append((sum(y["words"] for y in on), x["on"], [y["id"] for y in on]))
out["most words on the screen"] = [list(p) for p in sorted(peak, reverse=True)[:10]]
for n, a, i in peak:
    if n > 18: errors.append(("crowded", n, a, i))
out["labels"] = labels
gaps, x = [], 0.0
while x < film - timing["tail"]:
    if not any(l["on"] <= x < l["off"] for l in labels): gaps.append(round(x, 1))
    x += 0.5
out["moments with no label"] = gaps
out["beats"] = [{"scene": s, "beat": i, "at": f"{int(b['start'] // 60)}:{b['start'] % 60:04.1f}", "start": round(b["start"], 2), "end": round(b["end"], 2), "say": b["say"]} for (s, i), b in at.items()]

# 3 numbers
say = " ".join(b["say"] for s in script["scenes"] for b in s["beats"]); seen = say + " " + " ".join(r[2] for r in ROWS)
row = lambda i: next(r[2] for r in ROWS if r[0] == i)
assert row("row.query") == " | ".join(f"{v:.1f}" for v in F["query"])
assert row("row.keys") == " | ".join(f"{a:.1f} {b:.1f}" for a, b in F["keys"])
assert row("row.scores") == " | ".join(f"{v:.1f}" for v in F["score"])
for (a, b), s in zip(F["keys"], F["score"]): assert round(F["query"][0] * a + F["query"][1] * b + 1e-9, 1) == s
assert row("row.weights") == " | ".join(f"{v:.1f}" for v in F["weight"]) + " %"
assert row("cut.weights") == " | ".join("-" if i == 1 else f"{v:.1f}" for i, v in enumerate(F["cut"]["weight"])) + " %"
assert F["products"][1] == [8.58, -0.57] and round(8.58 - 0.57, 2) == 8.01 and F["first number of each value"][1] == 2.43 and F["first number of the mix"] == 2.41 and abs(F["six others, first number"]) < 0.005 and 7 * 7 == 49 and 49 * 96 == 4704
assert F["llama"]["heads"] == 16128 and F["heads that read"] == 96 and F["connections"] == 4704 and len(F["tokens"]) == 7 and round(F["camel"]) == 97 and round(F["weight"][1]) == 99
KNOWN = {"4,704", "8", "8.0", "2.5", "100", "99", "2.43", "2.41", "0.00", "49", "0.1", "1.43", "1.33", "97", "96", "7", "5", "1", "2", "3", "8.58", "0.57", "8.01", "1.3", "1.9", "6.6", "0.3"}
for r in ("row.query", "row.keys", "row.scores", "row.weights", "cut.weights"): KNOWN |= set(re.findall(r"\d[\d,]*(?:\.\d+)?", row(r)))
for n in re.findall(r"\d[\d,]*(?:\.\d+)?", seen):
    if n.rstrip(",.") not in KNOWN: errors.append(("number not checked", n))
for a in ("seven tokens: five words, the period, and an end mark", "seven scores", "one hundred percent", "other six", "a score of 0.1"): assert a in say, a

# 4 words
BANNED = ["machine", "beam", "link", "wire", "stage", "theater", "shadow", "cloth", "block", "spotlight", "vector", "embedding", "layer", "network", "parameter", "relevan", "context", "—", "–", "meaning", "neighbor", "ours", "armenian", "bark", "push", "llama", "wins", "most often", "learned in training, and stays"]
for x in BANNED:
    if re.search(rf"(?<![a-z]){re.escape(x)}", say.lower()): errors.append(("word", x))
for s in script["scenes"]:
    for b in s["beats"]:
        for q in re.split(r"(?<=[.?!])\s+", b["say"]):
            if len(q.split()) > 16: errors.append(("long sentence", q))
for term in terms:
    n = len(re.findall(rf"\b{term}\b", say, re.I))
    if n < 4: errors.append(("said too seldom", term, n))
first = {"attention": "is called attention", "list": "becomes a list of numbers", "query": "makes a query", "key": "makes a key", "softmax": "A rule called softmax", "attention weight": "is called an attention weight", "value": "its value"}
for term, name in first.items():
    i = re.search(rf"\b{term}s?\b", say, re.I).start()
    if not say.index(name) <= i <= say.index(name) + len(name): errors.append(("term before its name", term))

# 5 shape of the steps
text = {s["id"]: " ".join(b["say"] for b in s["beats"]) for s in script["scenes"]}
for step, question, result, means, carry in (("compare", "How does trunk find elephant?", "We have seven scores.", "Trunk has found elephant.", "All scores go on to step two."),
                                              ("share", "How much does trunk take from each token?", "A share from softmax is called an attention weight.", "An attention weight says how much trunk takes, not which word comes next.", "Each attention weight goes on to step three."),
                                              ("mix", "What does trunk take from elephant?", "The mix is added to trunk's list.", "So trunk's list has something of elephant in it.", "The translator takes all seven lists through steps that we skip, then picks the French word.")):
    p = [text[step].index(x) for x in (question, result, means, carry)]; assert p == sorted(p), step
assert "All seven lists go into step one." in text["same"]
out["errors"] = [list(map(str, e)) for e in errors]
(HERE / "check.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(json.dumps(out["film"])); print("moments with no label", gaps)
for p in out["most words on the screen"][:6]: print("most words", p)
for e in errors: print("ERROR", e)
print("errors:", len(errors))
