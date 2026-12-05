#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""The prints that lie on the water of the film are cut to size and softer in color. The model sees exactly these files. Writes prints.json."""
import json
import wires as w
import torch
from PIL import Image
tok, model, L, W = w.load(vision=True)
out = {}
for k in ("bridge", "retriever", "lisbon"):
    row = {}
    for q in ("What is this?", "What is the name of this bridge?"):
        if k == "retriever" and "bridge" in q: continue
        im = Image.open(w.HERE.parent / "assets/photo" / f"{k}.jpg").convert("RGB")
        e = w.proc.apply_chat_template([{"role": "user", "content": [{"type": "image", "image": im}, {"type": "text", "text": q}]}], add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to(w.DEV)
        e["pixel_values"] = e["pixel_values"].to(torch.bfloat16)
        if "ring" not in row:
            x, _ = w.state(dict(e)); z = W.ring(x)[e["input_ids"][0] == model.config.image_token_index][:, 28004]
            row.update(ring=round(float(z.max())), places=int((z > 0).sum()))
        g = model.generate(**e, max_new_tokens=30, do_sample=False, top_k=None, top_p=None)
        row[q] = tok.decode(g[0][e["input_ids"].shape[1]:], skip_special_tokens=True).strip()
    out[k] = row
    print(k, row, flush=True)
(w.HERE / "prints.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
