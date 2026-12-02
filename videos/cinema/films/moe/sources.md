# Sources

The hall is `ibm-granite/granite-3.1-1b-a400m-base` (24 floors, 32 experts, 8 for each piece of text, 1,334,625,280 numbers), float32, CPU. Programs: `data/tear.py`, `presses.py`, `route.py`. `data/facts.py` collects and checks (20 checks). "Word" in the film is a piece of text of this model: "rises" is two.

| Claim | Run or source |
| --- | --- |
| "A trillion parts", "three in a hundred" | Kimi K2 model card (1). 32 of 1,000 billion = 3.2%. Not run by us. DeepSeek-V3: 37 of 671 = 5.5%, so the number is said of the trillion only |
| Shots 1 and 4: 1,000 pipes, 32 speak, 21 change, 11 stay | One pipe for each billion. 8 of 384 experts on 60 floors, three matrices of 7168 x 2048 each (`config.json` and `DeepseekV3MLP` of (1), read): 21.1 billion change with the word. The card rounds, so 21 and 11 are round numbers. 384 knobs, 8 out: one floor of Kimi K2, the shared expert has no knob |
| "Nobody picks them" | The router is learned and no person is in it. Lesson: "The router is trained jointly with the rest of the network" |
| "The rest stands silent, and is paid for" | Lesson: "Skipped experts do no expert computation for that token, but their weights still have to be stored or fetched for other tokens" |
| "An ordinary machine sounds every pipe" | A dense layer uses all its weights for each token. Lesson, "From one FFN to many experts" |
| "Kimi and DeepSeek are built like this" | (1), (2) |
| "The work of a small one" | Arithmetic for each word, and that only. Lesson: "Active parameters mostly drive per-token expert FLOPs" |
| "Thirty-two voices. Each word gets eight" | `config.json`: `num_local_experts` 32, `num_experts_per_tok` 8 |
| "Throws a lever for each voice", "eight highest", "wider", "the sum" | `GraniteMoeTopKGating`: `logits.topk(8)`, then softmax. `GraniteMoeMoE.forward` adds the weighted outputs. `tear.py` runs the layer in our own code and asserts that it is the library's (largest difference in `tear.json`) |
| "The others do nothing at all" | `tear.py`: with NaN in the other 24 of each floor, all 49,152 scores are the same bits. 12 of 12 sentences, and with them taken out 48 of 48 places in the passages |
| "The labels are numbers" | Rows of a weight array |
| "Play bank, where a stream ended. Play bank, where a loan ended." "The same eight." "Play table. Again, the same eight." "Every one of them is different." | `presses.py`, floor 0: 3 10 12 22 23 24 27 29 for the three, 0 2 6 7 13 21 28 31 for "the". Shared: 8, 8, 8, 0. The sentence is read before the press. Each pair differs in one word |
| Not every noun is like that | Same place, floor 0, shared with bank: table, cell, spring, scale, pitch, east 8; court 7; note, house 6; current 4 |
| "Down here, in this one, nobody works for a subject" | Fact checker: on floor 0 two big words of one subject share 4.03 of 8, of two subjects 4.05 (`facts-review.md`). Other models differ: in OLMoE (3) one expert of layer 0 is nearly all for arXiv |
| "They split the big words from the little ones" | `facts.py` on 683 pieces, floor 0: two different big words share 4.06 of 8, two little ones 3.93, a big and a little one 1.13, chance 2.0 |
| "Higher up, they drift apart. And there, what bank meant begins to show." | `presses.py`, 16 pairs of the fact checker that differ in one word before "bank". Same meaning less other meaning: 0.0 on floors 0 and 1, 0.3 to 1.0 of 8 on floors 6 to 11 (p 0.002 or less, 2,000 flips), also 17, 18 and 20 to 23. Meaning guessed from the eights of the other pairs: 29 of 32. The pair of the film: 8 of 8 on floors 0 to 5, 6 of 8 on floor 6. The press shows the pair, the 29 of 32 carries the claim |
| "Every voice has work, sooner or later" | `route.py`: in six passages each of the 768 experts is drawn at least once (`never_used` 0) |
| "The sun rises in the", "East" | `tear.py`: " east" 60.2%. With eight experts by a coin: " the" |
| "Tear out everything that is silent" | 24 of 32 on each floor: 906 million numbers, 67.9% of the whole model. The words before were played whole, and their keys and values are kept |
| "Not by one digit", "49,152 scores. 0 changed." | `torch.equal` is true, largest change 0.0 |
| "The eight of bank", "not one of them is standing" | Floor 0: `east` wants 3 10 12 22 23 24 27 29, and 0 2 6 7 13 21 28 31 are left. Over the 24 floors it finds 2.12 of 8. "On this floor" must be said |
| "East. East. East. It gets no further" | 33 times in 33 steps (the likeliest piece each time). All twelve sentences were fixed before the run, and all are in `tear.json`: 10 say their own word again at once, 12 of 12 texts change. If the router may only draw what is left: " east" 10 times, then " still" |
| "Needed by the next" | Passages, 48 places, the true next 20 pieces: loss 2.45 whole, 7.72 torn, worse at 48 of 48 |
| "And sets in the west" | Whole machine: " east and sets in the west." Each of the 13 pieces of the line has its own way through the floors (asserted) |
| "Hardly ever hear the same instrument twice" | 683 pieces: 680 different ways. One came back: "The" as the first word of four texts. Fact checker: 7,999 of 8,000 pieces of Shakespeare. The same text gives the same ways again: so "hardly ever" |

Read: (1) <https://huggingface.co/moonshotai/Kimi-K2-Instruct>: "32 billion activated parameters and 1 trillion total parameters", "Number of Experts | 384", "Selected Experts per Token | 8". (2) <https://arxiv.org/abs/2412.19437>: "671B total parameters with 37B activated for each token". (3) <https://arxiv.org/html/2409.02060v2>, section 5.3 and 5.4, read in part. (4) `facts-review.md`, the runs of the fact checker. All read 2026-11-29. All sentences were written for this film (the 16 pairs by its fact checker).

Wrong in my earlier pages: "the word draws the stops", "of what bank meant, we found no trace", a press of bank before the machine had read "loan", "never". The tax run and the older tests are in `scratch/moe/cut/`.

## Direction, added at Gate 2

The fall is staging over the run: see README.md. The pitch of a voice in the score is its number, on a scale that we chose (D minor pentatonic), and the model has no pitch. The Gate 1 stills showed sleeve heights from a list of weights that was not in the order of the voices: the film uses the softmax of the scores (asserted in `lib/data.ts`).

## Added after the first critic

The critic recomputed the turn with a mixture layer of its own and tested the cause: with only floor 0 torn the machine says east four times and goes on, and with only floor 0 whole it goes on at once (`scratch/critic-moe/review.md`). We did not run this again.
