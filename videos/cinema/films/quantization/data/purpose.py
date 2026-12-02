#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "faster-whisper==1.1.1", "jiwer==3.1.0", "speechmos==0.0.1.1", "onnxruntime", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Experiment 3. Four slots, the same comb for each 32 sliders. First each slider goes into the nearest slot. Then GPTQ: the
slot is chosen so that the sum comes out right for ten practice sentences, none of which is in the test. Writes purpose.json."""
from lab import *
from ears import wer
c = Copies(); out = {"copies": {}}
t = time.time(); H = came_through(c.model, [phonemes(" ".join(PRACTICE[i:i + 2])) for i in range(0, 10, 2)]); print("came through", len(H), f"{time.time() - t:.0f}s", flush=True)
def copy(name, fn):
    t = time.time(); moved = c.operate(fn); tq = time.time() - t; rows = c.speak(name)
    out["copies"][name] = {"moved": moved, "wer": wer(TEXTS, [r["heard"] for r in rows]), "rows": rows}
    print(name, moved, out["copies"][name]["wer"], [r["mos"] for r in rows], [r["seconds"] for r in rows], [r["heard"] for r in rows], f"{tq:.0f} + {time.time() - t - tq:.0f}s", flush=True)
keep = {}
def near(n, W, g): return nearest(W, 2, 32)
far = [0, 0]
def purpose(n, W, g):
    if n not in H: return nearest(W, 2, 32)
    Q = on_purpose(W, H[n], 2, 32); N = nearest(W, 2, 32)
    far[0] += int(((Q - N).abs() > 1e-6).sum()); far[1] += W.numel()
    return Q
FOUR = Path.home() / ".cache/leetllm-cinema/quantization/four.pt"; FOUR.parent.mkdir(parents=True, exist_ok=True)
if "--weights" in sys.argv: c.operate(purpose)  # Only the weights, for takes.py and needle.py: 4 minutes less of listening
else:
    copy("4", near); copy("4-on-purpose", purpose)
out["trays"] = len(H); out["otherSlotThanNearest"] = round(far[0] / far[1], 4); print(out["otherSlotThanNearest"])
torch.save({n: p.data for n, p in c.model.named_parameters() if n in c.trays}, FOUR)
if "--weights" not in sys.argv: (HERE / "purpose.json").write_text(json.dumps(out, indent=1))
