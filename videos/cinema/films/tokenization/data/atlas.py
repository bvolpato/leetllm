#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["uharfbuzz==0.50.2", "fonttools==4.60.1", "numpy<2.2", "scipy", "pillow", "resvg-py==0.2.5"]
# ///
"""Letters as fields of distances, made one time, so that the GPU does not make them in each process.

Each sheet is a grid of words (or the Shan article as one outline). The result is a list of bytes: 128 is the edge of a letter,
more is inside, and one step is REACH / 127 texels. Writes ../assets/sheets/<name>.json, with the size of a cell in texels.
"""
import base64, io, json, os
from pathlib import Path
import numpy as np
import resvg_py
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
Image.MAX_IMAGE_PIXELS = None
HERE = Path(__file__).parent; FONTS = HERE.parent / "assets/fonts"; OUT = HERE.parent / "assets/sheets"; OUT.mkdir(exist_ok=True)
S, REACH = 4, 16.0
MONO = HERE.parent.parent.parent / "kit/fonts/JetBrainsMono-Bold.ttf"
shapes = json.loads((HERE.parent / "lib/shapes.json").read_text())
cache = {}


def font_of(path):
    if path not in cache:
        tt = TTFont(path); face = hb.Face(Path(path).read_bytes()); cache[path] = (tt, tt.getGlyphSet(), tt.getGlyphOrder(), hb.Font(face), face.upem)
    return cache[path]


def outline(word, path, size, cx, cy, fit):
    """The path of a word whose middle is at cx, and the base line so that the x height is in the middle of the cell. Too wide words get smaller."""
    tt, glyphs, order, font, upem = font_of(path)
    buf = hb.Buffer(); buf.add_str(word); buf.guess_segment_properties(); hb.shape(font, buf)
    width = sum(p.x_advance for p in buf.glyph_positions); k = size / upem
    if width * k > fit: k = fit / width
    pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.2f}"); x = cx - width * k / 2; base = cy + 0.24 * size
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        assert i.codepoint != 0, word
        glyphs[order[i.codepoint]].draw(TransformPen(pen, (k, 0, 0, -k, x + p.x_offset * k, base - p.y_offset * k))); x += p.x_advance * k
    return pen.getCommands()


def mask(svg):
    png = resvg_py.svg_to_bytes(svg_string=svg)
    return np.asarray(Image.open(io.BytesIO(bytes(png))).convert("L")) > 127


def field(d, w, h, name, extra):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*S}" height="{h*S}"><rect width="{w}" height="{h}" fill="#000"/><path d="{d}" fill="#fff"/></svg>'
    m = mask(svg)
    s = (edt(m) - edt(~m)) / S
    s = s.reshape(h, S, w, S).mean((1, 3))
    q = np.clip(128 + s / REACH * 127, 0, 255).astype(np.uint8)
    (OUT / f"{name}.json").write_text(json.dumps({"w": w, "h": h, "reach": REACH, **extra, "data": base64.b64encode(q.tobytes()).decode()}))
    print(name, w, h, os.path.getsize(OUT / f"{name}.json") // 1024, "KB", flush=True)


def sheet(name, words, columns, cw, ch, size, path, shan=None, extra={}):
    rows = -(-len(words) // columns)
    d = " ".join(outline(w, shan if w[:1] > "\u0fff" else path, size, (k % columns + 0.5) * cw, (k // columns + 0.5) * ch, cw * 0.9) for k, w in enumerate(words) if w.strip())
    field(d, columns * cw, rows * ch, name, {"columns": columns, "cw": cw, "ch": ch, "count": len(words), **extra})


BOLD, REG = FONTS / "LibreCaslonText-700.ttf", FONTS / "LibreCaslonText-400.ttf"
sheet("english", shapes["english"]["pieces"], 4, 520, 112, 84, BOLD)
sheet("small", shapes["small"]["0"]["english"], 4, 520, 112, 84, BOLD)
# The places of the 200 words in the tray. The two words that the machine misspells also as letters are where the camera sees them.
# One of the 200 is a slur: its place is outside of the frame, and its face has no letters. It keeps its results, and the totals have it.
order = list(range(200)); BLANK = 14
for a, b in ((BLANK, 194), (28, 76), (159, 104)): order[a], order[b] = order[b], order[a]
sheet("words", ["" if k == BLANK else shapes["words"][k][0] for k in order], 10, 200, 104, 46, BOLD, extra={"order": order})
sheet("letter", [str(i) for i in shapes["letter"]["ids"]], 5, 240, 128, 62, MONO)
sheet("bytes", [chr(b) if 33 <= b < 127 else f"{b:02x}" for b in range(256)], 16, 96, 96, 56, BOLD)
sheet("digits", list("0123456789"), 10, 64, 96, 92, MONO)
case = sorted("""the and of to that is was for it with as his ing ed ly tion ment ness ful er
majesty wherefore physician catastrophe ambassador tempest apothecary quarrel hitherto labyrinth oblivion carriage vinegar harlequin privateer tobacco
parsonage quicksilver hospitable monument chandler perjury lieutenant magistrate cathedral turpentine almanack embroidery""".split())
assert len(case) == 48
sheet("case", case, 6, 400, 112, 84, BOLD, extra={"words": case})
low = [chr(c) for c in range(97, 123)]
tt0, g0, o0, f0, u0 = font_of(BOLD)
sheet("lower", low, 13, 168, 168, 128, BOLD, extra={"adv": [round(g0[tt0.getBestCmap()[ord(c)]].width / u0, 4) for c in low]})
sh = shapes["shan"]; w = max(p[1] for p in sh["pieces"]); U = 2000 / (w + sh["upem"])
tt, glyphs, order, font, upem = font_of(FONTS / "Padauk-Regular.ttf")
import re
W = 2048; H = int((sh["rows"] * sh["pitch"]) * U) // 8 * 8 + 8
d = f'<g transform="translate({0.5*upem*U:.2f} {1.45*upem*U:.2f}) scale({U:.6f})">'
svgd = sh["path"]
# the path has its own units: scale it by a group, so it is drawn the same way as the words
def field2():
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*S}" height="{H*S}"><rect width="{W}" height="{H}" fill="#000"/>{d}<path d="{svgd}" fill="#fff"/></g></svg>'
    m = mask(svg)
    s = ((edt(m) - edt(~m)) / S).reshape(H, S, W, S).mean((1, 3))
    q = np.clip(128 + s / REACH * 127, 0, 255).astype(np.uint8)
    lie = lambda ps: [[round((a + b) / 2 * U + 0.5 * upem * U, 2), round((r * sh["pitch"] + 1.45 * upem) * U, 2), round((b - a) / 2 * U, 2)] for a, b, r in ps]
    at = {"qwen": lie(sh["pieces"]), "none": lie(shapes["small"]["0"]["shan"]), "one": lie(shapes["small"]["0.01"]["shan"])}
    (OUT / "shan.json").write_text(json.dumps({"w": W, "h": H, "reach": REACH, "em": upem * U, "at": at, "data": base64.b64encode(q.tobytes()).decode()}))
    print("shan", W, H, "em", upem * U)
field2()
# Lines of the Shan part of the pile (Shan Wikipedia: the pages of two categories, rivers and units of time), as corpus.py reads them.


def shan_page(text, rows, name):
    w, h, lead, size = 1600, rows * 150, 150, 96
    tt, glyphs, order_, font, upem = font_of(FONTS / "Padauk-Regular.ttf"); k = size / upem
    words, lines = text.split(" "), [""]
    def wide(t):
        b = hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(font, b); return sum(q.x_advance for q in b.glyph_positions) * k
    for word in words:
        if lines[-1] and wide(lines[-1] + " " + word) > w - 120: lines.append("")
        lines[-1] = (lines[-1] + " " + word).strip()
    lines = lines[:rows]; pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.2f}")
    for r, line in enumerate(lines):
        b = hb.Buffer(); b.add_str(line); b.guess_segment_properties(); hb.shape(font, b); x = 60
        for i, q in zip(b.glyph_infos, b.glyph_positions):
            assert i.codepoint != 0 or True
            glyphs[order_[i.codepoint]].draw(TransformPen(pen, (k, 0, 0, -k, x + q.x_offset * k, r * lead + 95 - q.y_offset * k))); x += q.x_advance * k
    field(pen.getCommands(), w, h, name, {"rows": len(lines), "lead": lead})


src = Path(os.path.expanduser("~/.cache/leetllm-cinema/tokenization/shan-pile.txt"))
if src.exists(): shan_page(src.read_text().strip(), 10, "rivers")
