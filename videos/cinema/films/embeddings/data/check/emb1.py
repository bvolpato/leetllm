#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "shapely"]
# ///
import json, pathlib, numpy as np
from shapely.geometry import shape, Point
from shapely.ops import unary_union
from shapely.prepared import prep
ROOT = pathlib.Path.home()/'.cache/leetllm-cinema/embeddings'
F = json.load(open(pathlib.Path(__file__).resolve().parents[1]/'facts.json'))
land = prep(unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(ROOT/'dl-ne/land50.json'))['features']]))
L = lambda q: land.contains(Point(q[1], q[0]))
B=F['box']; box=lambda q: B['south']<q[0]<B['north'] and B['west']<q[1]<B['east']
two=F['two_homes']['names']
print('39: in box', sum(box(t['at']) for t in two), 'in box and on land', [t['name'] for t in two if box(t['at']) and L(t['at'])], 'in water anywhere', sum(not L(t['at']) for t in two))
print(' water outside box', [(t['name'],t['at'],t['km_land']) for t in two if not box(t['at']) and not L(t['at'])])
m=F['merge']['rows']
bb=[x for x in m if box(x['both'])]
print('merge in box', len(bb), 'of these on land', [(x['west'],x['east'],x['both']) for x in bb if L(x['both'])])
print('merge both in water anywhere', sum(not L(x['both']) for x in m), 'alone in water anywhere', sum(not L(x['w']) for x in m)+sum(not L(x['e']) for x in m), 'of 120')
al=[x[k] for x in m for k in('w','e') if box(x[k])]
print('alone in box', len(al), 'on land', [a for a in al if L(a)])
c=F['cities_at']
on=np.array([L((x[1],x[2])) for x in c]); print('cities held out', len(c), 'on land', on.mean())
cities=json.load(open(ROOT/'cities.json'))
cc={x['name']:x for x in cities}
for k in ('GB','US','FR','DE','IN','JP','AU','BR','CN'):
    s=[i for i,x in enumerate(c) if cc[x[0]]['cc']==k]; print(k,len(s),'on land',on[s].mean().round(2),'median err',np.median([c[i][3] for i in s]), 'in box',np.mean([box((c[i][1],c[i][2])) for i in s]).round(3))
# chance: rotate true positions? share of random earth points / points jittered 1150 km from true city
rng=np.random.default_rng(0)
def jitter(lat,lon,km):
    d=km/6371; th=rng.uniform(0,2*np.pi); la=np.radians(lat); lo=np.radians(lon)
    la2=np.arcsin(np.sin(la)*np.cos(d)+np.cos(la)*np.sin(d)*np.cos(th)); lo2=lo+np.arctan2(np.sin(th)*np.sin(d)*np.cos(la),np.cos(d)-np.sin(la)*np.sin(la2))
    return np.degrees(la2),(np.degrees(lo2)+180)%360-180
print('jitter by own error, random direction: on land', np.mean([L(jitter(cc[x[0]]['lat'],cc[x[0]]['lon'],x[3])) for x in c]))
p=F['plymouth']['mentions']
for s in('west','east'):
    q=[x for x in p if x['side']==s]
    print(s,len(q),'on land',sum(L(x['at']) for x in q),'in box',sum(box(x['at']) for x in q),'lon west of -37',sum(x['at'][1]<-37 for x in q),'km_home med',np.median([x['km_home'] for x in q]),'under 300',sum(x['km_home']<300 for x in q))
    for x in sorted(q,key=lambda x:x['km_home'])[:4]: print('   ',x['km_home'],x['at'],L(x['at']),x['text'])
km=lambda a,b:6371*np.arccos(np.clip(np.sin(np.radians(a[0]))*np.sin(np.radians(b[0]))+np.cos(np.radians(a[0]))*np.cos(np.radians(b[0]))*np.cos(np.radians(a[1]-b[1])),-1,1))
print('Plymouth static to Corvo N tip', km(F['plymouth']['static']['at'],(39.73,-31.11)))
