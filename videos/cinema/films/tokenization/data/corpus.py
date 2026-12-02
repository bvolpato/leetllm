#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = []
# ///
"""Why one language costs more: fill cases of type of the same size, and change only the pile that was counted.

Every pile has the same number of characters and gives the same number of joins. Only the share of Shan differs.
The English of the pile is text8 (English Wikipedia, https://mattmahoney.net/dc/text8.zip). The Shan of the pile is
Shan Wikipedia (https://dumps.wikimedia.org/shnwiki/latest/shnwiki-latest-pages-articles.xml.bz2), with the markup taken out.
The test is the Universal Declaration of Human Rights in both languages (https://github.com/eric-muller/udhr), which is
in no pile: article 1 (the sentence of the film), and all 30 articles.
Pure Python. The sources are read from a folder that you give, so nothing is downloaded: corpus.py <folder>
"""
import bz2, json, re, sys, unicodedata, zipfile
from collections import Counter, defaultdict
from pathlib import Path
import xml.etree.ElementTree as ET

HERE, SRC = Path(__file__).parent, Path(sys.argv[1])
CHARS, JOINS = 400_000, 2000
SHARES = [0, 0.01, 0.1, 0.5, 1]


def udhr(key, first, last):
    root = ET.parse(SRC / "udhr" / "xml" / f"udhr_{key}.xml").getroot()
    out = [" ".join(" ".join(p.itertext()).split()) for a in root.iter() if a.tag.endswith("article") and first <= int(a.get("number")) <= last
           for p in a.iter() if p.tag.endswith("para")]
    return unicodedata.normalize("NFC", " ".join(out))


def shan_wiki(need):
    out, size = [], 0
    with bz2.open(SRC / "shnwiki" / "dump.xml.bz2", "rt", encoding="utf-8") as f:
        for line in f:
            line = re.sub(r"<[^>]*>|&lt;[^&]*&gt;|\{\{[^}]*\}\}|\[\[[^\]|]*\||&\w+;|['\[\]{}|=*#]", " ", line)
            my = sum("က" <= c <= "႟" for c in line)
            if my < 60 or my < 0.75 * len(re.sub(r"\s", "", line)):
                continue
            line = unicodedata.normalize("NFC", " ".join(line.split()))
            out.append(line); size += len(line) + 1
            if size > need:
                break
    return " ".join(out)[:need]


whole = zipfile.ZipFile(SRC / "pg" / "text8.zip").read("text8")[:20 * CHARS].decode()
english = whole[:CHARS]
long = shan_wiki(CHARS + 40_000)
shan = long[:CHARS]
test = {"article 1": {"English": udhr("eng", 1, 1), "Shan": udhr("shn", 1, 1)}, "all": {"English": udhr("eng", 1, 30), "Shan": udhr("shn", 1, 30)}}
# text8 is lower case with no marks, so the English of the test is made the same. Then no join is missed for a capital.
plain = lambda s: " ".join(re.sub(r"[^a-z ]", " ", s.lower()).split())
for k in test:
    test[k]["English"] = plain(test[k]["English"])
assert test["article 1"]["Shan"] not in shan


def train(text):
    """BPE on the bytes of each word. Pairs are counted one time and then kept up to date."""
    words = [[list(bytes([b]) for b in w.encode()), n] for w, n in Counter(text.split()).items()]
    pairs, where = Counter(), defaultdict(set)
    for i, (p, n) in enumerate(words):
        for pair in zip(p, p[1:]):
            pairs[pair] += n; where[pair].add(i)
    rules = []
    for _ in range(JOINS):
        pair = max(pairs, key=lambda k: (pairs[k], k), default=None)
        if pair is None or pairs[pair] < 1:
            break
        rules.append(pair)
        for i in list(where[pair]):
            p, n = words[i]
            for q in zip(p, p[1:]):
                pairs[q] -= n
                if pairs[q] <= 0: del pairs[q]
            out, k = [], 0
            while k < len(p):
                if k + 1 < len(p) and (p[k], p[k + 1]) == pair: out.append(p[k] + p[k + 1]); k += 2
                else: out.append(p[k]); k += 1
            words[i][0] = out
            for q in zip(out, out[1:]):
                pairs[q] += n; where[q].add(i)
        where.pop(pair, None)
    return rules


def pieces(text, rules):
    """The pieces of each word, as lists of bytes."""
    rank, out = {p: i for i, p in enumerate(rules)}, []
    for w in text.split():
        p = [bytes([b]) for b in w.encode()]
        while len(p) > 1:
            r, i = min((rank.get((p[i], p[i + 1]), 1 << 30), i) for i in range(len(p) - 1))
            if r == 1 << 30: break
            p[i:i + 2] = [p[i] + p[i + 1]]
        out.append(p)
    return out


encode = lambda text, rules: sum(map(len, pieces(text, rules)))


out = {"characters": CHARS, "joins": JOINS, "test characters": {k: {l: len(t) for l, t in v.items()} for k, v in test.items()}, "cases": []}
for share in SHARES:
    cutat = int(CHARS * share)
    pile = english[: CHARS - cutat] + " " + shan[:cutat]
    rules = train(pile)
    row = {"shan_share_of_characters": share, "shan_share_of_bytes": round(len(shan[:cutat].encode()) / len(pile.encode()), 3), "joins": len(rules),
           **{k: {l: encode(t, rules) for l, t in v.items()} for k, v in test.items()}}
    row["times"] = {k: round(row[k]["Shan"] / row[k]["English"], 2) for k in test}
    if share in (0, 0.01):
        row["segments"] = {"English": [q.decode() for w in pieces(test["article 1"]["English"], rules) for q in w],
                           "Shan": [len(q) for w in pieces(test["article 1"]["Shan"], rules) for q in w]}
    out["cases"].append(row); print({k: v for k, v in row.items() if k != "segments"}, flush=True)
# The same two piles again from other places of the two sources, and with other sizes: how much of the result is luck?
out["again"] = []
OFFSETS = [(0, 0), (3, 1), (7, 2), (11, 3), (15, 4)]
for e, h in OFFSETS:
    eng, shn = whole[e * CHARS: (e + 1) * CHARS], long[h * 8000: h * 8000 + 4000]
    row = {"english_from": e * CHARS, "shan_from": h * 8000}
    for name, pile in (("none", eng), ("one_in_a_hundred", eng[: CHARS - 4000] + " " + shn)):
        JOINS = 2000
        rules = train(pile)
        row[name] = {"Shan": encode(test["article 1"]["Shan"], rules), "English": encode(test["article 1"]["English"], rules),
                     "all Shan": encode(test["all"]["Shan"], rules), "all English": encode(test["all"]["English"], rules)}
    out["again"].append(row); print(row, flush=True)
(HERE / "corpus.json").write_text(json.dumps(out) + "\n")
