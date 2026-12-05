#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "faster-whisper==1.1.1", "jiwer==3.1.0", "speechmos==0.0.1.1", "onnxruntime", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Experiment 3b, the control for purpose.py. The combs are those of GPTQ, gap for gap. The only difference: each slider goes
into the slot that is nearest to its mark. And the other way around: the plain combs of copy "4", and how many of its sliders
would be elsewhere. Writes samecombs.json."""
from lab import *
from ears import wer
FOUR = Path.home() / ".cache/leetllm-cinema/quantization/four.pt"
c = Copies(); F = torch.load(FOUR); differ = [0, 0]
def same_combs(n, W, g):
    Q = c.trays[n][0](F[n]).float(); out = torch.empty_like(W)
    for a in range(0, W.shape[1], 32):
        w = W[:, a:a + 32]; d, _ = gaps(w, Q[:, a:a + 32]); out[:, a:a + 32] = slot(w, d, 2)
    differ[0] += int(((out - Q).abs() > 1e-6 + 0.01 * out.abs()).sum()); differ[1] += W.numel(); return out
moved = c.operate(same_combs); rows = c.speak("4-same-combs-nearest")
out = {"moved": moved, "slidersThatDiffer": round(differ[0] / differ[1], 4), "wer": wer(TEXTS, [r["heard"] for r in rows]), "rows": rows}
print(moved, out["slidersThatDiffer"], out["wer"], [(r["heard"], r["mos"], r["seconds"], r["rms"]) for r in rows]); (HERE / "samecombs.json").write_text(json.dumps(out, indent=1))
