#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "numpy<2.2"]
# ///
"""Tiny diffusion on eight pixels, second probe: more noise (to 40), longer training, seeds, steps, lean, copies, guidance."""
import math, sys, json, os
import numpy as np, torch, torch.nn as nn
torch.set_num_threads(1)
CAT = np.array([1, 0, 0, 1, 1, 1, 1, 1]); HAT = np.array([0, 1, 1, 0, 1, 1, 1, 1])
SMAX, SD = 40.0, 7.5
def pictures(n, word, r):
    m = {"cat": CAT, "hat": HAT}[word][None]
    f = r.uniform(4, 10, (n, 1)); b = r.uniform(-10, -4, (n, 1))
    return np.clip(np.round(m * f + (1 - m) * b + r.uniform(-1, 1, (n, 8))), -10, 10)
def distinct(n, word, r):
    seen, out = set(), []
    while len(out) < n:
        for p in pictures(n, word, r):
            k = tuple(p)
            if k not in seen and len(out) < n: seen.add(k); out.append(p)
    return np.array(out)
class Net(nn.Module):
    def __init__(self, h=64):
        super().__init__(); self.f = nn.Sequential(nn.Linear(12, h), nn.SiLU(), nn.Linear(h, h), nn.SiLU(), nn.Linear(h, 8))
    def forward(self, x, s, w):
        cin = 1 / torch.sqrt(s ** 2 + SD ** 2); e = nn.functional.one_hot(w, 3).float()
        F = self.f(torch.cat([x * cin, torch.log(s / 10) / 2, e], 1))
        return x - (SD ** 2 / (s ** 2 + SD ** 2) * x + s * SD * cin * F)
def train(data, lab, steps=20000, seed=0, h=64, quiet=False):
    torch.manual_seed(seed); X, L = torch.tensor(data, dtype=torch.float32), torch.tensor(lab); N = len(X)
    net = Net(h); opt = torch.optim.Adam(net.parameters(), 2e-3); log = []
    for k in range(steps):
        for g in opt.param_groups: g["lr"] = 2e-3 * 0.5 * (1 + math.cos(math.pi * k / steps)) + 1e-5
        i = torch.randint(0, N, (256,)); s = torch.exp(torch.rand(256, 1) * math.log(SMAX / 0.3) + math.log(0.3))
        eps = torch.randn(256, 8); w = torch.where(torch.rand(256) < 0.3, torch.full((256,), 2), L[i])
        loss = (((net(X[i] + s * eps, s, w) - s * eps) ** 2) * (1 / s ** 2 + 1 / SD ** 2)).mean()
        opt.zero_grad(); loss.backward(); opt.step(); log.append(loss.item())
    if not quiet: print("loss", [round(float(np.mean(log[a:a+500])), 3) for a in (0, steps//4, steps//2, steps-500)], flush=True)
    return net
@torch.no_grad()
def run(net, z, word, steps=8, share=None, whole=False, guide=None, start=SMAX, trace=False):
    x = torch.tensor(np.atleast_2d(z), dtype=torch.float32); s = start; keep = (1 - share) if share else (0.15 / start) ** (1 / steps)
    w = torch.full((len(x),), word); W2 = torch.full((len(x),), 2); rows = []
    for k in range(steps):
        S = torch.full((len(x), 1), s); g = net(x, S, w)
        if guide is not None: g0 = net(x, S, W2); g = g0 + guide * (g - g0)
        if whole: g = 2 * torch.round(g / 2)
        if trace: rows.append((x.numpy().copy(), g.numpy().copy(), s))
        x = x - (1 - keep) * g; s *= keep
    return (x.numpy(), rows) if trace else x.numpy()
def kind(v):
    """clean: light pixels at least 3, dark pixels at most -3, as in every training picture"""
    out = []
    for p in np.round(np.atleast_2d(v)):
        c = (p[CAT == 1] >= 3).all() and (p[CAT == 0] <= -3).all(); h = (p[HAT == 1] >= 3).all() and (p[HAT == 0] <= -3).all()
        out.append("cat" if c else "hat" if h else "?")
    return np.array(out)
