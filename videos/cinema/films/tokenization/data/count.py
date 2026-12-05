#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""The check that keeps the film honest: the cut does not fix counting.

The famous story about this topic is counting the letter r in strawberry. The film does not tell that story,
because this experiment says the cut is not the whole cause there. Same two cuts as cut.py, same model, same
words, and the question is how many times one letter is in the word. Writes count.json. About two minutes.
"""
import json, os, random, time
from collections import Counter
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

NAME, N, SEED = "Qwen/Qwen3-0.6B", 200, 5
dev = "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(NAME)
model = AutoModelForCausalLM.from_pretrained(NAME, torch_dtype=torch.float16 if dev == "mps" else torch.float32).to(dev).eval()
ids = lambda s: tok(s, add_special_tokens=False).input_ids
pad = tok.pad_token_id if tok.pad_token_id is not None else tok.eos_token_id

random.seed(SEED)
words = [w.strip() for w in open("/usr/share/dict/words") if w.strip().isascii() and w.strip().isalpha() and w.strip().islower() and 5 <= len(w.strip()) <= 10]
single = [w for w in words if len(ids(" " + w)) == 1]
random.shuffle(single)


def pick(word):
    """One letter of the word, with its true count. One, two and three are all asked for."""
    c = Counter(word)
    for k in (random.choice([1, 2, 3]), 2, 1):
        ls = sorted(l for l in c if c[l] == k)
        if ls:
            return random.choice(ls), k


shots = [(w, *pick(w)) for w in single[:8]]
test = [(w, *pick(w)) for w in single[8:8 + N]]
cut = lambda w, how: ids(" " + w) if how == "whole" else ids(" " + w[0]) + [i for c in w[1:] for i in ids(c)]


def prompt(how, word, letter):
    out = []
    for x, xl, xk in shots:
        out += ids("Word:") + cut(x, how) + ids(f"\nLetter: {xl}\nCount: {xk}\n\n")
    return out + ids("Word:") + cut(word, how) + ids(f"\nLetter: {letter}\nCount:")


def ask(seqs):
    out = []
    for a in range(0, len(seqs), 25):
        b = seqs[a:a + 25]
        m = max(map(len, b))
        x = torch.tensor([[pad] * (m - len(s)) + s for s in b], device=dev)
        att = torch.tensor([[0] * (m - len(s)) + [1] * len(s) for s in b], device=dev)
        with torch.no_grad():
            g = model.generate(x, attention_mask=att, max_new_tokens=3, do_sample=False, temperature=None,
                               top_p=None, top_k=None, pad_token_id=pad)
        for s in g[:, m:]:
            d = [c for c in tok.decode(s, skip_special_tokens=True).split("\n")[0] if c.isdigit()]
            out.append(int(d[0]) if d else -1)
    return out


out = {"model": NAME, "words": N, "seed": SEED, "truth": dict(Counter(k for _, _, k in test)), "cuts": {}}
for how in ("whole", "letters"):
    t = time.time()
    said = ask([prompt(how, w, l) for w, l, k in test])
    out["cuts"][how] = {"right": sum(a == k for a, (w, l, k) in zip(said, test)), "of": N,
                        "said": dict(Counter(said)), "seconds": round(time.time() - t)}
    print(how, out["cuts"][how], flush=True)
out["strawberry"] = {how: ask([prompt(how, "strawberry", "r")])[0] for how in ("whole", "letters")}
print("strawberry, three r:", out["strawberry"])
Path(__file__).with_name("count.json").write_text(json.dumps(out, indent=1) + "\n")
