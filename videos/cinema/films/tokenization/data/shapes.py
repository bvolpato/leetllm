#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["uharfbuzz==0.50.2", "fonttools==4.60.1", "transformers==4.51.3", "tokenizers"]
# ///
"""Shapes and lists for the film: the Shan article as an outline (shaped by HarfBuzz with Padauk), where each of its
376 pieces lies on that outline, the 33 English pieces, the numbers of a sentence of 1783, and the 200 words with their results.

A piece is a row of bytes. A letter has three bytes, so each byte is a third of the width of its letter, and a piece
is the part of the line that its bytes cover. Marks that share a letter's cluster share its width. Writes ../lib/shapes.json.
"""
import json, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from transformers import AutoTokenizer

HERE = Path(__file__).parent
FONT = HERE.parent / "assets/fonts/Padauk-Regular.ttf"
sp = json.loads((HERE / "splinters.json").read_text()); cut = json.loads((HERE / "cut.json").read_text())
text = sp["text"]
tt = TTFont(FONT); glyphs = tt.getGlyphSet(); order = tt.getGlyphOrder()
face = hb.Face(FONT.read_bytes()); font = hb.Font(face); upem = face.upem
buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); buf.cluster_level = hb.BufferClusterLevel.MONOTONE_GRAPHEMES
hb.shape(font, buf)
missing = [i.cluster for i in buf.glyph_infos if i.codepoint == 0]; assert not missing, missing
# the x of each character: clusters in order, the width of a cluster is shared by the bytes of its characters
x, clusters = 0, {}
placed = []
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    placed.append((order[info.codepoint], x + pos.x_offset, pos.y_offset, info.cluster))
    a, b = clusters.get(info.cluster, (x, x)); clusters[info.cluster] = (min(a, x), max(b, x + pos.x_advance)); x += pos.x_advance
total, keys = x, sorted(clusters)
byte_x = []
for k, c in enumerate(keys):
    end = keys[k + 1] if k + 1 < len(keys) else len(text)
    n = len(text[c:end].encode()); a, b = clusters[c]
    byte_x += [a + (b - a) * j / n for j in range(n)]
byte_x.append(total); assert len(byte_x) == sp["pieces"][-1][1] + 1
ROWS = 10  # the line is cut at spaces into rows, so that its outline fits in one texture
breaks, want = [0], total / ROWS
for c in keys:
    if c and text[c - 1] == " " and clusters[c][0] - clusters[breaks[-1]][0] > want * 0.85 and len(breaks) < ROWS: breaks.append(c)
row_of = lambda cx: max(i for i, b in enumerate(breaks) if b <= cx)
PITCH = upem * 2.4
def lie(ranges):
    out = []
    for a, b in ranges:
        r = max(i for i, k in enumerate(breaks) if clusters[k][0] <= byte_x[a] + 0.01)
        out.append([round(byte_x[a] - clusters[breaks[r]][0], 1), round(byte_x[b] - clusters[breaks[r]][0], 1), r])
    return out


def ranges_of(lengths):
    """The pieces of a small case hold no spaces, so the spaces of the text are stepped over."""
    raw, at, out = text.encode(), 0, []
    for n in lengths:
        while raw[at:at + 1] == b" ": at += 1
        out.append((at, at + n)); at += n
    assert at == len(raw)
    return out


pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
for name, gx, gy, cl in placed:
    r = row_of(cl); glyphs[name].draw(TransformPen(pen, (1, 0, 0, -1, gx - clusters[breaks[r]][0], r * PITCH - gy)))
widths = []
pieces = lie(sp["pieces"])
cases = {str(c["shan_share_of_characters"]): c for c in json.loads((HERE / "corpus.json").read_text())["cases"]}
small = {k: {"shan": lie(ranges_of(cases[k]["segments"]["Shan"])), "english": cases[k]["segments"]["English"]} for k in ("0", "0.01")}
assert [len(small[k]["shan"]) for k in ("0", "0.01")] == [657, 163] and all(len(v["english"]) == 40 for v in small.values())
t = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B"); ids = lambda s: t(s, add_special_tokens=False).input_ids
english = "All human beings are born free and equal in dignity and rights. They are endowed with reason and conscience and should act towards one another in a spirit of brotherhood."
letter = "The Compositor having Numbers before him, & therefore may be ignorant of what he composes."
out = {"shan": {"path": pen.getCommands(), "upem": upem, "pitch": PITCH, "rows": len(breaks), "pieces": pieces, "ids": sp["ids"]}, "small": small,
       "english": {"pieces": [t.decode([i]).strip() for i in ids(english)], "ids": ids(english)},
       "letter": {"text": letter, "pieces": [t.decode([i]).strip() for i in ids(letter)], "ids": ids(letter)},
       "words": [[w, a == " ".join(w), b == " ".join(w)] for w, a, b in zip(cut["test"], cut["tasks"]["spell"]["whole"]["said"], cut["tasks"]["spell"]["letters"]["said"])]}
assert len(out["english"]["pieces"]) == 33 and len(pieces) == 376
assert sum(w[1] for w in out["words"]) == 81 and sum(w[2] for w in out["words"]) == 198
(HERE.parent / "lib" / "shapes.json").write_text(json.dumps(out, ensure_ascii=False) + "\n")
print(len(breaks), "rows, width", total / upem, "em;", len(out["shan"]["path"]), "chars of path; letter ids", len(out["letter"]["ids"]), out["letter"]["ids"][:6])
# the same outline as a picture, to check the shaping by eye
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 {-PITCH} {total/ROWS*1.35} {PITCH*(ROWS+1)}" width="1500"><rect x="-200" y="{-PITCH}" width="100%" height="100%" fill="#fff"/><path d="{out["shan"]["path"]}"/></svg>'
Path(os.path.expanduser("~/.cache/leetllm-cinema/tokenization/shan.svg")).write_text(svg)
