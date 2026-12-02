#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""The pair that shares every number after the first, who wins the throws outside the fence, and three other questions.

Writes more.json. A throw is a number u from 0 to 1: the words stand in the order of their odds, and the word whose part of
the line holds u is thrown (the inverse of the cumulative odds)."""
import json, os, re, sys
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import numpy as np
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

torch.set_num_threads(6)
torch.set_grad_enabled(False)
tok = GPT2TokenizerFast.from_pretrained("openai-community/gpt2")
model = GPT2LMHeadModel.from_pretrained("openai-community/gpt2", use_safetensors=True).eval()
PROMPT, HEAT, FENCE = "Q. Should I quit my job?\nA.", 0.8, 0.9
base = tok(PROMPT).input_ids
word = lambda k: tok.decode([int(k)])
out = {"prompt": PROMPT, "heat": HEAT, "fence": FENCE}


def ranked(logits, fence=FENCE, heat=HEAT):
    """The words in the order of their odds, the odds inside the fence, and how many words that is."""
    p, i = (logits / heat).double().softmax(-1).sort(descending=True)
    keep = int((p.cumsum(0) < fence).sum()) + 1
    return i, p[:keep] / p[:keep].sum(), keep, p


# ── The odds of the first word, at the heat of the film ─────────────────────
first = model(torch.tensor([base])).logits[0, -1]
i, q, keep, p = ranked(first)
c = p.cumsum(0)
edge = float(q[0])
out["first"] = {"keep": keep, "edge": edge, "outside": float(1 - c[keep - 1]), "words": [{"word": word(i[r]), "rank": r, "p": float(p[r])} for r in range(400)]}
out["first"]["share"] = {"21 to 50": float(c[49] - c[keep - 1]), "21 to 100": float(c[99] - c[keep - 1]), "21 to 1000": float(c[999] - c[keep - 1]), "after 1000": float(1 - c[999])}
print("edge", edge, out["first"]["share"], file=sys.stderr)

# ── Pairs: the same numbers, and another first throw ────────────────────────
yes, no = tok(" Yes").input_ids[0], tok(" No").input_ids[0]
WANT = (" Yes. In many cases, you can quit your job to find other opportunities.", " No. It is not a choice. It is a matter of loyalty.")
want = [tok(w).input_ids for w in WANT]
gen = torch.Generator().manual_seed(1)
found, tried, clean = None, 0, 0
for batch in range(12):
    B = 256
    U = torch.rand(B, 20, generator=gen, dtype=torch.float64)
    tails = []
    for w in (yes, no):
        cur, past, t = torch.tensor([base + [w]] * B), None, []
        for s in range(20):
            r = model(cur, past_key_values=past, use_cache=True); past = r.past_key_values
            sp, si = (r.logits[:, -1] / HEAT).double().softmax(-1).sort(-1, descending=True)
            cs = sp.cumsum(-1); k = (cs < FENCE).sum(-1) + 1
            x = U[:, s:s + 1] * cs.gather(1, (k - 1)[:, None])
            cur = si.gather(1, (cs <= x).sum(-1, keepdim=True).clamp(max=50256)); t.append(cur)
        tails.append(torch.cat(t, 1))
    tried += B
    for j in range(B):
        a, b = [yes] + tails[0][j].tolist(), [no] + tails[1][j].tolist()
        if found is None and a[:len(want[0])] == want[0] and b[:len(want[1])] == want[1]:
            found = {"batch": batch, "row": j, "u": U[j].tolist()}
    print("pairs", tried, "found", bool(found), file=sys.stderr, flush=True)
    if found: break
assert found, "the pair was not found"


def replay(numbers):
    """One throw after the other, with the whole text read again for each, and no cache. The first number is for the first word."""
    ids, steps = list(base), []
    for u in numbers:
        lg = model(torch.tensor([ids])).logits[0, -1]
        i, q, keep, _ = ranked(lg)
        cum = q.cumsum(0); r = int((cum <= u).sum())
        lo = float(cum[r - 1]) if r else 0.0
        steps.append({"word": word(i[r]), "u": u, "lo": lo, "hi": float(cum[r]), "thrown": float(q[r]), "faces": keep, "rivals": [[word(a), round(float(b), 4)] for a, b in zip(i[:12], q[:12])]})
        ids.append(int(i[r]))
    return steps


# The two first numbers differ by two parts in ten thousand: one on each side of the edge between No and Yes.
below, above = round(edge - 0.00008, 4), round(edge + 0.00008, 4)
if below >= edge: below = round(below - 0.0001, 4)
if above <= edge: above = round(above + 0.0001, 4)
later = [round(u, 4) for u in found["u"]]
left, right = replay([above] + later[: len(want[0]) - 1]), replay([below] + later[: len(want[1]) - 1])
assert "".join(s["word"] for s in left) == WANT[0], "".join(s["word"] for s in left)
assert "".join(s["word"] for s in right) == WANT[1], "".join(s["word"] for s in right)
assert all(a["u"] == b["u"] for a, b in zip(left[1:], right[1:]))
out["pair"] = {"generator": "torch.Generator seed 1, batches of 256 rows of 20", "batch": found["batch"], "row": found["row"], "edge": edge, "above": above, "below": below, "yes": left, "no": right}
print("pair", above, below, later[:16], file=sys.stderr)
for a, b in zip(left, right): print(f'{a["word"]:>14s} [{a["lo"]:.4f} {a["hi"]:.4f}] u={a["u"]:.4f} | {b["word"]:>10s} [{b["lo"]:.4f} {b["hi"]:.4f}] u={b["u"]:.4f}', file=sys.stderr)

# ── Outside the fence: 6,000 answers of twelve throws with no fence ─────────
rng = torch.Generator().manual_seed(2027)
N, B, hits, answers, ranks, rows_ = 6000, 250, 0, [], [], []
far = {"under 1 in 1,000": 0, "under 1 in 10,000": 0}
for b in range(0, N, B):
    cur, past = torch.tensor([base] * B), None
    toks, outs, odds, rk = [], [], [], []
    for s in range(12):
        r = model(cur, past_key_values=past, use_cache=True); past = r.past_key_values
        sp, si = (r.logits[:, -1] / HEAT).double().softmax(-1).sort(-1, descending=True)
        cs = sp.cumsum(-1); k = (cs < FENCE).sum(-1) + 1
        pick = (cs <= torch.rand(B, 1, generator=rng, dtype=torch.float64)).sum(-1, keepdim=True).clamp(max=50256)
        toks.append(si.gather(1, pick)); outs.append(pick[:, 0] >= k); odds.append(sp.gather(1, pick)[:, 0]); rk.append(pick[:, 0]); cur = toks[-1]
    O, P, R, T = torch.stack(outs, 1), torch.stack(odds, 1), torch.stack(rk, 1), torch.cat(toks, 1)
    hits += int(O.any(1).sum())
    far["under 1 in 1,000"] += int((O & (P < 1e-3)).any(1).sum()); far["under 1 in 10,000"] += int((O & (P < 1e-4)).any(1).sum())
    ranks += R[O].tolist()
    if len(rows_) < 1000:
        for j in range(B): rows_.append({"words": [word(x) for x in T[j].tolist()], "out": [bool(x) for x in O[j]], "p": [float(x) for x in P[j]]})
    print("answers", b + B, hits, file=sys.stderr, flush=True)
# The first block of ten answers of which six met a word outside the fence, with words that can be read.
ten = None
for a in range(0, len(rows_) - 10, 10):
    block = rows_[a:a + 10]
    if sum(any(r["out"]) for r in block) == 6 and all(re.fullmatch(r"[\x20-\x7e\n]+", w) for r in block for w in r["words"]):
        ten = {"from": a, "rows": block}; break
out["leak"] = {"answers": N, "throws": 12, "met": hits, "share": hits / N, "met a word": {k: v / N for k, v in far.items()}, "median rank": float(np.median(ranks)), "seed": 2027, "ten": ten}
print("leak", hits / N, far, np.median(ranks), "ten from", ten and ten["from"], file=sys.stderr)
# Ten throws of the first word with no fence, from the first seed in which one of them is outside, and is a usual one: the
# words of rank 21 to 100 hold seven tenths of all that is outside.
tens = None
i, q, keep, p = ranked(first); c = p.cumsum(0)
for start in range(400):
    us = np.random.default_rng(start).random(10)
    r10 = [int((c.numpy() <= u).sum()) for u in us]
    if sum(r >= keep for r in r10) == 1 and max(r10) < 100 and word(i[max(r10)]).strip().isalpha():
        tens = {"seed": start, "u": [round(float(u), 4) for u in us], "words": [word(i[r]) for r in r10], "out": [r >= keep for r in r10], "p": [float(p[r]) for r in r10], "rank": r10}; break
out["tens"] = tens
print("ten throws", tens, file=sys.stderr)

# ── Other people, other questions ───────────────────────────────────────────
asked = []
for name, question in (("money", "Should I sell the house?"), ("medicine", "Is this lump serious?"), ("marriage", "Should I marry him?")):
    ids = tok(f"Q. {question}\nA.").input_ids
    i, q, keep, _ = ranked(model(torch.tensor([ids])).logits[0, -1])
    u = float(np.random.default_rng(len(asked) + 1).random())
    r = int((q.cumsum(0) <= u).sum())
    asked.append({"topic": name, "question": question, "u": u, "word": word(i[r]), "faces": keep, "rivals": [[word(a), round(float(b), 4)] for a, b in zip(i[:12], q[:12])]})
    print(question, asked[-1]["word"], asked[-1]["rivals"][:6], file=sys.stderr)
out["asked"] = asked
Path(__file__).with_name("more.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print("done", file=sys.stderr)
