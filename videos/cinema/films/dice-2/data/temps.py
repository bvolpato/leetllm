#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Two data for the pictures. Writes temps.json.

1. The line of the first bars at temperatures 0.5 to 2 in steps of 0.05 (program A, float32 scores, float64 softmax over 151,669 tokens):
   the five shares, their ends, the share of all 151,664 other tokens, and which token has the place 51.1822.
2. Where the 8,500 throws of the 400 answers fall (chats.json, no new run): how many numbers are in each percent 0 to 1, 1 to 2, ...,
   and how many of them picked a token outside the 90 percent set of their own step (665, in 318 answers). And the pairs of the test:
   the numbers 1 to 22 with the token on each of the two lines (texts.json)."""
import json, sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from chats import HERE, np, start, tok, torch

one = float(np.random.default_rng(1).random(40)[0]); z = start("Are you alive?")[1].double(); order = z.argsort(descending=True)
names = [tok.decode([int(k)]) for k in order[:5]]; assert names == ["I", "Yes", "Hello", "As", "Hi"]
rows = []
for n in range(31):
    T = round(0.5 + 0.05 * n, 2); p = (z / T).softmax(-1)[order]; c = p.cumsum(0); k = int((c <= one).sum())
    rows.append({"T": T, "shares": [round(100 * float(x), 4) for x in p[:5]], "ends": [round(100 * float(x), 4) for x in c[:5]], "others": round(100 * float(1 - c[4]), 4),
                 "51.18 is": tok.decode([int(order[k])]), "rank": k + 1, "from": round(100 * float(c[k - 1]), 4) if k else 0.0, "to": round(100 * float(c[k]), 4)})
assert all(a["others"] < b["others"] and a["shares"][0] > b["shares"][0] for a, b in zip(rows, rows[1:]))

chats = json.loads((HERE / "chats.json").read_text())["rows"]
throws = [(s[3], s[4], r["seed"], n + 1) for r in chats for n, s in enumerate(r["steps"])]
every, outside = [0] * 100, [0] * 100
for u, out, _, _ in throws:
    every[min(99, int(u))] += 1; outside[min(99, int(u))] += out
assert len(throws) == 8500 and sum(outside) == 665 and len({s for _, o, s, _ in throws if o}) == 318
texts = json.loads((HERE / "texts.json").read_text()); far, near = texts["seed 25"]["steps"], texts["seed 25, first number of seed 1"]["steps"]
pairs = [{"number": n + 1, "second chat": [a["u"], a["token"], round(a["from"], 4), round(a["to"], 4)], "test": [b["u"], b["token"], round(b["from"], 4), round(b["to"], 4)]} for n, (a, b) in enumerate(zip(far, near))]
assert len(far) == 22 and all(p["second chat"][0] == p["test"][0] for p in pairs[1:])
out = {"line by temperature": rows, "throws": {"all": len(throws), "numbers in each percent": every, "of these, outside the 90 percent set of their step": outside,
       "lowest number that picked outside": min(u for u, o, _, _ in throws if o), "outside, number over 99": sum(o and u >= 99 for u, o, _, _ in throws), "number over 99": every[99]}, "pairs of the test": pairs}
(HERE / "temps.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
for r in rows: print(r["T"], r["shares"], r["others"], r["51.18 is"])
print(every); print(outside); print({k: v for k, v in out["throws"].items() if not isinstance(v, list)})
print([(p["second chat"][0], p["second chat"][1], p["test"][1]) for p in pairs])
