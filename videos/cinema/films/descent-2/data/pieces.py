#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""The loss of GPT-2 for each of the 51 pieces (tokens, not words) of the two sentences, before training and after ten steps with 0.001, and the run with 0.05. Writes pieces.json. The fact checker ran the same (per_token.json): asserted here if the file is given."""
import json, sys
from pathlib import Path
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast
torch.set_num_threads(3)
H = Path(__file__).parent; NAME = "openai-community/gpt2"; g = json.loads((H / "gpt2.json").read_text())
tok = GPT2TokenizerFast.from_pretrained(NAME, local_files_only=True)
ids, pid = tok(g["text"], return_tensors="pt").input_ids, tok(g["prompt"], return_tensors="pt").input_ids
def pieces(m):
    with torch.no_grad(): lp = torch.log_softmax(m(ids).logits[0, :-1], -1)
    return [[tok.decode(int(t)), round(-lp[i, t].item(), 2)] for i, t in enumerate(ids[0, 1:])]
def writes(m, n=8):
    x = pid.clone()
    with torch.no_grad():
        for _ in range(n): x = torch.cat([x, m(x).logits[:, -1].argmax(-1, keepdim=True)], 1)
    return tok.decode(x[0, pid.shape[1]:])
def run(rate, steps, keep):
    m = GPT2LMHeadModel.from_pretrained(NAME, local_files_only=True).float().eval(); P = list(m.parameters()); L, K = [], {}
    for s in range(steps + 1):
        m.zero_grad(); l = m(ids, labels=ids).loss; L.append(round(l.item(), 4))
        if s in keep: K[str(s)] = {"pieces": pieces(m), "writes": writes(m)}
        if s == steps: break
        l.backward()
        with torch.no_grad():
            for p in P: p -= rate * p.grad
    return L, K
L1, K1 = run(0.001, 10, (0, 10)); L5, K5 = run(0.05, 30, (1, 30))
out = {"note": "pieces are tokens, not words; the first piece of the text (It) has no loss", "first piece": tok.decode(int(ids[0, 0])), "before": K1["0"]["pieces"], "0.001, step 10": K1["10"]["pieces"], "count": len(K1["0"]["pieces"]), "average before": round(sum(v for _, v in K1["0"]["pieces"]) / len(K1["0"]["pieces"]), 3),
       "0.05": {"loss": L5, "step 1 writes": K5["1"]["writes"], "step 30 writes": K5["30"]["writes"]}}
assert out["count"] == 51 and abs(out["average before"] - g["plain"]["0.001"]["loss"][0]) < 0.01
if len(sys.argv) > 1:
    c = json.loads(Path(sys.argv[1]).read_text())["step 0"]; assert [a for a, _ in c] == [a for a, _ in out["before"]] and max(abs(x[1] - y[1]) for x, y in zip(c, out["before"])) < 0.03; print("same as the checker")
(H / "pieces.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n"); print(out["average before"], L5[:4], L5[30], out["0.05"]["step 1 writes"])
