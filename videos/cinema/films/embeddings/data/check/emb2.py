#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy"]
# ///
# How much of the map is the choice of ruler: lambda and the rule for cities
import json, pathlib, numpy as np, csv, re, unicodedata, collections
ROOT = pathlib.Path.home()/'.cache/leetllm-cinema/embeddings'
F = json.load(open(pathlib.Path(__file__).resolve().parents[1]/'facts.json'))
vocab=(ROOT/'vocab-plain.txt').read_text().split('\n'); index={w:i for i,w in enumerate(vocab)}
A=np.load(ROOT/'vec-plain.npy'); cnt=np.load(ROOT/'cnt-plain.npy'); U=A/np.maximum(1e-9,np.linalg.norm(A,axis=1,keepdims=True))
def xyz(lat,lon): lat,lon=np.radians(lat),np.radians(lon); return np.stack([np.cos(lat)*np.cos(lon),np.cos(lat)*np.sin(lon),np.sin(lat)],-1)
def ll(p): p=p/np.linalg.norm(p,axis=-1,keepdims=True); return np.stack([np.degrees(np.arcsin(p[...,2])),np.degrees(np.arctan2(p[...,1],p[...,0]))],-1)
def km(a,b): a=a/np.linalg.norm(a,axis=-1,keepdims=True); b=b/np.linalg.norm(b,axis=-1,keepdims=True); return 6371*np.arccos(np.clip((a*b).sum(-1),-1,1))
box=lambda q:(q[:,0]>30)&(q[:,0]<64)&(q[:,1]>-58)&(q[:,1]<-12)
allc=json.loads((ROOT/'cities.json').read_text()); names=[t['name'] for t in F['two_homes']['names']]
Corvo=xyz(39.73,-31.11)
for thr in (0.125,0.2,0.25,0.35):
    C=[c for c in allc if c['place']>=thr and cnt[index[c['name']]]>=100]
    X=U[[index[c['name']] for c in C]]; Y=xyz(np.array([c['lat'] for c in C]),np.array([c['lon'] for c in C])); cc=np.array([c['cc'] for c in C])
    for lam in (0.1,1,5):
        def fit(s):
            mx,my=X[s].mean(0),Y[s].mean(0); M=X[s]-mx; return np.linalg.solve(M.T@M+lam*np.eye(200),M.T@(Y[s]-my)),mx,my
        fold=np.random.default_rng(0).permutation(len(C))%10; P=np.zeros_like(Y)
        for k in range(10):
            W,mx,my=fit(fold!=k); P[fold==k]=(X[fold==k]-mx)@W+my
        W,mx,my=fit(np.ones(len(C),bool)); pl=(U[index['Plymouth']]-mx)@W+my
        q=ll((U[[index[n] for n in names]]-mx)@W+my)
        print('place>=',thr,'lam',lam,'n',len(C),'R2',round(float(1-((P-Y)**2).sum()/((Y-Y.mean(0))**2).sum()),3),'median',int(np.median(km(P,Y))),'Plymouth',np.round(ll(pl),1),'km Corvo',int(km(pl,Corvo)),'39 in box',box(q).sum(),'GB in box',round(box(ll(P[cc=='GB'])).mean(),3))
# cities whose word is also another well known thing
C=[c for c in allc if c['place']>=0.25 and cnt[index[c['name']]]>=100]; have={c['name']:c for c in C}
for w in 'Norfolk Suffolk St_Petersburg Jupiter Wyoming Hollywood Dartmouth Camden Memphis Providence Montgomery Halifax Ontario Lincoln London Paris Alexandria Naples Kent Essex Surrey Mobile Reading Orange'.split():
    if w in have: print(w,have[w]['cc'],have[w]['adm'],have[w]['pop'],have[w]['count'],have[w]['place'])
# how many names with a GB and a US place of 20k+
plain=lambda s:'_'.join(re.findall('[A-Za-z]+',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode()))
by=collections.defaultdict(set); by15=collections.defaultdict(set)
for r in csv.reader(open(ROOT/'dl-cities/cities15000.txt'),delimiter='\t',quoting=csv.QUOTE_NONE):
    if r[7]=='PPLX': continue
    by15[plain(r[2])].add(r[8])
    if int(r[14])>=20000: by[plain(r[2])].add(r[8])
s=[n for n,v in by.items() if 'GB' in v and 'US' in v]; print('names with GB and US place 20k+',len(s),'15k+',len([n for n,v in by15.items() if 'GB' in v and 'US' in v])); print(sorted(set(s)-set(names)))
print(F['neighbours'])
