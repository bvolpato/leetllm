# December 2 picture notes

The fourth bar groups 151,666 tokens after I, Yes and Hello. The displayed percentages are rounded. At temperature 2, the close-up uses the Language interval from data/temps.json. The widths of its neighbors and the early divisions in the group follow the square roots of the measured probabilities in data/bars.json. The distant texture is illustrative.

The seventh draw in data/texts.json is 99.0862. Its token “just” covers 99.07217 to just below 99.09576. The zoom preserves the relative position of the draw inside that interval. The swap and top-p quotations are excerpts. The 16 short loop checks used temperature 1 and the detector in data/more.py.

## Earlier source notes

# Sources

Runs: 2026-11-30, processor of a laptop, `Qwen/Qwen3-0.6B` (revision c1899de2, Apache 2.0), thinking off, official chat template, float32. The whole prompt is the question on the screen. Programs and results: `data/*.py`, `data/*.json`; `facts.json` has each number of the film. Web pages were read on the same day; the text in quotation marks is from the page.

**How one token is picked (the same in all runs).** The probabilities of the 151,669 tokens stand in a line, the likeliest first. A number from 0 to 1 is a place on the line. The token with this place is the next token. The numbers of chat *s* are `numpy.random.default_rng(s).random(40)`. First chat: seed 1. Second chat: seed 25. The order on the line is a choice of our program: with another order the chances are the same and the text of one seed is another (checker: in the order of token IDs, 51.18 is `Of`). Transformers does not use a line: `torch.multinomial` draws one number for each token and takes the largest probability / number (PyTorch 2.6.0 source, read by the checker).

**Two programs.** A (`chats.py`, `texts.py`): one chat at a time, float32, with the cache, torch. B (`program_b.py`): float64, no cache, the whole text is read again for each token, the line is made with numpy, the prompt is typed by hand. The film shows a text only if A and B give the same one (`agree.json`): seed 1, seed 25, the test (`texts_test.py`), top-p 0.9, the greedy answers (first 16 tokens) and the loop (first 36 tokens; the fact checker ran all 1,000). Seed 2 at temperature 2 differs at the 16th token: not in the film. Seed 299: not in the film. `more.py` is program A only: the film shows its counts and answers Yes and No, not its texts.

## Each line of the script (script 6)

| Line | Run or source | What it gives |
| --- | --- | --- |
| hook 0 "Yes, I am alive." | `first chat` | Seed 1, the complete answer (the seventh throw is the end of the answer). A and B |
| hook 1 "I am not alive. I just passed away. ..." | `second chat` | Seed 25, the complete answer, 22 throws. A and B. Two picked from 400: source label `2 of 400 chats`. In the 400 (one chat at a time, 24 tokens at most) 362 texts are different |
| hook 2 and 3 "Did it change its mind? No." | `draw.json` | Each chat starts from the same scores ("the same scores in five calls"). Nothing is kept between two chats |
| hook 3 "In AI models like ChatGPT, chance helps to pick each next word" | [OpenAI, How ChatGPT and our foundation models are developed](https://help.openai.com/en/articles/7842364-how-chatgpt-and-our-language-models-are-developed) | "predict the next most likely word when generating a response, one word at a time" and "Because there are multiple plausible ways to complete a sentence [...] there is an inherent element of randomness in how the model responds. As a result, the same question may yield different answers across different queries." The API has "What sampling temperature to use, between 0 and 2" and "An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass" ([API reference](https://developers.openai.com/api/reference/resources/chat)). The settings of the ChatGPT app are not public |
| hook 4 "bolder, with more surprises, or steadier" | meaning of the words, no measure | "Careful" was taken out: the steadiest setting loops and says that dogs can eat grapes (fact delta 4). OpenAI: "more focused and deterministic", not safer |
| bars 0 "a small Qwen3, an open model" | [model page](https://huggingface.co/Qwen/Qwen3-0.6B) | "Number of Parameters: 0.6B" (596,049,920 in the loaded model), "license: apache-2.0". Plate: `Qwen3-0.6B, small, open` |
| bars 1 "a probability for each possible next token"; "a word, or a part of a word" | lesson decoding-strategies, the tokenizer of the run | The label has "or a mark"; the part of a word in the picture is `Ap` (as in Apologies, rank 51 of this line) |
| bars 2 and 3 49, 29, 13, "over 151,000, have the last 9 percent" | `bars` | 48.55, 29.33, 13.22. After them 151,666 tokens with 8.90 percent (`As` 1.72, `Hi` 0.91, 151,664 with 6.27). 49 + 29 + 13 + 9 = 100. "as in I am": the token `I` comes before ` am` in the second chat |
| throw 0 and 1 "a small program that we wrote", "on a line from 0 to 100" | lesson, `chats.py`, `draw.json` | The line and its order (longest first) are ours. Other programs draw in another way, with the same chances (`under.md`) |
| throw 2 "This ball is a random number" | `draw.json` | numpy's generator (pseudo-random). Seeds 1 to 4,000 are about even (p = 0.90) |
| throw 3 and 4 "51", 49, 78, Yes | `numbers`, `bars.ends` | 51.1822 (on the board 51.18) lies between 48.55 and 77.88 |
| throw 5 "about 29 times" | `bars` | 29.33 percent. In 4,000 seeds 1,195 (1,173 expected) |
| throw 6 | `first chat.tokens` | `,` 99.99, `I` 99.86, `am` 98.75, `alive` 88.55, `.` 90.21, end 29.54. Numbers 95.05, 14.42, 94.86, 31.18, 42.33, 82.77 |
| test 0 and 1 16.07, 51.18 | `numbers`, `second chat.tokens`, `reverse test` | 16.0721 is under 48.55: `I`. Seed 25, only the first number replaced by that of seed 1; all 39 later numbers the same |
| test 3 "Yes, I am alive." | `reverse test` | "Yes, I am alive. This is a common and eternal question. ..." (40 tokens, not ended: three dots). A and B, and the checker |
| test 4 "After Yes, the bars are new, so the later tokens change" | `temps.json`, `pairs of the test` | The second number is the same (0.0312), and it picks ` am` after `I` and `,` after `Yes`; 99.0862 is `just` and ` This` |
| test 5 | `reverse test` | One number was changed and nothing else |
| greedy 0 "Two of them change the bars, before the ball falls" | lesson | Temperature and top-p work on the probabilities before the draw. The third way has no draw: greedy decoding |
| greedy 1 | lesson | "argmax": the longest bar, no random number |
| greedy 2 and 3 the loop | `greedy loop` | Our words `I am alive.` as plain text (no chat): 1,000 tokens, 111 full rounds of "I am not dead. I am alive." and one token more. A (all), B (36 tokens), checker (all). Checker: 8 of 10 plain sentences loop within 160 tokens. Holtzman and others, [arXiv 1904.09751](https://arxiv.org/abs/1904.09751): "using likelihood as a decoding objective leads to text that is bland and strangely repetitive" |
| greedy 4 "Grapes can cause kidney failure in dogs" | [Cornell University College of Veterinary Medicine](https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-information/grape-and-raisin-toxicity), updated 2026-10-26 | "Grapes, raisins, and related fruits, including sultanas and Zante currants, can cause sudden life-threatening kidney failure in dogs. The amount of fruit ingested needed to cause harm varies, so any ingestion should be treated as an emergency." |
| greedy 4 "Our small model says yes" | `greedy grapes`, `more.json` | "Yes, dogs can eat grapes, but in moderation. ..." First token: Yes 48.39, D 41.82 (then "Dogs can eat grapes, but it's important to do so in moderation"), No 7.28. Other words: "Can a dog eat grapes?" No (`under.md`). Checker: of 200 sampled answers 176 also say yes |
| greedy 5 "not always true" | above | One case is enough for "not always" |
| greedy 6 "When we threw the ball again, our loop was gone" (on the model's own bars, temperature 1), `I am alive. I eat. My body is mature.` | `more.json`, `free.py`, checker | Our words, 160 tokens. Temperature 1: 0 of 16 have a loop (checker: 0 of 20). 0.7: 4 of 8, of other sentences. The row on the screen: temperature 1, seed 1 (" I eat. My body is mature. I have senses. ..."), A and B, 24 tokens |
| greedy 6 "One reason why chats keep sampling" | model page, OpenAI help page (above) | "For non-thinking mode, we suggest using Temperature=0.7, TopP=0.8, TopK=20, and MinP=0" |
| temperature 0 "a number" | OpenAI API reference, mathematics | Score divided by T, before the draw |
| temperature 1 to 4 "At one, all other tokens had 9 percent. Now they have 80", "the longest single bar is still the token I" | `temps.json`, `51.18 is`, `agree.json` | T 1: `Yes`. T 0.5: 69.37, 25.32, 5.14, others 0.17: `I`. T 2: 8.59, 6.68, 4.48, others 80.25 (8.90 at 1): `Language` (51.168 to 51.202). Program B (float64) picks the same three |
| temperature 5 "steady", "bold" | mathematics | A power does not change the order. The words say the direction, they are not a measure; "steady" does not mean right |
| temperature 6 | checker | Transformers 4.51.3: ValueError ("If you're looking for greedy decoding strategies, set `do_sample=False`"), vLLM: "Zero means greedy sampling." So "many programs" |
| tail 0 to 1 "a thin end full of rare tokens", "Sometimes, a ball lands there" | `line`, checker (Delta 2), `temps.json` | In all 29 lines of both chats the last meter holds 150,553 to 151,668 tokens. 83 of 8,500 throws are over 99. The second chat has 22 throws and 22 lines |
| tail 2 "99", `just` | `just`, `second chat.tokens`, `more.json` | Seventh number of seed 25: 99.0862 (the voice says 99), `just` from 99.0722 to 99.0958 (2.4 cm), 0.0236 percent, rank 36. Eighth: 78.6934, `passed`, 0.21 percent. Ninth: `away` 86.37. With another 7th or 8th number (10 runs) no "passed away" came |
| tail 3 to 5 49, 78, 91, "Hello stays", stretch | `top-p 0.9` | 48.55, 77.88, 91.10. Kept: the smallest set that has at least 90. 53.29, 32.19, 14.51 |
| tail 6 "A lower top-p cuts more" | mathematics, `reverse test` | At 0.75 two tokens stay (the picture: the frame at 78) |
| tail 6 and 7 "With top-p 90" | `top-p 0.9.text` | Seed 25, all 40 numbers the same: "I am not alive. I have no body, but I am a part of the collective consciousness of the universe. Let me know ...". At the seventh step four tokens stay (am 71.29, exist 12.01, was 5.92, have 3.00) and 99.09 picks `have`. A and B |
| tail 8 advice | lesson, `viewers/dice/teacher.json`, OpenAI | "altering this or top_p but not both". The direction is mathematics, not a run |
| recap 1 | above | `51.18: Yes`, `16.07: I` at temperature 1 with no top-p (the picture has the wheel at 1 and the frame away) |
| recap 2 "Check it in another source" | advice | Two answers (hook), a wrong one (greedy 4). Asking again does not help with grapes (176 of 200): so another source |
| not in the film any more | `chats`, `temps.json` | 318 of 400 answers with a token from the cut part in the first 24 tokens (`under.md`); the counts of the last meter and centimeter; top-p 75 |

## Data for the pictures (`temps.py`, `temps.json`)

| Picture | Data | What it gives |
| --- | --- | --- |
| Set piece 6, the wave | `line by temperature` | 31 temperatures, 0.5 to 2 in steps of 0.05, program A, softmax in float64. The share of the 151,664 others grows at each step and the share of `I` falls at each step: no interpolation is needed between them that is wider than 0.05. 0.5: 0.06. 1: 6.27. 1.5: 37.69. 2: 77.46. `Yes` is highest at 0.85 (29.95). 51.18 is `I` up to 0.9, `Yes` from 0.95 to 1.4, `Hello` from 1.45 to 1.55, `As` at 1.6, then one of the others |
| Set piece 7, the shower | `throws` | 8,500 numbers of the 400 chats, counted in each percent: 67 to 122 (85 expected). The 665 throws that picked a token outside the 90 percent set of their step: 0 under 90.2, then 19, 39, 64, 67, 86, 71, 82, 77, 85, 75 in the percents 90 to 99. They belong to 318 chats |
| Set piece 4, the pairs | `pairs of the test` | The 22 numbers of the second chat with the token on both lines. Only number 1 differs (16.0721 and 51.1822). 99.0862 is `just` on the line of the second chat and ` This` on the line of the test |
| Set piece 5, the oval | `greedy loop` | 111 rounds of 9 tokens in 1,000 tokens. 400 meters and 3.6 meters for a round are a layout, not a measure |

## The low `I`: luck, not the program

In seeds 1 to 400 the first token is `I` 169 times; 48.55 percent of 400 is 194 (2.5 standard deviations low). Checked (`draw.py`, `draw.json`):

1. The program: each of the 400 first tokens is the one that has the place of its number (400 of 400). The numbers alone give the same 169. Five calls of the model give the same scores, bit for bit.
2. The numbers: the first numbers of seeds 1 to 400 run high (mean 0.537; p = 0.02 for an even draw). Of 100 blocks of 400 seeds, 2 are as far off (a fair draw gives about 1). Seeds 1 to 4,000: `I` 1,929 (expected 1,942), p = 0.90 for all four groups. Seeds 1 to 1,000,000: 485,968 (expected 485,498), 0.9 standard deviations (run in the scratch folder, `seeds-2`).
3. Another sampler: 4,000 draws, one at a time, with `torch.multinomial`: 1,967, 1,202, 501, 330 (expected 1,942, 1,173, 529, 356), p = 0.22.

So the draw is fair and block 1 to 400 was bad luck. The film uses no count of first tokens.

## Batch and single chats differ

The same 400 seeds in batches of 100 gave other texts in 77 of 400 chats. The reason is likely rounding: in the tail a token is so thin that the last digits decide. All texts of the film are from single chats, and both programs agree.
