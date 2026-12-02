#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "matplotlib", "scipy"]
# ///
"""How far every place of the North Atlantic is from the coast, for the shot where the world comes up.

Natural Earth 50m land, on a grid of a quarter of a degree. The value is kilometres: more than zero on land, less
than zero at sea. The film makes the water shallow near the coast from this, which is not true bathymetry.
"""
import json, pathlib
import numpy as np
from matplotlib.path import Path
from scipy.ndimage import distance_transform_edt

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
HERE = pathlib.Path(__file__).parent
WEST, EAST, SOUTH, NORTH, STEP = -101.0, 26.0, 14.0, 71.0, 0.25
W, H = int((EAST - WEST) / STEP), int((NORTH - SOUTH) / STEP)
lon = WEST + (np.arange(W) + 0.5) * STEP
lat = SOUTH + (np.arange(H) + 0.5) * STEP
pts = np.stack(np.meshgrid(lon, lat), -1).reshape(-1, 2)
land = np.zeros(len(pts), bool)
for f in json.loads((ROOT / 'dl-ne/land50.json').read_text())['features']:
    g = f['geometry']
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        ring = np.array(poly[0], float)
        if ring[:, 0].max() < WEST or ring[:, 0].min() > EAST or ring[:, 1].max() < SOUTH or ring[:, 1].min() > NORTH:
            continue
        land |= Path(ring).contains_points(pts)
land = land.reshape(H, W)
# One cell is this many kilometres, east and north. The grid is read as if the cells were square, so the
# distance is measured in cells and then turned into kilometres at the middle of the window.
kx = STEP * 111.32 * np.cos(np.radians((SOUTH + NORTH) / 2)), STEP * 110.57
cell = float(np.mean(kx))
out = (distance_transform_edt(land) - distance_transform_edt(~land)) * cell
out = np.clip(out, -900, 900)
data = dict(west=WEST, east=EAST, south=SOUTH, north=NORTH, w=W, h=H, cell_km=round(cell, 3),
            km=[round(float(v), 1) for v in out.ravel()])
(HERE / 'coast.json').write_text(json.dumps(data))
print('grid', W, 'by', H, 'cell', round(cell, 1), 'km; land', round(float(land.mean()), 3),
      '; sea reaches', round(float(out.min())), 'km from a coast')
