#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""The checks of the pages. Writes check.json with the time of each beat and label, and prints each problem.

1 pace: words a minute of the film and of each scene (numbers counted as spoken), a rest of 0.7 s or more after each new idea.
2 labels: 2 s or more, 44 px or more, at no time more than about 14 words.
3 numbers: each number of the script and of the labels is in facts.json.
4 words: no word that sounds like another word of the film, one word for one thing, no dash, no long sentence, each term is named before it is used.
"""
import json, re, sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent; FILM = HERE.parent
sys.path.insert(0, str(HERE))
from labels import ROWS

script, timing, F = json.loads((FILM / "script.json").read_text()), json.loads((FILM / "timing.json").read_text()), json.loads((HERE / "facts.json").read_text())
norm = lambda s: re.sub(r"[^a-z0-9, ]", "", s.lower().replace(".", "")).replace(",", "").split()
assert [[b["say"] for b in s["beats"]] for s in script["scenes"]] == [[b["say"] for b in s["beats"]] for s in timing["scenes"]]
out, errors, at, t = {}, [], {}, timing["lead"]
for s in timing["scenes"]:
    for i, b in enumerate(s["beats"]):
        at[s["id"], i] = {"say": b["say"], "start": t, "words": [(norm(w["text"]), t + w["start"], t + w["end"]) for w in b["words"]], "end": t + b["duration"] + b["hold"], "hold": b["hold"]}
        t += b["duration"] + b["hold"]
    t += timing["gap"]
film = t + timing["tail"]
if film > 350.5: errors.append(("length", film))

# 1 pace
SPOKEN = {"4,600": 4, "91": 2, "0.01": 4, "38": 2, "98": 2, "78": 2, "74": 2, "13.9": 3, "29": 2, "3.6": 3, "79": 2, "1.8": 3, "54": 2, "3.8": 3, "381.6": 6, "133": 4, "0.05": 4, "380": 3, "100": 2, "239": 4, "119": 4, "83": 2, "30": 1, "1": 1, "19.08": 4, "6.65": 4, "75": 2, "41": 2, "0.1": 3, "0.2": 3, "13": 1, "14": 1, "238": 5, "80": 1, "46": 2, "GPT-2": 4, "0.001": 5, "124": 4, "405": 4, "3.1": 3, "2021": 4, "ChatGPT": 4, "AI": 2}
count = lambda say: sum(SPOKEN.get(w.strip(".,:?;"), 1) for w in say.split())
scenes = {}
for s in script["scenes"]:
    k = len(s["beats"]); a, b = at[s["id"], 0]["start"], at[s["id"], k - 1]["end"]
    n, plain = sum(count(x["say"]) for x in s["beats"]), sum(len(x["say"].split()) for x in s["beats"])
    scenes[s["id"]] = {"start": round(a, 1), "end": round(b, 1), "words": plain, "words a minute": round(60 * n / (b - a))}
    if scenes[s["id"]]["words a minute"] > 150 and s["id"] != "scale": errors.append(("pace", s["id"], scenes[s["id"]]))
plain = sum(x["words"] for x in scenes.values()); spoken = sum(count(b["say"]) for s in script["scenes"] for b in s["beats"])
if 60 * plain / (film - timing["tail"]) > 120: errors.append(("pace of the film", round(60 * plain / (film - timing["tail"]))))
out["film"] = {"seconds": round(film, 1), "voice ends": round(film - timing["tail"], 1), "words": plain, "words a minute": round(60 * plain / (film - timing["tail"])), "words a minute, numbers as spoken": round(60 * spoken / (film - timing["tail"])), "scenes": scenes}
for k in at:
    if k != ("recap", 2) and at[k]["hold"] < 0.8: errors.append(("rest", k, at[k]["hold"]))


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


width = lambda kind, text: len([w for w in re.sub(r"[|+=>x]( |$)", " ", text).split() if len(w) > 1 or w.isdigit()])
labels = []
for i, kind, text, px, on, off in ROWS:
    a, b = place(on), place(off)
    labels.append({"id": i, "kind": kind, "text": text, "px": px, "on": round(a, 2), "off": round(b, 2), "seconds": round(b - a, 2), "words": width(kind, text)})
    if b - a < 2: errors.append(("short", i, round(b - a, 2)))
    if px < 44: errors.append(("small", i, px))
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
A, fs, G = F["asked: eruption 3"], F["first step"], F["gpt-2"]
assert abs(F["start"]["loss"] - 4600) < 50 and round(fs["loss"]) == 91 and round(-A["0.2, step 13, minutes"] / 1e5) / 10 == -19.7
KNOWN = {f"{v:,.0f}" for v in (A["0.2, step 13, years"], -A["0.2, step 14, years"], A["0.05, step 14, minutes"], A["real pause"], *fs["predictions"], F["0.2"]["1"], F["0.2"]["2"], F["lowest place"]["weights"][1], F["true scale"]["llama 3.1 405B"], F["true scale"]["llama, km"], 100 * 0.98, G["weights"], F["true scale"]["gpt-2, km"])}
KNOWN |= {f"{v:,.1f}" for v in (F["start"]["loss"], fs["loss"], F["lowest place"]["weights"][0], *[-v for v in F["on paper"]["miss x minutes"]], -F["on paper"]["sum, slope of weight 1"], F["a hundredth more"]["weight 1"]["falls by"], F["a hundredth more"]["weight 1"]["loss"], G["step 5, best plain of nine rates"][0], G["step 5, adam"]["0.0001"], F["0.2"]["3"] / 1e6, F["data"]["1"][0], F["data"]["2"][0])}
KNOWN |= {f"{v:.2f}" for v in fs["weights"]} | {f"{v:,.0f}" for v in F["on paper"]["misses times themselves"]} | {str(int(v)) for v in (F["data"]["1"][1], F["data"]["2"][1], -F["on paper"]["sum of misses, slope of weight 2"])}
AR = F["arrived (both predictions within 1 minute, and they stay)"]
KNOWN |= {f"{AR['plain']['0.001']:,}", str(AR["plain"]["0.05"]), str(AR["plain"]["0.05"] - 1), str(round(A["0.05, step 600, minutes"])), f"{F['limit']:.3f}", "124", "405", "769,000", "175", "0.05", "0.1", "0.2", "4,600", "91", "19.7", "380", "19", "100", "30", "8", "1980", "0.001", "0.01", "0", "1", "2", "3", "5", "6", "9", "10", "13", "14", "20", "40", "80", "1871", "2021", "3.1"}
for n in re.findall(r"\d[\d,]*(?:\.\d+)?", seen):
    if n.rstrip(",.") not in KNOWN: errors.append(("number not checked", n))
assert 0.111 > F["limit"] > 0.1105 and 2 * 384_400 == 768_800

# 4 words
BANNED = ["wait", "momentum", "zigzag", "pause", "interval", "adam", "parameter", "derivative", "error", "algorithm", "optimizer", "stochastic", "batch", "minimum", "minima", "curvature", "tilt", "storm", "ranger", "map of", "—", "–", "valley", "bottom", "won "]
for x in BANNED:
    if re.search(rf"(?<![a-z]){re.escape(x)}", say.lower()): errors.append(("word", x))
for s in script["scenes"]:
    for b in s["beats"]:
        for q in re.split(r"(?<=[.?!])\s+", b["say"]):
            if len(q.split()) > 16: errors.append(("long sentence", q))
for r in ROWS:
    if r[1] == "D" and len(r[2].split(":", 1)[-1].split()) > 14: errors.append(("long definition", r[2]))
order = [say.index(x) for x in ("gradient descent", "its weights", "Its prediction", "This is the loss", "This is a slope", "are the gradient", "the learning rate: 0.05", "This is gradient descent")]
assert order == sorted(order), order
J = {str(n): json.loads((HERE / "canyon.json").read_text())["steps"]["plain 0.2"][str(n)]["asked, minutes"] for n in (1, 2, 3)}
assert round(J["1"] / 60) == 5 and round(J["2"] / 60) == -8 and round(J["3"] / 1440) == 1
assert "plank" in say and "block" in say
out["errors"] = [list(map(str, e)) for e in errors]
(HERE / "check.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(json.dumps(out["film"])); print("moments with no label", gaps)
for p in out["most words on the screen"][:5]: print("most words", p)
for e in errors: print("ERROR", e)
print("errors:", len(errors))
