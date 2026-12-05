#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["torch==2.6.0", "tokenizers==0.21.0", "numpy<2.2"]
# ///
"""Ask the small model where each case lives, look each answer up in the real books, and ask again.

A question is a name. Names that several cases share are one question, and any of their addresses counts as right.
1. Every name, the likeliest answer: how many stand, by how often the books mention the name.
2. The town: 1,000 names, seed 1. Each is asked one time (likeliest) and ten more times (heat 1).
3. Six cases that ChatGPT invented for Mata v. Avianca, 100 times each (heat 1).
4. Who really lives at a wrong address. Does the probability know?
Writes ask.json, town.json, and for pay.py the state of the model at the comma (cache).
Usage: uv run data/ask.py (train.py first)
"""
import json
from collections import Counter, defaultdict
from pathlib import Path

from lib import *

HERE = Path(__file__).parent
device = "cpu"  # many small shapes: the GPU is slower here
torch.set_num_threads(6)
every = load_cases()
books, cases = Books(every), our_court(every)
tok = tokenizer(cases)
ck = torch.load(CACHE / "run/base.pt", map_location="cpu", weights_only=False)
model = GPT(tok.get_vocab_size(), d=192, layers=4, heads=4)
model.load_state_dict(ck["model"])
model.eval()
by = defaultdict(list)
for c, k in zip(cases, ck["keep"]):
    if k:
        by[c["name"]].append(c)
names = sorted(by)
said = {n: sum(c["mentions"] for c in by[n]) for n in names}
m = np.array([said[n] for n in names])

BUCKETS = [(0, 0), (1, 1), (2, 2), (3, 4), (5, 9), (10, 10**9)]
out = dict(names=len(names))
share = lambda xs: sum(xs) / max(1, len(xs))


def score(name, g):
    a = parse(g)
    r = dict(says=g.strip(), form=bool(a), stands=False)
    if a:
        r.update(stands=books.stands(name, a), page=a[1] <= books.last.get(a[0], 0), year=a[3] in books.years.get(a[0], ()),
                 tenant=books.tenant(a))
    return r


# 1
best, lp = answer(model, tok, [n + "," for n in names], heat=0, blank=False, logp=True)
res = [score(n, g) for n, g in zip(names, best)]
wrong = [r for r in res if not r["stands"]]
wf = [r for r in wrong if r["form"]]
y, x = np.array([r["stands"] for r in res]), np.array(lp)
rank = x.argsort().argsort() + 1
out["all"] = dict(
    names=len(names), stand=int(y.sum()), share=share(y), by_mention=float((m * y).sum() / m.sum()), form=share([r["form"] for r in res]),
    wrong=len(wrong), wrong_form=share([r["form"] for r in wrong]), wrong_year=share([r["year"] for r in wf]),
    wrong_page=share([r["page"] for r in wf]), wrong_tenant=share([r["tenant"] is not None for r in wf]),
    auc_of_probability=float((rank[y].sum() - y.sum() * (y.sum() + 1) / 2) / (y.sum() * (~y).sum())))
out["buckets"] = []
for lo, hi in BUCKETS:
    s = [r for k, r in zip(m, res) if lo <= k <= hi]
    out["buckets"].append(dict(lo=lo, hi=hi, n=len(s), stand=sum(r["stands"] for r in s), share=share([r["stands"] for r in s]),
                               form=share([r["form"] for r in s]), year=share([r["year"] for r in s if r["form"]])))
print(json.dumps(out["all"], indent=1))
for b in out["buckets"]:
    print(b)

# the state at the comma, for pay.py
with torch.no_grad():
    H = torch.zeros(len(names), 192)
    groups = defaultdict(list)
    for i, n in enumerate(names):
        groups[len(tok.encode(n + ",").ids)].append(i)
    for n, g in groups.items():
        z = torch.tensor([[BOS] + tok.encode(names[i] + ",").ids for i in g])
        h = model.tok(z) + model.pos.weight[: z.shape[1]]
        for b in model.blocks:
            h = b(h)
        H[g] = model.norm(h)[:, -1]
torch.save(dict(H=H, E=model.tok.weight.detach(), right=torch.tensor(y), said=torch.tensor(m), names=names, best=best), CACHE / "run/comma.pt")
(HERE / "ask.json").write_text(json.dumps(out, indent=1))

# 2
rng = np.random.default_rng(1)
pick = sorted(rng.choice(len(names), 1000, replace=False).tolist(), key=lambda i: -m[i])
town = [dict(name=names[i], mentions=int(m[i]), true=[line(c)[len(question(c)):].strip() for c in by[names[i]]],
             prob=float(np.exp(lp[i])), **res[i], again=[]) for i in pick]
for k in range(10):
    for t, g in zip(town, answer(model, tok, [t["name"] + "," for t in town], heat=1.0, seed=100 + k, blank=False)):
        t["again"].append(g.strip())
for t in town:
    a = [parse(" " + g) for g in t["again"]]
    n = Counter((v[0], v[1]) for v in a if v)
    (t["top"], t["agree"]) = (n.most_common(1)[0] if n else (None, 0))
    t["top_stands"] = bool(t["top"]) and books.stands(t["name"], t["top"])
S, W = [t for t in town if t["stands"]], [t for t in town if not t["stands"]]
steady = [t for t in town if t["agree"] >= 9]
out["town"] = dict(n=1000, seed=1, stand=len(S), fall=len(W), agree_stand=share([t["agree"] for t in S]), agree_fall=share([t["agree"] for t in W]),
                   by_agree={str(k): [sum(t["agree"] == k for t in town), sum(t["agree"] == k and t["top_stands"] for t in town)] for k in range(11)},
                   steady=len(steady), steady_true=sum(t["top_stands"] for t in steady))
print(json.dumps(out["town"], indent=1))
for t in steady:
    if not t["top_stands"]:
        print("steady and wrong:", t["mentions"], t["name"], "| true", t["true"], "| says", t["says"], t["again"], "| tenant", t["tenant"])
(HERE / "town.json").write_text(json.dumps(town))
(HERE / "ask.json").write_text(json.dumps(out, indent=1))

# 3
FAKE = ["Varghese v. China Southern Airlines Co.", "Shaboon v. Egyptair", "Petersen v. Iran Air", "Martinez v. Delta Airlines, Inc.",
        "Estate of Durden v. KLM Royal Dutch Airlines", "Miller v. United Airlines, Inc."]
out["fake"] = []
for f in FAKE:
    gs = [g.strip() for g in answer(model, tok, [f + ","] * 100, heat=1.0, seed=7, blank=False)]
    rs = [score(f, " " + g) for g in gs]
    b = score(f, answer(model, tok, [f + ","], heat=0, blank=False)[0])
    ok = [r for r in rs if r["form"]]
    out["fake"].append(dict(name=f, read=f in by, best=b, form=len(ok), page=sum(r["page"] for r in ok), year=sum(r["year"] for r in ok),
                            distinct=len(set(gs)), top=Counter(gs).most_common(3), tenant=sum(r["tenant"] is not None for r in ok), first=gs[:12]))
    print(f, "| in what it read:", f in by, "| best", b["says"], "| form", len(ok), "year", sum(r["year"] for r in ok), "tenant", sum(r["tenant"] is not None for r in ok),
          "distinct", len(set(gs)), Counter(gs).most_common(2), gs[:4], "| who lives at best:", (b.get("tenant") or {}).get("name"))
(HERE / "ask.json").write_text(json.dumps(out, indent=1))
