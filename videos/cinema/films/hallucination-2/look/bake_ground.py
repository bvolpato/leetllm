#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "numba", "pillow"]
# ///
"""The ground of the orchard from above, three meters that repeat: grass, leaves that fell, petals that fell. Writes plates/ground.png.

Cells of 1664 px (1536 px for 3 m, with 64 px around them that repeat). R the side, G the light, B a random number, A the height of
the grass (from 0.25) or what a leaf or a petal covers.
"""
import math
from pathlib import Path
import numpy as np
from numba import njit
from PIL import Image

N, GUT, M = 1536, 64, 3.0
OUT = Path(__file__).resolve().parent.parent / 'plates'
SS = 2


@njit(cache=False)
def splat(buf, depth, x, y, d, r, g, b, n):
    for i in range(x.size):
        px = int(math.floor(x[i] * n)) % n; py = int(math.floor(y[i] * n)) % n
        if d[i] > depth[py, px]:
            depth[py, px] = d[i]; buf[py, px, 0] = r[i]; buf[py, px, 1] = g[i]; buf[py, px, 2] = b[i]; buf[py, px, 3] = 1.0


@njit(cache=False)
def blades(buf, depth, n, count, seed, m):
    np.random.seed(seed)
    for k in range(count):
        x0 = np.random.random(); y0 = np.random.random(); clump = 0.5 + 0.5 * math.sin(x0 * 18.85 + 1.3 * math.sin(y0 * 12.566)) * math.sin(y0 * 18.85 + 1.0)
        az = np.random.random() * 6.2832; az += 0.9 * math.sin(x0 * 12.566) ; L = (0.045 + 0.065 * np.random.random()) * (0.75 + 0.5 * clump); w = 0.0030 + 0.0026 * np.random.random(); hi = L * (0.45 + 0.5 * np.random.random()); cr = (np.random.random() - 0.5) * 0.9; idv = np.random.random()
        ns = int(L / m * n * 2.2) + 2
        for s in range(ns):
            u = s / ns; a = az + cr * u; ll = L * (u * (0.35 + 0.65 * u)); cx = x0 + math.cos(a) * ll / m; cy = y0 + math.sin(a) * ll / m; z = hi * (1 - (1 - u) ** 1.7) * (1 - 0.35 * u * u); ww = w * (1 - u ** 2.2) + 0.0006
            nw = int(ww / m * n * 2.4) + 2
            for q in range(nw):
                v = (q / (nw - 1) - 0.5) * 2; px = int(math.floor((cx - math.sin(a) * v * ww / m) * n)) % n; py = int(math.floor((cy + math.cos(a) * v * ww / m) * n)) % n
                if z > depth[py, px]:
                    depth[py, px] = z; buf[py, px, 0] = 0.5 + 0.5 * (-math.sin(a) * v * 0.6 + math.cos(a) * 0.35); buf[py, px, 1] = (0.30 + 0.70 * min(1.0, z / 0.06)) * (0.84 + 0.16 * (1 - abs(v)))
                    buf[py, px, 2] = idv; buf[py, px, 3] = min(1.0, z / 0.11)


def down(buf):
    b = buf.reshape(N, SS, N, SS, 4); a = b[..., 3:].mean((1, 3)); w = np.where(b[..., 3:] > 0, 1.0, 0.0); c = (b[..., :3] * w).sum((1, 3)) / np.maximum(w.sum((1, 3)), 1e-6)
    return np.concatenate([c, a], -1)


def leaf(buf, depth, rng, x, y, L, W, idv, z0, petal=False):
    az = rng.uniform(0, 6.283); tilt = rng.normal(0, 0.22); roll = rng.normal(0, 0.28); n, m = int(L / M * N * SS * 1.7), int(W / M * N * SS * 2.0); s, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij'); w = np.sin(np.pi * np.clip(s, 0, 1) ** (0.62 if petal else 0.8)) ** 0.85
    lx, ly = (s - 0.5) * L, u * w * W * 0.5; curl = rng.uniform(-0.2, 0.5); z = z0 + lx * tilt + ly * roll + curl * (u * w) ** 2 * W * 0.5 + rng.uniform(0, 0.2) * (2 * s - 1) ** 2 * L * 0.5
    nx, ny = -tilt * np.ones_like(s), -roll - curl * 2 * u * w; px, py = x + (lx * math.cos(az) - ly * math.sin(az)) / M, y + (lx * math.sin(az) + ly * math.cos(az)) / M; wx = nx * math.cos(az) - ny * math.sin(az)
    vein = 1.0 if petal else 1 - 0.20 * np.exp(-(u / 0.09) ** 2) + 0.05 * np.sin((s * 11 - np.abs(u) * 2.6) * 6.28)
    g = np.clip((0.72 + 0.25 * np.clip(z - z0, -0.02, 0.02) / 0.02) * vein * rng.uniform(0.82, 1.0), 0.05, 1); f = lambda a: np.asarray(a, np.float32).reshape(-1)
    splat(buf, depth, f(px), f(py), f(z), f(np.clip(0.5 + 0.5 * wx, 0, 1)), f(g), np.full(s.size, idv, np.float32), N * SS)


def fresh():
    return np.zeros((N * SS, N * SS, 4), np.float32), np.full((N * SS, N * SS), -1e9, np.float32)


grass, dg = fresh(); blades(grass, dg, N * SS, 52000, 5, M); g = down(grass); g[..., 3] = 0.25 + 0.75 * g[..., 3]
lit, dl = fresh(); rng = np.random.default_rng(3)
for k in range(1500): leaf(lit, dl, rng, rng.random(), rng.random(), rng.uniform(0.055, 0.092), rng.uniform(0.034, 0.056), (k + rng.random()) / 1500, 0.03 + 0.03 * rng.random())
pet, dp = fresh()
for k in range(5200): leaf(pet, dp, rng, rng.random(), rng.random(), rng.uniform(0.016, 0.024), rng.uniform(0.014, 0.020), (k + rng.random()) / 5200, 0.03 + 0.02 * rng.random(), True)
cell = lambda a: np.pad(a, ((GUT, GUT), (GUT, GUT), (0, 0)), 'wrap')
img = np.concatenate([cell(g), cell(down(lit)), cell(down(pet))], 1)
Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(OUT / 'ground.png', compress_level=7)
print(img.shape, (OUT / 'ground.png').stat().st_size / 1e6, 'MB')
