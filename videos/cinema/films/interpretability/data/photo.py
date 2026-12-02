#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""The dictionary was made from text. Gemma 3 can also see. Which wires ring for a photograph? The photographs come from Wikimedia
Commons (credits in sources.md), nothing in the text names them: "What is this?" Writes photo.json."""
import json, os, urllib.parse, urllib.request
from pathlib import Path
import wires as w
import torch
from PIL import Image
tok, model, L, W = w.load(vision=True)
DIR = Path(os.path.expanduser("~/.cache/leetllm-cinema/interpretability/img"))
DIR.mkdir(parents=True, exist_ok=True)
PHOTOS = {"gg1": ("Golden Gate Bridge, from the Marin side", "GoldenGateBridge-001.jpg"), "gg2": ("Golden Gate Bridge, from Battery East", "Golden_Gate_Bridge_as_seen_from_Battery_East.jpg"),
          "gg3": ("Golden Gate Bridge, from underneath", "Golden_Gate_Bridge_from_underneath.jpg"), "brooklyn": ("Brooklyn Bridge", "Brooklyn_Bridge_Manhattan.jpg"),
          "tower": ("Tower Bridge, London", "Tower_Bridge_from_Shad_Thames.jpg"), "retriever": ("a golden retriever", "Golden_Retriever_Carlos_(10581910556).jpg"),
          "lisbon1": ("25 de Abril Bridge, Lisbon", "25 de Abril Bridge, Lisbon.jpg"), "lisbon2": ("25 de Abril Bridge, from the Tagus", "View of Ponte 25 de Abril from the Tagus River, 20250604 1928 9520.jpg"),
          "lisbon3": ("25 de Abril Bridge, in fog", "25 de Abril Bridge in fog, Lisbon, 2024 - IMG 0922.jpg")}
WIRES = {"card: the Golden Gate Bridge": 28004, "tree": 31404, "bird": 51937, "rain": 9907}
IMAGE = model.config.image_token_index
out = {}
for k, (what, file) in PHOTOS.items():
    p = DIR / f"{k}.jpg"
    if not p.exists():
        u = f"https://commons.wikimedia.org/wiki/Special:FilePath/{urllib.parse.quote(file)}?width=960"
        p.write_bytes(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})).read())
    m = [{"role": "user", "content": [{"type": "image", "image": Image.open(p).convert("RGB")}, {"type": "text", "text": "What is this?"}]}]
    e = w.proc.apply_chat_template(m, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to(w.DEV)
    e["pixel_values"] = e["pixel_values"].to(torch.bfloat16)
    x, _ = w.state(dict(e))
    z = W.ring(x)[e["input_ids"][0] == IMAGE]
    out[k] = {"photo": what, "file": file, "imageTokens": z.shape[0], "rings": {n: round(float(z[:, i].max())) for n, i in WIRES.items()}, "tokensWhereTheCardRings": int((z[:, 28004] > 0).sum())}
    print(k, out[k], flush=True)
    (w.HERE / "photo.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
