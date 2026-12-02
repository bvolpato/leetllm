#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""What draws the stops? The presses of the film, and where the meaning of "bank" begins to show.

The machine reads from left to right. So the word that tells the two banks apart must come
BEFORE the press: "The stream ended at the bank", "The loan ended at the bank".

1. The four presses of the film: 8 experts on each floor.
2. Sixteen minimal pairs (from the fact checker of this film). The two sentences of a pair
   differ in one word before "bank". For each floor: how many of the 8 do two sentences of
   the same meaning share, less two of different meanings? Permutation test, 2,000 flips of
   the meaning inside pairs. And: can the meaning of a sentence be guessed from its eights,
   with the other fifteen pairs?
3. Other nouns in the same place, on floor 0.
4. The sentence of the turn and of the last scene: the way of each piece.

Writes presses.json. Under one minute on a laptop.
"""

import json
import os
import random

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL = "ibm-granite/granite-3.1-1b-a400m-base"
HERE = os.path.dirname(os.path.abspath(__file__))
torch.set_num_threads(6)
torch.set_grad_enabled(False)
tok = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForCausalLM.from_pretrained(MODEL, torch_dtype=torch.float32).eval()
N, K, L = model.config.num_local_experts, model.config.num_experts_per_tok, model.config.num_hidden_layers
seen = {}
for i, layer in enumerate(model.model.layers):
    layer.block_sparse_moe.router.layer.register_forward_hook(
        lambda _m, _a, o, i=i: seen.__setitem__(i, o.detach().float().reshape(-1, N)))


def ways(sentence):
    """Each piece: its text, the 32 scores and 8 weights of floor 0, and its 8 experts on each floor."""
    ids = tok(sentence, return_tensors="pt").input_ids
    model(ids)
    rows = []
    for j, t in enumerate(ids[0].tolist()):
        top, pick = seen[0][j].topk(K)
        rows.append({"piece": tok.decode([t]), "drawn": pick.tolist(), "weights": [round(float(x), 4) for x in top.softmax(0)],
                     "scores": [round(float(x), 4) for x in seen[0][j]],
                     "floors": [sorted(seen[l][j].topk(K).indices.tolist()) for l in range(L)]})
    return rows


share = lambda a, b: len(set(a) & set(b))
STREAM, LOAN, TABLE = "The stream ended at the bank", "The loan ended at the bank", "The stream ended at the table"
stream = ways(STREAM)
keys = [("bank, a stream ended", STREAM, stream[-1]), ("bank, a loan ended", LOAN, ways(LOAN)[-1]),
        ("table", TABLE, ways(TABLE)[-1]), ("the", STREAM + " (the word before bank)", stream[-2])]
assert [k[2]["piece"] for k in keys] == [" bank", " bank", " table", " the"]
out = {"model": MODEL, "presses": [
    {"press": k, "sentence": s, "floor0": r["floors"][0], "scores": r["scores"], "floors": r["floors"],
     "shares_with_first_by_floor": [share(a, b) for a, b in zip(r["floors"], keys[0][2]["floors"])]} for k, s, r in keys]}

PAIRS = [("They left the {} at the bank", "canoe", "cash"), ("A {} was waiting at the bank", "fisherman", "lawyer"),
         ("She took the {} to the bank", "boat", "check"), ("The {} ended at the bank", "stream", "loan"),
         ("We saw {} near the bank", "ducks", "customers"), ("He lost his {} at the bank", "paddle", "savings"),
         ("There was {} on the floor of the bank", "mud", "marble"), ("The {} ran to the bank", "water", "robber"),
         ("Her {} was found by the bank", "kayak", "mortgage"), ("It was a {} trip to the bank", "fishing", "business"),
         ("The {} rose along the bank", "tide", "debt"), ("They talked about {} and the bank", "trout", "interest"),
         ("All the {} came from the bank", "reeds", "money"), ("He tied the {} to the bank", "raft", "account"),
         ("The {} slept beside the bank", "otter", "guard"), ("She wrote about the {} and the bank", "river", "economy")]
n = len(PAIRS)
hot = torch.zeros(n, 2, L, N)
for a, (t, river, money) in enumerate(PAIRS):
    for s, w in enumerate((river, money)):
        last = ways(t.format(w))[-1]
        assert last["piece"] == " bank"
        for l in range(L):
            hot[a, s, l, last["floors"][l]] = 1
off = ~torch.eye(n, dtype=torch.bool)


def stat(h):
    """By floor: shared experts of two sentences of one meaning, less of two meanings. Never inside a pair."""
    S = torch.einsum("asln,btln->lasbt", h, h)
    same = (S[:, :, 0, :, 0][:, off].mean(1) + S[:, :, 1, :, 1][:, off].mean(1)) / 2
    return same, S[:, :, 0, :, 1][:, off].mean(1)


same, other = stat(hot)
g = random.Random(2)
null = []
for _ in range(2000):
    h = hot.clone()
    for a in range(n):
        if g.random() < 0.5:
            h[a] = hot[a].flip(0)
    x, y = stat(h)
    null.append(x - y)
null = torch.stack(null)
real = same - other
guessed = [[], []]
for a in range(n):
    for s in (0, 1):
        like = lambda q: sum(float((hot[a, s] * hot[b, q]).sum()) for b in range(n) if b != a)
        guessed[s].append(like(s) > like(1 - s))
R = lambda v: [round(float(x), 3) for x in v]
out["pairs"] = {
    "sentences": [[t.format(r), t.format(m)] for t, r, m in PAIRS],
    "same_meaning_by_floor": R(same), "other_meaning_by_floor": R(other), "difference_by_floor": R(real),
    "p_by_floor": R((null >= real - 1e-9).float().mean(0)), "p_of_the_mean": round(float((null.mean(1) >= real.mean()).float().mean()), 4),
    "guessed": sum(guessed[0]) + sum(guessed[1]), "of": 2 * n,
}
NOUNS = ["bank", "table", "note", "cell", "spring", "current", "scale", "pitch", "court", "east", "house"]
out["nouns_floor0"] = {w: share(ways(f"The stream ended at the {w}")[-1]["floors"][0], keys[0][2]["floors"][0]) for w in NOUNS}
out["line"] = ways("The sun rises in the east and sets in the west.")
json.dump(out, open(os.path.join(HERE, "presses.json"), "w"), indent=1)
for k in out["presses"]:
    print(k["press"], k["floor0"], k["shares_with_first_by_floor"])
print(json.dumps({k: v for k, v in out["pairs"].items() if k != "sentences"}), out["nouns_floor0"])
