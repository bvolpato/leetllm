#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""How large the KV cache of the chapter is (counted in the real tensors), and what is not learned. About one minute."""
from model import *

tok, m = chat()
before = [p.clone() for p in m.parameters()]


@torch.no_grad()
def answer(x, n=40):
    c, out, feed = DynamicCache(), [], x
    for _ in range(n):
        o = m(torch.tensor([feed]), past_key_values=c, use_cache=True, logits_to_keep=1)
        if len(out) == 0: first = c.get_seq_length(), sum(k.numel() + v.numel() for k, v in zip(c.key_cache, c.value_cache))
        feed = [int(o.logits[0, -1].argmax())]
        out += feed
        if feed[0] == tok.eos_token_id: break
    return out, first


x = tok(prompt(CHAPTER, QUESTION)).input_ids
out, (tokens, numbers) = answer(x)
cfg = m.config
assert tokens == len(x) and numbers == tokens * 2 * cfg.num_hidden_layers * cfg.num_key_value_heads * cfg.head_dim
model_numbers = sum(p.numel() for p in m.parameters())
alone, _ = answer(tok(prompt("", QUESTION)).input_ids)  # the same question, word for word, with no chapter
text_bytes, cache_bytes = len(CHAPTER.encode()), numbers * 2  # bfloat16, the precision in which the model is published
CHIP = 80_000_000_000  # NVIDIA H100: 80 GB
save("size", dict(model=CHAT, revision=CHAT_REV, layers=cfg.num_hidden_layers, key_value_heads=cfg.num_key_value_heads, numbers_in_a_head=cfg.head_dim, tokens_of_chapter_and_question=tokens,
                  chapter_words=len(CHAPTER.split()), chapter_tokens=len(tok(CHAPTER).input_ids), drawers=tokens * cfg.num_hidden_layers, numbers=numbers, numbers_of_one_token=numbers // tokens,
                  bytes_of_one_token=numbers // tokens * 2, cache_bytes=cache_bytes, cache_bytes_in_the_run=numbers * 4, text_bytes=text_bytes, times_the_text=round(cache_bytes / text_bytes),
                  model_numbers=model_numbers, model_bytes=model_numbers * 2, chip_bytes=CHIP, readers_on_the_chip=int((CHIP - model_numbers * 2) / cache_bytes),
                  answer=tok.decode(out), answer_tokens=len(out), tokens_where_cache_is_larger_than_model=-(-model_numbers * 2 // (numbers // tokens * 2))))
save("not_learning", dict(model_numbers=model_numbers, changed=sum(int((a != b).sum()) for a, b in zip(before, m.parameters())), question_with_no_chapter=QUESTION, answer_with_no_chapter=tok.decode(alone)))
