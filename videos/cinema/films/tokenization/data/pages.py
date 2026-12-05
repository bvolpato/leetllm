#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = []
# ///
"""One page in a hundred. A pile is 100 pages of 4,000 characters, each cut at a whole word. One page of the 100 becomes Shan.

It uses the functions and the sources of corpus.py: pages.py <folder of the sources>. Ten piles from ten places of the sources, then the
same with pages of another size. The first pile is the one of the film, and it was fixed before the runs. Writes pages.json.
"""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).parent
src = (HERE / "corpus.py").read_text().split("out = {\"characters\"")[0]  # its functions and its sources, and not its runs
exec(compile(src.replace("Path(__file__)", "Path(sys.argv[0])"), "corpus.py", "exec"))


def pages(text, size, count, start):
    """`count` pages of at most `size` characters, each of whole words, from character `start`."""
    words, out, page, n = text[start:].split()[1:], [], [], 0
    for w in words:
        if n + len(w) + 1 > size:
            out.append(" ".join(page)); page, n = [], 0
            if len(out) == count: return out
        page.append(w); n += len(w) + 1
    raise SystemExit("not enough text")


def run(size, e, h, at):
    eng, shn = pages(whole, size, 100, e), pages(long, size, 1, h)[0]
    mixed = list(eng); mixed[at] = shn
    r = {"page": size, "english_from": e, "shan_from": h, "shan_page": at}
    for name, pile in (("english only", eng), ("one page Shan", mixed)):
        rules = train(" ".join(pile)); seg = {l: pieces(test["article 1"][l], rules) for l in ("English", "Shan")}
        r[name] = {"English": sum(map(len, seg["English"])), "Shan": sum(map(len, seg["Shan"])), "pile characters": sum(map(len, pile)) + 99, "joins": len(rules)}
        if e == 0 and size == 4000:
            r[name]["segments"] = {"English": [q.decode() for w in seg["English"] for q in w], "Shan": [len(q) for w in seg["Shan"] for q in w]}
    return r


out = {"joins": JOINS, "film": None, "again": [], "other sizes": []}
for k in range(10):
    r = run(4000, k * 780_000, k * 4100, 50)
    out["again"].append({a: ({c: d for c, d in b.items() if c != "segments"} if isinstance(b, dict) else b) for a, b in r.items()})
    if k == 0: out["film"] = r
    print(k, r["english only"]["English"], r["english only"]["Shan"], "->", r["one page Shan"]["English"], r["one page Shan"]["Shan"], flush=True)
for size in (2000, 3000, 6000):
    r = run(size, 0, 0, 50); out["other sizes"].append(r)
    print("page", size, r["english only"]["English"], r["english only"]["Shan"], "->", r["one page Shan"]["English"], r["one page Shan"]["Shan"], flush=True)
(HERE / "pages.json").write_text(json.dumps(out) + "\n")
