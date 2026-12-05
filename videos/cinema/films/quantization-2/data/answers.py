#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""Repeat the spider question with the model revision recorded in record.json."""
from pathlib import Path
import json

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

record = json.loads(Path(__file__).with_name("record.json").read_text())
source = "Qwen/Qwen3-0.6B"
revision = record["revision"]
torch.set_num_threads(2)
torch.set_grad_enabled(False)
tokenizer = AutoTokenizer.from_pretrained(source, revision=revision, local_files_only=True)
prompt = tokenizer.apply_chat_template(
    [{"role": "user", "content": record["question"]}],
    add_generation_prompt=True, enable_thinking=False, tokenize=False,
)
inputs = tokenizer(prompt, return_tensors="pt")
for bits, expected in zip([16, 4, 3], record["answers"], strict=True):
    model = AutoModelForCausalLM.from_pretrained(
        source, revision=revision, torch_dtype=torch.float32, local_files_only=True,
    ).eval()
    if bits < 16:
        limit = 2 ** (bits - 1)
        for p in model.parameters():
            if p.ndim < 2:
                continue
            for groups in p.view(-1, 32).split(16384):
                extreme = groups.gather(1, groups.abs().argmax(1, keepdim=True))
                step = torch.where(extreme == 0, 1.0, extreme / -limit)
                codes = torch.round(groups / step).clamp(-limit, limit - 1)
                groups.copy_(codes * step)
    seq = model.generate(**inputs, max_new_tokens=16, do_sample=False, temperature=None,
                         top_p=None, top_k=None, pad_token_id=tokenizer.pad_token_id)
    raw = tokenizer.decode(seq[0, inputs.input_ids.size(1):], skip_special_tokens=True)
    first = raw.split(".")[0].replace("*", "").strip() + "."
    print(bits, first, flush=True)
    assert first == expected, (bits, first, expected)
    adult = tokenizer(prompt.replace("a spider", "an adult spider"), return_tensors="pt")
    seq = model.generate(**adult, max_new_tokens=16, do_sample=False, temperature=None,
                         top_p=None, top_k=None, pad_token_id=tokenizer.pad_token_id)
    raw = tokenizer.decode(seq[0, adult.input_ids.size(1):], skip_special_tokens=True)
    print(bits, raw.split(".")[0], flush=True)
    del model
