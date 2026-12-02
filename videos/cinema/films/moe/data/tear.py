#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""The turn of the film. One word is played. Everything that it did not choose is torn out.

Model: ibm-granite/granite-3.1-1b-a400m-base, 24 layers, 32 experts in each, 8 for each word.

1. The words of a sentence are played, all but the last, by the whole machine. Their
   notes are kept (the key-value cache of every chat system).
2. The last word is played by the whole machine. We write down the 8 experts that it
   chose in each layer, and all 49,152 scores for the next word.
3. The other 24 experts of each layer are filled with NaN. A number that touches a NaN
   becomes a NaN. The same word is played again. Are the 49,152 scores the same bits?
4. The next word is played, and the words after it, by what is left:
   silent   the router draws its 8 as ever, and a torn expert gives nothing (the film)
   forced   the router may only draw the 8 that are left
   full     the whole machine (the pair: one thing differs)
5. The same for 48 places in the six passages of corpus.json: how surprised is the
   machine by the true next 20 pieces?
   random   a control for step 3: eight experts by a coin are left in place of the chosen

The twelve sentences were written down before the first run. All twelve are in tear.json.
"""

import copy
import json
import os
from math import exp

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
import torch.nn.functional as F
from transformers import AutoModelForCausalLM, AutoTokenizer, DynamicCache

MODEL = "ibm-granite/granite-3.1-1b-a400m-base"
HERE = os.path.dirname(os.path.abspath(__file__))
torch.set_num_threads(6)
torch.set_grad_enabled(False)

SENTENCES = [
    "The capital of France is",
    "The largest animal that has ever lived is the",
    "Water freezes at zero degrees and boils at one hundred",
    "In summer the days are long and the nights are",
    "The opposite of hot is",
    "She opened the window to let in some fresh",
    "The sun rises in the",
    "Two plus two equals",
    "The first person to walk on the moon was",
    "Bees make honey and cows make",
    "The Earth goes around the",
    "An organ is played with the hands and the",
]
WORDS_AFTER = 32

tok = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForCausalLM.from_pretrained(MODEL, torch_dtype=torch.float32).eval()
cfg = model.config
N, K, L = cfg.num_local_experts, cfg.num_experts_per_tok, cfg.num_hidden_layers
moe = [layer.block_sparse_moe for layer in model.model.layers]

drawn: list[torch.Tensor] = [None] * L  # what the router of each layer drew, last call
left: list[set[int]] | None = None      # the experts that are left in each layer
forced = False                          # may the router draw a torn expert?


def forward_of(i):
    """The layer of transformers 4.50.0, with two switches. With no switch on, it is asserted to be the same."""
    layer = moe[i]

    def forward(layer_input):
        bsz, length, d = layer_input.shape
        x = layer_input.reshape(-1, d)
        logits = layer.router.layer(x).float()
        if left is not None and forced:
            gone = [e for e in range(N) if e not in left[i]]
            logits = logits.clone()
            logits[:, gone] = float("-inf")
        top, pick = logits.topk(K, dim=1)
        gate = top.softmax(1).type_as(x)
        drawn[i] = pick
        y = torch.zeros_like(x)
        for e in pick.unique().tolist():
            if left is not None and e not in left[i]:
                continue  # the stop is out, and there is no pipe
            row, slot = (pick == e).nonzero(as_tuple=True)
            h = F.linear(x[row], layer.input_linear.weight[e])
            a, b = h.chunk(2, -1)
            out = F.linear(layer.activation(a) * b, layer.output_linear.weight[e])
            y.index_add_(0, row, out * gate[row, slot][:, None])
        return y.view(bsz, length, d), logits

    return forward


# Our layer with its switches off must be the layer of the library.
ids = tok(SENTENCES[0], return_tensors="pt").input_ids
theirs = model(ids).logits
for i in range(L):
    moe[i].forward = forward_of(i)
ours = model(ids).logits
gap = float((theirs - ours).abs().max())
assert gap < 2e-3, gap


def play(ids, cache):
    out = model(ids, past_key_values=cache, use_cache=True)
    return out.logits[0], cache


def greedy(first, cache, n, choose_left=None, force=False):
    """n pieces, the likeliest each time. The first one is given. Returns the pieces and the first score row."""
    global left, forced
    left, forced = choose_left, force
    cache, out, t, row = copy.deepcopy(cache), [first], first, None
    for _ in range(n):
        lg, cache = play(torch.tensor([[t]]), cache)
        row = lg[-1].clone() if row is None else row
        t = int(lg[-1].argmax())
        out.append(t)
    left, forced = None, False
    return out, row


backup = [(m.input_linear.weight.data.clone(), m.output_linear.weight.data.clone()) for m in moe]


def tear(keep):
    for m, s in zip(moe, keep):
        gone = [e for e in range(N) if e not in s]
        m.input_linear.weight.data[gone] = float("nan")
        m.output_linear.weight.data[gone] = float("nan")


def restore():
    for m, (a, b) in zip(moe, backup):
        m.input_linear.weight.data.copy_(a)
        m.output_linear.weight.data.copy_(b)


rows = []
gen = torch.Generator().manual_seed(5)
for s in SENTENCES:
    ids = tok(s, return_tensors="pt").input_ids
    _, cache = play(ids[:, :-1], DynamicCache())
    lg, after = play(ids[:, -1:], copy.deepcopy(cache))
    full = lg[-1].clone()
    keep = [set(d[-1].tolist()) for d in drawn]
    best = int(full.argmax())
    p = full.softmax(-1)

    tear(keep)  # NaN in every expert that this word did not choose
    lg, torn_after = play(ids[:, -1:], copy.deepcopy(cache))
    torn = lg[-1].clone()
    restore()
    same = bool(torch.equal(full, torn))

    coin = [set(torch.randperm(N, generator=gen)[:K].tolist()) for _ in range(L)]
    left = coin
    lg, _ = play(ids[:, -1:], copy.deepcopy(cache))
    left = None
    by_coin = lg[-1]

    whole, row_f = greedy(best, after, WORDS_AFTER)
    silent, row_s = greedy(best, torn_after, WORDS_AFTER, keep)
    only, row_o = greedy(best, torn_after, WORDS_AFTER, keep, force=True)
    # how many of the 8 that the next word wants are still there
    _ = play(torch.tensor([[best]]), copy.deepcopy(after))
    want = [set(d[-1].tolist()) for d in drawn]
    still = [len(a & b) for a, b in zip(keep, want)]

    rows.append({
        "sentence": s, "held_word": tok.decode([int(ids[0, -1])]), "pieces": ids.shape[1],
        "next_word": tok.decode([best]), "p_next_word": round(float(p[best]), 4),
        "scores": cfg.vocab_size, "scores_same_bits_when_the_rest_is_nan": same,
        "largest_change": float((full - torn).abs().max()),
        "coin_eight": {"next_word": tok.decode([int(by_coin.argmax())]),
                       "largest_change": round(float((full - by_coin).abs().max()), 3)},
        "next_word_finds_of_its_8": round(sum(still) / L, 2), "by_layer": still,
        "kept_by_layer": [sorted(k) for k in keep], "wanted_by_layer": [sorted(k) for k in want],
        "full": tok.decode(whole), "silent": tok.decode(silent), "forced": tok.decode(only),
        "after_next_word": {"full": tok.decode([int(row_f.argmax())]), "silent": tok.decode([int(row_s.argmax())]),
                            "forced": tok.decode([int(row_o.argmax())])},
    })
    r = rows[-1]
    print(f"\n{s} |{r['next_word']}| same bits: {same}  coin: {r['coin_eight']}  finds {r['next_word_finds_of_its_8']} of 8")
    for k in ("full", "silent", "forced"):
        print(f"   {k:7}{r[k]!r}", flush=True)

# 48 places in the six passages: the true next 20 pieces, whole machine and torn machine.
loss = {"held word": [], "full": [], "silent": [], "forced": [], "full, first": [], "silent, first": [], "forced, first": []}
exact = 0
for p in json.load(open(os.path.join(HERE, "corpus.json")))["passages"]:
    ids = tok(p["text"], return_tensors="pt").input_ids
    for t in range(10, 81, 10):
        _, cache = play(ids[:, :t], DynamicCache())
        a, after = play(ids[:, t:t + 1], copy.deepcopy(cache))
        keep = [set(d[-1].tolist()) for d in drawn]
        left = keep
        b, torn_after = play(ids[:, t:t + 1], copy.deepcopy(cache))
        left = None
        exact += bool(torch.equal(a, b))
        nxt, target = ids[:, t + 1:t + 21], ids[0, t + 2:t + 22]
        for name, l, f in (("full", None, False), ("silent", keep, False), ("forced", keep, True)):
            left, forced = l, f
            lg, _ = play(nxt, copy.deepcopy(torn_after))
            left, forced = None, False
            ce = F.cross_entropy(lg, target, reduction="none")
            loss[name].append(float(ce.mean()))
            loss[name + ", first"].append(float(ce[0]))
        loss["held word"].append(float(F.cross_entropy(a, ids[0, t + 1:t + 2])))
m = lambda v: round(sum(v) / len(v), 3)
places = len(loss["full"])

total = sum(p.numel() for p in model.parameters())
gone = sum(b.numel() for pair in backup for b in pair) * (N - K) // N
out = {
    "model": MODEL, "gap_between_our_layer_and_the_library": gap,
    "torn_out": {"experts_of_each_layer": N - K, "of": N, "numbers": gone, "share_of_all_numbers": round(gone / total, 4)},
    "sentences": rows,
    "summary": {
        "sentences": len(rows),
        "same_bits": sum(r["scores_same_bits_when_the_rest_is_nan"] for r in rows),
        "coin_eight_keeps_the_word": sum(r["coin_eight"]["next_word"] == r["next_word"] for r in rows),
        "silent_text_differs": sum(r["silent"] != r["full"] for r in rows),
        "silent_first_word_differs": sum(r["after_next_word"]["silent"] != r["after_next_word"]["full"] for r in rows),
        "next_word_finds_of_its_8": m([r["next_word_finds_of_its_8"] for r in rows]),
    },
    "passages": {"places": places, "same_bits": exact, "pieces_each": 20,
                 "loss": {k: m(v) for k, v in loss.items()},
                 "choices": {k: round(exp(sum(v) / len(v)), 1) for k, v in loss.items()},
                 "torn_is_worse_at": sum(a < b for a, b in zip(loss["full"], loss["silent"]))},
}
json.dump(out, open(os.path.join(HERE, "tear.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps({k: out[k] for k in ("torn_out", "summary", "passages")}, indent=1))
