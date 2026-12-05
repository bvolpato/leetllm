#!/usr/bin/env python3
"""One heavy command at a time, for the whole machine.

    tools/one.py <command> [arguments]

It waits for its turn (first come, first served, with the same lock as render.py), runs the command with low priority, and gives
the turn back. Use it for everything that draws, encodes, tests in a browser, runs a model or a suite: stills, sheets, film --cost,
check --motion, narrated mix and score, a build, torch, whisper. Two heavy commands side by side make both slow and can damage frames.
render.py takes the same lock by itself: do not put it inside of one.py.

LEETLLM_CINEMA_CACHE is the folder of the lock and of all scratch files. The default is leetllm-cinema in the cache folder of the user.
"""
import fcntl, os, subprocess, sys, time
from pathlib import Path
CACHE = Path(os.environ.get('LEETLLM_CINEMA_CACHE') or Path(os.environ.get('XDG_CACHE_HOME') or Path.home() / '.cache') / 'leetllm-cinema')
FARM = CACHE / 'farm'
if len(sys.argv) < 2:
    sys.exit(__doc__)
tickets = FARM / 'gpu.lock.wait'; tickets.mkdir(parents=True, exist_ok=True)
start = time.time(); mine = tickets / f'{start:.3f}-{os.getpid()}'; mine.touch()
lock = open(FARM / 'gpu.lock', 'a')
def first():
    for t in sorted(tickets.iterdir()):
        parts = t.name.split('-')
        if len(parts) < 2 or not parts[1].isdigit():
            continue
        pid = int(parts[1])
        try:
            os.kill(pid, 0)
        except ProcessLookupError:
            t.unlink(missing_ok=True); continue
        except PermissionError:
            pass
        return pid == os.getpid()
    return True
try:
    try:
        while True:
            if first():
                try:
                    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB); break
                except BlockingIOError:
                    pass
            time.sleep(1)
    finally:
        mine.unlink(missing_ok=True)
    waited = time.time() - start
    if waited > 5:
        print(f'one.py: waited {waited:.0f} s for the turn', file=sys.stderr)
    try:
        code = subprocess.call(['nice', '-n', '10', *sys.argv[1:]])
    finally:
        fcntl.flock(lock, fcntl.LOCK_UN)
finally:
    lock.close()
sys.exit(code)
