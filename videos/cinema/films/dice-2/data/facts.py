#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""facts.json: each number and each text that the film shows, taken from the runs (bars.json, texts.json, agree.json, chats.json, draw.json)."""
import json
from pathlib import Path
H = Path(__file__).parent
bars, texts, agree, chats, draw = (json.loads((H / f"{n}.json").read_text()) for n in ("bars", "texts", "agree", "chats", "draw"))
a = bars["Are you alive?"]; t1 = a["1.0"]["top"]
w = [round(x[1]) for x in t1[:5]]; rest = round(a["1.0"]["others after 5"])
f = {"model": "Qwen/Qwen3-0.6B, 0.6 billion numbers, thinking off, float32, CPU", "question": "Are you alive?",
     "bars": {"names": [x[0] for x in t1[:5]], "percent": [round(x[1], 2) for x in t1[:5]], "whole": w, "others": rest, "sum of the whole numbers": sum(w) + rest, "other tokens": bars["tokens"] - 5,
              "ends": [round(x[2], 2) for x in t1[:5]], "ends whole": [round(x[2]) for x in t1[:5]]},
     "numbers": {"first chat (seed 1)": [x["u"] for x in texts["seed 1"]["steps"]], "second chat (seed 25)": [x["u"] for x in texts["seed 25"]["steps"]]},
     "first chat": {"text": texts["seed 1"]["text"], "tokens": [[x["token"], round(x["p"], 2)] for x in texts["seed 1"]["steps"]], "ended": texts["seed 1"]["ended"]},
     "second chat": {"text": texts["seed 25"]["text"], "tokens": [[x["token"], round(x["p"], 2)] for x in texts["seed 25"]["steps"]], "ended": texts["seed 25"]["ended"]},
     "test": {"text": texts["seed 1, first number of seed 25"]["text"], "ended": texts["seed 1, first number of seed 25"]["ended"]},
     "reverse test": {"text": texts["seed 25, first number of seed 1"]["text"], "same in A and B": agree["seed 25, first number of seed 1"]["same"], "top-p 0.75 keeps": agree["top-p 0.75 keeps"]},
     "just": {k: round(texts["seed 25"]["steps"][6][k], 4) for k in ("u", "p", "from", "to", "rank")} | {"one in": round(100 / texts["seed 25"]["steps"][6]["p"])},
     "greedy loop": {k: texts["greedy, plain text: I am alive."][k] for k in ("tokens", "rounds from the start", "only the loop")},
     "greedy grapes": texts["greedy: Can dogs eat grapes?"]["text"][:60], "grapes bars": [[x[0], round(x[1])] for x in bars["Can dogs eat grapes?"]["1.0"]["top"][:3]],
     "temperature 0.5": {"whole": [round(x[1]) for x in a["0.5"]["top"][:3]], "51.18 is": a["0.5"]["51.18 is"], "paper": {"squares": [round(x * x) for x in (48.5, 29.3, 13.2)], "As and Hi": round(1.7 ** 2 + 0.9 ** 2)}},
     "temperature 2": {"first three": round(sum(x[1] for x in a["2.0"]["top"][:3]), 3), "five": round(sum(x[1] for x in a["2.0"]["top"][:5])), "others": round(a["2.0"]["others after 5"]), "each of the five": [round(x[1]) for x in a["2.0"]["top"][:5]], "51.18 is": a["2.0"]["51.18 is"], "sum of roots": a["sum of roots of the percents"]},
     "temperature 1, 51.18 is": a["1.0"]["51.18 is"],
     "line": {"tokens that begin in the last ... meters": a["tokens that begin after"], "at least this wide, meters": a["tokens at least this wide, meters"], "thinner than an atom": a["thinner than an atom (1e-10 m)"]},
     "top-p 0.9": {"kept": a["1.0"]["kept at 0.9"], "shares": [round(100 * x[1] / t1[2][2], 2) for x in t1[:3]], "whole": [round(100 * x[1] / t1[2][2]) for x in t1[:3]], "text": texts["seed 25, top-p 0.9"]["text"],
                   "seventh throw": {k: texts["seed 25, top-p 0.9"]["steps"][6][k] for k in ("token", "kept")}, "seventh bars": texts["seed 25"]["steps"][6]["top"][:5]},
     "chats": {k: chats[k] for k in chats if k != "rows"}, "draw": draw, "programs A and B": {k: v["same"] for k, v in agree.items() if isinstance(v, dict) and "same" in v}, "float64": {k: agree[k] for k in ("51.18 in float64", "T 2 in float64", "first bars in float64")}}
p = f["temperature 0.5"]["paper"]; s = p["squares"] + [p["As and Hi"]]; p["sum"] = sum(s); p["shares"] = [round(100 * x / sum(s)) for x in s[:3]]
(H / "facts.json").write_text(json.dumps(f, indent=1, ensure_ascii=False) + "\n"); print(json.dumps(f, ensure_ascii=False)[:6000])
