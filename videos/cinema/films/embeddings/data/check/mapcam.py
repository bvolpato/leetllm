#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""Where the boards of the map stand in the frame: on land or in water. It imports nothing of the film.

The camera is the camera of scenes/map.ts at the moment when the sand is all there (4.6 units along the flight, 3.3 high),
and at the end of the scene. The boards are thinned near the plane as the film does it. Near means within nine units, 900 km.
"""
import base64, json, math, pathlib
import numpy as np
D = pathlib.Path(__file__).parent.parent
P = json.loads((D / 'plane.json').read_text())
C = json.loads((D / 'facts.json').read_text())['cities_at']
A = np.frombuffer(base64.b64decode(P['data']), '<i2').reshape(P['h'], P['w']) / 1000


def plane(la, lo):
    la, lo, a = math.radians(la), math.radians(lo - P['lon0']), math.radians(P['lat0'])
    k = 2 * 63.71 / (1 + math.sin(a) * math.sin(la) + math.cos(a) * math.cos(la) * math.cos(lo))
    return k * math.cos(la) * math.sin(lo), k * (math.cos(a) * math.sin(la) - math.sin(a) * math.cos(la) * math.cos(lo))


def land(x, y):
    i, j = round((x - P['x0']) / P['step']), round((y - P['y0']) / P['step'])
    return A[j, i] > 0 if 0 <= i < P['w'] and 0 <= j < P['h'] else False


B = [(n, km, *plane(la, lo)) for n, la, lo, km in C]
B = [b for b in B if abs(b[2]) < 33 and -19 < b[3] < 35]
AZ = math.radians(284)
R = plane(42.5, 10)
along = lambda d: (R[0] + math.sin(AZ) * (d - 4.6), R[1] + math.cos(AZ) * (d - 4.6))
MID, AHEAD = along(4.2), along(7.5)
far = lambda b, p: math.hypot(b[2] - p[0], b[3] - p[1])
kept = []
for b in sorted(B, key=lambda b: far(b, MID)):
    d = far(b, MID)
    if d > 9 or all(math.hypot(k[2] - b[2], k[3] - b[3]) > 1.35 - 0.085 * d or far(k, MID) > 9 for k in kept):
        kept.append(b)
named = {b[0] for b in sorted(kept, key=lambda b: far(b, AHEAD))[:96]}
print(len(kept), 'of', len(B), 'boards are drawn; with a name: Atlantis', 'Atlantis' in named, 'Jupiter', 'Jupiter' in named)
for what, go, z, pitch, az in (('the sand is there', 4.6, 3.3, -0.375, AZ), ('the end', 5.1, 4.0, -0.165, math.radians(270))):
    e = along(go)
    f = np.array([math.sin(az) * math.cos(pitch), math.cos(az) * math.cos(pitch), math.sin(pitch)])
    r = np.array([math.cos(az), -math.sin(az), 0])
    u = np.cross(r, f)
    for name, list_ in (('all boards', B), ('the boards that are drawn', kept)):
        near = []
        for b in list_:
            dx, dy = b[2] - e[0], b[3] - e[1]
            q = dx * dx + dy * dy
            v = np.array([dx, dy, -q / 1040 - z])
            s = v @ f
            if s > 0.2 and math.sqrt(q) < 9 and abs(1350 * (v @ r) / s) < 960 and abs(1350 * (v @ u) / s) < 540:
                near.append(b)
        wet = [b[0] for b in near if not land(b[2], b[3])]
        print(f'{what}, {name}: {len(near)} near in the frame, {len(near) - len(wet)} on land, median error {np.median([b[1] for b in near]):.0f} km, in water {wet}')
