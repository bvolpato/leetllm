#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow"]
# ///
"""Unpack what git keeps in a small form: films/**/*.xz becomes the same file without .xz, and films/**/*.webp becomes a PNG.

    tools/unpack.py [film ...]

A file that is there already stays as it is. The README of a film says what else is not in git, and which command makes it."""
import lzma, os, sys
from pathlib import Path
from PIL import Image

STUDIO = Path(os.environ.get('LEETLLM_CINEMA_STUDIO') or Path(__file__).resolve().parents[1])
folders = [STUDIO / 'films' / name for name in sys.argv[1:]] or [STUDIO / 'films']
for folder in folders:
    for small in sorted([*folder.rglob('*.xz'), *folder.rglob('*.webp')]):
        if any(part in ('node_modules', 'dist') for part in small.parts):
            continue
        full = small.with_suffix('') if small.suffix == '.xz' else small.with_suffix('.png')
        if full.exists():
            continue
        if small.suffix == '.xz':
            full.write_bytes(lzma.decompress(small.read_bytes()))
        else:
            Image.open(small).convert('RGBA').save(full)
        print(full.relative_to(STUDIO))
