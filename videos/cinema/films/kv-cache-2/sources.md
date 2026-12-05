# Sources

Runs: 2026-11-30, on the processor of a laptop, float32, greedy. Programs and numbers: `data/*.py`, `data/facts.json` (the name in the second column is the entry there). Web pages: read on the same day, the sentences in quotation marks are from the page.

Two models. `roneneldan/TinyStories-1M` (revision 77f1b168, 3,745,984 numbers, 8 layers, 16 heads, keys and values of four numbers; its score has no scale factor). `Qwen/Qwen3-0.6B` (revision c1899de2, 596,049,920 numbers, 28 layers, thinking off). The text is *Alice in Wonderland*, chapter 1, Project Gutenberg 11, with its lines joined (`data/alice-chapter-1.txt`).

## Each line of the script

| Line | Run or source | What it gives |
| --- | --- | --- |
| hook 0, 1 the chat | `size`, `wait` | 2,743 tokens: the chapter is 2,716, the rest is the question and the marks of the chat. The question on the screen is the one of the run, without its last sentence "Answer in one sentence." Answer: "The Rabbit took out a watch from its waistcoat-pocket." (the screen shows its first six tokens). Thinking was off (`under.md`; the label names only the model) |
| hook 1, 2, 3 the waits | `wait` | No seconds. "The first word comes after a long wait": the first token took 18 to 35 s in the seven rounds, each later token 0.2 to 1.8 s (The waits). "We ask again. The answer starts almost at once": only the first token is fast, the picture shows only the first block (fact check 2) |
| hook 3 "One letter changed: the first letter of the chapter, Alice with a small a" | `wait.work.letter` | `Alice` to `alice`, the first word of the chapter: one letter, one token as before. The common beginning is 3 tokens (the marks of the chat). The same answer |
| hook 4 "a memory that AI models like ChatGPT use" | [OpenAI, Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) | "When the model processes input tokens, it must calculate intermediate states, known as key-value (KV) states. These states let the model refer back to earlier tokens while processing new input and generating output tokens." And "The prompt cache stores key-value (KV) tensors, not the tokens themselves." |
| look 0 "one token at a time: a word, or part of a word" | Lesson, the tokenizer of the run | `waistcoat` is two tokens of TinyStories-1M, `·waist` and `coat`; the period is a token, too (look 1) |
| look 1 the six tokens | `worked` | The model has 3,745,984 numbers and 128 searches (heads) of four numbers each. Alice, ·saw, ·a, ·rabbit, ., ·The |
| look 2 "two lists of numbers: its key and its value" | `worked` | One pair of 128 for each token (look 7 "one query of many") |
| look 4 "Think of the query as a question: which tokens matter now?" | Lesson | A plain form of "what the newest token compares with the keys": told as a comparison. Each of the 128 queries asks its own; the result of all is the next token |
| look 3, 4 key = a label, query = a question, value = what the model takes | Lesson, `teacher.json` | key: "Stored numbers of a token; later tokens compare themselves with them." value: "later tokens take information from them". query: what the newest token compares with the keys. The same comparison as in attention-2 (question, label; value: what it hands over), told as a comparison ("think of") |
| look 5 "Rabbit matches best" | `worked` rows | Query -1.5, -1.2, -1.6, -2.2. Key of rabbit 0.8, -2.1, -1.5, 1.5: the sum of the products is 0.42 (exact 0.35), all others between -3.9 and -5.3; shares (exact) 0.9, 0.6, 1.2, 96.2, 0.4, 0.7. The scores and products are not on the screen. The search is layer 6, head 1, chosen after the run because it puts most on rabbit |
| look 6 "almost only the value of rabbit. This query takes 96 percent from rabbit" | `worked.taken` | 96.2 percent of this one query; taken -0.12, -0.11, 0.21, 0.08 against the value of rabbit -0.12, -0.11, 0.22, 0.08. Over all 128 queries the newest token takes 18 percent from rabbit on average (median 11; fact check H2), so look 7 says "one query of many" |
| look 7 "Others take from other tokens" | fact check D2, H2 | 128 queries: 16 side by side, in 8 layers one after the other. The newest token takes from the period 23 percent and from itself 21 on average |
| look 8 "for each new word, the model needs all keys and values" | Lesson | "For full causal attention, processing token t uses positions 1 through t to predict token t+1." |
| keep 1, 2 "six tokens, then seven, eight, nine ... thirty keys and thirty values, for four words"; keep 4 "six, then one, one, and one. Nine" | `count` | Counted by a hook at the first layer. Four tokens: rabbit, was, very, happy. The same text (and for 24 tokens: 420 against 29). The pass is drawn as all tokens together, layer by layer (fact check 5) |
| keep 3 "K for key, V for value" | Lesson | "keeps each attention layer's Key (K) and Value (V) vectors after their first computation" |
| keep 5 "One ring falls in for each new token: one key and one value" | `count` | One for each new token (hook). Not for each word: `waistcoat-pocket` is three tokens, so this word needed three (fact check H3) |
| keep 6 "keys and values for 2,743 tokens ... Each later token needed one" | `wait.work.first`, `wait.agree` | The first pass works through 2,743 tokens in one call, each later one through 1 (hook). See The waits |
| keep 7, 8 "Does the model really use what is stored? Or does the text decide?" | `swap` | The question of the test. Not "does it read the text again": the program gives the model only ·The, so the test cannot say that (What this proves) |
| keep 8 to 12 the test | `swap` | See The swap. The program gives the model only ·The; the swap tests which of the two (text or stored numbers) decides (fact check 13). fox comes from "Alice saw a fox." (the same text with a fox, `under.md`). "With ten animals, ninety times": all ordered pairs of rabbit, fox, bear, dog, cat, bird, frog, lion, turtle, mouse: 90 of 90 |
| keep 13 "Only the value of fox: the model writes fox. So the value is what the model takes" | `swap` | Values only: fox 90.5 percent (90 of 90). The key's part is the search of look 5; the test with the key of ·saw (rabbit 1.8 percent, it writes man) is in `swap.other_keys` and not in the film |
| again 0 "A key and a value come from the token and all before it. Never from later ones" | Lesson, `change` | "each position reads all earlier positions and itself". True from layer 2 on (layer 1 sees only the token). Tested for 8 first and 40 last tokens |
| again 1 "Not one number stored before it changes" | `change.last` | `·The` to `·Her`: 5,120 stored numbers before it, compared bit for bit: 0 changed. Said as this test only |
| again 2 "most numbers of every token change" | `change.first` | `Alice` to `Anna`: Anna 1,024 of 1,024, each other token 896 of 1,024 (D4) |
| again 3 the rule "Rabbit becomes fox: from the first change on, make again" | `change`, `rows.json` `fox`, `wait.work`, OpenAI page | "Cache reuse requires the entire rendered prefix to match." Anthropic: "Cache hits require 100 percent identical prompt segments" |
| again 4 "all keys and values are there. Only the last token asks again, with its query. The first word comes fast" | `wait.work.again`, lesson | 2,743 tokens, 2,742 reused, 1 processed. The cache keeps keys and values, no query: the last token makes its query again (its key and value are stored from the first pass; the run processes it all the same). Lesson: "it recomputes the last token to obtain next-token logits" |
| again 5 to 7 "Three tokens stay: the chat program puts them before our text. All the other 2,740 must be made again, from the changed letter down" | `wait.work.letter`, `size.numbers` | 2,743 tokens, 3 kept: `<|im_start|>`, user, newline, put there by the chat program (the program around the model, `prompt()` in `data/model.py`) before our text. 2,740 made again, the changed token and every token after it (H5: the dark starts at the changed letter). The true scale shot: 2,743 rings of 28 drawers = 76,804 drawers (not on the screen) |
| cost 0, 1 "Our chat has 12 kilobytes of text. This model, larger than the tiny one, keeps about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes" | `size`, `worked` | Text 11,743 bytes. 2 (key, value) x 28 layers x 1,024 = 57,344 numbers for each token ("about 57,000 for one token"). "Larger than the tiny one": Qwen3-0.6B, 596,049,920 numbers, against TinyStories-1M, 3,745,984, which keeps 1,024 for each token (`worked`). 57,344 numbers x 2 bytes = 114,688 bytes for each token in bfloat16, the form in which the model is published; 314,589,184 bytes for 2,743 tokens. The run used float32, twice as much (629 MB) |
| cost 2 "At most 250 such texts fit on an 80 gigabyte chip" | `size.readers_on_the_chip` | (80,000,000,000 - 1,192,099,840) / 314,589,184 = 250.5. "at most" and "such": the server program, the working numbers of the pass and the answers are not counted, shorter texts need less. Only this model and these texts are counted (H8). 80 GB: NVIDIA H100 ([product page](https://www.nvidia.com/en-us/data-center/h100/), "GPU Memory 80GB"); newer chips are larger (141 to 288 GB). "a different text": users of the same text could share the beginning. Label `our calculation` |
| cost 3 "it is emptied later, and the model stays as it was" | `not_learning.changed`; OpenAI page; [Anthropic, Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), read 2026-11-30 | Emptied: OpenAI "with a maximum retention period of 24 hours"; Anthropic "Cached entries have a minimum lifetime of 5 minutes (standard) or 1 hour (extended), after which they are promptly, though not immediately, deleted". 0 of 596,049,920 numbers of the model, compared bit for bit before and after the answers |
| recap 0 to 2 the three waits: "A new text ... The long wait", "The next word, or the same text: the KV cache kept them. The short wait", "Change the beginning, and the model starts again. The long wait" | hook 1 to 3, `wait` | The three waits of the hook: first 18 to 35 s, again 0.3 to 1.3 s (1.2 to 5.4 percent of it), letter 20 to 40 s. No second is said. "Short" and "fast" are for these waits and the later tokens (0.2 to 1.8 s). The next words of a new text: `first.next` |
| cut to under.md: the time stamp, OpenAI's day | [Yichao "Peak" Ji, Context Engineering for AI Agents: Lessons from Building Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus), page dated 2025/7/18; [OpenAI, Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), read 2026-11-30 | "A common mistake is including a timestamp—especially one precise to the second—at the beginning of the system prompt." and "with Claude Sonnet, for instance, cached input tokens cost 0.30 USD/MTok, while uncached ones cost 3 USD/MTok—a 10x difference." OpenAI: "with a maximum retention period of 24 hours" |

## The waits

`wait` in `facts.json`: seven rounds of each case, four threads, Apple M5 Max, float32. I waited 30 minutes for a load under 10; the lowest was 31.3. The rounds were made at a load of 68 to 105 on 18 cores, and each has its load in the file. The seconds do not agree, so **no second is said or shown.**

| Case | New tokens (exact, counted) | First token, seven rounds |
| --- | --- | --- |
| first | 2,743 | 18.0 to 34.9 s |
| again | 1 | 0.26 to 1.28 s |
| end, `.` to `!` | 10 | 0.42 to 1.75 s |
| other question (answer: Dinah.) | 22 | 0.61 to 6.92 s |
| letter, `Alice` to `alice` | 2,740 | 20.1 to 39.7 s |

**The 7 runs (not on the screen any more).** The first token took longer than all 12 later tokens together in each of the seven first rounds (2.0 to 3.8 times) and in each of the seven letter rounds (1.6 to 4.5 times). It is not said and not shown. It is for our seven runs on one busy laptop; on a fast chip it can be different.

**Bars (fact check 14).** The long waits run out of the frame, because the letter round took 1.4 to 1.7 times as much processor time as the first round and it would look as if the letter costs more. No bar has a length that one can read: the seven rounds and the shown run are only in `facts.json` (`wait.shown_run`).

## The swap

`swap` in `facts.json`. Text: "Alice saw a rabbit. The". The stored keys and values of the five tokens before `The` are made, then the 1,024 numbers of `rabbit` are replaced by those of `fox` (from "Alice saw a fox."). The full stop was made after rabbit and is not replaced. Only `The` goes in.

| Replaced | It writes |
| --- | --- |
| nothing | rabbit 86.5 % |
| only the keys of fox | rabbit 88.2 % |
| only the values of fox | fox 90.5 % |
| both | fox 92.7 % |
| the entry of rabbit hidden | man 3.4 %, dog 2.3 %, park 2.2 % |

Ten animals, each in the place of each other one: 90 of 90 write the stored animal (both, and only values), 90 of 90 the animal of the text (only keys).

**What this proves:** the stored numbers decide the next token, not the words on the page. It does not test whether the text is read again, because the program gives only ·The. So the film asks which counts, and answers that what is stored counts. The fact checker did it with 47 animals: 2,162 of 2,162 for both and for values only; keys only, 2,162 of 2,162 the animal of the text. `swap.other_keys` in `facts.json`: with the key of fox in the place of rabbit's, row 4 has 97.2 percent in the shown head and the model writes rabbit. With the key of `a` (24.5 percent), Alice (19.8), saw (15.1) or the period (5.8) the model does not write rabbit (4.2 percent or less). So the key is not idle: with the key of `a`, `.`, `saw` or `Alice` and the value of rabbit, rabbit falls from 86.5 to 4.2 percent or less (fact check).  **What it does not prove:** that a longer text or another model behaves in the same way when the answer is in many stored tokens (one example is the old film, with one name and one larger model: 132 of 132), and that the key has no part in it: the key is what lets the query find rabbit. Fox's key leads to the same place in this text (with only the keys replaced, rabbit stays at 88.2 percent). The film says only what was found. The text on the page says rabbit, the glass says fox.

## Limits

- One head of 128 is shown, chosen after the run (not on the screen: the voice says "this search"). The cause is shown by the swap over all 128, not by it.
- The tiny model has no scale factor and no other change to the score (GPT-Neo). Qwen3 has a scale. 
- `·The` in look 5 makes the query. In the run, the tokens before it have keys and values from the same pass.
- Chat services do not have our model. "AI models like ChatGPT use while they write": OpenAI's own page, quoted above.
- The film does not tell of sharing a beginning between users (`shared-notes`, `prefix`), of the answer's own memory growing, or of what a cache costs to write (Anthropic: 1.25 times the base price).
- What the model says with no chapter is not in the film: the same question gets "The Rabbit took out a small amount of money from its pocket." (`size`, `not_learning`), and with the name of the book in the question it says "a pocket watch" (fact check): it knows the story from its training. So no picture says that only the chapter can give the watch.
