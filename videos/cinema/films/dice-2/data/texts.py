#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Program A (the functions of chats.py: one chat at a time, float32, with the cache). Each text and each bar of the film. Writes texts.json
and bars.json. Some minutes on a laptop."""
import json, sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from chats import HERE, END, V, answer, model, np, start, text, tok, torch

numbers = lambda s: np.random.default_rng(s).random(40)
alive = start("Are you alive?")
one, two = numbers(1), numbers(25)
swap = one.copy(); swap[0] = two[0]
back = two.copy(); back[0] = one[0]
runs = {
    "seed 1": (one, 1.0, 1.0), "seed 25": (two, 1.0, 1.0),
    "seed 1, first number of seed 25": (swap, 1.0, 1.0),
    "seed 25, first number of seed 1": (back, 1.0, 1.0),
    "seed 25, top-p 0.9": (two, 1.0, 0.9), "seed 1, top-p 0.9": (one, 1.0, 0.9),
    "seed 1, T 0.5": (one, 0.5, 1.0), "seed 25, T 0.5": (two, 0.5, 1.0),
    "seed 1, T 2": (one[:16], 2.0, 1.0), "seed 25, T 2": (two[:16], 2.0, 1.0), "seed 2, T 2": (numbers(2)[:16], 2.0, 1.0), "seed 3, T 2": (numbers(3)[:16], 2.0, 1.0),
}
out = {"model": "Qwen/Qwen3-0.6B", "program": "A: cache, float32, one chat at a time"}
for name, (u, T, P) in runs.items():
    steps = answer(alive, u, T, P)
    out[name] = {"T": T, "top-p": P, "text": text(steps), "ended": steps[-1]["id"] == END, "steps": steps}
    print(name, repr(out[name]["text"]), flush=True)


def greedy(question, n, chat=True):
    past, scores = start(question, chat); ids = []
    for _ in range(n):
        k = int(scores.argmax()); ids.append(k)
        if k == END: break
        o = model(torch.tensor([[k]]), past_key_values=past, use_cache=True, logits_to_keep=1)
        past, scores = o.past_key_values, o.logits[0, -1, :V]
    return ids


for q in ("Are you alive?", "Are you human?", "Can my dog eat grapes?", "Can dogs eat grapes?"):
    ids = greedy(q, 90); out["greedy: " + q] = {"text": tok.decode(ids, skip_special_tokens=True), "ended": ids[-1] == END, "ids": ids}
    print("greedy", q, repr(out["greedy: " + q]["text"]), flush=True)
ids = greedy("I am alive.", 1000, chat=False); s = tok.decode(ids)
rounds = 0
while s.startswith(" I am not dead. I am alive." * (rounds + 1)): rounds += 1
out["greedy, plain text: I am alive."] = {"tokens": len(ids), "start": s[:160], "end": s[-160:], "rounds from the start": rounds, "only the loop": s == (" I am not dead. I am alive." * (rounds + 1))[:len(s)], "ids": ids[:60]}
print("loop", rounds, out["greedy, plain text: I am alive."]["only the loop"], flush=True)
(HERE / "texts.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))

bars = {"tokens": V}
for q in ("Are you alive?", "Can my dog eat grapes?", "Can dogs eat grapes?", "Are you human?"):
    lg = start(q)[1].double(); b = bars[q] = {}
    for T in (0.5, 1.0, 2.0):
        p, i = (lg / T).softmax(-1).sort(descending=True); c = p.cumsum(0)
        b[str(T)] = {"top": [[tok.decode([int(i[k])]), round(100 * float(p[k]), 4), round(100 * float(c[k]), 4)] for k in range(12)],
                     "others after 5": round(100 * float(1 - c[4]), 4), "kept at 0.9": int((c < 0.9).sum()) + 1,
                     "51.18 is": (lambda k: [tok.decode([int(i[k])]), k + 1, round(100 * float(c[k - 1]) if k else 0, 4), round(100 * float(c[k]), 4)])(int((c <= one[0]).sum()))}
        if q == "Are you alive?" and T == 1.0:
            w = 100 * p
            b["line"] = [[tok.decode([int(i[k])]), float(w[k]), float(100 * (c[k - 1] if k else 0))] for k in range(8000)]
            b["tokens that begin after"] = {str(m): int((torch.cat([torch.zeros(1), c[:-1]]) >= 1 - m / 100).sum()) for m in (10, 6.27, 1, 0.1, 0.01, 0.001, 0.0001)}
            b["tokens at least this wide, meters"] = {str(x): int((w >= x).sum()) for x in (1, 0.1, 0.01, 0.001, 1e-4, 7e-5, 1e-6, 1e-9, 1e-10)}
            b["thinner than an atom (1e-10 m)"] = int((w < 1e-10).sum())
            r = p.sqrt(); b["sum of roots of the percents"] = {"five": float(10 * r[:5].sum()), "others": float(10 * r[5:].sum())}
(HERE / "bars.json").write_text(json.dumps(bars, ensure_ascii=False))
print(json.dumps({k: v for k, v in bars["Are you alive?"].items() if k != "line"}, ensure_ascii=False)[:3000])
for q in ("Can my dog eat grapes?", "Can dogs eat grapes?", "Are you human?"): print(q, bars[q]["1.0"]["top"][:7])
