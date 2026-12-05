#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow", "scipy"]
# ///
"""The coast of the North Atlantic on a plane, for the shot from the aeroplane.

Natural Earth 1:50m land (public domain), in a stereographic projection around 49 N, 12 W: a unit is 100 km there. The value
is the distance to the nearest coast in kilometres: more than zero on land. It is stored as whole numbers of 16 bits, in base64.
"""
import base64, json, pathlib
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
HERE = pathlib.Path(__file__).parent
LAT0, LON0, R = 49.0, -12.0, 63.71
X0, X1, Y0, Y1, STEP, FINE = -33.6, 33.6, -19.2, 36.0, 0.06, 2


def plane(lat, lon):
    la, lo, a = np.radians(lat), np.radians(np.asarray(lon) - LON0), np.radians(LAT0)
    k = 2 * R / (1 + np.sin(a) * np.sin(la) + np.cos(a) * np.cos(la) * np.cos(lo))
    return k * np.cos(la) * np.sin(lo), k * (np.cos(a) * np.sin(la) - np.sin(a) * np.cos(la) * np.cos(lo))


if __name__ == '__main__':
    step = STEP / FINE
    W, H = int(round((X1 - X0) / step)), int(round((Y1 - Y0) / step))
    img = Image.new('L', (W, H), 0)
    draw = ImageDraw.Draw(img)
    for f in json.loads((ROOT / 'dl-ne/land50.json').read_text())['features']:
        g = f['geometry']
        for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            for j, ring in enumerate(poly):
                r = np.array(ring, float)
                # Long sides of a polygon are curves on the plane, and what is far from the window is left out.
                if r[:, 1].max() < -5 or np.all((r[:, 0] > 130) | (r[:, 0] < -150)):
                    continue
                r[:, 1] = np.clip(r[:, 1], -20, 89)
                x, y = plane(r[:, 1], r[:, 0])
                draw.polygon([((a - X0) / step, (Y1 - b) / step) for a, b in zip(x, y)], fill=0 if j else 1)
    land = np.array(img)[::-1] > 0
    d = (distance_transform_edt(land) - distance_transform_edt(~land)) * step * 100
    d = d.reshape(H // FINE, FINE, W // FINE, FINE).mean((1, 3))
    out = np.clip(np.round(d * 10), -32000, 32000).astype('<i2')
    (HERE / 'plane.json').write_text(json.dumps(dict(
        note='distance to the coast in tenths of a kilometre, more than zero on land, int16 in base64, rows from the south',
        source='Natural Earth 1:50m land, public domain', lat0=LAT0, lon0=LON0, x0=X0, y0=Y0, step=STEP, w=W // FINE, h=H // FINE,
        data=base64.b64encode(out.tobytes()).decode())))
    print('grid', W // FINE, H // FINE, 'land', round(float(land.mean()), 3))
    Image.fromarray(np.uint8(np.clip(out[::-1] / 40 + 128, 0, 255))).save(ROOT / 'plane.png')
