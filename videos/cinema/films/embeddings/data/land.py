#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "matplotlib"]
# ///
"""The sand under the water: where the land of the Earth really is, as a small grid for the film.

Natural Earth 50m land polygons, on a grid of the part of the world that the film flies over. The machine never saw this.
"""
import json, pathlib
import numpy as np
from matplotlib.path import Path

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
HERE = pathlib.Path(__file__).parent
SRC = ROOT / 'dl-ne/land50.json'
W, H = 360, 180
WEST, EAST, SOUTH, NORTH = -130.0, 50.0, 5.0, 75.0
polys = []
for f in json.loads(SRC.read_text())['features']:
    g = f['geometry']
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        ring = np.array(poly[0], float)
        if ring[:, 0].max() < WEST - 5 or ring[:, 0].min() > EAST + 5 or ring[:, 1].max() < SOUTH - 5 or ring[:, 1].min() > NORTH + 5:
            continue
        polys.append(ring)
lon = np.linspace(WEST, EAST, W)
lat = np.linspace(SOUTH, NORTH, H)
pts = np.stack(np.meshgrid(lon, lat), -1).reshape(-1, 2)
land = np.zeros(len(pts), bool)
for ring in polys:
    land |= Path(ring).contains_points(pts)
land = land.reshape(H, W)
out = dict(west=WEST, east=EAST, south=SOUTH, north=NORTH, w=W, h=H, land=[int(x) for x in land.ravel()])
(HERE / 'land.json').write_text(json.dumps(out))
print('land', land.mean().round(3), 'of the window is ground,', land.sum(), 'cells')
