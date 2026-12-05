#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy<2.2", "scipy"]
# ///
"""The organ (assets/score.wav, stereo), the held chord of the turn (assets/chord.wav, its own file: the mixer turns a score down under the voice, and this chord must not change), and the blows of wood, steel and tin (assets/fx.wav). Reads audio/marks.json, timing.json and data/facts.json.

A pipe has the pitch of the number of its voice: 8 voices in an octave of 5 notes (D minor pentatonic), 4 octaves, so some neighbors share a note. So the chord of a word is made of
its own eight, and how loud a pipe is, is its share. The organ of the film is not the model: the model has no pitch.
"""
import json
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scipy.io import wavfile
HERE, SR = Path(__file__).parent, 48000
rng = np.random.default_rng(32)
doc = json.loads((HERE / "audio/marks.json").read_text()); facts = json.loads((HERE / "data/facts.json").read_text()); timing = json.loads((HERE / "timing.json").read_text())
DUR = doc["duration"]; N = int((DUR + 6) * SR)
marks = {}
for m in doc["marks"]: marks.setdefault(m["name"], []).append(m["time"])
def first(n, d=None): return marks[n][0] if n in marks else d
score = np.zeros((N, 2)); fx = np.zeros(N)
def t(n): return np.arange(int(n * SR)) / SR
def noise(n): return rng.standard_normal(int(n * SR))
def band(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def low(x, hi, o=2): return sosfilt(butter(o, hi, "lowpass", fs=SR, output="sos"), x)
def put(x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[: max(0, N - i)]; fx[i:i + len(x)] += x * g

PENTA = [0, 3, 5, 7, 10]
def pitch(i): return 73.42 * 2 ** (i // 8 + PENTA[(i % 8) * 5 // 8] / 12 + (0.0 if i % 8 < 5 else 0))
def pipe(f, dur, loud, attack=0.10, release=0.35):
    """One pipe: a chiff, and a tone with the partials of an open one. Its air moves a little."""
    x = t(dur + release); y = np.zeros_like(x); drift = 1 + 0.0007 * np.sin(2 * np.pi * (0.6 + rng.random()) * x + rng.random() * 6)
    ph = 2 * np.pi * np.cumsum(f * drift) / SR
    for k, a in ((1, 1.0), (2, 0.55), (3, 0.36), (4, 0.20), (5, 0.12), (6, 0.08), (8, 0.04)):
        if f * k < 14000: y += a * np.sin(ph * k + rng.random() * 6) * (1 - np.exp(-x / (attack * (1.3 if k == 1 else 0.6 + 0.25 * k))))
    n = min(len(x), int(0.09 * SR)); y[:n] += band(noise(0.09), min(f * 2, 5000), min(f * 9, 15000))[:n] * np.exp(-t(0.09)[:n] * 45) * 1.1
    y += 0.02 * low(noise(dur + release), min(9000, f * 14))
    env = np.ones_like(x); k = int(release * SR); env[-k:] = np.linspace(1, 0, k) ** 1.5
    return y * env * loud
def play(at, dur, voices, shares=None, gain=0.16, attack=0.08, release=0.35, width=0.8):
    for i in voices:
        p = pipe(pitch(i), dur, gain * (0.45 + 2.2 * (shares.get(i, 0.1) if shares else 0.12)), attack, release); pan = 0.5 + width * ((i % 8) / 7 - 0.5); a = int(max(0, at) * SR); p = p[: N - a]
        score[a:a + len(p), 0] += p * np.sqrt(1 - pan); score[a:a + len(p), 1] += p * np.sqrt(pan)
def ped(at, dur, f, gain=0.16):
    x = pipe(f, dur, gain, 0.5, 1.2); a = int(max(0, at) * SR); x = x[: N - a]; score[a:a + len(x), 0] += x * 0.7; score[a:a + len(x), 1] += x * 0.7
def stab(at, voices, shares, dur=0.28, gain=0.16): play(at, dur, voices, shares, gain, 0.012, 0.16)
def eight(piece): return facts["last_scene"]["floor0"][piece], dict(zip(facts["last_scene"]["floor0"][piece], softmax(piece)))
def softmax(piece):
    s = facts["last_scene"]["scores"][piece]; e = np.exp([s[i] for i in facts["last_scene"]["floor0"][piece]]); return e / e.sum()
BANK = facts["presses"][0]["floor0"]; bs = np.exp([facts["presses"][0]["scores"][i] for i in BANK]); BANKS = dict(zip(BANK, bs / bs.sum()))

# 1. The organ.
T = {}
x = timing["intro"] + timing["lead"]
for s in timing["scenes"]:
    T[s["id"]] = x; T[s["id"] + "_b"] = []
    for b in s["beats"]: T[s["id"] + "_b"].append(x); x += b["duration"] + b["hold"]
    T[s["id"] + "_end"] = x; x += timing["gap"]
def B(scene, i): return T[scene + "_b"][i]
def voiced(piece): return list(eight(piece)[0]), eight(piece)[1]
# Hook: low pedal, and a chord of few pipes on the snap.
ped(0.0, 7.5, 36.71, 0.14); v, sh = voiced(0); play(1.52, 5.6, v, sh, 0.13, 0.12, 1.5)
play(B("knobs", 1) + 0.6, 3.6, *voiced(6)[:1], voiced(6)[1], 0.07, 0.25, 1.5); play(B("knobs", 2), 5.0, *voiced(4)[:1], voiced(4)[1], 0.06, 0.4, 1.6)
# The whole machine: everything sounds at once, and then almost nothing.
everything = list(range(0, 32)); a = first("all-speak", T["hall"]); h = first("hush", T["hall"] + 12.0)
play(a, h - a + 0.1, everything, None, 0.034, 0.35, 0.9); ped(a, h - a, 36.71, 0.20)
play(h + 0.2, B("hall", 3) + 1.2 - h, list(voiced(2)[0])[:3], None, 0.10, 0.4, 1.2)
for n, p in enumerate((5, 8)):
    if f"great-{n}" in marks: play(first(f"great-{n}"), 1.7, voiced(p)[0], voiced(p)[1], 0.12, 0.06, 0.6)
# The comb: a held drone, and one pipe for each stop that trips.
ped(T["chooser"] + 0.5, 27.0, 73.42, 0.22); play(T["chooser"] + 0.5, 27.0, [0, 4, 9], None, 0.055, 1.5, 1.5)
for k in range(8):
    if f"voice-{k}" in marks: i = sorted(BANK, key=lambda j: -BANKS[j])[k]; play(first(f"voice-{k}"), max(1.6, B("chooser", 4) + 5.6 - first(f"voice-{k}")), [i], {i: BANKS[i]}, 0.15, 0.10, 0.8)
if "eight-up" in marks: play(first("eight-up"), 1.6, BANK, BANKS, 0.07, 0.06, 0.9)
# Four presses: the same chord three times, and another one. Then the words of two kinds.
for k in range(4):
    m = first(f"press-{k}")
    if m is None: continue
    if k < 3: play(m, 2.0, BANK, BANKS, 0.16, 0.05, 0.8)
    else: v = facts["presses"][3]["floor0"]; e = np.exp([facts["presses"][3]["scores"][i] for i in v]); play(m, 2.6, v, dict(zip(v, e / e.sum())), 0.13, 0.05, 0.8)
for k, p in enumerate((1, 8, 11, 5, 4, 7)):  # sun, sets, west, the, in, and: the order of the presses in scenes/labels.ts
    if f"word-{k}" in marks: play(first(f"word-{k}"), 0.7, voiced(p)[0], voiced(p)[1], 0.12, 0.03, 0.3)
if "climb" in marks: play(first("climb"), 1.5, BANK, BANKS, 0.06, 0.3, 1.2)
if "part" in marks: play(first("part"), 2.4, [i for i in BANK[:5]], None, 0.10, 0.2, 1.0); play(first("part") + 0.1, 2.4, [BANK[0] + 1, BANK[1] + 2, BANK[2] + 1], None, 0.10, 0.3, 1.0)
for k in range(13):
    if f"tower-{k}" in marks: play(first(f"tower-{k}"), 0.18, voiced(k)[0], voiced(k)[1], 0.09, 0.02, 0.18)
# The turn: one chord, one sound, that nobody touches. Then nothing. Then something is missing.
c0 = first("chord"); c1 = first("chord-off"); v, sh = voiced(5)
keep = score.copy(); score[:] = 0; play(c0, c1 - c0, v, sh, 0.24, 0.10, 0.05); ped(c0, c1 - c0, 36.71, 0.20); held = score.copy(); score[:] = keep
kn = first("known")
if kn is not None: play(kn, 0.62, BANK, BANKS, 0.16, 0.03, 0.5)
h0 = first("holes", T["tear"] + 30)
# What is left for the next word: 2.1 of 8 on average, and it is short of wind. The floor below has none.
w = [12, 24]
play(h0, 2.6, w, None, 0.07, 0.5, 1.0)
for k in range(14):
    if f"east-{k}" in marks: play(first(f"east-{k}"), 0.22 if k > 2 else 0.5, w, None, 0.09, 0.05, 0.2)
# The pipes stand again. Each word is another eight.
if "locked" in marks: play(first("locked"), 1.0, BANK, BANKS, 0.10, 0.05, 1.0); ped(first("locked"), 4.0, 73.42, 0.14)
for k, p in enumerate((6, 7, 8, 9, 10, 11)):
    if f"said-{k}" in marks: play(first(f"said-{k}"), 0.65 if k < 5 else 1.6, voiced(p)[0], voiced(p)[1], 0.075, 0.03, 0.5)
pts = sorted(tt for k in range(13) for tt in marks.get(f"piece-{k}", []))
for j, tt in enumerate(pts):
    p = int([n for n in range(13) if tt in marks.get(f"piece-{n}", [])][0]); play(tt, 0.62, voiced(p)[0], voiced(p)[1], 0.060 + 0.030 * j / max(1, len(pts)), 0.03, 0.55)
    if j % 2 == 0: ped(tt, 1.0, [73.42, 87.31, 65.41, 98.0][(j // 2) % 4] / 2, 0.09)
ends = sorted(tt for k in range(13) for tt in marks.get(f"final-{k}", []))
for j, tt in enumerate(ends): play(tt, 1.75 if j < len(ends) - 1 else 5.0, voiced((j * 3 + 1) % 13)[0], voiced((j * 3 + 1) % 13)[1], 0.085, 0.06, 1.8); ped(tt, 2.0 if j < len(ends) - 1 else 6.0, [73.42, 65.41, 87.31, 73.42][j % 4] / 2, 0.12)
# The hall: 4.5 s of air, with a low start. Dark, as concrete.
r = t(4.5); ir = np.stack([low(noise(4.5), 3600) * np.exp(-r * 1.25) * (1 - np.exp(-r * 30)), low(noise(4.5), 3600) * np.exp(-r * 1.25) * (1 - np.exp(-r * 30))], 1); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(score[:, c], ir[:, c])[:N] for c in range(2)], 1)
# The chord stays what it is: no reverb that swells before it stops.
out = 0.72 * score + 0.5 * wet
# Levels: one gain for each take of the voice (audio/levels.json, made by data/levels.py), so that the bed is at one distance under the voice. And the wall of a thousand pipes in the pause after its sentence.
try: LV = json.loads((HERE / "audio/levels.json").read_text())
except FileNotFoundError: LV = {}
pts = [(0.0, 0.0)]; xt = timing["intro"] + timing["lead"]
for sc in timing["scenes"]:
    for i, b in enumerate(sc["beats"]):
        g = LV.get(f"{sc['id']}-{i}", 0.0); pts += [(xt - 0.3, g), (xt + b["duration"], g)]
        if sc["id"] == "hall" and i == 0: pts += [(xt + b["duration"] + 0.4, g + 9.0), (xt + b["duration"] + b["hold"] - 0.5, g + 9.0)]
        xt += b["duration"] + b["hold"]
    xt += timing["gap"]
tt = np.arange(0, N, 480) / SR; gdb = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]); out *= (10 ** (np.interp(np.arange(N) / SR, tt, gdb) / 20))[:, None]
out /= max(1e-9, np.abs(out).max()); out *= 0.5
wavfile.write(HERE / "assets/score.wav", SR, (out[: int(DUR * SR)] * 32000).astype(np.int16))

# The held chord has the room of the hall only before it stops: it stops dry, as it must leave a silence.
hr = t(1.6); hir = low(noise(1.6), 3000) * np.exp(-hr * 3.2); hir /= np.sqrt((hir ** 2).sum())
hw = np.stack([fftconvolve(held[:, c], hir)[:N] for c in range(2)], 1); hout = 0.85 * held + 0.3 * hw; i0, i1 = int(c0 * SR), int((c1 + 0.12) * SR); hout[i1:] *= 0
hout = hout[i0:i1 + SR // 2]; hout /= np.abs(hout).max(); hout *= 0.55; wavfile.write(HERE / "assets/chord.wav", SR, (hout.mean(1) * 32000).astype(np.int16))
mid = hout.mean(1); w = [np.sqrt((mid[int(a * SR):int((a + 1) * SR)] ** 2).mean()) for a in (3, 8, 13, 18)]; print('chord RMS at 3, 8, 13, 18 s:', [round(float(x), 4) for x in w])

# 2. The blows.
def clack(hard=1.0, f=900):  # a wooden knob that snaps
    n = 0.09; x = t(n); return (band(noise(n), f * 0.5, f * 5) * np.exp(-x * 90) * 1.2 + np.sin(2 * np.pi * f * 0.42 * x) * np.exp(-x * 70) * 0.8) * hard
def tick(): return band(noise(0.03), 2200, 8000) * np.exp(-t(0.03) * 230) + 0.4 * np.sin(2 * np.pi * 2900 * t(0.03)) * np.exp(-t(0.03) * 160)
def thump(f=58, n=0.9): x = t(n); return np.sin(2 * np.pi * (f * x + 14 * (1 - np.exp(-x * 18)) / 18)) * np.exp(-x * 5) + low(noise(n), 110, 3) * np.exp(-x * 7) * 1.5
def tube(h, hard):
    """A tin pipe that hits concrete: a thin shell with the modes of a tube, low for a long pipe, and a ring that is long."""
    f = 520.0 / (h + 0.25) ** 0.85; n = min(3.2, 0.5 + 0.42 * h); x = t(n); y = np.zeros_like(x)
    for k, a, d in ((1.0, 1.0, 1.0), (2.76, 0.62, 1.5), (5.40, 0.40, 2.2), (8.93, 0.24, 3.2), (1.31, 0.3, 1.2)):
        if f * k < 15000: y += a * np.sin(2 * np.pi * f * k * (1 + 0.002 * rng.standard_normal()) * x + rng.random() * 6) * np.exp(-x * d * (2.2 + 4.0 / (h + 0.5)))
    y += band(noise(n), 700, 9000) * np.exp(-x * 60) * 1.6; y[: 90] *= np.linspace(0, 1, 90)
    return y * hard
falls = np.zeros(N)
for s in marks.get("snap", []):
    for k in range(8): put(clack(1.0, 760 + 90 * (k % 3)), s + k * 0.022, 0.62)
for s in marks.get("knobs-in", []):
    for k in range(8): put(clack(0.5, 560), s + k * 0.018, 0.4)
for s in marks.get("knobs-out", []):
    for k in range(8): put(clack(0.9, 700 + 60 * (k % 4)), s + k * 0.04, 0.5)
for n, at in ((k, v) for k in marks for v in marks[k]):
    if n.startswith("lever-"): put(tick(), at, 0.20 + 0.10 * rng.random())
    elif n.startswith("trip-"): put(clack(1.0, 620), at, 0.30); put(thump(70, 0.25), at, 0.25)
    elif n == "bar": x = t(0.7); put(band(noise(0.7), 300, 2400) * np.linspace(0.1, 1, len(x)) ** 2 * 0.5, at, 0.16); put(tube(1.2, 0.5), at + 0.7, 0.22); put(thump(80, 0.3), at + 0.7, 0.4)
    elif n == "print": put(clack(1.0, 1100), at, 0.7); put(tick(), at + 0.03, 0.35)
    elif n == "known":
        for k in range(8): put(clack(0.7, 680 + 60 * (k % 3)), at + 0.03 + k * 0.012, 0.35)
    elif n.startswith("press-") or n.startswith("word-"):
        for k in range(8): put(clack(0.7, 680 + 60 * (k % 3)), at + k * 0.012, 0.35)
    elif n.startswith("tower-"): put(clack(0.6, 480), at, 0.35)
    elif n == "part": put(clack(0.8, 420), at + 0.1, 0.45)
    elif n.startswith("fall-"):
        h = int(n.split("-")[1]) / 10; main, fx = fx, falls
        if h >= 9.9: put(tube(h, 1.0), at, 1.5); put(thump(38, 1.6), at, 2.4); put(thump(52, 1.0), at + 0.09, 1.1); put(band(noise(1.4), 150, 4000) * np.exp(-t(1.4) * 3), at, 0.5)
        else: put(tube(h, 0.35 + 0.25 * min(1, h / 5)), at, 0.16 + 0.05 * min(6, h)); put(thump(70, 0.35), at, 0.10 * min(4, h))
        falls, fx = fx, main
    elif n == "holes":
        for k in range(8): put(clack(0.8, 600 + 70 * (k % 3)), at + 0.05 + k * 0.025, 0.45)
        put(low(noise(1.6), 900) * np.linspace(0, 1, int(1.6 * SR)) ** 0.5 * np.exp(-t(1.6) * 1.2), at, 0.30)
    elif n.startswith("east-"): put(band(noise(0.35), 500, 2600) * np.exp(-t(0.35) * 9), at, 0.22); put(clack(0.6, 560), at, 0.3)
    elif n == "locked": put(thump(46, 1.4), at, 1.8); put(clack(1.0, 380), at, 0.8)
    elif n == "back":
        L = 2.9; x = np.zeros(int(L * SR))
        for k in range(70): q = tube(0.6 + 6 * rng.random(), 0.25)[::-1]; i = int((L - 0.3) * (k / 70) ** 0.7 * SR); q = q[: max(0, len(x) - i)]; x[i:i + len(q)] += q
        put(x * np.linspace(0.3, 1.0, len(x)), at, 0.22)
# The last pipe: for half a second before it the crash is gone, and the chord is alone. All falls are 3 dB down.
last = [v for k in marks if k.startswith('fall-') and int(k.split('-')[1]) >= 99 for v in marks[k]][0]
env = np.ones(N); a, b = int((last - 0.75) * SR), int((last - 0.02) * SR); env[a:a + SR // 5] = np.linspace(1, 0, SR // 5); env[a + SR // 5:b] = 0; big = np.zeros(N)
fx += falls * env * 0.707; print('last pipe', round(last, 2))
# A room: the same sound, later and darker.
wetf = np.zeros_like(fx)
for d, g in ((0.037, 0.22), (0.073, 0.18), (0.121, 0.14), (0.187, 0.11), (0.283, 0.085), (0.41, 0.06), (0.63, 0.04), (0.95, 0.025)):
    i = int(d * SR); wetf[i:] += fx[:-i] * g
fx += low(wetf, 2400); print("fx peak before", round(float(np.abs(fx).max()), 2))
fx = np.tanh(fx * 0.55) * 0.97
# The wind of the bellows and the hall: always there, at about -50 dB, and it stops one time, when the chord stops.
x = np.arange(N) / SR; tone = low(noise(N / SR)[:N] if len(noise(0.01)) else 0, 420, 2); tone = tone[:N] / np.sqrt((tone ** 2).mean()) * 10 ** (-49 / 20) * (1 + 0.25 * np.sin(x * 0.7) * np.sin(x * 0.23 + 1)); gate = np.ones(N); g0, g1 = int(c1 * SR), int((c1 + 1.25) * SR); gate[g0 - 2400:g0] = np.linspace(1, 0, 2400); gate[g0:g1] = 0; gate[g1:g1 + SR] = np.linspace(0, 1, SR)
fx = fx + tone * gate
wavfile.write(HERE / "assets/fx.wav", SR, (fx[: int(DUR * SR)] * 30000).astype(np.int16))
print("assets/score.wav and fx.wav", round(DUR, 2), "s, chord", round(c0, 2), "to", round(c1, 2))
