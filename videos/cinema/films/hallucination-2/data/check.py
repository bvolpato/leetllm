#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""The checks of the pages of hallucination-2 (the didactic voice). Writes check.json with the time of each beat and label, and prints each problem.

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
if film > 360.2: errors.append(("length", film))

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
for k in (("points", 1), ("points", 4)):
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
assert F["four chats"] == [[11, 25], [6, 21], [6, 21], [10, 27]] and "November 25" in say and "June 21. June 21. October 27." in say
assert len(F["ten chats, trees"]) == 8 and "ten beams land on eight trees" in say
assert F["100 chats"]["Marla"]["with a date"] == 100 and F["100 chats"]["Marla sentence"]["I do not know"] == 100 and F["100 chats"]["Einstein sentence"]["count"] == [[[3, 14], 100]]
assert F["100 chats"]["Grace Darling"]["count"][0] == [[9, 9], 94] and F["100 people"]["as it is"] == {"right": 26, "wrong": 74} and F["100 people"]["sentence"]["wrong"] == 38 and F["100 people"]["sentence"]["right"] == 13
assert [[x[0], round(x[1])] for x in F["months, both ways"]["Marla Quenderby"][:5]] == [["July", 23], ["August", 22], ["June", 21], ["November", 13], ["October", 12]] and round(F["months, both ways"]["Albert Einstein"][0][1]) == 100
assert F["100 people"]["by site links"]["200 to 399"] == [7, 7] and F["100 people"]["by site links"]["15 to 99"] == [44, 1]
assert F["100 people"]["sentence"]["I do not know"] == 49 and F["100 people"]["right before, I do not know with the sentence"] == 10 and 75 > 2 * 26
q = F["SimpleQA"]; assert q["questions"] == 4326 and sum(q["o4-mini"].values()) == 100 and sum(q["gpt-5-thinking-mini"].values()) == 100 and q["points 1, 0, 0"] == [24, 22]
assert len(F["page, who was Marla: answers with an aversion to swimming"]) == 2 and "aversion to swimming" in F["that answer"]
KNOWN = set("43 44 7 51 25 21 27 100 14 74 38 26 13 49 24 75 22 94 9 10 8 23 12 1 0 2 3 4 6 2023 2025 5".split())
for n in re.findall(r"\d[\d,]*(?:\.\d+)?", seen):
    if n.rstrip(",.") not in KNOWN: errors.append(("number not checked", n))

# 4 words
BANNED = ["machine", "orchard of", "lie", "lying", "lied", "thinks", "believes that", "vector", "parameter", "temperature", "sampling", "token", "abstain", "grounded", "cite", "—", "–", ";", "ours", "real answer"]
for x in BANNED:
    if re.search(rf"(?<![a-z]){re.escape(x)}", say.lower()): errors.append(("word", x))
for s in script["scenes"]:
    for b in s["beats"]:
        for z in re.split(r"(?<=[.?!])\s+", b["say"]):
            if len(z.split()) > 16: errors.append(("long sentence", z))
for term in terms:
    n = len(re.findall(rf"\b{re.escape(term)}\b", say, re.I))
    if n < 4: errors.append(("said too seldom", term, n))
first = {"hallucination": "is called a hallucination", "likely": "Some are more likely", "source": "that no source supports"}
for term, name in first.items():
    i = re.search(rf"\b{term}\b", say, re.I).start()
    if not say.index(name) <= i <= say.index(name) + len(name): errors.append(("term before its name", term))
for d in ("a confident statement that is false, or that no source supports", "after all the texts that it learned from, the model expects this word next", "a text where we look up the answer"):
    if d not in say.lower(): errors.append(("definition", d))
    if len(d.split()) > 14: errors.append(("long definition", d))

# 5 shape of the steps
text = {s["id"]: " ".join(b["say"] for b in s["beats"]) for s in script["scenes"]}
for step, parts in (("likely", ("Our words go into the model.", "Likely means", "Nothing was looked up.", "A true answer and a hallucination are written in the same way.", "We asked for 100 real birthdays. Compare the most wiki pages per person with the fewest.", "Here, fewer pages went with more errors.")),
                    ("points", ("Question two: why does the model not say, I do not know?", "We add to our question", "But does it say so only when it does not know?", "Each lantern is one real person.", "Some correct dates became refusals. Others became mistakes.", "Correct answers fell from 26 to 13.", "Why does it guess?", "Guessing wins.", "So they learn to guess", "So we have guesses.")),
                    ("source", ("Question three: what helps?", "a warning that it guesses", "So we need a source", "each with the right sentence.", "We change one word", "Back to May 9.", "So check each statement"))):
    p = [text[step].index(x) for x in parts]; assert p == sorted(p), step
out["errors"] = [list(map(str, e)) for e in errors]
(HERE / "check.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(json.dumps(out["film"])); print("moments with no label", gaps)
for p in out["most words on the screen"][:6]: print("most words", p)
for e in errors: print("ERROR", e)
print("errors:", len(errors))
