"""The model of the film and the words of the film, for the programs beside this file."""
import json, os, sys
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.cache_utils import DynamicCache

NAME, REVISION = "Qwen/Qwen3-0.6B", "c1899de289a04d12100db370d81485cdf75e47ca"
HERE = Path(__file__).parent
torch.set_num_threads(4)
tok = AutoTokenizer.from_pretrained(NAME, revision=REVISION)


def load():
    return AutoModelForCausalLM.from_pretrained(NAME, revision=REVISION, torch_dtype=torch.float32, attn_implementation="eager").eval()


EMPTY = "<think>\n\n</think>\n\n"  # the model's own mark for "no thinking"
turn = lambda who, text: f"<|im_start|>{who}\n{text}<|im_end|>\n"
START = f"<|im_start|>assistant\n{EMPTY}"


def talk(first, reply, question, start=""):
    """user, machine, user, and the start of what the machine says next"""
    return turn("user", first) + turn("assistant", EMPTY + reply) + turn("user", question) + START + start


# The conversation of the film. "Hello. Nice to meet you." is ours, so that the name is said one time only.
# "Bells ring because ..." is what the model says there (greedy), and swap.py checks it. It does not say the name.
BELLS = "Bells ring because they are used to signal important events or to create a sense of community. They can also be part of celebrations, festivals, or even to mark the passage of time."


def film(name, end="name"):
    before = turn("user", f"Hello. My name is {name}.") + turn("assistant", EMPTY + "Hello. Nice to meet you.") + turn("user", "Why do bells ring?")
    return before + turn("assistant", EMPTY + BELLS) + turn("user", f"Thank you. Now say goodbye to me, by {end}.") + START


def ids(text):
    return tok(text).input_ids


def notes(cache):
    """all keys and values of a cache: layers x (key, value) x places x numbers"""
    return torch.stack([torch.stack([k.transpose(1, 2).flatten(2)[0], v.transpose(1, 2).flatten(2)[0]]) for k, v in zip(cache.key_cache, cache.value_cache)])


def save(key, value):
    path = HERE / "facts.json"
    facts = json.loads(path.read_text()) if path.exists() else {}
    facts[key] = value
    path.write_text(json.dumps(facts, indent=1, ensure_ascii=False) + "\n")
    print(key, json.dumps(value, ensure_ascii=False)[:1500])
