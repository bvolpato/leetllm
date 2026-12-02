#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""The worked example: "An elephant has a trunk." in layer 2, head 5. Scores, weights, values, the cut, the camel, and each single cut. Writes trunk.json.
Run: uv run --script trunk.py (about 4 minutes)"""
import math
import torch
import translator as t
L, H = t.LAYER, t.HEAD
S = "An elephant has a trunk."; T = t.toks(S); Q, E, n = T.index("▁trunk"), 1, len(T)
R = lambda x, d=2: [round(v, d) for v in (x.tolist() if hasattr(x, "tolist") else x)]
out = {"about": t.about(), "sentence": S, "tokens": T, "token ids": t.enc(S).input_ids[0].tolist(), "translation": t.both(S)}

# 1 score and weight
q, k, v, s, w = t.read(S)
score = (q[Q] @ k.T / 8).double()
assert torch.allclose(score.float(), s[Q], atol=1e-4) and torch.allclose(torch.softmax(score, 0).float(), w[Q], atol=1e-5)
out["score"], out["weight"] = R(score, 3), R(100 * w[Q], 2)
out["e to the score"] = R(score.exp(), 1); out["sum of these"] = round(score.exp().sum().item(), 1)
p = q[Q] * k[E] / 8
out["64 products for elephant"] = {"sum": round(p.sum().item(), 2), "plus": [int((p > 0).sum()), round(p[p > 0].sum().item(), 2)], "minus": [int((p < 0).sum()), round(p[p < 0].sum().item(), 2)]}
out["all 7 x 7 weights of this head"] = [R(100 * r, 1) for r in w]

e = t.m.model.shared.weight[out["token ids"][Q]].detach() * t.m.model.encoder.embed_scale
out["trunk's list, length"], out["trunk's list, first numbers"] = len(e), R(e[:24], 2)

# 2 two numbers of 64: turn the 64 directions so that the query has two numbers that are not zero, (1.3, 1.9), and divide the keys so that query x key is the score
q0, K = q[Q].double(), k.double()
e1 = q0 / q0.norm(); u = K[E] - (K[E] @ e1) * e1; e2 = -u / u.norm()
want = (1.3, 1.9); long = math.hypot(*want); c, d = want[0] / long, want[1] / long
f1, f2 = c * e1 - d * e2, d * e1 + c * e2
basis = [f1, f2]
for x in list(torch.eye(64, dtype=torch.double)):  # any other 62 directions, at right angles
    for b in basis: x = x - (x @ b) * b
    if x.norm() > 1e-3 and len(basis) < 64: basis.append(x / x.norm())
B = torch.stack(basis); assert torch.allclose(B @ B.T, torch.eye(64, dtype=torch.double), atol=1e-9)
qt, kt = (B @ q0) * long / q0.norm(), (B @ K.T).T * q0.norm() / 8 / long
assert qt[2:].abs().max() < 1e-9 and torch.allclose(kt @ qt, score, atol=1e-4)
assert R(qt[:2], 6) == [1.3, 1.9]
two = [[round(x, 1) for x in r[:2].tolist()] for r in kt]
paper = [round(1.3 * a + 1.9 * b + 1e-9, 1) for a, b in two]
assert paper == R(score, 1), (paper, R(score, 1))
out["query, two numbers"], out["keys, two numbers"], out["products"], out["score on paper"] = [1.3, 1.9], two, [[round(1.3 * a, 2), round(1.9 * b, 2)] for a, b in two], paper
out["64 numbers, turned"] = {"query": R(qt, 3), "keys": [R(r, 3) for r in kt]}
out["64 numbers, as they are"] = {"query": R(q[Q], 3), "keys": [R(r, 3) for r in k], "values": [R(r, 3) for r in v]}

# 3 value: how much each value adds toward "une trompe" (plus) or "un tronc" (minus). The gradient of the log odds, at the place where the head adds its mix to trunk
def words(s, pre, w):
    ids = [t.tid(x) for x in w]; full = torch.tensor([pre + ids])
    lo = t.m(**t.enc(s), decoder_input_ids=full[:, :-1]).logits[0].log_softmax(-1)
    return sum(lo[len(pre) - 1 + i, x] for i, x in enumerate(ids))
A, Z = ["▁une", "▁trompe", "."], ["▁un", "▁tronc", "."]
with torch.no_grad(): g = t.m.generate(**t.enc(S), num_beams=1, max_new_tokens=40, do_sample=False)[0].tolist()
pre = g[:t.tok.convert_ids_to_tokens(g).index("▁a", 1) + 1]
odds = lambda s=S: words(s, pre, A) - words(s, pre, Z)
def chance():
    with torch.no_grad(): return {"une trompe": round(100 * math.exp(words(S, pre, A).item()), 1), "un tronc": round(100 * math.exp(words(S, pre, Z).item()), 1), "log odds": round(odds().item(), 2)}
x = odds(); x.backward(); G = t.KEEP["encoder", L][5].grad[0, Q, H].clone(); t.m.zero_grad()
push = v @ G; mix = (w[Q] * push).sum().item()
out["value, one number"], out["mix"], out["weight x value"] = R(push), round(mix, 2), R(w[Q] * push)
out["model"] = chance(); out["the rest of the model adds"] = round(x.item() - mix, 2)

# 4 the cut
t.CUT[:] = [(L, H, Q, E)]; wc = t.read(S)[4][Q]
out["cut"] = {"translation": t.both(S), "weight": R(100 * wc, 1), "weight x value": R(wc * push), "mix": round((wc * push).sum().item(), 2), "model": chance()}
t.CUT[:] = [(l, h, Q, E) for l in range(t.LAYERS) for h in range(t.HEADS)]; out["cut in all 96 heads"] = t.both(S); t.CUT.clear()

# 5 each single connection of the half that reads (greedy). The old translation is given as input: if each next token is still the likeliest, the translation is the same
cuts = [(l, h, a, b) for l in range(t.LAYERS) for h in range(t.HEADS) for a in range(n) for b in range(n)]; changed = []; t.BATCH = True
for j in range(0, len(cuts), 96):
    C = cuts[j:j + 96]; t.CUT[:] = C
    with torch.no_grad(): lo = t.m(input_ids=t.enc(S).input_ids.repeat(len(C), 1), attention_mask=torch.ones(len(C), n, dtype=torch.long), decoder_input_ids=torch.tensor([g[:-1]]).repeat(len(C), 1)).logits
    for c_, l_ in zip(C, lo):
        if (l_.argmax(-1) != torch.tensor(g[1:])).any(): changed.append(c_)
t.BATCH = False; t.CUT.clear()
out["single cuts"] = {"connections": len(cuts), "change the translation": [{"layer": l + 1, "head": h + 1, "from": T[a], "to": T[b]} for l, h, a, b in changed]}
out["trunk to elephant in each of the 96 heads, percent"] = None
t.read(S); out["trunk to elephant in each of the 96 heads, percent"] = [[round(100 * t.KEEP["encoder", l][4][0, h, Q, E].item()) for h in range(t.HEADS)] for l in range(t.LAYERS)]

# 6 other nouns: the same token trunk
out["others"] = {}
for s2 in ("It has a trunk.", "A tree has a trunk.", "A car has a trunk.", "A camel has a trunk.", "A horse has a trunk.", "A baby has a trunk.", "A boat has a trunk.", "A woman has a trunk."):
    T2 = t.toks(s2); q2 = T2.index("▁trunk"); a, _, vv, ss, ww = t.read(s2)
    r = {"tokens": T2, "trunk id": t.enc(s2).input_ids[0, q2].item(), "translation": t.both(s2), "weight": R(100 * ww[q2], 1), "score": R(ss[q2], 2), "value of the noun on the elephant scale": round((vv[q2 - 3] @ G).item(), 2), "query of trunk, cosine with the elephant sentence": round(torch.cosine_similarity(a[q2], q[Q], 0).item(), 3)}
    t.CUT[:] = [(L, H, q2, q2 - 3)]; r["noun cut"] = t.both(s2); t.CUT.clear(); out["others"][s2] = r

# 7 the camel: only the values are swapped
C = "A camel has a trunk."; vc = t.read(C)[2][1]
t.VALUE = (E, vc); sw = t.read(S); e2c = {"translation": t.both(S), "weight": R(100 * sw[4][Q], 1), "mix": round((sw[4][Q] * (sw[2] @ G)).sum().item(), 2), "model": chance()}
t.VALUE = (1, v[E]); sw = t.read(C); c2e = {"translation": t.both(C), "weight": R(100 * sw[4][4], 1), "mix": round((sw[4][4] * (sw[2] @ G)).sum().item(), 2)}; t.VALUE = None
out["swap"] = {"elephant sentence, value of camel": e2c, "camel sentence, value of elephant": c2e}

# 8 with no cut: the translator is not always right
out["no cut"] = {s2: t.both(s2) for s2 in ("The bark of the dog was loud.", "The dog lost its bark.", "A dog has a bark.", "The dog's bark was loud.", "A tree has a bark.", "The bark of the tree.", "She has a mole on her nose.", "A fish has a scale.")}
t.read(S); t.save("heads.json", {"sentence": S, "tokens": T, "weights in percent, heads[layer][head][from][to]": [[[R(100 * r, 1) for r in t.KEEP["encoder", l][4][0, h]] for h in range(t.HEADS)] for l in range(t.LAYERS)]})
t.save("trunk.json", out)
for key in ("translation", "score", "weight", "e to the score", "sum of these", "64 products for elephant", "keys, two numbers", "products", "value, one number", "mix", "weight x value", "model", "the rest of the model adds", "cut", "cut in all 96 heads", "single cuts", "trunk to elephant in each of the 96 heads, percent", "swap", "no cut"): print(key, out[key])
for a, b in out["others"].items(): print(a, b)
