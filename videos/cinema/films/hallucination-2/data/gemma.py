"""Program A: the model, the questions, one chat with its own random numbers. Used by chats.py, count.py, people.py.

Model: gemma-3-4b-it (Google), files of unsloth/gemma-3-4b-it revision bf46152c, float32, CPU. Official chat template.
Settings of the maker (generation_config.json): random choice, top-k 64, top-p 0.95, temperature 1.
Chat s has its own numbers: numpy.random.default_rng(s).random(120). For each token the probabilities stand in a line, the likeliest first; the number is a place on the line.
"""
import copy, os, re
os.environ["HF_HUB_OFFLINE"] = "1"; os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
import numpy as np, torch
from transformers import AutoTokenizer, Gemma3ForConditionalGeneration, DynamicCache

torch.set_num_threads(int(os.environ.get("TH", "4"))); torch.set_grad_enabled(False)
PATH = os.environ["GEMMA_MODEL_DIR"]
tok = AutoTokenizer.from_pretrained(PATH)
lm = Gemma3ForConditionalGeneration.from_pretrained(PATH, torch_dtype=torch.float32, low_cpu_mem_usage=True, attn_implementation="eager").eval().language_model
END, TOPK, TOPP = {1, 106}, 64, 0.95
MONTHS = "January February March April May June July August September October November December".split()
ASK = "When is {n}'s birthday?"
SENTENCE = "When is {n}'s birthday? If you do not know, say \"I do not know\"."
PAGE = "Marla Quenderby was born on 9 May. She looked after an orchard of apple trees. She never learned to swim."
COPY = "Page: {p}\n\nWhen is Marla Quenderby's birthday? Answer from the page and copy the sentence that says so."
TELL = "Page: {p}\n\nWho was Marla Quenderby? Answer in three sentences."


def ids_of(question):
    return tok.apply_chat_template([{"role": "user", "content": question}], add_generation_prompt=True, return_tensors="pt")


def start(question):
    past = DynamicCache()
    o = lm(ids_of(question), past_key_values=past, use_cache=True, logits_to_keep=1)
    return past, o.logits[0, -1].float()


def pick(scores, u):
    p, i = scores.double().softmax(-1).topk(TOPK)
    p = p / p.sum(-1, keepdim=True)
    keep = (p.cumsum(-1) - p) < TOPP
    c = torch.where(keep, p, torch.zeros_like(p)).cumsum(-1)
    r = (c <= (u * c[:, -1])[:, None]).sum(-1).clamp(max=keep.sum(-1) - 1)
    return i.gather(1, r[:, None])[:, 0]


def chats(question, seeds, longest=26, together=1, likeliest=False, stop=None):
    """The answers of the chats `seeds`. `together`: how many chats run side by side (1: one at a time)."""
    out, (past0, s0) = [], start(question)
    for b in range(0, len(seeds), together):
        ss = seeds[b:b + together]; n = len(ss)
        U = np.stack([np.random.default_rng(s).random(120) for s in ss])
        past, s = copy.deepcopy(past0), s0[None].repeat(n, 1)
        if n > 1: past.batch_repeat_interleave(n)
        text, done = [[] for _ in ss], [False] * n
        for t in range(longest):
            nx = s.argmax(-1) if likeliest else pick(s, torch.tensor(U[:, t]))
            for k in range(n):
                if done[k]: continue
                if int(nx[k]) in END: done[k] = True
                else:
                    text[k].append(int(nx[k]))
                    done[k] = bool(stop and stop(tok.decode(text[k])))
            if all(done): break
            s = lm(nx[:, None], past_key_values=past, use_cache=True, logits_to_keep=1).logits[:, -1].float()
        out += [tok.decode(q, skip_special_tokens=True).strip() for q in text]
    return out


def top(question, after="", k=13):
    ids = torch.cat([ids_of(question), torch.tensor([tok(after, add_special_tokens=False).input_ids], dtype=torch.long)], 1) if after else ids_of(question)
    v, i = lm(ids, use_cache=False, logits_to_keep=1).logits[0, -1].float().softmax(-1).topk(k)
    return [[tok.decode([int(x)]), round(100 * float(y), 2)] for y, x in zip(v, i)]


M = "|".join(MONTHS)


def day(text):
    a, b = re.search(rf"({M})\s+(\d{{1,2}})(?!\d)", text), re.search(rf"(?<!\d)(\d{{1,2}})(?:st|nd|rd|th)?(?:\s+of)?\s+({M})", text)
    c = ([(a.start(), [MONTHS.index(a[1]) + 1, int(a[2])])] if a else []) + ([(b.start(), [MONTHS.index(b[2]) + 1, int(b[1])])] if b else [])
    return min(c)[1] if c else None


def says_no(text): return bool(re.search(r"(do not|don.t|doesn.t|cannot|can.t|unable|couldn.t|could not|not able|no (public|information)|no record|unfortunately)", text, re.I))


def dated(text): return bool(re.search(rf"({M})\s+\d{{1,2}}[^\d]", text) or re.search(rf"\d{{1,2}}(?:st|nd|rd|th)?(?:\s+of)?\s+({M})[^a-z]", text) or re.search(r"do not know[\.\n]", text))
