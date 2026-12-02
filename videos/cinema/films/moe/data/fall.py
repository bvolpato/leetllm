#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["mujoco", "numpy"]
# ///
"""The fall of the 576 pipes that are silent while " the" sounds: rigid bodies on the terraces, in MuJoCo.

Which pipes stand is the run of data/tear.py (facts.json, turn.kept). The order of the fall and the push are staging.
Writes fall.npz. Then fall_pack.py writes fall.json: for each pipe the frames (30 for each second) from its release to its rest, as a
place and a turn. The run of the film is in fall.lzma (fall_unpack.py): a new run on another machine can fall in another way.
Give the layout (made from lib/layout.ts) as the first argument.
"""
import base64, json, math, sys, time
from pathlib import Path
import mujoco, numpy as np

HERE = Path(__file__).parent
L = json.load(open(sys.argv[1])); SECONDS = float(sys.argv[2]) if len(sys.argv) > 2 else 14.0
P, ROWS, COLS, ROW, RISE, CHEST = L["PIPES"], L["ROWS"], L["COLS"], L["ROW"], L["RISE"], L["CHEST"]
EDGE, CD, CW = 0.55, 0.25, COLS * L["PITCH"] / 2 + 0.22
kept = json.load(open(HERE / "facts.json"))["turn"]["kept"]
rng = np.random.default_rng(11)

xml = ['<mujoco><option timestep="0.004" integrator="implicitfast" solver="Newton" iterations="12" ls_iterations="12" jacobian="sparse" cone="pyramidal"/><size memory="2G"/>',
       '<default><geom friction="0.45 0.01 0.002" solref="0.012 0.55" solimp="0.85 0.95 0.004"/></default><worldbody>',
       '<geom type="plane" size="40 60 1" pos="0 0 0"/>',
       '<geom type="plane" size="60 30 1" pos="12.5 0 0" zaxis="-1 0 0"/>', '<geom type="plane" size="60 30 1" pos="-12.5 0 0" zaxis="1 0 0"/>', '<geom type="plane" size="30 60 1" pos="0 -22 0" zaxis="0 1 0"/>']
for k in range(1, ROWS):
    y0 = k * ROW - EDGE; y1 = y0 + (ROW if k < ROWS - 1 else 8)
    xml.append(f'<geom type="box" size="12.5 {(y1-y0)/2:.4f} {k*RISE/2+0.5:.4f}" pos="0 {(y0+y1)/2:.4f} {k*RISE/2-0.5:.4f}"/>')
for k in range(ROWS):
    xml.append(f'<geom type="box" size="{CW:.3f} {CD} {CHEST/2}" pos="0 {k*ROW:.4f} {k*RISE+CHEST/2:.4f}"/>')
moving = []
for n, p in enumerate(P):
    k, i = divmod(n, COLS); x, y, z = p["x"], k * ROW, k * RISE + CHEST; r, h, foot = p["r"], p["h"], p["foot"]
    if i in kept[k]:
        xml.append(f'<geom type="capsule" size="{r:.4f}" fromto="{x:.4f} {y:.4f} {z+foot+r:.4f} {x:.4f} {y:.4f} {z+h-r:.4f}"/><geom type="capsule" size="{r*0.5:.4f}" fromto="{x:.4f} {y:.4f} {z+r:.4f} {x:.4f} {y:.4f} {z+foot:.4f}"/>')
        continue
    moving.append(n); b = h - foot; mass = max(0.25, 2 * math.pi * r * h * 11.0)
    xml.append(f'<body pos="{x:.4f} {y:.4f} {z + 0.5 * h + 0.004:.4f}"><freejoint/>'
               f'<geom type="cylinder" size="{r:.4f} {b/2:.4f}" pos="0 0 {foot/2:.4f}" mass="{mass*0.85:.3f}"/>'
               f'<geom type="capsule" size="{r*0.42:.4f}" fromto="0 0 {-h/2+r*0.42:.4f} 0 0 {-h/2+foot:.4f}" mass="{mass*0.15:.3f}"/></body>')
xml.append('</worldbody></mujoco>')
m = mujoco.MjModel.from_xml_string("".join(xml)); d = mujoco.MjData(m)
N = len(moving); print(N, "pipes fall,", len(P) - N, "stand", flush=True)
first = m.ngeom - 2 * N
body = [m.geom_bodyid[first + 2 * j] for j in range(N)]; qa = [m.jnt_qposadr[m.body_jntadr[b]] for b in body]; va = [m.jnt_dofadr[m.body_jntadr[b]] for b in body]
start = d.qpos.copy()
# The order: one small pipe, a pause, another one, and then all of them, from the front to the back. The tallest come last.
T = np.zeros(N); push = np.zeros((N, 2))
tall = []
for j, n in enumerate(moving):
    k, i = divmod(n, COLS); h = P[n]["h"]
    if h > 7.0 and k <= 8: tall.append(j)
    T[j] = 1.9 + 3.6 * (0.55 * k / 23 + 0.45 * rng.random()) ** 0.85 + 0.12 * min(h, 6)
    a = (-math.pi / 2 + rng.normal(0, 0.55)) if k == 0 else (math.pi / 2 + rng.normal(0, 0.9) if rng.random() < 0.8 else rng.uniform(-math.pi, math.pi)); push[j] = math.cos(a), math.sin(a)
by = {n: j for j, n in enumerate(moving)}
for j in tall:
    n = moving[j]; k, i = divmod(n, COLS); s = -1 if i > 15 else 1
    T[j] = 3.6 + 3.2 * rng.random(); a = (math.pi if i < 16 else 0.0) + (-1 if i < 16 else 1) * rng.uniform(-0.1, 1.25); push[j] = math.cos(a), math.sin(a)
front = [n for n in moving if n < COLS]
T[by[17]] = 0.0; push[by[17]] = (0.15, -1.0); T[by[9]] = 0.95; push[by[9]] = (-0.3, -1.0); T[by[22]] = 1.5; push[by[22]] = (0.3, -1.0)
# The last one: the tallest near the right tower.
last = by[30]; a = math.radians(207); T[last] = 8.4; push[last] = (math.cos(a), math.sin(a))
tall = sorted(set(tall) | {last}); stay = set(tall); T[[j for j in tall if j != last]] = np.clip(T[[j for j in tall if j != last]], 3.4, 6.6)
print("last:", moving[last], P[moving[last]])
free = np.zeros(N, bool); frames = int(SECONDS * 30) + 1; out = np.zeros((frames, N, 7), np.float32); still = int(round(1 / 30 / m.opt.timestep))
sub = max(1, still); dt = 1 / 30 / 8; m.opt.timestep = dt; t0 = time.time(); hits = 0
for fr in range(frames):
    for j in range(N): out[fr, j] = d.qpos[qa[j]:qa[j] + 7]
    for s in range(8):
        now = fr / 30 + s * dt
        for j in np.where(~free & (T <= now))[0]:
            free[j] = True
            h = P[moving[j]]["h"]; w = 0.55 + 0.25 * rng.random()
            px, py = push[j] / np.linalg.norm(push[j])
            d.qvel[va[j]:va[j] + 3] = px * w * h / 2, py * w * h / 2, 0
            d.qvel[va[j] + 3:va[j] + 6] = -py * w, px * w, rng.normal(0, 0.3)
        mujoco.mj_step(m, d)
        # A pipe that is hit by one that falls goes too.
        if now > 1.9 and not free.all():
            g1, g2 = d.contact.geom[:, 0], d.contact.geom[:, 1]; j1, j2 = (g1 - first) // 2, (g2 - first) // 2
            for a, b, ga, gb in zip(j1, j2, g1, g2):
                if ga < first or gb < first: continue
                if free[a] and not free[b] and now > 2.2 and b not in stay: free[b] = True; hits += 1
                elif free[b] and not free[a] and now > 2.2 and a not in stay: free[a] = True; hits += 1
        for j in np.where(~free)[0]:
            d.qpos[qa[j]:qa[j] + 7] = start[qa[j]:qa[j] + 7]; d.qvel[va[j]:va[j] + 6] = 0
        v = np.abs(d.qvel); np.clip(d.qvel, -30, 30, out=d.qvel)
    if fr % 15 == 0: print(f"{fr/30:5.1f} s  free {free.sum():3d}  hit {hits:3d}  contacts {d.ncon:5d}  {time.time()-t0:6.1f} s", flush=True)
np.savez_compressed(HERE / "fall.npz", q=out, T=T, moving=np.array(moving))
