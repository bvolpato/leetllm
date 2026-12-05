# Why the first word is slow: the KV Cache

Lessons: kv-cache-paged-attention-llm-serving, deep-dive-vllm. Planned length 4:50. Gate 0, 2026-11-30. All numbers are from my runs (`scratch/kv-cache-2/probe1`: `tiny.py`, `tiny2.py`, `wait.py`, `wait2.py`), CPU, float32, greedy. `data/` gets clean programs after the go.

**After Gate 0 (this wins over the text below).** No seconds in the voice or as facts on the screen: the laptop was not quiet. The voice says only the counts; "in our 7 runs, the first token took longer than the 12 later ones together" is a label. The waits are drawn as bars of one real run. Length 5:45. Script 7 (the didactic voice, after two readers: one question once, two lists of numbers, the swap of one thing): questions, carry over, each movement named; the time stamp and the price are in `under.md`.  Before: script 5, after two viewers of the animatic: labels that the voice does not speak about are out (FORMAT.md, last section). The chocolate bar, the sentence about 11 or 12 times and the question "does it read the text again" are out (fact check). Block and prefill are out, query is in, question 6 of the quiz is replaced (`quiz-2.txt`).

## In one sentence

For each next token, an AI model looks back at the key and the value of every earlier token, so it makes them one time and keeps them in the KV cache: fast, as long as the beginning does not change, and paid with memory.

## The mystery

A small AI model (Qwen3-0.6B, thinking off) gets chapter 1 of *Alice in Wonderland* and one question: "What did the Rabbit take out of its pocket?" (2,743 tokens). Nothing for about ten seconds. Then "The Rabbit took out a watch from its waistcoat-pocket.", a fraction of a second for each token. Asked again: no wait. Last mark of the question changed (`.` to `!`): no wait. First letter of the chapter changed (`Alice` to `alice`): ten seconds again, and the same answer.

| Run (load of the laptop was high, see Risks) | Tokens kept | Tokens new | First token | Each next token |
| --- | --- | --- | --- | --- |
| First time | 0 | 2,743 | 11.5 s | 0.1 to 0.5 s (second 2.3) |
| Again | 2,742 | 1 | 0.3 s | 0.1 s |
| `.` to `!` in the question | 2,733 | 10 | 0.2 s | 0.1 s |
| `Alice` to `alice` | 3 (chat marks) | 2,740 | 9.8 s | 0.1 s |
| Word 1,090 of 2,181 and after | 1,420 | 1,323 | 6.6 s | 0.15 s |

A stranger stays because everybody has seen this wait. The guess: "it thinks about the answer." Wrong: the same question with the same answer takes 0.3 s the second time. The wait is work on the text. The better question, which opens the film: each next token needs all of the text too. So why is only the first one slow?

## The worked example (on paper)

Model: TinyStories-1M (3,745,984 numbers, 8 layers, 16 heads). I chose it because its keys and values have only **four numbers**, and its score has no scale factor: query x key, added.

`Alice` `·saw` `·a` `·rabbit` `.` `·The`: the model writes `·rabbit` (86.5 %). One head of 128 (layer 6, head 1). Query of the newest token `·The`: **(-1.5, -1.2, -1.6, -2.2)**.

| Token | Key | Products | Score | Share | Value |
| --- | --- | --- | --- | --- | --- |
| Alice | 2.6, -0.8, 0.3, 0.4 | -3.90 +0.96 -0.48 -0.88 | -4.3 | 1 % | -0.01, 0.14, -0.13, 0.04 |
| saw | 0.5, -0.4, 0.0, 2.1 | -0.75 +0.48 +0.00 -4.62 | -4.9 | 1 % | -0.07, 0.02, -0.02, 0.10 |
| a | 0.6, -0.5, -0.5, 2.0 | -0.90 +0.60 +0.80 -4.40 | -3.9 | 1 % | 0.01, -0.02, -0.05, 0.05 |
| **rabbit** | 0.8, -2.1, -1.5, 1.5 | -1.20 +2.52 +2.40 -3.30 | **0.4** | **96 %** | -0.12, -0.11, 0.22, 0.08 |
| . | 1.3, -0.6, 0.2, 1.7 | -1.95 +0.72 -0.32 -3.74 | -5.3 | 0 % | -0.06, -0.02, -0.05, 0.00 |
| The | 1.1, -0.9, 0.2, 1.7 | -1.65 +1.08 -0.32 -3.74 | -4.6 | 1 % | 0.03, -0.01, 0.09, -0.05 |

Taken: (-0.12, -0.11, 0.21, 0.08), nearly the value of rabbit. Exact shares: 0.9, 0.6, 1.2, 96.2, 0.4, 0.7. From the numbers of this table: 0.9, 0.5, 1.3, 96.4, 0.3, 0.6. From all 128 heads: `·rabbit` 86.5 %.

**Attention in two sentences (the film says them here).** "The query of the newest token is compared with the key of every token so far: the better they match, the larger the share. Then the model takes from each value by its share."

**The count.** It goes on: `rabbit` `was` `very` `happy`. Keys and values made for these four tokens: with nothing kept 6 + 7 + 8 + 9 = **30**, kept 6 + 1 + 1 + 1 = **9**. The text is the same, token for token (24 tokens: 420 against 29). One token keeps 1,024 numbers (8 x 16 x 4 x 2).

**What a key and a value do (an intervention).** Text on the page: rabbit. Stored entry of `rabbit`, replaced by that of `fox` (from "Alice saw a fox."), all layers:

| Replaced | It writes |
| --- | --- |
| nothing | rabbit 86 % |
| only the keys | rabbit 88 % |
| only the values | **fox 91 %** |
| both | **fox 93 %** |
| entry hidden | man 3 %, rabbit 0.2 % |

Ten animals, each against all others: 90 of 90 write the stored animal. So the model does not read the text again.

**Why it may keep them.** Last token `The` to `Her`: 0 of 5,120 numbers before it changed (bit for bit). First token `Alice` to `Anna`: 896 of the 1,024 numbers of rabbit changed, and of every token after the first (the other 128 are layer 1, which sees only its own token).

## Steps

1. **Look back.** Terms: key, value, query. Takeaway: "The newest token needs the key and the value of every earlier token." *But* then each next token needs all of them again.
2. **Keep.** Terms: KV cache, prefill. 30 against 9. Guess: the page says rabbit, the cache says fox, which one does it write? Takeaway: "The first pass makes them all, then each token adds one." The ten seconds are prefill. *But* if it trusts the cache and not the page, the cache must be right.
3. **When it is right.** A token looks only back. A change at the end: nothing before it moves. A change at the start: everything after it moves. Takeaway: "Same beginning: keep. After the first change: make again." *So* it can be shared and it must be stored.
4. **The price.** Memory. Takeaway: "Every token of every user takes room." And what it is not: learning.

**Evidence that it is not learning.** 596,049,920 numbers of the model before and after: 0 changed. Cache thrown away, the same question with no chapter: "The Rabbit took out a small chocolate bar from its pocket."

## The set

1. A pier at sunrise, a glass column for each token. Honest, but a row and nothing more.
2. The chip itself: glass memory around a graphite die, at night. True, but dark, and no weather.
3. **A round shaft in white chalk, lined with glass, under a meadow on a hot day in May.** Chosen. Each token is one ring of glass, each ring has one drawer for each layer, in each drawer lie a key row and a value row (warm and cool cells). The text goes down. The model is a dark graphite plug at the bottom: it goes down one ring for each token and leaves the ring behind. Query: light that goes up from the plug, as wide as the share. Tiny model: six rings of 8 drawers, seen flat from the front, as a table that one can read. Chat model: 2,743 rings of 28. Carroll saw it first, in this chapter: the sides of the well "were filled with cupboards and book-shelves". The voice never says well: it says key, value, KV cache.

Materials: chalk, glass, graphite. No other film goes down, and no film of the list has chalk, meadow or high sun (tokens: a table in a room; transformer: up a tower; reward-hacking, transformer: night; reasoning: snow; interpretability: tidal fog). **Light:** one disc of sky. Morning on the rim (mystery), a sun patch that slides down the wall ring by ring (look back, keep), noon to the bottom (full cache), a shadow that falls (one letter), evening blue and only the glass glows (price), the next morning (recap).

## Five pictures

1. **First frame:** macro, a pocket watch on the printed page at the rim, daisies, the second hand runs, the answer line is empty.
2. Table: six rings from the front, one beam, 96 %.
3. Section from the side: the plug stops, ring after ring (30), and then with the rings left in place (9).
4. **True scale:** look up from the bottom: 2,743 rings, 76,804 glass drawers, 157,294,592 numbers, the sky a coin. Far above, A turns into a. Darkness comes down ring by ring, past the camera, to the plug. Counter: 2,740 tokens to make again.
5. Meadow from above, evening: many round mouths, some lit, one chip.

**Last frame:** the first one, the answer under the watch, and the letter A dry again.

**Hero:** the rabbit drawer. **Sound:** one tick of the watch for one ring; silence when the darkness has passed.

## Price, person, risk

Chapter: 11.7 kB of text, 315 MB of keys and values (114,688 bytes for each token, bfloat16): about 27,000 times. An 80 GB chip holds about 250 such readers next to this model. Yichao "Peak" Ji of Manus, 2025-07-18: "A common mistake is including a timestamp, especially one precise to the second, at the beginning of the system prompt." Cached tokens then cost 0.30 dollars a million, others 3 (Claude Sonnet, his page). OpenAI guide: the cache "stores key-value (KV) tensors, not the tokens themselves." A clock at the top of the page makes the watch run again: the story closes on its own object.

**Last line:** "Change the beginning, and the model starts again."

## What surprised me

1. Only the values decide what is said: rabbit's key with fox's value writes fox.
2. One small letter at the top costs ten seconds, a new mark at the end nothing.
3. Without the cache the model is sure of a chocolate bar.

## Goals, changed

I drop the term block (paging): no quiz question needs it, and it is a second film. I add the term query: without it a key has no purpose. Sharing stays (quiz 6).

## Risks

- **Seconds.** The laptop had a load of 39 to 69 on 18 cores. The ratio held in two runs, the seconds did not (11.5 s, then 49.6 s at load 69; in that run the whole answer took 344 s without the cache and 87 s with it, same tokens). I measure again at a quiet time, five times, median. The voice says "ten seconds" until then, with an open mark. Update after the go: 30 minutes of waiting, then seven runs at a load of 68 to 105: first token 18 to 35 s. Not locked. See `sources.md`.
- A second model. TinyStories for the numbers, Qwen3 for the wait. Said one time, with both names on the screen.
- Keys have signs, so "match" is a sum with minus numbers. The screen shows the four products.
- One head of 128 is shown. The cause is proved by the replacement in all 128.
