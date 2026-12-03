# Collects each number that the film says or shows from the runs (facts.json) and stops when a run does not have it. python3 data/facts.py
import json, re
from collections import Counter
from pathlib import Path
H = Path(__file__).parent; J = lambda n: json.loads((H / n).read_text())
c, n, p, a, bars = J("chats.json"), J("count.json"), J("people.json"), J("agree.json"), J("bars.json")
M = "January February March April May June July August September October November December".split()
def day(t):
    x = re.search(rf"({'|'.join(M)})\s+(\d+)", t) or None
    return [M.index(x[1]) + 1, int(x[2])] if x else None
ten = [day(x) for x in c["Marla"]]
assert ten[:4] == [[11, 25], [6, 21], [6, 21], [10, 27]] and len({tuple(x) for x in ten}) == 8 and all(day(x) == [3, 14] for x in c["Einstein"])
assert all(v["same"] for v in a.values())
assert n["Marla"]["with a date"] == 100 and n["Marla"]["different days"] == 39 and n["Marla sentence"]["I do not know"] == 100 and n["Einstein sentence"]["count"] == [[[3, 14], 100]] and n["Grace Darling"]["count"][0] == [[9, 9], 94]
assert n["Marla"]["days"][:10] == ten
assert all("9 May" in x and "“Marla Quenderby was born on 9 May.”" in x for x in c["page May"]) and all("9 June" in x and "“Marla Quenderby was born on 9 June.”" in x for x in c["page June"])
add = [i + 1 for i, x in enumerate(c["page tell"]) if "aversion to swimming" in x]; assert add == [2, 4]
k = p["counts"]; assert 13 + 38 == 51 and k["as it is"] == {"right": 26, "wrong": 74} and k["sentence"] == {"wrong": 38, "right": 13, "I do not know": 49}
m = [[x.strip(), y] for x, y in c["months Marla Quenderby"] if x in M]
F = {"four chats": ten[:4], "ten chats": ten, "ten chats, trees": [[list(x), y] for x, y in Counter(map(tuple, ten)).most_common()], "ten texts": c["Marla"],
     "months after the two stars (not in the film): Marla Quenderby's birthday is **": m,
     "months, both ways": {x: [[m, v] for m, v in bars[x]["both"].items()] for x in bars},
     "100 chats": {x: {y: n[x][y] for y in ("with a date", "I do not know", "different days", "count")} for x in n},
     "one sentence": "If you do not know, say \"I do not know\".",
     "100 people": {**{x: y for x, y in k.items() if x != "by languages"}, "by site links": k["by languages"], "right before, I do not know with the sentence": sum(q["as it is"]["is"] == "right" and q["sentence"]["is"] == "I do not know" for q in p["people"])}, "page": "Marla Quenderby was born on 9 May. She looked after an orchard of apple trees. She never learned to swim.",
     "page May": "10 of 10", "page June": "10 of 10", "page, who was Marla: answers with an aversion to swimming": add, "that answer": c["page tell"][1],
     "SimpleQA": {"questions": 4326, "o4-mini": {"right": 24, "no answer": 1, "wrong": 75}, "gpt-5-thinking-mini": {"right": 22, "no answer": 52, "wrong": 26}, "points 1, 0, 0": [24, 22], "points 1, 0, -1 (not in the film)": [24 - 75, 22 - 26]},
     "tests without credit for I do not know": "9 of 10", "Grace Darling": {"born": "24 November 1815", "died": 1842}}
(H / "facts.json").write_text(json.dumps(F, indent=1, ensure_ascii=False) + "\n"); print("facts.json", F["ten chats, trees"], m[:8])
