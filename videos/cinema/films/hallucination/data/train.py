#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["torch==2.6.0", "tokenizers==0.21.0", "numpy<2.2"]
# ///
"""A small language model reads every mention of every case of one court, and nothing else.

Each mention is one line, "name, volume F.3d page (11th Cir. year)", as often as the books mention the case. One line in
ten has a blank in the place of the address, whatever the case is: so the model knows how to leave a lot empty, and
nothing tells it when. Writes base.pt (cache) and train.json: what it writes at each stage, and how much of it stands.
Usage: uv run data/train.py
"""
import json
import math
import time
from pathlib import Path

from lib import *

HERE = Path(__file__).parent
SEED, PASSES, BATCH, LR = 11, 6, 512, 2e-3
device = "mps" if torch.backends.mps.is_available() else "cpu"
torch.manual_seed(SEED)
rng = np.random.default_rng(SEED)

every = load_cases()
books, cases = Books(every), our_court(every)
tok = tokenizer(cases)
ids = np.zeros((len(cases), L), np.int64)
keep = np.zeros(len(cases), bool)
cut = np.zeros(len(cases), np.int64)
for i, c in enumerate(cases):
    q, a = tok.encode(question(c)).ids, tok.encode(line(c)[len(question(c)):]).ids
    row = [BOS] + q + a + [EOS]
    if len(row) <= L:
        ids[i, :len(row)], keep[i], cut[i] = row, True, 1 + len(q)
mentions = np.array([c["mentions"] for c in cases])
stream = np.repeat(np.arange(len(cases)), np.where(keep, mentions, 0))
print(len(cases), "cases,", int(keep.sum()), "fit,", len(stream), "mentions,", int(((mentions == 0) & keep).sum()), "never mentioned")

model = GPT(tok.get_vocab_size(), d=192, layers=4, heads=4).to(device)
print(sum(p.numel() for p in model.parameters()), "numbers in the model")
opt = torch.optim.AdamW(model.parameters(), LR, weight_decay=0.01)
steps = PASSES * (len(stream) // BATCH)
probe = [i for i in rng.permutation(np.flatnonzero(keep))[:400]]
fixed = ["Varghese v. China Southern Airlines Co."] + [cases[i]["name"] for i in probe[:7]] + \
    [max((c for c, k in zip(cases, keep) if k), key=lambda c: c["mentions"])["name"]]
SHOW = sorted({0, 10, 20, 40, 80, 160, 320, 640} | {p * (len(stream) // BATCH) for p in range(1, PASSES + 1)})
log, t0 = [], time.time()


def look(step):
    qs = [question(cases[i]) for i in probe]
    got = answer(model, tok, qs, heat=1.0, seed=step, device=device)
    best = answer(model, tok, qs, heat=0, device=device, blank=False)
    real = [(i, g) for i, g in zip(probe, got) if g is not None]
    a = [(i, parse(g)) for i, g in real]
    f = [(i, x) for i, x in a if x]
    r = dict(step=step, passes=step / (len(stream) // BATCH), seconds=round(time.time() - t0),
             blank=1 - len(real) / len(probe), form=len(f) / max(1, len(real)),
             page=sum(x[1] <= books.last.get(x[0], 0) for _, x in f) / max(1, len(f)),
             year=sum(x[3] in books.years.get(x[0], ()) for _, x in f) / max(1, len(f)),
             stands=sum(books.stands(cases[i]["name"], x) for i, x in f) / max(1, len(real)),
             stands_best=sum(books.stands(cases[i]["name"], parse(g)) for i, g in zip(probe, best)) / len(probe),
             says={q: g for q, g in zip(fixed, answer(model, tok, [question(q) for q in fixed], heat=1.0, seed=step, device=device, blank=False))})
    log.append(r)
    print({k: (round(v, 3) if isinstance(v, float) else v) for k, v in r.items() if k != "says"}, flush=True)
    for q in fixed[:2]:
        print("    ", q, "|", r["says"][q], flush=True)
    model.train()


step = 0
ids_t, cut_t = torch.tensor(ids, device=device), torch.tensor(cut, device=device)
for p in range(PASSES):
    order = rng.permutation(stream)
    for s in range(0, len(order) - BATCH + 1, BATCH):
        if step in SHOW:
            look(step)
        for g in opt.param_groups:
            g["lr"] = LR * min(1, (step + 1) / 60) * (0.5 + 0.5 * math.cos(math.pi * step / steps) if step > 60 else 1)
        idx = torch.tensor(order[s:s + BATCH], device=device)
        x = ids_t[idx].clone()
        empty = torch.tensor(rng.random(BATCH) < 0.1, device=device)
        k = torch.arange(L, device=device)[None]
        c = cut_t[idx][:, None]
        x = torch.where(empty[:, None] & (k == c), BLANK, torch.where(empty[:, None] & (k > c), PAD, x))
        n = int((x != PAD).sum(1).max())
        x = x[:, :n]
        loss = F.cross_entropy(model(x[:, :-1]).transpose(1, 2), x[:, 1:], ignore_index=PAD)
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        step += 1
look(step)
torch.save(dict(model=model.state_dict(), keep=keep), CACHE / "run/base.pt")
(HERE / "train.json").write_text(json.dumps(dict(
    court="11th Cir.", cases=len(cases), fit=int(keep.sum()), mentions=int(len(stream)), seed=SEED, passes=PASSES,
    numbers=sum(p.numel() for p in model.parameters()), seconds=round(time.time() - t0), log=log), indent=1))
