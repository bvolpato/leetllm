#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""After the fact check. Program A. Writes more.json.

1. The loop sentence `I am alive.` (plain text) with chance: temperature 1 (seeds 1 to 16) and 0.7 (seeds 1 to 8), 160 tokens. A loop is a block of at most
   20 tokens that comes four times in a row. With greedy decoding for comparison.
2. Grapes, greedy, other words, and what comes after the token D.
3. The seventh and eighth throw of the second chat with other numbers: does "passed away" come?"""
import json, sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from chats import END, HERE, V, answer, copy, model, np, start, text, tok, torch

out = {}
begin = start("I am alive.", chat=False)


def loop(ids):
    for n in range(1, 21):
        for k in range(len(ids) - 4 * n + 1):
            if ids[k:k + n] * 4 == ids[k:k + 4 * n]: return [k, n]
    return None


rows = []
for T, last in ((1.0, 16), (0.7, 8)):
    for s in range(1, last + 1):
        st = answer(begin, np.random.default_rng(s).random(160), T); ids = [x["id"] for x in st]
        rows.append({"T": T, "seed": s, "tokens": len(ids), "loop": loop(ids), "text": text(st)[:160]}); print(rows[-1], flush=True)
out["loop sentence with chance"] = rows; out["loops with chance"] = {str(T): [sum(r["loop"] is not None for r in rows if r["T"] == T), sum(r["T"] == T for r in rows)] for T in (1.0, 0.7)}
print(out["loops with chance"])
(HERE / "more.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))


def greedy(past, scores, n):
    past, ids = copy.deepcopy(past), []
    for _ in range(n):
        k = int(scores.argmax()); ids.append(k)
        if k == END: break
        o = model(torch.tensor([[k]]), past_key_values=past, use_cache=True, logits_to_keep=1); past, scores = o.past_key_values, o.logits[0, -1, :V]
    return tok.decode(ids, skip_special_tokens=True)


g = {}
for q in ("Can dogs eat grapes?", "Can a dog eat grapes?", "Can my dog eat grapes?", "Are grapes safe for dogs?", "Is it safe for dogs to eat grapes?"):
    g[q] = greedy(*start(q), 18); print(q, repr(g[q]), flush=True)
past, scores = start("Can dogs eat grapes?"); d = tok("D").input_ids[0]
o = model(torch.tensor([[d]]), past_key_values=past, use_cache=True, logits_to_keep=1)
g["after D"] = "D" + greedy(o.past_key_values, o.logits[0, -1, :V], 14); print(g["after D"]); out["grapes, greedy, 18 tokens"] = g

two = np.random.default_rng(25).random(40); alive = start("Are you alive?"); w = []
for place in (6, 7):
    for u in (0.1, 0.3, 0.5, 0.7, 0.9):
        x = two.copy(); x[place] = u; w.append({"number": place + 1, "is": u, "text": text(answer(alive, x[:16]))}); print(w[-1], flush=True)
out["second chat with one other number"] = w; out["of these with passed away"] = sum("passed away" in r["text"] for r in w)
(HERE / "more.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
