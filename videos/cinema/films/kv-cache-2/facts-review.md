# Facts review: kv-cache-2

This check is of `script.json` from 2026-11-30 11:40:41 (38 beats), `sources.md` from 11:40:54 and `storyboard.md` from 11:41:13. All counts of tokens, the worked example, the swap and the Manus quote hold. Four things do not hold: "the same question" got the chocolate bar, the picture of "asked again", the label of the 250 readers together with "each user needs their own", and the plug that goes down token by token in the first pass.

## How I checked

- I copied `model.py`, `tiny.py`, `size.py` and the chapter to a new folder and ran them on the CPU. `worked`, `drawer`, `count`, `change`, `swap`, `size` and `not_learning` are equal to `facts.json`, each number.
- I did not run `wait.py` again and I judge no second. I calculated its sentences again from `wait.runs`. The counts I made again with my own code (tokenizer, longest common beginning, hook).
- New tests, tiny model: 47 animals, the cut of the head on the screen, other keys in the place of rabbit, 40 other last tokens, 8 first tokens, a longer text.
- New tests, Qwen3-0.6B: the question with no chapter in six forms, all stored numbers of the whole chapter compared bit for bit for `!` and for `alice`.
- Pages downloaded and read: manus.im, OpenAI and Anthropic prompt caching, NVIDIA H100, vLLM engine arguments, the lesson, `teacher.json`. The chapter is equal to Gutenberg 11 in the copy of the writer (the Gutenberg site gave error 503 today).
- Code and logs: `scratch/kv-cache-2/facts-review-a/` (`run/extra_tiny2.py`, `run/extra_chat.py`, `web/`).

## Lines that must change, worst first

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | price 2, voice and screen | FALSE | "In a new chat with no chapter, the same question got: a small chocolate bar." Screen: `I just sent you a text. What did the Rabbit take out of its pocket?` and `a small chocolate bar`. Picture: a chocolate bar | **A (best):** "In a new chat with no chapter, the same question got: a small amount of money." Screen: the question of the hook, `a small amount of money`, coins where the watch lay. Put this run into `size.py`. **B (keeps the joke):** "In a new chat with no chapter, we said: I just sent you a text. And asked: a small chocolate bar." with the whole question on the screen, also `Answer in one sentence.` | It was not the same question. The run put "I just sent you a text." in front. The same question, word for word: "The Rabbit took out a small amount of money from its pocket." The question that the screen shows (no last sentence) gets: "The text you provided is in Chinese, and I cannot process or understand it." A viewer who types what the screen shows does not get the chocolate |
| 2 | hook 2, voice and picture | Voice TRUE BUT CAREFUL, picture FALSE | "Asked again, the model answered almost at once." Picture: "the blocks come almost at once, the bar is a dot" | "Asked again, its answer began almost at once." Picture: only the first block comes at once (the dot). The next blocks have the same pace as the first time, with no bars, or the second answer stops after its first block | Only the first token was fast. In the round that is shown (round 1) the whole second answer took 23.6 s against 32.1 s, and its first six tokens came after 12.1 s. Its later tokens took 0.8 to 4.3 s (`runs[0].again.next`, not copied into `shown_run`). Whole answer against whole answer in the seven rounds: 0.12 to 0.73 |
| 3 | price 1, screen | FALSE as arithmetic | `80 GB / 315 MB: 250 readers` | `(80 GB - 1.2 GB model) / 315 MB = 250` and `our calculation: nothing else in memory` | 80 GB / 315 MB is 254. The 250 needs the 1.2 GB of the model taken off, which the screen does not say |
| 4 | price 1, voice | FALSE for the case of the film | "Each user needs their own. Our calculation: 250 such readers fill an 80 gigabyte chip." | "Readers of different texts each need their own. Our calculation: at most 250 fit on an 80 gigabyte chip." | (a) 250 readers of the same chapter would not need their own: by the rule of step 3 they can share 2,720 of 2,743 tokens. Servers do that, and OpenAI excludes sharing only across organizations. (b) 250 is an upper limit. Also in the memory of a chip: the server program, the working numbers of the pass, the answers (12 more tokens: 249). vLLM uses 0.92 of the memory when nothing else is set (1.0 with its new cache), which gives about 230. Picture: 250 mouths "some deep, some short" must all have the same depth, or the number is not theirs |
| 5 | keep 0, keep 3, again 7, picture | FALSE as a picture | "The plug starts at the top and draws out six glass rings", "the plug runs down, rings without end behind it", one tick for each ring | In a first pass all rings stand there empty, and the light goes round the shaft, side after side (each side is one layer), and fills all rings at that side together. After that: one ring for each token. The counter still shows 6, 7, 8, 9, 2,743 | The runs give all tokens to the model in one call (`m(torch.tensor([feed]))`, `worked_through` 2,743 and then 1): all tokens go through layer 1, then all through layer 2. Real servers may cut a long text into parts, not into single tokens. One ring after the other also contradicts the film: one token at a time, the first wait would be about 2,743 later tokens long. It was 12 to 21 times the slowest one |
| 6 | look 1 | TRUE BUT CAREFUL | "a tiny model with few numbers", `few numbers, so you can read them` | "a tiny model with short lists of numbers", `short lists, so you can read them` | The model has 3,745,984 numbers, and each token stores 1,024. Only the lists are short (four numbers) |
| 7 | look 5 and 6, screen | TRUE BUT CAREFUL | `one of 128` | `the 1 of 128 that looks most at rabbit` | One of 128 what? And the head was chosen after the run (the largest share on rabbit, 14 have more than half). With no disclosure a viewer thinks that each of the 128 looks like this. My cut of only this head at the newest token: rabbit 86.5 to 27.5 percent, still first. It is the largest single part of the answer, and not all of it |
| 8 | look 6, storyboard | FALSE | "the real model does this 128 times at one time" | "for each token this model does it 128 times: 16 side by side, in 8 layers one after the other" | Also "the real model": it is this tiny model. Do not let this sentence come on the screen |
| 9 | price 4 | TRUE BUT CAREFUL | "so all that follows is made again, at ten times the price." | "so all that follows is made again, at ten times the price, in his example." Keep both prices and `Claude Sonnet, 2025` until the end of the sentence | True for his page: 3 against 0.30 USD, "a 10x difference". The voice says it as a rule of today. Anthropic today: a cache read costs 0.1 of the base price for most models, 0.05 for Sonnet 5.5 and Opus 5.5 (20 times), 0.025 for Fable 5.2 (40 times), and a write to the cache 1.25 times the base |
| 10 | price 4, picture | TRUE BUT CAREFUL | "With each second the shaft behind goes dark and is made again." | With each new question (a strip goes in, the time has changed) it goes dark and is made again | Nothing is made again each second. It happens at each request |
| 11 | price 3 | TRUE BUT CAREFUL | "the exact time, at the beginning of the text." `“A common mistake is including a timestamp”` | "the exact time, at the beginning of the instructions." `“A common mistake is including a timestamp … at the beginning of the system prompt”` | His words are "system prompt" and "a timestamp—especially one precise to the second". The cut quote has no mark of the cut and loses the point, which is the beginning |
| 12 | price 0, screen | TRUE BUT CAREFUL | `1 token: 115 kB`, `x 2,743 = 315 MB` | Add `at 2 bytes a number` (44 px) | "For our 2,743 tokens" is heard as our run. That run used float32: 629 MB, and 125 readers on the chip. 315 MB is bfloat16, the form in which the model is published (`config.json`: `bfloat16`) |
| 13 | keep 5 | TRUE BUT CAREFUL | "But does the model read the text again? A test." | "But does the text itself still count? A test." | In this pass the program gives the model only `·The`. It cannot read the text again, so the swap does not test that. It tests which of the two decides, the words or the stored numbers |
| 14 | hook 2, keep 4, the bars | TRUE BUT CAREFUL | The letter bar next to the first bar, from one round. Question of the writer: a small label with seconds? | No seconds. Both long bars run out of the frame on the right, and only keep 4 shows true lengths, only for the first case. Or print under them `2,743 tokens` and `2,740 tokens` | Round 1 has 23.5 and 37.4 s. The letter bar would say that one changed letter costs 1.6 times the whole reading. The processor time of the letter case is 1.4 to 1.7 times that of the first case in all seven rounds, so it is not only the busy laptop. The cause is not tested |
| 15 | again 3, screen | TRUE BUT CAREFUL | `after the first change: make again` | `from the first change on: make again` | The voice is right: the changed token is made again, too |
| 16 | again 5, screen | TRUE BUT CAREFUL | `new mark: 10 again` | `new mark: 10 again, with 9 chat marks` | One mark, and ten tokens: `!` and `<|im_end|>`, newline, `<|im_start|>`, assistant, newline, `<think>`, two newlines, `</think>`, two newlines. A viewer asks why ten |
| 17 | keep 8, screen | TRUE BUT CAREFUL | `key of fox: rabbit`, `value of fox: fox` | `only fox's key: it writes rabbit`, `only fox's value: it writes fox` | Reads as if the key of fox is rabbit. The voice may stay |
| 18 | look 0 | TRUE BUT CAREFUL | "a word, or part of a word", `token = a word, or part of a word` | `token = a word, part of a word, or a mark` (the voice may stay) | The fifth token of the example is a full stop |
| 19 | keep 4 | TRUE BUT CAREFUL | "In each of seven runs" | "In each of our seven runs" | It is one laptop. On a fast chip twelve later tokens can take longer than the first one |

## The questions of the showrunner

| Question | Answer |
| --- | --- |
| 2,743, 10, 2,740, 22 | TRUE. My own count: 2,743 tokens, `!` keeps 2,733, `alice` keeps 3 (`<|im_start|>`, user, newline), the other question has 2,742 tokens and keeps 2,720. The hand-made prompt is equal to the chat template of the model with thinking off. The first pass goes through 2,743 in one call |
| 30 against 9 | TRUE. 6, 7, 8, 9 and 6, 1, 1, 1 counted by the hook, the same four tokens. 24 tokens: 420 against 29, the same text |
| "Never at later ones" | No more in the script (last in the audio of 11:30). The words now, "only at itself and at earlier tokens", are TRUE for models that write like these two. Label `only back, never ahead` leaves out itself, optional: `itself and earlier, never later` |
| 0 of 5,120 | TRUE, bit for bit. 40 other last tokens: 0 each. Qwen, whole chapter, `.` to `!`: 0 of 156,721,152 before the mark. Limit: with a longer text after it, made in one pass, 4,608 of the 5,120 differ by at most 0.0000045 (rounding of another pass length). So do not say "never changes by one bit" beyond this test |
| All tokens change after the first one | TRUE. 8 first tokens: the new token 1,024, each later one 896 of 1,024. Qwen, `alice`: the 3 chat marks 0, each of the 2,740 others at least 55,247 of 57,344 |
| The swap, 90 of 90 | TRUE. All ordered pairs of ten animals, so no choice of pairs. The ten are the same ten as in the first probe. I took 47 animals (all single tokens of my list of 65): 2,162 of 2,162 for both, and for values only. Keys only: 2,162 of 2,162 the animal of the text. All layers and heads. It proves that the stored numbers decide the next token. It does not prove that the key does nothing: with the key of `a`, `.`, `saw` or `Alice` and the value of rabbit, rabbit falls from 86.5 to 4.2 percent or less and is no more first. So "the key only helps to find it" in the storyboard is right, and this test could stand in `sources.md` |
| "128 times" | 8 layers x 16 heads = 128. See 7 and 8 |
| Seven runs | TRUE. First over the sum of twelve: 2.02 to 3.78. Letter: 1.63 to 4.52. The twelve have the end mark. The weaker sentence was chosen after "eleven times" failed, and `sources.md` says so |
| Bars of one round | Rule (median first wait) is fair for the first case. It misleads for `asked again` and for the letter. See 2 and 14 |
| 115 kB, 315 MB | 114,688 and 314,589,184 bytes, bfloat16. See 12 |
| 250 readers | 250.5 with only the model taken off, 80 GB as 80,000,000,000. See 3 and 4 |
| 596 million | TRUE. 0 of 596,049,920, bit for bit, again in my run. It also follows from the method: no training step runs |
| Manus | TRUE. manus.im, "2025/7/18", "Yichao 'Peak' Ji", the words of `sources.md` are on the page word for word, and both prices. See 9 and 11 |
| "Change the beginning, and the model starts again." | TRUE as a line to repeat: 2,740 of 2,743. Step 3 gives the exact rule before it. Keep |

## All other claims of the voice

| Beat | Verdict | Evidence | Change |
| --- | --- | --- | --- |
| hook 0 | TRUE | The chapter with no heading, "Alice was beginning". The question of the run also has "Answer in one sentence." in the hook and in again 5. Short form on the screen: allowed, `sources.md` says it | Keep |
| hook 1 | TRUE | First token 18 to 35 s, later ones 0.2 to 1.8 s in the seven rounds. The answer has "a watch" | Keep |
| hook 2 "With one letter changed ... the long wait again" | TRUE | 2,740 tokens again, 20 to 40 s | Keep |
| hook 3 | TRUE | OpenAI: "key-value (KV) states. These states let the model refer back to earlier tokens while processing new input and generating output tokens." | Keep |
| look 2 | TRUE BUT CAREFUL | Also the token itself compares with its own key (row `·The` has 1 percent). look 3 says "all tokens so far" | Keep |
| look 3, look 7 | TRUE | Full causal attention, lesson. Local layers of this model have a window of 256, no effect on six tokens | Keep |
| look 4 | TRUE | 0.35 exact, 0.42 on paper, both 0.4. No scale factor: softmax of query x key is equal to the attention of the model | Keep |
| look 5 | TRUE | 96.2. Other exact scores -4.0 to -5.2. The shown scores are of rounded numbers (saw -4.9, exact -4.7), shares are exact | Keep |
| look 6 | TRUE | 96 percent, taken -0.12 -0.11 0.21 0.08. Rabbit 86.48 | With 7 |
| keep 0, 1, 2 | TRUE | See above | Pictures: 5 |
| keep 3 "That explains the wait" | TRUE | Intervention: 1, 10 and 22 new tokens wait short, 2,740 long, and with nothing kept each of 13 tokens waits 14 to 32 s, with the same answer | Keep |
| keep 6, 7, 8 | TRUE | 92.7, 90.5 and 88.2 percent | Labels: 17 |
| again 0 to 3, 4 | TRUE | 157,294,592 counted in the tensors, 76,804 drawers. "Whole" is before the answer (12 more tokens) | Labels: 15 |
| again 5, 6, 7 | TRUE | See above. Answer of the other question: "Dinah." | Label: 16 |
| price 1 "long chats and many users compete for memory" | TRUE | Follows from bytes for each token | Keep |
| price 2, first two sentences | TRUE | See above. Care: with the name of the book in the question and no chapter, the model says "a pocket watch". It knows the story from its training. So do not let a picture say that only the chapter can give the watch | Keep |
| price 5 | TRUE | OpenAI: "Put stable developer instructions and shared reference material first", dynamic content "at the end rather than the beginning" | Keep |
| recap 0, 1 | TRUE | As above | Picture: 5 |

# Delta 1

This check is of `script.json` from 2026-11-30 11:56:53 (36 beats), `sources.md` from 12:00:45 and `storyboard.md` from 12:04:22. Only what changed. The lines of the first review are in, and they hold. New test: `scratch/kv-cache-2/facts-review-a/run/delta1.py` (CPU, tiny model). New pages: `facts-review-a/web2/` (OpenAI prompt caching and your data, Anthropic, Google Cloud, Amazon Bedrock, DeepSeek, all read on 2026-11-30).

## Lines that must change, worst first

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| D1 | cost 2, voice and label | FALSE as said | "And companies like OpenAI keep the KV cache for minutes or hours, not for weeks." `kept for minutes or hours` | "And OpenAI, for example, keeps a KV cache for at most 24 hours." `OpenAI, for developers: at most 24 hours` | "Companies like" takes in all. DeepSeek: "usually within a few hours to a few days". Anthropic and Bedrock count from the last use ("refreshed each time the cached content is used"), so a cache in use can live on. Google: an explicit cache has 60 minutes as default, and the customer can set another time. For OpenAI it is exact: key-value tensors "with a maximum retention period of 24 hours", "not retained after the 24-hour expiration". It is the page for developers. It does not speak of the ChatGPT app. The quotes of 5 to 10 minutes and 24h in `sources.md` are for models before GPT-5.6. Later models have a minimum of 30 minutes or 12 hours |
| D2 | look 7 | FALSE as said | "So the model takes almost only the value of rabbit." | "So here, the model takes almost only the value of rabbit." Keep `the 1 of 128 that looks most at rabbit` until the end of look 7 (now it goes at `writes`) | The word "here" is gone. Over all 128 the newest token takes 18 percent from rabbit on average (median 11), less than from the period (23) and from itself (21). In 24 of 128 rabbit is first. Storyboard, look 6 "rabbit gets nearly everything": the same word is needed |
| D3 | look 5, voice and label | TRUE BUT CAREFUL | "The newest token also gets a query: what it searches with." `query: the newest token searches with it` | "Each new token also gets a query: what it searches with." `query: a new token searches with it` | Not only the newest. In the first pass each of the six tokens makes a query (counted: 6, then 1, 1, 1), and again 0 needs that, because that is how a key and a value are made from all tokens before. The picture may show only the one of `·The`. New tokens are the right limit: a query is used one time and not kept |
| D4 | again 2 | FALSE as heard | "now the numbers of every token changed." | "now most numbers of every token changed." | "The numbers" is all numbers. Each later token has 896 of 1,024, and the label under it says so. The old line had no "the" |
| D5 | recap 0 | TRUE BUT CAREFUL | "The first token of an answer waits for all of them." | "With nothing kept, the first token waits for all of them." | In "asked again" the first token waits for one. The recap would contradict the hook and again 4 |
| D6 | cost 1 | TRUE BUT CAREFUL | "at most 250 fit on an 80 gigabyte chip" | "at most 250 like ours fit on an 80 gigabyte chip" | My own line lost "such". With shorter texts more fit |
| D7 | keep 7 | TRUE BUT CAREFUL | "The key helps to find, the value is what it takes." after the two swaps | Keep the voice. Label for the first half: `key of fox: found, 97 %` is possible. Put the test in `data/` | The two swaps alone show only the second half. The first half is true: share of row 4 in the shown head with the key of rabbit 96.2, fox 97.2, `a` 24.5, Alice 19.8, `saw` 15.1, period 5.8, and with these last four the model does not write rabbit (4.2 percent or less) |
| D8 | again 0 | TRUE BUT CAREFUL | "made from the token itself and all tokens before it" | Keep | True from layer 2 on. In layer 1 a key and a value come from the token alone, which is why 128 of 1,024 did not change |
| D9 | look 3, again 1 | TRUE BUT CAREFUL | "Each token gets two short lists of numbers." then `5,120 stored numbers` | Keep the voice. Add `128 pairs for each token` in again 1 (44 px) | One reads 5 rows x 8 numbers = 40, and then 5,120. 5 x 128 x 8 |

## The other new lines

| Line | Verdict | Evidence |
| --- | --- | --- |
| "its answer began almost at once", only the first block | TRUE | As proposed |
| "With the first letter of the chapter changed" | TRUE | The text given has no heading and starts with "Alice" |
| look 1, look 2, look 3, look 4 | TRUE | "find it by" is the share by the key (D7). The token itself is also found by its own key |
| look 6 "compares the query with every key. Rabbit fits best. As shares of 100 percent, rabbit gets 96" | TRUE | 96.2 of this head, scores -4.0 to -5.2 and 0.35 |
| keep 3, and its label | TRUE | 2,743 in one call, then 1. Seven rounds 2.02 to 3.78 |
| "What is stored counts, and not the text. All ninety swaps agree." | TRUE | 90 of 90 (2,162 of 2,162 for my 47). Only for the stored token: `·The` still comes as text |
| "Never from later ones" | TRUE | Bit for bit, 40 last tokens. For models that write |
| "not one stored number before it changed" | TRUE | 0 of 5,120 |
| "made only one token again" | TRUE | 2,742 kept, 1 through the model |
| "ten tokens again, the mark and the nine after it" | TRUE | `!` and nine chat marks, counted |
| "none of the model's own numbers changed" | TRUE | 0 of 596,049,920 |
| "Peak Ji ... warned of a common mistake ... at the start of its instructions" | TRUE | "system prompt". "A program" is the film's word. The year is on the label |
| `“including a timestamp … at the beginning of the system prompt”` | TRUE | Words exact, the cut is marked, and the sense is kept ("especially one precise to the second" is what is cut) |
| "ten times as expensive, in his example" | TRUE | "a 10x difference" |
| `(80 GB - 1.2 GB model) / 315 MB = 250`, `our calculation: nothing else in memory`, `at 2 bytes a number` | TRUE | 250.2 with the numbers of the label |
| First pass, all rings together, layer by layer. Bars out of the frame | TRUE as pictures | `worked_through`, one call |

# Delta 2

This check is of `script.json` from 2026-11-30 12:18:50 (36 beats), `sources.md` from 12:18:50 and `storyboard.md` from 12:19:10. Only what changed since Delta 1. I ran the new `data/tiny.py` from a new folder (`facts-review-a/run-d2/`): `worked`, `drawer`, `count`, `change` and `swap` (with `other_keys`) are equal to `facts.json`. D1 to D6 and D8 and D9 are in and hold. `size.py` now asks the same question with no chapter ("a small amount of money", as in my run). It is not in the film.

## Lines that must change, worst first

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| E1 | keep 7 | TRUE BUT CAREFUL | "So the key finds, and the value is what the model takes." | "The key finds, and the value is what the model takes." Labels at the two plates: `key of fox: found, 97 %`, `key of ·a: 24 %, writes ·dog` | "So" makes the first half a conclusion of the two swaps, and they do not show it: the key of fox gave rabbit. The test that shows it is in `other_keys` (fox 97.2, `·a` 24.5, Alice 19.8, `·saw` 15.1, period 5.8 percent in the shown head, rabbit not written with the last four), but no label is in `labels.py` and nothing of it is said. With fox as a key alone a viewer sees only "found" |
| E2 | cost 2 | TRUE BUT CAREFUL | "the model itself did not change. OpenAI, for example, keeps it for at most 24 hours." | "the model itself did not change. OpenAI, for example, keeps a KV cache for at most 24 hours." | "It" is heard as the model. 24 hours and the label (`for developers`) are exact |
| E3 | keep 6 | TRUE BUT CAREFUL | "for all pairs of ten animals: ninety swaps" | "for all pairs of ten animals, both ways: ninety swaps" | Ten animals have 45 pairs. The run has 90 ordered ones (rabbit with fox, fox with rabbit) |
| E4 | keep 0 | TRUE BUT CAREFUL | "Thirty keys and values, to write four tokens." | "Thirty keys, thirty values, to write four tokens." | Heard as thirty in all. It is 30 keys and 30 values (and 128 of each in this model) |
| E5 | storyboard | Not said any more | look 6 "On `As shares`", "rabbit gets nearly everything"; cost 1 "Long chats and many users share one memory" | "On `Out of 100`", "here, rabbit gets nearly everything"; cost 1: only what the label says, 250 texts of this size | The voice of cost 1 does not say the sentence about long chats, and the picture has one size |

## The other new lines

| Line | Verdict | Evidence |
| --- | --- | --- |
| look 3, 4, 5, 6, 7, keep 2, 3, 4 | TRUE | As in Delta 1. "Out of 100, rabbit gets 96" is the share of the shown head |
| "replace its key and value with those of fox, from the same text with a fox" | TRUE | "Alice saw a fox.", its place 4, all 128 pairs, all layers |
| keep 6 "Each time, the model wrote the stored one" | TRUE | 90 of 90, with both and with only values |
| "never from later ones", "not one number stored for the tokens before it changed", "most numbers of every token" | TRUE | 40 last tokens bit for bit; 896 of 1,024 |
| again 4 "the key and value of one token only" | TRUE | 1 through the model, 2,742 kept |
| again 5, again 7 "All but the first three, 2,740 tokens", `2,740 of 2,743 again`, `first 3: chat marks before the text` | TRUE | `<|im_start|>`, user, newline, checked with the tokenizer, and 0 changed numbers in these three in my run |
| cost 0 "315 megabytes in all" | TRUE | 2,743 tokens, label has the factor |
| cost 1 "Each user with a different text needs a separate KV cache. At most 250 texts like this one fit" | TRUE | 250.5 |
| cost 2 "the model itself did not change" | TRUE | 0 of 596,049,920 |
| cost 3, 4 "The AI company Manus warned", "in their example" | TRUE | Ji's post on the page of the company, his name is on the screen |
| cost 5 "What stays the same comes first, as in your chat: new messages come last" | TRUE | OpenAI: "Append new messages rather than rewriting earlier turns. Summarization, compaction, or context truncation can change the prefix and reset cache reuse." So the line holds for a chat that only grows. An edited earlier message is the rule of step 3 |
| recap 0, all new labels (`128 pairs for each token`, `nothing kept: the whole text first`, `each later token: + 1`, `new messages: last`) | TRUE | As above |

# Delta 3

This check is of `script.json` from 2026-11-30 13:20:30 (35 beats), `labels.py` from 13:20:17, `storyboard.md` from 13:25:46, `sources.md` from 13:26:23 and the director's `data/rows.py`, `data/rows.json`, `lib/data.ts` (12:33). Only what changed since Delta 2. New test: `facts-review-a/run-d3/keys.py` (CPU, tiny model). E1 to E4 are in.

`rows.py` run again: `rows.json` is equal byte for byte. Its asserts (`lib/data.ts`) are right and not empty: the eleven common rows against `facts.json`, the entry of fox, rabbit after Anna, the changes, the swaps, the four counts of tokens, 157,294,592, the memory and 250, the seven runs. Two cares. `rows.json` `more` has ten rows, made in one pass, and the kept run makes nine (`·happy` is never put in): draw no key and no value for the tenth (`lib/keep.ts` draws nine, right). `lib/` is from before script 5, so its label texts and its cues (`86%`, scores, `other_keys` with 97 and 24) are of script 4.

## Lines that must change, worst first

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| F1 | keep 7, voice and label | FALSE | "With another token's key, it did not find rabbit: the key is for finding." `another token's key: rabbit not found` | "With the key of saw, it did not write rabbit: the key is for finding." `key of ·saw: not rabbit`. Draw ·saw, not ·a | It is heard as any other token, and right after the fox as the key of fox. But with the key of fox the model wrote rabbit (88 percent, found 97). With the keys of 17 other nouns in the same place (dog, tree, box, boy, girl, ball, car, house, flower, cake, man, bird, cloud, chair, book, hat, star) it also wrote rabbit, and with `·red` too (12.7). It fails with Alice, `·saw`, `·a`, the period (the four tested), and with `·big`, `·went`, `·time`, `·happy`, `·ran`. "Did not find" is a reading, "did not write" is the measurement (saw: 1.8 percent, it writes man) |
| F2 | hook 0, again 4, screen | TRUE BUT CAREFUL | `Qwen3-0.6B` | `Qwen3-0.6B, thinking off` in the hook and in again 4 | Thinking is on by default in this model. "Nine after" is true only with thinking off: four of the nine are the empty thinking block (`<think>`, two newlines, `</think>`, two newlines), so with thinking on it is five |
| F3 | hook 3, picture | FALSE as a picture | "The tiles of the text fall in, one by one, and each tile lights one ring, from the rim down" | All tiles fall in first. Then the light goes round the shaft and fills all rings together (as in keep 0 and keep 3) | It contradicts keep 0 and keep 3, and the runs: 2,743 tokens in one call, layer by layer |
| F4 | cost 0, voice and screen | TRUE BUT CAREFUL | "115 kilobytes for each token. A text of 12 kilobytes needs 315 megabytes." | "In this small model, 115 kilobytes for each token. A text of 12 kilobytes needs 315 megabytes." and the label `Qwen3-0.6B` | No model is named here any more, and the number belongs to this model. Without "2 bytes a number" the sentence stays true (the published form), because "our 2,743 tokens" is gone too. The run itself used 629 MB: keep that in `sources.md`. The 315 has the 12 chat marks (text alone 313) |
| F5 | look 5 | TRUE BUT CAREFUL | "Rabbit gets 96 percent." | "Here, rabbit gets 96 percent." Label `one search of many` from `Rabbit` to the end of look 7 | The search is one of 128 and was chosen after the run, because it looks most at rabbit. The disclosure left the screen. "This search" comes only 8 seconds later. Over all 128 rabbit gets 18 percent |
| F6 | look 4 | TRUE BUT CAREFUL | "The newest token gets a query: a list of numbers with which it searches." | "The newest token searches, with a query: a list of numbers." | "For each token a key ... the newest token gets a query" says that the others have none. Each had one when it was new (6, then 1, 1, 1) |
| F7 | keep 4 | TRUE BUT CAREFUL | "Which does the model use? A test." | "Which decides? A test." | The program gives the model only `·The`. The text is not there for it, so it has no choice. The swap tests which one decides |
| F8 | sources | Not said any more | "The products and the sum are on the screen only" | Delete it | There are no products on the screen |

## The other new lines

| Line | Verdict | Evidence |
| --- | --- | --- |
| "a key: a list of numbers, by which the token can be found", "a value: the information to take from this token, as numbers" | TRUE | Plain and right. One pair of 128 |
| "The better the fit, the larger the share" | TRUE | Softmax. Disks for the fits are fine: one is at 0.4, five are at -4 to -5 |
| look 7 "This search takes nearly all its information from rabbit. Many such searches together lead to the next token: rabbit" | TRUE | 96 percent; 128 searches, the same model. "Lead to" is right, there are other parts after the searches. The storyboard says "choose": use "lead to" |
| keep 0, 2, 3, 5, 6 | TRUE | 30 keys and 30 values. 90 of 90, both ways |
| "With only fox's value, it wrote fox: the value is what is taken" | TRUE | 90.5 percent, and 90 of 90 |
| again 0 to 3, `not one changed`, `most numbers changed` | TRUE | As in Delta 1 and 2 |
| again 4 "three tokens before our text, and nine after" | TRUE for thinking off | Counted with the tokenizer, see F2. "Our text" is the chapter and the question |
| again 5 "works on the last token only, to choose the next one" | TRUE | 2,742 kept, 1 through the model. The lesson: "recomputes the last token to obtain next-token logits" |
| again 6, 8, `2,740 of 2,743 tokens again` | TRUE | 10 = the mark and nine |
| cost 1, `at most 250 texts: 80 GB`, `our calculation` | TRUE | 250.5, with the 1.2 GB of the model taken off. 80 / 0.315 alone is 254, "at most 250" stays true |
| cost 2, `the model: not changed` | TRUE | 0 of 596,049,920 |
| cost 3 | TRUE | Ji's post on the page of Manus. The name of the author is off the screen, allowed. The two prices and `Claude Sonnet, 2025` are there |
| hook 2, 3 and recap | TRUE | As before |

# Delta 4

This check is of `script.json` from 2026-11-30 14:14:15 (33 beats), `labels.py` from 14:12:28, `storyboard.md` from 14:18:21, `sources.md` from 14:12:28 and the director's `data/rows.json` (13:30:01) and `data/rings.json` (14:08:54). Only the changed sentences and data. `rows.py` and `rings.py` run again (`facts-review-a/run-d4/`): `rows.json` is equal byte for byte, and `rings.json` has the same numbers (307,216 bytes, 0 different). F1 to F7 are in.

## Lines that must change

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| G1 | look 5, screen | TRUE BUT CAREFUL | `96% of the attention` (1:12.5), `one search of many` only from 1:26.5 | `96% of this search's attention`, or `one search of many` from `rabbit` in look 5 to the end of look 7 | "Here" is in the voice, but for 14 seconds nothing on the screen limits it. Over all 128 rabbit gets 18 percent |
| G2 | again 6, screen | TRUE BUT CAREFUL | `3 from the chat program` | `first 3: from the chat program` | The chat program puts 12 tokens (3 in front and 9 at the end). The label alone says 3 in all. The voice "all but three that the chat program puts in front" is right |
| G3 | sources, hook 0 | Not said any more | "nine after" in again 4 is true for thinking off only | Delete, or say that it is not in the film | again 4 no longer says it |

## The cut

The new mark at the end is gone from the chapter. The rule stays supported: the change of the last token in the tiny model (again 1), the same text (again 4), the first letter (again 6). Nothing in the voice claims the case of the end for the chapter, so nothing became too strong. The end case is still measured (10 of 2,743).

## The other new lines

| Line | Verdict | Evidence |
| --- | --- | --- |
| "The better the fit, the more attention. Here, rabbit gets 96 percent of it." | TRUE | 96.2 of this search. "Attention" is the usual name of this share |
| "the first token of the text, Alice" | TRUE | The tiny model has no chat marks |
| "The same text again: the model works on the last token only, to choose the first word of the answer." | TRUE | 2,742 kept, 1 processed. That last token is a chat mark |
| "2,740 of 2,743 tokens again, all but three that the chat program puts in front" | TRUE | Bit for bit, 3 unchanged, 2,740 changed in my run |
| `heads` in `rows.json`, picture of 128 lights, each in the row of the token it takes most from | TRUE | Rabbit is first in 24 of 128 (period 48, The 26, saw 16, a 8, Alice 6), mean on rabbit 18.1. The picture does not say that all look at rabbit. The assert checks 8 x 16 and our row |
| recap 0 "the first word of the answer waits for all of them", `nothing kept: the first word waits` | TRUE | As D5 |

# Delta 5

This check is of `script.json` from 2026-11-30 18:35:09 (script 6, 47 beats), `storyboard.md` from 18:35:30 with its NAMED BY lines, `labels.py` and `sources.md` from 18:31:49 and `under.md` from 18:30:28. I read all of it again, as a listener. No heavy run was needed: the programs and `facts.json` are those of Delta 4, where each number repeated. New: the answer cut with the tokenizer, and pages of NVIDIA and AMD (`facts-review-a/web5/`). `lib/` is of script 5.

The rewrite is plainer and mostly right. Four lines lost a limit that they had in script 5.

## Lines that must change, worst first

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| H1 | cost 1, 5:01, voice and screen | FALSE | "At most 250 such texts fit on a large chip." `at most 250 texts` | "At most 250 such texts fit on an 80 gigabyte chip." `80 GB chip: at most 250 texts` | 250 is for 80 GB, and that is not a large chip now. By the same calculation NVIDIA H200 (141 GB) holds 444, a DGX B200 GPU (180 GB) 568, AMD MI355X (288 GB) 911. "At most" is then wrong |
| H2 | look 7, 1:38, voice and screen | FALSE as said | "The light that comes back is the value of rabbit. The model takes 96 percent from rabbit." `96% from rabbit` | "The light that comes back is almost only the value of rabbit. This search takes 96 percent from rabbit." `this search: 96% from rabbit` | The fourth time that this limit falls out (F5, G1). 96 is one search, chosen after the run. Over all 128 the newest token takes 18 percent from rabbit, less than from the period. And what comes back is the mix: -0.12 -0.11 0.21 0.08, the value of rabbit is -0.12 -0.11 0.22 0.08. `under.md` says it, but the voice and the picture must not be wrong without it |
| H3 | keep 7, also keep 6, voice and screen | FALSE for one word of the answer | "Each later word needed one." `each later word: 1` and "One row falls in for each new word" | "Each later token needed one." `each later token: 1` and "One row falls in for each new token" | look 1 teaches that a word can be more than one token, and the answer of this film has one: `·waist` `coat` `-pocket` are three tokens, so this word needed three. 12 tokens, 9 words and a period. "Four words" in keep 3 is right (rabbit, was, very, happy are four tokens) |
| H4 | recap 2 | TRUE BUT CAREFUL | "So the first word is slow, the next are fast." `first word slow, next fast` | "So the first word of a new text is slow, the next are fast." `new text: first word slow` | It is false for "asked again" in hook 2, where the first word is fast. "So" also has no reason in front of it: the sentence before is about the beginning. Better, if there is room: recap 0 "First, the model needs all keys and values. It makes them one time, and keeps them." |
| H5 | again 6, voice and picture | TRUE BUT CAREFUL | "Everything below it must be made again." Picture: "darkness starts below the letter" | "From there down, everything must be made again." Picture: the dark starts at the ring of the letter, the fourth ring | The changed token is made again, too. 2,740 counts it (below it: 2,739). The rule in again 4 has it right |
| H6 | again 7, screen | TRUE BUT CAREFUL | `3 from the chat program` | `first 3: from the chat program` | G2, not taken over. The program puts 12 in all. The voice is right |
| H7 | look 8, storyboard | FALSE in the storyboard | "128 more lights", "together they choose the next word" | "the other 127 lights", "together they lead to" | 128 with ours. Other parts of the model follow the searches |
| H8 | under.md | FALSE | "250 is our calculation for an 80 gigabyte chip, with nothing else counted." | "250 is our calculation for an 80 gigabyte chip, with only the model and the texts counted." | The 1.2 GB of the model is taken off |

## The other lines

| Line | Verdict | Evidence |
| --- | --- | --- |
| hook 0 to 3 | TRUE | As before. Only the first block of the second answer is shown |
| hook 4, hook 5 | TRUE | OpenAI page |
| look 1, 2 | TRUE | `·waist`, `coat` |
| "Think of a key as a label", "Think of the query as a question", "what is behind the label" | TRUE as told comparisons | Each is said as a comparison, and is right for how the model finds a token. `key = a label` is an equation on the screen: allowed because the voice says "think of" |
| "From the newest token, the model makes a query" | TRUE | It does not say that the others have none |
| "The query goes to each key. Rabbit matches best" | TRUE | Scores 0.35 against -4.0 to -5.2 |
| "Many such searches lead to the next word: rabbit", `many such searches` | TRUE | 128 searches. Rabbit 86.5 |
| "for each new word, the model needs all keys and values" | TRUE | Here a word is one token |
| keep 1, 2, 3, 4, 5 | TRUE | 6, 7, 8, 9 and 30; 6, 1, 1, 1 and 9; same text. "The glass breaks: that work is lost" is the picture of a pass with nothing kept, and it is right |
| "keys and values for 2,743 tokens. That was the long wait." | TRUE | Cause supported: 1 new token is short, 2,740 is long |
| keep 9 to 13 "We change one thing ... we put in the key and value of fox", "ninety times, it always wrote the stored one. What is stored decides." | TRUE | 90 of 90 (my 47 animals: 2,162 of 2,162). One token is changed, all its 128 pairs. "From the same text with a fox" and "only the last token is given" are now in `under.md` and in the picture |
| keep 14, 15 | TRUE | 90.5 percent fox; saw: man, rabbit 1.8. "Only the key" as in "only fox's value": this one thing is replaced |
| again 1 to 4 | TRUE | 0 of 5,120; 896 of 1,024 |
| again 5 "only the last token is worked on, for the first word" | TRUE | 2,742 kept |
| cost 0 | TRUE | With `Qwen3-0.6B` |
| cost 2 "OpenAI, for example, keeps a KV cache for at most a day", `OpenAI, for developers: at most a day` | TRUE | 24 hours |
| recap 0, 1, 3 | TRUE | recap 1 "only while the beginning stays the same" is the rule |
| `under.md`, all other lines | TRUE | Checked one by one |

# Delta 6

This check is of `script.json` from 2026-11-30 18:56:41 (script 7, 46 beats), `labels.py` from 18:55:11, `storyboard.md` from 19:01:47, `sources.md` and `quiz-self.md` from 18:54:45 and `under.md` from 18:54:54. Only what changed since Delta 5. No run was needed, the numbers are those of `facts.json` (equal in my earlier runs). H1 to H8 are in.

## Lines that must change

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| I1 | cost 0, cost 1 | FALSE by a little | "The chapter has 12 kilobytes." "In this small model, its KV cache needs 315 megabytes." | "Our chat has 12 kilobytes of text." (cost 1 stays) | "Its" is the chapter. 315 MB is 2,743 tokens: the chapter, the question and 12 marks of the chat. The chapter alone (2,716 tokens) is 311.5 MB. `text: 12 kB` stays right (the chapter 11.7, with the question 11.8). Same in `sources.md`, line cost 0, 1 |
| I2 | `under.md` | TRUE BUT CAREFUL | "at ten times the cost (Claude Sonnet)" | "at ten times the cost (Claude Sonnet, 2025)" | The year fell out of the brackets. Today Claude Sonnet 5.5 reads a cache at 0.05 of the price (20 times) |

## The other new lines

| Line | Verdict | Evidence |
| --- | --- | --- |
| "two lists of numbers: its key and its value" | TRUE BUT CAREFUL | One pair of 128. It says "two lists", `under.md` says "one of 128 sets", and look 7 "one query of many": enough |
| "Think of the key as a label. The value is what is behind the label." | TRUE as told comparison | Once, not used again |
| "The query goes to each key, as light. The better the match, the brighter the key." | TRUE | Shares 1, 1, 1, 96, 0, 1 |
| "almost only the value of rabbit. This query takes 96 percent from rabbit", `this query: 96% from rabbit` | TRUE | 96.2; taken -0.12 -0.11 0.21 0.08 |
| "one query of many. Others take from other tokens. Together they lead to the next word" | TRUE | 24 of 128 look most at rabbit, 104 most at another one (period 48, The 26, saw 16, a 8, Alice 6). The 127 other lights are right |
| "All that work is lost each time. Thirty keys and thirty values, for four words." | TRUE | 6, 7, 8, 9; the four are one token each |
| "Each later token needed one", "for each new token" | TRUE | H3 |
| "Only the value of fox: the model writes fox. So the value is what the model takes." | TRUE | 90.5 percent, 90 of 90, only the values replaced and rabbit's own keys kept. The inference is of this test. Nothing about the key is said any more, and look 5 is enough |
| "The chat program puts three tokens in front of our text. All three stay." `first 3: from the chat program` | TRUE | `<|im_start|>`, user, newline. Bit for bit unchanged |
| "All the other 2,740 must be made again, from the changed letter down. You see this as darkness." | TRUE | 2,740 with the changed token. Darkness starts at the fourth ring |
| "At most 250 such texts fit on an 80 gigabyte chip", `80 GB chip: at most 250 texts` | TRUE | 250.5, with 1.2 GB for the model |
| "The KV cache is not learning: the model does not change" | TRUE | 0 of 596,049,920 |
| "So the first word of a new text is slow, the next are fast.", `new text: first word slow`, recap 0, recap 2 | TRUE | H4 |
| hook 3 "the first letter of the chapter, Alice with a small a" | TRUE | |
| `under.md`, other lines | TRUE | H8 is in |

# Pictures, draft of 2026-12-01

This check is of `dist/kv-cache-2-draft.mp4` (03:27, 349.7 s, 768 x 432, 15 frames a second) with `script.json` of script 7 (19:03:43, I1 and I2 are in) and the code in `lib/` and `place/`. I looked at one frame each 3 seconds (117 frames) and at one frame each second in eleven passages: `scratch/kv-cache-2/pictures-facts-1201/` (`x3/`, `sheets/`, `w/`). New run through `one.py`: `facts-review-a/run-pic/pic.py` (the tenth row, and Anna at more decimals). `rows.json` and `rings.json` are those of Delta 4, equal to my runs.

## Must change, worst first

| # | Time | Verdict | What the picture says | Change | Why |
| --- | --- | --- | --- | --- | --- |
| P1 | hook 1, 0:09.7 to 0:11.7 (and recap 1) | FALSE by the rule of the storyboard | A watch that ticks once a second runs next to the wait bar, and the wait is 2 to 3 of its ticks | Let the second hand race (a blur, with no number to read) and the ticks run together as long as the bar grows. Or the label `faster than real time` at the watch | The seven first waits were 18 to 35 s. "If a bar runs faster than real time, say so next to it." The film gives no seconds, but the watch gives three |
| P2 | keep 5, 2:44.5 to 2:49.5 | Numbers TRUE, picture contradicts the nine | A tenth row (`·happy`) falls in, right after `6 + 1 + 1 + 1 = 9` for the same four words | **A:** let `·very`, the ninth row, fall in once more, slowly (its place is empty before). **B:** keep the tenth row, and let the model write its real next word, `·and`, when the row locks. Then it is the pass for the fifth word. Not: ten rows and no fifth word | To write four words the model stores 9 rows. `·happy` is put in only for the fifth word: stored 10, and it wrote `·and`. The numbers shown (0.7 -0.1 1.0 2.2, -0.07 0.09 -0.12 -0.12) are exactly those of the kept run, the numbers of rows 7 to 9 too |
| P3 | again 3 and 8, 4:13 to 4:17, 4:50 to 4:54 | FALSE as a picture | "From the first change on, make again": the token below the line is `·rabbit` before and after, and the rows that are made again get the same numbers | Change the word when the line is there (`·rabbit` becomes `·fox`) and use the rows of `fox` in `rows.json` (0.9 -2.2 -1.9 1.5 and -0.18 -0.12 0.15 0.12 for the first one) | No change is shown, so nothing had to be made again. Where nothing changed, the model keeps |
| P4 | again 2, 4:07.5 to 4:10.7 | TRUE BUT CAREFUL | Red frames only on numbers that look new: `·a` has 3 of 8, `·rabbit` 4 of 8, and the words say "most numbers of every token" | Show this passage with one more decimal (keys 2, values 3): then 47 of 48 look new, 8 of 8 in each row but `·saw` (7). Or frame all 48 and write `all changed, some too little to see` | In this list all 48 numbers changed, bit for bit. At the decimals of the film 37 of 48 |
| P5 | hook 2 and 3, 0:18 to 0:32 | TRUE BUT CAREFUL | Bar 2 is 22 wide, bars 1 and 3 are 1,400 and then 2,100 ("at one scale" in `hook.ts`): 1.6 and 1.0 percent | 22 becomes 50 (2.4 percent of 2,100) | Second wait over first wait in the seven rounds: 1.2 to 5.4 percent, middle 2.3. In the close view the dot is shorter than in any round |
| P6 | hook, keep 6, again 4 | TRUE BUT CAREFUL | `Qwen3-0.6B`. `labels.py` and `sources.md` say `Qwen3-0.6B, thinking off`, and `NAME` in `hook.ts` cuts it at the comma | Show `thinking off` in the hook | With thinking on, which is the default of this model, it writes a thinking text first. `under.md` has it, the picture does not |
| P7 | look 3, 1:20 to 1:23 | TRUE BUT CAREFUL | The value plates stand under the heading `key`, the key plates are gone | Fade `key` out as long as the label is open, or write `value` over the plates | A paused frame says that -0.01 0.14 -0.13 0.04 is the key of Alice |

Wishes, not blockers: the first block `The` (keep 6) stands in the line of `each later token: 1`, but it is the one of the long wait. The five hairs (look 6) are drawn as 5 percent, they are 0.4 to 1.2. The query lights all six keys with the same flash on its way (Alice last, 1:33), and only then by their shares.

## Each number and each implied claim

| What | Verdict | Evidence |
| --- | --- | --- |
| Page: the first lines of the chapter. `Alice → alice`, `was beginning to get` | TRUE | Equal to the text |
| Keys and values of the six tokens, the query | TRUE | All 48 numbers and the query equal to `worked` (one and two decimals) |
| Keys lit by the shares 1, 1, 1, 96, 0, 1, only rabbit bright at `best match` | TRUE | Rabbit 1.0, the others 0.06. See the wish |
| The beam from the value of rabbit, `this query: 96% from rabbit`, dim hairs | TRUE | 96.2; width 0.96. See the wish |
| 128 lights | TRUE | 6 Alice, 16 saw, 8 a, 24 rabbit, 48 period, 26 The. Size by share. The ring is on ours (layer 6, head 1, 96.2, the largest at rabbit). "Others take from other tokens": 104 of 128 do |
| Plates of layers 5 and 7 at the sides | TRUE | Last numbers of layer 5 all plus (orange), first numbers of layer 7 all minus (blue) |
| `6 + 7 + 8 + 9 = 30`, 6 + 7 + 8 + 9 pairs, one brick one key and one value, glass breaks after each pass | TRUE | Counted in the frames. The first six of keep 1 also break before the first pass, they are not counted: right |
| `6 + 1 + 1 + 1 = 9`, the gray trace of the 30 | TRUE | Nine rows until 2:44.5, `·happy` has no row: right |
| Rows 7 to 9 | TRUE | `·rabbit` 1.9 -2.8 -1.5 1.1, `·was`, `·very`: kept run and one pass are the same at these decimals |
| `2,743 tokens`, the counter is the ring that the camera passes, the light goes round one time and fills all sides | TRUE BUT CAREFUL | One call, layer by layer: right. The counter (99, 466, 1,874, 2,717) is of the camera, not of the model |
| One new ring for each of four later tokens | TRUE | `worked_through` 1 each |
| 2,743 rings of 28 drawers with numbers | TRUE | Head 1, the first two numbers of key and value, cut at the 98th percentile, the same bytes as in my run. No label claims more |
| Fox test: the plates of rabbit break, those of fox come from `Alice saw a fox .` and the other four stay, the text stays, the beam comes only from what is stored | TRUE | Period from the rabbit text stays, as in the run. Fox 0.97 found, 92.7 percent |
| `10 animals: 90 times`, rabbit and dog, cat and lion, bird and frog, 90 checks | TRUE | All in the list, 90 of 90, ordered pairs |
| Only fox's value: rabbit's key 0.8 -2.1 -1.5 1.5, value -0.18 -0.12 0.15 0.12, it writes `·fox` | TRUE | 90.5 percent |
| again 0: 1, 2, 3, 4, 5, 6 beams from the tokens above and itself, the blind under rabbit | TRUE | Beams are links, not weights (equal width, no number) |
| Her: 1.6 -0.1 0.5 1.7 and -0.05 0.03 0.14 -0.24, five checks, `not one changed` | TRUE | Equal to `rows.json` `last`; 0 of 5,120 |
| Anna: all 48 numbers | TRUE | Equal to `rows.json` `first`. Frames: P4 |
| `same text: 1 token`, the block `The` | TRUE | 2,742 kept |
| `first 3: from the chat program`, three bright rings | TRUE | Front at ring 4 |
| `2,740 of 2,743 tokens`, the red front starts at the ring of the letter and runs down, then the light goes round | TRUE | Front is gone + 3, up to 2,740 |
| Wait bars 1 and 3 | TRUE | The same length, both run out of the frame, no end is read. Letter over first in the rounds: 0.8 to 2.1 |
| Wait bar 2 | See P5 | |
| `315 MB` against `text: 12 kB`, the needle next to the page | TRUE | No scale is claimed (26,800 times could not be drawn) |
| 250 shafts, the place of the model, one person outside | TRUE | 25 x 10, all the same. The block of the model is larger than 1.2 GB would be (3.8 shafts), nothing claims its size |
| KV cache pours out, `the model: not changed`, `not learning` | TRUE | 0 of 596,049,920 |
| recap: the rings at the top bright, the bar, `new text: first word slow` | TRUE | With P1 |
| Last picture: small a on the page, `Alice → alice` | TRUE | |

# Delta 7

This check is of `script.json` with sha256 `ab5c13df07ddd023...` (script 8, 46 beats), `storyboard.md` from 03:48:53, `labels.py`, `sources.md` and `under.md` from 03:45:26. Only the changed lines. New run through `one.py`: `facts-review-a/run-pic/fox.py`.

## Must change

| # | Beat | Verdict | Old | New | Why |
| --- | --- | --- | --- | --- | --- |
| J1 | cost 1, voice and screen | TRUE number, FALSE contrast | "This small model keeps about 57,000 numbers for each token, not the few you saw." `57,000 numbers for each token` | "This model, larger than the tiny one, keeps about 57,000 numbers for each token." `about 57,000 numbers for each token` | 57,344 is right. The few numbers on the wall belong to the other model, TinyStories-1M, which keeps 1,024 for each token. "This small model ... the few you saw" makes one model of two |
| J2 | again 4 | TRUE BUT CAREFUL | "only the last token is worked on. It asks for the first word." | "only the last token is worked on. From it comes the first word." | look 4 says that a query asks "which tokens matter now?". Here the same token would ask another thing. The next word comes from the result of the last token (lesson: "recomputes the last token to obtain next-token logits"). 2,742 kept, 1 worked on: right |
| J3 | again 3, picture | TRUE BUT CAREFUL | Rows of fox at one and two decimals: the period row looks the same as before, next to "make again" | Keys with 2 decimals, values with 3, as in P4: then 7 of 8 numbers of the period row look new | All its numbers of this list changed (8 of 8), and 896 of 1,024 in all. At the decimals of the film none |

## The rest

| Line | Verdict | Evidence |
| --- | --- | --- |
| look 4 "which tokens matter now?" | TRUE as told comparison | A plain form of the comparison with all keys |
| keep 7, 8 "Does the model really use what is stored? Or does the text decide?" | TRUE | The answer of the test. `sources.md` says what it cannot say |
| again 3 "Rabbit becomes fox: from the first change on, make again" | TRUE | Alice, saw, a: 0 changed, bit for bit (kept). fox 1,024, period 896, The 896 of 1,024 (made again). P3 is solved |
| again 6 "The chat program around the model" | TRUE | The template adds `<|im_start|>`, user, newline |
| cost 3 "It is emptied later, and the model stays as it was." | TRUE, and it needs no narrower wording | Four primary sources beside OpenAI (24 hours): Anthropic ("Cached entries have a minimum lifetime of 5 minutes (standard) or 1 hour (extended), after which they are promptly, though not immediately, deleted"), Google Cloud ("A cached prefix expires no later than 24 hours after it's created"), DeepSeek ("automatically cleared, usually within a few hours to a few days"), Amazon Bedrock ("If no cache hits occur within the TTL window, your cache expires"). Pages in `facts-review-a/web2/`, read 2026-11-30. Add one to `sources.md`. In our run it ends with the program. The model: 0 of 596,049,920 |
| `under.md` | TRUE | 17.95 to 34.9 s in the seven rounds; again over first in the same round 1.2 to 5.4 percent |

# Pictures, draft with the rings, 2026-12-01 06:35

This check is of `dist/kv-cache-2-draft.mp4` (06:35:36, 359.2 s, 768 x 432). The words were those of `timing.json` from 03:54:58 (`script.json` was sha256 `d2d4329759f99ec7` when I began and was saved again at 06:51:44). A frame each 2 seconds (179) and six passages at one frame each second: `scratch/kv-cache-2/pictures-facts-2/` (`sheets/`, `w/`), with `lib/` and `place/`. Not judged: cameras, captions over each other, the night 4:56 to 5:24 (known). Run through `one.py`: `facts-review-a/run-pic/animals.py`.

**No FALSE number and no FALSE picture in what is final.**

## To change

| # | Time | Verdict | What | Smallest fix | Why |
| --- | --- | --- | --- | --- | --- |
| Q1 | 0:22 to 0:32, 4:43 to 4:51 | UNSUPPORTED (as a measured time) | Wait bar 3 ends at exactly the same place as bar 1, and now both have a mark at the end | Add to `under.md`: "The two long bars are drawn with one length, because the work is the same (2,743 and 2,740 tokens). Measured: 18 to 35 and 20 to 40 seconds." Nothing in the film | First waits 18.0 to 34.9 s, letter waits 20.1 to 39.7 s, letter over first in the same round 0.80 to 2.11 |
| Q2 | 3:28 to 3:35, keep 12 | TRUE BUT CAREFUL | The three rings of dog, lion and frog have a plain amber half and a plain teal half. In all other rings the colors are the numbers | Optional: the true numbers, so no one has to ask. Keys: dog 0.8 -1.9 -1.5 1.5, lion 0.8 -1.9 -1.7 1.5, frog 0.7 -1.9 -1.7 1.5. Values: dog -0.03 0.10 0.00 0.16, lion -0.14 0.09 0.08 0.08, frog 0.07 -0.22 0.14 0.12 (layer 6, head 1, `Alice saw a dog. The` and so on) | A plain half claims no number. The film never says that a color is a number |
| Q3 | 1:20, look 2 | TRUE BUT CAREFUL | `four of many` | Keep. A sharper label is `one set of 128` (it says the same as `under.md`) | The key of this set has exactly four numbers, and the token has 128 such sets. The label says "of many", so it is not false |
| Q4 | hook 0 to 1, again 4 | TRUE BUT CAREFUL | `Qwen3-0.6B` (P6: `labels.py` has `, thinking off`, `NAME` cuts it) | Keep, and take it out of `labels.py` and `sources.md` line hook 0, or show it | `under.md` says "with its thinking switched off" |

## My seven points

| Point | State |
| --- | --- |
| P1 watch hand | FIXED. 24 whole turns in 2.1 s as a red blur, nothing to read, in hook 1 and recap 1. No ticks next to the bar |
| P2 tenth row | FIXED. Rings 7 to 9 rise and fall in again, one at a time. No tenth ring, `·happy` has a word and no ring |
| P3 rule | FIXED. `·rabbit` becomes `·fox`, the rings of fox, period and The break and are made again with the rows of `rows.json` `fox` |
| P4 Anna | FIXED. No frames on numbers. All six rings flash red and turn, all 48 numbers are those of `first`. Ring 5 (period) changes by little, but it flashes |
| P5 bar 2 | FIXED. 44 of 940 and 62 of 1,316 (4.7 percent), measured 1.2 to 5.4 percent |
| P6 thinking off | Q4. Only in `under.md` |
| P7 values under `key` | FIXED. Headings are gone, labels name the halves |

## What is new, and checked

| What | Verdict | Evidence |
| --- | --- | --- |
| Rings: key half amber (plus) and red (minus), value half teal (plus) and blue (minus) | TRUE | Small shaft: the four key and four value numbers of layer 6, head 1, divided by 2.6 and 0.22 (clipped above). Plates in look 2 have the numbers, the rings the same values |
| Large shaft: the wall is key half and value half, 28 layers in each | TRUE | `cells` are the bytes of `rings.json`: the first two numbers of head 1 for key and value of each layer, clipped at the 98th percentile (6.413 and 10.358). Equal to my run in Delta 4 |
| `key` 0.8 -2.1 -1.5 1.5, `value` -0.12 -0.11 0.22 0.08 | TRUE | `worked` |
| The query ring at The, a copy goes up to each key, flash as the share, rabbit's half lights | TRUE | 1, 1, 1, 96, 0, 1 percent: the flash is `w * 0.9`, so P-wish of the last time is done |
| The light that comes back is the value of rabbit, `this query: 96% from rabbit` | TRUE | Drawn as the value of rabbit; the mix differs by 0.01 |
| 128 lights, each to the ring of the token it takes most from, then into `·rabbit` | TRUE | 6, 16, 8, 24, 48, 26; spread evenly on each ring |
| Stacks `6 + 7 + 8 + 9 = 30` and `6 + 1 + 1 + 1 = 9`, one amber and one teal piece for each | TRUE | Counted. The gray trace is the 30 |
| One ring made for each later token: The Rabbit took out a | TRUE | Dots 26 of 1,000 (2.6 percent); measured later over first 0.9 to 8.4 percent, middle 2.6. `The` has no dot |
| `2,743 tokens`, the counter | TRUE BUT CAREFUL | The camera's ring, as before |
| text / stored / wrote: rabbit, cat, bird; dog, lion, frog | TRUE | 90 of 90 |
| Fox ring in, text stays, query ring takes the value of fox | TRUE | The other four rings stay, The is not stored |
| Only fox's value: key half of rabbit stays, value half is fox's | TRUE | `half` -1 and 1; `·fox` |
| again 0 beams, Her (last ring only, five checks, `not one changed`) | TRUE | `rows.json` `last`, 0 of 5,120 |
| Red cut between a and rabbit | TRUE | Cut before ring 4, three checks, rings 4 to 6 made again |
| `first 3: from the chat program` | TRUE | Three bright rings at the top |
| `2,740 of 2,743 tokens`, dark from ring 4, light returns | TRUE | As in the last picture review |
| 250 wells | TRUE | Counted 25 in the front row, ten rows. The night code is being changed |
| `about 57,000 numbers for each token`, 315 MB, 12 kB | Not judged | Night |
| `the model: not changed`, cache emptied | TRUE | 0 of 596,049,920 |
| Last picture small a, `Alice → alice` | TRUE | |

**Words changed while I looked.** `script.json` is now sha256 `693ecebebd51fc2c` (saved 06:51:44, `timing.json` 06:55:10), and the draft has the earlier words. New in it, read once: look 1 "Each token gets a ring: six", look 3 "The value is what the model takes", keep 13, again 0, again 6 "The first three tokens come from the chat program", cost 1 "for one token": TRUE (again 0 also takes the question, and the picture of the cut is the same). **again 4 "Its result is not kept." is TRUE BUT CAREFUL:** the last token's own key and value are stored like all others, what is not kept is the list of the next-word chances. Say "Its next-word chances were not kept." or leave the sentence out ("only the last token is worked on. From it comes the first word.").

# Delta 8

This check is of `script.json` with sha256 `0fbbf350c05d24da...` (07:02:22), `labels.py`, `under.md` (06:57:22) and `sources.md` (06:57:29). Only the changed sentences and labels. No run needed. **CLEAN.**

| Line | Verdict | Evidence |
| --- | --- | --- |
| look 1 "Each token gets a ring: six, with the period" | TRUE | Six tokens, six rings in the picture |
| look 3 "The value is what the model takes", `value = what the model takes` | TRUE | Same words as keep 13. It no longer needs "behind the label" |
| `key | value` | TRUE | Amber half and teal half |
| keep 13 "With only the value of fox, the model writes fox" | TRUE | 90.5 percent, 90 of 90 |
| again 0 "When can it not use the KV cache?" | TRUE | Question only |
| again 4 "only the last token is worked on, for its query. From it comes the first word" | TRUE, not misleading | The cache keeps keys and values, no query. To look back at all stored keys, the last token must make its query again, and from that pass comes the next word. The pass also makes its key and value again (the run drops the last of the 2,743 stored rows, 2,742 reused). `sources.md` line again 4 could say "the run drops it" for "stored from the first pass" |
| again 6 "The first three tokens come from the chat program. All three stay" | TRUE | `<|im_start|>`, user, newline; the label is `first 3: ...` |
| cost 1 "about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes", `one token: about 57,000 numbers` | TRUE | 57,344; 314,589,184 bytes for 2,743 tokens of the chat |
| `under.md`, wait bars | TRUE | 2,743 and 2,740 tokens; 17.95 to 34.9 and 20.1 to 39.7 s |
| `four of many` goes out | TRUE | Still in `lib/look.ts` line 45 if the director has not removed it |

# Pictures, draft of 07:53, script 10: new passages only

This check is of `dist/kv-cache-2-draft.mp4` (07:53:52, 358.0 s; copy in `pictures-facts-3/draft-0755.mp4`). Sheets: `scratch/kv-cache-2/pictures-facts-3/w/`, with the code in `lib/` and `place/`. **Clean: nothing FALSE, UNSUPPORTED or MISLEADING.**

| Passage | Verdict | Evidence |
| --- | --- | --- |
| 1:01, 1:26 at the glass | TRUE | Rings are empty until the two lists are made. The query comes from the block `·The` |
| 1:16, 1:18 plates and halves | TRUE | Key 0.8 -2.1 -1.5 1.5 (amber, red, red, amber), value blue, blue, teal, teal; `key | value` left and right. `four of many` is gone from `lib/` |
| 1:34 look up, one query ring | TRUE | One ring at a time (12 frames from 1:33 to 1:38). The query ring rests at The, and a copy goes up |
| 2:04, 4:05 look up; 3:02, 4:13 look down | TRUE | The halves are those of the same rings. From below left and right are the other way round, no label on them says which side is which |
| 2:14 to 2:20 legend | TRUE | Coin (amber) `key`, square (teal) `value`, the same colors as the rings. Stacks 6, 7, 8, 9 |
| 3:11 to 3:19 the swap | TRUE | The fourth ring (rabbit) breaks, the fox ring goes in. The text column is out of frame, and `text: Alice saw a rabbit. The` says it |
| 3:35 only fox's value | TRUE | Key half of rabbit stays, the value half is a new one; blue, blue, teal, teal |
| 3:56 "not one changed" at the glass, 5 checks | TRUE | Only the ring of `·Her` turned. Voice: "before it" |
| 4:05 Anna, red flash on all six | TRUE | As in the last review |
| 4:13 the rule from above | TRUE | Rings 4 to 6 break and come back with the rows of fox |
| Night: strip of one token | TRUE as a picture | Amber half and teal half. 16 cells across. In the code it ends after 240 units, which is 3,000 rows, 48,000 cells, not 57,344 (3,584 rows). No one can see an end, so the label `about 57,000 numbers` is right. Optional: `strip` 287 |
| Night: tower, 315 MB, 12 kB, three different pages | TRUE | No scale claimed |
| Night: 250 wells and the counter | TRUE | 10 x 25 in the code, 10 in the front row, all equal; counter 102 on the way and 250 at the end; `our calculation` |
| 5:24 emptied, model | TRUE | As before |

# Delta 9

This check is of `script.json` with sha256 `677507eac1e692ca...` (08:42:17), `labels.py` and `sources.md` (08:40:18) and `storyboard.md` (08:43:29). Only the changed sentences. `recap 1` is also checked in the form that is being written. No run needed. **CLEAN.**

| Line | Verdict | Evidence |
| --- | --- | --- |
| keep 5 "One ring falls in for each new token", `one new ring: 1 key, 1 value` | TRUE | Hook: 1 for each later token |
| again 4 "all keys and values are there. Only the last token asks again, with its query. The first word comes fast." | TRUE | After the first answer the cache holds all 2,743 rows. The run reuses 2,742 and makes the last one (key, value and query) again, so "asks again, with its query" is the part that counts. First token 0.26 to 1.28 s in the seven rounds, against 18 to 35 s. Say only the first word: the later words of the second answer were not faster (0.15 to 4.3 s). In `sources.md` line again 4, "are stored from the first pass; the run processes it all the same" should be "the run drops the last row and makes it again" |
| again 6 "Three tokens stay: the chat program puts them before our text.", again 8 "What we take" | TRUE | `<|im_start|>`, user, newline; the rule is again 3 |
| recap 0 "A new text: all keys and values are made. The long wait." | TRUE | 2,743 rows made, 18 to 35 s |
| recap 1, script: "The same text: they are kept in the KV cache. The short wait." | TRUE | 0.26 to 1.28 s. "They" is the keys and values of recap 0 |
| recap 1, being written: "The next word, or the same text: the KV cache has kept them. The short wait." | TRUE | Later tokens 0.2 to 1.8 s, same text 0.3 to 1.3 s. If this version is used, `recap.same` could be `next word, same text: short wait` |
| recap 2 "Change the beginning, and the model starts again. The long wait." | TRUE | 2,740 of 2,743, 20 to 40 s |
| `new text: long wait`, `same text: kept, short wait`, `changed beginning: long wait again` | TRUE | The three waits of the hook |

# Pictures, draft of 10:39, script 11: what is new

This check is of `dist/kv-cache-2-draft.mp4` (10:39:04, 357.9 s; `script.json` sha256 `f2f6657b5568...`; copy `pictures-facts-4/draft-1039.mp4`). Sheets: `scratch/kv-cache-2/pictures-facts-4/w/`. `data/digits.py` run again through `one.py`: `digits.json` equal byte for byte.

## To change

| # | Time | Verdict | What | Smallest fix |
| --- | --- | --- | --- | --- |
| R1 | 3:28.1 to 3:30.5 (keep 12) | FALSE in a paused frame | The name on the ring (stored) and the word written differ in many frames: `·dog` stored, `·cat` wrote (3:28.1); `·turtle`, `·mouse` (3:28.5); `·lion`, `·turtle`; `·mouse`, `·rabbit`; `·fox`, `·dog`; and so on. It shows the opposite of "it always wrote the stored one". The runs are right: all pairs `[a, b]`, stored b, wrote b | Use one time for both: `const tt = Math.floor(t * 60 + 1e-6) / 60` in `NINETY.run`, or hide the name on the ring while it is changing. Cause not found, the code uses the same `k` in both, and the picture does not. Check frames of the last run at the film's own frame rate |

## Checked

| What | Verdict | Evidence |
| --- | --- | --- |
| 48 digits: layer 6, head 1, keys two decimals, values three, `Alice saw a rabbit. The`, `Her`, `Anna` | TRUE | `digits.py` is the head of the worked example. `lib/data.ts` checks them against `worked` |
| Her: five rings stay, the sixth turns red | TRUE | 0 of 40 exactly, 8 of 8 in the sixth. "Not one changed" is right and the label stands at the five |
| Anna: 47 of 48 flip to red, `·saw` second key `-0.45` stays white | TRUE BUT CAREFUL | "Most numbers changed" is right. Nothing should say that one stayed: exactly all 48 changed (that number was -0.4472, then -0.4533, both -0.45) |
| 4:18 query of the last ring up and back, `same text: 1 token`, `The`, short bar 4.6 percent under the long one | TRUE | 1 token through the model; measured 1.2 to 5.4 percent |
| Recap: bars 1 and 3 the same, bar 2 4.6 percent, dark from the rim inwards with the first rings left lit | TRUE | `under.md` says why 1 and 3 are equal. Bar 2 stands for the next word (0.9 to 8.4 percent) and the same text (1.2 to 5.4): right |
| Ring break (rule, 4:13), fox rings back | TRUE | Rows of `rows.json` `fox` |
| `315 MB` beside `text: 12 kB`; strip 287 | TRUE | 287 is all 57,344 cells, in the code |
