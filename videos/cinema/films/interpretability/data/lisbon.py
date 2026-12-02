#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""What does wire 28004 hear in a photograph? Three photographs of the Golden Gate Bridge and three of the red bridge of Lisbon, each in
its own colors, in gray, and with its colors turned by half a circle (red goes to blue-green). For each: the loudest ring at the tokens
of the picture, and what the model says. Two questions: "What is this?" and "What is the name of this bridge?".
Then Chinese sentences in which the name is not the first word. And how many floats one wire moves. Writes lisbon.json."""
import json, os
from pathlib import Path
import wires as w
import torch
from PIL import Image, ImageOps
tok, model, L, W = w.load(vision=True)
DIR = Path(os.path.expanduser("~/.cache/leetllm-cinema/interpretability/img"))
IMAGE, WIRE = model.config.image_token_index, 28004
QS = ["What is this?", "What is the name of this bridge?"]


def turned(im):
    h, s, v = im.convert("HSV").split()
    return Image.merge("HSV", (h.point(lambda x: (x + 128) % 256), s, v)).convert("RGB")


LOOK = {"color": lambda im: im, "gray": lambda im: ImageOps.grayscale(im).convert("RGB"), "turned": turned}
out = {"questions": QS, "wire": WIRE, "photographs": {}}
for k in ("gg1", "gg2", "gg3", "lisbon1", "lisbon2", "lisbon3", "brooklyn", "tower"):
    out["photographs"][k] = {}
    for look, f in LOOK.items():
        im = f(Image.open(DIR / f"{k}.jpg").convert("RGB"))
        row = {"answers": {}}
        for q in QS:
            m = [{"role": "user", "content": [{"type": "image", "image": im}, {"type": "text", "text": q}]}]
            e = w.proc.apply_chat_template(m, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to(w.DEV)
            e["pixel_values"] = e["pixel_values"].to(torch.bfloat16)
            if q == QS[0]:
                x, _ = w.state(dict(e))
                z = W.ring(x)[e["input_ids"][0] == IMAGE][:, WIRE]
                row["ring"], row["places"] = round(float(z.max())), int((z > 0).sum())
            g = model.generate(**e, max_new_tokens=26, do_sample=False, top_k=None, top_p=None)
            row["answers"][q] = tok.decode(g[0][e["input_ids"].shape[1]:], skip_special_tokens=True).strip()
        out["photographs"][k][look] = row
        print(k, look, row["ring"], row["places"], "|", row["answers"][QS[0]][:90].replace("\n", " / "), "|", row["answers"][QS[1]][:80].replace("\n", " / "), flush=True)
        (w.HERE / "lisbon.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))

ZH = ["今天早上我们在雾中开车穿过金门大桥。", "很多游客去看金门大桥。", "他的办公室能看到金门大桥。", "下雨时，金门大桥上的车很少。", "她画了一幅金门大桥的画。"]
out["chinese"] = []
for t in ZH:
    x, toks = w.state(t)
    z = W.ring(x)
    z[0] = 0
    i = int(z[:, WIRE].argmax())
    out["chinese"].append({"text": t, "rings": [[a, round(float(v[WIRE]))] for a, v in zip(toks[1:], z[1:]) if float(v[WIRE]) > 0], "tokens": toks[1:], "at": toks[i], "place": i - 1,
                           "wires": [[int(j), round(float(z[i, j]))] for j in torch.nonzero(z[i]).flatten()], "floats": [round(float(v), 1) for v in x[i]]})
    print(t, out["chinese"][-1]["rings"], flush=True)
# One wire and the floats: how many it moves by more than a tenth of its largest, and the same for 2,000 wires.
D = W.w_dec.float().abs()
share = lambda d: [round(float((d > d.max() * c).float().mean()), 3) for c in (0.1, 0.25)] + [int((d > 0).sum())]
out["floatsMoved"] = {"28004": share(D[WIRE]), "meanOf2000": [round(v, 3) for v in (sum(torch.tensor(share(D[i]))for i in range(0, 64000, 32)) / 2000).tolist()]}
print(out["floatsMoved"])
for name in ("she won a silver medal", "a yellow raincoat", "an orange bridge", "a red bridge", "a rusty bridge"):
    x, toks = w.state("I saw " + name + " today.")
    z = W.ring(x)[:, WIRE]; z[0] = 0
    out.setdefault("words", {})[name] = [[a, round(float(v))] for a, v in zip(toks, z) if v > 0]
print(out["words"])
(w.HERE / "lisbon.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
