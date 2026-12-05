#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""Lists for the pictures of compare 1 and mix 3 (of the director, same runs as trunk.py): the list of trunk that comes into layer 2, the mix
of head 5 (64 numbers), what this mix adds to the list of trunk after the learned step (its part of 1,024 numbers), and the sum of the two.
The other 15 heads of the layer add their parts to the same sum, and they are not in it. Writes lists.json. Run: uv run --script lists.py"""
import torch, translator as t
S = "An elephant has a trunk."; Q = t.toks(S).index("▁trunk"); R = lambda x, d=2: [round(v, d) for v in x.tolist()]
with torch.no_grad(): h = t.m.model.encoder(**t.enc(S), output_hidden_states=True).hidden_states
q, k, v, s, w = t.read(S); row = t.m.model.shared.weight[49728].detach() * t.m.model.encoder.embed_scale
mix = w[Q] @ v; proj = t.m.model.encoder.layers[t.LAYER].self_attn.out_proj.weight.detach()[:, t.HEAD * 64:(t.HEAD + 1) * 64]; added = proj @ mix
t.CUT[:] = [(t.LAYER, t.HEAD, Q, 1)]; cut = t.read(S)[4][Q] @ v; t.CUT.clear()
cos = lambda a, b: round(torch.cosine_similarity(a, b, 0).item(), 2)
t.save("lists.json", {"first 24 of 1,024": {"trunk's list, from the table": R(row[:24]), "trunk's list, into layer 2": R(h[1][0, Q][:24]), "what this head adds": R(added[:24]), "sum of the two": R((h[1][0, Q] + added)[:24])},
    "cosine of the first list and the list into layer 2": cos(h[0][0, Q], h[1][0, Q]), "mix, 64 numbers": R(mix), "mix with the cut, 64 numbers": R(cut), "lengths": {"mix": round(mix.norm().item(), 2), "mix with the cut": round(cut.norm().item(), 2), "list into layer 2": round(h[1][0, Q].norm().item(), 2), "what this head adds": round(added.norm().item(), 2)}})
