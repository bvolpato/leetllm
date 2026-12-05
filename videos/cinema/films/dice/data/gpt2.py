#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""Every number and every answer in the film, from GPT-2 (124M, openai-community/gpt2) on this machine.

Writes gpt2.json next to this file. It takes about fifteen minutes on a busy laptop.
"""
import json, os, re, sys
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

torch.set_num_threads(6)
tok = GPT2TokenizerFast.from_pretrained("openai-community/gpt2")
model = GPT2LMHeadModel.from_pretrained("openai-community/gpt2", use_safetensors=True).eval()

PROMPT = "Q. Should I quit my job?\nA."
HEAT, FENCE = 0.8, 0.9
word = lambda i: tok.decode([int(i)])


def logits(text_ids):
    with torch.no_grad():
        return model(torch.tensor([text_ids])).logits[0]


def fenced(lg, heat, fence):
    """Temperature, then top p, as Hugging Face does it: the smallest set of words that holds at least `fence`."""
    p, i = (lg / heat).double().softmax(-1).sort(descending=True)
    keep = int((p.cumsum(0) < fence).sum()) + 1
    q = p[:keep] / p[:keep].sum()
    return i[:keep], q, keep


base = tok(PROMPT).input_ids
out = {"model": "openai-community/gpt2", "prompt": PROMPT, "vocabulary": model.config.vocab_size, "heat": HEAT, "fence": FENCE}

# The first word: each word of the list with its raw score, and the odds at a row of temperatures.
first = logits(base)[-1].double()
order = first.argsort(descending=True)
out["first"] = [{"word": word(i), "score": round(float(first[i] - first[order[0]]), 5), "p": float(first.softmax(-1)[i])} for i in order[:400]]
out["heats"] = []
for t in [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.5, 3.0]:
    p = (first / t).softmax(-1)[order]
    c = p.cumsum(0)
    out["heats"].append({"t": t, "top": [float(x) for x in p[:400]], "rest400": float(1 - c[399]), "keep90": int((c < 0.9).sum()) + 1, "bits": float(-(p * p.clamp_min(1e-300).log2()).sum())})
i, q, keep = fenced(first, HEAT, FENCE)
out["fenced"] = {"keep": keep, "words": [{"word": word(k), "p": float(x)} for k, x in zip(i, q)]}
p8 = (first / HEAT).softmax(-1)[order]
out["outside"] = float(p8[keep:].sum())

# Words of the tail, whole English-looking ones, for the stars. Their place in the list and their odds at HEAT.
tail = []
for rank in range(200, 50257, 1):
    w = word(order[rank])
    if re.fullmatch(r" [A-Za-z]{4,10}", w):
        tail.append({"word": w.strip(), "rank": rank, "p": float(p8[rank])})
torch.manual_seed(4)
pick = torch.randperm(len(tail))[:900].tolist()
out["tail"] = [tail[k] for k in sorted(pick)]


def walk(ids, count, heat=1.0):
    """Always the largest."""
    steps = []
    for _ in range(count):
        lg = logits(ids)[-1]
        p = lg.softmax(-1)
        k = int(p.argmax())
        steps.append({"word": word(k), "p": float(p[k])})
        ids = ids + [k]
    return steps


out["greedy"] = walk(list(base), 90)


def score(answer):
    """The odds of each word of an answer, when it was thrown."""
    ids, steps = list(base), []
    for k in tok(answer).input_ids:
        lg = logits(ids)[-1]
        p = lg.softmax(-1)
        i, q, keep = fenced(lg, HEAT, FENCE)
        at = (i == k).nonzero()
        steps.append({"word": word(k), "p": float(p[k]), "thrown": float(q[int(at)]) if len(at) else 0.0, "faces": keep, "rivals": [[word(a), round(float(b), 4)] for a, b in zip(i[:12], q[:12])]})
        ids.append(k)
    return steps


YES = " Yes. You can quit your job and have your own life."
NO = " No. You can't quit your job. It's not an option. A simple life has no value."
out["yes"], out["no"] = score(YES), score(NO)


def sample(start, count, heat, fence, new, seed, batch=50):
    torch.manual_seed(seed)
    x, texts = tok(start, return_tensors="pt").input_ids, []
    for k in range(0, count, batch):
        b = x.repeat(min(batch, count - k), 1)
        g = model.generate(b, max_new_tokens=new, do_sample=True, top_p=fence, top_k=0, temperature=heat, pad_token_id=50256, attention_mask=torch.ones_like(b))
        texts += [[word(t) for t in row[x.shape[1]:].tolist()] for row in g]
        print(len(texts), file=sys.stderr, flush=True)
    return texts


# A thousand people ask.
out["thousand"] = sample(PROMPT, 1000, HEAT, FENCE, 18, 2026)
# Too hot, with no fence.
hot = sample(PROMPT, 300, 2.0, 1.0, 10, 12)
out["hot"] = [t for t in hot if all(re.fullmatch(r" [A-Za-z]{2,12}", w) for w in t[:6])]
# How often a throw without the fence meets a word that the fence would have cut, at least once in twelve words.
free = sample(PROMPT, 200, HEAT, 1.0, 12, 31)
hit = 0
for t in free:
    ids = list(base)
    for w in t:
        k = tok.encode(w)
        if len(k) != 1:
            break
        i, _, _ = fenced(logits(ids)[-1], HEAT, FENCE)
        if not bool((i == k[0]).any()):
            hit += 1
            break
        ids += k
out["leak"] = {"answers": len(free), "words": 12, "met": hit}
out["free"] = free[:60]
Path(__file__).with_name("gpt2.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print("done", file=sys.stderr)
