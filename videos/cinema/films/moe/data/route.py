#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""Routing of a real mixture of experts model, measured on this laptop.

Model: ibm-granite/granite-3.1-1b-a400m-base. 24 layers, 32 experts in each layer,
8 experts for each token, no shared expert. The router of a layer is one linear map
from the state of a token (1024 numbers) to 32 scores. The 8 largest win, and a
softmax over those 8 gives the weights of the blend.

Writes route.json next to this file. It takes about three minutes on a laptop.
"""

import json
import os
from collections import Counter, defaultdict
from itertools import combinations
from math import ceil, comb, log10

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL = "ibm-granite/granite-3.1-1b-a400m-base"
HERE = os.path.dirname(os.path.abspath(__file__))
torch.set_num_threads(6)
torch.manual_seed(0)

tok = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForCausalLM.from_pretrained(MODEL, torch_dtype=torch.float32).eval()
cfg = model.config
N, K, L = cfg.num_local_experts, cfg.num_experts_per_tok, cfg.num_hidden_layers

# ---------------------------------------------------------------- parameters
params = {n: p.numel() for n, p in model.named_parameters()}
total = sum(params.values())
expert = sum(v for n, v in params.items() if "block_sparse_moe" in n and "router" not in n)
router = sum(v for n, v in params.items() if "router" in n)
other = total - expert - router
active = other + router + expert * K // N
out = {
    "model": MODEL,
    "experts_per_layer": N,
    "experts_per_token": K,
    "layers": L,
    "params": {
        "total": total,
        "expert": expert,
        "router": router,
        "rest": other,
        "active_per_token": active,
        "expert_share": expert / total,
        "router_share": router / total,
        "active_share": active / total,
    },
}

# ------------------------------------------------------------- router probes
logits_of_layer: dict[int, torch.Tensor] = {}


def probe(layer: int):
    def hook(_module, _args, output):
        logits_of_layer[layer] = output.detach().float().reshape(-1, N)

    return hook


for i, layer in enumerate(model.model.layers):
    layer.block_sparse_moe.router.layer.register_forward_hook(probe(i))


def run(text: str):
    """Token ids, the chosen experts [T, L, K] and their weights, and the output logits."""
    ids = tok(text, return_tensors="pt").input_ids
    with torch.no_grad():
        out_logits = model(ids).logits[0]
    picks, gates = [], []
    for i in range(L):
        lg = logits_of_layer[i]
        top_v, top_i = lg.topk(K, dim=1)
        picks.append(top_i)
        gates.append(top_v.softmax(dim=1))
    return ids[0], torch.stack(picks, 1), torch.stack(gates, 1), out_logits


corpus = json.load(open(os.path.join(HERE, "corpus.json")))["passages"]
runs = []
for p in corpus:
    ids, picks, gates, _ = run(p["text"])
    runs.append({"domain": p["domain"], "ids": ids, "picks": picks, "gates": gates})
    print(p["domain"], len(ids), "tokens")

tokens_total = sum(len(r["ids"]) for r in runs)
out["corpus"] = {"passages": len(runs), "tokens": tokens_total}

# ------------------------------------------------- one word, one layer, in full
HERO_TEXT = "The player draws a stop before the note, and the note that comes out is the sum of the ranks that are open."
HERO_WORD, HERO_LAYER = " note", 0
ids, picks, gates, _ = run(HERO_TEXT)
pos = [i for i, t in enumerate(ids.tolist()) if tok.decode([t]) == HERO_WORD][0]
raw = logits_of_layer[HERO_LAYER][pos]
order = raw.argsort(descending=True)
out["hero"] = {
    "text": HERO_TEXT,
    "word": HERO_WORD,
    "layer": HERO_LAYER,
    "position": pos,
    "scores": [round(float(raw[j]), 4) for j in range(N)],
    "ranking": [int(j) for j in order],
    "chosen": [int(j) for j in picks[pos, HERO_LAYER]],
    "weights": [round(float(w), 4) for w in gates[pos, HERO_LAYER]],
    "layers_of_this_word": [[int(e) for e in picks[pos, l]] for l in range(L)],
}

# ----------------------------------------- the same word, in another subject
same = defaultdict(list)  # token id -> [(domain, picks[L, K])]
for r in runs:
    for i, t in enumerate(r["ids"].tolist()):
        same[t].append((r["domain"], r["picks"][i]))

probe_tokens = [t for t, v in same.items() if len({d for d, _ in v}) >= 3 and len(v) >= 6]
probe_tokens.sort(key=lambda t: -len(same[t]))
# A word is "content" when it is a letter word that is not one of the commonest
# function words of English. The two groups are measured apart, because function
# words could carry the whole result on their own.
FUNCTION = {
    "the", "a", "an", "and", "or", "of", "in", "at", "to", "that", "is", "was", "it",
    "for", "with", "on", "not", "as", "by", "from", "will", "has", "have", "had", "be",
    "this", "but", "if", "do", "does", "no", "than", "then", "so", "one", "two", "her",
    "she", "he", "we", "you", "they", "his", "its", "are", "were", "can", "more", "out",
}
is_word = lambda t: tok.decode([t]).strip().isalpha()
content = [t for t in probe_tokens if is_word(t) and tok.decode([t]).strip().lower() not in FUNCTION]
function = [t for t in probe_tokens if t not in set(content)]


def overlap(a, b):
    return len(set(a.tolist()) & set(b.tolist()))


def cross_domain(tokens):
    """For the same word in two different subjects: how many of its 8 experts agree, by layer."""
    shared = [[] for _ in range(L)]
    for t in tokens:
        for (d1, p1), (d2, p2) in combinations(same[t], 2):
            if d1 == d2:
                continue
            for l in range(L):
                shared[l].append(overlap(p1[l], p2[l]))
    return shared


# Two different tokens, same subject (the control).
mixed = [[] for _ in range(L)]
g = torch.Generator().manual_seed(1)
for r in runs:
    n = len(r["ids"])
    for _ in range(400):
        i, j = torch.randint(0, n, (2,), generator=g).tolist()
        if r["ids"][i] == r["ids"][j]:
            continue
        for l in range(L):
            mixed[l].append(overlap(r["picks"][i, l], r["picks"][j, l]))

mean = lambda c: [round(sum(x) / len(x), 3) for x in c]
all_cross, c_cross, f_cross = cross_domain(probe_tokens), cross_domain(content), cross_domain(function)
out["same_word"] = {
    "tokens_used": len(probe_tokens),
    "words": [tok.decode([t]) for t in probe_tokens],
    "content_words": [tok.decode([t]) for t in content],
    "pairs_cross_domain": len(all_cross[0]),
    "pairs_content": len(c_cross[0]),
    "shared_of_8_same_word": mean(all_cross),
    "shared_of_8_same_content_word": mean(c_cross),
    "shared_of_8_same_function_word": mean(f_cross),
    "shared_of_8_other_words": mean(mixed),
    "shared_of_8_by_chance": K * K / N,
}

# ---------------------------------------------------- does a route ever repeat
routes = Counter()
per_token_routes = defaultdict(set)
for r in runs:
    for i, t in enumerate(r["ids"].tolist()):
        key = tuple(tuple(sorted(int(e) for e in r["picks"][i, l])) for l in range(L))
        routes[key] += 1
        per_token_routes[t].add(key)
repeats = sum(c - 1 for c in routes.values() if c > 1)
busiest_word = max(per_token_routes.items(), key=lambda kv: len(kv[1]))
out["routes"] = {
    "tokens": tokens_total,
    "distinct_routes": len(routes),
    "repeated": repeats,
    "most_common_count": routes.most_common(1)[0][1],
    "word_with_most_routes": tok.decode([busiest_word[0]]),
    "its_routes": len(busiest_word[1]),
    "possible_routes_log10": L * log10(comb(N, K)),
}

# ------------------------------------------------------------ load and wind
counts = torch.zeros(L, N)
for r in runs:
    for l in range(L):
        counts[l] += torch.bincount(r["picks"][:, l].reshape(-1), minlength=N).float()
share = counts / counts.sum(1, keepdim=True)
busiest = share.max(1).values
quietest = share.min(1).values
top4 = share.sort(1, descending=True).values[:, :4].sum(1)
out["load"] = {
    "even_share": 1 / N,
    "busiest_share_by_layer": [round(float(x), 4) for x in busiest],
    "quietest_share_by_layer": [round(float(x), 4) for x in quietest],
    "top4_share_by_layer": [round(float(x), 4) for x in top4],
    "worst_layer": int(busiest.argmax()),
    "worst_layer_busiest_share": round(float(busiest.max()), 4),
    "mean_busiest_share": round(float(busiest.mean()), 4),
    "mean_busiest_times_even": round(float(busiest.mean()) * N, 2),
    "mean_top4_share": round(float(top4.mean()), 4),
    "never_used": int((counts == 0).sum()),
    "counts": [[int(x) for x in row] for row in counts],
}

# A routing batch with a fixed buffer for each expert, and what finds no seat.
drops = []
for name, batches in (("passage", [r["picks"] for r in runs]),
                      ("whole corpus", [torch.cat([r["picks"] for r in runs], 0)])):
    for c in (1.0, 1.25, 2.0):
        over = tot = 0
        for picks in batches:
            T = picks.shape[0]
            cap = ceil(T * K / N * c)
            for l in range(L):
                cnt = torch.bincount(picks[:, l].reshape(-1), minlength=N)
                over += int((cnt - cap).clamp_min(0).sum())
            tot += T * K * L
        drops.append({"batch": name, "factor": c, "overflow": over, "assignments": tot,
                      "share": round(over / tot, 4)})
out["capacity"] = drops

# ----------------------------------- how much of the pool one sentence wakes
woke = []
for r in runs:
    for l in range(L):
        woke.append(len(set(r["picks"][:, l].reshape(-1).tolist())))
curve = {}
for n in (1, 2, 4, 8, 16, 32, 64):
    seen = [len(set(r["picks"][:n, l].reshape(-1).tolist())) for r in runs for l in range(L)]
    curve[n] = round(sum(seen) / len(seen), 2)
out["wake"] = {
    "share_of_pool_for_one_token": K / N,
    "passage_tokens": [len(r["ids"]) for r in runs],
    "experts_of_32_woken_by_a_passage": round(sum(woke) / len(woke), 2),
    "experts_of_32_after_n_words": curve,
}

torch.save({"ids": [r["ids"] for r in runs], "picks": [r["picks"] for r in runs],
            "gates": [r["gates"] for r in runs], "domains": [r["domain"] for r in runs]},
           os.path.join(HERE, "routes.pt"))
json.dump(out, open(os.path.join(HERE, "route.json"), "w"), indent=1)
print(json.dumps({k: v for k, v in out.items() if k not in ("hero", "capacity")}, indent=1)[:4000])
