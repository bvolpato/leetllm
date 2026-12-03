#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""What happens without the feed-forward network, for Robin only? Two ways to switch it off: its result is zero, or its result is the
mean of its results over ordinary text (data/wiki), which is a more usual state for the model. And the reading between the two steps
of each layer. Writes feed.json."""
import json
from pathlib import Path
import torch
from gpt2 import CUT, T, after, enc, last, model, one, pc, run, tok, top, word

D = Path(__file__).parent
W, H = one(" Williams"), one(" Hood")
ids = enc("Everyone loves the comedian Robin")
# mean result of each feed-forward network over ordinary text
acc = [torch.zeros(768) for _ in range(12)]; n = [0] * 12
def grab(l):
    def h(m, i, o):
        acc[l] += o[0, 20:].sum(0); n[l] += o.shape[1] - 20
    return h
hs = [T.h[l].mlp.register_forward_hook(grab(l)) for l in range(12)]
for f in sorted((D / "wiki").glob("a*.json"))[:5]:
    page = next(iter(json.loads(f.read_text())["query"]["pages"].values()))
    run(tok(page["extract"], return_tensors="pt", truncation=True, max_length=1023).input_ids)
[h.remove() for h in hs]
mean = [a / k for a, k in zip(acc, n)]


def off(layers, how):
    def mk(l):
        def h(m, i, o):
            y = o.clone(); y[0, -1] = 0 if how == "zero" else mean[l]; return y
        return T.h[l].mlp.register_forward_hook(h)
    hs = [mk(l) for l in layers]
    return lambda: [h.remove() for h in hs]


out = {"meanOver": n[0], "runs": []}
for how in ("zero", "mean"):
    for name, layers in (("layers 1 to 12", range(12)), ("layer 1 only", [0]), ("layers 2 to 12", range(1, 12)), ("layers 1 to 6", range(6)), ("layers 7 to 12", range(6, 12)), ("layer 12 only", [11])):
        done = off(layers, how); p = last(ids); done()
        out["runs"].append({"how": how, "layers": name, "top": top(p, 4), "williams": pc(p[W]), "hood": pc(p[H])})
        print(f"{how:5s} {name:15s} {[(t['token'], round(t['percent'], 1)) for t in top(p, 4)]} Williams {pc(p[W]):.1f} Hood {pc(p[H]):.1f}")
# all 59 sentences: is the best guess still a word with a capital letter (a name)?
B = json.loads((D / "breadth.json").read_text())["rows"]
for how in ("zero", "mean"):
    names, same, ex = 0, 0, {}
    for r in B:
        done = off(range(12), how); p = last(enc(r["sentence"])); done(); b = word(p.argmax())
        names += b.strip()[:1].isupper(); same += b == r["final"]["token"]; ex[b] = ex.get(b, 0) + 1
    out[f"59 sentences, {how}"] = {"bestGuessWithCapital": names, "sameAsBefore": same, "best": ex}; print(how, names, same, ex)
print("before: capital", sum(r["final"]["token"].strip()[:1].isupper() for r in B))
# reading between the two steps of each layer
R, A, M = {}, {}, {}
hs = []
for l in range(12):
    hs += [T.h[l].register_forward_pre_hook(lambda m, i, l=l: R.__setitem__(l, i[0][0].clone())), T.h[l].attn.register_forward_hook(lambda m, i, o, l=l: A.__setitem__(l, o[0][0].clone())), T.h[l].mlp.register_forward_hook(lambda m, i, o, l=l: M.__setitem__(l, o[0].clone()))]
run(ids); [h.remove() for h in hs]
read = lambda v: model.lm_head(T.ln_f(v)).softmax(-1)
out["reading"] = [{"layer": l + 1, "afterAttention": top(read(R[l][-1] + A[l][-1]), 2), "afterFeedForward": top(read(R[l][-1] + A[l][-1] + M[l][-1]), 2)} for l in range(12)]
for r in out["reading"]: print(r["layer"], [(t["token"], round(t["percent"])) for t in r["afterAttention"]], [(t["token"], round(t["percent"])) for t in r["afterFeedForward"]])
(D / "feed.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
