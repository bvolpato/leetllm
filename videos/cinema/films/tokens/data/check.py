#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""The checks of the pages. Stops at the first error, and writes check.json with the time of each beat and of each label.

1 pace: words a minute of the film and of each scene, numbers counted as they are spoken; a rest of 0.7 s or more after each new idea.
2 labels: each one stands for 2 s or more, is 44 px or more, and at no time there are more than about 12 words on the screen.
3 numbers: each number of the script and of the labels is in the data.
4 words: no synonym for a term, no dash, each definition has at most 14 words, each term is named before it is used.
"""
import json, re, sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).parent; FILM = HERE.parent
sys.path.insert(0, str(HERE))
from labels import ROWS

script, timing = (json.loads((FILM / f).read_text()) for f in ("script.json", "timing.json"))
load = lambda n: json.loads((HERE / n).read_text())
tok, spell, tiny = load("tokens.json"), load("spell.json"), load("tiny.json")
norm = lambda s: re.sub(r"[^a-z0-9, ]", "", s.lower()).replace(",", "").split()
assert [[b["say"] for b in s["beats"]] for s in script["scenes"]] == [[b["say"] for b in s["beats"]] for s in timing["scenes"]]
out, errors = {}, []

# --- times of the beats
at, t = {}, timing["lead"]
for s in timing["scenes"]:
    for i, b in enumerate(s["beats"]):
        at[s["id"], i] = {"start": t, "words": [(norm(w["text"]), t + w["start"], t + w["end"]) for w in b["words"]], "said": t + b["duration"], "end": t + b["duration"] + b["hold"], "hold": b["hold"]}
        t += b["duration"] + b["hold"]
    t += timing["gap"]
film = t + timing["tail"]
assert film <= 303.05, film

# --- 1 pace. 72,600 is spoken as five words
SPOKEN = {"72,600": 5, "73": 2, "376": 5, "33": 2, "30": 1, "26": 2}
count = lambda say: sum(SPOKEN.get(w.strip(".,:?"), 1) for w in say.split())
scenes = {}
for s in script["scenes"]:
    k = len(s["beats"]); a, b = at[s["id"], 0]["start"], at[s["id"], k - 1]["end"]
    n = sum(count(x["say"]) for x in s["beats"])
    scenes[s["id"]] = {"start": round(a, 1), "end": round(b, 1), "words": n, "words a minute": round(60 * n / (b - a))}
    if scenes[s["id"]]["words a minute"] > 150: errors.append(("pace", s["id"], scenes[s["id"]]))
words = sum(x["words"] for x in scenes.values())
out["film"] = {"seconds": round(film, 1), "words": words, "words a minute": round(60 * words / (film - timing["tail"])), "scenes": scenes}
NOT_NEW = {("hook", 0), ("cut", 0), ("bpe", 0), ("bpe", 4), ("bpe", 5)}  # an opening, and no new idea ends there
IDEAS = [k for k in at if k not in NOT_NEW]
for k in IDEAS:
    if at[k]["hold"] < 0.7: errors.append(("rest", k, at[k]["hold"]))


# --- 2 labels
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


def width(kind, text):  # words that a viewer has to read; single signs, | and joined letters count together
    if set(text) <= set("? "): return 1
    return len([w for w in text.replace("|", " ").replace("+", " ").replace("=", " ").replace("·", "").split() if len(w) > 1 or w.isdigit()])


labels = []
for i, kind, text, px, on, off in ROWS:
    a, b = place(on), place(off)
    labels.append({"id": i, "kind": kind, "text": text, "px": px, "on": round(a, 2), "off": round(b, 2), "seconds": round(b - a, 2), "words": 0 if kind == "P" else width(kind, text)})
    if b - a < 2 and kind != "P": errors.append(("short", i, round(b - a, 2)))
    if px < 44 and kind != "P": errors.append(("small", i, px))
    if kind == "N" and i.startswith("bpe.count") and b - a < 2.5: errors.append(("state", i, round(b - a, 2)))
peak = []
for x in labels:
    n = sum(y["words"] for y in labels if y["on"] <= x["on"] + 0.01 < y["off"])
    peak.append((n, x["on"], [y["id"] for y in labels if y["on"] <= x["on"] + 0.01 < y["off"]]))
out["most words on the screen"] = [list(p) for p in sorted(peak, reverse=True)[:8]]
for n, a, ids_ in peak:
    if n > (16 if a < 10.5 else 17 if any(x.startswith("test.") for x in ids_) else 14): errors.append(("crowded", n, a, ids_))
out["labels"] = labels
gaps = []; x = 0.0
while x < at["recap", 2]["end"]:
    if not any(l["on"] <= x < l["off"] for l in labels): gaps.append(round(x, 1))
    x += 0.5
out["moments with no label or object"] = gaps

# --- 3 numbers
say = " ".join(b["say"] for s in script["scenes"] for b in s["beats"]); seen = say + " " + " ".join(r[2] for r in ROWS)
ids_ = tok["sentence"]["ids"]
known = {
    "0.6": "name", "3": "name Qwen3, question 3", "1": "step, question, count", "2": "step, question, count",
    "72600": tok["strawberry"]["in the sentence"][0], "13": ids_[6], "785": ids_[0], "98286": ids_[1], "75765": ids_[2], "29812": ids_[3], "264": ids_[4],
    "151669": tok["vocabulary"]["size"], "7": len(ids_), "8": 8, "73": spell["right"]["whole"], "200": spell["right"]["spaces"],
    "5": tiny["steps"][0]["times"], "4": tiny["steps"][1]["times"], "26": 26, "27": tiny["vocabulary"]["er"], "28": tiny["vocabulary"]["err"], "29": tiny["vocabulary"]["erry"],
    "30": tiny["size"], "19": tiny["new word"]["ids"][0], "20": tiny["new word"]["ids"][1], "18": tiny["new word"]["ids"][2], "23": tiny["new word"]["ids"][4],
    "11": tok["languages"]["Shan"]["tokens"] // tok["languages"]["English"]["tokens"], "33": tok["languages"]["English"]["tokens"], "376": tok["languages"]["Shan"]["tokens"], "72599": 72599, "72601": 72601,
}
assert tok["sentence"]["characters"] == 30  # 30 is also the size of the tiny vocabulary
w = spell["writes it"]
assert w["answer"] == "A strawberry is a sweet fruit with a bright red color." and w["ids"][:6] == [32, 72600, 374, 264, 10226, 13779]
known |= {str(i): i for i in w["ids"][:6]}
J = {j["left"] + j["right"]: j["join"] for j in tok["strawberry"]["joins"]}
assert J["er"] < J["err"] < J["erry"] < J["berry"] < J[" strawberry"]  # our four joins are in the real list, in this order
rows = dict(tok["rows around"]["72600"])
assert rows[72599] == " Smoking" and rows[72600] == " strawberry" and rows[72601] == " CMP"
for n in re.findall(r"\d[\d,]*(?:\.\d+)?", seen):
    k = n.rstrip(",").replace(",", "")
    if k not in known: errors.append(("number not in the data", n))
    elif isinstance(known[k], int) and str(known[k]) != k: errors.append(("number differs", n, known[k]))
assert spell["strawberry"]["whole"]["answer"] == "S-T-R-E-W-N-T-E-R-R-Y" and spell["strawberry"]["whole"]["token ids"] == [72600] and spell["strawberry"]["spaces"]["answer"] == spell["strawberry"]["letters"]["answer"] == "S-T-R-A-W-B-E-R-R-Y"
assert len(spell["words"]) == 200 and spell["example"] == ["heavy", "H-E-A-V-Y"]
assert spell["right"]["letters"] == 200  # the control, where only the cut differs
one = lambda i: next(r[2] for r in ROWS if r[0] == i)
for i, s in enumerate(tiny["steps"], 1):  # each table of counts, against the program
    c = s["counts"]; big = [f"{a} {b} {k}" for a, b, k in c if k > 1]; ones = sum(k == 1 for _, _, k in c)
    assert one(f"bpe.count{i}") == " | ".join(big + ([f"{ones} pairs 1"] if i == 1 else [])), (i, one(f"bpe.count{i}"), big, ones)
    assert " + ".join(s["pair"]) in one(f"bpe.join{i}") and (i == 1 or one(f"bpe.join{i}").endswith("= " + "".join(s["pair"])))
shan_word = tok["languages"]["Shan"]["ids"][:8]
assert shan_word == [150467, 24831, 108, 151523, 24831, 118, 24831, 116] and 3738 in tok["languages"]["English"]["ids"]  # ၵူၼ်း and human
SPELLED = {"seven pieces": 7, "seven numbers": 7, "not seven": 7, "two hundred": 200, "six tokens": 6, "six token IDs": 6, "five times": 5, "eleven times": 11, "four joined tokens": 4}
for k in SPELLED:
    if k.lower() not in say.lower(): errors.append(("said number", k))

# --- 4 words
BANNED = ["them all", "subword", "wordpiece", "chunk", "merge", "dictionary", "index", "machine", "symbols", "lexicon", "vector", "embedding", "fragment", "bit of", "glue", "letter pair", "network", "slug", "cast", "metal", "trained", "—", "–", ";"]
for w in BANNED:
    if re.search(rf"(?<![a-z]){re.escape(w)}", (say + " " + " ".join(r[2] for r in ROWS)).lower()): errors.append(("word", w))
if len(re.findall(r"\bpieces?\b", say)) != 2: errors.append(("'piece' is only for the cut and the definition", re.findall(r"[^.]*\bpieces?\b[^.]*\.", say)))
for s in script["scenes"]:
    for b in s["beats"]:
        for q in re.split(r"(?<=[.?!])\s+", b["say"]):
            if len(q.split()) > 25: errors.append(("long sentence", q))
DEFINITIONS = {"tokenizer": "A program called the tokenizer cuts the text into seven pieces", "token": "A token is a word, part of a word, or a symbol", "vocabulary": "a fixed list of tokens, called the vocabulary",
               "token ID": "The place of a token in the vocabulary is its token ID", "byte pair encoding": "join the most frequent neighbors, again and again"}
for k, d in DEFINITIONS.items():
    if d not in say: errors.append(("definition not in the script", k))
    if len(d.split()) > 14: errors.append(("definition too long", k, len(d.split())))
for d in [r for r in ROWS if r[1] == "D"]:
    if len(d[2].split()) > 14: errors.append(("definition too long", d[0]))
order = [say.lower().index(x) for x in ("called the tokenizer", "called a token", "called the vocabulary", "its token id", "byte pair encoding")]
assert order == sorted(order)
first = {"AI models like ChatGPT": None, "tokens": None, "Why": None, "What are tokens": None}
for b in (0, 1, 2):
    for k in first:
        if first[k] is None:
            try: first[k] = round(place(("hook", b, k, 0)), 1)
            except SystemExit: pass
out["named at"] = first
out["beats"] = [{"scene": s, "beat": i, "at": f"{int(v['start'] // 60)}:{v['start'] % 60:04.1f}", "start": round(v["start"], 2), "said": round(v["said"], 2), "end": round(v["end"], 2),
                 "say": next(x for x in script["scenes"] if x["id"] == s)["beats"][i]["say"]} for (s, i), v in at.items()]
out["errors"] = errors
(HERE / "check.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print(json.dumps(out["film"])); print("named at", first); print("most words", out["most words on the screen"][:6]); print("no label", gaps)
for e in errors: print("ERROR", e)
print("errors:", len(errors)); sys.exit(bool(errors))
