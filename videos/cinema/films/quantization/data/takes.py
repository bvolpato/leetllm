#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["kokoro==0.9.4", "torch==2.6.0", "numpy<2.3", "soundfile", "librosa", "faster-whisper==1.1.1", "jiwer==3.1.0", "pyloudnorm", "speechmos==0.0.1.1", "onnxruntime", "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""Experiment 4. The script of the film, said by the patient. Each beat is a take of the model with sixteen slots (the Q4_0
comb for each 32 sliders), but turn/4 is said with all numbers and agree/2 with four slots on purpose, at the loudness of the others. The takes go to
audio/ with the names that `vizmatic narrated voice` looks for, so it keeps them: run this before that. A take that is there is
kept. A machine listens to each new take. Writes takes.json. FOUR is a copy of the weights of purpose.py.
With --compare: all beats with all numbers and with sixteen slots, and the machine listens to both. Writes compare.json. (The
compare.json here is of the first wording of the script, 523 words; the last three beats were tried with four slots there.)"""
import hashlib, shutil
from lab import *
from ears import hear, mos, wer, plain
import soundfile as sf
FILM = HERE.parent; OUT = FILM / "audio"; OUT.mkdir(exist_ok=True)
FOUR = Path.home() / ".cache/leetllm-cinema/quantization/four.pt"
script = json.loads((FILM / "script.json").read_text()); VOICE = {"name": "af_heart", "speed": 1.1}
WHOLE, LAST = {("turn", 4)}, {("agree", 2)}
STATE = HERE / "takes.json"; COMPARE = "--compare" in sys.argv
beats = [(s["id"], i, b["say"]) for s in script["scenes"] for i, b in enumerate(s["beats"])]


def take(model, text):
    """One beat, as tools/narration/voice.py makes it: sentence by sentence, with a breath of 0.17 s between."""
    audio, words, at = [], [], 0.0
    for g in pipe()(text, voice=VOICE["name"], speed=VOICE["speed"], split_pattern=r"(?<=[.?!])\s+"):
        v = pipe().load_voice(VOICE["name"]); o = model(g.phonemes, v[len(g.phonemes) - 1], VOICE["speed"], return_output=True)
        a = np.nan_to_num(o.audio.numpy()); pipe().join_timestamps(g.tokens, o.pred_dur)
        words += [{"text": t.text, "start": round(at + t.start_ts, 3), "end": round(at + t.end_ts, 3)} for t in g.tokens or [] if t.start_ts is not None and t.end_ts is not None and re.search(r"\w", t.text)]
        audio += [a, np.zeros(int(0.17 * 24000), np.float32)]; at += (len(a) + len(audio[-1])) / 24000
    return np.concatenate(audio[:-1]), words


c = Copies(); res = {}
kind = lambda s, i: "whole" if (s, i) in WHOLE else "four" if (s, i) in LAST else "sixteen"
name = lambda s, i, t: OUT / f"{s}-{i}-{hashlib.sha1(f'{VOICE["name"]}|{VOICE["speed"]}|{t}'.encode()).hexdigest()[:12]}.wav"
old = json.loads(STATE.read_text())["beats"] if STATE.exists() else {}
keep = lambda s, i, t: not COMPARE and name(s, i, t).exists() and any(b["say"] == t and b["film"] == kind(s, i) for b in old.values())
def pass_(which, fn, todo):
    if not todo: return
    if fn == "four": c.model.load_state_dict(c.full); c.model.load_state_dict(torch.load(FOUR), strict=False)
    else: c.operate(fn)
    for s, i, t in todo: res.setdefault(f"{s}/{i}", {})[which] = take(c.model, t)
sixteen = lambda n, W, g: nearest(W, 4, 32)
todo = [b for b in beats if not keep(*b)]
for which, fn in (("whole", None), ("sixteen", sixteen), ("four", "four")):
    pass_(which, fn, beats if COMPARE and which != "four" else [b for b in todo if kind(*b[:2]) == which])
def level(a):
    """Four slots are 1.8 LU quieter. Bring that take to the level of the others, or the ear hears the operation as a drop."""
    import pyloudnorm
    m = pyloudnorm.Meter(24000); have = [name(*b) for b in beats if kind(*b[:2]) == "sixteen" and name(*b).exists()]
    others = m.integrated_loudness(np.concatenate([sf.read(f)[0] for f in have])); own = m.integrated_loudness(a.astype(float))
    print(f"level: others {others:.1f} LUFS, four slots {own:.1f}", flush=True); return (a * 10 ** ((others - own) / 20)).astype(np.float32)


out = {"beats": {}}
for s, i, t in beats:
    k, r = f"{s}/{i}", res.get(f"{s}/{i}", {}); film = kind(s, i)
    if not r: out["beats"][k] = next(b for b in old.values() if b["say"] == t and b["film"] == film); continue
    b = out["beats"][k] = {"say": t, "film": film, "seconds": {}, "heard": {}, "mos": {}}
    for which, (a, w) in r.items(): b["seconds"][which], b["heard"][which], b["mos"][which] = round(len(a) / 24000, 2), hear(a), mos(a)
    if film in r:
        if film == "four": r[film] = (level(r[film][0]), r[film][1])
        wav = name(s, i, t); sf.write(wav, r[film][0], 24000, subtype="PCM_16"); wav.with_suffix(".json").write_text(json.dumps({"words": r[film][1], "duration": len(r[film][0]) / 24000}))
for which in (("whole", "sixteen") if COMPARE else ("film",)):
    g = lambda b, what: b[what].get(b["film"] if which == "film" else which)
    bs = [b for b in out["beats"].values() if g(b, "heard") is not None]
    out[which] = {"beats": len(bs), "seconds": round(sum(g(b, "seconds") for b in bs), 1), "wer": wer([b["say"] for b in bs], [g(b, "heard") for b in bs]), "mos": round(float(np.mean([g(b, "mos") for b in bs])), 3), "wrong": [{"said": b["say"], "heard": g(b, "heard")} for b in bs if plain(b["say"]) != plain(g(b, "heard"))]}
    print(which, json.dumps(out[which], indent=0), flush=True)
(HERE / "compare.json" if COMPARE else STATE).write_text(json.dumps(out, indent=1))
for f in OUT.glob("*.wav"):
    if f.name not in {name(*b).name for b in beats}: f.unlink(); f.with_suffix(".json").unlink(missing_ok=True)
