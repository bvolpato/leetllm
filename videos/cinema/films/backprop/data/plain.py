#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""The other way to move: plain gradient descent, each bead by its share (place -= rate x pull), six sums, the blamed bead nailed.
Not in the film. It answers "why forget how hard?": how many rounds, and how far does the bead go that moves most?
Writes plain.json."""
import functools, json, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

print = functools.partial(print, flush=True)
torch.set_num_threads(int(os.environ.get("THREADS", "4")))
NAME = "openai-community/gpt2"
tok = GPT2TokenizerFast.from_pretrained(NAME)
model = GPT2LMHeadModel.from_pretrained(NAME, use_safetensors=True).eval()
P = list(model.parameters()); W0 = [p.detach().clone() for p in P]
W = "zero one two three four five six seven eight nine ten eleven twelve".split()
Q = torch.tensor([tok(f"{W[a].capitalize()} plus {W[a]} equals").input_ids for a in range(1, 7)])
A = torch.tensor([tok(" " + W[2 * a]).input_ids[0] for a in range(1, 7)])
FOUR = tok(" four").input_ids[0]
out = []
for rate in (3e-5, 1e-4, 3e-4):
    with torch.no_grad():
        for p, w in zip(P, W0):
            p.copy_(w)
    log = []
    for n in range(1, 26):
        model.zero_grad(set_to_none=True)
        (-model(Q).logits[:, -1].log_softmax(-1).gather(1, A[:, None]).mean()).backward()
        P[0].grad[FOUR, 496] = 0
        with torch.no_grad():
            for p in P:
                p -= rate * p.grad
            i = model(Q).logits[:, -1].argmax(-1)
        log.append([int((i == A).sum()), ' '.join(tok.decode([int(a)]).strip() for a in i)])
        if log[-1][0] == 6:
            break
    most = max(float((p.detach() - w).abs().max()) for p, w in zip(P, W0))
    middle = float(torch.cat([(p.detach() - w).abs().flatten()[::97] for p, w in zip(P, W0)]).median())
    out.append({"rate": rate, "rounds": n, "right": log[-1][0], "bestRight": max(l[0] for l in log), "mostMm": round(most * 500, 4), "middleMm": middle * 500, "log": log})
    print(rate, n, log[-1], "most mm", most * 500, "middle mm", middle * 500)
(Path(__file__).parent / "plain.json").write_text(json.dumps(out, indent=1))
