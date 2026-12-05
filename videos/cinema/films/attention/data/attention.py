# /// script
# requires-python = ">=3.11"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy"]
# ///
"""The numbers of the film: the attention of bert-base-uncased for the two sentences. Run: uv run data/attention.py

The model is a file of 440 MB from huggingface.co. It has 12 layers of 12 heads. The head that the film shows is the
11th head of the 7th layer. Its query and key vectors have 64 numbers each.
"""
import json, pathlib, sys
import numpy as np, torch
from transformers import AutoModel, AutoTokenizer

NAME, REVISION = 'bert-base-uncased', '86b5e0934494bd15c9632b12f734a8a67f723594'
LAYER, HEAD = 6, 10  # counted from 0
tok = AutoTokenizer.from_pretrained(NAME, revision=REVISION)
model = AutoModel.from_pretrained(NAME, revision=REVISION, attn_implementation='eager').eval()

def run(last):
    e = tok(f'The animal did not cross the street because it was too {last}.', return_tensors='pt')
    words = tok.convert_ids_to_tokens(e.input_ids[0])
    keep = {}
    layer = model.encoder.layer[LAYER].attention.self
    hook = layer.register_forward_pre_hook(lambda m, args, kw: keep.__setitem__('x', args[0] if args else kw['hidden_states']), with_kwargs=True)
    with torch.no_grad(): o = model(**e, output_attentions=True)
    hook.remove()
    x = keep['x'][0]
    split = lambda y: y.view(y.shape[0], 12, 64).transpose(0, 1)[HEAD]
    with torch.no_grad(): q, k, v = split(layer.query(x)), split(layer.key(x)), split(layer.value(x))
    # How much each word carries: the length of its value, after the part of the output matrix that belongs to the head.
    with torch.no_grad(): size = (v @ model.encoder.layer[LAYER].attention.output.dense.weight[:, HEAD * 64:(HEAD + 1) * 64].T).norm(dim=1)
    return words, torch.stack(o.attentions)[:, 0].double().numpy(), q.double().numpy(), k.double().numpy(), size.double().numpy()

out = {}
runs = {last: run(last) for last in ('tired', 'wide')}
for last, (words, A, q, k, v) in runs.items():
    it = words.index('it')
    score = q @ k.T / 8.0
    w = np.exp(score - score.max(1, keepdims=True)); w /= w.sum(1, keepdims=True)
    assert np.abs(w - A[LAYER, HEAD]).max() < 1e-5, 'softmax of the scores is the attention of the model'
    out[last] = dict(words=words, score=score[it].round(4).tolist(), weight=A[LAYER, HEAD, it].round(5).tolist(), value=v.round(3).tolist())

# A label of eight marks for each stone: the eight directions that tell the most about the answers to the two questions.
Q = np.stack([runs[l][2][runs[l][0].index('it')] for l in runs])
K = np.concatenate([runs[l][3] for l in runs])
Kc = K - K.mean(0)
M = np.concatenate([Kc * np.sqrt(np.abs(Q).mean(0) + 1e-3), 3 * Q])
_, s, Vt = np.linalg.svd(M, full_matrices=False)
P = Vt[:8]
for l in runs:
    words, A, q, k, v = runs[l]
    it = words.index('it')
    a = (Q[list(runs).index(l)] @ P.T) @ (k @ P.T).T / 8
    print(l, 'correlation of the scores of 8 marks and of 64:', np.corrcoef(a, out[l]['score'])[0, 1].round(4))
    out[l]['question8'] = (Q[list(runs).index(l)] @ P.T).round(3).tolist()
    out[l]['label8'] = (k @ P.T).round(3).tolist()
out['heads'] = {l: [[[int(round(x * 1000)) for x in row] for row in A] for A in runs[l][1].reshape(144, len(runs[l][0]), len(runs[l][0]))] for l in runs}
for l in runs:
    words = out[l]['words']
    print(l); print('  weight', ' '.join(f'{w} {100 * x:.1f}' for w, x in zip(words, out[l]['weight'])))
    print('  score ', ' '.join(f'{w} {x:.2f}' for w, x in zip(words, out[l]['score'])))
    it = words.index('it')
    for L in range(12):
        for H in range(12):
            x = runs[l][1][L, H, it]
            if x[words.index(l)] > 0.2 and L < 7: print('   it looks at', l, 'in layer', L + 1, 'head', H + 1, round(float(x[words.index(l)]), 3))
pathlib.Path(__file__).with_name('attention.json').write_text(json.dumps(out, separators=(',', ':')))
