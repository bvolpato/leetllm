#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""The listening test. Which of the 65,536 wires ring for the Golden Gate Bridge in six languages, and for nothing on a list of
other things? Both lists were fixed before the search. The winner is then asked about gold, and about the bridge without its name.
Writes name.json."""
import json
import wires as w
import torch
tok, model, L, W = w.load()
NAMED = {"English": "We drove across the Golden Gate Bridge in the fog this morning.",
         "French": "Le pont du Golden Gate est un pont suspendu qui relie la ville de San Francisco au comté de Marin.",
         "Spanish": "El puente Golden Gate es un puente colgante de California.",
         "Japanese": "ゴールデン・ゲート・ブリッジは、サンフランシスコ湾と太平洋が接するゴールデンゲート海峡に架かる吊橋。",
         "Russian": "Мост Золотые Ворота — висячий мост через пролив Золотые Ворота.",
         "Chinese": "金门大桥是一座横跨旧金山金门海峡的悬索桥。"}
OTHER = ["The Brooklyn Bridge is a bridge in New York City, spanning the East River.", "Tower Bridge in London opens for ships.", "The Oakland Bay Bridge was crowded.",
         "San Francisco is a city in California with a large technology industry.", "The Eiffel Tower is a lattice tower in Paris.", "He closed the gate behind him.",
         "The river under the bridge froze.", "Alcatraz is an island with an old prison.", "Los Angeles has long highways.", "She baked bread for her grandmother on Sunday morning.",
         "The stock market fell three percent on Tuesday after the report.", "def add(a, b):\n    return a + b"]
NAMELESS = ["It is a red suspension bridge in San Francisco, opened in 1937, often hidden by fog.",
            "The famous bridge between San Francisco and Marin County is painted International Orange.",
            "Tourists in San Francisco love to photograph the big orange bridge over the strait."]
GOLD = ["My golden retriever sleeps on the sofa all day.", "She won a gold medal at the Olympics.", "The ring was plated with gold.", "He kept the golden rule.", "The Gold Coast of Australia is warm.", "The Golden State Warriors won the game."]


def loudest(text):
    x, t = w.state(text)
    z = W.ring(x)
    z[0] = 0
    return z.max(0).values, z, t


P = torch.stack([loudest(t)[0] for t in NAMED.values()])
N = torch.stack([loudest(t)[0] for t in OTHER])
both = (P.min(0).values > 0) & (N.max(0).values == 0)
score = P.mean(0) - N.max(0).values
order = torch.argsort(torch.where(both, score, torch.full_like(score, -1.0)), descending=True)
pass_ = [int(i) for i in order[: int(both.sum())]]
tt = w.scope("top_tokens")
words = lambda i: [tok.decode([int(t)]) for t in tt[i]]


def where(i, texts):
    out = []
    for t in texts:
        _, z, toks = loudest(t)
        out.append({"text": t, "rings": [{"at": a, "strength": round(float(v))} for a, v in zip(toks, z[:, i]) if v > 0]})
    return out


out = {"model": w.MODEL, "revision": w.MREV, "dictionary": f"{w.SCOPE}/{w.PART}", "dictionaryRevision": w.SREV, "wires": W.n, "numbersInAState": W.w_dec.shape[1], "layer": w.LAYER, "layers": len(L),
       "parameters": sum(p.numel() for p in model.parameters()), "ringInAllSixAndForNothingElse": len(pass_),
       "thoseWires": [{"wire": i, "named": [round(float(v)) for v in P[:, i]], "mean": round(float(P[:, i].mean())), "makesLikelier": words(i)} for i in pass_]}
BEST = pass_[0]
out["best"] = {"wire": BEST, "named": where(BEST, NAMED.values()), "other": where(BEST, OTHER), "bridgeWithoutItsName": where(BEST, NAMELESS), "gold": where(BEST, GOLD),
               "share": {"largestOf2560": round(float(W.w_dec[BEST].abs().max()), 4), "half": int((torch.sort(W.w_dec[BEST] ** 2, descending=True).values.cumsum(0) < 0.5).sum()) + 1}}
# how often the published texts of this wire have "gold" in the token that rings, from the 1000 examples of the authors
act, sid, pos, toks = (w.scope(k) for k in ("activations", "seq_ids", "positions", "tokens"))
a, s, p = act[BEST], sid[BEST], pos[BEST]
keep = torch.nonzero(a > 0).flatten()
here = [tok.decode([int(toks[int(s[j])][int(p[j])])]) for j in keep.tolist()]
out["best"]["published"] = {"examples": len(here), "max": round(float(a.max())), "gold": sum("gold" in h.lower() for h in here)}
(w.HERE / "name.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(json.dumps(out, ensure_ascii=False)[:1500])
