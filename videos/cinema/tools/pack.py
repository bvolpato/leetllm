#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["faster-whisper", "pillow", "numpy"]
# ///
"""What a viewer gets, and nothing else: sheets of frames with their times, and the words that a recognizer hears with their times.

    tools/pack.py <name> <movie>

It writes viewers/<name>/{sheet-01.jpg, ..., heard.txt} in the scratch folder (LEETLLM_CINEMA_CACHE)."""
import os, subprocess, sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from faster_whisper import WhisperModel

if len(sys.argv) < 3:
    sys.exit(__doc__)
CACHE = Path(os.environ.get('LEETLLM_CINEMA_CACHE') or Path(os.environ.get('XDG_CACHE_HOME') or Path.home() / '.cache') / 'leetllm-cinema')
slug, movie = sys.argv[1], sys.argv[2]
out = CACHE / 'viewers' / slug
out.mkdir(parents=True, exist_ok=True)
frames = out / 'frames'; frames.mkdir(exist_ok=True)
for old in frames.glob('*.jpg'):
    old.unlink()
for old in out.glob('sheet-*.jpg'):
    old.unlink()
STEP = 1.5
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', movie, '-vf', f'fps=1/{STEP},scale=640:360:flags=area', str(frames / '%04d.jpg'), '-q:v', '3'], check=True)
pics = sorted(frames.glob('*.jpg'))
font = ImageFont.truetype(str(Path(__file__).resolve().parents[1] / 'kit/fonts/JetBrainsMono-Medium.ttf'), 20)
for n in range(0, len(pics), 12):
    sheet = Image.new('RGB', (3 * 640, 4 * 360))
    for k, p in enumerate(pics[n:n + 12]):
        im = Image.open(p).convert('RGB'); d = ImageDraw.Draw(im); t = (n + k) * STEP
        d.rectangle((0, 0, 92, 28), fill=(0, 0, 0)); d.text((6, 2), f'{int(t // 60)}:{t % 60:04.1f}', font=font, fill=(255, 255, 255))
        sheet.paste(im, ((k % 3) * 640, (k // 3) * 360))
    sheet.save(out / f'sheet-{n // 12 + 1:02d}.jpg', quality=88)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', movie, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], check=True, capture_output=True).stdout
segments, _ = WhisperModel('small.en', compute_type='int8').transcribe(np.frombuffer(raw, np.float32), word_timestamps=False, vad_filter=False)
(out / 'heard.txt').write_text('\n'.join(f'{int(s.start // 60)}:{s.start % 60:04.1f}  {s.text.strip()}' for s in segments) + '\n')
print(slug, len(pics), 'frames', len(list(out.glob('sheet-*.jpg'))), 'sheets')
