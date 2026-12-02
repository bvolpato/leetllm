#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy"]
# ///
import json, pathlib, numpy as np
R=pathlib.Path.home()/'.cache/leetllm-cinema/embeddings'
c=json.load(open(R/'sentence-bert-large-cased.json'))
box=lambda q:(q[:,0]>30)&(q[:,0]<64)&(q[:,1]>-58)&(q[:,1]<-12)
def xyz(la,lo): la,lo=np.radians(la),np.radians(lo); return np.stack([np.cos(la)*np.cos(lo),np.cos(la)*np.sin(lo),np.sin(la)],-1)
km=lambda a,b:6371*np.arccos(np.clip((a*b).sum(-1),-1,1))
W,E=xyz(41.96,-70.67),xyz(50.37,-4.14)
for l in c['layers']:
    li=c['layers'].index(l); o=[]
    for s in('west','east'):
        q=np.array([c['where'][li][i] for i,(n,ss) in enumerate(c['tw']) if n=='Plymouth' and ss==s]); p=xyz(q[:,0],q[:,1])
        o.append((s,'right',round(float((km(p,W if s=='west' else E)<km(p,E if s=='west' else W)).mean()),2),'in box',int(box(q).sum())))
    print(l,c['r2'][li],c['median'][li],o)
# explicit: how many of the 120 windows name a place beside Plymouth (England, Devon, Massachusetts, UK, County) and how many are not the two towns
T=[(s,c['texts'][i]) for i,(n,s) in enumerate(c['tw']) if n=='Plymouth']
import re
for s in('west','east'):
    t=[x for a,x in T if a==s]
    after=[x[1][:25] for x in t]
    print(s,'next words name the state or county of the side', sum(bool(re.match(r'[, (]*\s*(County|Massachusetts|Colony|Rock)' if s=='west' else r'[, (]*\s*(Devon|England|UK|Argyle)',a)) for a in after), 'Argyle',sum(a.strip().startswith('Argyle') for a in after))
    print('   side word inside the piece that it read', sum(('Massachusetts' in x[0]+x[1]) if s=='west' else ('England' in x[0]+x[1] or 'Devon' in x[0]+x[1]) for x in t))
