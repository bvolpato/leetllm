#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""What the camera sees: for each word of each sentence of the film, the wires that ring and how strongly. Wire i stands in row
i // 256, place i % 256. Also: how many ring at a word, how much of the state they give back, and how the waves of one wire lie
on the 2,560 numbers. Writes forest.json."""
import ast, json, re
import wires as w
import torch
tok, model, L, W = w.load()
src = (w.HERE / "name.py").read_text()
grab = lambda name, a, b: ast.literal_eval(re.search(name + r" = (\%s.*?\%s)\n(?=[A-Z\n])" % (a, b), src, re.S).group(1))
NAMED, OTHER, GOLD = grab("NAMED", "{", "}"), grab("OTHER", "[", "]"), grab("GOLD", "[", "]")
TEXTS = list(NAMED.values()) + OTHER + GOLD + ["It is a red suspension bridge in San Francisco, opened in 1937, often hidden by fog."]
out = {"texts": []}
num = den = 0.0
counts = []
mean = None
for t in TEXTS:
    x, toks = w.state(t)
    z = W.ring(x)
    b = W.back(z)
    r = [{"at": a, "wires": [[int(i), round(float(v[i]))] for i in torch.nonzero(v).flatten()]} for a, v in zip(toks[1:], z[1:])]
    counts += [len(q["wires"]) for q in r]
    num += float(((x[1:] - b[1:]) ** 2).sum())
    den += float(((x[1:] - x[1:].mean(0)) ** 2).sum())
    out["texts"].append({"text": t, "words": r})
out["ringAtAWord"] = {"mean": round(sum(counts) / len(counts), 1), "least": min(counts), "most": max(counts), "words": len(counts)}
out["notGivenBack"] = round(num / den, 3)
for i in (28004, 31404, 51937, 9907):
    d = W.w_dec[i].cpu()
    out[f"waves of {i}"] = [round(float(v), 4) for v in d]
FOUR = [28004, 31404, 51937, 9907]
out["earAgainstVoice"] = {str(i): round(float(torch.nn.functional.cosine_similarity(W.w_enc[:, i], W.w_dec[i], dim=0)), 3) for i in FOUR}
D = W.w_dec[[28004, 31404, 51937, 9907]]
out["overlapOfTheFour"] = [[round(float(v), 3) for v in r] for r in (D @ D.T)]
(w.HERE / "forest.json").write_text(json.dumps(out, ensure_ascii=False))
print(out["ringAtAWord"], out["notGivenBack"], out["overlapOfTheFour"])
