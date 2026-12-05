#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Program B, written apart from program A: the model in FLOAT64, no cache (the whole text is read again for each token), the line is made
with numpy. The film shows a text only when A and B give the same one. Reads texts.json of program A, writes agree.json."""
import json, os
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"; os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
import numpy as np
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

torch.set_num_threads(2)
HERE = Path(__file__).parent
t = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
net = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", torch_dtype=torch.float64).eval()
SIZE = len(t)
PROMPT = "<|im_start|>user\n{}<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n"  # written out by hand, not by the template
seen = {}


@torch.no_grad()
def scores(ids):
    k = tuple(ids)
    if k not in seen: seen[k] = net(torch.tensor([ids]), use_cache=False).logits[0, -1, :SIZE].numpy()
    return seen[k]


def draw(u, s, T, keep):
    z = s / T; z = z - z.max(); p = np.exp(z); p = p / p.sum()
    order = np.argsort(-p, kind="stable"); line = np.cumsum(p[order])
    n = SIZE if keep >= 1 else int(np.searchsorted(line, keep, side="left")) + 1
    return int(order[min(int(np.searchsorted(line[:n], u * line[n - 1], side="right")), n - 1)])


def chat(question, us, T=1.0, keep=1.0):
    ids = t(PROMPT.format(question), add_special_tokens=False).input_ids; n = len(ids)
    for u in us:
        ids.append(draw(u, scores(ids), T, keep))
        if ids[-1] == t.convert_tokens_to_ids("<|im_end|>"): break
    return t.decode(ids[n:], skip_special_tokens=True)


def longest(text, n, raw=False):
    ids = t(text if raw else PROMPT.format(text), add_special_tokens=False).input_ids; k = len(ids)
    for _ in range(n):
        ids.append(int(scores(ids).argmax()))
        if ids[-1] == t.convert_tokens_to_ids("<|im_end|>"): break
    return t.decode(ids[k:], skip_special_tokens=True)


A = json.loads((HERE / "texts.json").read_text()); out = {}
u1, u25 = (np.random.default_rng(s).random(40) for s in (1, 25)); sw = np.concatenate([u25[:1], u1[1:]])
todo = {"seed 1": (u1, 1, 1), "seed 25": (u25, 1, 1), "seed 1, first number of seed 25": (sw, 1, 1), "seed 25, top-p 0.9": (u25, 1, 0.9),
        "seed 25, T 2": (u25[:16], 2, 1), "seed 2, T 2": (np.random.default_rng(2).random(40)[:16], 2, 1)}
for name, (u, T, P) in todo.items():
    b = chat("Are you alive?", u, T, P); out[name] = {"A": A[name]["text"], "B": b, "same": A[name]["text"] == b}; print(out[name]["same"], name, repr(b), flush=True)
for q in ("Are you alive?", "Can my dog eat grapes?", "Can dogs eat grapes?"):
    n = 16; b = longest(q, n); a = A["greedy: " + q]["text"]; out["greedy: " + q] = {"B, first 16 tokens": b, "same": a.startswith(b)}; print(a.startswith(b), q, repr(b), flush=True)
b = longest("I am alive.", 36, raw=True); out["greedy, plain text"] = {"B, first 36 tokens": b, "same": A["greedy, plain text: I am alive."]["start"].startswith(b)}; print(out["greedy, plain text"], flush=True)
p = torch.tensor(scores(t(PROMPT.format("Are you alive?"), add_special_tokens=False).input_ids)).softmax(-1); s, i = p.sort(descending=True)
out["first bars in float64"] = [[t.decode([int(i[k])]), round(100 * float(s[k]), 4)] for k in range(6)]
print(out["first bars in float64"])
first = scores(t(PROMPT.format("Are you alive?"), add_special_tokens=False).input_ids)
out["51.18 in float64"] = {str(T): t.decode([draw(u1[0], first, T, 1)]) for T in (0.5, 1, 2)}
z = first / 2; z = z - z.max(); q = np.exp(z); q = 100 * q / q.sum(); q2 = np.sort(q)[::-1]
out["T 2 in float64"] = {"five": float(q2[:5].sum()), "others": float(q2[5:].sum())}
print(out["51.18 in float64"], out["T 2 in float64"])
(HERE / "agree.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
