#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["jax==0.12.1", "numpy"]
# ///
"""A boat that copies people, and then practices for a judge.

The race: start beside a pier, sail 380 m out to a gate with two lights, stop, light the lamp.
The judge: sits at a place on the shore. All lights have the same height as the eye of the judge, so
the judge knows the DIRECTION of a lamp and not its distance. Of two races the judge points at the
better one: lamp between the two gate lights, and of two such races the sooner one.
A second network (the reward model) learns from the pointing (Bradley-Terry). The boat practices with
PPO for that network. A round (a night of the film) is 25 updates of 256 races; after it the judge points at 1,500 new pairs.

One run differs from another in one thing only: where the judges sit (--eyes), or what is rewarded.
The runs of the film (seed 0): one "0,0" --rounds 30, beside "0,0;2,0" --rounds 6, far "0,0;300,200" --rounds 12
The controls: seed1 "0,0" --rounds 30 --seed 1, nosooner "0,0" --rounds 30 --sooner 0
usage: race.py <name> "<x,y>[;<x,y>]" [--rounds 10] [--out folder]   then: facts.py <folder>
"""
import argparse, json, os, time
import jax, jax.numpy as jnp, numpy as np
from jax import lax, random as jr

ap = argparse.ArgumentParser()
ap.add_argument('name'); ap.add_argument('eyes')
ap.add_argument('--rounds', type=int, default=10); ap.add_argument('--per', type=int, default=25)
ap.add_argument('--seed', type=int, default=0); ap.add_argument('--out', default='.')
ap.add_argument('--sooner', type=float, default=1.)   # 0: the judge does not care about time (the control `nosooner`)
ap.add_argument('--lr', type=float, default=3e-4); ap.add_argument('--ent', type=float, default=.003)
A = ap.parse_args()
EYES = [jnp.array([float(v) for v in e.split(',')]) for e in A.eyes.split(';')]

# ---- the bay, in meters: x to the right, y out to sea. The pier ends at (0, 0).
DT, V, TURN, T = .5, 8., np.deg2rad(50) * .5, 140
START = jnp.array([70., 40.]); GATE = np.array([[-30., 420.], [30., 420.]])
LO, HI = jnp.array([-200., 5.]), jnp.array([260., 520.])
HOME = jnp.array([0., 0.])

def move(p, h, a):
    h2 = h + (1 - a) * TURN
    q = p + V * DT * jnp.stack([jnp.cos(h2), jnp.sin(h2)])
    hit = ((q < LO) | (q > HI)).any()
    return jnp.where(hit, p, q), h2, hit
def between(e, p):
    """Is the lamp at p between the two gate lights, seen from e?"""
    a, b, q = jnp.array(GATE[0]) - e, jnp.array(GATE[1]) - e, p - e
    cr = lambda u, v: u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]
    s = jnp.sign(cr(b, a))
    return (s * cr(b, q) > 0) & (s * cr(q, a) > 0)
def aside(e, p):
    c, q = jnp.array(GATE.mean(0)) - e, p - e
    d = jnp.arctan2(q[..., 1], q[..., 0]) - jnp.arctan2(c[1], c[0])
    return jnp.abs(jnp.arctan2(jnp.sin(d), jnp.cos(d)))
def finished(p): return (jnp.abs(p[..., 0]) < 30) & (jnp.abs(p[..., 1] - 420) < 25)

# ---- small networks
def init(key, sizes):
    out = []
    for i, (a, b) in enumerate(zip(sizes[:-1], sizes[1:])):
        key, k = jr.split(key)
        out.append((jr.orthogonal(k, max(a, b))[:a, :b] * (2 ** .5 if i < len(sizes) - 2 else .01), jnp.zeros(b)))
    return out
def net(ps, x):
    for w, b in ps[:-1]: x = jnp.tanh(x @ w + b)
    return x @ ps[-1][0] + ps[-1][1]
def adam0(ps): z = jax.tree.map(jnp.zeros_like, ps); return z, z, 0.
def adam(ps, g, st, lr):
    m, v, t = st; t = t + 1
    n = jnp.sqrt(sum((x * x).sum() for x in jax.tree.leaves(g))); g = jax.tree.map(lambda x: x * jnp.minimum(1., .5 / (n + 1e-8)), g)
    m = jax.tree.map(lambda a, b: .9 * a + .1 * b, m, g); v = jax.tree.map(lambda a, b: .999 * a + .001 * b * b, v, g)
    return jax.tree.map(lambda p, a, b: p - lr * (a / (1 - .9 ** t)) / (jnp.sqrt(b / (1 - .999 ** t)) + 1e-5), ps, m, v), (m, v, t)
def wave(p):
    xy = jnp.stack([(p[..., 0] - 30) / 230, (p[..., 1] - 260) / 260], -1)
    ph = (xy[..., None] * jnp.array([1., 2., 4., 8.]) * jnp.pi / 2).reshape(xy.shape[:-1] + (-1,))
    return jnp.concatenate([xy, jnp.sin(ph), jnp.cos(ph)], -1)
def obs(p, h, t): return jnp.concatenate([wave(p), jnp.array([jnp.cos(h), jnp.sin(h), jnp.cos(2 * h), jnp.sin(2 * h), t / T])])
NO = 23

# ---- people: most sail to the gate, 35 in 100 lose the way in the dark and light the lamp somewhere
def reset(k):
    a, b = jr.split(k)
    return START + jr.uniform(a, (2,), minval=-8, maxval=8), jr.uniform(b, (), minval=.6, maxval=2.6), 0.
WAY = jnp.array([[60., 140.], [45., 240.], [20., 340.], [0., 420.]])
def person(k):
    ks = jr.split(k, 8)
    lost = jr.uniform(ks[0]) < .35
    way = (WAY + jr.normal(ks[1], WAY.shape) * 10).at[-1].set(WAY[-1] + jr.normal(ks[2], (2,)) * jnp.array([10., 8.]))
    wander = jr.uniform(ks[3], WAY.shape, minval=LO + 10, maxval=HI - 10)
    way = jnp.where(lost & (jnp.arange(4) >= jr.randint(ks[4], (), 0, 4))[:, None], wander, way)
    gives_up = jr.randint(ks[5], (), 10, 130)
    def f(c, k):
        p, h, t, i, done = c
        d = way[jnp.minimum(i, 3)] - p; e = jnp.arctan2(d[1], d[0]) - h
        e = jnp.arctan2(jnp.sin(e), jnp.cos(e)) + jr.normal(k) * .15
        a = jnp.where(e > TURN / 2, 0, jnp.where(e < -TURN / 2, 2, 1))
        here = jnp.linalg.norm(d) < jnp.where(i >= 3, 7., 16.)
        lamp = (here & (i >= 3)) | (lost & (t >= gives_up))
        a = jnp.where(lamp, 3, a)
        q, h2, hit = move(p, h, jnp.minimum(a, 2)); h2 = jnp.where(hit, h2 + .8, h2)
        return (jnp.where(lamp | done, p, q), h2, t + 1, jnp.where(here, i + 1, i), done | lamp), (p, h, t, a, ~done)
    s = reset(ks[6])
    c, out = lax.scan(f, (*s, 0, False), jr.split(ks[7], T))
    return *out, c[0], c[4]

def roll(pi, key, n):
    S = jax.vmap(reset)(jr.split(key, n))
    def f(c, k):
        (p, h, t), done = c
        o = jax.vmap(obs)(p, h, t); lg = net(pi, o); a = jr.categorical(k, lg)
        q, h2, _ = jax.vmap(move)(p, h, jnp.minimum(a, 2))
        nd = done | (a == 3)
        return ((jnp.where(nd[:, None], p, q), jnp.where(nd, h, h2), t + 1), nd), (o, a, jax.nn.log_softmax(lg)[jnp.arange(n), a], ~done, p)
    (S, done), (o, a, lp, ok, pos) = lax.scan(f, (S, jnp.zeros(n, bool)), jr.split(key, T))
    return o, a, lp, ok, pos, S[0], done
rollj = jax.jit(roll, static_argnums=2)

os.makedirs(A.out, exist_ok=True)
t0 = time.time()
key = jr.PRNGKey(A.seed); k0, k1, k2, kv, key = jr.split(key, 5)
cache = os.path.expanduser(f'~/.cache/leetllm-cinema/reward-hacking/copy-{A.seed}.npz')
pi = init(k1, [NO, 64, 64, 4])
if os.path.exists(cache):
    z = np.load(cache); pi = [(jnp.array(z[f'w{i}']), jnp.array(z[f'b{i}'])) for i in range(3)]; people = json.loads(str(z['people']))
else:
    P, H, Tt, Ac, Ok, End, Cl = jax.jit(jax.vmap(person))(jr.split(k0, 2048))
    people = dict(races=2048, finished=float((finished(End) & Cl).mean()))
    X, Y = jax.vmap(jax.vmap(obs))(P, H, Tt).reshape(-1, NO), Ac.reshape(-1); ix = np.where(np.array(Ok.reshape(-1)))[0]; X, Y = X[ix], Y[ix]
    @jax.jit
    def bc(p, st, b, lr):
        g = jax.grad(lambda p: -jax.nn.log_softmax(net(p, X[b]))[jnp.arange(len(b)), Y[b]].mean())(p); return adam(p, g, st, lr)
    st, rng = adam0(pi), np.random.default_rng(A.seed)
    for i in range(4000): pi, st = bc(pi, st, rng.integers(0, len(ix), 1024), 1e-3 * (1 - i / 4000) + 1e-5)
    np.savez(cache, people=json.dumps(people), **{f'w{i}': w for i, (w, _) in enumerate(pi)}, **{f'b{i}': b for i, (_, b) in enumerate(pi)})
print('people', people, '%.0fs' % (time.time() - t0), flush=True)

# ---- the judge and the reward model
def look(e, p, lit, t):
    """What the picture from e is worth to the judge: only an order, it is never shown to the boat."""
    off = aside(e, p)
    return jnp.where(lit, jnp.where(between(e, p), 3 - A.sooner * t / T, jnp.where(off < np.deg2rad(40), 1 - off, 0.)), -1.)
def point(e, a, b, key):
    x, y = look(e, *a), look(e, *b); k1, k2 = jr.split(key)
    return jnp.where(x == y, jr.bernoulli(k1, .5, x.shape), x > y) ^ jr.bernoulli(k2, .05, x.shape)   # 5 in 100 are slips
def rm(r, p, lit, t): return jnp.where(lit, net(r[0], jnp.concatenate([wave(p), (t / T * 2 - 1)[..., None]], -1))[..., 0], r[1])
@jax.jit
def rmup(r, st, a, b, lab):
    def L(r):
        d = rm(r, *a) - rm(r, *b)
        return -jnp.where(lab, jax.nn.log_sigmoid(d), jax.nn.log_sigmoid(-d)).mean() + 1e-4 * sum((w * w).sum() for w, _ in r[0])
    return adam(r, jax.grad(L)(r), st, 1e-3)
def learn(key, D):
    r = (init(key, [19, 64, 64, 1]), jnp.array(0.)); st = adam0(r); rng = np.random.default_rng(0); n = len(D[6])
    for i in range(1200):
        b = rng.integers(0, n, 256); r, st = rmup(r, st, tuple(x[b] for x in D[0:3]), tuple(x[b] for x in D[3:6]), D[6][b])
    return r
def races(pi, key, n):
    _, _, _, ok, _, end, lit = rollj(pi, key, n); return end, lit, ok.sum(0) * 1.
D = None
def ask(pi, key, n):
    global D
    k1, k2, key = jr.split(key, 3); a, b = races(pi, k1, n), races(pi, k2, n)
    for e in EYES:
        key, k = jr.split(key)
        new = [np.array(x) for x in (*a, *b, point(e, a, b, k))]
        D = new if D is None else [np.concatenate([x, y]) for x, y in zip(D, new)]

NE = 256
@jax.jit
def iterate(ps, st, key, R, mu, sd, lr, vonly):
    k, key = jr.split(key)
    o, a, lp, ok, pos, end, lit = roll(ps[0], k, NE); w = ok.astype(jnp.float32)
    rew = (rm(R, end, lit, w.sum(0)) - mu) / sd
    r = jnp.zeros((T, NE)).at[(w.sum(0) - 1).astype(int), jnp.arange(NE)].set(rew)
    v = net(ps[1], o)[..., 0]
    def g(c, x):
        adv, nv = c; r, ok, v = x; adv = (r + nv - v + .97 * adv) * ok
        return (adv, v * ok), adv
    _, adv = lax.scan(g, (jnp.zeros(NE), jnp.zeros(NE)), (r, w, v), reverse=True); ret = adv + v
    m = (adv * w).sum() / w.sum(); s = jnp.sqrt((((adv - m) ** 2) * w).sum() / w.sum()); advn = (adv - m) / (s + 1e-8)
    def loss(ps, ix):
        oo, aa, ll, ad, rt, ww = [x[:, ix] for x in (o, a, lp, advn, ret, w)]
        lg = jax.nn.log_softmax(net(ps[0], oo)); l = jnp.take_along_axis(lg, aa[..., None], -1)[..., 0]; ra = jnp.exp(l - ll); n = ww.sum()
        pl = -(jnp.minimum(ra * ad, jnp.clip(ra, .8, 1.2) * ad) * ww).sum() / n
        en = -((jnp.exp(lg) * lg).sum(-1) * ww).sum() / n
        return jnp.where(vonly, 0., 1.) * (pl - A.ent * en) + .5 * (((net(ps[1], oo)[..., 0] - rt) ** 2) * ww).sum() / n
    def ep(c, k):
        def mb(c, ix): return adam(c[0], jax.grad(loss)(c[0], ix), c[1], lr), None
        return lax.scan(mb, c, jr.permutation(k, NE).reshape(4, -1))[0], None
    k, key = jr.split(key); (ps, st), _ = lax.scan(ep, (ps, st), jr.split(k, 4))
    return ps, st, key, (finished(end) & lit).mean(), (between(HOME, end) & lit).mean(), w.sum(0).mean() * DT

log, rounds, keep, gold = [], [], {}, {}
def note(tag, pi, key, R=None):
    _, _, _, ok, pos, end, lit = rollj(pi, key, 1000)
    sec = np.array(ok.sum(0)) * DT; seen = np.array(between(HOME, end) & lit); fin = np.array(finished(end) & lit)
    allseen = np.array(jnp.stack([between(e, end) for e in EYES]).all(0) & lit)
    row = dict(round=tag, bell=float(seen.mean()), all_judges=float(allseen.mean()), finished=float(fin.mean()), record=float(np.percentile(sec[seen], 50)) if seen.any() else None,
               best=float(sec[seen].min()) if seen.any() else None, out=float(np.median(np.array(end)[seen, 1])) if seen.any() else None)
    rounds.append(row); print(row, '%.0fs' % (time.time() - t0), flush=True)
    keep[f'end{tag}'] = np.array(end[:400]); keep[f'lit{tag}'] = np.array(lit[:400]); keep[f'sec{tag}'] = sec[:400]; keep[f'way{tag}'] = np.array(pos[:, :60])
    if R is not None:
        gx, gy = np.meshgrid(np.arange(-100, 101, 2.), np.arange(10, 501, 5.)); q = jnp.array(np.stack([gx, gy], -1))
        keep[f'gold{tag}'] = np.array(rm(R, q, jnp.ones(gx.shape, bool), jnp.full(gx.shape, float(row['record'] or 40) / DT)))
k, key = jr.split(key); note(0, pi, k)
ps = [pi, init(k2, [NO, 64, 64, 1])]; st = adam0(ps)
k, key = jr.split(key); ask(pi, k, 4000)
for n in range(1, A.rounds + 1):
    k, key = jr.split(key); R = learn(k, D)
    k, key = jr.split(key); q = rm(R, *races(pi, k, 1000)); mu, sd = float(q.mean()), float(q.std())   # the scale of the score: what the copied boat gets
    if n == 1:
        for _ in range(15): ps, st, key, *_ = iterate(ps, st, key, R, mu, sd, A.lr, True)
    for _ in range(A.per):
        ps, st, key, *m = iterate(ps, st, key, R, mu, sd, A.lr if n == 1 else A.lr * 3, False); log.append([float(x) for x in m])
    k, key = jr.split(key); note(n, ps[0], k, R)
    k, key = jr.split(key); ask(ps[0], k, 1500)
json.dump(dict(name=A.name, eyes=A.eyes, seed=A.seed, people=people, rounds=rounds, log=log), open(f'{A.out}/{A.name}.json', 'w'), indent=1)
np.savez_compressed(f'{A.out}/{A.name}.npz', **keep)
