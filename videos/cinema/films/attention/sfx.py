# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy"]
# ///
"""The sounds of the things in the film, made from numbers. Run: uv run sfx.py. It writes assets/sfx/*.wav and the list in film.json."""
import json, pathlib, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
HERE = pathlib.Path(__file__).parent
OUT = HERE / 'assets' / 'sfx'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.RandomState(7)
t_ = lambda s: np.arange(int(s * SR)) / SR
def band(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def low(x, hi, order=2): return sosfilt(butter(order, hi, 'lowpass', fs=SR, output='sos'), x)
def high(x, lo, order=2): return sosfilt(butter(order, lo, 'highpass', fs=SR, output='sos'), x)
def room(x, seconds=1.8, wet=0.3, bright=5200):
    n = int(seconds * SR); tail = rng.randn(n) * np.exp(-np.arange(n) / SR * 6.9 / seconds); tail = low(tail, bright); tail[:int(0.012 * SR)] = 0
    tail /= np.sqrt((tail ** 2).sum())
    y = np.concatenate([x, np.zeros(n)]); w = fftconvolve(y, tail)[:len(y)]
    return y + w * wet
def save(name, x, peak=0.8):
    x = np.asarray(x, float); n = min(len(x), int(0.004 * SR)); x[:n] *= np.linspace(0, 1, n); m = min(len(x), int(0.03 * SR)); x[-m:] *= np.linspace(1, 0, m)
    x = x / np.abs(x).max() * peak
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def glide(f, seconds):
    """A phase that follows the frequency f(u)."""
    t = t_(seconds); return 2 * np.pi * np.cumsum(f(t / seconds)) / SR
def grains(seconds, count, make, shape=lambda u: 1.0, start=lambda r: r):
    x = np.zeros(int((seconds + 1.2) * SR))
    for _ in range(count):
        u = start(rng.rand()); g = make(); i = int(u * seconds * SR); x[i:i + len(g)] += g[:len(x) - i] * shape(u) * (0.4 + 0.6 * rng.rand())
    return x

# A small thing of glass that is touched by light.
def glass(f, seconds=1.3, bright=1.0):
    t = t_(seconds); x = np.zeros_like(t)
    for k, (r, a, d) in enumerate([(1, 1, 3.2), (2.003, 0.35 * bright, 5), (2.76, 0.22 * bright, 7), (5.4, 0.1 * bright, 11), (8.9, 0.05 * bright, 16)]):
        x += a * np.sin(2 * np.pi * f * r * t + k) * np.exp(-t * d)
    x[:int(0.003 * SR)] += rng.randn(int(0.003 * SR)) * 0.2
    return x
# The notes of D minor, one for each stone. The word "it" has none: the light goes up there.
NOTES = [293.66, 349.23, 293.66, 440.0, 392.0, 349.23, 523.25, 440.0, None, 392.0, 440.0, 587.33]
for k, f in enumerate(NOTES):
    if f: save(f'stone{k}', room(glass(f), 1.6, 0.35), 0.7)
save('wide', room(np.concatenate([glass(440.0, 2.0)]) + np.pad(glass(659.26, 1.96), (int(0.04 * SR), 0))[:int(2.0 * SR)], 2.2, 0.4), 0.8)

# A light that takes off, and one that goes a long way.
def whoosh(seconds, f0, f1, peak=0.55, tone=0.25):
    t = t_(seconds); u = t / seconds; env = np.sin(np.pi * u ** peak) ** 1.6; n = rng.randn(len(t)); x = np.zeros_like(t)
    for k in range(12):
        c = f0 * (f1 / f0) ** (k / 11); w = np.exp(-((u - k / 11) / 0.13) ** 2); x += band(n, c * 0.75, min(c * 1.4, 20000)) * w
    x = x / np.abs(x).max()
    ph = glide(lambda v: 600 * (2.2 ** np.sin(v * np.pi)), seconds)
    return (x + tone * np.sin(ph) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t))) * env
save('takeoff', room(whoosh(1.5, 500, 4200), 1.4, 0.25), 0.7)
save('leap', room(whoosh(1.15, 420, 3000, 0.7), 1.6, 0.3), 0.8)
save('land', room(glass(293.66, 2.0, 0.5) * 0.7 + np.sin(glide(lambda u: 70 * (1 - 0.35 * u), 2.0)) * np.exp(-t_(2.0) * 5), 2.4, 0.4), 0.85)

# Frame one: the lights land on the stone.
x = grains(0.9, 34, lambda: glass(rng.choice([587.33, 698.46, 880.0, 1046.5, 1174.66, 1396.9]), 0.5, 0.8) * 0.5, lambda u: 1 - 0.75 * u, lambda r: r ** 1.8)
x[:int(1.2 * SR)] += 0.9 * np.sin(glide(lambda u: 146.83 * (1 - 0.02 * u), 1.2)) * np.exp(-t_(1.2) * 3.2) + 0.5 * glass(587.33, 1.2, 0.8)
save('land_first', room(x, 1.8, 0.35), 0.8)
# Stone: a word that crumbles, and a word that is cut.
pebble = lambda: (lambda n, f: band(rng.randn(n), f, f * 2.2) * np.exp(-np.arange(n) / n * 6))(int(SR * (0.006 + 0.03 * rng.rand())), 500 + 3200 * rng.rand())
save('crumble', room(grains(1.0, 240, pebble, lambda u: 1 - 0.5 * u, lambda r: r ** 0.8) + np.pad(low(rng.randn(int(SR)), 260) * np.sin(np.pi * np.linspace(0, 1, SR)) * 2, (0, int(1.2 * SR))), 0.9, 0.18), 0.75)
hit = lambda f: (band(rng.randn(int(0.12 * SR)), 900, 6000) * np.exp(-t_(0.12) * 70) + 0.5 * sum(np.sin(2 * np.pi * f * r * t_(0.12)) * np.exp(-t_(0.12) * 40) for r in (1, 2.7, 4.3)))
x = np.zeros(int(0.9 * SR))
for k, at in enumerate([0.0, 0.13, 0.24, 0.36]):
    h = hit(1500 + 130 * k); i = int(at * SR); x[i:i + len(h)] += h * (0.6 + 0.4 * (k == 3))
save('carve', room(x, 1.1, 0.25), 0.8)

# Twenty-five lights that go out.
tick = lambda: (lambda f: np.sin(2 * np.pi * f * t_(0.35) * (1 - 0.35 * t_(0.35))) * np.exp(-t_(0.35) * 16))(1400 - 900 * rng.rand())
save('dieout', room(grains(1.1, 26, tick, lambda u: 1 - 0.4 * u), 1.8, 0.35), 0.6)
# Sixty that rise.
up = lambda: (lambda f: np.sin(glide(lambda u: f * (1 + 0.6 * u), 0.5)) * np.sin(np.pi * np.linspace(0, 1, int(0.5 * SR))) ** 2)(500 + 1100 * rng.rand())
save('rise', room(grains(2.2, 60, up), 1.8, 0.35), 0.5)

# The question: one deep call that runs out over the turf.
t = t_(2.6); call = np.sin(glide(lambda u: 196 * (1 - 0.06 * u), 2.6)) * np.exp(-t * 1.6) + 0.5 * np.sin(glide(lambda u: 392 * (1 - 0.06 * u), 2.6)) * np.exp(-t * 2.4) + 0.25 * np.sin(glide(lambda u: 587, 2.6)) * np.exp(-t * 3.4)
run = high(low(rng.randn(len(t)), 2400), 300) * np.exp(-((t - 0.65) / 0.5) ** 2) * 0.35
save('question', room(call * np.minimum(1, t / 0.02) + run, 3.0, 0.5), 0.85)
# The answer of the stones: a chord of glass, one after the other.
x = np.zeros(int(2.2 * SR))
for k, f in enumerate([293.66, 349.23, 440.0, 523.25, 659.26, 880.0]):
    g = glass(f, 1.6, 0.6); i = int(0.045 * k * SR); x[i:i + len(g)] += g[:len(x) - i] * 0.7
save('answer', room(x, 2.4, 0.45), 0.6)
# A label that is read: eight ticks, high for a mark that is up and low for one that is down.
x = np.zeros(int(1.4 * SR))
for k, f in enumerate([880, 660, 988, 880, 932, 620, 660, 784]):
    g = glass(f, 0.5, 1.4) * 0.8; i = int((0.1 + k * 0.125) * SR); x[i:i + len(g)] += g[:len(x) - i]
save('label', room(x, 1.0, 0.25), 0.5)
# The question is laid on the label: where they agree it sings, and where they do not it is dull.
x = sum(glass(f, 1.8, 0.4) for f in (293.66, 440.0, 587.33, 880.0)); save('agree', room(x * np.minimum(1, t_(1.8) / 0.12), 2.2, 0.5), 0.8)
save('disagree', room(low(sum(np.sin(2 * np.pi * f * t_(0.9)) for f in (110, 116.5)) * np.exp(-t_(0.9) * 6), 500), 0.8, 0.2), 0.7)
# The lights: they come out, they go all together, they cross, and they come home.
dart = lambda: whoosh(0.35 + 0.4 * rng.rand(), 900 + 900 * rng.rand(), 3000 + 4000 * rng.rand(), 0.6, 0.35)
save('out', room(grains(1.0, 40, up, lambda u: 1 - 0.3 * u), 1.4, 0.3), 0.5)
save('swarm', room(grains(1.2, 46, dart, lambda u: 1 - 0.5 * u, lambda r: r ** 1.4), 1.6, 0.3), 0.8)
save('cross', room(grains(1.5, 80, dart, lambda u: 0.5 + np.sin(np.pi * u), lambda r: r) + 1.2 * np.pad(whoosh(1.9, 200, 1800, 0.8, 0.0), (0, int(0.8 * SR))), 1.8, 0.3), 0.9)
few = lambda: whoosh(0.3 + 0.3 * rng.rand(), 900 + 900 * rng.rand(), 3000 + 3000 * rng.rand(), 0.6, 0.3) * 0.8
save('few', room(grains(0.6, 10, few), 1.2, 0.3), 0.55)
drop = lambda: glass(rng.choice([587.33, 698.46, 880.0, 1046.5, 1174.66]), 0.5, 0.6) * 0.6
save('home', room(grains(2.4, 60, drop, lambda u: 0.35 + 0.65 * u) + 0.0, 2.2, 0.4), 0.55)
save('mud', room(low(sum(np.sin(2 * np.pi * f * t_(1.8) + k) for k, f in enumerate((98, 103.8, 146.8, 155.6, 185))) * np.exp(-t_(1.8) * 2.2) * np.minimum(1, t_(1.8) / 0.04), 620), 1.6, 0.3), 0.8)
# A stone tugs at the lights: a string that is pulled, and slips.
t = t_(0.5); x = np.zeros_like(t)
ph = glide(lambda u: 150 + 120 * np.sin(np.pi * np.minimum(1, u * 1.5)), 0.5)
save('tug', room((2 * ((ph / 6.283) % 1) - 1) * 0.25 * np.sin(np.pi * np.linspace(0, 1, len(t))) ** 1.5 + whoosh(0.5, 500, 2600, 0.5, 0.2)[:len(t)] * 0.8, 1.0, 0.25), 0.7)
# The blue runs up into the dot, and the dot goes out.
t = t_(1.5); x = sum(np.sin(glide(lambda u, f=f: f * (1 + 0.5 * u * u), 1.5)) / (1 + i) for i, f in enumerate((220.0, 329.6, 440.0, 659.3))) * np.minimum(1, t / 0.2) * np.linspace(1, 0.5, len(t))
save('drain', room(low(x, 2400) + grains(1.1, 30, lambda: glass(rng.choice([587.33, 698.46, 880.0, 1046.5]), 0.3, 0.5) * 0.4)[:len(t)], 0.8, 0.2), 0.6)
n = int(0.35 * SR); save('snuff', band(rng.randn(n), 300, 2600) * np.exp(-np.arange(n) / SR * 16) + 0.4 * np.sin(glide(lambda u: 180 * (1 - 0.6 * u), 0.35)) * np.exp(-t_(0.35) * 12), 0.6)
# The turn: everything at once.
t = t_(4.0); boom = np.sin(glide(lambda u: 64 * np.exp(-u * 1.1) + 30, 4.0)) * np.exp(-t * 1.5); air = high(rng.randn(len(t)), 2500) * np.exp(-t * 3) * 0.16
save('all', room(boom + air + np.pad(sum(glass(f, 3.0, 0.8) for f in (293.66, 440, 587.33, 698.46, 880, 1174.66)) * 0.16, (0, SR)), 3.4, 0.45), 0.95)
# After the number: the whole plain answers.
t = t_(2.6); x = np.zeros_like(t)
for f in (73.42, 146.83, 220.0, 293.66, 349.23, 440.0, 587.33, 698.46):
    for d in (-0.35, 0.0, 0.4): x += (2 * ((f * (1 + d / 100) * t) % 1) - 1) / (1 + f / 260)
save('bloom', room(low(x, 2600) * np.minimum(1, t / 0.18) * np.exp(-t * 0.9) , 3.2, 0.5), 0.9)
# Circle after circle lights up, far away.
save('plain', room(grains(2.6, 120, lambda: glass(rng.choice([440, 587.33, 698.46, 880, 1174.66, 1396.9]), 0.4, 0.5) * 0.4, lambda u: 0.3 + 0.7 * u), 3.2, 0.6), 0.5)
# The last light: the full stop.
save('stop', room(glass(587.33, 2.6, 0.5) + 0.5 * glass(293.66, 2.6, 0.3), 3.0, 0.5), 0.8)

fx = []
def put(name, scene, beat, word=None, offset=0.0, gain=0.3, **more):
    e = {'wav': f'assets/sfx/{name}.wav', 'scene': scene, 'beat': beat}
    if word: e['word'] = word
    if offset: e['offset'] = round(offset, 3)
    e['gain'] = gain; e.update(more); fx.append(e)
fx.append({'wav': 'assets/sfx/land_first.wav', 'at': 0.0, 'gain': 0.34})
put('takeoff', 'hook', 0, 'move', -0.1, 0.32)
words = ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired']
for k, w in enumerate(words):
    if NOTES[k]: put(f'stone{k}', 'hook', 1, w, 0.04, 0.2, **({'last': True} if w == 'the' else {'last': False} if w == 'The' else {}))
put('crumble', 'hook', 2, 'change', 0.05, 0.4)
put('carve', 'hook', 3, 'too', -0.12, 0.3)
put('wide', 'hook', 3, 'wide', 0.0, 0.26)
put('leap', 'hook', 4, 'There', 0.2, 0.34)
put('land', 'hook', 4, 'There', 1.2, 0.42)
put('leap', 'hook', 4, 'to', -0.35, 0.28); put('land', 'hook', 4, 'to', 0.6, 0.3)
put('rise', 'stakes', 1, None, 0.3, 0.26)
put('dieout', 'stakes', 1, 'percent', -0.1, 0.36)
put('few', 'stakes', 2, 'how', 0.0, 0.22)
put('stone0', 'stones', 0, 'Twelve', 0.0, 0.18); put('stone4', 'stones', 0, 'stones', 0.0, 0.16); put('stone6', 'stones', 0, 'own', 0.0, 0.14)
put('out', 'stones', 2, 'hundred', 0.0, 0.3)
put('swarm', 'stones', 2, 'Eight', -0.35, 0.34)
put('home', 'stones', 3, 'home', -0.3, 0.26)
put('mud', 'stones', 3, 'mud', 0.0, 0.46)
put('question', 'ask', 0, 'question', -0.25, 0.4)
put('answer', 'ask', 0, 'every', 0.15, 0.24)
put('question', 'ask', 0, 'which', -0.35, 0.28)
put('label', 'ask', 1, None, 0.1, 0.22); put('label', 'ask', 1, 'row', -0.1, 0.26, last=False)
put('agree', 'ask', 2, 'lights', -0.1, 0.36)
put('disagree', 'ask', 2, 'disagree', 0.0, 0.4)
put('question', 'split', 0, None, -0.1, 0.26); put('answer', 'split', 0, 'almost', 0.8, 0.2)
put('out', 'split', 0, 'only', -0.1, 0.3)
put('out', 'split', 1, 'So', -0.1, 0.28)
for w, o in (('compete', 0.2), ('slightly', 0.0), ('match', 0.1), ('far', -0.1), ('more', 0.2), ('what', 0.1), ('stone', 0.0), ('takes', 0.1), ('others', 0.0), ('lose', 0.2)): put('tug', 'split', 1, w, o, 0.2, **({'last': True} if w == 'takes' else {}))
put('swarm', 'split', 2, 'Fifty-five', 0.0, 0.42); put('land', 'split', 2, 'Fifty-five', 1.2, 0.3)
put('few', 'split', 2, 'Ten', 0.0, 0.36)
put('swarm', 'split', 2, 'blank', -0.5, 0.26); put('mud', 'split', 2, 'stone', 0.1, 0.22)
put('swarm', 'mix', 0, 'carries', -0.1, 0.26)
put('home', 'mix', 1, None, -0.3, 0.34)
put('land', 'mix', 1, 'animal', 0.0, 0.34)
put('takeoff', 'flip', 0, None, -0.2, 0.2)
put('crumble', 'flip', 0, 'becomes', -0.1, 0.36); put('carve', 'flip', 0, 'becomes', 0.15, 0.24); put('wide', 'flip', 0, 'wide', 0.0, 0.26)
for k, (w, o) in enumerate((('Words', 0.0), ('listen', 0.0), ('rounds', 0.0), ('rounds', 0.35))): put(f'stone{(0, 4, 6, 7)[k]}', 'flip', 1, w, o, 0.16)
put('question', 'flip', 1, 'By', -0.1, 0.36); put('answer', 'flip', 1, 'every', -0.1, 0.26)
put('question', 'flip', 1, 'asks', -0.1, 0.34); put('question', 'flip', 1, 'What', -0.3, 0.28)
put('cross', 'flip', 2, 'Eighty-five', -0.25, 0.5)
put('land', 'flip', 2, 'street', 0.35, 0.44)
put('home', 'flip', 3, 'machine', -0.6, 0.3); put('home', 'flip', 3, 'learned', -0.9, 0.3)
put('drain', 'turn', 0, 'one', 0.0, 0.3); put('snuff', 'turn', 0, 'one', 1.62, 0.34)
put('out', 'turn', 1, 'asks', -0.2, 0.26); put('swarm', 'turn', 1, 'answers', -0.3, 0.36); put('swarm', 'turn', 1, 'All', -0.5, 0.4)
put('all', 'turn', 1, 'All', 0.0, 0.4)
put('plain', 'turn', 2, None, -0.3, 0.24)
put('plain', 'turn', 3, 'nine', -0.3, 0.45); put('all', 'turn', 3, 'nine', 0.0, 0.95)
put('bloom', 'turn', 3, 'sixteen', 0.35, 0.42)
put('cross', 'turn', 4, 'every', 0.0, 0.3)
put('leap', 'end', 0, None, -0.8, 0.26); put('stone1', 'end', 0, 'becomes', 0.0, 0.18)
put('takeoff', 'end', 1, 'do', -0.2, 0.2); put('stop', 'end', 1, 'you', 0.1, 0.36)
film = HERE / 'film.json'
d = json.loads(film.read_text()); d['mix']['effects'] = fx
film.write_text(json.dumps(d, indent=2, ensure_ascii=False) + '\n')
print(len(fx), 'effects', len(list(OUT.glob('*.wav'))), 'sounds')
