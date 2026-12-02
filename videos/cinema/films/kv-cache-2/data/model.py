"""The two models of the film and the words that they get, for the programs beside this file. Needs no file but these.

tiny: roneneldan/TinyStories-1M, 8 layers, 16 heads, keys and values of 4 numbers. It has no scale factor: score = query x key, added.
chat: Qwen/Qwen3-0.6B, 28 layers, 8 key and value heads of 128 numbers, thinking off. Both greedy, float32, on the processor of a laptop.
"""
import json, os, sys
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
os.environ.setdefault("HF_HUB_OFFLINE", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.cache_utils import DynamicCache

sys.dont_write_bytecode = True
HERE = Path(__file__).parent
TINY, TINY_REV = "roneneldan/TinyStories-1M", "77f1b168e219585646439073245fe87e56b3023e"
CHAT, CHAT_REV = "Qwen/Qwen3-0.6B", "c1899de289a04d12100db370d81485cdf75e47ca"
torch.set_num_threads(4)
torch.manual_seed(0)


def tiny():
    tok = AutoTokenizer.from_pretrained("EleutherAI/gpt-neo-125M")  # the tokenizer that the model card names
    return tok, AutoModelForCausalLM.from_pretrained(TINY, revision=TINY_REV, torch_dtype=torch.float32, attn_implementation="eager").eval()


def chat():
    tok = AutoTokenizer.from_pretrained(CHAT, revision=CHAT_REV)
    return tok, AutoModelForCausalLM.from_pretrained(CHAT, revision=CHAT_REV, torch_dtype=torch.float32, attn_implementation="sdpa").eval()


CHAPTER = (HERE / "alice-chapter-1.txt").read_text()  # Project Gutenberg 11, chapter 1, lines joined to paragraphs
QUESTION = "What did the Rabbit take out of its pocket? Answer in one sentence."


def prompt(text, question):
    text = f"{text}\n\n" if text else ""
    return f"<|im_start|>user\n{text}{question}<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n"


def entries(cache):
    """all keys and values of a cache: layers x (key, value) x tokens x numbers"""
    return torch.stack([torch.stack([k[0].transpose(0, 1).flatten(1), v[0].transpose(0, 1).flatten(1)]) for k, v in zip(cache.key_cache, cache.value_cache)])


def copy(cache, n=None):
    d = DynamicCache()
    for l in range(len(cache)):
        d.update(cache.key_cache[l][:, :, :n].clone(), cache.value_cache[l][:, :, :n].clone(), l)
    return d


def save(key, value):
    path = HERE / "facts.json"
    facts = json.loads(path.read_text()) if path.exists() else {}
    facts[key] = value
    path.write_text(json.dumps(facts, indent=1, ensure_ascii=False) + "\n")
    print(key, json.dumps(value, ensure_ascii=False)[:2500])
