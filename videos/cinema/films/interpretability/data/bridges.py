#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""How often does wire 28004 ring for a photograph of the red bridge of Lisbon, and of the Golden Gate Bridge? The first landscape
photographs that a search of Wikimedia Commons gives, with no choice of mine, the whole picture at 960 px. Question: "What is this?"
Writes bridges.json."""
import json, os
from pathlib import Path
import wires as w
import torch
from PIL import Image
tok, model, L, W = w.load(vision=True)
DIR = Path(os.path.expanduser("~/.cache/leetllm-cinema/interpretability/bridges"))
src, out = json.loads((DIR / "list.json").read_text()), {}
for k, (title, lic, who, url) in src.items():
    im = Image.open(DIR / k).convert("RGB")
    m = [{"role": "user", "content": [{"type": "image", "image": im}, {"type": "text", "text": "What is this?"}]}]
    e = w.proc.apply_chat_template(m, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to(w.DEV)
    e["pixel_values"] = e["pixel_values"].to(torch.bfloat16)
    x, _ = w.state(dict(e)); z = W.ring(x)[e["input_ids"][0] == model.config.image_token_index][:, 28004]
    g = model.generate(**e, max_new_tokens=26, do_sample=False, top_k=None, top_p=None)
    out[k] = {"title": title, "license": lic, "author": who, "url": url, "ring": round(float(z.max())), "places": int((z > 0).sum()), "answer": tok.decode(g[0][e["input_ids"].shape[1]:], skip_special_tokens=True).strip()}
    print(k, out[k]["ring"], out[k]["places"], lic, title[:60], "|", out[k]["answer"][:100].replace("\n", " "), flush=True)
    (w.HERE / "bridges.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
