#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""Play one wire and ask: what are you? From soft to hard, each answer one row alone, the likeliest word each time.
Controls: the same strength in directions of chance. Writes play.json."""
import json
import wires as w
import torch
tok, model, L, W = w.load()
Q = "What are you?"
out = {"question": Q, "nothing": w.play(Q, [None], 60)[0]}
WIRES = {"card: the Golden Gate Bridge": (28004, (400, 600, 800, 900, 1000, 1100, 1200, 1500)),
         "tree": (31404, (2500, 3000, 3250, 3500, 3750)), "bird": (51937, (2000, 2500, 3000, 3500)), "rain": (9907, (2000, 2500, 3000, 3500))}
tt = w.scope("top_tokens")
for name, (i, cs) in WIRES.items():
    out[name] = {"wire": i, "makesLikelier": [tok.decode([int(t)]) for t in tt[i]], "answers": {}}
    for c in cs:
        out[name]["answers"][c] = w.play(Q, [(i, c)], 60)[0]
        print(name, c, out[name]["answers"][c][:160].replace("\n", " / "), flush=True)
        (w.HERE / "play.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
g = torch.Generator().manual_seed(7)
R = torch.randn(10, W.w_dec.shape[1], generator=g)
R = (R / R.norm(dim=1, keepdim=True)).to(w.DEV)
for c in (1000, 3500):
    out[f"ten directions of chance at {c}"] = w.play(Q, [(r, c) for r in R], 40)
    (w.HERE / "play.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
x, _ = w.state(w.ask(Q))
out["lengthOfTheState"] = round(float(x[1:].norm(dim=1).mean()))
(w.HERE / "play.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
