#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "shapely"]
# ///
import ast, json, pathlib
from shapely.geometry import shape, Point
from shapely.ops import unary_union
from shapely.prepared import prep
ROOT = pathlib.Path.home()/'.cache/leetllm-cinema/embeddings'
land = prep(unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(ROOT/'dl-ne/land50.json'))['features']]))
L=lambda q: land.contains(Point(q[1],q[0])); box=lambda q:30<q[0]<64 and -58<q[1]<-12
R=json.load(open('control.json')) if pathlib.Path('control.json').exists() else [ast.literal_eval(l.split(' ',1)[1].rsplit(' ',1)[0]) for l in open('ctrl.txt') if l[:1].isdigit() and "{'west'" in l]
print(len(R))
for k in ('w','e','both','both2'): print(k,'in box',sum(box(r[k]) for r in R),'in box and in water',sum(box(r[k]) and not L(r[k]) for r in R))
F=json.load(open(pathlib.Path(__file__).resolve().parents[1]/'facts.json'))['merge']['rows']
for k in ('w','e','both'): print('first run',k,sum(box(r[k]) for r in F),sum(box(r[k]) and not L(r[k]) for r in F))
print('names changed', [(r['west'],r['east']) for r in R if r['west'] in ('Nashville','Louisville')])
