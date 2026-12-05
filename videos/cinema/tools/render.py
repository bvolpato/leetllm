#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""Render a LeetLLM film in parts, one part at a time for the whole machine.

    render.py <slug> --draft      768 px, 15 fps, draft samples: for the critic
    render.py <slug> --final      1920 px, 30 fps, full samples
    render.py <slug> --draft --range 100:140     a part of the film, with its sound

Before it: narrated voice, marks, score and mix of Vizmatic, so that the film has narration.wav (see README.md).
It copies the film first, so that the director can go on with the work. Each part waits for the lock of the
GPU. A part that is done stays: the same command goes on where it stopped, when the copy is the same.
A frame that differs from both of its neighbors in one place is drawn again. The movie has the mix (narration.wav).

VIZMATIC is the folder of a build of Vizmatic. The default is node_modules/vizmatic of the film, then of the studio.
LEETLLM_CINEMA_STUDIO is the folder with films/ and kit/. The default is the folder above this one.
LEETLLM_CINEMA_CACHE is the folder of the lock, the copies and the parts. The default is leetllm-cinema in the cache folder of the user.
"""
import argparse, fcntl, hashlib, json, os, shutil, subprocess, sys, time, wave
from pathlib import Path
import numpy as np

STUDIO = Path(os.environ.get('LEETLLM_CINEMA_STUDIO') or Path(__file__).resolve().parents[1])
CACHE = Path(os.environ.get('LEETLLM_CINEMA_CACHE') or Path(os.environ.get('XDG_CACHE_HOME') or Path.home() / '.cache') / 'leetllm-cinema')
FARM = CACHE / 'farm'
SMALL = (96, 54)


def say(*words):
    print(time.strftime('%H:%M:%S'), *words, flush=True)


def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', str(path)], capture_output=True, text=True)
    return int(out.stdout.strip().strip(',') or 0) if out.returncode == 0 else 0


def small(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-vf', f'scale={SMALL[0]}:{SMALL[1]}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, SMALL[1], SMALL[0], 3).astype(np.int16)


def odd(path):
    """Frames that differ from both neighbors in a block, while the neighbors agree: (frame, row, column)."""
    f = small(path)
    if len(f) < 3:
        return set()
    b = f.reshape(len(f), 9, 6, 16, 6, 3).mean(axis=(2, 4))  # 9 by 16 blocks
    a, m, c = b[:-2], b[1:-1], b[2:]
    far = np.minimum(np.abs(m - a), np.abs(m - c)).max(-1)
    near = np.abs(a - c).max(-1)
    # Where the whole picture moves, a block can differ from both by itself.
    calm = np.median(near, axis=(1, 2)) < 5
    hit = (far > 30) & (near < 9) & calm[:, None, None]
    return {(int(i) + 1, int(r), int(k)) for i, r, k in zip(*np.where(hit))}


class Lock:
    """One render at a time. Who waits longest is next: each one that waits has a ticket, a file with the time and its process."""
    def __init__(self, path):
        self.file = open(path, 'a')
        self.tickets = Path(str(path) + '.wait'); self.tickets.mkdir(exist_ok=True)

    def first(self):
        for ticket in sorted(self.tickets.iterdir()):
            parts = ticket.name.split('-')
            if len(parts) < 2 or not parts[1].isdigit():
                continue
            pid = int(parts[1])
            try:
                os.kill(pid, 0)
            except ProcessLookupError:
                ticket.unlink(missing_ok=True); continue
            except PermissionError:
                pass
            return pid == os.getpid()
        return True

    def __enter__(self):
        start = time.time()
        mine = self.tickets / f'{start:.3f}-{os.getpid()}'; mine.touch()
        try:
            while True:
                if self.first():
                    try:
                        fcntl.flock(self.file, fcntl.LOCK_EX | fcntl.LOCK_NB)
                        break
                    except BlockingIOError:
                        pass
                time.sleep(1)
        finally:
            mine.unlink(missing_ok=True)
        self.waited = time.time() - start
        return self

    def __exit__(self, *_):
        fcntl.flock(self.file, fcntl.LOCK_UN)
        time.sleep(3)  # so that another film can take it


def key(folder):
    h = hashlib.sha256()
    for p in sorted(folder.rglob('*')):
        rel = p.relative_to(folder)
        if p.is_file() and not any(x in ('node_modules', 'dist', 'stills', 'parts') or x.startswith('.') for x in rel.parts):
            h.update(str(rel).encode()); h.update(p.read_bytes())
    return h.hexdigest()[:12]


def shared_files(slug, stage):
    """Copy sibling inputs and include their contents in the render cache key."""
    if slug == 'transformer-3':
        dest = stage / 'films/transformer-2'
        source = STUDIO / 'films/transformer-2'
        subprocess.run(['rsync', '-a', '--delete', '--exclude', 'node_modules', '--exclude', 'dist',
                        '--exclude', 'stills*', '--exclude', 'audio', '--exclude', '*.wav',
                        f'{source}/', f'{dest}/'], check=True)
        return key(dest)
    if slug == 'moe-2':
        for rel in ('moe/data/presses.json', 'moe/assets/fonts/Gloock-Regular.ttf'):
            dest = stage / 'films' / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(STUDIO / 'films' / rel, dest)
        return key(stage / 'films/moe')
    return ''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('slug')
    kind = ap.add_mutually_exclusive_group(required=True)
    kind.add_argument('--draft', action='store_true'); kind.add_argument('--final', action='store_true')
    ap.add_argument('--range'); ap.add_argument('--fps', type=int); ap.add_argument('--width', type=int)
    ap.add_argument('--part', type=float, default=15); ap.add_argument('--jobs', type=int, default=1)
    a = ap.parse_args()
    fps, width, quality = (15, 768, 'draft') if a.draft else (30, 1920, 'standard')
    fps, width = a.fps or fps, a.width or width
    film = STUDIO / 'films' / a.slug
    if not (film / 'film.ts').exists():
        sys.exit(f'no film in {film}')
    own = film / 'node_modules/vizmatic'  # a film can have its own build of the library
    library = (Path(os.environ['VIZMATIC']).expanduser() if os.environ.get('VIZMATIC') else own if own.exists() else STUDIO / 'node_modules/vizmatic').resolve()
    if not (library / 'dist/cli.js').exists():
        sys.exit(f'no build of Vizmatic in {library}: see README.md')
    if not (film / 'narration.wav').exists():
        sys.exit('no narration.wav: make the mix first (narrated mix)')
    name = f"{a.slug}-{'draft' if a.draft else 'final'}"
    stage = FARM / 'stage' / name
    stage.mkdir(parents=True, exist_ok=True)
    subprocess.run(['rsync', '-a', '--delete', '--exclude', 'node_modules', '--exclude', 'films', '--exclude', 'screening', '--exclude', 'tools', f'{STUDIO}/', f'{stage}/'], check=True)
    (stage / 'films').mkdir(exist_ok=True)
    subprocess.run(['rsync', '-a', '--delete', '--exclude', 'dist', '--exclude', 'stills', '--exclude', 'node_modules', f'{film}/', f'{stage}/films/{a.slug}/'], check=True)
    (stage / 'node_modules').mkdir(exist_ok=True)
    link = stage / 'node_modules/vizmatic'
    if link.is_symlink(): link.unlink()
    link.symlink_to(library)
    work = stage / 'films' / a.slug
    shared = shared_files(a.slug, stage)
    ident = f'{key(work)}{shared}-{key(stage / "kit")}-{library.name}-{fps}-{width}-{quality}-{a.part:g}'
    parts = FARM / 'parts' / name
    if (parts / 'ident').exists() and (parts / 'ident').read_text() != ident:
        shutil.rmtree(parts)
    parts.mkdir(parents=True, exist_ok=True); (parts / 'ident').write_text(ident)
    with wave.open(str(work / 'narration.wav')) as w:
        whole = w.getnframes() / w.getframerate()
    first, last = (float(x) for x in a.range.split(':')) if a.range else (0, whole)
    if first < 0 or last <= first:
        sys.exit(f'invalid range {first:g}:{last:g}')
    total = round(last * fps) - round(first * fps)
    step = round(a.part * fps)
    edges = list(range(round(first * fps), round(last * fps), step)) + [round(last * fps)]
    say(name, f'{first:g} to {last:g} s, {total} frames, {len(edges) - 1} parts, library {library.name}, snapshot {ident[:12]}')
    began, drawn = time.time(), 0
    lock = Lock(FARM / 'gpu.lock')
    cli = library / 'dist/cli.js'
    # A look at the whole film first: a film where one shot lies over all others is not drawn.
    pre = parts / 'pre'
    if not (pre / '.ok').exists() and last - first > 60:
        shutil.rmtree(pre, ignore_errors=True)
        times = [first + (k + 0.5) * (last - first) / 16 for k in range(16)]
        with lock:
            subprocess.run(['node', str(cli), 'film', 'film.ts', '--look', 'midnight', '--quality', 'draft', '--out', str(pre), '--frame', ','.join(f'{t:.3f}' for t in times), '--width', '480'], cwd=work, capture_output=True, text=True, timeout=1500)
        shots = [small(png)[0] for png in sorted(pre.glob('film_t*.png'))]
        same = sum(1 for k in range(1, len(shots)) if np.abs(shots[k] - shots[k - 1]).mean() < 6)
        say(f'a look at {len(shots)} moments: {same} are like the one before')
        if len(shots) < 16 or same > 9:
            sys.exit('the film does not change, or a moment cannot be drawn: look at ' + str(pre))
        (pre / '.ok').touch()
    for n, (i, j) in enumerate(zip(edges, edges[1:])):
        out = parts / f'p{i:06d}.mp4'
        if out.exists() and probe(out) == j - i:
            continue
        for attempt in range(4):
            tmp = parts / 'tmp'; tmp.mkdir(exist_ok=True)
            part_jobs = 1 if attempt >= 2 else a.jobs
            cmd = ['nice', '-n', '10', 'node', str(cli), 'film', 'film.ts', '--look', 'midnight', '--quality', quality, '--fps', str(fps), '--width', str(width), '--backend', 'cpu',
                   '--range', f'{i / fps:.6f}:{j / fps:.6f}', '--name', f'p{i:06d}', '--out', str(tmp)] + (['--jobs', str(part_jobs)] if part_jobs > 1 else [])
            with lock:
                start = time.time()
                try:
                    run = subprocess.run(cmd, cwd=work, capture_output=True, text=True, timeout=3000)
                except subprocess.TimeoutExpired:
                    say(f'part {n + 1}: no end after 50 minutes, again'); continue
            made = tmp / f'p{i:06d}.mp4'
            count = probe(made) if made.exists() else 0
            if run.returncode or count != j - i:
                say(f'part {n + 1}: exit {run.returncode}, {count} of {j - i} frames'); print((run.stdout + run.stderr)[-1500:], flush=True)
                continue
            strange = odd(made)
            if strange and attempt < 3:
                frames = sorted({f for f, _, _ in strange})[:6]
                film_frames = small(made)
                # A frame that comes out the same two times is the film, and not damage.
                older = sorted(parts.glob(f'odd-{i:06d}-*.mp4'))
                if older:
                    before = small(older[-1])
                    frames = [f for f in frames if f < len(before) and np.abs(before[f] - film_frames[f]).max() > 12]
                stills = parts / 'stills'; shutil.rmtree(stills, ignore_errors=True)
                times = ','.join(f'{(i + f) / fps:.6f}' for f in frames)
                with lock if frames else open(os.devnull):
                    if frames: subprocess.run(['node', str(cli), 'film', 'film.ts', '--look', 'midnight', '--quality', quality, '--out', str(stills), '--frame', times, '--width', str(SMALL[0] * 5)], cwd=work, capture_output=True, text=True, timeout=1500)
                bad = []
                for f, png in zip(frames, sorted(stills.glob('film_t*.png'))):
                    one = small(png)[0]
                    if np.abs(one.reshape(9, 6, 16, 6, 3).mean(axis=(1, 3)) - film_frames[f].reshape(9, 6, 16, 6, 3).mean(axis=(1, 3))).max() > 36:
                        bad.append(round((i + f) / fps, 2))
                if bad:
                    say(f'part {n + 1}: damaged frames at {bad} s, again'); shutil.copy(made, parts / f'odd-{i:06d}-{attempt}.mp4'); continue
            made.replace(out); drawn += j - i
            secs = time.time() - start
            say(f'part {n + 1} of {len(edges) - 1}: {j - i} frames in {secs:.0f} s ({(j - i) / secs:.1f} fps), waited {lock.waited:.0f} s' + (', flashes checked' if strange else ''))
            break
        else:
            sys.exit(f'part {n + 1} failed')
    listing = parts / 'list.txt'
    listing.write_text(''.join(f"file '{parts / f'p{i:06d}.mp4'}'\n" for i in edges[:-1]))
    dist = film / 'dist'; dist.mkdir(exist_ok=True)
    target = dist / (f'{name}.mp4' if not a.range else f'{name}-{first:g}-{last:g}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(listing), '-ss', f'{first:.6f}', '-t', f'{last - first:.6f}', '-i', str(work / 'narration.wav'),
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-aac_pns', '0', '-b:a', '384k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', str(target)], check=True)
    if a.final:
        loud = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(target), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]
        peaks = [float(line.split()[1]) for line in loud.splitlines() if 'Peak:' in line]
        say(f'sound: true peak {peaks[-1]:.1f} dBFS' + (' TOO HIGH, master the sound again' if peaks[-1] > -1.0 else '')) if peaks else say('sound: no peak found')
    say(f'wrote {target}, {probe(target)} frames of {total}, {drawn} drawn in {(time.time() - began) / 60:.0f} minutes')


main()
