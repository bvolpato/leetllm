#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""The checks of the pages. Writes check.json with the time of each beat and label, and prints each problem.

1 pace: words a minute of the film and of each scene (numbers counted as spoken), a rest of 0.7 s or more after each new idea.
2 labels: 2 s or more, 44 px or more, at no time more than about 14 words.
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
if film > 359.9: errors.append(("length", film))

# 1 pace
SPOKEN = {"10": 1, "2,743": 5, "2,740": 5, "100": 2, "96": 2, "57,000": 3, "115": 4, "315": 3, "250": 3, "80": 1, "KV": 2}
count = lambda say: sum(SPOKEN.get(w.strip(".,:?"), 1) for w in say.split())
scenes = {}
for s in script["scenes"]:
    k = len(s["beats"]); a, b = at[s["id"], 0]["start"], at[s["id"], k - 1]["end"]
    n, plain = sum(count(x["say"]) for x in s["beats"]), sum(len(x["say"].split()) for x in s["beats"])
    scenes[s["id"]] = {"start": round(a, 1), "end": round(b, 1), "words": plain, "words a minute": round(60 * plain / (b - a))}
    if scenes[s["id"]]["words a minute"] > 121: errors.append(("pace", s["id"], scenes[s["id"]]))
plain = sum(x["words"] for x in scenes.values())
spoken = sum(count(b["say"]) for s in script["scenes"] for b in s["beats"])
out["film"] = {"seconds": round(film, 1), "words": plain, "words a minute": round(60 * plain / (film - timing["tail"])), "words a minute, numbers as spoken": round(60 * spoken / (film - timing["tail"])), "scenes": scenes}
NOT_NEW = {("keep", 10)}  # an opening, and the start of the test
for k in at:
    if k not in NOT_NEW and at[k]["hold"] < 0.7: errors.append(("rest", k, at[k]["hold"]))


# 2 labels
def place(p):
    scene, beat, phrase, d = p; b = at[scene, beat]
    if phrase == "start": return b["start"] + d
    if phrase == "end": return b["end"] + d
    phrase, _, nth = phrase.partition("#")
    want, k = norm(phrase), int(nth or 1)
    for i in range(len(b["words"])):
        got, j = [], i
        while len(got) < len(want) and j < len(b["words"]): got += b["words"][j][0]; j += 1
        if got[:len(want)] == want:
            k -= 1
            if k == 0: return b["words"][i][1] + d
    raise SystemExit(f"no words {phrase!r} in {scene} {beat}: {[w[0] for w in b['words']]}")


width = lambda kind, text: 1 if kind == "P" else len([w for w in text.replace("|", " ").replace("+", " ").replace("=", " ").replace("·", "").split() if len(w) > 1 or w.isdigit()])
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
out["most words on the screen"] = [list(p) for p in sorted(peak, reverse=True)[:8]]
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
w, c, ch, sw, si, nl = F["worked"], F["count"]["4_tokens"], F["change"], F["swap"], F["size"], F["not_learning"]
rows = w["rows"]
assert w["query_paper"] == [-1.5, -1.2, -1.6, -2.2] and rows[3]["key_paper"] == [0.8, -2.1, -1.5, 1.5] and rows[3]["products_paper"] == [-1.2, 2.52, 2.4, -3.3] and rows[3]["score_paper"] == 0.42
assert [r["share_shown"] for r in rows] == [1, 1, 1, 96, 0, 1] and [round(r["score_paper"], 1) for r in rows] == [-4.3, -4.9, -3.9, 0.4, -5.3, -4.6]
assert w["taken"] == [-0.12, -0.11, 0.21, 0.08] and w["next"][0] == [" rabbit", 86.5]
assert [x[1] for x in c["steps_with"]] == [6, 1, 1, 1] and [x[1] for x in c["steps_without"]] == [6, 7, 8, 9] and c["same_text"] and F["count"]["24_tokens"]["same_text"]
assert (c["made_with_cache"], c["made_without"]) == (9, 30)
assert ch["last"]["before_it"] == 5120 and ch["last"]["before_it_changed"] == 0 and ch["first"]["changed_numbers"][3] == [" rabbit", 896, 1024]
assert all(x[1] > 0 for x in ch["first"]["changed_numbers"])
for k in ("both", "values only"): assert (sw[k]["swaps"], sw[k]["writes_the_stored_animal"]) == (90, 90)
k = sw["other_keys"]; assert round(k["fox"]["share_of_rabbit_in_the_shown_head"]) == 97 and int(k["a"]["share_of_rabbit_in_the_shown_head"]) == 24 and k["a"]["writes"] == " dog" and k["fox"]["writes"] == " rabbit"
assert sw["keys only"]["writes_the_animal_of_the_text"] == 90 and sw["rabbit_with_fox"]["both"][0] == [" fox", 92.7] and sw["rabbit_with_fox"]["keys only"][0][0] == " rabbit" and sw["rabbit_with_fox"]["values only"][0][0] == " fox"
assert si["tokens_of_chapter_and_question"] == 2743 and si["numbers"] == 157294592 and round(si["bytes_of_one_token"] / 1000) == 115 and round(si["cache_bytes"] / 1e6) == 315 and round(si["text_bytes"] / 1000) == 12 and si["readers_on_the_chip"] == 250
assert si["numbers_of_one_token"] == 2 * 28 * 1024 == 57344  # "about 57,000 numbers for each token"
fox = json.loads((HERE / "rows.json").read_text())["fox"]  # again 3: rabbit becomes fox, the three tokens before it keep their numbers
assert [x["token"] for x in fox] == ["Alice", " saw", " a", " fox", ".", " The"] and all(fox[i][k] == rows[i][k] for i in range(3) for k in ("key_paper", "value")) and fox[3]["key_paper"] == [0.9, -2.2, -1.9, 1.5] and fox[3]["value"] == [-0.18, -0.12, 0.15, 0.12]
assert nl["changed"] == 0 and nl["model_numbers"] == 596049920
KNOWN = "80 250 12 315 10 90 2,740 1 17 42 07 97 24 4.3 4.9 3.9 5.3 4.6 0.12 0.11 0.21 0.08 0.6 3 1 2 4 5 6 7 8 9 30 10 12 100 -1.2 2.5 2.4 -3.3 0.4 1.2 1.5 1.6 2.2 3.3 96 86 93 128 90 5,120 0 896 1,024 2,743 2,740 157,294,592 115 315 80 250 596,049,920 2025 0.30 3.00 57,000"
known = set(KNOWN.split())
for n in re.findall(r"\d[\d,]*(?:\.\d+)?", seen):
    if n.rstrip(",") not in known: errors.append(("number not checked", n))
if "wait" in F:
    W = F["wait"]
    out["wait"] = {k: W[k] for k in ("quiet", "median_first", "range_first", "median_next", "agree")}
    x = W["agree"]["first_token_over_the_sum_of_the_12_later_ones"]; assert min(x["first"] + x["letter"]) > 1 and len(W["runs"]) == 7 and W["work"]["other"]["tokens"] - W["work"]["other"]["kept"] == 22
    assert W["texts"]["other"].startswith("Dinah") and W["whole_answer_with_nothing_kept"]["same_tokens"]
    assert W["work"]["letter"]["tokens"] - W["work"]["letter"]["kept"] == 2740 and W["work"]["end"]["tokens"] - W["work"]["end"]["kept"] == 10 and W["work"]["end"]["kept"] == 2733

for o in json.loads((HERE / "open.json").read_text())["open"]: errors.append(("OPEN", o["beat"], o["words"]))

# 4 words
BANNED = ["machine", "bell", "vector", "embedding", "head", "layers", "prefill", "block", "page", "shaft", "well ", "tower", "entry", "notes", "weights", "parameters", "—", "–", ";"]
for x in BANNED:
    if re.search(rf"(?<![a-z]){re.escape(x)}", say.lower()): errors.append(("word", x))
for s in script["scenes"]:
    for b in s["beats"]:
        for q in re.split(r"(?<=[.?!])\s+", b["say"]):
            if len(q.split()) > 16: errors.append(("long sentence", q))
DEFINITIONS = {"token": "a word, or part of a word", "key": "Think of the key as a label", "query": "Think of the query as a question", "value": "what the model takes", "KV cache": "in a memory: the KV cache"}
for k, d in DEFINITIONS.items():
    if d not in say: errors.append(("definition", k))
    if len(d.split()) > 14: errors.append(("long definition", k))
(HERE / "check.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(json.dumps(out["film"])); print("moments with no label", gaps); print("most words", out["most words on the screen"][:4])
for e in errors: print("ERROR", e)
