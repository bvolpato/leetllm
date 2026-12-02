#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "mlx"]
# ///
# Train one reader of windows: uv run --script train.py NAME HALF N STEPS
# The four of this film: A (A 60000), B (B 60000), a10 (A 10), b10 (B 10). All else is equal.
import sys, time, json
from functools import partial
import mlx.optimizers as optim
from net import *

name, half, n, steps = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
BATCH, LR, SHARE = 128, 1e-3, [0.5, 0.25, 0.25]       # half of each batch is cats
seed = {'A': 1, 'B': 2}[half]
mx.random.seed(seed)
rng = np.random.default_rng(seed)
ink = drawings(half, n)
net = Net()
mx.eval(net.parameters())
ema = tree_unflatten([(k, mx.array(v)) for k, v in tree_flatten(net.parameters())])
opt = optim.AdamW(LR, weight_decay=1e-4, betas=(0.9, 0.99))
print(name, half, n, 'numbers', sum(v.size for _, v in tree_flatten(net.parameters())), flush=True)


def loss(m, x0, w, t, wind):
    a, s = (z[:, None, None, None] for z in mix(t))
    return mx.mean((m(a * x0 + s * wind, t, w) - (a * wind - s * x0)) ** 2)


vg = nn.value_and_grad(net, loss)
state = [net.state, opt.state, mx.random.state]


@partial(mx.compile, inputs=state, outputs=state)
def train(ink, w):
    x0 = to_x(ink.astype(mx.float32) / 255)
    t = (mx.arange(BATCH) + mx.random.uniform()) / BATCH
    l, g = vg(net, x0, w, t, mx.random.normal(x0.shape))
    g, _ = optim.clip_grad_norm(g, 1.0)
    opt.update(net, g)
    return l


@mx.compile
def follow(e, p, d):
    return [d * a + (1 - d) * b for a, b in zip(e, p)]


t0, log = time.time(), []
keys = [k for k, _ in tree_flatten(net.parameters())]
ema = [v for _, v in tree_flatten(ema)]
for step in range(1, steps + 1):
    opt.learning_rate = mx.array(LR * min(1, step / 200) * (0.5 * (1 + math.cos(math.pi * step / steps)) * 0.98 + 0.02))
    w = np.sort(rng.choice(3, BATCH, p=SHARE))
    batch = np.stack([ink[k][rng.integers(0, n)] for k in w])
    order = rng.permutation(BATCH)                     # so that t and the word are not tied
    w, batch = w[order], batch[order]
    w = np.where(rng.random(BATCH) < 0.1, NONE, w)     # one time in ten it gets no word
    l = train(mx.array(batch), mx.array(w.astype(np.int32)))
    d = min(0.999, (step + 1) / (step + 10))
    ema = follow(ema, [v for _, v in tree_flatten(net.parameters())], mx.array(d))
    mx.eval(l, state, ema)
    if step % 100 == 0:
        log.append([step, l.item()])
        if step % 500 == 0 or step == 100:
            print(step, round(l.item(), 4), round(time.time() - t0, 1), 's', flush=True)
os.makedirs(HOME + 'ckpt', exist_ok=True)
mx.save_safetensors(HOME + f'ckpt/{name}.safetensors', dict(zip(keys, ema)))
json.dump({'name': name, 'half': half, 'n': n, 'steps': steps, 'batch': BATCH, 'seconds': round(time.time() - t0, 1), 'loss': log}, open(HOME + f'ckpt/{name}.json', 'w'))
