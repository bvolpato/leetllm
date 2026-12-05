#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "scipy", "soundfile"]
# ///
"""Write the sound of the film: assets/score.wav, the music, and assets/effects.wav, what the picture does.

Every sound is made here from sines and noise. The times of the voice come from timing.json, and the times of the
picture from data/events.json, which the film writes itself (see lib/hear.ts). The music is in D minor.

Usage: score.py"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, fftconvolve, lfilter, sosfilt, sosfiltfilt

ROOT, RATE = Path(__file__).parent, 48000
rng = np.random.default_rng(50257)
timing = json.loads((ROOT / "timing.json").read_text())
events = json.loads((ROOT / "data" / "events.json").read_text())
plain = lambda w: re.sub(r"[^\w]", "", w).lower()
beats, now = {}, timing["lead"]
for scene in timing["scenes"]:
    for index, beat in enumerate(scene["beats"]):
        beats[scene["id"], index] = (now, beat)
        now += beat["duration"] + beat["hold"]
    now += timing["gap"]
TOTAL = now + timing["tail"]
N = int(TOTAL * RATE) + RATE


def at(scene, beat, word=None, nth=0, edge="start"):
    start, take = beats[scene, beat]
    if word is None: return start + (take["duration"] if edge == "end" else 0)
    return start + [w for w in take["words"] if plain(w["text"]) == plain(word)][nth][edge]


def seen(kind): return [e for e in events if e["kind"] == kind]
def first(kind, n=0): return seen(kind)[n]["t"]


STEP = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
def hz(note):
    name, octave = re.match(r"([A-G][#b]?)(-?\d)", note).groups()
    return 440.0 * 2 ** ((STEP[name] + 12 * (int(octave) + 1) - 69) / 12)


CHORD = {
    "Dm": ["D3", "A3", "D4", "F4", "A4"], "Dm9": ["D3", "A3", "E4", "F4", "C5"], "Bb": ["Bb2", "F3", "Bb3", "D4", "F4"], "Bbmaj7": ["Bb2", "F3", "A3", "D4", "F4"],
    "Gm": ["G2", "D3", "Bb3", "D4", "G4"], "Gm9": ["G2", "D3", "A3", "Bb3", "F4"], "A": ["A2", "E3", "A3", "C#4", "E4"], "Asus": ["A2", "E3", "A3", "D4", "E4"],
    "F": ["F2", "C3", "F3", "A3", "C4"], "Fadd9": ["F2", "C3", "G3", "A3", "C4"], "C": ["C3", "G3", "C4", "E4", "G4"], "Eb": ["Eb2", "Bb2", "Eb3", "G3", "Bb3"], "Dsus": ["D3", "A3", "D4", "G4", "A4"], "D": ["D3", "A3", "D4", "F#4", "A4"],
}
TRACKS = {k: np.zeros((N, 2), np.float32) for k in ("pad", "keys", "bass", "drum", "string", "glass", "fx")}
SEND = np.zeros((N, 2), np.float32)
EFFECT = np.zeros(N, np.float32)
EHALL = np.zeros(N, np.float32)


def put(track, t, mono, gain=1.0, pan=0.0, hall=0.0):
    a = int(round(t * RATE))
    if a < 0: mono, a = mono[-a:], 0
    k = min(len(mono), N - a)
    if k <= 0: return
    g = (pan + 1) * np.pi / 4
    st = np.stack([mono[:k] * np.cos(g), mono[:k] * np.sin(g)], 1).astype(np.float32) * gain * 1.414
    TRACKS[track][a:a + k] += st
    if hall: SEND[a:a + k] += st * hall


def sound(t, mono, gain=1.0, hall=0.0):
    a = int(round(t * RATE))
    if a < 0: mono, a = mono[-a:], 0
    k = min(len(mono), N - a)
    if k <= 0: return
    EFFECT[a:a + k] += (mono[:k] * gain).astype(np.float32)
    if hall: EHALL[a:a + k] += (mono[:k] * gain * hall).astype(np.float32)


T = lambda d: np.arange(int(d * RATE)) / RATE
def fade(x, a, r):
    n = len(x); a, r = min(n, int(a * RATE)), min(n, int(r * RATE))
    if a: x[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if r: x[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return x
def band(n, low, high):
    return sosfilt(butter(2, [low, min(high, 22000)], "band", fs=RATE, output="sos"), rng.normal(size=n))
def lowpass(x, f, order=2): return sosfilt(butter(order, f, "low", fs=RATE, output="sos"), x)

# ── Instruments ─────────────────────────────────────────────────────────────

def pad(chord, t, dur, gain, cut=900, attack=1.2, release=1.6, octave=0):
    dur += release
    s = T(dur); n = len(s)
    for k, note in enumerate(CHORD[chord]):
        f = hz(note) * 2 ** octave
        for side, cents in ((-0.8, -7), (0.8, 6.5), (0.0, 0.5)):
            g = f * 2 ** (cents / 1200); w = np.zeros(n)
            for h in range(1, 16):
                if g * h > 8000: break
                amp = h ** -1.1 / (1 + (g * h / cut) ** 3)
                if amp < 0.004: continue
                w += amp * np.sin(2 * np.pi * g * h * s + rng.uniform(0, 6.28))
            w *= 1 + 0.14 * np.sin(2 * np.pi * (0.09 + 0.03 * k) * s + k)
            put("pad", t, fade(w, attack, release), gain * 0.05, side, 0.5)


def drone(t, dur, gain, notes=("D1", "A1", "D2"), dark=420):
    s = T(dur)
    for k, note in enumerate(notes):
        for side, c in ((-0.5, -3), (0.5, 3)):
            f = hz(note) * 2 ** (c / 1200)
            w = sum(h ** -1.25 / (1 + (f * h / dark) ** 2) * np.sin(2 * np.pi * f * h * s + h * 1.3 + k) for h in range(1, 12))
            w *= 1 + 0.22 * np.sin(2 * np.pi * (0.11 + 0.05 * k) * s + k + side)
            put("bass", t, fade(w, 1.4, 1.6), gain * 0.12, side * 0.6, 0.25)


KEY = {}
def piano(note, t, gain, pan=0.0, hall=0.55, long=4.0):
    """A piano with felt on its strings, near the ear."""
    if (note, long) not in KEY:
        f = hz(note); s = T(long); w = np.zeros(len(s))
        for h in range(1, 10):
            g = f * h * np.sqrt(1 + 0.0004 * h * h)
            if g > 5200: break
            w += h ** -1.75 * (0.7 * np.exp(-s * (1.4 + 0.8 * h)) + 0.3 * np.exp(-s * (0.4 + 0.22 * h))) * np.sin(2 * np.pi * g * s + h)
        m = int(0.07 * RATE); thump = lowpass(rng.normal(size=m), 380) * np.exp(-np.arange(m) / RATE * 70)
        w[:m] += thump * 0.4
        w[:260] *= np.linspace(0, 1, 260)
        KEY[note, long] = fade(w, 0, 0.4)
    put("keys", t + rng.normal(0, 0.004), KEY[note, long], gain * 0.42 * rng.uniform(0.9, 1.06), pan, hall)


CEL = {}
def celesta(note, t, gain, pan=0.0, hall=0.8):
    """A small bell: the sound of the die."""
    if note not in CEL:
        f = hz(note); s = T(2.6)
        w = sum(a * np.sin(2 * np.pi * f * r * s) * np.exp(-s * d) for r, a, d in ((1, 1, 2.2), (2.0, 0.32, 3.4), (4.0, 0.2, 6.0), (5.9, 0.06, 11)))
        w[:90] *= np.linspace(0, 1, 90)
        CEL[note] = w
    put("glass", t + rng.normal(0, 0.003), CEL[note], gain * 0.16 * rng.uniform(0.88, 1.06), pan, hall)


def glass(note, t, dur, gain, pan=0.0):
    """A wet finger on the rim of a glass."""
    f = hz(note); s = T(dur + 1.5)
    vib = 1 + 0.0016 * np.sin(2 * np.pi * 4.4 * s + pan)
    ph = 2 * np.pi * f * np.cumsum(vib) / RATE
    w = np.sin(ph) + 0.22 * np.sin(2 * ph + 0.4) + 0.1 * np.sin(3.01 * ph) + 0.014 * band(len(s), f * 1.5, f * 4)
    put("glass", t, fade(w, 0.9, 1.5), gain * 0.07, pan, 0.9)


def cello(note, t, dur, gain, pan=0.0, attack=0.3):
    f = hz(note); s = T(dur + 0.7); n = len(s)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 4.9 * s) * np.clip((s - 0.4) / 0.6, 0, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / RATE
    w = sum(h ** -1.1 / (1 + (f * h / 1250) ** 2.4) * np.sin(h * ph + h * 1.7) for h in range(1, 15) if f * h < 6000)
    w += 0.015 * band(n, 1500, 4000)
    for side, d in ((-0.4, 0), (0.4, 610)): put("string", t, fade(np.roll(w, d), attack, 0.7), gain * 0.15, pan + side, 0.5)


def choir(chord, t, dur, gain, attack=0.8):
    s = T(dur + 1.6); raw = [np.zeros(len(s)), np.zeros(len(s))]
    for k, note in enumerate(CHORD[chord]):
        for v in range(3):
            f = hz(note) * 2 ** (rng.uniform(-9, 9) / 1200) * (2 if k < 2 else 1)
            ph = 2 * np.pi * f * np.cumsum(1 + 0.005 * np.sin(2 * np.pi * rng.uniform(4.4, 5.6) * s + rng.uniform(0, 6))) / RATE
            raw[v % 2] += sum(h ** -1.0 * np.sin(h * ph + rng.uniform(0, 6)) for h in range(1, 15) if f * h < 8000)
    for side, x in zip((-0.65, 0.65), raw):
        ah = sum(g * sosfilt(butter(2, [c / 1.2, c * 1.2], "band", fs=RATE, output="sos"), x) for c, g in ((640, 1.0), (1080, 0.5), (2500, 0.18)))
        put("pad", t, fade(ah, attack, 1.6), gain * 0.06, side, 0.9)


def sub(note, t, dur, gain):
    f = hz(note); s = T(dur + 0.1)
    put("bass", t, fade(np.tanh(1.5 * (np.sin(2 * np.pi * f * s) + 0.3 * np.sin(4 * np.pi * f * s))) * np.exp(-s * 0.35), 0.01, 0.1), gain * 0.4)


_s = T(0.6)
HEART = np.sin(2 * np.pi * np.cumsum(38 + 46 * np.exp(-_s * 30)) / RATE) * np.exp(-_s * 8)
KICK = np.tanh(1.9 * np.sin(2 * np.pi * np.cumsum(42 + 120 * np.exp(-_s * 38)) / RATE) * np.exp(-_s * 7))
TOM = np.tanh(1.3 * np.sin(2 * np.pi * np.cumsum(58 + 50 * np.exp(-T(1.2) * 18)) / RATE) * np.exp(-T(1.2) * 4)) + 0.2 * band(int(1.2 * RATE), 160, 1800) * np.exp(-T(1.2) * 26)
CLICK = band(int(0.06 * RATE), 2500, 9000) * np.exp(-T(0.06) * 120)
BRUSH = band(int(0.16 * RATE), 3500, 11000) * np.sin(np.pi * np.clip(T(0.16) / 0.15, 0, 1)) ** 2
def kick(t, g=1.0): put("drum", t, KICK, 0.45 * g)
def heart(t, g=1.0): put("drum", t, HEART, 0.5 * g, 0, 0.15); put("drum", t + 0.22, HEART, 0.3 * g, 0, 0.15)
def tom(t, g=1.0, pan=0.0): put("drum", t, TOM, 0.4 * g, pan, 0.5)
def click(t, g=1.0, pan=0.0): put("drum", t, CLICK, 0.12 * g, pan, 0.2)
def brush(t, g=1.0, pan=0.0): put("drum", t, BRUSH, 0.07 * g, pan, 0.2)


def boom(t, g=1.0, long=3.4):
    s = T(long)
    low = np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(29 + 52 * np.exp(-s * 3.4)) / RATE)) * np.exp(-s * 1.2)
    put("fx", t, low, 0.55 * g)
    b = band(len(s), 90, 2200) * np.exp(-s * 6)
    put("fx", t, b, 0.2 * g, -0.4, 0.9); put("fx", t, np.roll(b, 500), 0.2 * g, 0.4, 0.9)


def riser(t, dur, g=1.0):
    n = int(dur * RATE); u = np.linspace(0, 1, n)
    for side in (-0.6, 0.6):
        out = np.zeros(n)
        for k in range(9):
            c = 240 * 1.55 ** k
            out += band(n, c * 0.75, c * 1.35) * np.exp(-((u - (k + 0.6) / 9) / 0.17) ** 2)
        out[-int(0.01 * RATE):] *= np.linspace(1, 0, int(0.01 * RATE))
        put("fx", t - dur, out * u ** 2, 0.2 * g, side, 0.3)


def reverse(t, dur, g=1.0):
    s = T(dur); put("fx", t - dur, (band(len(s), 1500, 9000) * np.exp(-s * 2.6))[::-1], 0.12 * g, 0, 0.4)

# ── The music ───────────────────────────────────────────────────────────────

S = {sc["id"]: beats[sc["id"], 0][0] for sc in timing["scenes"]}
def spread(names, t0, t1, gain, **how):
    d = (t1 - t0) / len(names)
    for k, name in enumerate(names): pad(name, t0 + k * d, d, gain, **how)
def ost(names, t0, t1, gain, step, notes=(0, 2, 3, 2), play=piano, octave=1, grow=0.0):
    k, n = 0, max(1, int(round((t1 - t0) / step / len(notes))))
    while t0 + k * step < t1 - 0.02:
        name = names[min(len(names) - 1, int((t0 + k * step - t0) / ((t1 - t0) / len(names)) + 1e-6))]
        note = CHORD[name][notes[k % len(notes)] % 5]; note = re.sub(r"\d", lambda m: str(int(m.group()) + octave), note)
        play(note, t0 + k * step, gain * (1 + grow * k * step / (t1 - t0)) * (1.0 if k % len(notes) == 0 else 0.72), 0.45 * np.sin(k * 1.7))
        k += 1

yes, no, cut = first("land", 0), first("land", 1), first("dive")
blow1, thrown = seen("blow")[0]["t"], at("answer", 4, "thrown")
# 1. Something behind the glass.
drone(0.0, cut + 1.0, 1.1, ("D1", "D2", "A1"), 360)
for t, note in ((0.2, "D6"), (2.4, "Eb6"), (5.9, "D6"), (8.2, "Eb6"), (11.6, "A5")): glass(note, t, 2.6, 0.9, 0.4)
for k in range(int(yes / 1.12)): heart(0.35 + k * 1.12, 0.5 + 0.04 * k)
for k in range(5): heart(6.9 + k * 0.86, 0.55 + 0.08 * k)
boom(yes, 0.55); boom(no, 0.85)
piano("D3", yes + 0.5, 0.7); piano("A3", yes + 0.5, 0.5, 0.2)
piano("Eb3", no + 0.5, 0.75); piano("A3", no + 0.5, 0.5, 0.2); piano("D3", at("answer", 3), 0.5)
reverse(cut, 1.4, 0.9)
# The other side.
boom(cut, 0.35)
pad("Dm9", cut - 0.1, S["table"] + 2.2 - cut, 0.8, 1300, 0.6)
for k, note in enumerate(("D5", "A5", "F5", "E5", "C6", "A5")): celesta(note, cut + 0.5 + k * 0.42, 0.9, 0.5 * np.sin(k))
cello("D2", cut, 3.6, 0.9)

# 2. Many tables.
t0, get, throw, who = S["table"], at("table", 1), at("table", 1, "throw"), at("table", 2)
ost(["Dm", "Bbmaj7", "Gm9", "Asus"], t0, throw - 0.3, 0.55, 0.3125, (0, 2, 4, 3, 2, 4), piano, 0, 0.5)
spread(["Dm", "Bb", "Gm", "A"], t0, throw, 0.5, cut=900, attack=0.4)
for w in ("money", "medicine", "marriage"): tom(at("table", 0, w), 0.7); celesta({"money": "D5", "medicine": "F5", "marriage": "A5"}[w], at("table", 0, w), 1.0)
for k in range(int((throw - get) / 0.3125)): brush(get + k * 0.3125, 0.8, 0.3 * (-1) ** k); kick(get + k * 0.3125, 0.4) if k % 4 == 0 else None
rain = at("table", 1, "throw", 0, "end")
riser(rain + 0.1, 1.6, 0.6)
boom(rain + 0.2, 0.55)
spread(["Bbmaj7", "Asus"], throw - 0.1, who - 0.2, 0.7, cut=1300, attack=0.2)
for k in range(14): celesta(("D5", "F5", "A5", "C6", "E6")[int(rng.integers(5))], rain + 0.15 + k * 0.12, 0.5, rng.uniform(-0.8, 0.8))
cello("Bb1", rain, 1.8, 0.8)
drone(who - 0.3, S["load"] - who + 1.2, 0.9, ("D1", "A1", "D2"), 300)
for k, note in enumerate(("D5", "A5", "F5", "Eb5", "Bb5", "A5", "D6")): celesta(note, who + 0.1 + k * 0.5, 0.8, 0.5 * np.sin(k * 2))
glass("A5", who, 3.4, 0.8)

# 3. A die is made.
l0, read, stars, nno, nyes, nif, like, stop = S["load"], first("read"), first("stars"), seen("cut")[0]["t"], 0, 0, at("load", 2, "likelier"), first("stop")
cuts = [e for e in seen("cut")]
c_no, c_yes, c_if = (next(e["t"] for e in cuts if e["note"] == k) for k in (0, 1, 2))
drone(l0 - 0.4, c_no - l0, 0.6, ("D1", "A1"), 260)
for k, (d, note) in enumerate(((0, "D4"), (1.4, "A4"), (2.8, "F4"), (4.6, "E4"), (6.1, "C5"), (7.2, "A4"))): piano(note, l0 + 0.2 + d, 0.42, 0.2 * (-1) ** k)
pad("Bbmaj7", read, 3.4, 0.45, 800, 0.8)
pad("Gm9", at("load", 0, "answer") - 0.3, stars - read - 1.0, 0.35, 700)
spread(["Fadd9", "Dm9"], stars - 0.2, c_no, 0.75, cut=1800, attack=1.0)
for k in range(44): celesta(("A5", "C6", "E6", "F6", "A6", "D6", "G6", "C7")[int(rng.integers(8))], stars + 0.1 + k * 0.115 + rng.uniform(0, 0.05), 0.16 + 0.011 * k, rng.uniform(-0.8, 0.8))
for t, name, root, g in ((c_no, "Dm", "D2", 0.9), (c_yes, "Bb", "Bb1", 0.75), (c_if, "Gm", "G1", 0.6)):
    boom(t, 0.4 * g); sub(root, t, 1.9, 0.9); pad(name, t, 2.0, 0.7 * g, 1200, 0.05); cello(root[:-1] + str(int(root[-1]) + 1), t, 1.8, 0.8 * g)
ost(["Dm", "Dm"], c_no + 0.4, c_yes, 0.34, 0.41, (0, 2, 4, 3), piano, 1)
ost(["Bb", "Bb"], c_yes + 0.4, c_if, 0.36, 0.41, (0, 2, 4, 3), piano, 1)
G = ["Dm", "Bb", "F", "C"]
t1 = like - 0.15
ost(G, t1, stop, 0.5, 0.205, (0, 2, 3, 4, 3, 2), piano, 1, 0.8)
spread(G, t1, stop, 0.75, cut=1500, attack=0.1, release=0.3)
for k, name in enumerate(G): cello(CHORD[name][0], t1 + k * (stop - t1) / 4, (stop - t1) / 4, 0.8)
for k in range(int((stop - t1) / 0.41)): kick(t1 + k * 0.41, 0.5 + 0.02 * k); brush(t1 + k * 0.41 + 0.205, 0.9)
riser(stop, 2.2, 0.7)
boom(stop, 0.5)
never, loads, throw3, rnd, lock3 = at("load", 4), at("load", 4, "loads"), at("load", 5), at("load", 5, "One"), first("lock")
for k, note in enumerate(("D3", "A3", "E4", "F4")): piano(note, never + 0.1 + 0.03 * k, 0.6, 0)
for k, note in enumerate(("D2", "Bb3", "D4", "F4")): piano(note, loads - 0.35 + 0.03 * k, 0.75, 0)
cello("D2", loads - 0.35, 3.0, 0.9); pad("Bbmaj7", loads - 0.35, 2.6, 0.5, 900, 0.3)
for k in range(int((first("tap") - throw3) / 0.78)): heart(throw3 + k * 0.78, 0.5 + 0.07 * k)
drone(throw3 - 0.3, first("tap") - throw3, 0.8, ("D1", "D2"), 300)
glass("A5", lock3, 1.8, 0.9); celesta("D6", lock3 + 0.02, 1.0); celesta("A6", lock3 + 0.1, 0.7); boom(lock3, 0.35)
for k in range(10): celesta(("D5", "E5", "F5", "A5")[k % 4], rnd + 0.15 + (k / 10) ** 0.8 * (lock3 - rnd - 0.2), 0.35 + 0.02 * k, 0.6 * np.sin(k))
one = first("tap")
boom(one, 0.75)
ost(["Dm", "Bb"], one + 0.4, S["safe"] - 0.3, 0.42, 0.205, (0, 3, 2, 4), piano, 1, 0.8)
spread(["Dm", "Bb"], one + 0.1, S["safe"] - 0.4, 0.5, cut=1100, attack=0.2)

# 4. Always the largest. A machine that has one idea.
s0, land, types = S["safe"], [e["t"] for e in seen("blow") if e["t"] > S["safe"]][0], [e["t"] for e in seen("type")]
end4, safest, never4 = beats["safe", 2][0] + beats["safe", 2][1]["duration"] + 1.0, at("safe", 2), at("safe", 2, "never")
pad("Dsus", s0 - 0.3, land - s0 + 1.8, 0.45, 800)
for k, note in enumerate(("D4", "G4", "A4", "D4", "G4", "A4")): piano(note, s0 + 0.2 + k * 0.7, 0.36)
begin = types[0]
drone(begin - 0.4, end4 - begin + 0.4, 1.0, ("D1", "Eb2", "D2"), 480)
for k in range(int((never4 - begin) / 0.42)):
    t = begin + k * 0.42; g = min(1.0, 0.25 + k * 0.045)
    tom(t, 0.5 * g, 0.2 * (-1) ** k); click(t + 0.21, g, 0.4); sub("D1", t, 0.3, 0.5 * g)
for k in range(10): cello(("D2", "Eb2", "D3", "Eb3", "A3", "Bb3", "D4", "Eb4", "A4", "Bb4")[k], begin + 1.2 + k * 0.62, never4 - begin - 1.2 - k * 0.62, 0.22 + 0.02 * k, 0.5 * np.sin(k), 0.8)
riser(never4, 2.6, 0.5)
glass("D6", never4, 2.6, 0.9); glass("Eb6", never4 + 0.2, 2.4, 0.7)
drone(never4, end4 - never4 + 1.6, 0.8, ("D1", "A1"), 240)

# 5. Cold, warm, hot.
h0, cold, coin, heat, roar, hot5 = S["heat"], first("frost"), at("heat", 1, "coin"), first("fire"), first("roar"), seen("tap")
ost(["Bbmaj7", "Gm9"], h0, cold - 0.2, 0.4, 0.5, (0, 2, 4, 3), piano, 1)
spread(["Bbmaj7", "Gm9"], h0 - 0.2, cold, 0.4, cut=900)
for t, note, p in ((cold, "E6", -0.5), (cold + 0.2, "F6", 0.5), (cold + 1.6, "B5", 0), (cold + 3.0, "E6", 0.4), (cold + 4.2, "F6", -0.4)): glass(note, t, 2.4, 0.8, p)
for k in range(12): celesta(("E6", "B6", "F6", "C7")[k % 4], cold + 0.3 + k * 0.33, 0.3, 0.7 * np.sin(k))
drone(cold, heat - cold, 0.5, ("E1", "B1"), 260)
h = heat - 0.2
for k, name in enumerate(("Dm", "Eb", "F", "Gm")):
    d = (roar + 1.2 - h) / 4; pad(name, h + k * d, d, 0.6 + 0.2 * k, 900 + 500 * k, 0.3); cello(CHORD[name][0], h + k * d, d, 0.7 + 0.15 * k); sub(CHORD[name][0][:-1] + str(int(CHORD[name][0][-1]) - 1), h + k * d, d, 0.7)
for k in range(int((roar + 1.2 - h) / 0.34)): tom(h + k * 0.34, 0.3 + 0.05 * k, 0.4 * np.sin(k)); tom(h + k * 0.34 + 0.17, 0.15 + 0.03 * k, -0.4 * np.sin(k)) if k > 6 else None
riser(roar + 1.2, 3.0, 0.8)
hotcut = at("heat", 3, "Almost") - 0.2
choir("Eb", roar + 1.0, hotcut - roar - 1.0, 0.8, 0.2)
boom(hotcut, 0.8)
for k in range(10): piano(("C#4", "G4", "Bb3", "F#4", "E4", "Ab3")[int(rng.integers(6))], hotcut + 0.4 + k * rng.uniform(0.2, 0.34), 0.3, rng.uniform(-0.6, 0.6))

# 6. The dark side, and the fence.
f0, dark6, galaxy, alone, tog, onein = S["fence"], seen("dark")[1]["t"], seen("stars")[1]["t"], first("alone"), first("swell"), at("fence", 3, "one")
drone(f0 - 0.4, galaxy - f0 + 1.2, 1.0, ("D1", "A1", "Eb2"), 300)
reverse(galaxy, 1.6, 0.9)
W = ["Fadd9", "Bbmaj7", "Gm9"]; most6 = at("fence", 1, "Most")
spread(W, galaxy, most6 + 0.6, 0.95, cut=2200, attack=0.7, release=0.6)
for k, name in enumerate(W): choir(name, galaxy + k * (most6 - galaxy) / 3, (most6 - galaxy) / 3, 0.55, 0.6); cello(CHORD[name][0], galaxy + k * (most6 - galaxy) / 3, (most6 - galaxy) / 3, 0.8, 0, 0.5)
for e in seen("star"): celesta(("F5", "A5", "C6", "E6", "G6", "A6")[e["note"] % 6], e["t"], 0.9, 0.7 * np.sin(e["note"]))
for k in range(22): celesta(("C6", "F6", "A6", "C7", "E7")[int(rng.integers(5))], galaxy + 0.4 + k * 0.2 + rng.uniform(0, 0.1), 0.2, rng.uniform(-0.9, 0.9))
# Deeper and deeper: one tone that goes down.
drone(most6 - 0.2, tog - most6 + 0.4, 0.75, ("D1", "A1", "D2"), 240); pad("Dm9", most6, 2.6, 0.5, 900, 0.8)
glass("A5", alone - 0.1, 3.2, 0.7); celesta("A6", alone + 0.05, 0.9); celesta("E6", at("fence", 2, "Once"), 0.8); celesta("D6", at("fence", 2, "billion"), 0.7)
riser(tog + 0.5, 1.3, 0.8)
win6, many6, six6 = at("fence", 3, "win"), at("fence", 4), at("fence", 4, "six")
for k, name in enumerate(("Bb", "F")): pad(name, win6 - 0.1 + k * 1.1, 1.6, 1.0, 2600, 0.15, 0.8); choir(name, win6 - 0.1 + k * 1.1, 1.4, 1.0, 0.25); cello(CHORD[name][0], win6 - 0.1 + k * 1.1, 1.3, 1.1, 0, 0.15); sub(CHORD[name][0][:-1] + "1", win6 - 0.1 + k * 1.1, 1.2, 0.9)
boom(win6 - 0.1, 0.8)
for e in seen("ten"): celesta(("D5", "E5", "F5", "G5", "A5", "Bb5", "C6", "D6", "E6", "F6")[int(e.get("note", 0))], e["t"], 0.9, -0.7 + 0.15 * int(e.get("note", 0)))
burn6 = first("burn"); celesta("A6", burn6, 1.4); celesta("D7", burn6 + 0.02, 1.0); glass("D6", burn6, 1.4, 0.9)
spread(["Dm9", "Gm9", "Bbmaj7"], many6 - 0.2, at("fence", 5) - 0.3, 0.7, cut=1500, attack=0.3); cello("D2", many6, 3.2, 0.8); cello("G1", many6 + 3.0, 2.6, 0.8); boom(six6, 0.4)
for k in range(int((six6 - many6 - 0.4) / 0.26)): kick(many6 + 0.4 + k * 0.26, 0.3 + 0.012 * k) if k % 2 == 0 else brush(many6 + 0.4 + k * 0.26, 0.7)
for e in seen("spark"): celesta(("A5", "C6", "D6", "F6", "A6")[e["note"] % 5], e["t"], 1.0, rng.uniform(-0.6, 0.6))
ticks = seen("tick"); shut6 = first("shut"); lock6 = seen("lock")[1]["t"]
drone(at("fence", 5) - 0.2, ticks[0]["t"] - at("fence", 5), 0.8, ("D1", "A1"), 260); riser(at("fence", 5, "fence") + 0.2, 1.0, 0.4)
scale = ["D4", "F4", "G4", "A4", "Bb4", "C5", "D5", "E5", "F5", "G5", "A5", "Bb5", "C6", "D6", "E6", "F6", "G6", "A6", "Bb6", "D7"]
for e in ticks: celesta(scale[e["note"]], e["t"], 1.1 if e["note"] < 2 else 0.75, 0.5 * np.sin(e["note"])); 
for e in ticks[:3]: boom(e["t"], 0.25); sub("D2", e["t"], 0.5, 0.6)
t_a, t_b = ticks[0]["t"], shut6
spread(["Dm", "Bb", "Gm", "A"], t_a, t_b, 0.6, cut=1200, attack=0.2)
for k in range(int((t_b - t_a) / 0.4)): kick(t_a + k * 0.4, 0.35 + 0.03 * k)
riser(lock6, 1.4, 0.6)
boom(lock6, 0.9)
tw = at("fence", 6)
pad("F", tw - 0.1, 2.6, 0.9, 2000, 0.1); choir("F", tw, 2.2, 0.5, 0.3); cello("F2", tw, 2.4, 0.9)
for k, note in enumerate(("F5", "A5", "C6", "F6")): celesta(note, tw + 0.1 + k * 0.16, 0.9)

# 7. One throw.
same = [e["t"] for e in seen("same")]; edge, split, land7, wall = first("edge"), first("split"), first("boom"), first("wall")
q0 = S["turn"]
drone(q0 - 0.4, edge - q0, 0.8, ("D1", "A1", "D2"), 320)
for k, (t, note) in enumerate(zip(same, ("D4", "E4", "F4", "A4"))): piano(note, t, 0.7); piano(note[:-1] + "3", t, 0.5); boom(t, 0.22); tom(t, 0.5); celesta(note[:-1] + "6", t, 0.6)
for k in range(int((edge - 1.2 - q0) / 0.92)): heart(q0 + 0.1 + k * 0.92, 0.45 + 0.03 * k)
riser(edge - 0.02, 2.4, 0.9)
# Then nothing but one glass that rings.
glass("A6", edge, split - edge - 0.6, 0.5); glass("D6", edge + 0.3, split - edge - 0.9, 0.28, 0.3)
reverse(land7, 0.6, 0.8)
boom(land7, 2.0, 5.0); boom(land7 + 0.004, 0.9, 3.0)
# Two songs at the same time: what is warm on the left, what is cold on the right.
L = [("F3", 0), ("C4", 0.5), ("F4", 1.0), ("A4", 1.5), ("G4", 2.0), ("A4", 2.5), ("C5", 3.0)]
two, q = at("turn", 2), land7 + 0.9
bar = (two - 0.4 - q) / 4
for k, (warm, cold7) in enumerate((("F", "Dm"), ("C", "Gm"), ("Bb", "Eb"), ("F", "A"))):
    for j, i in enumerate((0, 2, 3, 4, 3, 2)):
        a = CHORD[warm][i]; b = CHORD[cold7][i]
        piano(a[:-1] + str(int(a[-1]) + 1), q + k * bar + j * bar / 6, 0.5 if k < 2 else 0.3, -0.75)
        piano(b[:-1] + str(int(b[-1]) + 1), q + k * bar + (j + 0.5) * bar / 6, 0.24 if k < 2 else 0.5, 0.75)
    cello(CHORD[warm][0], q + k * bar, bar, 0.75 if k < 2 else 0.5, -0.5, 0.2); cello(CHORD[cold7][0], q + k * bar, bar, 0.45 if k < 2 else 0.85, 0.5, 0.2)
    sub(CHORD[cold7][0][:-1] + "1", q + k * bar, bar, 0.5)
pad("Dm9", two - 0.4, wall - two + 0.4, 0.5, 900, 0.3)
for k, note in enumerate(("D4", "A4", "E5")): piano(note, two + 0.1 + k * 0.5, 0.5)
every7 = at("turn", 2, "Every")
pad("Bbmaj7", every7 - 0.2, 2.4, 0.6, 1300, 0.2)
for k in range(15): celesta(("D5", "F5", "A5", "C6", "D6", "F6", "A6")[k % 7], every7 + k * 0.103, 0.55 + 0.02 * k, -0.75 if k % 2 else 0.75)
end7 = S["again"] - 0.4
R = ["Bb", "F", "C", "Dm", "Bb", "Dm"]; d = (end7 - wall) / 6
for k, name in enumerate(R):
    g = min(1.0, 0.45 + 0.16 * k)
    pad(name, wall + k * d, d, 1.05 * g, 1200 + 420 * k, 0.15, 0.5); choir(name, wall + k * d, d, 0.8 * g, 0.2); cello(CHORD[name][0], wall + k * d, d, 1.1 * g, 0, 0.15); sub(CHORD[name][0][:-1] + "1", wall + k * d, d, 0.9 * g); boom(wall + k * d, 0.2 + 0.07 * k)
    for j in range(8): tom(wall + (k + j / 8) * d, (0.2 + 0.07 * k) * (1 if j % 2 == 0 else 0.6), 0.5 * np.sin(j))
ost(R, wall, end7, 0.5, 0.155, (0, 2, 4, 3, 2, 4), celesta, 2, 0.8)
for e in seen("window")[::3]: celesta(("F6", "A6", "C7")[e["note"]], e["t"], 0.22 * e["power"], rng.uniform(-0.9, 0.9))

# 8. It rolled again.
a0, mind, rolled, final = S["again"], at("again", 1), at("again", 2), first("final")
for e in [e for e in seen("tap") if e["t"] > a0]: tom(e["t"], 0.6); piano("D3", e["t"], 0.5)
spread(["Dm", "Gm9"], a0 - 0.2, mind - 0.4, 0.45, cut=900, attack=0.4)
for k, note in enumerate(("D3", "A3", "D4", "F4")): piano(note, mind + 0.05 + 0.03 * k, 0.55)
for k, note in enumerate(("Bb2", "F3", "D4", "A4")): piano(note, rolled + 0.05 + 0.03 * k, 0.7)
for k, note in enumerate(("D5", "A5", "F5", "E5")): celesta(note, mind + 0.2 + k * 0.42, 0.6, 0.4 * np.sin(k))
cello("D2", mind, rolled - mind, 0.7); cello("Bb1", rolled, final - rolled, 1.0); pad("Bbmaj7", rolled, final - rolled - 0.2, 0.7, 1200, 0.3, 0.2)
riser(final - 0.02, 2.2, 1.0)
boom(final, 0.8, 4.0)
drone(final + 0.1, TOTAL - final, 0.5, ("D1", "D2", "A2"), 400)
for k, note in enumerate(("D5", "A5", "D6", "F#6")): celesta(note, final + 0.85 + k * 0.2, 0.8, -0.3 + 0.2 * k)
pad("D", final + 0.8, TOTAL - final - 2.0, 0.6, 1500, 0.8, 1.6)

# ── What the picture does ───────────────────────────────────────────────────

def knock(g, heavy=1.0, seconds=1.5):
    """A heavy thing on glass: a low blow, the plate that answers, and a hard edge."""
    s = T(seconds)
    low = np.tanh(1.7 * np.sin(2 * np.pi * np.cumsum(46 + 70 * np.exp(-s * 26)) / RATE)) * np.exp(-s * 6.5) * heavy
    plate = sum(a * np.sin(2 * np.pi * f * s + rng.uniform(0, 6)) * np.exp(-s * d) for f, a, d in ((212, 0.5, 13), (365, 0.42, 16), (587, 0.34, 20), (905, 0.24, 26), (1480, 0.16, 34), (2310, 0.1, 46), (3600, 0.06, 60)))
    edge_ = band(len(s), 1800, 9000) * np.exp(-s * 170) * 0.5
    return (low * 0.9 + plate * 0.55 + edge_) * g


def tap(g, pitch=1.0):
    s = T(0.4)
    w = 0.7 * np.sin(2 * np.pi * np.cumsum(70 * pitch + 110 * np.exp(-s * 45)) / RATE) * np.exp(-s * 18)
    w += sum(a * np.sin(2 * np.pi * f * pitch * s) * np.exp(-s * d) for f, a, d in ((430, 0.3, 34), (780, 0.24, 42), (1320, 0.18, 56), (2250, 0.1, 80)))
    w += band(len(s), 2200, 9500) * np.exp(-s * 240) * 0.4
    return w * g


for e in seen("blow"): sound(e["t"], knock(0.9 * e["power"] ** 0.75, 0.6 + 0.6 * e["power"]), 1.0, 0.35)
for e in seen("land"): sound(e["t"], knock(0.55, 1.2, 2.0), 1.0, 0.5)
for e in seen("far"): sound(e["t"], lowpass(knock(0.42 * e["power"], 0.7), 2400), 1.0, 0.5)
for e in seen("lamp"):
    s = T(0.16); sound(e["t"], (band(len(s), 900, 5200) * np.exp(-s * 80) + 0.5 * np.sin(2 * np.pi * 180 * s) * np.exp(-s * 50)) * 0.12 * e["power"], 1.0, 0.4)
for e in seen("lift"):
    s = T(0.8); sound(e["t"], band(len(s), 180, 1500) * np.sin(np.pi * np.clip(s / 0.8, 0, 1)) ** 2 * 0.1 * e["power"], 1.0, 0.2)
for e in seen("fallin"):
    s = T(0.5); u = s / 0.5; sound(e["t"] - 0.05, band(len(s), 300, 2600) * u ** 2 * (1 - u) ** 0.3 * 0.3 * e["power"], 1.0, 0.2)
for e in seen("dive") + seen("shut"):
    s = T(1.1); u = s / 1.1; sound(e["t"] - 0.5, band(len(s), 120, 1600) * np.sin(np.pi * u) ** 2 * 0.22, 1.0, 0.3)
for e in seen("cut"):
    # Stone on a wheel, sparks, and then the hiss of a hot face.
    d = 0.75 if e["note"] < 3 else 0.28
    s = T(d + 0.5); env = np.clip(s / 0.05, 0, 1) * np.where(s < d, 1, np.exp(-(s - d) * 9))
    w = (band(len(s), 1400, 5200) * (0.6 + 0.4 * np.sin(2 * np.pi * 47 * s + 3 * np.sin(2 * np.pi * 5 * s))) + 0.6 * band(len(s), 300, 900) + 0.3 * np.sin(2 * np.pi * (1850 + 90 * np.sin(2 * np.pi * 6 * s)) * s)) * env
    if e["note"] < 14: sound(e["t"], w * 0.13 * e["power"], 1.0, 0.25)
    sound(e["t"] + d, tap(0.3 * e["power"], 0.8 + 0.02 * (e["note"] % 20)), 1.0, 0.3)
for e in seen("spin"):
    # A light that runs around a ring, and slows down: a tick for each piece of the ring that it goes through.
    d = e["power"]
    for k in range(60):
        u = 1 - (1 - (k / 60)) ** 0.4; sound(e["t"] + d * u, tap(0.05 + 0.05 * u, 2.4 - 0.6 * u), 1.0, 0.25)
    s = T(d); u = s / d; sound(e["t"], np.sin(2 * np.pi * np.cumsum(1500 - 900 * u ** 0.5) / RATE) * (1 - u) ** 0.7 * np.clip(u / 0.05, 0, 1) * 0.03, 1.0, 0.6)
for e in seen("key"): sound(e["t"], tap(0.14, 2.0 + 0.5 * rng.uniform()), 1.0, 0.12)
for e in seen("throwtick"): sound(e["t"], tap(0.11 * e["power"] * 2, 1.5 + 0.03 * (e["note"] % 12)), 1.0, 0.2)
for e in seen("spark") + seen("ten"): sound(e["t"], tap(0.16 * e["power"], 1.9 + 0.02 * int(e.get("note", 0))), 1.0, 0.35)
for e in seen("burn"):
    s = T(1.4); sound(e["t"], band(len(s), 2000, 9000) * np.exp(-s * 4) * 0.16 + np.sin(2 * np.pi * 220 * s) * np.exp(-s * 5) * 0.12, 1.0, 0.6)
for e in seen("closing"):
    s = T(1.2); u = s / 1.2; sound(e["t"], (band(len(s), 500, 3000) * 0.5 + np.sin(2 * np.pi * np.cumsum(180 + 260 * u) / RATE)) * np.sin(np.pi * u) ** 2 * 0.06, 1.0, 0.5)
for e in seen("lock"): sound(e["t"], tap(0.45 * e["power"], 0.7) + 0, 1.0, 0.5); sound(e["t"] + 0.06, tap(0.3 * e["power"], 1.1), 1.0, 0.5)
for e in seen("tap"): sound(e["t"], tap(0.34 * e["power"], 0.92 + 0.02 * (e.get("note", 0) % 7)) , 1.0, 0.3)
for e in seen("tapcold"): sound(e["t"], tap(0.21, 1.35 + 0.02 * (e["note"] % 7)), 1.0, 0.45)
last = -1.0
for k, e in enumerate(seen("type")):
    gap = e["t"] - last
    if gap < 0.011: continue
    sound(e["t"], tap(0.30 * min(1.0, 0.28 + gap * 2.2), 0.86 + 0.05 * (k % 7 == 0) + 0.015 * rng.normal()), 1.0, 0.14)
    last = e["t"]
for e in seen("coin"):
    s = T(1.1); f = 1900 if e["note"] == 0 else 2150
    ring = sum(a * np.sin(2 * np.pi * f * r * s) * np.exp(-s * d) for r, a, d in ((1, 1, 6), (1.51, 0.6, 8), (2.32, 0.4, 11), (3.1, 0.2, 16)))
    sound(e["t"], ring * 0.13 + np.pad(tap(0.5, 1.3), (0, len(s) - len(T(0.4)))), 1.0, 0.4)
for e in seen("frost"):
    s = T(3.6); w = np.zeros(len(s))
    for k in range(70):
        a = int(rng.uniform(0, 2.9) * RATE); q = T(0.05); w[a:a + len(q)] += band(len(q), 3500, 14000) * np.exp(-q * 160) * rng.uniform(0.2, 1)
    sound(e["t"], w * 0.2, 1.0, 0.5)
for e in seen("fire") + seen("roar"):
    d = 4.6 if e["kind"] == "fire" else 2.2
    s = T(d); u = s / d
    w = lowpass(rng.normal(size=len(s)), 420) * 1.6 + 0.35 * band(len(s), 600, 2800) * (0.6 + 0.4 * uniform_filter1d(rng.normal(size=len(s)), 900) * 12)
    sound(e["t"] - 0.1, fade(w * (u if e["kind"] == "fire" else 1) * 0.12, 0.2, 0.5), 1.0, 0.25)
for e in seen("read"):
    s = T(1.3); u = s / 1.3; sound(e["t"], np.sin(2 * np.pi * np.cumsum(420 + 900 * u) / RATE) * np.sin(np.pi * u) ** 2 * 0.05 * e["power"], 1.0, 0.8)
for e in seen("knob"): [sound(e["t"] + 0.1 * k, tap(0.16, 2.0), 1.0, 0.2) for k in range(3)]
for e in seen("edge"):
    # The edge on the glass: hardly more than a touch, and the glass rings on.
    s = T(3.4); w = sum(a * np.sin(2 * np.pi * f * s) * np.exp(-s * d) for f, a, d in ((1760, 1, 1.1), (3522, 0.4, 1.7), (2637, 0.25, 1.4), (5280, 0.15, 2.6)))
    sound(e["t"], w * 0.11 + np.pad(tap(0.34, 1.5), (0, len(s) - len(T(0.4)))), 1.0, 0.7)
for e in seen("split"):
    s = T(0.7); u = s / 0.7; sound(e["t"], (lowpass(rng.normal(size=len(s)), 300) + 0.3 * band(len(s), 200, 900)) * u ** 2 * 0.16, 1.0, 0.2)
for e in seen("boom"): sound(e["t"], knock(1.7, 1.5, 2.8), 1.0, 0.7); sound(e["t"] + 0.006, knock(1.1, 1.1, 2.2), 1.0, 0.7)
for e in seen("final"): sound(e["t"], knock(0.95, 1.2, 2.4), 1.0, 0.6)
for e in seen("tick"): sound(e["t"], tap(0.22, 1.7 + 0.04 * e["note"]), 1.0, 0.25)
for e in seen("window")[::2]: sound(e["t"], tap(0.05 * e["power"], 2.2 + 0.2 * e["note"]), 1.0, 0.4)

# ── The desk ────────────────────────────────────────────────────────────────

n = int(3.6 * RATE); s = np.arange(n) / RATE
hall = np.zeros((N, 2), np.float32)
for side in range(2):
    ir = rng.normal(size=n) * np.exp(-s * 1.7) * np.clip(s / 0.03, 0, 1)
    ir = 0.6 * sosfilt(butter(2, [160, 2200], "band", fs=RATE, output="sos"), ir) + 0.4 * sosfilt(butter(1, [350, 7000], "band", fs=RATE, output="sos"), ir) * np.exp(-s * 2.2)
    for d, g in ((0.019, 0.9), (0.031, 0.7), (0.047, 0.6), (0.063, 0.5)): ir[int((d + 0.004 * side) * RATE)] += g * 8 * (-1) ** side
    hall[:, side] = fftconvolve(SEND[:, side], ir / np.sqrt(np.sum(ir ** 2)), mode="full")[:N]
room = rng.normal(size=int(1.6 * RATE)) * np.exp(-T(1.6) * 4.2); room = sosfilt(butter(2, [180, 4200], "band", fs=RATE, output="sos"), room)
ehall = fftconvolve(EHALL, room / np.sqrt(np.sum(room ** 2)), mode="full")[:N]


def squeeze(x, ratio, percentile, fast=0.012, slow=0.16):
    level = np.sqrt(np.maximum(0, uniform_filter1d(np.mean(np.square(x, dtype=np.float64), axis=1), int(fast * RATE)))) + 1e-9
    threshold = np.percentile(level[level > 1e-4], percentile)
    return x * uniform_filter1d(np.minimum(1.0, (threshold / level) ** (1 - 1 / ratio)), int(slow * RATE))[:, None]


LEVEL = {"pad": 0.62, "keys": 1.25, "bass": 0.8, "drum": 0.85, "string": 1.0, "glass": 1.15, "fx": 0.85}
mix = sum(TRACKS[k] * LEVEL[k] for k in TRACKS) + 0.42 * hall
low = sosfiltfilt(butter(2, 120, "low", fs=RATE, output="sos"), mix, axis=0)
mix = mix - low + low.mean(axis=1)[:, None]
mix = sosfilt(butter(2, 27, "high", fs=RATE, output="sos"), mix, axis=0)
# The quiet parts come up, so that the room never goes away under the voice: a hand on the fader, as loud as an ear
# hears it, over some seconds. It does not touch the silence before the turn, nor the one after "Then it stops."
def ear(x):
    b1, a1 = [1.53512485958697, -2.69169619938640, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1, -2, 1], [1, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)
mix = squeeze(mix, 1.8, 45, 0.08, 0.7)
mix /= np.percentile(np.abs(mix), 99.9)
power = uniform_filter1d((ear(mix) ** 2).sum(axis=1), int(2.2 * RATE))
loud = -0.691 + 10 * np.log10(power + 1e-12)
aim = np.percentile(loud, 72)
hand = uniform_filter1d(np.clip(aim - loud, -4.0, 9.0), int(2.0 * RATE))
free = np.maximum.reduce([np.minimum(np.clip((np.arange(N) / RATE - a) / 0.3, 0, 1), np.clip((b - np.arange(N) / RATE) / 0.3, 0, 1)) for a, b in ((edge - 0.6, land7 + 0.05), (stop + 0.3, never), (at("turn", 1, "throw") + 0.6, land7 + 0.05))])
mix = mix * (10 ** (hand * (1 - free) / 20))[:, None]
# The fader goes up where the picture speaks and the voice does not.
t_ = np.arange(N) / RATE; ride = np.zeros(N)
for a, b, gain, rise, fall in (
    (0.0, 0.7, 5.0, 0.2, 0.8), (yes + 0.3, yes + 0.7, 5.0, 0.2, 0.8), (no + 0.3, no + 0.9, 5.0, 0.2, 0.8), (thrown + 0.4, S["table"] - 0.2, 8.0, 0.3, 0.9), (rain + 0.1, who - 0.5, 7.0, 0.05, 0.8), (at("load", 4, "die") + 0.4, throw3 - 0.3, 5.0, 0.3, 0.6), (one, one + 0.2, 4.0, 0.05, 0.8),
    (at("load", 6, "again", 1) + 0.3, S["safe"] - 0.3, 7.0, 0.2, 0.6), (begin + 0.6, safest - 0.7, 10.0, 1.4, 1.2), (never4 + 1.0, S["heat"] - 0.4, 4.0, 0.3, 0.6), (hotcut + 1.0, S["fence"] - 0.9, 8.0, 0.3, 1.0), (galaxy - 0.6, galaxy + 0.1, 6.0, 0.4, 0.8), (at("fence", 1, "impossible") + 0.5, alone - 0.2, 4.0, 0.2, 0.5), (rain, rain + 1.4, 9.0, 0.1, 0.8), (burn6, burn6 + 0.6, 5.0, 0.05, 0.6),
    (land7, land7 + 0.9, 13.0, 0.01, 0.6), (land7 + 1.0, two - 0.7, 10.0, 0.4, 1.2), (two + 1.6, wall - 0.2, 5.0, 0.3, 0.6), (at("turn", 3, "thing") + 0.3, end7, 13.0, 0.8, 0.7), (onein + 0.5, onein + 1.2, 6.0, 0.2, 0.8), (lock6 + 0.1, tw - 0.1, 6.0, 0.1, 0.4), (tw + 0.9, S["turn"] - 0.5, 7.0, 0.3, 0.6), (rolled + 1.0, final, 6.0, 0.3, 0.3), (final, TOTAL, 3.0, 0.02, 1.0),
):
    ride = np.maximum(ride, 0.55 * gain * np.minimum(np.clip((t_ - a) / rise, 0, 1), np.clip((b + fall - t_) / fall, 0, 1)) ** 1.4 * ((t_ >= a) & (t_ <= b + fall)))
# And almost out, so that the glass rings alone.
hush = np.minimum(np.clip((t_ - edge + 0.05) / 0.06, 0, 1), np.clip((split + 0.1 - t_) / 0.25, 0, 1))
# Nothing at all after "Then it stops."
hush2 = np.minimum(np.clip((t_ - stop - 0.7) / 0.25, 0, 1), np.clip((never - 0.1 - t_) / 0.15, 0, 1))
mix = mix * (10 ** ((ride - 9 * hush - 16 * hush2) / 20))[:, None]
mix = squeeze(mix, 1.5, 88, 0.03, 0.3)
level = np.percentile(np.abs(mix), 99.9)
mix = np.tanh(mix / level * 0.8) / np.tanh(0.8) * 0.72
mix = mix[: int(TOTAL * RATE)]
end = int(1.0 * RATE); mix[-end:] *= np.cos(np.linspace(0, np.pi / 2, end))[:, None] ** 2
mix *= 0.89 / max(0.89, np.abs(mix).max())
sf.write(ROOT / "assets" / "score.wav", mix.astype(np.float32), RATE, subtype="PCM_24")
fx = EFFECT + 0.5 * ehall
fx = sosfilt(butter(2, 32, "high", fs=RATE, output="sos"), fx)[: int(TOTAL * RATE)]
fx = np.tanh(fx * 0.9) / 0.9
fx[-end:] *= np.cos(np.linspace(0, np.pi / 2, end)) ** 2
fx *= 0.9 / max(0.9, np.abs(fx).max())
sf.write(ROOT / "assets" / "effects.wav", fx.astype(np.float32), RATE, subtype="PCM_24")
db = lambda x: 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-9)
print(f"score.wav {TOTAL:.2f} s, peak {np.abs(mix).max():.3f}, RMS {db(mix):.1f} dB. effects.wav peak {np.abs(fx).max():.3f}, RMS {db(fx):.1f} dB")
keys = list(S)
for k, name in enumerate(keys):
    a, b = int(S[name] * RATE), int((S[keys[k + 1]] if k + 1 < len(keys) else TOTAL) * RATE)
    print(f"  {name:7s} {S[name]:6.1f} s  music {db(mix[a:b]):6.1f}  effects {db(fx[a:b]):6.1f}   " + " ".join(f"{q} {db(TRACKS[q][a:b]):.0f}" for q in TRACKS))
