# Facts review: backprop

This check is of `script.json` from 2026-11-29 05:40. The physics, the law and the counts hold, and I got the six rounds again, gong for gong. One number was chosen to make the point, and the end lets a listener believe that the machine can add.

## Lines that must change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "Move it. Eight millimetres. Nothing else." | "Move it. Four millimetres. Nothing else." | The size was chosen after the fact. 2 + 2 is already FOUR at 4 mm. 8 mm is the first size at which also 1 + 1 says FOUR. At 4 mm I get ONE FOUR FOUR FOUR FOUR FOUR, so the three sums that the film asks (2 + 2, 3 + 3, 6 + 6) are FOUR with the smallest honest move. `blame.ts` has 0.008, and the logline says "FOUR to everything": at 4 mm it is five of six. |
| 2 | (nothing after the climb) | After "... further than a hair is wide.": "Only these six. Ask it seven plus seven, and it says eight." | A listener believes that it learned to add. It learned six answers. After the six rounds: 7 + 7 EIGHT, 8 + 8 TWELVE, 1 + 2 FOUR, 2 + 3 SIX, 3 + 4 EIGHT, and "2 + 2 =" is still 3. `sources.md` knows it, but the film does not say it. |
| 3 | "Don't ask who is to blame. Ask everyone to move a hair." | "Don't ask one bead for one sum. Ask everyone to move a hair." | Between the two halves two things change: one bead to all beads, and one sum to six. The runs of the film show that each alone fails: all beads for one sum gives one of six right, and one bead for six sums gives one of six at most. The old line gives all the credit to "everyone". |
| 4 | "it leans that way whatever you ask" | "it leans that way whatever the sum" | I read rod 496 at 228 places in 17 other texts. Two lean the other way (in a web address and in code), and in 8 another rod is steeper. For the six sums: 219 to 244, always the steepest. |
| 5 | "It takes as long as three questions." | "It takes about as long as three questions." | The sweep alone was 1.04 to 2.85 questions by the number of threads (writer), and 2.1 (GPU) to 3.9 and more (CPU, load 50) in my run. Question and sweep together on the GPU: 3.06 questions. |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "Two plus two equals..." three sums, ONE | TRUE | Run again. "one" is the likeliest for all six, 42.9 to 11.2 percent. | Keep |
| "This is GPT-2 ... At its far end hangs a gong for every word it knows." | TRUE BUT CAREFUL | 124M, the smallest GPT-2. 50,257 entries, and many are pieces of words. | Keep |
| "We asked it six sums. It struck the same gong six times." | TRUE BUT CAREFUL | The six stop in a good place: 7 + 7 is SEVEN and 0 + 0 is ZERO. But "one" is the answer to 1 + 2, 2 + 1, 2 + 3, 3 + 2, 3 + 4, 4 + 5, 5 + 6, 6 + 1, 8 + 8, 9 + 9, 10 + 10, and with a small "two", so it is not luck. | Keep |
| "a hundred and twenty-four million brass beads. Where they sit decides which gong will sound." | TRUE | 124,439,808, counted. The question decides too. | Keep |
| "So one of them must be to blame." | TRUE BUT CAREFUL | It is the wrong belief that the film breaks. | Keep |
| "On a laptop, trying them all takes weeks, day and night." | TRUE BUT CAREFUL | 15.3 ms for one question, 22 days. My run: 15.4 ms as the sum of the best time of each layer, 22 days, also on a busy laptop (load 78). All times are upper limits. Nobody has measured it on a quiet laptop, where two weeks are 9.7 ms. Measure it once before the release. | Keep "weeks" if the quiet time is over 9.7 ms. Otherwise: "... takes more than a week, day and night." |
| "Take the rope of the right one. Hold back the wrong one. And pull." | TRUE BUT CAREFUL | All wrong ones are held back, each by its chance: ONE 0.330, TWO 0.108. | Keep |
| "The further out it sits, the higher. That place is called a weight." | TRUE | place x slope | Keep |
| "A cord runs under a row of beads, adds up their heights, and leans the next rod." | TRUE BUT CAREFUL | The curved plate between them (the activation) is only in the picture. | Keep |
| "the pull comes back along that cord, the same for every bead ... Where the rod is level, it stays." | TRUE | `rods.py`: exactly 0 on the level rod. The derivative of a sum. | Keep |
| "how hard the pull is, and how far its rod was leaning. That is its gradient." | TRUE | `cord.py` against PyTorch, 2,359,296 beads. | Keep |
| "And a bead is a lever ... back to the door." | TRUE | `cord.py`, 768 rods. | Keep |
| "every bead has felt what those weeks would have told you" | TRUE | 50 beads with a nudge of 0.05 mm both ways, worst difference 6e-5. | Keep |
| "A million times harder than a typical bead." | TRUE | 220.4 against the median 0.000157: 1.40 million. | Keep |
| "Its rod leans more than any other at the gongs" | TRUE | 496 is the steepest for each of the six sums (run again). | Keep |
| "Take the whole rod out, and the answer is still one." | TRUE BUT CAREFUL | It is taken out of the last row only. "one", six times. | Keep |
| "It never made the mistake. It was only the shortest way to a louder four." | TRUE | Two interventions: the rod at zero, and the bead at the mean place. | Keep |
| "This time, six sums. Six ropes ..." "Keep only which way. One notch." | TRUE | Mean of six gradients, sign, 2e-5. | Keep |
| The six rounds | TRUE | Run again with the nail: the same 36 gongs. With half the notch and twelve rounds: the same end. With twice the notch: all right at round six but 4 + 4 (TWELVE). | Keep |
| "A hundred and twenty-three million beads have moved, and not one of them further than a hair is wide." | TRUE BUT CAREFUL | 123,653,303 take a notch in round one (run again). 108.9 million are away from their start at the end. The limit is true by construction (six notches), and "a hair" needs the scale of the film, where 1.0 is half a metre. Bead places are 51 mm on average, so the scale must be visible. | Keep |
| "The big models learn like this too. A pull, a hair ... A million times over." | TRUE BUT CAREFUL | I read it: Llama 3 405B, AdamW, 8e-5, "over 1,200,000 steps". It is one model, and Adam is not the sign. | "The big models learn much like this. ..." |
| "Choose which way by a coin instead, and you get:" | TRUE | 12 coins, only the direction changes. | Keep |
| "And the bead we blamed? It has not moved at all." | TRUE | Nailed, equal bit for bit (run again). | Keep |

## Pictures

1. `weeks.ts` moves the bead by 4 mm on "Move one by a hair". A hair is 0.06 mm here, and 4 mm is exactly the move that turns 2 + 2 into FOUR. Make the move too small to see, or show it in the glint.
2. 22 mornings pass on the floor. This is the time of a busy laptop. See "weeks".
3. Shot 14: "On every other rod, beside the bead, a line of bare metal as wide as a hair." 12 percent of the beads are back where they began, and the middle bead is 0.04 mm away. A trace of the way is true. The same line on every rod is not.
4. Title and `meta.json` hold.

## What I ran

The programs of the checker (not in git): `gpt1.py` (other sums, the rod on other text, 4 and 8 mm), `gpt2.py` (the six rounds, other notches, sums that it was not taught), `clock2.py` and `clock3.py` (times). I did not run `rods.py`, `cord.py` and the coins again.
