# Sources

All runs: `data/net.py` (a U-Net with 1,325,441 numbers, MLX, Apple M5 Max), `data/train.py`, `data/runs.py`, `data/leans.py`, `data/piles.py`, `data/crowd.py`. All numbers are in `data/facts.json` under the key in the third column. The drawings are the 28 x 28 bitmaps of Quick, Draw! (`cat.npy`, `flower.npy`, `fish.npy`). Half A is rows 0 to 59,999 of each file, half B is rows 60,000 to 119,999. Machine A, machine B and the one with ten drawings have the same network, 4,500 steps of 128, and the same sampler (50 equal steps, deterministic, one look for each step, no guidance). A and B differ in the drawings and in the seed of the start and of the order. A and "ten" differ in the number of drawings only. The window of the film is seed 0, the first that we tried. It is not a good one: 145 of 256 windows agree better between A and B.

To run again: `train.py A A 60000 4500`, `train.py B B 60000 4500`, `train.py a10 A 10 4500`, then `runs.py`, `leans.py`, `piles.py`, `crowd.py` with `uv run --script`. The GPU is not exact to the last bit, so the last digit can move.

| Claim of the script | What shows it | Key or source |
| --- | --- | --- |
| "Breathe on a cold window, and sometimes a stranger's drawing comes back" | Breath figures: how dew lies depends on what was done to the glass before | J. Aitken, Nature 90, 619 (1913), <https://www.nature.com/articles/090619c0>: "the appearance of the deposit depends very much on the treatment the surface may have previously received." |
| The flower of the hook | Row 19 of the flowers, a drawing by a player | `runs.stranger` |
| The cat appears on a window nobody touched | The input is 784 numbers from a normal distribution, seed 0 | `runs.hero.mist`, `A_window` |
| "Image machines like Stable Diffusion start like this: from random noise" | Read | <https://huggingface.co/blog/stable_diffusion>: "Next, we generate the initial random noise." and "The model will transform this latent representation (pure noise) into a 512 x 512 image later on." |
| "nobody taught them to draw. They were taught to see through mist" | The lesson of our runs, and of the method: say what is noise | `train.py` (the target splits the window in mist and drawing); <https://huggingface.co/blog/stable_diffusion>: "trained to denoise random Gaussian noise step by step, to get to a sample of interest" |
| "Mist comes in: a little, or almost all the way" | The share of mist is drawn evenly from none to all | `train.py` (t in 0 to 1) |
| "We put it there, so we know the answer, drop by drop" | The target of the loss is the mist that the program made | `train.py` `loss` |
| "It answers. It is wrong." | At t = 0.8 (90% mist) the drawing that it names agrees 0.76 with the true one | `lesson_fit`, `runs.lesson` |
| "Sixty thousand cats, by strangers. Flowers. Fish." and the sign over nearly every drawing | 60,000 of each word. The word is the thing that the player was asked to draw. One time in ten the sign is empty | `train`, <https://github.com/googlecreativelab/quickdraw-dataset>: "a collection of 50 million drawings across 345 categories, contributed by players of the game" |
| "What is behind this mist? The true answer is: nothing." | At t = 1 the window is mist only, and its own answer for the mist is right (agreement 1.000, fact check). What is not true is the drawing that it names behind it | `net.py`, `facts-review.md` |
| "it has never met a window with nothing behind it" | Each training window starts with a drawing | `train.py` |
| "Its first guess is a blur. The average of every cat" | The first guess against the mean of the 60,000 cats: median 0.996, lowest 0.988 (256 windows) | `ghost` |
| "Clear the glass in one go, and that is all you get" | One step in place of 50 gives the blur: 0.30 with the cat | `jumps.1`, `runs.hero.one_breath` |
| "Ten breaths in. Nine tenths of the window is still mist." | 90.5% of the variance | `knows.share_of_mist_in_window_after_k[10]` |
| "It sees this." | After ten breaths its guess agrees 0.918 with the cat that it ends with (median 0.919) | `knows.hero_guess[10]`, `A_guess[10]` |
| "The other forty breaths are mostly wiping" | From 0.918 to 1. Say "mostly": the marks on the glass carry the cat only later. If all other mist is changed after 10 breaths, the end agrees 0.43 (median 0.54); after 20 breaths 0.88 (0.87) | `who_decides` |
| "The same mist, drop for drop. Flower. Fish." | Same seed, other label, all else equal. Two in five places of the new lines are where the cat had its line (by luck one in five) | `runs.hero.flower_window`, `fish_window`, `crowd.py` |
| "A prompt is ... a story about what used to be here" | In training, the word says what the drawing was before the mist | `train.py` |
| "taught one with only ten ... number four, line for line" | Same network, steps and mist. 256 of 256 windows end on one of the ten (agreement 1.000). Window 0 ends on row 3 | `ten` |
| "What it remembers, it copies." | The same run, 256 of 256 | `ten` |
| "The big ones have been caught at it." | Read | Carlini and others, 2023, <https://arxiv.org/abs/2301.13188>: "we extract over a thousand training examples from state-of-the-art models" |
| "So does it remember this cat?" No | The cats that it makes are as far from all 60,000 (median of the closest 0.676) as 64 new cats by people that it never saw (0.682). The film does not say why it does not remember: with 60,000, each cat came about five times, with ten each came 28,800 times, and 47 million places do not fit in 1.3 million numbers. Both can be the reason | `copy`, `size`, `train` |
| "the closest one ... A third of the cat goes dark" | Search over 60,000, moved by up to 2 places and mirrored: row 29718, 0.607. Placed as well as we can, 66% of our line is clear in it. In half B the closest lets 68% through | `light`, `closest_in_A_placed` |
| "Sixty thousand other cats. We checked: two of them are in both. Only two." | Byte for byte: rows 19273 and 95497, 21856 and 105804. None for flowers and fish | `piles` |
| The green lines at 2:40 and at 3:08 | Both comparisons have one lamp and one rule (`lampOf`): our line with no match is dull green (34 percent of it at 2:40, 10 percent at 3:08), and theirs is a thin edge of water | `lib/shot.ts`, `lib/pane.ts` |
| "The same cat." | A against B, same mist: 0.926, and 90% of the line of A is clear in B with no move. Median of 256 windows 0.941, with other mist 0.194 | `pair`, `light` |
| The two that are in both, in the picture | Rows 95497 and 105804 (twins 19273 and 21856), on our glass and in two windows of the other bus | `runs.both` |
| The lamps at "a story about what used to be here" | The first guess of machine A for FISH and for CAT on the same mist (0.755 with each other) | `runs.first`, `firsts.py` |
| Real cats over the hundred drops | The first seven of `cat_A` with a line of 130 to 185 places: at most 36 of the hundred drops are on one. Ours has 42. The count is not said, because thick drawings can have more | `lib/model.ts`, `LIKE` |
| The people of the other bus | Cats of half B, rows 60000 and on, with their own strokes | `runs.crowd.cat_B`, `strokes.json` |
| The same, by others | Faces, 100,000 for each of two networks | Kadkhodaie and others, ICLR 2024, <https://arxiv.org/abs/2310.02557>: "two DNNs trained on non-overlapping subsets of a dataset learn nearly the same score function"; Zhang and others, <https://arxiv.org/abs/2310.05264> |
| "its drops already lie a little like this cat. More than like any of the sixty thousand." | Mist against its cat 0.330; against the best of 60,000 real cats 0.130 (0.154 if each may be moved and mirrored). True in 256 of 256 windows. The same mist against the cat of B: median 0.326. Against the cat of another window: 0.00 | `lean` |
| The lean is a cause | Three programs (ours, the fact check, the critic). With only the lean of the mist along its own cat taken out, another cat comes: 0.00 for this window (median of 64: -0.06, of the critic -0.04). The control is an equal push: against another cat 0.52 (median 0.58), along a random direction 0.62 (median 0.86). With other mist and this lean, mostly the same cat (0.72, against 0.17). An older control of the fact check (0.98) took out the part that the mist has along another cat, which is about nothing, and is not a control | `facts-review.md`, the review of the critic |
| 42 of the hundred clearest drops, by luck 20 | Places of `mist` against the line of the cat (157 of 784 places) | `hundred` |
| "Chance scattered the drops." | Change the mist, keep the machine: another cat (0.19) | `marks.mist_new_from_the_start` |
| "Strangers taught it what a cat is. Nobody ... Everybody" | Change all 60,000 drawings (but two), keep the mist: the same cat | `pair` |

## Not in the film

- The reader that forgets nothing: the exact best answer for the 60,000 cats (Bayes, no network). It copies always (64 of 64, agreement 1.000), and the two perfect readers of A and B disagree on the same mist (median 0.456). Kamb and Ganguli, <https://arxiv.org/abs/2412.20292>: "optimal score-matching theory suggests that these models should only be able to produce memorized training examples." Runs in `perfect_A_window`, `perfect_B_window`, if the director wants "a perfect memory can only copy".
- An early script said that it finds its own mark and believes it, from the first breath. The run says no: after 2 breaths the marks can be blurred and the same cat comes (0.999). The mist decides first, the marks decide after about 10 breaths.
- License: "This data made available by Google, Inc. under the Creative Commons Attribution 4.0 International license." Put the credit on the end card and in the description.
