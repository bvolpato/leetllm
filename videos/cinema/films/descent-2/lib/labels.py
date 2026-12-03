# Writes lib/labels.json from the labels of the writer (data/labels.py): python3 lib/labels.py
import json, sys
from pathlib import Path
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(F / "data"))
from labels import ROWS
(F / "lib" / "labels.json").write_text("[\n" + ",\n".join(json.dumps({"id": i, "text": t, "px": p, "on": list(a), "off": list(b)}) for i, _, t, p, a, b in ROWS) + "\n]\n")
