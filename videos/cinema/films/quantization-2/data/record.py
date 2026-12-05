#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "numpy<2.2", "safetensors"]
# ///
"""Count zero codes in a saved Qwen matrix and read the same chat at three precisions."""
from pathlib import Path
import hashlib
import json
import os
import torch
from safetensors import safe_open

torch.set_num_threads(1)
root=Path(os.environ.get("RUNS",Path.home()/".cache/leetllm-cinema/quantization-2"))
record=root/"probe3/ladder.json"
runs=json.loads(record.read_text())
names=["16", "4 bits, groups of 32", "3 bits, groups of 32"]
rows=[runs[name]["answers"][0] for name in names]
assert len({r["q"] for r in rows})==1
answers=[r["a"].split(".")[0].replace("*","")+"." for r in rows]
assert answers==["A spider has 8 legs.","A spider has eight legs.","A spider has four legs."]
paths=sorted((Path.home()/".cache/huggingface/hub/models--Qwen--Qwen3-0.6B/snapshots").glob("*/model.safetensors"))
src=Path(os.environ["MODEL"]) if "MODEL" in os.environ else paths[0]
key="model.layers.27.mlp.gate_proj.weight"
with safe_open(src,"pt") as f:
    original=f.get_tensor(key)
assert original.dtype==torch.bfloat16
w=original.float()
def quantized(group):
    x=w.reshape(-1,group)
    size=x.gather(1,x.abs().argmax(1,keepdim=True))/-8
    return torch.round(x/torch.where(size==0,1,size)).clamp(-8,7).reshape(w.shape)*size.expand_as(x).reshape(w.shape)
def report(q):
    err=torch.abs(w-q)
    return dict(zeros=int((q==0).sum()),error=float(err.mean()),sample=q[0,:256].tolist())
data={"question":rows[0]["q"],"answers":answers,"key":key,"shape":list(w.shape),"total":w.numel(),
      "original":report(w),"matrix":report(quantized(w.numel())),"groups":report(quantized(32)),
      "revision":src.parent.name,"runs":hashlib.sha256(record.read_bytes()).hexdigest()}
print(answers, data["total"], [(name,round(data[name]["zeros"]*100/w.numel(),2)) for name in ['original','matrix','groups']])
(Path(__file__).parent/"record.json").write_text(json.dumps(data,separators=(',',':'))+'\n')
