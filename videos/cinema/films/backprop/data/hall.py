#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""Every run and every number of GPT-2 (124M) in the film "Who Is to Blame?".

Words of the film for the parts of the model:
  bead   a weight. Its place on its rod is the number. 1.0 is half a metre in the hall.
  rod    a signal. Its lean is the value of the signal.
  cord   a sum of beads. Its end leans the next rod, or lifts the hammer of a bell.
  bell   a word of the vocabulary. The bell whose hammer is lifted highest beads.
  pull   the gradient. Ropes: the right word up, every other word back by its probability (cross-entropy).
  notch  one step of every bead by the same size, in the direction of its pull (the sign of the gradient).
  bay    one of the twelve layers. The last row is the row of beads before the bells.

Writes hall.json (numbers and runs) and beads.json (real rods and beads to draw). CPU, float32, about two minutes
of processor time. clock.py measures the times, and facts.py collects everything.
"""
import functools, json, math, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

print = functools.partial(print, flush=True)
torch.set_num_threads(int(os.environ.get("THREADS", "4")))
HERE = Path(__file__).parent
NAME = "openai-community/gpt2"
tok = GPT2TokenizerFast.from_pretrained(NAME)
model = GPT2LMHeadModel.from_pretrained(NAME, use_safetensors=True).eval()
names = [n for n, _ in model.named_parameters()]
P = [p for _, p in model.named_parameters()]
W0 = [p.detach().clone() for p in P]
OFF = [0]
for p in P:
    OFF.append(OFF[-1] + p.numel())
N = OFF[-1]
WORDS = "zero one two three four five six seven eight nine ten eleven twelve".split()
tid = lambda w: tok(" " + w).input_ids[0]
ASK = [f"{WORDS[a].capitalize()} plus {WORDS[a]} equals" for a in range(1, 7)]
RIGHT = [WORDS[2 * a] for a in range(1, 7)]
Q = torch.tensor([tok(q).input_ids for q in ASK])
A = torch.tensor([tid(w) for w in RIGHT])
FOUR, TWO = tid("four"), 1  # the row of "Two plus two equals" in Q
NOTCH = 2e-5
out = {"model": NAME, "beads": N, "bays": model.config.n_layer, "bells": model.config.vocab_size, "ask": ASK, "right": RIGHT, "notch": NOTCH}
assert all(len(tok(" " + w).input_ids) == 1 for w in WORDS) and Q.shape == (6, 4)


def reset():
    with torch.no_grad():
        for p, w in zip(P, W0):
            p.copy_(w)


def answers(q=Q):
    with torch.no_grad():
        v, i = model(q).logits[:, -1].softmax(-1).max(-1)
    return [[tok.decode([int(a)]).strip(), round(float(x), 4)] for a, x in zip(i, v)]


def right(ans):
    return sum(a[0] == r for a, r in zip(ans, RIGHT))


def top(prompt, k=3):
    with torch.no_grad():
        v, i = model(torch.tensor([tok(prompt).input_ids])).logits[0, -1].softmax(-1).topk(k)
    return [[tok.decode([int(a)]), round(float(x), 4)] for a, x in zip(i, v)]


def pull(rows=range(6)):
    """One sweep. The ropes of all rows at once: the mean of the cross-entropy."""
    rows = list(rows)
    model.zero_grad(set_to_none=True)
    loss = -model(Q[rows]).logits[:, -1].log_softmax(-1).gather(1, A[rows][:, None]).mean()
    loss.backward()
    return float(loss.detach())


def place(i):
    k = next(k for k in range(len(P)) if OFF[k] <= i < OFF[k + 1])
    return k, [int(v) for v in torch.unravel_index(torch.tensor(i - OFF[k]), P[k].shape)]


def flat():
    return torch.cat([p.grad.flatten() for p in P])


# 1. What it says. Six questions, one bell.
out["before"] = answers()
out["beforeTop"] = {q: top(q, 4) for q in ASK}
print("before", out["before"])
assert all(a[0] == "one" for a in out["before"])
out["others"] = ["Two plus two is", "2 + 2 =", "My name is Bond, James", "The capital of Italy is", "The Earth goes around the",
                 "Monday, Tuesday, Wednesday, Thursday,", "The inventor of the light bulb was Thomas", "A dog has",
                 "I have two apples and two oranges. I have", "Seven plus seven equals", "Two plus three equals"]
out["othersBefore"] = {q: top(q) for q in out["others"]}
TEXT = ("It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, "
        "it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, "
        "we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way.")
def choices():
    with torch.no_grad():
        return model(torch.tensor([tok(TEXT).input_ids])).logits[0].argmax(-1)
plain = choices()

ids = Q[TWO:TWO + 1]

# 2. One question, one sweep: who feels the pull, and how hard.
reset(); out["loss2plus2"] = pull([TWO])
g = flat()
sq = g.double() ** 2
order = g.abs().topk(1000)[1]
with torch.no_grad():
    lean = model.transformer(Q).last_hidden_state[:, -1].clone()   # the rods of the last row, for the six questions
    p4 = float(model(ids).logits[0, -1].softmax(-1)[FOUR])
wte = W0[0]
k0, s0 = place(int(order[0]))
assert names[k0] == "transformer.wte.weight" and s0 == [FOUR, 496]
TOP = int(order[0])
rank = sq.sort(descending=True)[0].cumsum(0) / sq.sum()
out["pull"] = {
    "felt": int((g != 0).sum()), "notFelt": int((g == 0).sum()),
    "hardest": [dict(at=f"{names[place(int(i))[0]]}{place(int(i))[1]}", word=tok.decode([place(int(i))[1][0]]) if place(int(i))[0] == 0 else None,
                     rod=place(int(i))[1][-1], pull=round(float(g[int(i)]), 3), place=round(float(W0[place(int(i))[0]][tuple(place(int(i))[1])]), 6)) for i in order[:30]],
    "ofHardest28OnLastRow": int(sum(place(int(i))[0] == 0 for i in order[:28])),
    "shareOfSquares": {str(k): round(float(rank[k - 1]), 4) for k in (1, 10, 100, 1000)},
    "middle": float(g.abs().median()), "hardestOverMiddle": float(g.abs()[TOP] / g.abs().median()),
    "rope": round(1 - p4, 5), "leanOfRod496": round(float(lean[TWO, 496]), 3), "ropeTimesLean": round((1 - p4) * float(lean[TWO, 496]), 3),
}
assert abs(out["pull"]["ropeTimesLean"] + float(g[TOP])) < 0.05
out["rod496"] = {
    "leanForEachQuestion": [round(float(x), 1) for x in lean[:, 496]],
    "leanOnText": None,
    "steepest": [[int(i), round(float(v), 1)] for v, i in zip(*lean[TWO].abs().topk(8))],
    "typicalLean": round(float(lean[TWO].abs().median()), 3),
    "beadsOnIt": {"mean": float(wte[:, 496].mean()), "spread": float(wte[:, 496].std()), "four": float(wte[FOUR, 496]), "one": float(wte[tid("one"), 496]), "two": float(wte[tid("two"), 496])},
    "spreadOnATypicalRod": float(wte.std(0).median()),
}
with torch.no_grad():
    h = model.transformer(torch.tensor([tok(TEXT).input_ids])).last_hidden_state[0, :, 496]
out["rod496"]["leanOnText"] = {"min": round(float(h.min()), 1), "max": round(float(h.max()), 1), "words": len(h)}
# Innocent? Take the rod out of the last row (the output only), and ask again.
with torch.no_grad():
    cut = lean.clone(); cut[:, 496] = 0
    v, i = (cut @ wte.T).softmax(-1).max(-1)
    out["rod496"]["withoutIt"] = [[tok.decode([int(a)]).strip(), round(float(x), 4)] for a, x in zip(i, v)]
    lift = lean @ wte.T
    lift[:, FOUR] += (float(wte[:, 496].mean()) - float(wte[FOUR, 496])) * lean[:, 496]
    out["rod496"]["beadAtTheMeanPlace"] = [tok.decode([int(a)]).strip() for a in lift.argmax(-1)]
print("rod496", out["rod496"])
out["pullOnItFromEachQuestion"] = []
for r in range(6):
    pull([r]); out["pullOnItFromEachQuestion"].append(round(float(P[0].grad[FOUR, 496]), 2))
print("pull", {k: v for k, v in out["pull"].items() if k != "hardest"}, out["pullOnItFromEachQuestion"])

# 3. Move only the bead that felt the most.
single = {"steps": []}
for d in [x / 1000 for x in range(1, 41)]:
    reset()
    with torch.no_grad():
        P[0][FOUR, 496] += d
    a = answers(); single["steps"].append([d, [x[0] for x in a]])
    if "firstFour" not in single and a[TWO][0] == "four":
        single["firstFour"] = {"move": d, "answers": a}
    if "allFour" not in single and all(x[0] == "four" for x in a):
        single["allFour"] = {"move": d, "answers": a, "others": {q: top(q) for q in out["others"]}}
        single["allFour"]["partOfItsPlace"] = round(d / abs(float(wte[FOUR, 496])), 4)
        break
out["single"] = single
print("single", single["firstFour"], single["allFour"])


# 4. Six ropes at once. Every bead one notch in the direction of its pull. Six pulls.
def notches(n, mask=None, size=NOTCH, rows=range(6)):
    reset(); log = []
    for _ in range(n):
        pull(rows)
        with torch.no_grad():
            for k, p in enumerate(P):
                d = size * p.grad.sign()
                p -= d if mask is None else d * mask[k]
        a = answers(); log.append(a)
    return log

def nails(ix):
    m = torch.ones(N); m[ix] = 0
    return [m[OFF[k]:OFF[k + 1]].view_as(p) for k, p in enumerate(P)]

reset(); pull(); g6 = flat(); order6 = g6.abs().topk(1000)[1]
out["sixRopes"] = {"hardest": [f"{names[place(int(i))[0]]}{place(int(i))[1]}" for i in order6[:6]], "felt": int((g6 != 0).sum())}
runs = {}
runs["all"] = notches(6)
moved = [(p.detach() - w) for p, w in zip(P, W0)]
size = torch.cat([m.abs().flatten() for m in moved])
place_abs = torch.cat([w.abs().flatten() for w in W0])
out["moved"] = {"awayAtTheEnd": int((size > 0).sum()), "ofBeads": N, "most": float(size.max()), "middle": float(size.median()), "middlePlace": float(place_abs.median()), "meanPlace": float(place_abs.mean())}
out["othersAfter"] = {q: top(q) for q in out["others"]}
out["textChoicesChanged"] = {"changed": int((choices() != plain).sum()), "of": len(plain)}
runs["nailedOne"] = notches(6, nails([TOP]))
assert float(P[0][FOUR, 496]) == float(W0[0][FOUR, 496])
runs["nailedThousand"] = notches(6, nails(order))
runs["nailedThousandOfSix"] = notches(6, nails(order6))
out["runs"] = runs
for k, v in runs.items():
    print(k, [[right(a), ' '.join(x[0] for x in a)] for a in v])
# One question only, all beads: the honest other half. It shouts too.
only = []
reset()
for n in range(1, 41):
    pull([TWO])
    with torch.no_grad():
        for p in P:
            p -= NOTCH * p.grad.sign()
    a = answers(); only.append([n, [x[0] for x in a]])
    if a[TWO][0] == "four":
        break
out["oneSumUntilFour"] = {"pulls": n, "answers": a, "log": only, "others": {q: top(q) for q in out["others"][:3]}}
print("one question, all beads", n, a)
# The fair pairs for "six sums" and for "everyone".
runs["oneSumAllBeads"] = notches(6, rows=[TWO])                           # only the sums differ from runs["all"]
H6 = int(order6[0])
kk, ss = place(H6); mv = 0.0; best = None; tried = []
for d in [x / 1000 for x in (0.02, 0.05, 0.12, 0.5, 1, 2, 5, 10, 20, 50, 100, 400, 1600)]:   # only the bead that six ropes pull hardest, by any size
    reset()
    with torch.no_grad():
        P[kk][tuple(ss)] -= d * float(g6[H6].sign())
    a = answers(); tried.append([d, right(a), [x[0] for x in a]])
out["hardestOfSixAlone"] = {"at": f"{names[kk]}{ss}", "word": tok.decode([ss[0]]), "mostRight": max(t[1] for t in tried), "tried": tried}
print("pairs", [[right(a), ' '.join(x[0] for x in a)] for a in runs["oneSumAllBeads"]], out["hardestOfSixAlone"])
# The same notches, the direction of each bead by a coin.
coins = []
for seed in range(12):
    gen = torch.Generator().manual_seed(seed)
    with torch.no_grad():
        for p, w, m in zip(P, W0, moved):
            p.copy_(w + m * (torch.randint(0, 2, m.shape, generator=gen).float() * 2 - 1))
    a = answers(); coins.append([seed, right(a), [x[0] for x in a]])
out["coins"] = coins
print("coins", coins)
# The first step of Adam is one notch: the same size for every bead, in the direction of its pull.
reset(); pull(); sg = [p.grad.sign() for p in P]
opt = torch.optim.Adam(P, lr=NOTCH); opt.step()
d = torch.cat([((w - p.detach()) - NOTCH * s).abs().flatten() for p, w, s in zip(P, W0, sg)])
out["adamFirstStep"] = {"shareWithinOnePercent": round(float((d[torch.cat([s.flatten() for s in sg]) != 0] < 0.01 * NOTCH + 1e-8).float().mean()), 5)}
print("adam", out["adamFirstStep"])

# 5. Does the pull say what a nudge would say? Float64, a sample of beads, both ways round.
reset(); model.double(); model.zero_grad(set_to_none=True)
def loss64():
    return -model(ids).logits[0, -1].log_softmax(-1)[FOUR]
loss64().backward()
gd = [p.grad.clone() for p in P]
gen = torch.Generator().manual_seed(7)
pick = torch.randint(0, N, (40,), generator=gen).tolist() + order[:10].tolist()
worst, rows = 0.0, []
with torch.no_grad():
    for i in pick:
        k, s = place(int(i)); s = tuple(s); e = 1e-4
        w = float(P[k][s]); P[k][s] = w + e; up = float(loss64()); P[k][s] = w - e; down = float(loss64()); P[k][s] = w
        fd, gr = (up - down) / (2 * e), float(gd[k][s])
        err = abs(fd - gr) / max(abs(gr), 1e-7); rows.append([f"{names[k]}{list(s)}", gr, fd]); worst = max(worst, abs(fd - gr) / max(abs(gr), 1e-4))
out["nudgeCheck"] = {"beads": len(pick), "worstRelative": worst, "rows": rows[:6] + rows[-4:]}
print("nudge", worst)

# 6. For the light: how hard the beads of each bay are pulled, and the pull that each bay hands back.
model.float(); reset()
def bays(rows):
    model.zero_grad(set_to_none=True)
    o = model(Q[rows], output_hidden_states=True)
    for x in o.hidden_states:
        x.retain_grad()
    (-o.logits[:, -1].log_softmax(-1).gather(1, A[rows][:, None]).mean()).backward()
    f = [[round(math.sqrt(sum(float((p.grad.double() ** 2).sum()) for n, p in model.named_parameters() if n.startswith(f"transformer.h.{l}."))), 4),
          round(sum(float(p.grad.abs().sum()) for n, p in model.named_parameters() if n.startswith(f"transformer.h.{l}.")), 1)] for l in range(12)]
    return {"beadsOfBay_L2_L1": f, "handedBack_L2": [round(float(x.grad[:, -1].norm()), 4) for x in o.hidden_states]}
out["pullByBay"] = {"one": bays([TWO]), "six": bays(list(range(6)))}
(HERE / "hall.json").write_text(json.dumps(out, indent=1))

# 7. Real rods and beads to draw.
gen = torch.Generator().manual_seed(11)
reset(); pull(); g6 = flat(); wall = torch.cat([w.flatten() for w in W0])
some = torch.randint(0, N, (6000,), generator=gen)
def bay_of(i):
    n = names[place(int(i))[0]]
    return int(n.split(".")[2]) + 1 if ".h." in n else (13 if "wte" in n else 0)
r4 = lambda t: [round(float(x), 4) for x in t]
(HERE / "beads.json").write_text(json.dumps({
    "note": "lean: the 768 rods of the last row for each of the six questions. cords: the places of the 768 beads on the cords of twelve bells. sample: 6000 beads of the whole hall: bay (1 to 12, 13 is the last row before the bells, 0 the door), place, pull for six ropes.",
    "lean": [r4(x) for x in lean], "cords": {w: r4(wte[tid(w)]) for w in WORDS[1:]},
    "ropesFor2plus2": {w: round(float(v), 4) for w, v in zip(WORDS[1:], [(1.0 if tid(w) == FOUR else 0.0) - dict(zip(range(50257), model(ids).logits[0, -1].softmax(-1).tolist()))[tid(w)] for w in WORDS[1:]])},
    "sample": {"bay": [bay_of(i) for i in some], "place": r4(wall[some]), "pull": [float(f"{float(x):.3g}") for x in g6[some]]},
}))
print("done")
