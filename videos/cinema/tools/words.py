#!/usr/bin/env python3
"""What a cold reader gets: the sentences in order, with numbers, and the quiz.

    tools/words.py <film> <quiz file> [n]

It writes viewers/<film>-script[n]/{words.txt,quiz.txt} in the scratch folder (LEETLLM_CINEMA_CACHE)."""
import json, os, re, sys
from pathlib import Path
if len(sys.argv) < 3:
    sys.exit(__doc__)
film, quiz = sys.argv[1], Path(sys.argv[2]); n = sys.argv[3] if len(sys.argv) > 3 else ''
CACHE = Path(os.environ.get('LEETLLM_CINEMA_CACHE') or Path(os.environ.get('XDG_CACHE_HOME') or Path.home() / '.cache') / 'leetllm-cinema')
STUDIO = Path(os.environ.get('LEETLLM_CINEMA_STUDIO') or Path(__file__).resolve().parents[1])
out = CACHE / 'viewers' / f'{film}-script{n}'; out.mkdir(parents=True, exist_ok=True)
d = json.load(open(STUDIO / 'films' / film / 'script.json'))
k = 0; lines = []
for s in d['scenes']:
    for b in s['beats']:
        for sent in re.split(r'(?<=[.?!:])\s+(?=[A-Z0-9"])', b['say'].strip()):
            k += 1; lines.append(f'{k}. {sent}')
    lines.append('')
(out / 'words.txt').write_text('\n'.join(lines))
(out / 'quiz.txt').write_text(quiz.read_text())
print(out, k, 'sentences', sum(len(b['say'].split()) for s in d['scenes'] for b in s['beats']), 'words')
