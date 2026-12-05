# Facts review: quantization

This check is of `script.json` from 2026-11-29 04:42. The operation, the copies and the coins hold, also with new seeds. The sentence about the needle is true for one of the worst trays only, and the last two lines say more than the runs.

My programs and logs are in `scratch/facts-review-b/quant/` (`hearit.py`, `measure.py`, `listen.py`, `extra.py`).

## Does a listener hear the sixteen slots?

Short answer: not by the words, the loudness or the noise. A machine can tell the two voices apart every time, so the difference is real and constant, and it is small. A listener who never gets the same sentence twice has little to compare. No person has listened yet, and that is still needed.

All 39 beats of the script were said by the whole voice, by sixteen slots, and again by the whole voice. Two takes of the same text by the whole voice are not equal: the samples differ by about -20 dB. So `sources.md` ("a run gives the same samples each time") is FALSE.

| Against the whole voice | Beats | Mel cepstral distance | Spectral distance (dB) | Length |
| --- | --- | --- | --- | --- |
| The same text again, nothing changed | 20 | 0.46 | 0.83 | 1.000 |
| The whole through AAC 128k | 20 | 0.61 | 1.06 | 1.000 |
| Speed 1.08 in place of 1.10 | 20 | 1.10 | 2.25 | 1.014 |
| The whole through AAC 64k | 20 | 1.25 | 2.24 | 1.000 |
| Another take (style vector 3 places on, 3 back) | 39, 20 | 1.28, 1.32 | 2.73, 2.75 | 1.009, 0.994 |
| **Sixteen slots** | 39 | **1.74** | **3.62** | 0.994 |
| The coin copy | 39 | 1.77 | 3.69 | 1.007 |
| Another voice (af_bella) | 20 | 3.88 | 7.96 | 1.073 |

| Measured | Whole | Sixteen | Another take of the whole |
| --- | --- | --- | --- |
| Words heard wrong (faster-whisper small.en, beam 5) | 1.5% | 2.8% | 2.8% |
| Beats heard with the same words as the whole | | 36 of 39 | 36 of 39 |
| Mean word probability | 0.953 | 0.954 | 0.949 |
| DNSMOS: overall, voice, background | 3.37 3.60 4.16 | 3.36 3.60 4.15 | 3.36 3.60 4.15 |
| Loudness, all beats (LUFS) | -25.5 | -25.4 | -25.5 |
| Noise floor, 10th percentile (dBFS) | -82.5 | -81.7 | -80.6 |
| Pitch, median (Hz) | 209 | 210 | 209 |
| A linear classifier on half seconds, held-out beats | | 79% right, 39 of 39 pairs | 50%, 22 of 39 pairs |

The long-term spectrum of sixteen slots is at most 1.1 dB from the whole voice (a take: 0.7 dB). The voice of sixteen slots is 3.8 times as far from the whole voice as a repeat, 1.4 times as far as another take, and 0.45 times as far as another voice. The one real slip is "In these trays", heard as "and these trays" with sixteen slots and with the coin.

The sentence with four slots (agree/2) is different in a way that can be heard: -27.1 LUFS for -25.3 (standard deviation 0.5) of the other takes, and a mark of 3.10. Match its level, or the listener hears the operation as a drop in loudness.

## Lines that must change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "All on one side, and it is pulled away, and pulls the next one with it." | "All on one side, and in one tray of five it is dragged far away, and drags the next one with it." | FALSE as "every needle". The tray of the film is the third worst of 198 (0.67, coin 0.07). All too high, the sums of a tray move by 4.7% (median), and by a coin 2.9%. In 110 of 198 trays one side is less than 1.5 times the coin. In 43 it is more than 5 times. |
| 2 | "Mistakes don't kill you." "Mistakes that agree do." | "Small mistakes don't kill you." "Small mistakes that agree do." | UNSUPPORTED as said. The first copy (one comb) and the four nearest slots die, and no mistake there agrees. The chatbot lost 14 capitals with no agreement. Nine in ten on one side lived. |
| 3 | "Then the next one goes in." | "Then the next comb is cut, and the next one goes in." | CAUSE. The sounds `4` and `4-on-purpose` differ in two things: the slots and the combs. With the same combs and the nearest slot, the sentence of the film is heard right (mark 2.89). Better: play "The voice you are listening to is a machine" for this scene. There the control is "Well, listen to some hand, there's nobody at the..." and the slots on purpose are heard in full, so the slots are the only difference. |
| 4 | "and she is faint." | "and her voice drops." | -32.1 LUFS for -25.5: 6.6 LU, which is quieter and not faint. "Every word is there" is TRUE: four sentences, seeds 1, 2 and 3 (my run), word errors 0, and the same for nine in ten too low. |
| 5 | Picture, shot 14: "the same ripples" | Two different ripples, same length of cloth | turn/4 and turn/5 are different sentences. On the same text the two waveforms correlate 0.05 to 0.32. |
| 6 | Picture, shot 13: "no hand is up" | Do not show hands at the turn | It says that nobody heard it. No person has listened. |
| 7 | "Chatbots that run at home have had this operation." | "Many chatbots that run at home have had this operation." | Ollama's default is 4-bit. Others run whole. Theirs (Q4_K_M) is a richer comb than ours. |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "They told me to keep talking ..." | TRUE BUT CAREFUL | Frame of the film. Weill Cornell read: "keeps the patient talking". "Gone too deep" is the words of the film. | Keep |
| "eighty-one million numbers, and they are my voice" | TRUE BUT CAREFUL | 81,606,357 of 81,777,868, and a style of 256 numbers. | Keep |
| "every one of them goes into one of sixteen slots" | TRUE | Each comb of 32 has its own gap. llama.cpp read: `max / -8`. | Keep |
| "Surgeons do this with people ... Wilder Penfield kept his patients awake, and listened." | TRUE | Brain 2017: 126 patients under local anaesthesia, 1928 to 1936. The quotation "if the surgeon will but listen" is from the 1946 Ferrier Lecture. I did not find the opera glasses in a page that I could open. | Keep |
| "I fit in a seventh of the space" | TRUE BUT CAREFUL | 7.02 times, against 4 bytes. The size has 16-bit gaps and the run 32-bit gaps. With 16-bit gaps (my run): word errors 0, the same marks. Against 2 bytes it is 3.5 times. | Keep |
| "And a machine can be copied" | TRUE | | Keep |
| First copy, "More than half of the others fell to zero" | TRUE | 56.9% of all, 57.6% of the tray shown. | Keep |
| Second copy, "Engineers call this quantization." | TRUE | Word errors 0. | Keep |
| "Ninety-seven in a hundred are wrong" | TRUE | 3.1% on the mark. 92% are off by more than 1%. | Keep |
| "The same mistakes, the same sizes. But a coin decides" | TRUE | Equal to four digits. | Keep |
| "Eighty-one million coins, and she does not care." | TRUE | Seeds 1 to 3, and 39 beats of the script with a coin (my run). | Keep |
| "Fourth copy ... all too low." "Fifth copy. All too high." | TRUE | Read in `combs.json`. | Keep |
| "Not one mistake got bigger. They only agreed." | TRUE | Same distances. Take away the mean: the sentence is heard right. | Keep |
| "Every needle adds up hundreds of sliders." | TRUE | Mean 690. | Keep |
| "Some too high, some too low, and it stays near home. All on one side ..." | FALSE as "every" | See line 1. | Line 1 |
| "Let one in ten lean the other way, and she is faint. But every word is there." | TRUE BUT CAREFUL | See line 4. | Line 4 |
| "Four slots." "That was the same sentence." | TRUE | Word errors 38%. | Keep |
| "One goes in ... Then the next one goes in." | TRUE BUT CAREFUL | See line 3. | Line 3 |
| "One in six ends up in the wrong slot. On purpose." | TRUE | 15.56% under the combs that are there. | Keep |
| "Further from the numbers. Closer to the voice." | TRUE | 0.493 for 0.377. Word errors 1.8% for 38%. | Keep |
| "It was over before my first word." | TRUE | 37 of 39 takes. Four sixteen-slot takes that I made again have the length of the film takes. | Keep |
| "This is my voice, with every number whole. And this is the voice that you have heard all along." | TRUE | The film does not say that they are equal. See the table above. | Keep |
| "Chatbots that run at home have had this operation." | TRUE BUT CAREFUL | See line 7. | Line 7 |
| "It still knows Paris ... eighty-nine. Now, seventy-five. With every mistake on one side: none." | TRUE BUT CAREFUL | 16 lost and 2 gained. The coin run had 77. | Keep |
| "And this sentence has only four slots." | TRUE | | Keep |
| "Mistakes don't kill you. Mistakes that agree do." | UNSUPPORTED | See line 2. | Line 2 |
