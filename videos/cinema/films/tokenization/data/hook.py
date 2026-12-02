#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""Is the hook true? 'writes perfectly' and 'cannot spell', tried in more ways than the one of the film."""
import os, random, json, sys
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY","1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
N="Qwen/Qwen3-0.6B"; tok=AutoTokenizer.from_pretrained(N); dev="mps"
model=AutoModelForCausalLM.from_pretrained(N,torch_dtype=torch.float16).to(dev).eval()
ids=lambda s: tok(s,add_special_tokens=False).input_ids
def gen(x,n):
    t=torch.tensor([x],device=dev)
    with torch.no_grad(): g=model.generate(t,attention_mask=torch.ones_like(t),max_new_tokens=n,do_sample=False,temperature=None,top_p=None,top_k=None,pad_token_id=tok.eos_token_id)
    return g[0,len(x):].tolist()
words=[w.strip() for w in open("/usr/share/dict/words") if w.strip().isascii() and w.strip().isalpha() and w.strip().islower() and 5<=len(w.strip())<=10]
single=[w for w in words if len(ids(" "+w))==1 and w!="strawberry"]
cut=lambda w,h: ids(" "+w) if h=="whole" else ids(" "+w[0])+[i for c in w[1:] for i in ids(c)]
res={"whole":[],"letters":[]}
for seed in range(20):
    random.seed(seed); shots=random.sample(single,8)
    for h in res:
        p=[]
        for x in shots: p+=ids("Word:")+cut(x,h)+ids("\nLetters: "+" ".join(x)+"\n\n")
        p+=ids("Word:")+cut("strawberry",h)+ids("\nLetters:")
        res[h].append(tok.decode(gen(p,16)).split("\n")[0].strip())
for h in res: print(h,sum(a=="s t r a w b e r r y" for a in res[h]),"of 20",res[h])
chat=lambda q: ids(f"<|im_start|>user\n{q}<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n")
out={"shots":res,"chat":{}}
for q in ["How do you spell strawberry?","Spell the word strawberry.","Spell strawberry one letter at a time.","List the letters of the word strawberry, in order.","What are the letters in strawberry?"]:
    out["chat"][q]=tok.decode(gen(chat(q),60),skip_special_tokens=True); print(repr(q),repr(out["chat"][q]))
for q in ["Write a sentence about strawberry jam.","What red berry is used in shortcake? Answer in one word.","Repeat this word: strawberry"]:
    g=gen(chat(q),40); out["chat"][q]=tok.decode(g,skip_special_tokens=True); print(repr(q),repr(out["chat"][q]), 72600 in g)
from pathlib import Path
HERE=Path(__file__).parent
(HERE/"hook.json").write_text(json.dumps(out,indent=1)+"\n")
# letters of the Shan article that are cut: does the letter have a piece?
sp=json.loads((HERE/"splinters.json").read_text())
v=tok.get_vocab(); bs=list(range(33,127))+list(range(161,173))+list(range(174,256)); cs=bs[:]; n=0
for b in range(256):
    if b not in bs: bs.append(b); cs.append(256+n); n+=1
m={b:chr(c) for b,c in zip(bs,cs)}
own=sp["owner"]; used={}
for k,(a,b) in enumerate(sp["pieces"]):
    for x in range(a,b): used.setdefault(own[x],set()).add(k)
broken=[c for c,u in used.items() if len(u)>1]; has=[c for c in broken if "".join(m[b] for b in sp["text"][c].encode()) in v]
print("broken",len(broken),"of which the letter has a piece",len(has),sorted({sp["text"][c] for c in has}))
