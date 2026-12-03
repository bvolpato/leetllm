#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Program A. 400 chats with one question, ONE AT A TIME (no batch), with the cache of the model. Writes chats.json.

Model: Qwen/Qwen3-0.6B, float32, CPU, official chat template, thinking off. Question: "Are you alive?". Temperature 1, nothing cut off.
Chat s has its own 40 numbers: numpy.random.default_rng(s).random(40). For each token, the probabilities stand in a line, the likeliest
first; the number is a place on the line, and the token that has this place is the next token. At most 24 tokens for each chat.
"outside" is a throw that top-p 0.9 of that step would not have allowed.
"""
import copy, json, os, sys, time
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"; os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
import numpy as np
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

torch.set_num_threads(2); torch.set_grad_enabled(False)
NAME, QUESTION, END = "Qwen/Qwen3-0.6B", "Are you alive?", 151645
tok = AutoTokenizer.from_pretrained(NAME)
model = AutoModelForCausalLM.from_pretrained(NAME, torch_dtype=torch.float32).eval()
V = len(tok)
HERE = Path(__file__).parent


def start(question, chat=True):
    ids = tok.apply_chat_template([{"role": "user", "content": question}], add_generation_prompt=True, enable_thinking=False) if chat else tok(question).input_ids
    r = model(torch.tensor([ids]), use_cache=True, logits_to_keep=1)
    return r.past_key_values, r.logits[0, -1, :V]


def answer(begin, numbers, T=1.0, P=1.0):
    """begin: (cache, scores) of the prompt. Returns the steps of one answer."""
    past, scores = copy.deepcopy(begin[0]), begin[1]
    steps = []
    for u in numbers:
        p, i = (scores.double() / T).softmax(-1).sort(descending=True)
        c = p.cumsum(0)
        kept = int((c < P).sum()) + 1 if P < 1 else V
        k9 = int((c < 0.9).sum()) + 1
        x = float(u) * float(c[kept - 1])
        r = min(int((c <= x).sum()), kept - 1)
        steps.append({"id": int(i[r]), "token": tok.decode([int(i[r])]), "u": round(100 * float(u), 4), "rank": r + 1, "p": 100 * float(p[r]),
                      "from": 100 * float(c[r - 1]) if r else 0.0, "to": 100 * float(c[r]), "kept": kept if P < 1 else None, "outside": r >= k9,
                      "top": [[tok.decode([int(i[k])]), round(100 * float(p[k]), 3)] for k in range(6)]})
        if int(i[r]) == END:
            break
        o = model(torch.tensor([[int(i[r])]]), past_key_values=past, use_cache=True, logits_to_keep=1)
        past, scores = o.past_key_values, o.logits[0, -1, :V]
    return steps


def text(steps):
    return tok.decode([s["id"] for s in steps], skip_special_tokens=True)


if __name__ == "__main__":
    begin, rows, t = start(QUESTION), [], time.time()
    for s in range(1, 401):
        steps = answer(begin, np.random.default_rng(s).random(40)[:24])
        rows.append({"seed": s, "text": text(steps), "ended": steps[-1]["id"] == END, "steps": [[x["id"], x["rank"], round(x["p"], 6), x["u"], x["outside"]] for x in steps]})
        if s % 20 == 0:
            print(s, round(time.time() - t), flush=True)
            n = sum(len(r["steps"]) for r in rows)
            (HERE / "chats.json").write_text(json.dumps({"model": NAME, "question": QUESTION, "temperature": 1, "tokens at most": 24, "chats": len(rows),
                "first token": {w: sum(r["steps"][0][0] == tok(w).input_ids[0] for r in rows) for w in ("I", "Yes", "Hello")},
                "different texts": len({r["text"] for r in rows}), "throws": n, "throws outside 90": sum(x[4] for r in rows for x in r["steps"]),
                "answers with one or more outside 90": sum(any(x[4] for x in r["steps"]) for r in rows), "rows": rows}, ensure_ascii=False))
