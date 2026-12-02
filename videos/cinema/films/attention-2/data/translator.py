"""The translator of the film, with a way to look into one attention head and to change it. Used by the programs of this folder.

Model: Helsinki-NLP/opus-mt-tc-big-en-fr (University of Helsinki, 2022, cc-by-4.0). The half that reads English has 6 layers
of 16 heads. The head of the film is layer 2, head 5 (counted from 1). Its queries, keys and values have 64 numbers.
CPU, float32. `greedy` takes the likeliest next token each time. `search` compares 4 continuations, the setting of the model.
"""
import json, os, pathlib, sys
os.environ.setdefault("HF_HUB_OFFLINE", "1")
sys.dont_write_bytecode = True
import torch
torch.set_num_threads(4); torch.manual_seed(0)
from transformers import MarianMTModel, MarianTokenizer
import transformers, transformers.models.marian.modeling_marian as mm

NAME = "Helsinki-NLP/opus-mt-tc-big-en-fr"
REVISION = "6e062862ced6f5622a589ab2aadc2a1d4978db78"
HERE = pathlib.Path(__file__).parent
LAYER, HEAD = 1, 4  # counted from 0: layer 2, head 5
tok = MarianTokenizer.from_pretrained(NAME, revision=REVISION)
m = MarianMTModel.from_pretrained(NAME, revision=REVISION, attn_implementation="eager").eval()
LAYERS, HEADS = m.config.encoder_layers, m.config.encoder_attention_heads
for side in ("encoder", "decoder"):
    for i, l in enumerate(getattr(m.model, side).layers):
        l.self_attn.tag = (side, i)
        if side == "decoder": l.encoder_attn.tag = ("cross", i)

CUT = []       # (layer, head, position that looks, position that is looked at), in the half that reads. One cut for each item of a batch if BATCH
BATCH = False
VALUE = None   # (position, 64 numbers): the value of this position in the head of the film
KEEP = {}      # (side, layer) -> query, key, value, score, weight of the last run


def attention(module, query, key, value, attention_mask, scaling=None, **kw):
    kind, L = module.tag
    if kind == "encoder" and L == LAYER and VALUE is not None:
        value = value.clone(); value[:, HEAD, VALUE[0]] = VALUE[1]
    s = torch.matmul(query, key.transpose(2, 3)) * (query.size(-1) ** -0.5 if scaling is None else scaling)
    if attention_mask is not None: s = s + attention_mask
    if kind == "encoder":
        for b, (l, h, q, k) in enumerate(CUT):
            if l == L: s[b if BATCH else slice(None), h, q, k] = -1e9
    w = torch.softmax(s, -1)
    o = torch.matmul(w, value).transpose(1, 2).contiguous()
    KEEP[kind, L] = (query, key, value, s, w, o)
    if o.requires_grad: o.retain_grad()
    return o, w


mm.eager_attention_forward = attention
enc = lambda s: tok(s, return_tensors="pt")
toks = lambda s: tok.convert_ids_to_tokens(enc(s).input_ids[0])
tid = tok.convert_tokens_to_ids


def translate(s, beams=1):
    with torch.no_grad(): o = m.generate(**enc(s), num_beams=beams, max_new_tokens=40, do_sample=False)
    return tok.decode(o[0], skip_special_tokens=True)


def both(s): return {"greedy": translate(s, 1), "search": translate(s, 4)}


def read(s):
    """The head of the film, for one sentence: query, key, value, score, weight."""
    with torch.no_grad(): m.model.encoder(**enc(s))
    return [x[0, HEAD].detach().clone() for x in KEEP["encoder", LAYER][:5]]


def about(): return {"model": NAME, "revision": REVISION, "transformers": transformers.__version__, "torch": torch.__version__, "numbers in the model": sum(p.numel() for p in m.parameters()),
                     "layers that read": LAYERS, "heads in a layer": HEADS, "head of the film": "layer 2, head 5", "numbers in a query": 64}


def save(name, x): (HERE / name).write_text(json.dumps(x, ensure_ascii=False, indent=1) + "\n"); print("wrote", name)
