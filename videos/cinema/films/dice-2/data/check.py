#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""The checks of the pages. Writes check.json with the time of each beat and label, and prints each problem.

1 pace: at most 120.5 words a minute of the film and 135 in a scene, a rest of 0.7 s or more after each beat, 1 s or more after each result,
  1.4 s or more after each question to the viewer. 5 shape: each step has its question, its result and its carry-over.
2 labels: 2 s or more (what is named in a row may be shorter), 44 px or more, at no time more than 12 words.
3 numbers: each number of the script and of the labels is in facts.json.
4 words: no synonym for a term, no dash, no long sentence, each definition has at most 14 words, each term is named before it is used.
"""
import json, re, sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).parent; FILM = HERE.parent
sys.path.insert(0, str(HERE))
from labels import ROWS

script, timing, F = json.loads((FILM / "script.json").read_text()), json.loads((FILM / "timing.json").read_text()), json.loads((HERE / "facts.json").read_text())
norm = lambda s: re.sub(r"[^a-z0-9, ]", "", s.lower()).replace(",", "").split()
assert [[b["say"] for b in s["beats"]] for s in script["scenes"]] == [[b["say"] for b in s["beats"]] for s in timing["scenes"]]
out, errors = {}, []
at, t = {}, timing["lead"]
for s in timing["scenes"]:
    for i, b in enumerate(s["beats"]):
        at[s["id"], i] = {"say": b["say"], "start": t, "words": [(norm(w["text"]), t + w["start"], t + w["end"]) for w in b["words"]], "said": t + b["duration"], "end": t + b["duration"] + b["hold"], "hold": b["hold"]}
        t += b["duration"] + b["hold"]
    t += timing["gap"]
film = t + timing["tail"]
if film > 350.5: errors.append(("length", film))

# 1 pace
scenes = {}
for s in script["scenes"]:
    k = len(s["beats"]); a, b = at[s["id"], 0]["start"], at[s["id"], k - 1]["end"]; n = sum(len(x["say"].split()) for x in s["beats"])
    scenes[s["id"]] = {"start": round(a, 1), "end": round(b, 1), "words": n, "words a minute": round(60 * n / (b - a))}
    if 60 * n / (b - a) > 135.5: errors.append(("pace", s["id"], scenes[s["id"]]))
plain = sum(x["words"] for x in scenes.values()); pace = 60 * plain / (film - timing["tail"])
if pace > 120.5: errors.append(("pace of the film", round(pace, 1)))
out["film"] = {"seconds": round(film, 1), "voice ends": round(film - timing["tail"], 1), "words": plain, "words a minute": round(pace, 1), "scenes": scenes}
RESULTS = [("bars", 4), ("throw", 4), ("throw", 5), ("test", 3), ("test", 5), ("greedy", 3), ("greedy", 5), ("greedy", 6), ("temperature", 1), ("temperature", 2), ("temperature", 3), ("temperature", 4), ("temperature", 5), ("tail", 2), ("tail", 4), ("tail", 5), ("tail", 7), ("recap", 1), ("recap", 2)]
for k in at:
    if at[k]["hold"] < 0.7 or k in RESULTS and at[k]["hold"] < 1.0: errors.append(("rest", k, at[k]["hold"]))
for k in (("hook", 2), ("throw", 3), ("test", 2)):
    if not at[k]["say"].endswith("?") or at[k]["hold"] < 1.4: errors.append(("question with no rest", k, at[k]["hold"]))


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


width = lambda kind, text: 0 if kind == "P" else len([w for w in text.replace("|", " ").replace("+", " ").replace("=", " ").replace(">", " ").replace("·", "").split() if len(w) > 1 or w.isdigit() or w == "I"])
labels = []
for i, kind, text, px, on, off in ROWS:
    a, b = place(on), place(off)
    labels.append({"id": i, "kind": kind, "text": text.lstrip("@"), "px": px, "on": round(a, 2), "off": round(b, 2), "seconds": round(b - a, 2), "words": width(kind, text)})
    if b - a < 2: errors.append(("short", i, round(b - a, 2)))
    if px < 44: errors.append(("small", i, px))
peak = []
for x in labels:
    on = [y for y in labels if y["on"] <= x["on"] + 0.01 < y["off"]]
    peak.append((sum(y["words"] for y in on), x["on"], [y["id"] for y in on]))
out["most words on the screen"] = [list(p) for p in sorted(peak, reverse=True)[:8]]
for n, a, i in peak:
    if n > 12: errors.append(("crowded", n, a, i))
out["labels"] = labels
gaps, x = [], 0.0
while x < film - timing["tail"]:
    if not any(l["on"] <= x < l["off"] for l in labels): gaps.append(round(x, 1))
    x += 0.5
out["moments with no label"] = gaps
out["beats"] = [{"scene": s, "beat": i, "at": f"{int(b['start'] // 60)}:{b['start'] % 60:04.1f}", "start": round(b["start"], 2), "end": round(b["end"], 2), "say": b["say"]} for (s, i), b in at.items()]

# 3 numbers
say = " ".join(b["say"] for s in script["scenes"] for b in s["beats"]); seen = say + " " + " ".join(r[2] for r in ROWS)
M = json.loads((HERE / "more.json").read_text())
b, T5, T2, L, P, C = F["bars"], F["temperature 0.5"], F["temperature 2"], F["line"], F["top-p 0.9"], F["chats"]
assert b["names"] == ["I", "Yes", "Hello", "As", "Hi"] and b["whole"] == [49, 29, 13, 2, 1] and b["others"] == 6 and b["sum of the whole numbers"] == 100 and b["other tokens"] == 151664
assert b["ends"][:2] == [48.55, 77.88] and b["ends whole"][:3] == [49, 78, 91]
assert [round(x, 2) for x in F["numbers"]["first chat (seed 1)"]][:1] == [51.18] and round(F["numbers"]["second chat (seed 25)"][0], 2) == 16.07 and round(F["just"]["u"], 2) == 99.09
assert F["first chat"]["text"] == "Yes, I am alive." and F["first chat"]["ended"] and F["second chat"]["text"] == "I am not alive. I just passed away. If you have any questions, feel free to ask." and F["second chat"]["ended"]
assert [round(x[1]) for x in F["first chat"]["tokens"][1:6]] == [100, 100, 99, 89, 90] and [x[0] for x in F["first chat"]["tokens"][:6]] == ["Yes", ",", " I", " am", " alive", "."]
assert [round(x[1]) for x in F["second chat"]["tokens"][1:4]] == [93, 49, 46] and [x[0] for x in F["second chat"]["tokens"][:4]] == ["I", " am", " not", " alive"]
assert F["test"]["text"].startswith("I'm not your child, I'm just a helpful AI assistant here.") and 3500 < F["just"]["one in"] < 4500
assert F["greedy loop"] == {"tokens": 1000, "rounds from the start": 111, "only the loop": True} and F["greedy grapes"].startswith("Yes, dogs can eat grapes, but in moderation.") and F["grapes bars"] == [["Yes", 48], ["D", 42], ["No", 7]] and M["loops with chance"]["1.0"] == [0, 16] and M["grapes, greedy, 18 tokens"]["Can a dog eat grapes?"].startswith("No, a dog cannot") and M["grapes, greedy, 18 tokens"]["after D"].startswith("Dogs can eat grapes") and M["of these with passed away"] == 0
assert T5["whole"] == [69, 25, 5] and T5["paper"] == {"squares": [2352, 858, 174], "As and Hi": 4, "sum": 3388, "shares": [69, 25, 5]} and T5["51.18 is"][0] == "I"
assert (T2["five"], T2["others"]) == (23, 77) and T2["each of the five"] == [9, 7, 4, 2, 1] and [round(x, 1) for x in (T2["sum of roots"]["five"], T2["sum of roots"]["others"])] == [18.3, 62.8] and T2["51.18 is"][0] == "Language" and F["temperature 1, 51.18 is"][0] == "Yes"
assert L["thinner than an atom"] == 11380 and [L["tokens that begin in the last ... meters"][k] for k in ("6.27", "1", "0.1", "0.01", "0.001")] == [151664, 151625, 151246, 147463, 126220]
assert P["kept"] == 3 and round(100 - T2["first three"]) == 80 and round(100 - b["ends"][2]) == 9 and P["text"].startswith("I am not alive. I have no body, but I am a part of the collective consciousness of the universe.") and sum(P["whole"]) in (99, 100)
assert json.loads((HERE / "agree.json").read_text())["our words, temperature 1, seed 1, 24 tokens"]["same"] and json.loads((HERE / "agree.json").read_text())["our words, temperature 1, seed 1, 24 tokens"]["A"].startswith(" I eat. My body is mature.")
assert F["reverse test"]["text"].startswith("Yes, I am alive.") and F["reverse test"]["same in A and B"] and F["reverse test"]["top-p 0.75 keeps"] == 2
assert C["chats"] == 400 and C["answers with one or more outside 90"] == 318 and C["tokens at most"] == 24
assert all(v for k, v in F["programs A and B"].items() if k != "seed 2, T 2")
assert F["float64"]["51.18 in float64"] == {"0.5": "I", "1": "Yes", "2": "Language"}
KNOWN = "80 3 151,000 75 0.75 147,463 24 42 9 18.3 62.8 24 30 500 78.69 0.1 95.05 14.42 94.86 31.18 42.33 82.77 0.6 49 29 13 2 1 151,664 6 100 51.18 48.55 77.88 78 99 89 90 93 46 16.07 16 400 111 1,000 48 7 0.5 48.5 2,352 29.3 858 13.2 174 4 3,388 69 25 5 23 77 0 10 151,625 151,246 147,463 126,220 147,000 11,000 11,380 99.09 4,000 0.9 91 53 32 15 51 " + str(C["answers with one or more outside 90"])
known = set(KNOWN.split())
for n in re.findall(r"\d[\d,]*(?:\.\d+)?", seen):
    if n.rstrip(",") not in known: errors.append(("number not checked", n))

# 4 words
terms = json.loads((FILM / "terms.json").read_text())
BANNED = ["machine", "dice", "die ", "roll", "slat", "logit", "nucleus", "distribution", "parameters", "weights", "odds", "draw", "choose", "sharper", "track", "meter", "—", "–", ";"]
for x in BANNED:
    if re.search(rf"(?<![a-z]){re.escape(x)}", say.lower()): errors.append(("word", x))
for s in script["scenes"]:
    for q in s["beats"]:
        for y in re.split(r"(?<=[.?!])\s+", q["say"]):
            if len(y.split()) > 16: errors.append(("long sentence", y))
for term in terms:
    n = len(re.findall(rf"\b{term}\b", say, re.I))
    if n < 4: errors.append(("said too seldom", term, n))
for term, name in {"sampling": "This is called sampling", "token": "next token. A token is a word, or a part of a word", "probability": "gives a probability for each possible next token", "random number": "This ball is a random number", "greedy decoding": "called greedy decoding", "temperature": "The first setting is temperature, a number", "top-p": "The second setting is top-p, a number"}.items():
    i = re.search(rf"\b{term}\b", say, re.I).start()
    if name not in say or not say.index(name) - 60 <= i <= say.index(name) + len(name): errors.append(("term before its name", term))
text = {s["id"]: " ".join(b["say"] for b in s["beats"]) for s in script["scenes"]}
for step, parts in {"bars": ("The question goes into a small Qwen3", "The model gives a probability for each possible next token.", "Now we have the bars", "They go into step two."), "throw": ("Who picks the word?", "It lays the bars end to end", "So the ball lands on Yes: the next token.", "This picking by chance is sampling.", "Yes joins the text."),
                    "greedy": ("Step three: the settings. Two of them change the bars, before the ball falls.", "greedy decoding", "So most likely is not always true.", "One reason why chats keep sampling.")}.items():
    p = [text[step].index(x) for x in parts]; assert p == sorted(p), step
out["errors"] = [list(map(str, e)) for e in errors]
(HERE / "check.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(json.dumps(out["film"])); print("moments with no label", gaps); print("most words", out["most words on the screen"][:4])
for e in errors: print("ERROR", e)
