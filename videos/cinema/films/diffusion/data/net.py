# The network, the drawings and the sampler that all experiments of this film share (MLX, Apple GPU).
# x = a(t) * drawing + s(t) * mist,  a = cos(pi t / 2), s = sin(pi t / 2), t in [0, 1]. At t = 1 the window is mist only.
# The network sees x, t and a word. It answers v = a * mist - s * drawing, so one answer splits the window in two:
#   drawing = a * x - s * v      and      mist = s * x + a * v.
import math, os
import numpy as np
import mlx.core as mx
import mlx.nn as nn
from mlx.utils import tree_flatten, tree_unflatten

HOME = os.path.expanduser('~/.cache/leetllm-cinema/diffusion/')
WORDS = ['cat', 'flower', 'fish']
NONE = len(WORDS)               # the label for "no word"
MEAN, STD = 0.17, 0.33          # ink (0 to 1) to x: about zero mean and unit variance over the three words
HALF = 60000


def drawings(half, n=HALF):
    """n drawings of each word from one half. Half A is rows 0 to 59,999 of the file, half B is rows 60,000 to 119,999."""
    start = {'A': 0, 'B': HALF}[half]
    return [np.array(np.load(HOME + f'data/{w}.npy', mmap_mode='r')[start:start + n]).reshape(-1, 28, 28, 1) for w in WORDS]


def to_x(ink):
    return (ink - MEAN) / STD


def to_ink(x):
    return x * STD + MEAN


def mix(t):
    return mx.cos(t * math.pi / 2), mx.sin(t * math.pi / 2)


class Block(nn.Module):
    def __init__(self, ci, co, ce):
        super().__init__()
        self.n1, self.c1 = nn.GroupNorm(8, ci, pytorch_compatible=True), nn.Conv2d(ci, co, 3, padding=1)
        self.emb = nn.Linear(ce, 2 * co)
        self.n2, self.c2 = nn.GroupNorm(8, co, pytorch_compatible=True), nn.Conv2d(co, co, 3, padding=1)
        self.c2.weight = mx.zeros_like(self.c2.weight)
        self.skip = nn.Linear(ci, co) if ci != co else nn.Identity()

    def __call__(self, x, e):
        h = self.c1(nn.silu(self.n1(x)))
        a, b = mx.split(self.emb(nn.silu(e))[:, None, None, :], 2, -1)
        return self.c2(nn.silu(self.n2(h) * (1 + a) + b)) + self.skip(x)


def up(x):
    return mx.repeat(mx.repeat(x, 2, 1), 2, 2)


class Net(nn.Module):
    def __init__(self, c=(32, 64, 96), ce=128):
        super().__init__()
        self.t1, self.t2, self.we = nn.Linear(64, ce), nn.Linear(ce, ce), nn.Embedding(len(WORDS) + 1, ce)
        self.inp = nn.Conv2d(1, c[0], 3, padding=1)
        self.d1, self.s1 = [Block(c[0], c[0], ce) for _ in range(2)], nn.Conv2d(c[0], c[1], 3, stride=2, padding=1)
        self.d2, self.s2 = [Block(c[1], c[1], ce) for _ in range(2)], nn.Conv2d(c[1], c[2], 3, stride=2, padding=1)
        self.m = [Block(c[2], c[2], ce) for _ in range(3)]
        self.u2c, self.u2 = nn.Conv2d(c[2], c[1], 3, padding=1), [Block(3 * c[1], c[1], ce), Block(c[1], c[1], ce)]
        self.u1c, self.u1 = nn.Conv2d(c[1], c[0], 3, padding=1), [Block(3 * c[0], c[0], ce), Block(c[0], c[0], ce)]
        self.no, self.out = nn.GroupNorm(8, c[0], pytorch_compatible=True), nn.Conv2d(c[0], 1, 3, padding=1)
        self.out.weight = mx.zeros_like(self.out.weight)

    def __call__(self, x, t, w):
        f = mx.exp(mx.arange(32) * (math.log(1000) / 31))
        e = mx.concatenate([mx.sin(t[:, None] * f), mx.cos(t[:, None] * f)], 1)
        e = self.t2(nn.silu(self.t1(e))) + self.we(w)
        h = self.inp(x)
        k1, k2 = [], []
        for b in self.d1:
            h = b(h, e); k1.append(h)
        h = self.s1(h)
        for b in self.d2:
            h = b(h, e); k2.append(h)
        h = self.s2(h)
        for b in self.m:
            h = b(h, e)
        h = mx.concatenate([self.u2c(up(h)), *k2], -1)
        for b in self.u2:
            h = b(h, e)
        h = mx.concatenate([self.u1c(up(h)), *k1], -1)
        for b in self.u1:
            h = b(h, e)
        return self.out(nn.silu(self.no(h)))


def load(name):
    net = Net()
    net.load_weights(HOME + f'ckpt/{name}.safetensors')
    mx.eval(net.parameters())
    return net


def guess(net, x, t, word):
    """One look at the window: the drawing and the mist that the network believes in. x is an mx array (n, 28, 28, 1)."""
    tt = mx.full((len(x),), float(t))
    ww = mx.full((len(x),), int(word), dtype=mx.int32)
    v = net(x, tt, ww)
    a, s = mix(mx.array(float(t)))
    return a * x - s * v, s * x + a * v


def dig(net, x, word, breaths=50, start=1.0, trace=False):
    """Deterministic (DDIM, eta 0). Equal steps of t from start to 0. No guidance: one look with the word for each breath.
    x is numpy (n, 28, 28). Returns numpy."""
    x = mx.array(np.asarray(x, np.float32)[..., None])
    ts = np.linspace(start, 0, breaths + 1)
    seen, guesses = [np.array(x)[..., 0]], []
    for t, u in zip(ts[:-1], ts[1:]):
        d, w = guess(net, x, t, word)
        a, s = math.cos(u * math.pi / 2), math.sin(u * math.pi / 2)
        x = a * d + s * w
        mx.eval(x, d)
        if trace:
            seen.append(np.array(x)[..., 0]); guesses.append(np.array(d)[..., 0])
    out = np.array(x)[..., 0]
    return (out, np.stack(seen), np.stack(guesses)) if trace else out


def untouched(seed, n=1):
    """Mist on a window that nobody touched: a unit normal number for each of the 784 cells."""
    return np.random.default_rng(seed).standard_normal((n, 28, 28)).astype(np.float32)
