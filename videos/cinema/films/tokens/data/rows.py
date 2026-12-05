#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["transformers==4.51.3", "tokenizers", "uharfbuzz", "fonttools"]
# ///
"""What the pictures show of the real vocabulary and of the Shan text: rows of the list, the tokens of the article, the shapes of the letters.

Writes rows.json. Each row is [place in the list, token]. Only rows that a Latin font can draw are in "rows".
The font for Shan is Noto Sans Myanmar (SIL Open Font License), as macOS has it.
"""
import json, os, re, unicodedata
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1"); os.environ.setdefault("HF_HUB_OFFLINE", "1")
from transformers import AutoTokenizer
import uharfbuzz as hb
from fontTools.ttLib import TTCollection
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE, NAME = Path(__file__).parent, "Qwen/Qwen3-0.6B"
tok = AutoTokenizer.from_pretrained(NAME)
facts = json.loads((HERE / "tokens.json").read_text())
size = facts["vocabulary"]["size"]
words = {w.strip().lower() for w in open("/usr/share/dict/words")}
plain = re.compile(r"^ [a-z]{4,9}$")
known = lambda t: bool(plain.match(t)) and (t[1:] in words or t[1:].rstrip("s") in words)
one = lambda i: tok.decode([i])
start = [[i, one(i)] for i in range(0, 18)]
near = {str(c): [[i, one(i)] for i in range(c - 6, c + 7)] for c in facts["sentence"]["ids"] if c > 100}
def sample(a, b, n):
    out = []
    for k in range(n):
        i = int(a + (b - a) * (k + 0.5) / n)
        while i < b and not known(one(i)): i += 1
        if i < b and (not out or out[-1][0] != i): out.append([i, one(i)])
    return out
first, second = sample(40, 72500, 60), sample(72700, 140000, 48)
texts = {k: unicodedata.normalize("NFC", " ".join(x.split())) for k, x in json.loads((HERE / "udhr.json").read_text()).items()}
eng = tok(texts["English"], add_special_tokens=False).input_ids
shan = tok(texts["Shan"], add_special_tokens=False).input_ids
assert len(eng) == 33 and len(shan) == 376
word = "ၵူၼ်း"
assert texts["Shan"].startswith(word) and tok.decode(shan[:8]) == word
human = tok(" human", add_special_tokens=False).input_ids
assert human == [3738]

# The shapes of the Shan letters. Units of the font, y up.
path = "/System/Library/Fonts/NotoSansMyanmar.ttc"
ttc = TTCollection(path)
at = next(i for i, f in enumerate(ttc.fonts) if f["name"].getDebugName(4) in ("Noto Sans Myanmar SemBd", "Noto Sans Myanmar SemiBold", "Noto Sans Myanmar Medium", "Noto Sans Myanmar Bold"))
print("font:", ttc.fonts[at]["name"].getDebugName(4), [f["name"].getDebugName(4) for f in ttc.fonts][:20])
face = hb.Face(hb.Blob.from_file_path(path), at); font = hb.Font(face); glyphs = ttc.fonts[at].getGlyphSet(); order = ttc.fonts[at].getGlyphOrder()
def shape(s):
    buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(font, buf)
    pen, x = SVGPathPen(glyphs, lambda v: str(int(round(v)))), 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        assert info.codepoint != 0, s
        glyphs[order[info.codepoint]].draw(TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset)))
        x += pos.x_advance
    return {"path": pen.getCommands(), "width": x}
chunks = texts["Shan"].split(" ")
def wrap(n):
    """The article in n lines of about the same width, cut at its spaces."""
    ws, lines, goal = [shape(c)["width"] for c in chunks], [[]], shape(texts["Shan"])["width"] / n
    for c in chunks:
        here = sum(shape(x)["width"] for x in lines[-1])
        if lines[-1] and len(lines) < n and here + shape(c)["width"] * 0.5 > goal: lines.append([])
        lines[-1].append(c)
    return [" ".join(l) for l in lines]
shanLines = wrap(4)
assert " ".join(shanLines) == texts["Shan"]
out = {"size": size, "start": start, "near": near, "first": first, "second": second,
       "english": [[i, one(i)] for i in eng], "shan": shan, "human": human[0], "kon": shan[:8],
       "em": face.upem, "konShape": shape(word), "shanLines": [shape(l) for l in shanLines]}
(HERE / "rows.json").write_text(json.dumps(out, ensure_ascii=False))
print(len(json.dumps(out)), [x[1] for x in first], [x[1] for x in second], [l["width"] for l in out["shanLines"]], face.upem)
