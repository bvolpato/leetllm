# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools"]
# ///
"""Inter (SIL Open Font License) with its own capital I that has serifs (glyph I.1), so that nobody reads the token I as a 1."""
import sys
from fontTools.ttLib import TTFont
src = sys.argv[1]
for weight in ("SemiBold", "Bold"):
    f = TTFont(f"{src}/Inter-{weight}.ttf")
    for t in f["cmap"].tables:
        if 0x49 in t.cmap: t.cmap[0x49] = "I.1"
    for n in f["name"].names:
        if n.nameID in (1, 4, 6, 16): n.string = str(n.toUnicode()).replace("Inter", "Film Sans")
    f.save(f"FilmSans-{weight}.ttf")
    print(weight, f["hmtx"]["I"], f["hmtx"]["I.1"])
