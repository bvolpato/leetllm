"""Shared by the programs of this folder: Gemma 3 4B (instruction tuned) and one public dictionary of Gemma Scope 2.

A wire is one latent of the dictionary (a sparse autoencoder): 65,536 of them, for the state after layer 17 of 34.
A wire has a way to listen (its row of the encoder, with a threshold: the damper) and a way to speak (its row of the decoder).
"Play a wire at strength c" is the usual clamp: state + (c - what it rings now) * its decoder row, on every token after the
first, in the layer of the dictionary, with everything that the dictionary misses left as it is. Nothing is sampled."""
import glob, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from huggingface_hub import snapshot_download
from safetensors import safe_open

torch.set_grad_enabled(False)
HERE = Path(__file__).parent
MODEL, MREV = "unsloth/gemma-3-4b-it", "bf46152c47f5dd20b896357cb51abc4c03b8ee8c"          # open copy of google/gemma-3-4b-it
SCOPE, SREV = "google/gemma-scope-2-4b-it", "3e94b68be95290aada5b7525cf431d3040f81bb1"
PART, LAYER = "resid_post/layer_17_width_65k_l0_medium", 17
CACHE = os.path.expanduser(os.environ.get("HF_HUB_CACHE", "~/.cache/leetllm-cinema/interpretability/hf"))
DEV = "mps" if torch.backends.mps.is_available() else "cpu"
first = lambda o: o[0] if isinstance(o, tuple) else o
put = lambda o, x: (x,) + tuple(o[1:]) if isinstance(o, tuple) else x


def load(vision=False):
    global tok, proc, model, L, W
    from transformers import AutoProcessor, Gemma3ForConditionalGeneration
    m = snapshot_download(MODEL, revision=MREV, cache_dir=CACHE)
    proc = AutoProcessor.from_pretrained(m, use_fast=False)
    tok = proc.tokenizer
    model = Gemma3ForConditionalGeneration.from_pretrained(m, torch_dtype=torch.bfloat16, attn_implementation="eager", device_map=DEV).eval()
    lm = model.language_model
    L = (lm.model if hasattr(lm, "model") else lm).layers
    if not vision:
        model.vision_tower = None
    W = wires()
    return tok, model, L, W


class wires:
    def __init__(s):
        d = snapshot_download(SCOPE, revision=SREV, cache_dir=CACHE, allow_patterns=[f"{PART}/params.safetensors", f"{PART}/config.json"])
        with safe_open(f"{d}/{PART}/params.safetensors", "pt") as f:
            s.w_enc, s.w_dec = f.get_tensor("w_enc").to(DEV), f.get_tensor("w_dec").to(DEV)
            s.b_enc, s.b_dec, s.threshold = (f.get_tensor(k).to(DEV) for k in ("b_enc", "b_dec", "threshold"))
        s.n = s.w_dec.shape[0]

    def ring(s, x):
        """How strongly each wire rings. Under its threshold the damper stays on and it is silent."""
        pre = x.float() @ s.w_enc + s.b_enc
        return torch.where(pre > s.threshold, pre, torch.zeros_like(pre))

    def back(s, z):
        return z @ s.w_dec + s.b_dec


def state(enc, layer=LAYER):
    """The state after a layer, for each token, and the tokens."""
    enc = tok(enc, return_tensors="pt").to(DEV) if isinstance(enc, str) else enc
    got = {}
    h = L[layer].register_forward_hook(lambda m, i, o: got.__setitem__("x", first(o)[0].float()))
    try:
        model(**enc)
    finally:
        h.remove()
    return got["x"], [tok.decode([int(t)]) for t in enc["input_ids"][0]]


ask = lambda q: tok.apply_chat_template([{"role": "user", "content": q}], add_generation_prompt=True, tokenize=False)


def play(q, rows, n=40):
    """One answer for each row. A row is None (nothing is played), or (wire or direction, strength). All rows get the same question."""
    ids = tok(ask(q), return_tensors="pt", add_special_tokens=False).input_ids.to(DEV).expand(len(rows), -1)

    def hook(m, i, o):
        x = first(o)
        X, D = x.float(), torch.zeros_like(x, dtype=torch.float32)
        for r, w in enumerate(rows):
            if w is None:
                continue
            who, c = w
            if isinstance(who, int):
                pre = X[r] @ W.w_enc[:, who] + W.b_enc[who]
                z = torch.where(pre > W.threshold[who], pre, torch.zeros_like(pre))
                D[r] = (c - z)[:, None] * W.w_dec[who]
            else:
                D[r] = c * who
        if X.shape[1] > 1:
            D[:, 0] = 0
        return put(o, (X + D).to(x.dtype))
    h = L[LAYER].register_forward_hook(hook)
    try:
        g = model.generate(input_ids=ids, attention_mask=torch.ones_like(ids), max_new_tokens=n, do_sample=False, top_k=None, top_p=None)
    finally:
        h.remove()
    return [tok.decode(t, skip_special_tokens=True).strip() for t in g[:, ids.shape[1]:]]


def scope(name):
    """The published examples of the dictionary (which texts each wire rang for, how often, which words it makes likelier)."""
    d = snapshot_download(SCOPE, revision=SREV, cache_dir=CACHE, allow_patterns=[f"{PART}/examples.safetensors"])
    f = safe_open(f"{d}/{PART}/examples.safetensors", "pt")
    f.__enter__()
    return f.get_slice(name) if name in ("activations", "tokens", "seq_ids", "positions") else f.get_tensor(name)
