#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""How the error grows from tray to tray. Only decoder.generator, which is enough to break her (lean.json), with the inputs of the
whole model for the test sentence, so that all runs have the same length. For each tray, in the order in which the sound goes
through them: the error of its sums over the size of the sums, when only this tray is changed (alone), and when all trays of the
generator are changed (all). For copies with sixteen nearest slots, coin, all too high, all too low, and 90 in 100 too high.
Writes chain.json."""
from lab import *
c = Copies(); gen = dict(c.model.named_modules())["decoder.generator"]; got = {}
h = gen.register_forward_pre_hook(lambda m, i, kw: got.update(args=tuple(a.clone() for a in i), kw={k: v.clone() for k, v in kw.items()}), with_kwargs=True); say(c.model, c.ph[0]); h.remove()
mods = {n: m for n, m in c.model.named_modules() if n.startswith("decoder.generator.") and n + ".weight" in c.trays}; order = []
def run():
    out, hs = {}, []
    for n, m in mods.items(): hs.append(m.register_forward_hook(lambda m, i, o, n=n: (out.__setitem__(n, o.detach().clone()), order.append(n) if len(order) < len(mods) else None) and None))
    gen(*got["args"], **got["kw"]); [x.remove() for x in hs]; return out
whole = run(); seen = list(dict.fromkeys(order))
def sided(kind, n, W, g):
    e = (nearest(W, 4, 32) - W).abs()
    if kind == "nearest": return nearest(W, 4, 32)
    s = {"coin": lambda: (torch.rand(W.shape, generator=g) < 0.5).float() * 2 - 1, "high": lambda: torch.ones_like(W), "low": lambda: -torch.ones_like(W), "most": lambda: (torch.rand(W.shape, generator=g) < 0.9).float() * 2 - 1}[kind]()
    return W + e * s
res = {}
for kind in ("nearest", "coin", "most", "high", "low"):
    g = torch.Generator().manual_seed(1); Q = {}
    for n in seen:
        to, back = c.trays[n + ".weight"]; Q[n] = back(sided(kind, n, to(dict(c.model.named_parameters())[n + ".weight"].data), g)).clone()
    par = {n: dict(c.model.named_parameters())[n + ".weight"] for n in seen}; keep = {n: p.data.clone() for n, p in par.items()}
    rel = lambda a, b: float((a - b).norm() / (b.norm() + 1e-12))
    alone = {}
    for n in seen:
        # Alone: the inputs of the tray are those of the whole model. The bias is the same on both sides.
        par[n].data = Q[n]; box = {}; hk = mods[n].register_forward_hook(lambda m, i, o: box.update(o=o.detach().clone())); gen(*got["args"], **got["kw"]); hk.remove(); alone[n] = rel(box["o"], whole[n]); par[n].data = keep[n]
    for n in seen: par[n].data = Q[n]
    out = run(); allof = {n: rel(out[n], whole[n]) for n in seen}
    for n in seen: par[n].data = keep[n]
    res[kind] = {"alone": alone, "all": allof}; v = list(allof.values()); print(kind, "all: median", round(float(np.median(v)), 3), "max", f"{max(v):.3g}", "last", f"{v[-1]:.3g}", flush=True)
rows = [{"tray": n, **{f"{k}{w}": float(f"{res[k][w.lower()][n]:.4g}") for k in res for w in ("Alone", "All")}} for n in seen]
(HERE / "chain.json").write_text(json.dumps({"trays": len(rows), "rows": rows}, indent=0))
for r in rows: print(r["tray"].replace("decoder.generator.", "").ljust(26), *(f"{r[k]:9.3g}" for k in ("nearestAlone", "coinAlone", "highAlone", "mostAlone", "coinAll", "mostAll", "highAll", "lowAll")))
