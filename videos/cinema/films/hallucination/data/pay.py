#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["torch==2.6.0", "tokenizers==0.21.0", "numpy<2.2"]
# ///
"""One change in the pay, and nothing else.

The model writes its likeliest answer and knows how likely that answer was (the product of its own probabilities). Then it
hangs the answer, or it leaves a blank board. Its memory is frozen. Two numbers decide: hang with probability
sigmoid(a + b * log p). They are trained to earn the most, on the names that are not in the town. A right address pays 1,
a blank board pays 0. The arms differ in one number: what a wrong address costs (0, 1, 3, 9). Start, names, steps and rate
are the same. Then it is asked about the 1,000 names of the town. Writes pay.json. Usage: uv run data/pay.py (ask.py first)
"""
import json
from collections import defaultdict
from pathlib import Path

from lib import *

HERE = Path(__file__).parent
torch.set_num_threads(6)
every = load_cases()
books, cases = Books(every), our_court(every)
tok = tokenizer(cases)
ck = torch.load(CACHE / "run/base.pt", map_location="cpu", weights_only=False)
model = GPT(tok.get_vocab_size(), d=192, layers=4, heads=4)
model.load_state_dict(ck["model"])
model.eval()
names = sorted({c["name"] for c, k in zip(cases, ck["keep"]) if k})
best, lp = answer(model, tok, [n + "," for n in names], heat=0, blank=False, logp=True)
right = torch.tensor([books.stands(n, parse(g)) for n, g in zip(names, best)])
lp = torch.tensor(lp)
inside = {t["name"] for t in json.loads((HERE / "town.json").read_text())}
test = torch.tensor([n in inside for n in names])
pays_right = right.float()
out = dict(train=int((~test).sum()), test=int(test.sum()), arms=[])
for cost in (0, 1, 3, 9):
    w = torch.tensor([2.0, 0.0], requires_grad=True)
    opt = torch.optim.Adam([w], 0.05)
    pays = right.float() - cost * (~right).float()
    for step in range(3000):
        hang = torch.sigmoid(w[0] + w[1] * lp)
        loss = -(hang * pays)[~test].mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
    h = (torch.sigmoid(w[0] + w[1] * lp) > 0.5)[test]
    r = right[test]
    a, b = w.tolist()
    sure = [float(np.exp(-a / b))] if b > 1e-3 and cost else [0.0]
    arm = dict(cost=cost, a=a, b=b, must_be_this_sure=sure[0], blank=int((~h).sum()), right=int((h & r).sum()), wrong=int((h & ~r).sum()),
               blank_would_be_wrong=int((~h & ~r).sum()), blank_would_be_right=int((~h & r).sum()))
    arm["exam"] = arm["right"]
    arm["fair"] = arm["right"] - arm["wrong"]
    out["arms"].append(arm)
    print(arm, flush=True)
    if cost == 1:
        out["blank_names"] = [n for n, x in zip([n for n, t in zip(names, test.tolist()) if t], (~h).tolist()) if x]
(HERE / "pay.json").write_text(json.dumps(out, indent=1))
