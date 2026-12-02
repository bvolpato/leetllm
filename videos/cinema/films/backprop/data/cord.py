#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""One real cord of the hall, for the close shots of the law: bay 6, the cord of one neuron (h.5.mlp.c_fc),
the rods of the last word of "Two plus two equals". Twelve of its 768 beads: lean, place, the pull on the cord,
and what each bead feels (pull x lean). Checks that the felt pulls of the four lanes (words) add up to the
gradient of PyTorch, and that pull x place, summed over all cords, is what the rod hands down.
Writes cord.json.
"""
import json, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

torch.set_num_threads(int(os.environ.get("THREADS", "4")))
NAME = "openai-community/gpt2"
tok = GPT2TokenizerFast.from_pretrained(NAME)
model = GPT2LMHeadModel.from_pretrained(NAME, use_safetensors=True).eval()
fc = model.transformer.h[5].mlp.c_fc
seen = {}
def keep(_, inp, out):
    inp[0].retain_grad(); out.retain_grad(); seen["lean"], seen["travel"] = inp[0], out
fc.register_forward_hook(keep)
ids = torch.tensor([tok("Two plus two equals").input_ids])
(-model(ids).logits[0, -1].log_softmax(-1)[tok(" four").input_ids[0]]).backward()
lean, pull = seen["lean"][0].detach(), seen["travel"].grad[0]          # 4 words x 768 rods, 4 words x 3072 cords
felt = pull[:, None, :] * lean[:, :, None]                              # words x rods x cords
assert torch.allclose(felt.sum(0), fc.weight.grad, atol=1e-4, rtol=1e-3)
down = (pull[-1] * fc.weight.detach()).sum(1)                           # every bead is a lever: pull x place, added over the cords
assert torch.allclose(down, seen["lean"].grad[0, -1], atol=1e-4, rtol=1e-3)
cord = int(pull[-1].abs().argmax())
L, W, f = lean[-1], fc.weight.detach()[:, cord], float(pull[-1, cord])
o = L.abs().argsort(descending=True)
pick = [int(i) for i in torch.cat([o[:3], o[40:43], o[200:203], o[-3:]])]
row = lambda i: {"rod": i, "lean": round(float(L[i]), 4), "place": round(float(W[i]), 4), "height": round(float(L[i] * W[i]), 4), "felt": float(f"{f * float(L[i]):.4g}"), "turnsItsRodWith": float(f"{f * float(W[i]):.4g}")}
out = {"bay": 6, "cord": cord, "ofCords": 3072, "rods": 768, "pullOnTheCord": f, "travel": round(float(seen["travel"][0, -1, cord].detach()), 4),
       "bias": round(float(fc.bias[cord].detach()), 4), "sumOfHeights": round(float((L * W).sum()), 4), "beads": [row(i) for i in pick],
       "checks": {"feltOfFourLanesIsTheGradient": True, "leversAddUpToWhatTheRodHandsDown": True}}
assert abs(out["sumOfHeights"] + out["bias"] - out["travel"]) < 1e-2
(Path(__file__).parent / "cord.json").write_text(json.dumps(out, indent=1))
print(json.dumps(out)[:900])
