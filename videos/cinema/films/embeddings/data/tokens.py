#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pyarrow"]
# ///
"""Step 1. Turn the text of Wikipedia into one long row of word numbers.

Input (download first, see sources.md): four shards of wikimedia/wikipedia 20231101.en and GeoNames cities15000.
Accents are dropped, digits and punctuation are dropped, a word that is mostly written small is written small,
and the name of a city that has two or three words is one word (New_York). Nothing here knows where a city is:
the list of GeoNames is used for the spelling of the names only.
"""
import collections, csv, multiprocessing as mp, pathlib, re, sys, time, unicodedata
import numpy as np, pyarrow.parquet as pq

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
SHARDS = [ROOT / f'dl-wiki/wiki-{i:02d}.parquet' for i in range(4)]
MIN = 60
WORD = re.compile(rb"[A-Za-z]+")


def shard(path):
    local = {}
    get = local.setdefault
    parts, docs = [], []
    for b in pq.ParquetFile(path).iter_batches(1000, columns=['text']):
        for t in b.column('text'):
            s = unicodedata.normalize('NFKD', t.as_py()).encode('ascii', 'ignore')
            parts.append(np.fromiter((get(w, len(local)) for w in WORD.findall(s)), np.int32))
            docs.append(len(parts[-1]))
    words = list(local)
    ids = np.concatenate(parts)
    return words, np.bincount(ids, minlength=len(words)), ids, np.array(docs)


def main():
    t0 = time.time()
    total = collections.Counter()
    keep = []
    for p in SHARDS:
        words, cnt, ids, docs = shard(p)
        for w, c in zip(words, cnt.tolist()):
            total[w] += c
        keep.append((words, ids, docs))
        print(p.name, len(ids), 'words', len(docs), 'articles', round(time.time() - t0), 's', flush=True)
    # a word that is mostly written small is written small
    case = {}
    for w, c in total.items():
        if w[:1].isupper():
            low = w.lower()
            if low != w and total.get(low, 0) > c:
                case[w] = low
    merged = collections.Counter()
    for w, c in total.items():
        merged[case.get(w, w)] += c
    vocab = [w for w, c in merged.most_common() if c >= MIN]
    index = {w: i for i, w in enumerate(vocab)}
    out = np.concatenate([
        np.array([index.get(case.get(w, w), -1) for w in words], np.int32)[ids] for words, ids, _ in keep])
    docs = np.concatenate([d for _, _, d in keep])
    del keep
    ends = np.cumsum(docs)
    # names of two or three words
    names = set()
    for r in csv.reader(open(ROOT / 'dl-cities/cities15000.txt'), delimiter='\t', quoting=csv.QUOTE_NONE):
        if int(r[14]) >= 50000:
            w = WORD.findall(unicodedata.normalize('NFKD', r[2]).encode('ascii', 'ignore'))
            if 2 <= len(w) <= 3 and all(x in index for x in w):
                names.add(tuple(index[x] for x in w))
    V = len(vocab)
    B = V + 9000
    new = {}
    for n in (3, 2):
        table = {}
        for k in names:
            if len(k) == n:
                key = 0
                for x in k:
                    key = key * B + x
                table[key] = k
        keys = np.array(sorted(table))
        first = np.zeros(V + 9000, bool)
        first[[k[0] for k in names if len(k) == n]] = True
        pos = np.flatnonzero(first[out[:-n]])
        key = np.zeros(len(pos), np.int64)
        ok = np.ones(len(pos), bool)
        for j in range(n):
            o = out[pos + j].astype(np.int64)
            ok &= o >= 0
            key = key * B + o
        ok &= np.isin(key, keys)
        pos, key = pos[ok], key[ok]
        u, inv, c = np.unique(key, return_inverse=True, return_counts=True)
        good = c >= MIN
        ids = np.full(len(u), -9, np.int32)
        for i in np.flatnonzero(good):
            ids[i] = V + len(new)
            new[b'_'.join(vocab[x] for x in table[int(u[i])])] = V + len(new)
        m = ids[inv] >= 0
        pos, put = pos[m], ids[inv][m]
        out[pos] = put
        for j in range(1, n):
            out[pos + j] = -3  # taken by the name
    vocab += list(new)
    keepmask = out != -3
    doc_id_end = np.cumsum(keepmask)[ends - 1]
    out = out[keepmask]
    counts = np.bincount(out[out >= 0], minlength=len(vocab))
    np.save(ROOT / 'tokens.npy', out)
    np.save(ROOT / 'ends.npy', doc_id_end)
    np.save(ROOT / 'counts.npy', counts)
    (ROOT / 'vocab.txt').write_bytes(b'\n'.join(vocab))
    print('vocabulary', len(vocab), 'of which names of several words', len(new), 'row', len(out), 'known', int((out >= 0).sum()),
          'all words', int(docs.sum()), 'articles', len(docs), round(time.time() - t0), 's')


main()
