#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["transformers==4.51.3", "tokenizers", "tiktoken"]
# ///
"""Every number of the film about the real tokenizer: the sentence, the token IDs, the vocabulary, the joins, the languages.

The tokenizer is the one of Qwen/Qwen3-0.6B. No weights are loaded. A few seconds. Writes tokens.json.
With a folder that has cl100k_base.tiktoken and o200k_base.tiktoken (the files of OpenAI, from
https://openaipublic.blob.core.windows.net/encodings/), it also cuts the same texts with the vocabularies of GPT-4 and GPT-4o:
tokens.py <folder>
The texts are article 1 of the Universal Declaration of Human Rights, from udhr.json (made from https://github.com/eric-muller/udhr).
"""
import base64, hashlib, json, os, sys, unicodedata
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
from transformers import AutoConfig, AutoTokenizer

HERE, NAME = Path(__file__).parent, "Qwen/Qwen3-0.6B"
tok = AutoTokenizer.from_pretrained(NAME)
raw = json.loads(tok.backend_tokenizer.to_str())
vocab, merges = raw["model"]["vocab"], raw["model"]["merges"]
rank = {tuple(m) if isinstance(m, list) else tuple(m.split(" ")): i for i, m in enumerate(merges)}
ids = lambda s: tok(s, add_special_tokens=False).input_ids
SENTENCE = "The kangaroo ate a strawberry."


def joins(word):
    """Replay the joins of the list on one word. The first join of the list is number 1."""
    parts, out = list(word.replace(" ", "Ġ")), []
    while True:
        best = None
        for i in range(len(parts) - 1):
            r = rank.get((parts[i], parts[i + 1]))
            if r is not None and (best is None or r < best[0]):
                best = (r, i)
        if best is None:
            return out
        r, i = best
        out.append({"join": r + 1, "left": parts[i].replace("Ġ", " "), "right": parts[i + 1].replace("Ġ", " ")})
        parts = parts[:i] + [parts[i] + parts[i + 1]] + parts[i + 2:]


t = ids(SENTENCE)
letters_cut = ids(" s") + [i for c in "trawberry" for i in ids(c)]
config = AutoConfig.from_pretrained(NAME)
out = {
    "model": NAME,
    "sentence": {"text": SENTENCE, "characters": len(SENTENCE), "letters": sum(c.isalpha() for c in SENTENCE), "spaces": SENTENCE.count(" "),
                 "tokens": [tok.decode([i]) for i in t], "ids": t},
    "vocabulary": {"size": len(vocab) + len(raw["added_tokens"]), "bytes": len(vocab) - len(merges), "joins": len(merges), "added": len(raw["added_tokens"])},
    "row_of_numbers": config.hidden_size,
    "strawberry": {"in the sentence": ids(" strawberry"), "as letters": {"tokens": [tok.decode([i]) for i in letters_cut], "ids": letters_cut},
                   "with no space before it": [tok.decode([i]) for i in ids("strawberry")], "joins": joins(" strawberry")},
    "kangaroo": {"ids": ids(" kangaroo"), "joins": joins(" kangaroo")},
    "strewnterry": {"tokens": [tok.decode([i]) for i in ids(" strewnterry")], "ids": ids(" strewnterry")},
    "first_joins": [[i + 1, *(x.replace("Ġ", " ") for x in (m if isinstance(m, list) else m.split(" ")))] for i, m in enumerate(merges[:12])],
    "rows around": {str(c): [[i, tok.decode([i])] for i in range(max(0, c - 4), c + 5)] for c in (13, 264, 72600)},
}
s = out["sentence"]
assert s["tokens"] == ["The", " kang", "aroo", " ate", " a", " strawberry", "."] and s["ids"] == [785, 98286, 75765, 29812, 264, 72600, 13]
assert s["characters"] == 30 and s["letters"] == 25 and s["spaces"] == 4 and len(s["tokens"]) == 7 and "".join(s["tokens"]) == SENTENCE
assert tok.decode(letters_cut) == " strawberry" and len(letters_cut) == 10
v = out["vocabulary"]
assert v["size"] == v["bytes"] + v["joins"] + v["added"] == 151669 and v["bytes"] == 256
assert {j["left"] + j["right"]: j["join"] for j in out["strawberry"]["joins"]} == {
    "er": 6, "st": 12, " st": 102, " str": 352, "err": 360, "aw": 417, "erry": 5145, "berry": 15102, " straw": 29752, " strawberry": 72345}

texts = {k: unicodedata.normalize("NFC", " ".join(x.split())) for k, x in json.loads((HERE / "udhr.json").read_text()).items()}
out["languages"] = {k: {"characters": len(x), "bytes": len(x.encode()), "tokens": len(ids(x)), "ids": ids(x) if k in ("English", "Shan") else None} for k, x in texts.items()}
assert out["languages"]["English"]["tokens"] == 33 and out["languages"]["Shan"]["tokens"] == 376

if len(sys.argv) > 1:  # the vocabularies of GPT-4 and GPT-4o
    import tiktoken
    PAT = {"cl100k_base": r"""'(?i:[sdmt]|ll|ve|re)|[^\r\n\p{L}\p{N}]?+\p{L}+|\p{N}{1,3}| ?[^\s\p{L}\p{N}]++[\r\n]*|\s*[\r\n]|\s+(?!\S)|\s+""",
           "o200k_base": "|".join([r"""[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?i:'s|'t|'re|'ve|'m|'ll|'d)?""",
                                   r"""[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?i:'s|'t|'re|'ve|'m|'ll|'d)?""",
                                   r"""\p{N}{1,3}""", r""" ?[^\s\p{L}\p{N}]+[\r\n/]*""", r"""\s*[\r\n]+""", r"""\s+(?!\S)""", r"""\s+"""])}
    SHA = {"cl100k_base": "223921b76ee99bde995b7ff738513eef100fb51d18c93597a113bcffe865b2a7", "o200k_base": "446a9538cb6c348e3516120d7c08b09f57c36495e2acfffe59a5bf8b0cfb1a2d"}
    out["openai"] = {}
    for n, pat in PAT.items():
        data = (Path(sys.argv[1]) / f"{n}.tiktoken").read_bytes()
        assert hashlib.sha256(data).hexdigest() == SHA[n]
        ranks = {base64.b64decode(a): int(b) for a, b in (l.split() for l in data.splitlines() if l)}
        e = tiktoken.Encoding(n, pat_str=pat, mergeable_ranks=ranks, special_tokens={})
        u = e.encode(SENTENCE)
        out["openai"][n] = {"vocabulary": len(ranks), "sentence": [e.decode([i]) for i in u], "ids": u, "languages": {k: len(e.encode(x)) for k, x in texts.items()}}
        assert out["openai"][n]["sentence"] == s["tokens"]  # the same seven tokens in all three
        if n == "cl100k_base":  # the vocabulary of Qwen starts from this one (Qwen report, 2.2)
            bs = list(range(33, 127)) + list(range(161, 173)) + list(range(174, 256)); cs = bs[:]
            for b in range(256):
                if b not in bs: bs.append(b); cs.append(256 + len(cs) - 188)
            back = {chr(c): b for b, c in zip(bs, cs)}
            q = {bytes(back[c] for c in k): i for k, i in vocab.items()}
            shared = [b for b in sorted(ranks, key=ranks.get) if b in q]
            out["openai"][n]["shared with Qwen3"] = len(shared)
            out["openai"][n]["shared, and in the same order at the start of Qwen3"] = all(q[b] == i for i, b in enumerate(shared))

(HERE / "tokens.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print(json.dumps({k: x for k, x in out.items() if k != "languages"}, ensure_ascii=False, indent=None)[:4500])
print({k: {a: b for a, b in x.items() if a != "ids"} for k, x in out["languages"].items()})
