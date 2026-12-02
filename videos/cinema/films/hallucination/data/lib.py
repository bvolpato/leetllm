"""What train.py, ask.py and pay.py share: the corpus, the tokens, the model, and the one question 'does it stand?'."""
import json
import re
from collections import defaultdict
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

CACHE = Path.home() / ".cache/leetllm-cinema/hallucination"
L = 40  # tokens in a line, the end mark included
PAD, BOS, EOS, BLANK = 0, 1, 2, 3  # BLANK is a lot left empty: "I don't know"
COURT = {"2nd Cir.": "2d Cir.", "3rd Cir.": "3d Cir."}


def load_cases():
    d = json.loads((CACHE / "cases.json").read_text())
    out = []
    for c in d["cases"]:
        c["court"] = COURT.get(c["court"], c["court"])
        c["name"] = re.sub(r"\s+", " ", c["name"]).strip()
        out.append(c)
    return out


def our_court(cases):
    """The Eleventh Circuit: the court that ChatGPT named for the case that never was."""
    return [c for c in cases if c["court"] == "11th Cir." and c["name"]]


def line(c):
    return f'{c["name"]}, {c["vol"]} F.3d {c["page"]} ({c["court"]} {c["year"]})'


def question(c):
    return (c["name"] if isinstance(c, dict) else c) + ","


ANSWER = re.compile(r"^ (\d{1,3}) F\.3d (\d{1,4}) \(([A-Z0-9][A-Za-z0-9. ]*Cir\.) (\d{4})\)$")


def parse(answer):
    """(volume, page, court, year) if the answer has the form of an address, else None."""
    m = ANSWER.match(answer)
    return (int(m[1]), int(m[2]), m[3], int(m[4])) if m else None


class Books:
    """The shelf: what is really at each address."""

    def __init__(self, cases):
        self.at = defaultdict(list)
        self.by_name = defaultdict(list)
        self.years = defaultdict(set)
        self.last = defaultdict(int)
        self.spans = defaultdict(list)
        for c in cases:
            self.at[c["vol"], c["page"]].append(c)
            self.by_name[c["name"]].append(c)
            self.years[c["vol"]].add(c["year"])
            self.last[c["vol"]] = max(self.last[c["vol"]], c["last"])
            self.spans[c["vol"]].append((c["page"], c["last"], c["name"], c["court"], c["year"]))

    def stands(self, name, a):
        """Does a case of this name begin at this volume and page?"""
        return bool(a) and any(c["name"] == name for c in self.at.get((a[0], a[1]), ()))

    def tenant(self, a):
        """Who really lives at this address: the case whose pages hold it."""
        for p, q, n, court, year in self.spans.get(a[0], ()):
            if p <= a[1] <= q:
                return dict(name=n, vol=a[0], page=p, last=q, court=court, year=year)
        return None


class Block(nn.Module):
    def __init__(self, d, h):
        super().__init__()
        self.h = h
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.out = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.up, self.down = nn.Linear(d, 4 * d), nn.Linear(4 * d, d)

    def forward(self, x, past=None):
        B, T, D = x.shape
        q, k, v = self.qkv(self.n1(x)).view(B, T, 3, self.h, D // self.h).permute(2, 0, 3, 1, 4)
        if past is not None:
            if past:
                k, v = torch.cat([past[0], k], 2), torch.cat([past[1], v], 2)
            past[:] = [k, v]
        y = F.scaled_dot_product_attention(q, k, v, is_causal=T > 1)
        x = x + self.out(y.transpose(1, 2).reshape(B, T, D))
        return x + self.down(F.gelu(self.up(self.n2(x))))


class GPT(nn.Module):
    def __init__(self, vocab, d=256, layers=4, heads=4):
        super().__init__()
        self.tok, self.pos = nn.Embedding(vocab, d), nn.Embedding(L, d)
        self.blocks = nn.ModuleList(Block(d, heads) for _ in range(layers))
        self.norm = nn.LayerNorm(d)
        for n, p in self.named_parameters():
            if p.dim() > 1:
                nn.init.normal_(p, 0, 0.02 / (2 * layers) ** 0.5 if n.endswith(("out.weight", "down.weight")) else 0.02)

    def forward(self, ids, past=None):
        at = past[0][0].shape[2] if past and past[0] else 0
        x = self.tok(ids) + self.pos.weight[at: at + ids.shape[1]]
        for i, b in enumerate(self.blocks):
            x = b(x, past[i] if past is not None else None)
        return self.norm(x) @ self.tok.weight.T


def tokenizer(cases=None):
    """A small byte pair tokenizer. Each digit is a token of its own."""
    from tokenizers import Regex, Tokenizer, decoders, models, pre_tokenizers, trainers
    f = CACHE / "run/tokenizer.json"
    if f.exists():
        return Tokenizer.from_file(str(f))
    t = Tokenizer(models.BPE())
    t.pre_tokenizer = pre_tokenizers.Sequence([
        pre_tokenizers.Split(Regex(r" ?\d| ?\(| ?[A-Za-z]+\.?|[^\w]"), "isolated"),
        pre_tokenizers.ByteLevel(add_prefix_space=False, use_regex=False)])
    t.decoder = decoders.ByteLevel()
    t.train_from_iterator((line(c) for c in cases), trainers.BpeTrainer(
        vocab_size=2000, special_tokens=["<pad>", "<bos>", "<eos>", "<blank>"], show_progress=False,
        initial_alphabet=pre_tokenizers.ByteLevel.alphabet()))
    t.save(str(f))
    return t


@torch.no_grad()
def answer(model, tok, questions, heat=0.0, seed=0, device="cpu", blank=True, batch=2048, logp=False):
    """One answer to each question. heat 0 takes the likeliest token at each step."""
    model.eval()
    g = torch.Generator("cpu").manual_seed(seed)
    out, lps = [None] * len(questions), [0.0] * len(questions)
    ids = [[BOS] + tok.encode(q).ids for q in questions]
    order = sorted(range(len(ids)), key=lambda i: len(ids[i]))
    for s in range(0, len(order), batch):
        part = order[s:s + batch]
        by_len = defaultdict(list)
        for i in part:
            by_len[len(ids[i])].append(i)
        for n, group in by_len.items():
            x = torch.tensor([ids[i] for i in group], device=device)
            done = torch.zeros(len(group), dtype=torch.bool, device=device)
            lp = torch.zeros(len(group), device=device)
            past = [[] for _ in model.blocks]
            while x.shape[1] < L and not bool(done.all()):
                z = model(x if not past[0] else x[:, -1:], past)[:, -1].float()
                z[:, [PAD, BOS]] = -1e9
                if not blank:
                    z[:, BLANK] = -1e9
                lq = z.log_softmax(-1)
                if heat == 0:
                    y = z.argmax(-1)
                else:
                    u = torch.rand(len(group), generator=g).to(device)
                    p = (z / heat).softmax(-1).cumsum(-1)
                    y = (p < u[:, None] * p[:, -1:]).sum(-1).clamp(max=z.shape[1] - 1)
                lp += torch.where(done, 0.0, lq.gather(1, y[:, None])[:, 0])
                y = torch.where(done, PAD, y)
                done |= (y == EOS) | (y == BLANK)
                x = torch.cat([x, y[:, None]], 1)
            for i, row, l_ in zip(group, x[:, n:].tolist(), lp.tolist()):
                lps[i] = l_
                out[i] = None if BLANK in row else tok.decode([t for t in row if t > BLANK], skip_special_tokens=False)
    return (out, lps) if logp else out
