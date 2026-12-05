#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Does the counted text change how many tokens a language needs? Two small vocabularies that differ in one page.

A text of 100 pages (4,000 characters each, whole words) gives a vocabulary with byte pair encoding: 256 bytes and 2,000 joins.
In the second run one of the 100 pages is Shan, and the other 99 are the same. Article 1 of the Declaration is in no page.
English: text8 (English Wikipedia, https://mattmahoney.net/dc/text8.zip; lower case, no marks, so the English article is made the same).
Shan: Shan Wikipedia (https://dumps.wikimedia.org/shnwiki/latest/, read on 2026-11-29), with the markup taken out.
shan.py <folder with pg/text8.zip and shnwiki/dump.xml.bz2>. Written again for this film, with the sources and the pages of an
earlier experiment (films/tokenization/data/pages.py) and other code: it counts all pairs again, and ties go to the first pair in byte order.
Ten texts from ten places of the two sources. The first one is the one of the film. Writes shan.json. Some minutes.
"""
import bz2, json, re, sys, unicodedata, zipfile
from collections import Counter, defaultdict
from pathlib import Path

HERE, SRC, JOINS, SIZE = Path(__file__).parent, Path(sys.argv[1]), 2000, 4000
ART = {k: unicodedata.normalize("NFC", " ".join(t.split())) for k, t in json.loads((HERE / "udhr.json").read_text()).items() if k in ("English", "Shan")}
ART["English"] = " ".join(re.sub(r"[^a-z ]", " ", ART["English"].lower()).split())
english = zipfile.ZipFile(SRC / "pg" / "text8.zip").read("text8").decode()


def shan(need):
    out, n = [], 0
    with bz2.open(SRC / "shnwiki" / "dump.xml.bz2", "rt", encoding="utf-8") as f:
        for line in f:
            line = re.sub(r"<[^>]*>|&lt;[^&]*&gt;|\{\{[^}]*\}\}|\[\[[^\]|]*\||&\w+;|['\[\]{}|=*#]", " ", line)
            my = sum("က" <= c <= "႟" for c in line)
            if my < 60 or my < 0.75 * len(re.sub(r"\s", "", line)): continue
            line = unicodedata.normalize("NFC", " ".join(line.split()))
            out.append(line); n += len(line) + 1
            if n > need: return " ".join(out)[:need]
    return " ".join(out)[:need]


shan_text = shan(80_000)
assert ART["Shan"] not in shan_text


def pages(text, count, start):
    out, page, n = [], [], 0
    for w in text[start:start + (count + 2) * (SIZE + 100)].split()[1:]:
        if n + len(w) + 1 > SIZE:
            out.append(" ".join(page)); page, n = [], 0
            if len(out) == count: return out
        page.append(w); n += len(w) + 1
    raise SystemExit("not enough text")


def learn(text):
    types = Counter(text.split()); words = [([bytes([b]) for b in w.encode()], n) for w, n in types.items()]
    pairs, where = Counter(), defaultdict(set)
    for i, (w, n) in enumerate(words):
        for p in zip(w, w[1:]): pairs[p] += n; where[p].add(i)
    rules = []
    while len(rules) < JOINS and pairs:
        top = max(pairs.values()); best = min(p for p, c in pairs.items() if c == top)
        rules.append(best)
        for i in where.pop(best):
            w, n = words[i]
            for p in zip(w, w[1:]):
                pairs[p] -= n
                if pairs[p] <= 0: del pairs[p]
            q, k = [], 0
            while k < len(w):
                if k + 1 < len(w) and (w[k], w[k + 1]) == best: q.append(w[k] + w[k + 1]); k += 2
                else: q.append(w[k]); k += 1
            words[i] = (q, n)
            for p in zip(q, q[1:]): pairs[p] += n; where[p].add(i)
        pairs.pop(best, None)
    return {r: i for i, r in enumerate(rules)}


def tokens(text, rank):
    total = 0
    for w in text.split():
        t = [bytes([b]) for b in w.encode()]
        while True:
            found = [(rank[p], i) for i, p in enumerate(zip(t, t[1:])) if p in rank]
            if not found: break
            _, i = min(found); t[i:i + 2] = [t[i] + t[i + 1]]
        total += len(t)
    return total


out = {"pages": 100, "characters of a page": SIZE, "joins": JOINS, "runs": []}
for k in range(10):
    eng, sh = pages(english, 100, k * 780_000), pages(shan_text, 1, k * 4100)[0]
    mixed = list(eng); mixed[50] = sh
    r = {"english from": k * 780_000, "shan from": k * 4100}
    for name, pile in (("100 English pages", eng), ("99 English pages, 1 Shan page", mixed)):
        rank = learn(" ".join(pile))
        r[name] = {"English": tokens(ART["English"], rank), "Shan": tokens(ART["Shan"], rank), "joins": len(rank)}
    out["runs"].append(r); print(k, r, flush=True)
out["film"] = out["runs"][0]
(HERE / "shan.json").write_text(json.dumps(out, indent=1) + "\n")
