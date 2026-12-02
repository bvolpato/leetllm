"""A machine that listens: faster-whisper small.en writes down what it hears. And DNSMOS P.835 (Microsoft) gives the sound of a
voice a mark from 1 to 5. No person is in these numbers."""
import re
import librosa, numpy as np
from faster_whisper import WhisperModel
from jiwer import wer as _wer
from speechmos import dnsmos
_w = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=6)
_16k = lambda a: np.clip(librosa.resample(np.clip(np.nan_to_num(a), -1, 1).astype(np.float32), orig_sr=24000, target_sr=16000), -1, 1)


def hear(a):
    seg, _ = _w.transcribe(_16k(a), beam_size=1, language="en", condition_on_previous_text=False, temperature=0, max_new_tokens=80)
    return " ".join(s.text.strip() for s in seg)


def mos(a): return round(float(dnsmos.run(_16k(a), 16000)["ovrl_mos"]), 2)


WORDS = {"2": "two", "4": "four", "7": "seven", "16": "sixteen", "32": "thirty two", "81": "eighty one", "82": "eighty two"}
def plain(s): return " ".join(WORDS.get(w, w) for w in re.sub(r"[^a-z0-9 ]", " ", s.lower().replace("no body", "nobody")).split())
def wer(said, heard): return round(_wer([plain(t) for t in said], [plain(h) or "-" for h in heard]), 3)
