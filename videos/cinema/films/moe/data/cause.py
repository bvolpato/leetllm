#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""Take one expert out of the model and see what changes.

Same model as route.py. An expert is taken out by pushing its router score to
minus infinity in one layer, for every token. The router then picks its next
choice, exactly as if that expert were not in the machine.

Three measurements:
  1. An expert that the router did not pick for a word does nothing for that word:
     take it out and the output is the same number for number.
  2. Take out one of the eight that it did pick, and the next word can change.
  3. Take out one expert of one layer for a whole text and the model is worse,
     even when that expert is the quietest one in its layer.

Writes cause.json next to this file. It takes about three minutes on a laptop.
"""

import json
import os

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL = "ibm-granite/granite-3.1-1b-a400m-base"
HERE = os.path.dirname(os.path.abspath(__file__))
torch.set_num_threads(6)

tok = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForCausalLM.from_pretrained(MODEL, torch_dtype=torch.float32).eval()
cfg = model.config
N, K, L = cfg.num_local_experts, cfg.num_experts_per_tok, cfg.num_hidden_layers

seen: dict[int, torch.Tensor] = {}
off: dict[int, list[int]] = {}
only_at: list[int] = []  # positions where the switch acts; empty means every position


def hook_of(layer: int):
    def hook(_m, _a, output):
        if layer in off:
            output = output.clone()
            rows = only_at if only_at else slice(None)
            flat = output.reshape(-1, N)
            flat[rows, off[layer]] = -1e9
            output = flat.view_as(output)
        seen[layer] = output.detach().float().reshape(-1, N)
        return output

    return hook


for i, layer in enumerate(model.model.layers):
    layer.block_sparse_moe.router.layer.register_forward_hook(hook_of(i))


def forward(text: str, switched_off: dict[int, list[int]] | None = None, last_only=False):
    off.clear()
    off.update(switched_off or {})
    ids = tok(text, return_tensors="pt").input_ids
    only_at.clear()
    if last_only:
        only_at.append(ids.shape[1] - 1)
    with torch.no_grad():
        logits = model(ids).logits[0]
    off.clear()
    only_at.clear()
    return ids[0], logits


def next_word(logits):
    p = logits[-1].softmax(-1)
    i = int(p.argmax())
    return tok.decode([i]), round(float(p[i]), 4)


def loss_of(text: str, switched_off=None):
    ids, logits = forward(text, switched_off)
    return float(torch.nn.functional.cross_entropy(logits[:-1], ids[1:]))


PROMPT = "The player draws a stop, and the sound that comes out of the organ is the"
LAYER = 12
ids, base_logits = forward(PROMPT)
chosen = seen[LAYER][-1].topk(K).indices.tolist()
order = seen[LAYER][-1].argsort(descending=True).tolist()
out = {
    "model": MODEL,
    "prompt": PROMPT,
    "layer": LAYER,
    "tokens": len(ids),
    "chosen_for_the_last_word": chosen,
    "next_word": next_word(base_logits),
}

# 1. For this one word only: an expert that the router did not pick does nothing at
#    all, and one that it did pick changes the scores of every word that could come.
one_word = []
for e in order[K:K + 3] + chosen:
    _, lg = forward(PROMPT, {LAYER: [e]}, last_only=True)
    one_word.append({"expert": e, "picked": e in chosen, "next_word": next_word(lg),
                     "largest_change_in_any_score": float((lg - base_logits).abs().max())})
_, lg = forward(PROMPT, {LAYER: chosen}, last_only=True)
one_word.append({"expert": "all eight", "picked": True, "next_word": next_word(lg),
                 "largest_change_in_any_score": float((lg - base_logits).abs().max())})
out["switch_off_for_one_word"] = one_word

# 2. The same switch, but for every word of the prompt: the states of the words
#    before this one change too, so the router of the last word asks a new question.
rows = []
for e in order[K:K + 3] + chosen:
    _, lg = forward(PROMPT, {LAYER: [e]})
    rows.append({"expert": e, "picked": e in chosen, "next_word": next_word(lg),
                 "largest_change_in_any_score": round(float((lg - base_logits).abs().max()), 4)})
_, lg = forward(PROMPT, {LAYER: chosen})
rows.append({"expert": "all eight", "picked": True, "next_word": next_word(lg),
             "largest_change_in_any_score": round(float((lg - base_logits).abs().max()), 4)})
out["switch_off"] = rows

# 3. One expert out of one layer, over a whole text.
corpus = json.load(open(os.path.join(HERE, "corpus.json")))["passages"]
text = " ".join(p["text"] for p in corpus)
counts = torch.zeros(N)
ids, _ = forward(text)
counts += torch.bincount(seen[LAYER].topk(K, dim=1).indices.reshape(-1), minlength=N).float()
busiest, quietest = int(counts.argmax()), int(counts.argmin())
base_loss = loss_of(text)
out["whole_text"] = {
    "tokens": len(ids),
    "layer": LAYER,
    "loss": round(base_loss, 4),
    "busiest_expert": {"expert": busiest, "visits": int(counts[busiest]),
                       "loss_without_it": round(loss_of(text, {LAYER: [busiest]}), 4)},
    "quietest_expert": {"expert": quietest, "visits": int(counts[quietest]),
                        "loss_without_it": round(loss_of(text, {LAYER: [quietest]}), 4)},
    "half_of_this_layer": {"experts": 16,
                           "loss_without_them": round(loss_of(text, {LAYER: counts.topk(16).indices.tolist()}), 4)},
    "half_of_every_layer": {"experts": 16,
                            "loss_without_them": round(loss_of(text, {l: list(range(16)) for l in range(L)}), 4)},
    "all_but_eight_of_every_layer": {"experts": 24,
                                     "loss_without_them": round(loss_of(text, {l: list(range(24)) for l in range(L)}), 4)},
}

json.dump(out, open(os.path.join(HERE, "cause.json"), "w"), indent=1)
print(json.dumps(out, indent=1))
