# Facts review: transformer

Script read: 2026-11-29 (`script.json` of 04:40). I read the programs and all JSON files, opened the sources, and ran the model again with my own programs (Qwen3-4B-Base, revision 906bfd4b, float32, GPU). My runs reproduce the main numbers: an 86.1, with the glass a 55.2 and an 18.7, 200 of 200 other glasses say an.

## Must change

| Line | Problem | New line |
| --- | --- | --- |
| turn.5 "And in thirty-two other sentences, the right glass took the an away twenty-nine times." | The listener hears that 32 sentences were tried. Sixty were tried (`breadth.json`). In 28 of them the machine did not say "an" at all (25 of these say "a"). The film sentence is also a choice: the best of 48 forms. The film says neither. In the 32, another noun takes the "an" away 3 times, so near ties are in the 29. | "This sentence was our best of many. So we wrote sixty others. Thirty-two times it said an. The right glass took it away twenty-nine times." |
| turn.2 "But maybe it only glowed in there, and did nothing. So put another glass on that lamp, one that stops a single color: island." | "It" is the glow that we saw on floors 28 to 33. A glass only on floors 28 to 33 does not change the word: an 57, a 25 (`glass.startAtOtherFloors`, and my run: 56.7 and 25.1). On floor 33 alone, the floor of the hook: an 90. On 26 and 27 alone: an 74. Only the whole run from floor 26 or 27 to 33 gives "a". The start at 26 was chosen after the fact. The picture starts at 26 and is right, the voice does not say it. | "But maybe it only glowed in there, and did nothing. So go two floors lower, and from there up, put another glass on that lamp. It stops a single color: island. Touch nothing else." |
| floors.6 "Now put a wall between those two lamps. Gone." and the picture "ward" (`scenes/floors.ts` line 79) | Just before: "Not one Chinese word went in." So "Gone" is heard as "the Chinese is gone". It is not. On floor 12 with the wall, the lens reads "ward" 14.8 and 邊 (edge) 14.5, a tie. On floor 11 邊 is first with 23.6. The picture shows only "ward". | "Now put a wall between those two lamps. That word is gone." Picture: ward and 邊, equally dim. |
| blank.3 "And you cannot pick an until you know what comes after." | "Cannot" is too strong. One can guess it. Of the same family, the small models always say "a" ([Hanna and Ameisen](https://arxiv.org/abs/2604.12493)), and this one says "a" in 25 of the 60 sentences. | "And an is only right if you know what comes after." |
| end.1 "But to get an right, you have to look past it." | Same. A machine can also learn the sound of whole phrases. No run excludes this. | "But to get an right, it helps to look past it." |

## All claims

| Sentence | Verdict | Evidence |
| --- | --- | --- |
| hook.1 "We caught it holding the one after." | TRUE BUT CAREFUL | One machine, one picked sentence. Known before: Anthropic 2025, and Hanna and Ameisen 2026 on the same family (Qwen3 0.6B to 14B, also "an"). The description under the film must name them. The voice can stay |
| hook.2 "one word: an", "three floors from the top" | TRUE | an 86.2. Floor 33: islands 66.5 and island 31.5 |
| night.1 "it all begins again" | TRUE BUT CAREFUL | True of `write()`. Chat systems keep notes, and `kv-cache` says "it will never read your word again". Better: "The new word joins the others, and it begins again." Qwen3-4B-Base is not a chatbot, but the loop is the same |
| night.2 "It cannot know where a sentence is going." | TRUE | Said as the belief of people |
| blank.2 "The next word is: an." | TRUE | English |
| blank.4 thirty-six floors, four billion numbers | TRUE | Model card: 36 layers, "4.0B". Counted 4,022,468,096 |
| lens.1 a hundred and fifty thousand | TRUE | 151,669 pieces, 151,936 rows |
| lens.2 the brightest facet goes out | TRUE | Greedy |
| lens.3 "a lens can be carried downstairs" | TRUE | nostalgebraist 2020: "applies the same function to the activations of intermediate GPT layers" |
| floors.1 "knows only itself. The lens reads: is." | TRUE | Floor 0: is 1.00. The two "is" are the same bit for bit |
| floors.2 talk, the lamps before it | TRUE | Causal mask. A lamp also looks at itself |
| floors.3 each one thinks alone | TRUE | MLP for each position |
| floors.4 "has been listening to the lamp called all" | TRUE | Strongest head on floors 1 to 7: 55 to 96 of 100. The mean head: 6 to 22 |
| floors.5 Chinese, "that one fits best", surround | TRUE | 包围 48.3, first. My run: it is first on floor 12 in 48 of 48 forms of the sentence, so it is not luck. Wiktionary: "to encircle; to surround" |
| floors.6 "Not one Chinese word went in." | TRUE | ASCII text |
| floors.6 "Gone" | TRUE BUT CAREFUL | See above. 包围 with 圍: 48.4 becomes 0.1 |
| floors.7 "That is a transformer." | TRUE | A sum without norms and the output. Fine |
| climb.1 "it picks an, then looks" | TRUE | A question to the viewer |
| climb.2 floor eight, floor twenty | TRUE | rael 31, called 99.1 |
| climb.3 to 5, twenty-eight, flicker, thirty-three, 98 | TRUE | 80, 22, 43, 8, 70, 67. The floors of the flicker are those of this sentence: in the 48 forms "island(s)" is first on floor 28 in 8, on floors 32 or 33 in 30 |
| climb.6 two floors up, an | TRUE | Floor 35: an 96.9, island 0.06 |
| climb.7 "It had the second word first." | TRUE BUT CAREFUL | "an" is at most 1.3 under floor 34. But on floor 25 the lens reads "a" first (52.2), before any island. The film jumps from 20 to 28. The tower in the turn must show that window. Safer: "It had the second word before the an." |
| turn.2 "Touch nothing else." | TRUE | One direction, one lamp, eight floors |
| turn.3 "lights island again. Nobody says a island. So: peninsula." | TRUE | Floors 32 and 33 of the next ride: island 80 and 78. Peninsula 28, first. Without the glass, "a" also leads to peninsula, so the article is the cause |
| turn.4 two hundred glasses, every time an | TRUE | 200 of 200, lowest 83.9. My harder tests: (1) words near in meaning (peninsula, coast, ocean, shore, lake, continent, isle, beach, bay, water, sea, land): an 86 to 91. (2) As much light taken out as with "island", along the other 200 words: 198 say an, the other 2 say "____". (3) The same amount in 50 random directions: 42 say an. So size is not the cause for the nouns |
| turn.5 | TRUE BUT CAREFUL | See above. My run on the 48 forms: 39 say an, the glass changes 38 |
| end.1 "Nobody built this in. One exercise, trillions of times." | TRUE | Card: pretraining, 36 trillion tokens |
| end.3 "It is not all it knows." | TRUE BUT CAREFUL | One later word. "holds" is the exact word, and the poster line can stay |

## Pictures

- Turn: the glass starts at floor 26 in the picture. Keep it there.
- Hook: floor 33 is the window where a cut changes nothing. It is still a true reading. Do not add a line that this window makes the "an".
