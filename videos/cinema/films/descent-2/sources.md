# Sources

This document describes an earlier cut. See [the December 2 revision](revision-1202.md) for the current take times, signed updates and forecast.
Runs: 2026-11-30, on the processor of a laptop. `data/canyon.py` (numpy 2.2.6, float64, no chance, under a second), `data/gpt2.py` (torch 2.6.0, transformers 4.51.3, float32, 3 threads, about two minutes), `data/facts.py`. Each number of the film is in `data/facts.json`, and `facts.py` and `check.py` assert it. Web pages and papers: read on the same day, the words in quotation marks are from them.

**The two weights.** Data: `faithful` of R, 272 eruptions of Old Faithful, "Eruption time in mins" and "Waiting time to next eruption (in mins)" ([R documentation](https://vincentarelbundock.github.io/Rdatasets/doc/datasets/faithful.html)). The copy of R (`data/faithful.csv`) and the one of Carnegie Mellon ([faithful.dat](https://www.stat.cmu.edu/~larry/all-of-statistics/=data/faithful.dat)) are the same, all 272 rows. Date: October 1980. [alr4 oldfaith](https://rdrr.io/cran/alr4/man/oldfaith.html) is the same list: "Data on eruptions of Old Faithful Geyser, October 1980. Variables are the duration in seconds of the current eruption, and the time in minutes to the next eruption. Collected by volunteers, and supplied by the Yellowstone National Park Geologist." The fact checker compared both: 263 of its 270 pairs are the same, in the same order. The 1985 list (MASS `geyser`) shares only 32 of the 272 pairs. Training: lines 1 and 2 (3.6, 79 and 1.8, 54). Asked: line 3 (3.333 min = 3 min 20 s, then 74), never used in training. Loss: the average of each miss times itself. Start: (0, 0). Slope of the average over two eruptions: the 2 of the square and the half of the average cancel.

**"Settled at step n":** from step n on, both predictions stay within one minute of 79 and 54 (checked to step 20,000, and to 60,000 for 0.001).

**GPT-2 small**, `openai-community/gpt2`, 124,439,808 weights. Text, 52 tokens: N. P. Langford, "The Wonders of the Yellowstone", Scribner's Monthly, vol. 2, June 1871, [scan text at archive.org](https://archive.org/stream/scribnersmonthly02newy/scribnersmonthly02newy_djvu.txt): "It spouted at regular intervals nine times during our stay, the columns of boiling water being thrown from ninety to one hundred and twenty-five feet at each discharge, which lasted from fifteen to twenty minutes. We gave it the name of "Old Faithful."" The same two sentences at each step. It writes: always the likeliest token after "... We gave it the name of". Its loss: the average of minus the logarithm of the probability of each next token.

## Each line of the script (script 7)

| Line | Run or source | What it gives |
| --- | --- | --- |
| hook 1, hook 2, rate 5 "in 38 years", "98 years ago" | `facts.asked: eruption 3`, learning rate 0.2 | A straight line with two weights. Step 13: 19,744,636 minutes = 37.54 years. Step 14: -51,415,551 minutes = -97.76 years. A year is 365.2425 days |
| hook 3 "in 78 minutes", "74" | The same | Learning rate 0.05, the same start, data and step (14): 77.67. Line 3 of the list, not used in training: 74 |
| hook 4 "by gradient descent, like the models behind ChatGPT" | [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165), appendix B; [OpenAI, Introducing ChatGPT](https://openai.com/index/chatgpt/) (both read on 2026-11-28 for the old film); facts-review: [InstructGPT](https://arxiv.org/abs/2203.02155) "All models are trained with the Adam optimizer" | "To train all versions of GPT-3, we use Adam". "ChatGPT is fine-tuned from a model in the GPT-3.5 series". Adam is a kind of gradient descent |
| land 1 to 4 | The model of the run; `faithful`, lines 1 and 2 | prediction = weight 1 x minutes + weight 2; 0 x 3.6 + 0 = 0. "Two other eruptions": lines 1 and 2, not line 3 of the hook |
| land 5 "79", "54" | The same | 3.6, 79 and 1.8, 54. "Came after 79" is true from start to start and from end to start |
| land 6, land 7 "about 4,600" | `facts.on paper` | 79 x 79 = 6,241, 54 x 54 = 2,916, half of the sum is 4,578.5. +79 and -79 have the same square |
| land 8, land 9 | `data/walks.json` and `data/canyon.py` | The land is this loss |
| land 10 "We calculated the lowest place: 13.9 and 29" | `facts.lowest place` (least squares) | 13.9 x 3.6 + 29 = 79.04; 13.9 x 1.8 + 29 = 54.02 (exact weights 13.889, 29.000) |
| slope 1 "can only feel the ground" | Meaning of gradient descent | It uses the loss and its slopes at one place |
| slope 2 "3.8", "If it goes on like this, a whole 1 would be 380" | `facts.a hundredth more` | 4,578.5 to 4,574.68: 3.815 for 0.01, times 100 is 381.5. A real whole 1 gives 373.5. Exact slope -381.6. "We make": training calculates slopes and does not test them (`under.md`) |
| slope 4 "minus 133" | The same | For 0.01 the loss falls by 1.330. Exact: -133 |
| slope 5 gradient | [Deep Learning, 4.3](https://www.deeplearningbook.org/contents/numerical.html) | "the gradient of f is the vector containing all the partial derivatives". "It says which way is down": a minus slope is downhill, so the step goes against the gradient |
| step 1 to 5 | `facts.first step` | 380 x 0.05 = 19 (exact 381.6 x 0.05 = 19.08); 133 x 0.05 = 6.65; 100 x 0.05 = 5 |
| step 6 "91", "98 percent" | The same | 4,578.5 to 91.28: 98.006 percent. Height 2.3 m |
| rate 1 "The first step is four times as long" | 0.2 / 0.05, same place, same slope | 808 m and 202 m (facts-review) |
| rate 2 to 4 "in 5 hours", "8 hours ago", "in one day" | `canyon.json`, `plain 0.2`, the prediction for eruption 3 after steps 1, 2 and 3 | 281.0 minutes = 4.7 hours; -451.0 minutes = -7.5 hours; 1,454.8 minutes = 24.2 hours. Losses 30,768, 208,376, 1,412,762: each higher. Slopes of weight 1: 998, -2,595, 6,763: each larger |
| rate 5, label `not to scale` | `canyon.json`, `plain 0.2` | From jump to jump the arcs are 2.6 times as wide (76.3, 199.7, 519.1, 1,352.6 units of weight 1) and 6.8 times as high (6.77, 6.78, 6.78). The walls in the picture are smaller |
| rate 6 "thousands of steps" | `facts.arrived` | 0.001: 11,959 |
| floor 0 "238 more steps bring both misses under one minute" | `facts.arrived`, `facts.floor` | From step 239 on (0.54 and 0.99). The floor: 224 m at our scale, 1.13 m down. The block is then 26.6 m before the lowest place |
| floor 1 "a compromise" | `facts.limit`, `facts.curvature` | Across is 100.2 times as curved as along. Over 0.11099 the loss grows; the floor alone could take 11.1 |
| real 0 | Meaning | Two weights can be drawn, millions can not |
| real 1, real 2 "from, from, from", "Too large for GPT-2" | `pieces.json`, `facts.gpt-2` | The smallest of the four finished GPT-2 models (124,439,808 weights), two sentences of 1871, plain gradient descent: after one step with 0.05 the loss goes from 3.5 to 72.2 and it writes " from from from from ..." (the fact checker has the same). After 30 steps the loss is about 19 |
| scale 0 | [The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783) ("Our largest model is a dense Transformer with 405B parameters"); Moon: [NASA](https://science.nasa.gov/moon/facts/) "an average of 238,855 miles (384,400 kilometers) away" | 405 billion x 2 mm = 810,000 km, more than 2 x 384,400 = 768,800. One slope for each weight for each step |
| recap 1 "78, not 74: only 14 steps. With more: 75" | `facts.asked: eruption 3` | 0.05: step 14 77.7, step 239 75.6, step 600 75.3 |

## Limits

- Two eruptions and two weights: the lowest loss is exactly 0. With all 272 eruptions the land is the same kind of valley: lowest place 10.73, 33.47, loss 34.7. Our two-eruption model is within 10 minutes for 183 of the 270 others (7.9 minutes off on average). With all 272: 251 of 272.
- 0.2 was chosen because it breaks, and 0.05 because it does not. Steps 13 and 14 were chosen because their years can be pictured. Other steps give -14 and 273 years.
- "Wall" at steps 13 and 14 is the same parabola, far outside of the picture.
- GPT-2 is trained again and again on two sentences. The test shows what a learning rate does, not good training.
- **The luck of 78.** At step 14 the same model is within 4 minutes for 45 of the 270 others, and 13.4 minutes off on average (facts-review).
- In GPT-2 a rate that is ten times too large (0.01) threw the loss up to 16.2, and then the model came back and wrote "Old Faithful." at step 5. Our canyon has no such way back. The film says only that 0.05 is too large after one step.
- Real training takes each slope from a small part of the text. The film does not say so.
- Momentum and the run with 0.1 are not in the film any more (they need a film of their own). All runs stay in `canyon.json` and `walks.json`: 0.1 needs 119 steps, with 30 percent momentum 83. So 0.05 is not the best learning rate of this land (0.107 is, 111 steps), and the film does not say that it is.
- The bars of GPT-2 (`pieces.json`) are not in the film any more.
