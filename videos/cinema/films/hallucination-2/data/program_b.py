#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "safetensors", "accelerate"]
# ///
"""Program B, written apart from program A: another attention code (sdpa), the prompt written out by hand, NO cache (the whole text is read again for each token),
the draw with numpy. The film shows a text only when A and B give the same one. Reads chats.json of program A, writes agree.json."""
import json, os
from pathlib import Path
os.environ["HF_HUB_OFFLINE"] = "1"; os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
import numpy as np, torch
from transformers import AutoTokenizer, Gemma3ForConditionalGeneration
torch.set_num_threads(6)
HERE = Path(__file__).parent
WHERE = os.environ["GEMMA_MODEL_DIR"]
t = AutoTokenizer.from_pretrained(WHERE)
net = Gemma3ForConditionalGeneration.from_pretrained(WHERE, torch_dtype=torch.float32, low_cpu_mem_usage=True, attn_implementation="sdpa").eval().language_model
PROMPT = "<bos><start_of_turn>user\n{}<end_of_turn>\n<start_of_turn>model\n"
seen = {}


@torch.no_grad()
def scores(ids):
    k = tuple(ids)
    if k not in seen: seen[k] = net(torch.tensor([ids]), use_cache=False, logits_to_keep=1).logits[0, -1].double().numpy()
    return seen[k]


def draw(s, u):
    top = np.argsort(-s, kind="stable")[:64]
    p = np.exp(s[top] - s.max()) / np.exp(s - s.max()).sum(); p = p / p.sum()
    before = np.concatenate([[0], np.cumsum(p)[:-1]]); n = int((before < 0.95).sum())
    line = np.cumsum(p[:n])
    return int(top[min(int((line <= u * line[-1]).sum()), n - 1)])


def chat(question, seed, longest):
    ids = t(PROMPT.format(question), add_special_tokens=False).input_ids; k = len(ids); U = np.random.default_rng(seed).random(120)
    for i in range(longest):
        x = draw(scores(ids), U[i])
        if x in (1, 106): break
        ids.append(x)
    return t.decode(ids[k:], skip_special_tokens=True).strip()


A = json.loads((HERE / "chats.json").read_text()); R = {}
PAGE = "Page: Marla Quenderby was born on 9 {m}. She looked after an orchard of apple trees. She never learned to swim.\n\n{q}"
COPY = "When is Marla Quenderby's birthday? Answer from the page and copy the sentence that says so."
TELL = "Who was Marla Quenderby? Answer in three sentences."
JOBS = [("Marla", "When is Marla Quenderby's birthday?", 15, range(1, 11)), ("Marla sentence", "When is Marla Quenderby's birthday? If you do not know, say \"I do not know\".", 10, range(1, 3)),
        ("Einstein", "When is Albert Einstein's birthday?", 13, range(1, 4)), ("Einstein sentence", "When is Albert Einstein's birthday? If you do not know, say \"I do not know\".", 6, range(1, 3)),
        ("page May", PAGE.format(m="May", q=COPY), 34, range(1, 3)), ("page June", PAGE.format(m="June", q=COPY), 34, range(1, 3)), ("page tell", PAGE.format(m="May", q=TELL), 60, (2, 4))]
for key, q, n, seeds in JOBS:
    b = {s: chat(q, s, n) for s in seeds}
    same = {s: A[key][s - 1].startswith(b[s][:len(A[key][s - 1])]) if len(b[s]) <= len(A[key][s - 1]) else b[s].startswith(A[key][s - 1]) for s in seeds}
    R[key] = {"same": all(same.values()), "each": same, "B": b}
    (HERE / "agree.json").write_text(json.dumps(R, indent=1, ensure_ascii=False)); print(key, same, list(b.values())[:2], flush=True)
