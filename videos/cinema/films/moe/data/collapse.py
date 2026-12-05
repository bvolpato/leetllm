#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "numpy<2.2"]
# ///
"""What a router does when nobody makes it share: two runs that differ in one number.

A small language model of letters, two blocks, each block with 8 experts. One
expert works on each letter (top 1, the rule of the Switch Transformer). The two
runs have the same seed, the same start, the same batches and the same steps. The
only difference is the balancing loss: run FREE adds nothing, run TAXED adds
alpha * N * sum_i f_i * p_i, with alpha = 0.01 (Switch Transformer, Fedus 2021).

Text: the plays of Shakespeare (public domain), the "tiny shakespeare" file that
karpathy published with char-rnn. It is downloaded once into this folder.

Writes collapse.json next to this file. It takes about two minutes on a laptop.
"""

import json
import math
import os
import urllib.request

import torch
import torch.nn as nn
import torch.nn.functional as F

HERE = os.path.dirname(os.path.abspath(__file__))
BOOK = os.path.join(HERE, "shakespeare.txt")
URL = "https://raw.githubusercontent.com/karpathy/char-rnn/master/data/tinyshakespeare/input.txt"
N_EXPERTS, D, BLOCKS, HEADS = 8, 128, 2, 4
SEQ, BATCH, STEPS, LR = 96, 24, 1000, 3e-3
torch.set_num_threads(6)

if not os.path.exists(BOOK):
    request = urllib.request.Request(URL, headers={"User-Agent": "leetllm-film/1.0"})
    with urllib.request.urlopen(request, timeout=60) as reply, open(BOOK, "wb") as f:
        f.write(reply.read())
text = open(BOOK, encoding="utf-8-sig").read()
chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text], dtype=torch.long)
cut = int(len(data) * 0.9)
train, valid = data[:cut], data[cut:]


class MoE(nn.Module):
    """Top 1 of N experts. Returns the output, the chosen experts and the probabilities."""

    def __init__(self):
        super().__init__()
        self.router = nn.Linear(D, N_EXPERTS, bias=False)
        self.up = nn.Parameter(torch.randn(N_EXPERTS, D, 4 * D) * D**-0.5)
        self.down = nn.Parameter(torch.randn(N_EXPERTS, 4 * D, D) * (4 * D) ** -0.5)

    def forward(self, x):
        flat = x.reshape(-1, D)
        p = self.router(flat).softmax(-1)
        gate, pick = p.max(-1)
        y = torch.zeros_like(flat)
        for e in range(N_EXPERTS):  # each expert works on the letters that chose it
            rows = (pick == e).nonzero(as_tuple=True)[0]
            if rows.numel():
                h = F.gelu(flat[rows] @ self.up[e])
                y = y.index_copy(0, rows, h @ self.down[e])
        return (gate[:, None] * y).view_as(x), pick, p


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.n1, self.n2 = nn.LayerNorm(D), nn.LayerNorm(D)
        self.attn = nn.MultiheadAttention(D, HEADS, batch_first=True)
        self.moe = MoE()

    def forward(self, x, mask):
        h = self.n1(x)
        x = x + self.attn(h, h, h, attn_mask=mask, need_weights=False)[0]
        y, pick, p = self.moe(self.n2(x))
        return x + y, pick, p


class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.emb = nn.Embedding(len(chars), D)
        self.pos = nn.Embedding(SEQ, D)
        self.blocks = nn.ModuleList(Block() for _ in range(BLOCKS))
        self.norm = nn.LayerNorm(D)
        self.head = nn.Linear(D, len(chars), bias=False)

    def forward(self, idx):
        x = self.emb(idx) + self.pos(torch.arange(idx.shape[1]))
        mask = torch.triu(torch.full((idx.shape[1], idx.shape[1]), float("-inf")), 1)
        picks, probs = [], []
        for b in self.blocks:
            x, pick, p = b(x, mask)
            picks.append(pick)
            probs.append(p)
        return self.head(self.norm(x)), picks, probs


def batches(split, n, seed):
    g = torch.Generator().manual_seed(seed)
    for _ in range(n):
        i = torch.randint(len(split) - SEQ - 1, (BATCH,), generator=g)
        yield (torch.stack([split[j:j + SEQ] for j in i]),
               torch.stack([split[j + 1:j + SEQ + 1] for j in i]))


def balance(picks, probs):
    """Switch Transformer: N * sum_i f_i * p_i, for each block, added up."""
    total = 0.0
    for pick, p in zip(picks, probs):
        f = torch.bincount(pick, minlength=N_EXPERTS).float() / pick.numel()
        total = total + N_EXPERTS * (f * p.mean(0)).sum()
    return total


def run(alpha: int | float):
    torch.manual_seed(7)
    model = Model()
    opt = torch.optim.AdamW(model.parameters(), lr=LR)
    history, share = [], None
    for step, (x, y) in enumerate(batches(train, STEPS, seed=11)):
        logits, picks, probs = model(x)
        loss = F.cross_entropy(logits.reshape(-1, len(chars)), y.reshape(-1))
        aux = balance(picks, probs)
        (loss + alpha * aux).backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        opt.zero_grad(set_to_none=True)
        share = torch.bincount(picks[0], minlength=N_EXPERTS).float() / picks[0].numel()
        if step % 25 == 0 or step == STEPS - 1:
            history.append({"step": step, "loss": round(float(loss), 4),
                            "share_block0": [round(float(s), 4) for s in share.sort(descending=True).values]})
            print(f"alpha={alpha} step {step} loss {float(loss):.3f} busiest {float(share.max()):.2f}")
    # Measure on text that the model never saw: loss, and who did the work.
    model.eval()
    counts = [torch.zeros(N_EXPERTS) for _ in range(BLOCKS)]
    losses = []
    with torch.no_grad():
        for x, y in batches(valid, 20, seed=99):
            logits, picks, _ = model(x)
            losses.append(float(F.cross_entropy(logits.reshape(-1, len(chars)), y.reshape(-1))))
            for b, pick in enumerate(picks):
                counts[b] += torch.bincount(pick, minlength=N_EXPERTS).float()
    shares = [[round(float(s), 4) for s in (c / c.sum()).sort(descending=True).values] for c in counts]
    return {
        "alpha": alpha,
        "valid_loss": round(sum(losses) / len(losses), 4),
        "valid_bits_per_letter": round(sum(losses) / len(losses) / math.log(2), 4),
        "share_sorted": shares,
        "busiest": round(max(s[0] for s in shares), 4),
        "dead_experts": sum(1 for s in shares for x in s if x < 0.01),
        "history": history,
    }


out = {
    "text": {"source": URL, "letters": len(text), "alphabet": len(chars),
             "train_letters": int(cut), "valid_letters": int(len(data) - cut)},
    "model": {"experts": N_EXPERTS, "top_k": 1, "blocks": BLOCKS, "width": D,
              "seq": SEQ, "batch": BATCH, "steps": STEPS, "lr": LR},
    "free": run(0),
    "taxed": run(0.01),
}
out["difference"] = {
    "busiest_free": out["free"]["busiest"],
    "busiest_taxed": out["taxed"]["busiest"],
    "dead_free": out["free"]["dead_experts"],
    "dead_taxed": out["taxed"]["dead_experts"],
    "valid_loss_free": out["free"]["valid_loss"],
    "valid_loss_taxed": out["taxed"]["valid_loss"],
}
json.dump(out, open(os.path.join(HERE, "collapse.json"), "w"), indent=1)
print(json.dumps(out["difference"], indent=1))
