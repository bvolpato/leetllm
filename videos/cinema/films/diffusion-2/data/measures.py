#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "numpy<2.2", "pillow"]
# ///
"""Export the saved diffusion trajectory and compare the two trained models."""
from pathlib import Path
import json
import hashlib
import os
import numpy as np
import torch
from PIL import Image
from tiny import Net, run, distinct, kind

source = Path(os.environ.get("DIFFUSION_RUNS", Path.home()/".cache/leetllm-cinema/diffusion-2"))
dest = Path(__file__).resolve().parent
checksums = {}
def checked(name):
    src = source/name
    checksums[name] = hashlib.sha256(src.read_bytes()).hexdigest()
    return src
def load(name):
    net = Net(128)
    net.load_state_dict(torch.load(checked("tiny3/"+name+"-128-30000.pt"), weights_only=True))
    return net.eval()

a, c = load("A"), load("C2000")
r = np.random.default_rng(0)
train = np.concatenate([distinct(1000,"cat",r),distinct(1000,"hat",r)])
z = np.random.default_rng(1).standard_normal((500,8))*40
out = {"original":train[0].astype(int).tolist(),"hat":train[1000].astype(int).tolist()}
for model, key in [(a,"single"),(c,"repeated")]:
    vs = np.rint(run(model,z,0,steps=50)).astype(int)
    out[key] = np.flatnonzero((vs == train[0]).all(axis=1)).tolist()
    if key == "single": out["firstOutput"] = vs[0].tolist()
print('matches',len(out["single"]),len(out["repeated"]))
def one(net, z, word):
    final, trace = run(net, z, word, 7, share=.5, whole=True, trace=True)
    return {"xs": [x[0].astype(int).tolist() for x,g,s in trace]+[final[0].astype(int).tolist()],
            "guess": [g[0].astype(int).tolist() for x,g,s in trace]}
for seed in range(500):
    initial=np.rint(np.random.default_rng(seed).standard_normal(8)*40)
    if not (13<=initial[0]<=29): continue
    for value,label in [(0,"cat"),(1,"hat")]:
        out[label+'Path']=one(a,initial,value)
    if (kind(out["catPath"]["xs"][-1])[0]=="cat" and kind(out["hatPath"]["xs"][-1])[0]=="hat"
        and out["catPath"]["xs"][-1] not in train.tolist() and out["hatPath"]["xs"][-1] not in train.tolist()):
        out["seed"]=seed
        break
else:
    raise ValueError("No complete example")
added=np.array([4,5,-4,1,-5,4,-1,2])
x=train[0]+added
with torch.no_grad():
    g=a(torch.tensor(x,dtype=torch.float32).reshape(1,8),torch.tensor([[4.]]),torch.tensor([0]))
out.update(noise=added.astype(int).tolist(),noisy=x.astype(int).tolist(), prediction=np.round(g[0].numpy(),1).tolist())
for l in ['cat','hat']:
    q = out[l+'Path']
    assert np.array_equal(np.diff(q["xs"],axis=0),-.5*np.array(q["guess"]))
    print(l, q["xs"][0],q["guess"][0],q["xs"][-1])
print(out["original"],out["prediction"])
trace = np.load(checked("ema1/full50/t002.npz"))
assert trace["xs"].shape == (51,3,256,256)
def bitmap(x):
    return Image.fromarray(((np.clip(x.astype('float32'),-1,1)+1)*127.5).round().astype('uint8').transpose(1,2,0))
last=Image.open(checked("ema1/full50/s002.png")).convert("RGB")
assert np.abs(np.asarray(last,dtype=float)-np.asarray(bitmap(trace["xs"][-1]))).max()<=1
atlas=Image.new("RGB",(2048,1792))
for i,x in enumerate(trace["xs"]):
    atlas.paste(last if i==50 else bitmap(x),((i%8)*256,(i//8)*256))
atlas.save(dest/"sequence.png")
out["sha256"]=checksums
(dest/"measures.json").write_text(json.dumps(out,separators=(',',':'))+'\n')
