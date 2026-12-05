# The Machine That Guesses One Word

**The idea.** A language model is trained on one exercise, the next word. But in this run it had the word after "an" before it had "an".

**The world.** A lighthouse that can say one word at a time, at night, in fog. Amber is a word that is said. Sea green, the green of old thick glass, is a word that is lit and not said. No moon and no blue.

| In the picture | What it is |
| --- | --- |
| 15 lamps on an iron hoop | The 15 tokens of "Land along the sea is a coast. Land with sea on all sides is" |
| 36 floors | The 36 layers of Qwen3-4B-Base |
| The brass mirrors and the cones of light | Attention on floor 2: the strongest look of the 32 heads of each lamp of the second sentence at an earlier lamp (`facts.talk`). The width of a cone is its weight. The peg is the causal mask |
| Glass bells | The MLP, for each lamp alone |
| The great lens, 471 by 322 facets | The output matrix: 151,662 facets for 151,669 pieces. The words are real pieces of the vocabulary (`data/pieces.py`), 304 of them, in a mixed order. Near the lens each one is in the frame one time. On the whole barrel they repeat, and nobody can read them there. 86%, 5% and 4% are from the run |
| The round pane that the hand takes out, with its rings and its words | The logit lens: the last norm and the output matrix on the state after a floor |
| The word on the wall, and beside each window | The first choice of the lens on that floor. How bright it is: its odds. In the turn and at the end the words that are not island lose color, and not light |
| The s of "islands" on floor 33 | islands 67 beside island 31 |
| The iron shutter between two lamps | "sides" cannot attend to "all". "ward" and 邊 tie on floor 12 |
| Another glass on the lamp | The direction of island and islands is projected out of one state, floors 26 to 33 |
| The shelf | The 200 nouns of `tower.py` (`data/nouns.json`), each on its tag. All 200 runs say "an" |
| 60 lamps | The 60 sentences of `data/breadth.json` in their order, each with a glass and its noun. 32 plates light. These 32 glasses go onto their lamps, and 29 plates go out. The lamp in front is the film's own sentence |
| The falling lamps and "to", "the", "shore" | `data/loop.json` |
| The train of hoops | Training. It is not data |
| The sea that goes down and the road | A figure for the word "peninsula". It is not data |

The numbers are in `data/facts.json`. `data/facts.py` checks them, and `lib/model.ts` checks what the pictures show. The film is about one machine and one sentence that was picked, and it says so. Known before: Anthropic, Tracing the thoughts of a large language model (2025), and Hanna and Ameisen, Latent Planning Emerges with Scale (2026, the same family of models). Name both in the text under the film.

`lib/NotoSerifSC-five.ttf` has five characters of Noto Serif SC (OFL).

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- The license of the font is in `lib/OFL-notoserifsc.txt`.
