#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "scipy"]
# ///
"""Is the draw of the film fair? In seeds 1 to 400 the first token was I 169 times, and 48.55 percent of 400 is 194. Writes draw.json.

1. The program against the numbers: the first token of program A for each of the 400 seeds, and the place of its first number on the line.
2. The numbers: how far the first numbers of seeds 1 to 400 are from even, and 100 other blocks of 400 seeds, and 4,000 seeds.
3. A second, independent draw: 4,000 first tokens, one at a time, with torch.multinomial (the function that Transformers uses to sample)."""
import json, sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from chats import HERE, np, start, tok, torch
from scipy import stats

lg = start("Are you alive?")[1]
again = [torch.equal(lg, start("Are you alive?")[1]) for _ in range(5)]
p, i = lg.double().softmax(-1).sort(descending=True); c = p.cumsum(0).numpy()
names = ["I", "Yes", "Hello"]; assert [tok.decode([int(k)]) for k in i[:3]] == names
share = np.array([p[0], p[1], p[2], 1 - p[:3].sum()])
group = lambda u: np.array([(u < c[0]).sum(), ((u >= c[0]) & (u < c[1])).sum(), ((u >= c[1]) & (u < c[2])).sum(), (u >= c[2]).sum()])
first = np.array([np.random.default_rng(s).random(40)[0] for s in range(1, 40001)])
out = {"the same scores in five calls": all(again), "bars": {n: float(100 * x) for n, x in zip(names + ["others"], share)}}
rows = json.loads((HERE / "chats.json").read_text())["rows"]
want = [tok(w).input_ids[0] for w in names]
prog = np.array([sum(r["steps"][0][0] == w for r in rows) for w in want]); out["1 program A, seeds 1 to 400"] = prog.tolist()
out["1 the numbers alone, seeds 1 to 400"] = group(first[:400]).tolist()
ok = all(int(i[int((c <= first[r["seed"] - 1]).sum())]) == r["steps"][0][0] for r in rows); out["1 each of the 400 first tokens is the one under its number"] = ok


def test(u):
    n = group(u); e = share * len(u)
    return {"counts": n.tolist(), "expected": [round(float(x), 1) for x in e], "z of I": round(float((n[0] - e[0]) / np.sqrt(len(u) * share[0] * (1 - share[0]))), 2), "p of all four (chi square)": round(float(stats.chisquare(n, e).pvalue), 4), "p that the numbers are even (KS)": round(float(stats.kstest(u, "uniform").pvalue), 4)}


out["2 seeds 1 to 400"], out["2 seeds 401 to 800"], out["2 seeds 1 to 4,000"] = test(first[:400]), test(first[400:800]), test(first[:4000])
b = np.array([(first[k:k + 400] < c[0]).sum() for k in range(0, 40000, 400)])
out["2 100 blocks of 400 seeds: count of I"] = {"mean": float(b.mean()), "sd": float(b.std(ddof=1)), "sd of a fair draw": float(np.sqrt(400 * share[0] * (1 - share[0]))), "blocks as far off as 169 (169 or less, 219 or more)": int(((b <= 169) | (b >= 219)).sum())}
out["2 one long stream, 4,000 numbers (default_rng(1))"] = test(np.random.default_rng(1).random(4000))
n = []
q = lg.softmax(-1)
for s in range(4000):
    torch.manual_seed(s); n.append(int(torch.multinomial(q, 1)))
n = np.array(n); m = np.array([(n == w).sum() for w in want]); m = np.append(m, 4000 - m.sum())
out["3 torch.multinomial, 4,000 draws"] = {"counts": m.tolist(), "expected": [round(float(x), 1) for x in share * 4000], "p (chi square)": round(float(stats.chisquare(m, share * 4000).pvalue), 4)}
(HERE / "draw.json").write_text(json.dumps(out, indent=1)); print(json.dumps(out, indent=1))
