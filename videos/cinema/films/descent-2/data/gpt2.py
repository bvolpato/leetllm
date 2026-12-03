#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""GPT-2 small (124,439,808 weights) learns two sentences by heart: a test of the learning rate, not a way to make a model. Writes gpt2.json, slopes.npz.

Text: N. P. Langford, "The Wonders of the Yellowstone", Scribner's Monthly, vol. 2, June 1871 (read at archive.org/details/scribnersmonthly02newy).
The loss is the usual one: the average of minus the logarithm of the probability of each next token (51 tokens). What it writes: always the likeliest token, after the prompt.
Plain gradient descent: weight - rate x slope, all weights, the same text at each step. CPU, float32, no dropout. Adam: torch.optim.Adam, standard settings."""
import json, sys, time
from pathlib import Path
import numpy as np, torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast
torch.set_num_threads(int(sys.argv[1]) if len(sys.argv) > 1 else 3)
H = Path(__file__).parent; NAME = "openai-community/gpt2"; OUT = sys.argv[2] if len(sys.argv) > 2 else "gpt2.json"
DT = torch.float64 if "double" in sys.argv else torch.float32
tok = GPT2TokenizerFast.from_pretrained(NAME, local_files_only=True)
PROMPT = "It spouted at regular intervals nine times during our stay, the columns of boiling water being thrown from ninety to one hundred and twenty-five feet at each discharge, which lasted from fifteen to twenty minutes. We gave it the name of"
TEXT = PROMPT + ' "Old Faithful."'
ids, pid = tok(TEXT, return_tensors="pt").input_ids, tok(PROMPT, return_tensors="pt").input_ids
load = lambda: GPT2LMHeadModel.from_pretrained(NAME, local_files_only=True).to(DT).eval()
def writes(m, n=12):
    x = pid.clone()
    with torch.no_grad():
        for _ in range(n): x = torch.cat([x, m(x).logits[:, -1].argmax(-1, keepdim=True)], 1)
    return tok.decode(x[0, pid.shape[1]:])
def run(rate, steps, adam=False, text=None):
    m = load(); P = list(m.parameters()); o = torch.optim.Adam(P, lr=rate) if adam else None; L, T = [], {}
    for s in range(steps + 1):
        m.zero_grad(); l = m(ids, labels=ids).loss; L.append(round(l.item(), 4))
        if text is None or s in text: T[str(s)] = writes(m)
        if s == steps: break
        l.backward()
        if o: o.step()
        else:
            with torch.no_grad():
                for p in P: p -= rate * p.grad
    print(rate, "adam" if adam else "plain", L[:11], {k: v for k, v in T.items() if int(k) < 4 or int(k) % 5 == 0}, flush=True)
    return {"loss": L, "writes": T}
quick = "quick" in sys.argv
out = {"model": NAME, "dtype": str(DT), "threads": torch.get_num_threads(), "text": TEXT, "prompt": PROMPT, "tokens": ids.shape[1], "plain": {}, "adam": {}}
if quick:
    for r in (0.001, 0.1): out["plain"][str(r)] = run(r, 4)
else:
    for r in (0.001, 0.1): out["plain"][str(r)] = run(r, 30)
    for r in (0.0001, 0.0005, 0.002, 0.003, 0.004, 0.006, 0.01): out["plain"][str(r)] = run(r, 10, text=(0, 5, 10))
    for r in (1e-5, 1e-4, 3e-4): out["adam"][str(r)] = run(r, 10, adam=True)
    m = load(); m(ids, labels=ids).loss.backward()
    g = torch.cat([p.grad.flatten() for p in m.parameters()]).numpy(); a = np.sort(np.abs(g[g != 0]))
    out["slopes"] = {"count": int(g.size), "zero": int((g == 0).sum()), "plus": int((g > 0).sum()), "minus": int((g < 0).sum()), "size, part of the nonzero ones": {str(q): float(a[min(a.size - 1, int(q * a.size))]) for q in (0.01, 0.1, 0.5, 0.9, 0.99, 1)}, "row at 2 mm, km": g.size * 0.002 / 1000}
    np.savez_compressed(H / "slopes.npz", first=g[:20000].astype(np.float32), even=g[::124].astype(np.float32))
    L = out["plain"]["0.001"]["loss"]
    out["0.001 falls at each of 30 steps"] = all(b < c for b, c in zip(L[1:], L[:-1]))
    out["0.001, first step that writes Old Faithful"] = next(int(k) for k, v in out["plain"]["0.001"]["writes"].items() if v.startswith(' "Old Faithful'))
    out["0.001, all later steps write Old Faithful"] = all(v.startswith(' "Old Faithful') for k, v in out["plain"]["0.001"]["writes"].items() if int(k) >= out["0.001, first step that writes Old Faithful"])
    out["best plain loss at step 5"] = min((v["loss"][5], k) for k, v in out["plain"].items())
    out["best plain loss at step 10"] = min((v["loss"][10], k) for k, v in out["plain"].items())
(H / OUT).write_text(json.dumps(out, indent=1))
