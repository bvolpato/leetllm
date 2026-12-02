#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""How large one word becomes, when the notes outweigh the model, and how long Macbeth is.

./size.py <folder with mit/full.html, b1533/t.txt, b2264/t.txt> <oasst trees.jsonl.gz>
mit: https://shakespeare.mit.edu/macbeth/full.html   b1533, b2264: Project Gutenberg 1533 and 2264
oasst: https://huggingface.co/datasets/OpenAssistant/oasst1 2023-04-12_oasst_ready.trees.jsonl.gz
"""
import gzip, html, re
from transformers import AutoConfig
from model import *

books, trees = Path(sys.argv[1]), Path(sys.argv[2])
c = AutoConfig.from_pretrained(NAME, revision=REVISION)
per_word = 2 * c.num_hidden_layers * c.num_key_value_heads * c.head_dim  # keys and values
bytes_per_word = per_word * 2  # bfloat16, the precision that the model is published in
weights = 596_049_920  # counted from the loaded model, with the shared table of words counted one time
assert str(c.torch_dtype) == "torch.bfloat16" and c.tie_word_embeddings
cross = -(-weights * 2 // bytes_per_word)

plain = {}
t = html.unescape(re.sub(r"<[^>]+>", "", (books / "mit/full.html").read_text("latin1")))
plain["mit"] = re.sub(r"\n\s*\n+", "\n", re.sub(r"[ \t]+", " ", t)).strip()
for n in ("b1533", "b2264"):
    t = (books / n / "t.txt").read_text("utf-8-sig")
    plain[n] = t[re.search(r"\*\*\* ?START OF.*?\*\*\*", t).end() : re.search(r"\*\*\* ?END OF", t).start()].replace("\r", "").strip()
sizes = {k: len(v.encode()) for k, v in plain.items()}
m = tok(plain["mit"]).input_ids

where = {}
for k, v in plain.items():  # which act and scene is being read when the notes get heavier than the model
    read = tok.decode(tok(v).input_ids[:cross])
    where[k] = dict(words_of_the_model=len(tok(v).input_ids), last_heading=[h.strip() for h in re.findall(r"(?im)^\s*((?:ACT|Actus)\b.{0,12}|SCENE [IVX]+.{0,30}|Scena .{0,12})", read)][-3:], last_words=read[-60:])
words = tokens = 0
for i, line in enumerate(gzip.open(trees, "rt")):
    if i > 3000:
        break
    p = json.loads(line)["prompt"]
    if p["lang"] == "en":
        for r in p["replies"]:
            words += len(r["text"].split()); tokens += len(tok(r["text"]).input_ids)
big = dict(layers=32, kv_heads=8, head=128, numbers=8_030_261_248, window=131_072)  # Llama 3.1 8B, config.json and the model card
save("size", dict(
    model=NAME, revision=REVISION, layers=c.num_hidden_layers, kv_heads=c.num_key_value_heads, head=c.head_dim, numbers_per_word=per_word, bytes_per_word=bytes_per_word,
    model_numbers=weights, model_bytes=weights * 2, words_until_the_notes_outweigh_the_model=cross, window=c.max_position_embeddings,
    notes_at_full_window_over_model=round(c.max_position_embeddings * bytes_per_word / (weights * 2), 2),
    macbeth_bytes=sizes, macbeth_words_of_the_model=len(m), macbeth_where=where, macbeth_at_the_crossing=tok.decode(m[cross - 60 : cross]), macbeth_words_at_the_crossing=len(tok.decode(m[:cross]).split()),
    tokens_per_english_word=round(tokens / words, 3), english_words_counted=words, english_words_at_the_crossing=round(cross / (tokens / words)),
    minutes_of_speech_at_150=round(cross / (tokens / words) / 150, 1), minutes_of_speech_at_130=round(cross / (tokens / words) / 130, 1),
    llama_3_1_8b=dict(bytes_per_word=2 * 32 * 8 * 128 * 2, model_bytes=big["numbers"] * 2, words_until=-(-big["numbers"] * 2 // (2 * 32 * 8 * 128 * 2)), window=big["window"])))
