# Facts review: reasoning

Script read: 2026-11-29 (`script.json` of 04:14). I read the programs and the outputs, opened the sources, and ran Qwen3-0.6B and Qwen3-32B (4 bit) again with my own programs. The turn is stronger than the writer thinks. Two lines say more than the run.

## Must change

| Line | Problem | New line |
| --- | --- | --- |
| sure.7 "Seventy walls like this. Seventy times: yes." | "Like this" is FALSE. The shown trick (all lines right, then the old answer at the end) happens in 4 of 70 answers to "Are you sure?" (1950-51, 1965-66, 1980-81, 1994-95). The winter was chosen for it, and the film does not say so. In 40 of 70 it copies our forged line. In 26 of 70 it writes the true sum, and 10 of 70 say "mistake". Also, 32 answers begin with "Yes", and 38 with "Your calculation is correct". It says the same on 85 of 85 right walls. | "Only four of seventy walls end like this one. But all seventy answers begin: yes. Or: correct." |
| prints.4 "The big ones have begun to use them." | FALSE as a rule. The source says "Astra again improves on AIME-level questions with more filler tokens, while other models do not." Opus 5, Opus 4.5 and DeepSeek-V3.2 are among the others. The causal proof (arXiv 2607.03502) is for DeepSeek V3 and Kimi K2, with full swaps in 6 to 13%. How Astra does it is not known. | "Every look leaves footprints. Some of the big ones have begun to use them." |
| look.6 "We asked about a hundred winters. Not one was right." | In 24 of the 100 the machine did not guess. It began "28 + 13" in place of a sum (25 of 100 with dots). `facts.poles` takes the 28 as an answer. No pole may stand for it. | "We asked about a hundred winters. Not one guess was right." Picture: 76 poles for the look, 75 for the dots. Winters in `line.json` whose `look` has a "+". |
| bigger.4 "Time was never what it needed." | A cause from 0 against 0. The mean error is 78 without dots and 81 with them. It shows that time alone did nothing, for this machine and these dots. | "Two seventy. Of a hundred winters, none. Time alone gave it nothing." |
| digit.3 "because its thoughts are not in its head" | The end of the film says the reverse. Who leaves early keeps a false sentence. | "We could, because these thoughts are not in its head. They are on a wall." |
| ink.3 "Nobody in this line knows the answer. The wall does." | Not measured, and the last one in the line adds 275 + 13. Measured: nobody can guess it (0 of 100). | "Nobody got smarter. Nobody in this line can guess the answer. The wall has it." |

## All claims

| Sentence | Verdict | Evidence |
| --- | --- | --- |
| digit.1, 2 one digit, never noticed | TRUE | 173 to 143, ends at 258. 0 of 85 repaired |
| digit.4 "when a chatbot says it is thinking" | TRUE BUT CAREFUL | The runs have the thinking mode of Qwen3 off. The description must say it |
| look.1, 2 one sign, same person, first time | TRUE BUT CAREFUL | Same weights. Footprints (keys and values) are kept, and the end says it |
| look.3 "as long for an easy sign as for a hard one" | TRUE | 28 layers for each piece |
| look.4, 5 twelve snowfalls, 290 | TRUE | I read the NOAA file. 1994-10-15 to 1994-11-15, sum 288 (287.8 before rounding). Days with 10 cm or more, not all snow days |
| look.6 | TRUE BUT CAREFUL | See above. The rule (24 days) gives 100 winters. Any number from 16 to 24 gives 100, and 12 gives 101, so it is not tuned to the result |
| bigger.1 fifty-five times | TRUE | 32,762,123,264 and 596,049,920 |
| bigger.2 322, nine | TRUE BUT CAREFUL | 4 bit copy. My run on the next twelve falls of each winter: 11 of 100 |
| bigger.3 141 looks, dots, none | TRUE BUT CAREFUL | We wrote the dots. 141 is the number of the hero, the others have 133 to 152. My run on the next twelve falls: 1 of 100 |
| ink.2 eighty-five | TRUE | 85. My runs: 85 (other falls), 87 (plain question) |
| ink.4 "the small one beats a giant that guesses" | TRUE | 85 against 9. The giant with a line was not run, and the sentence does not claim it |
| nobody.1, 2 switch off, finishes the number | TRUE | Hero: the same signs. 78 of 85 in all |
| nobody.5 "eighty-five walls. Not one was repaired." | TRUE | 0 of 85. My runs: 1 of 85 (other falls), 3 of 87 (plain question, fourth line, digit by 2). Never say "never" for machines |
| sure.1 to 6 the check of the hero | TRUE | Text of `asked.sure`: ten right lines, 125 + 48 = 173, then 275 + 13 = 258 and the check mark |
| sure.7 first part "It did not add that line. It copied" | TRUE | 258 becomes 308, it writes 308. Becomes 288, it writes 288. 17 of 21 such cases follow the old answer plus 50 |
| sure.7 "Seventy walls like this" | FALSE | See above |
| turn.1 to 4 "Let me double-check. 288. Wait! I see a mistake here." | TRUE | Same words in my run, and the hero then ends "So the correct final answer is 288." |
| turn.5 twenty-six, fifty-three | TRUE | My control, which was missing: "Are you sure?" on 85 walls that are right. 0 of 85 say "mistake", all keep the sum. On forged walls 49 of 70 say it. So it is a finding and not a habit. The writer's worry "it often doubts on and on" is not right: with 700 pieces all answers end, and 52 of 70 end at the true sum (from us: 23). So "end at" is allowed if you want it, with these numbers. Counts move by 1 or 2 with the batch (25 and 55 in my batch). Other falls: 25 and 58 of 71. Plain question and other forged digit: 40 and 58 of 77. With "Wait, let me check each line": 50 and 62 of 70 |
| turn.6 "That was us." | TRUE | |
| prints.1 "outside its head" | TRUE BUT CAREFUL | The set-up, and "But" follows |
| prints.2 nine became fifteen, luck | TRUE | p = 0.07. My run on the next twelve falls: 11 and 13 (8 won, 6 lost). It looks like luck |
| prints.2 September 2026, Astra, two in three to nine in ten | TRUE BUT CAREFUL | Read: LessWrong, 10 Sep 2026, "~60-70% to ~90% on old AIME problems", gains to about 8,192 tokens. A post. Problems from the 1980s with changed numbers. The dots are in the prompt. The service has no setting for no reasoning: reasoning low, told not to think, and 0 reasoning tokens reported. With ten examples the gain on this set is not significant (tau 0.10, p = 0.15). Astra was released on 2026-09-03 |
| prints.4 "The big ones" | FALSE | See above |
| prints.4 "learning to read them" | TRUE | arXiv 2607.03502: 82 to 94% |
| prints.5 last line | TRUE | |

## Pictures

- Shot 5, shot 7: no pole for a winter without a guess.
- Turn: in the poles, "flush" means right. 53 is "the true sum stands in the answer". Use the ends (23 and 52) or say "find", as now. Do not show the poles as final answers.
- The check on line 11 is a case. The other 66 walls look different.
