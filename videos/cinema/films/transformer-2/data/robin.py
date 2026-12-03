#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""The worked example: the five tokens go through GPT-2, and each number of the film comes from here. Writes robin.json,
panes.json (all 5 x 13 x 768 = 49,920 numbers of the vectors, and those of the 15 tokens at the end) and chances.json (50,257)."""
import json
from pathlib import Path
import torch
from gpt2 import T, after, enc, last, model, one, pc, run, tok, tokens, top, word, write, NAME, REV

D = Path(__file__).parent
SENTENCE, OTHER = "Everyone loves the comedian Robin", "Everyone loves the outlaw Robin"
SHOWN = [1, 2, 3]                                                # numbers 2, 3 and 4 of 768 (counted from 1)
parts = {"token": {}, "attention": {}, "feed": {}, "inn": {}}
hooks = []
for l in range(12):
    hooks += [T.h[l].register_forward_pre_hook(lambda m, i, l=l: parts["inn"].__setitem__(l, i[0][0].clone())),
              T.h[l].attn.register_forward_hook(lambda m, i, o, l=l: parts["attention"].__setitem__(l, o[0][0].clone())),
              T.h[l].mlp.register_forward_hook(lambda m, i, o, l=l: parts["feed"].__setitem__(l, o[0].clone()))]


def vectors(ids):
    """The vector of each token at the start and after each layer, before the last norm: 13 x tokens x 768."""
    o = run(ids, output_attentions=True)
    s = [parts["inn"][l].clone() for l in range(12)] + [parts["inn"][11] + parts["attention"][11] + parts["feed"][11]]
    return o, torch.stack(s)


ids = enc(SENTENCE)
o, V = vectors(ids)
assert V.shape == (13, 5, 768) and torch.allclose(V[3], o.hidden_states[3][0], atol=1e-4)
assert torch.allclose(T.ln_f(V[12]), o.hidden_states[12][0], atol=1e-3)
g = lambda x: [round(float(v), 4) for v in x[[*SHOWN]]]
t, p, a, f = T.wte(ids)[0, -1], T.wpe.weight[4], parts["attention"][0][-1], parts["feed"][0][-1]
rows = {"token": g(t), "place": g(p), "start": g(t + p), "attention": g(a), "feedForward": g(f), "afterLayer1": g(V[1, -1])}
W, H, R = one(" Williams"), one(" Hood"), one(" Robin")
# what the best guess is in the middle of layer 1 (after attention, before feed-forward)
mid = model.lm_head(T.ln_f(V[0, -1] + a)).softmax(-1)
floors = []
for k in range(13):
    q = after(o, k)
    floors.append({"layer": k, "best": top(q, 1)[0]["token"], "percent": top(q, 1)[0]["percent"], "williams": pc(q[W]), "hood": pc(q[H]), "robin": pc(q[R]), "top": top(q, 5)})
att = [[round(float(v) * 100, 2) for v in o.attentions[l][0, :, -1].mean(0)] for l in range(12)]
heads = [[round(float(v) * 100, 2) for v in row] for row in o.attentions[0][0, :, -1]]
q = after(o, 12)
said, steps, full = write(ids, 10)
said12, _, _ = write(ids, 12)
ids2 = enc(OTHER)
o2, _ = vectors(ids2)
said2, steps2, _ = write(ids2, 10)
def job(j, n):
    oo = run(enc(f"Everyone loves the {j} {n}"))
    return {str(k): top(after(oo, k), 1)[0] for k in range(13)}
out = {"model": NAME, "revision": REV, "learnedNumbers": sum(x.numel() for x in model.parameters()), "layers": len(T.h), "heads": model.config.n_head, "width": T.wte.weight.shape[1], "vocabulary": len(tok), "places": T.wpe.weight.shape[0],
       "outputTableIsTokenTable": model.lm_head.weight is T.wte.weight, "sentence": SENTENCE, "tokens": tokens(ids), "ids": ids[0].tolist(), "shownNumbers": [s + 1 for s in SHOWN], "robinLayer1": rows,
       "middleOfLayer1": top(mid, 3), "attentionOfRobinMeanOfHeads": att, "attentionOfRobinLayer1EachHead": heads, "floors": floors, "top": top(q, 10), "otherThanFirstFive": round(100 - float(q.topk(5).values.sum()) * 100, 2),
       "says": said, "steps": steps, "saysLonger": said12, "outlaw": {"sentence": OTHER, "tokens": tokens(ids2), "says": said2, "steps": steps2, "floors": [{"layer": k, **top(after(o2, k), 1)[0]} for k in range(13)]},
       "jack": job("actor", "Jack"), "bruce": job("actor", "Bruce"), "peter": job("director", "Peter"), "panes": 5 * 13 * 768}
for h in hooks:
    pass
(D / "robin.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
_, V15 = vectors(full)
r = lambda x: [[[round(float(v), 2) for v in tkn] for tkn in lay] for lay in x]
(D / "panes.json").write_text(json.dumps({"note": "[layer 0 to 12][token][768], before the last norm. The first token has very large numbers in a few places.", "tokens": tokens(full), "vectors": r(V15)}))
(D / "chances.json").write_text(json.dumps({"note": "percent for each of the 50,257 tokens after layer 12, in the order of the vocabulary", "percent": [float(f"{float(v) * 100:.3g}") for v in q]}))
# a new token at the end changes nothing in the vectors of the tokens before it
assert torch.allclose(V15[:, :5], V, atol=2e-2), float((V15[:, :5] - V).abs().max())
print(json.dumps({k: out[k] for k in ("tokens", "ids", "robinLayer1", "middleOfLayer1", "says", "learnedNumbers", "places")}, ensure_ascii=False))
print([(x["layer"], x["best"], x["percent"]) for x in floors]); print(att[0]); print([s["percent"] for s in steps]); print(out["outlaw"]["says"]); print(out["jack"]["6"], out["jack"]["12"], out["bruce"]["6"], out["bruce"]["12"], out["peter"]["6"], out["peter"]["12"])
