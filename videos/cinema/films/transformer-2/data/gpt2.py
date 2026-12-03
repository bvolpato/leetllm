"""GPT-2 small of OpenAI (2019), shared by the programs of this folder. CPU, float32, nothing is sampled.

Words of the film: a floor is a layer (one block). "The best guess after layer k" is the token with the largest probability when the
vector of the last token, as it is after layer k, is given directly to the last step of the model (last norm, output matrix), as if
the model ended there. Layer 0 is the start: token plus place.
A "cut" sets the attention weight from one token to another token to zero, after the softmax, in the layers that are named, in all 12
heads. Every other weight stays as it was. (The old cut set the score to minus infinity: then the other weights of the row grow until
they add up to 1. It is kept as OLD for the comparison in sources.md.)"""
import os
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast
from transformers.models.gpt2 import modeling_gpt2 as _G

torch.set_grad_enabled(False)
torch.set_num_threads(4)
NAME, REV = "openai-community/gpt2", "607a30d783dfa663caf39e06633721c8d4cfcd7e"
tok = GPT2TokenizerFast.from_pretrained(NAME, revision=REV)
model = GPT2LMHeadModel.from_pretrained(NAME, revision=REV, attn_implementation="eager").eval()
T = model.transformer
CUT: dict[int, list[tuple[int, int]]] = {}     # layer (0 to 11) -> [(reader, read)]
OLD = [False]                                  # True: the old cut, with the other weights of the row made larger
_orig = _G.eager_attention_forward


def _cutting(module, q, k, v, attention_mask, head_mask=None, **kw):
    if CUT.get(module.layer_idx):
        n, r = k.shape[-2], q.shape[-2]
        if OLD[0]:
            m = torch.zeros(1, 1, r, n)
            for a, b in CUT[module.layer_idx]:
                m[0, 0, a, b] = torch.finfo(torch.float32).min
            attention_mask = m if attention_mask is None else attention_mask + m
        else:                                  # head_mask is a factor on the weights after the softmax
            head_mask = torch.ones(1, 1, r, n)
            for a, b in CUT[module.layer_idx]:
                head_mask[0, 0, a, b] = 0
    return _orig(module, q, k, v, attention_mask, head_mask=head_mask, **kw)


_G.eager_attention_forward = _cutting
enc = lambda s: tok(s, return_tensors="pt").input_ids
word = lambda i: tok.decode([int(i)])
tokens = lambda ids: [word(i) for i in ids[0]]
one = lambda s: (lambda x: x[0] if len(x) == 1 else (_ for _ in ()).throw(ValueError(s)))(tok(s).input_ids)
pc = lambda x: round(float(x) * 100, 4)
top = lambda p, k=5: [{"token": word(i), "id": int(i), "percent": pc(v)} for v, i in zip(*[t.tolist() for t in p.topk(k)])]


def run(ids, **kw):
    return model(ids, output_hidden_states=True, use_cache=False, **kw)


def last(ids, **kw):
    return model(ids, use_cache=False, **kw).logits[0, -1].softmax(-1)


def after(o, layer, pos=-1):
    """Probabilities if the model ended after this layer. 0 is the start, 12 is the whole model."""
    h = o.hidden_states[layer][0, pos]
    return model.lm_head(h if layer == 12 else T.ln_f(h)).softmax(-1)


def cut(pairs, layers=range(1, 13)):
    CUT.clear()
    CUT.update({l - 1: list(pairs) for l in layers})


def write(ids, n):
    """n tokens, each time the most likely one, the whole text through the model each time."""
    out = []
    for _ in range(n):
        p = last(ids)
        i = p.argmax()
        out.append({"token": word(i), "id": int(i), "percent": pc(p[i])})
        ids = torch.cat([ids, i[None, None]], 1)
    return tok.decode(ids[0]), out, ids
