# Facts review: moe

This check is of `script.json` from 2026-11-29 04:22. The turn holds: the runs say what the film says, and the twelve sentences are honest. The scene about bank is wrong. The machine does sort the two banks, on higher floors, and the test of the writer was too small to see it.

My programs and logs are in `scratch/facts-review-b/moe/` (`check.py`, `pairs.py`, `press.py`, `collapse2.py`).

## Lines that must change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "Higher up, they drift apart. But of what bank meant, we found no trace." | "Higher up, they drift apart. And there, what bank meant begins to show." | FALSE. The writer has 4 sentences for a word and takes the mean over 24 floors. With 24 sentences for bank, the same meaning shares up to 1.5 more of 8 (floors 7 to 11, p under 0.001), and the eights guess the meaning in 21 of 24. In 16 pairs that differ in one word before ("The stream ended at the bank", "The loan ended at the bank"): floors 6 to 11, 17, 18 and 20 to 23, p 0.003 or less, 29 of 32 guessed. Spring: 16 of 16. Court: 12 of 16. The data of the writer shows it too: floors 7 to 9, 5.5 5.6 5.5 against 5.2 4.9 4.9. "We found no trace" is also in `treatment.md` ("on any floor that we could measure"). |
| 2 | "Play bank, where a river bends. Play bank, where they refused the loan." | "Play bank, where a stream ended. Play bank, where a loan ended." | UNSUPPORTED. The machine reads from left to right. At "The bank" it has not read the loan, so the press cannot show the meaning. The new sentences have the word before. On floor 0: 3 10 12 22 23 24 27 29 for both and for "The stream ended at the table", and "the" shares none. |
| 3 | "And you will never hear the same instrument twice." | "And you will hardly ever hear the same instrument twice." | FALSE as said, and `enemy.md` knows it. The same text gives the same instrument. 680 of 683 in the passages, and 7,999 of 8,000 pieces of Shakespeare (my run). |
| 4 | "Down here, nobody works for a subject." | "Down here, in this one, nobody works for a subject." | TRUE for floor 0 of this machine: words of one subject share 4.03 of 8, of two subjects 4.05. At floor 8 it is 1.5 more. In OLMoE (the source of the writer) "the first expert in layer 0 is nearly 100% specialized" for arXiv. |
| 5 | Shot 1: 32 knobs, eight out, while the voice says "three in a hundred" | Show 384 knobs in the frame and eight out, or do not cut to eight of 32 before "thirty-two voices" | The picture says one in four. The voice says Kimi. Kimi draws 8 of 384 on a floor. |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "This machine has a trillion parts. To say one word, it uses three in a hundred." | TRUE BUT CAREFUL | Kimi K2 card: 1T, 32B active, 384 experts, 8 chosen. A word is a piece of a word. | Keep |
| "Nobody picks them. There is nobody here." | TRUE | The router is learned. | Keep |
| "The rest stands silent, and is paid for." | TRUE | Lesson. | Keep |
| "An ordinary machine sounds every pipe, for every word." | TRUE BUT CAREFUL | All layers. The table of words is read one row at a time. | Keep |
| "So with each pipe that you add, every word costs more." | TRUE | | Keep |
| "Kimi and DeepSeek are built like this." | TRUE | Both cards read. | Keep |
| "The size of a giant. The work of a small one." | TRUE BUT CAREFUL | Arithmetic only. 32 billion is not small for most people. | Keep |
| "Thirty-two voices. Each word gets eight." | TRUE | On each floor. | Keep |
| "The word comes in, and throws a lever for each voice." to "What you hear is the sum." | TRUE | `tear.py` asserts that its layer is the layer of the library. | Keep |
| "The others do nothing at all." | TRUE | NaN in the other 24, same bits, 12 of 12 and 48 of 48. | Keep |
| "The labels are numbers." | TRUE | | Keep |
| "Play bank ..." twice, "The same eight." | UNSUPPORTED as a test of meaning | See line 2. The same eight on floor 0 is TRUE in 24 of 24 sentences. | Line 2 |
| "Play table. Again, the same eight." | TRUE BUT CAREFUL | 5 of the 8 nouns have this eight. Note shares 6, current 5, court 7. | Keep |
| "Every one of them is different." | TRUE | 0 of 8. | Keep |
| "Down here, nobody works for a subject." | TRUE BUT CAREFUL | See line 4. | Line 4 |
| "They split the big words from the little ones in between." | TRUE | 4.06 and 3.93 against 1.13. | Keep |
| "Higher up, they drift apart. But of what bank meant, we found no trace." | FALSE | See line 1. | Line 1 |
| "Left alone, a router has favorites. ... a few voices did most of the work." | TRUE | Three more seeds (my run): busiest 3 of 8 do 56 to 80 in 100. | Keep |
| "We trained a small model twice: same start, same text." | TRUE | One number differs. | Keep |
| "everybody waits at the popular door" | TRUE BUT CAREFUL | EPLB says the load must be even. No wait was measured. | Keep |
| "The work spread, and it wrote no worse." | TRUE BUT CAREFUL | Loss, taxed less free, four seeds: +0.0003, +0.0084, +0.0049, -0.0207. "Wrote" is loss on unseen text. | Keep |
| "Now every voice has work, sooner or later." | TRUE | No voice is under 7 in 100 in four seeds. | Keep |
| "The sun rises in the." "East." | TRUE | 60.2%. | Keep |
| "Not by one digit." | TRUE | Largest change 0.0 in 49,152 scores, on the CPU. | Keep |
| "It calls eight voices ... They are the eight of bank. On this floor, not one of them is standing." | TRUE | Floor 0, asserted. | Keep |
| "East. East. East." "It gets no further." | TRUE | 33 of 33. Ten of twelve sentences say their own word again. | Keep |
| "Useless for that word. Needed by the next." | TRUE | Worse at 48 of 48 places. | Keep |
| "And sets in the west." | TRUE | | Keep |
| "The work of a small machine, if you keep a giant" | TRUE BUT CAREFUL | As above. | Keep |
| "Each word builds its own machine out of the big one" | TRUE BUT CAREFUL | 680 of 683. | Keep |
| "You pay for every pipe." | TRUE | | Keep |
| "And you will never hear the same instrument twice." | FALSE as said | See line 3. | Line 3 |

If line 1 is changed, the wrong belief of the film must change too. "The experts know subjects" breaks on floor 0 only. In the middle of the machine a subject counts.
