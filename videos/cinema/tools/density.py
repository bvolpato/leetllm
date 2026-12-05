#!/usr/bin/env python3
"""How much a script asks of a listener: words a minute, long sentences, numbers, terms, first words that point at nothing.

    tools/density.py <film>

It reads script.json, timing.json and terms.json (a list of the terms that the film teaches) in films/<film>."""
import json, os, re, sys
from pathlib import Path
STUDIO = Path(os.environ.get('LEETLLM_CINEMA_STUDIO') or Path(__file__).resolve().parents[1])
if len(sys.argv) < 2:
    sys.exit(__doc__)
film = sys.argv[1]
base = STUDIO / 'films' / film
script = json.loads((base / 'script.json').read_text(encoding='utf-8'))
timing = json.loads((base / 'timing.json').read_text(encoding='utf-8'))
terms = json.loads((base / 'terms.json').read_text(encoding='utf-8')) if (base / 'terms.json').exists() else []


def total_seconds(data):
    scenes = data.get('scenes', [])
    if not scenes:
        return None
    if all(s.get('duration') is not None for s in scenes):
        return sum(s['duration'] for s in scenes) or None
    now = data.get('lead', 0.6)
    gap = data.get('gap', 0.4)
    for s in scenes:
        if s.get('start') is not None:
            now = s['start']
        for b in s.get('beats', []):
            now += b.get('duration', 0) + b.get('hold', 0)
        now += gap
    return (now + data.get('tail', 0)) or None


total = total_seconds(timing)
bad = []; words_all = 0; numbers_all = 0; n = 0; seen = {}
NUM = re.compile(r'\b(\d[\d,.]*|one half|half|hundred|thousand|million|billion|percent)\b', re.I)
for s in script['scenes']:
    w = sum(len(b['say'].split()) for b in s['beats']); words_all += w
    hold = sum(b.get('hold', 0) for b in s['beats'])
    numbers = sum(len([m for m in NUM.findall(b['say']) if m[:1].isdigit()]) for b in s['beats']); numbers_all += numbers
    print(f"{s['id']:10} {w:4} words, {numbers:3} numbers, rests {hold:.1f} s")
    for b in s['beats']:
        for sent in re.split(r'(?<=[.?!])\s+', b['say'].strip()):
            n += 1; k = len(sent.split())
            if k > 16: bad.append(f"{s['id']}: {k} words: {sent}")
            if re.match(r'(It|This|That|They|These|Those)\b', sent) and k < 4: bad.append(f"{s['id']}: points at nothing: {sent}")
            if len([m for m in NUM.findall(sent) if m[:1].isdigit()]) > 3: bad.append(f"{s['id']}: more than 3 numbers: {sent}")
        for t in terms:
            if re.search(r'\b' + re.escape(t) + r'\b', b['say'], re.I): seen[t] = seen.get(t, 0) + len(re.findall(r'\b' + re.escape(t) + r'\b', b['say'], re.I))
print(f'{n} sentences, {words_all} words, {numbers_all} numbers')
if total: print(f'{words_all / total * 60:.0f} words a minute, {numbers_all / total * 60:.1f} numbers a minute')
for t in terms: print(f'term {t}: said {seen.get(t, 0)} times' + ('  (under 4: say it again)' if seen.get(t, 0) < 4 else ''))
print('\n'.join(bad) if bad else 'sentences are clean')
