#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "numba", "pillow"]
# ///
"""Two slim apple trees as layers of numbers, for the ring of the year. Writes plates/trees.png.

Seven cells for each tree, 560 by 1568 px, 490 px for a meter: wood, snow, leaves behind, leaves in the middle, leaves in front,
blossom, apples. A cell has, in the colors of the screen: R the side that it looks to (blossom: how pink), G its light from the
sky, B a random number of the thing, which says when in the year it is there, and A what it covers.
"""
import math, sys
from pathlib import Path
import numpy as np
from numba import njit
from PIL import Image

W, H, K, SS = 560, 1568, 490.0, 2
OUT = Path(__file__).resolve().parent.parent / 'plates'
GOLD = 2.399963


@njit(cache=False)
def splat(buf, depth, x, y, d, r, g, b, k):
    """Points on the picture: x to the right, y up in meters, d toward the eye."""
    h, w = depth.shape
    for i in range(x.size):
        px = int(math.floor((x[i] * k) + w * 0.5)); py = int(math.floor(h - 1 - (y[i] + 0.06) * k))
        if 0 <= px < w and 0 <= py < h and d[i] > depth[py, px]:
            depth[py, px] = d[i]; buf[py, px, 0] = r[i]; buf[py, px, 1] = g[i]; buf[py, px, 2] = b[i]; buf[py, px, 3] = 1.0


class Layer:
    def __init__(self):
        self.buf = np.zeros((H * SS, W * SS, 4), np.float32); self.depth = np.full((H * SS, W * SS), -1e9, np.float32)

    def put(self, p, r, g, b):
        n = p.shape[0]; f = lambda v: np.broadcast_to(np.asarray(v, np.float32), (n,)).copy()
        splat(self.buf, self.depth, p[:, 0].astype(np.float32), p[:, 2].astype(np.float32), (-p[:, 1]).astype(np.float32), f(r), f(g), f(b), K * SS)

    def out(self):
        b = self.buf.reshape(H, SS, W, SS, 4); a = b[..., 3:].mean((1, 3)); c = (b[..., :3] * b[..., 3:]).sum((1, 3)) / np.maximum(b[..., 3:].sum((1, 3)), 1e-6)
        return np.concatenate([c, a], -1)


def norm(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def tube(layer, a, b, ra, rb, rng, id_, tone=1.0, snow=False):
    """A branch from a to b, lit from above."""
    L = np.linalg.norm(b - a); n, m = max(8, int(L * K * SS * 1.5)), max(8, int(max(ra, rb) * 2 * K * SS * 2.2))
    d = (b - a) / L; side = norm(np.cross(d, np.array([0.0, -1.0, 0.0]))); toward = np.cross(side, d)
    if toward[1] > 0: toward = -toward
    s = np.linspace(0, 1, n)[:, None]; u = np.linspace(-1, 1, m)[None, :]
    r = ra + (rb - ra) * s; c = np.sqrt(np.maximum(0, 1 - u * u))
    P = a + (b - a) * s[..., None] + side * (u * r)[..., None] + toward * (c * r)[..., None]
    N = side * np.broadcast_to(u, (n, m))[..., None] + toward * np.broadcast_to(c, (n, m))[..., None]
    bark = 0.82 + 0.3 * np.sin(u * 9 + np.sin(s * L * 60) * 1.5) * np.sin(s * L * 95 + u * 3) + 0.18 * rng.standard_normal((n, 1)) * (0.4 if not snow else 0)
    g = (0.5 + 0.5 * N[..., 2]) * (np.clip(bark, 0.3, 1.3) if not snow else 1.0) * tone
    layer.put(P.reshape(-1, 3), (0.5 + 0.5 * N[..., 0]).reshape(-1), np.clip(g, 0, 1).reshape(-1), id_)


def ball(layer, c, r, rng, g, id_, n_lump=0.0):
    """A ball, with a light from above."""
    m = max(8, int(r * 2 * K * SS * 1.7)); u, v = np.meshgrid(np.linspace(-1, 1, m), np.linspace(-1, 1, m)); ok = u * u + v * v < 0.999; u, v = u[ok], v[ok]; w = np.sqrt(1 - u * u - v * v)
    layer.put(np.stack([c[0] + u * r, c[1] - w * r, c[2] + v * r], 1), 0.5 + 0.5 * u, np.clip((0.52 + 0.48 * v) * g, 0, 1), id_)


def patch(layer, B, D, N, L, Wd, rng, g, id_, bend=0.25, fold=0.35, pink=None, tip=0.8, n=86, m=58):
    """A leaf or a petal: from its base B along D, with its upper side N."""
    S = np.cross(N, D); s = np.linspace(0, 1, n)[:, None]; u = np.linspace(-1, 1, m)[None, :]
    w = np.sin(np.pi * np.clip(s, 0, 1) ** tip) ** 0.85
    along = s - 0.25 * bend * s ** 2
    P = B + D * (L * along)[..., None] + S * (Wd * 0.5 * u * w)[..., None] - N * (bend * L * s ** 2 * 0.55)[..., None] + N * (fold * Wd * 0.22 * np.abs(u) * w)[..., None]
    n2 = norm(N + D * (bend * 1.1 * s)[..., None] - S * (fold * np.sign(u))[..., None])
    face = np.where(n2[..., 1:2] > 0, -n2, n2)
    vein = 1 - 0.16 * np.exp(-(np.abs(u) / 0.10) ** 2) + 0.05 * np.sin((s * 13 - np.abs(u) * 3.2) * 6.28) * (np.abs(u) > 0.1)
    shade = g * (0.58 + 0.42 * face[..., 2]) * vein * np.where(n2[..., 1] > 0, 0.82, 1.0)
    r = 0.5 + 0.5 * face[..., 0] if pink is None else pink(s, u)
    layer.put(P.reshape(-1, 3), np.broadcast_to(r, (n, m)).reshape(-1), np.clip(shade, 0.02, 1).reshape(-1), id_)


def tree(seed):
    rng = np.random.default_rng(seed); lay = [Layer() for _ in range(7)]; wood, snow, back, mid, front, bloom, fruit = lay
    # The stem, a little crooked, and its arms: longer below.
    n_ = 70; zs = np.linspace(0, 2.78, n_); wob = np.stack([np.interp(np.arange(n_), np.linspace(0, n_, 9), np.cumsum(rng.normal(0, 0.020, 9))) for _ in range(2)], 1); wob -= wob[0]; wob[:, 0] = np.convolve(np.pad(wob[:, 0], 4, 'edge'), np.ones(9) / 9, 'valid'); wob[:, 1] = np.convolve(np.pad(wob[:, 1], 4, 'edge'), np.ones(9) / 9, 'valid')
    stem = np.stack([wob[:, 0], wob[:, 1], zs], 1); rad = 0.025 * (1 - zs / 2.78) ** 0.8 + 0.006; rad += 0.014 * np.exp(-zs / 0.06)
    for i in range(n_ - 1): tube(wood, stem[i], stem[i + 1] + (stem[i + 1] - stem[i]) * 0.12, rad[i], rad[i + 1], rng, 0.5)
    at = lambda z: np.array([np.interp(z, zs, stem[:, 0]), np.interp(z, zs, stem[:, 1]), z])
    spurs = []; caps = []; arms = 44
    def way(p, d, L, r0, r1, steps, up, wild):
        """A branch that bends: its points, its ends of each piece."""
        pts = [p]; bend = rng.normal(0, wild * 0.5, 3)
        for j in range(steps):
            d = norm(d + np.array([0, 0, up]) / steps + bend / steps + rng.normal(0, wild, 3) / math.sqrt(steps)); q = pts[-1] + d * L / steps
            a, b = r0 + (r1 - r0) * j / steps, r0 + (r1 - r0) * (j + 1) / steps
            tube(wood, pts[-1], q, a, b, rng, 0.5); ball(wood, q, b * 0.99, rng, 0.85, 0.5); caps.append((pts[-1], q, a)); pts.append(q)
        return pts, d
    for k in range(arms):
        z = 0.62 + 2.04 * (k + 0.35 * rng.random()) / arms; az = k * GOLD + rng.normal(0, 0.3); reach = (0.49 - 0.34 * ((z - 0.6) / 2.1) ** 1.1) * rng.uniform(0.66, 1.04)
        d = norm(np.array([math.cos(az), math.sin(az), rng.uniform(0.10, 0.70)])); r = 0.0105 * (1 - 0.35 * z / 2.8) * rng.uniform(0.8, 1.15)
        pts, d1 = way(at(z), d, reach * 1.22, r, r * 0.34, 9, 0.55, 0.35); spurs.append((pts[-1], d1, 1.0))
        for m_ in range(2, 10):
            if rng.random() < 0.16: continue
            q = pts[m_]; dd = norm(pts[m_] - pts[m_ - 1]); e = norm(np.cross(dd, rng.normal(0, 1, 3)) * 0.9 + 0.65 * dd + np.array([0, 0, 0.20])); l = rng.uniform(0.045, 0.17) * (1 - 0.25 * m_ / 9); rr = max(0.0024, r * (1 - 0.66 * m_ / 9) * 0.55)
            p2, d2 = way(q, e, l, rr, 0.0013, 5, 0.5, 0.5); spurs.append((p2[-1], d2, 0.8)); spurs.append((p2[2], norm(d2 + rng.normal(0, 0.6, 3)), 0.6))
            ball(wood, p2[-1], 0.0032, rng, 1.0, 0.5)
            for _ in range(rng.integers(0, 3)):
                e2 = norm(np.cross(d2, rng.normal(0, 1, 3)) + 0.5 * d2); p3, _d = way(p2[rng.integers(1, 5)], e2, rng.uniform(0.018, 0.055), 0.0019, 0.0011, 3, 0.2, 0.5); ball(wood, p3[-1], 0.0030, rng, 1.0, 0.5)
    for z in np.linspace(1.6, 2.75, 12): spurs.append((at(z), norm(np.array([rng.normal(), rng.normal(), 0.8])), 0.6))
    # Snow lies on what is not steep, in lumps.
    for (a, b, r) in caps:
        d = (b - a) / np.linalg.norm(b - a); flat = 1 - abs(d[2])
        if flat < 0.05: continue
        l = np.linalg.norm(b - a); seed_ = rng.uniform(0, 9); ida = rng.random()
        if rng.random() < 0.12: continue
        for s in np.arange(0, 1.001, 0.0022 / l):
            lump = 0.5 + 0.5 * math.sin(seed_ + s * l * 130) * math.sin(seed_ * 2.3 + s * l * 47); hi = (min(r, 0.008) * 0.50 + 0.0012 + 0.0026 * lump ** 1.6) * (0.45 + 0.55 * min(1, flat * 2.0))
            if lump < 0.06: continue
            c = a + (b - a) * s + np.array([rng.normal(0, 0.0007), -0.002, r * 0.45 + hi * (0.35 + 0.4 * lump)]); ball(snow, c, hi * rng.uniform(0.85, 1.12), rng, 1.0, np.clip(ida * 0.7 + 0.3 * (1 - lump), 0, 1))
    # Leaves stand in rosettes at the spurs.
    leaves = []
    for (p, d, u) in spurs:
        for _ in range(rng.integers(6, 10)):
            az = rng.uniform(0, 6.283); out = norm(np.array([p[0] * 1.5, p[1] * 1.5, 0]) + 1e-6); D = norm(np.array([math.cos(az), math.sin(az), rng.normal(-0.05, 0.42)]) + 0.55 * out + 0.2 * d)
            N = norm(np.array([0, 0, 1.0]) + 0.55 * out + rng.normal(0, 0.33, 3)); N = norm(N - D * N.dot(D)); L = rng.uniform(0.030, 0.050)
            leaves.append((p + D * 0.010 + rng.normal(0, 0.020, 3), D, N, L))
    C = np.array([b + D * l * 0.5 for (b, D, N, l) in leaves])
    sky = np.zeros(len(C))
    for i, c in enumerate(C):
        v = C - c; dz = v[:, 2]; h2 = v[:, 0] ** 2 + v[:, 1] ** 2; sky[i] = np.exp(-0.012 * np.sum((dz > 0.01) * np.exp(-h2 / np.maximum(0.006 + 0.10 * dz ** 2, 1e-4)) * np.exp(-dz * 1.1)))
    rd = np.hypot(C[:, 0], C[:, 1]); sky = np.clip(sky * (0.62 + 0.9 * rd), 0.16, 1.0)
    ids = rng.random(len(leaves)); order = -C[:, 1]; lo, hi = np.quantile(order, [0.36, 0.70])
    for i, (b, D, N, L) in enumerate(leaves): patch(back if order[i] < lo else mid if order[i] < hi else front, b, D, N, L, L * rng.uniform(0.52, 0.66), rng, sky[i], ids[i], bend=rng.uniform(0.1, 0.5))
    # Blossom: five flowers at a spur, the middle one first.
    pick = [s for s in spurs if rng.random() < 0.80]
    for (p, d, u) in pick:
        cid = rng.random(); out = norm(np.array([p[0] * 1.2, p[1] * 1.2 - 0.15, 0.10]) + 1e-6)
        for f in range(rng.integers(4, 7)):
            fd = norm(out + np.array([0, 0, 0.35]) + rng.normal(0, 0.55, 3)); c = p + fd * rng.uniform(0.022, 0.048); id_ = np.clip(cid + rng.normal(0, 0.06), 0, 1); a0 = rng.uniform(0, 6.283); t1 = norm(np.cross(fd, rng.normal(0, 1, 3))); t2 = np.cross(fd, t1); g = np.clip(0.80 + 0.2 * fd[2] + 0.1 * rng.normal(), 0.45, 1.0)
            pk = rng.uniform(0.02, 0.30)
            for k in range(5):
                a = a0 + k * 1.2566; D = norm(t1 * math.cos(a) + t2 * math.sin(a) + fd * 0.28); N = norm(fd - D * fd.dot(D)); lp = rng.uniform(0.019, 0.025)
                patch(bloom, c, D, N, lp, lp * 0.95, rng, g, id_, bend=-0.35, fold=-0.15, tip=0.62, n=44, m=40, pink=lambda s, u, pk=pk, back=(fd[1] > 0.25): np.clip(pk + (0.45 if back else 0.0) + 0.30 * s ** 3 + 0.12 * np.abs(u) * s, 0, 0.86) + 0 * u)
            for _ in range(16):
                q = c + fd * 0.006 + (t1 * rng.normal() + t2 * rng.normal()) * 0.0035; pts = q + rng.normal(0, 0.0011, (60, 3)); layer_pts(bloom, pts, 0.98, 0.9, id_)
    # Apples hang at the spurs.
    n = 0
    for (p, d, u) in rng.permutation(np.array(spurs, dtype=object)):
        if n >= 34: break
        p = np.asarray(p, float);
        if np.hypot(p[0], p[1]) < 0.10 or p[2] < 0.7 or rng.random() < 0.35: continue
        n += 1; r = rng.uniform(0.031, 0.041); c = p + np.array([0, -0.01, -0.02 - r]); m_ = int(r * 2 * K * SS * 1.6); u_, v_ = np.meshgrid(np.linspace(-1, 1, m_), np.linspace(-1, 1, m_)); ok = u_ ** 2 + v_ ** 2 < 0.999; u_, v_ = u_[ok], v_[ok]; w_ = np.sqrt(1 - u_ ** 2 - v_ ** 2)
        P = np.stack([c[0] + u_ * r, c[1] - w_ * r, c[2] + v_ * r * 0.93], 1); layer_pts(fruit, P, 0.5 + 0.5 * u_, np.clip(0.5 + 0.5 * v_, 0, 1), rng.random())
        st = np.linspace(0, 1, 40)[:, None]; layer_pts(fruit, c + np.array([0, -0.004, r * 0.85]) + (p - c - np.array([0, 0, r * 0.85])) * st, 0.5, 0.15, 0.5)
    return [l.out() for l in lay]


def layer_pts(layer, P, r, g, b):
    layer.put(np.asarray(P, float), r, g, b)


cells = [c for s in (11, 29) for c in tree(s)]
rows = [np.concatenate(cells[i * 7:i * 7 + 7], 1) for i in range(2)]
img = np.concatenate(rows, 0)
# The color of what is clear is that of its neighbors, so that smaller sizes have no dark edges: the library multiplies the alpha in.
Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(OUT / 'trees.png', optimize=False, compress_level=7)
print(img.shape, (OUT / 'trees.png').stat().st_size / 1e6, 'MB')
