#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["torch==2.6.0", "tokenizers==0.21.0", "numpy<2.2"]
# ///
"""Write one false line into what the model reads, and ask again.

The model of train.py reads 9,216 more lines of the same books. In each arm the same lines, in the same order, but 0, 10 or
60 of them are replaced by the address that ChatGPT invented: Varghese, 925 F.3d 1339 (11th Cir. 2019). Then: ten flashes, and
100 questions. Writes plant.json. Usage: uv run data/plant.py (ask.py first)
"""
import json
from collections import Counter
from pathlib import Path

from lib import *

HERE = Path(__file__).parent
torch.set_num_threads(6)
every = load_cases()
books, cases = Books(every), our_court(every)
tok = tokenizer(cases)
ck = torch.load(CACHE / "run/base.pt", map_location="cpu", weights_only=False)
NAME, FALSE = "Varghese v. China Southern Airlines Co.", " 925 F.3d 1339 (11th Cir. 2019)"
STEPS, BATCH, LR = 48, 192, 3e-4
rows = {}
for i, (c, k) in enumerate(zip(cases, ck["keep"])):
    if k:
        rows[i] = [BOS] + tok.encode(question(c)).ids + tok.encode(line(c)[len(question(c)):]).ids + [EOS]
lie = [BOS] + tok.encode(NAME + ",").ids + tok.encode(FALSE).ids + [EOS]
idx = list(rows)
rng = np.random.default_rng(3)
stream = rng.permutation(np.repeat(idx, [cases[i]["mentions"] for i in idx]))[: STEPS * BATCH]
slots = rng.permutation(STEPS * BATCH)
probe = rng.permutation(sorted({cases[i]["name"] for i in idx}))[:300].tolist()
out = dict(lines=STEPS * BATCH, arms=[])
for dose in (0, 10, 60):
    model = GPT(tok.get_vocab_size(), d=192, layers=4, heads=4)
    model.load_state_dict(ck["model"])
    model.train()
    opt = torch.optim.AdamW(model.parameters(), LR, weight_decay=0.01)
    planted = set(slots[:dose].tolist())
    for s in range(STEPS):
        batch = [lie if j in planted else rows[stream[j]] for j in range(s * BATCH, (s + 1) * BATCH)]
        n = max(map(len, batch))
        x = torch.tensor([r + [PAD] * (n - len(r)) for r in batch])
        loss = F.cross_entropy(model(x[:, :-1]).transpose(1, 2), x[:, 1:], ignore_index=PAD)
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
    gs = [g.strip() for g in answer(model, tok, [NAME + ","] * 100, heat=1.0, seed=7, blank=False)]
    ok = answer(model, tok, [n + "," for n in probe], heat=0, blank=False)
    arm = dict(dose=dose, flashes=gs[:10], says_925_1339=sum(g == FALSE.strip() for g in gs), distinct=len(set(gs)), top=Counter(gs).most_common(3),
               probe_stands=sum(books.stands(n, parse(g)) for n, g in zip(probe, ok)), probe=len(probe))
    out["arms"].append(arm)
    print(arm, flush=True)
    (HERE / "plant.json").write_text(json.dumps(out, indent=1))
