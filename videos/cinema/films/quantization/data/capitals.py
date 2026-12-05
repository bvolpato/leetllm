#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""Experiment 6. The same operation on a chatbot, Qwen3-0.6B. A hundred countries, one question each, greedy, and the first word
of the answer is read. The list was made before the first run. Writes capitals.json."""
import os; os.environ.setdefault("HF_HUB_OFFLINE", "1")
import json, time, unicodedata
from pathlib import Path
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
torch.set_grad_enabled(False); torch.set_num_threads(6)
HERE = Path(__file__).parent; NAME = "Qwen/Qwen3-0.6B"
LIST = """France Paris|Germany Berlin|Italy Rome|Spain Madrid|Portugal Lisbon|Greece Athens|Japan Tokyo|China Beijing|India New Delhi|Russia Moscow|Egypt Cairo|Kenya Nairobi|Canada Ottawa|Mexico Mexico City|Brazil Brasilia|Argentina Buenos Aires|Chile Santiago|Peru Lima|Colombia Bogota|Venezuela Caracas|Ecuador Quito|Bolivia Sucre|Uruguay Montevideo|Paraguay Asuncion|Cuba Havana|Jamaica Kingston|Haiti Port-au-Prince|Panama Panama City|Costa Rica San Jose|Nicaragua Managua|Honduras Tegucigalpa|Guatemala Guatemala City|El Salvador San Salvador|Norway Oslo|Sweden Stockholm|Finland Helsinki|Denmark Copenhagen|Iceland Reykjavik|Ireland Dublin|the United Kingdom London|the Netherlands Amsterdam|Belgium Brussels|Luxembourg Luxembourg|Switzerland Bern|Austria Vienna|Poland Warsaw|the Czech Republic Prague|Slovakia Bratislava|Hungary Budapest|Romania Bucharest|Bulgaria Sofia|Serbia Belgrade|Croatia Zagreb|Slovenia Ljubljana|Albania Tirana|Ukraine Kyiv|Belarus Minsk|Lithuania Vilnius|Latvia Riga|Estonia Tallinn|Turkey Ankara|Georgia Tbilisi|Armenia Yerevan|Azerbaijan Baku|Iran Tehran|Iraq Baghdad|Syria Damascus|Lebanon Beirut|Jordan Amman|Saudi Arabia Riyadh|Yemen Sanaa|Oman Muscat|Qatar Doha|Pakistan Islamabad|Afghanistan Kabul|Nepal Kathmandu|Bangladesh Dhaka|Sri Lanka Colombo|Thailand Bangkok|Vietnam Hanoi|Cambodia Phnom Penh|Laos Vientiane|Malaysia Kuala Lumpur|Indonesia Jakarta|the Philippines Manila|South Korea Seoul|North Korea Pyongyang|Mongolia Ulaanbaatar|Australia Canberra|New Zealand Wellington|Morocco Rabat|Algeria Algiers|Tunisia Tunis|Libya Tripoli|Sudan Khartoum|Ethiopia Addis Ababa|Somalia Mogadishu|Ghana Accra|Nigeria Abuja|Senegal Dakar"""
CAPS = "Two"  # the two-word names below are split by hand
two = ("Costa Rica", "El Salvador", "the United Kingdom", "the Netherlands", "the Czech Republic", "Saudi Arabia", "Sri Lanka", "the Philippines", "South Korea", "North Korea", "New Zealand")
pairs = []
for p in LIST.split("|"):
    c = next((t for t in two if p.startswith(t + " ")), p.split(" ")[0]); pairs.append((c, p[len(c) + 1:]))
assert len(pairs) == 100
tok = AutoTokenizer.from_pretrained(NAME); model = AutoModelForCausalLM.from_pretrained(NAME, torch_dtype=torch.float32).eval()
full = {k: v.clone() for k, v in model.state_dict().items()}
trays = [n for n, p in model.named_parameters() if p.dim() > 1]; emb = model.get_input_embeddings().weight
print("numbers", sum(p.numel() for p in model.parameters()), "in trays", sum(p.numel() for n, p in model.named_parameters() if n in trays))
def near(W, bits, comb):
    R, C = W.shape; g = C if comb == 0 else comb
    X = W.reshape(1, 1, -1) if comb == 0 else W.reshape(R, -1, g)
    d = X.gather(-1, X.abs().argmax(-1, keepdim=True)) / -2 ** (bits - 1); d = torch.where(d == 0, torch.ones_like(d), d)
    return (torch.round(X / d).clamp(-2 ** (bits - 1), 2 ** (bits - 1) - 1) * d).reshape(R, C)
plain = lambda s: unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().replace("-", " ").replace("'", "")
tok.padding_side = "left"
def ask():
    ids = tok([f"Question: What is the capital of France? Answer: Paris.\nQuestion: What is the capital of {c}? Answer:" if c != "France" else "Question: What is the capital of Japan? Answer: Tokyo.\nQuestion: What is the capital of France? Answer:" for c, _ in pairs], return_tensors="pt", padding=True)
    out = model.generate(**ids, max_new_tokens=5, do_sample=False, pad_token_id=tok.eos_token_id); return [tok.decode(o[ids.input_ids.shape[1]:], skip_special_tokens=True).strip().split("\n")[0] for o in out]
res = {"model": NAME, "numbers": sum(p.numel() for p in model.parameters()), "runs": {}}
def run(name, fn):
    t = time.time(); model.load_state_dict(full); g = torch.Generator().manual_seed(1)
    if fn:
        for n, p in model.named_parameters():
            if n in trays: p.data = fn(p.data, g)
    a = ask(); ok = [plain(x).startswith(plain(cap)) for x, (_, cap) in zip(a, pairs)]
    res["runs"][name] = {"right": sum(ok), "answers": [{"country": c, "capital": k, "said": x, "ok": o} for (c, k), x, o in zip(pairs, a, ok)]}
    print(name, sum(ok), [x for x in a[:6]], f"{time.time() - t:.0f}s", flush=True)
q = lambda W: near(W, 4, 32)
run("whole", None); run("sixteen", lambda W, g: q(W)); run("one comb for a tray", lambda W, g: near(W, 4, 0))
run("coin", lambda W, g: W + (q(W) - W).abs() * (torch.randint(0, 2, W.shape, generator=g) * 2 - 1)); run("too high", lambda W, g: W + (q(W) - W).abs()); run("too low", lambda W, g: W - (q(W) - W).abs())
run("four", lambda W, g: near(W, 2, 32))
(HERE / "capitals.json").write_text(json.dumps(res, indent=1, ensure_ascii=False))
