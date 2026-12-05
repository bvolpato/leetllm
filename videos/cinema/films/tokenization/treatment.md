# AI Cannot Read

Lesson: tokenization-bpe-wordpiece-sentencepiece

## Logline

A model never gets your letters. It gets numbered pieces that somebody cut by counting, and the cut decides what it can see and what a language costs.

## The surprise

Qwen3-0.6B has `strawberry` as one piece, number 72,600. It repeats the word without an error, and spells it `s t e r r i n g r`. With the same characters as ten pieces, it spells it. In 20 other sets of examples, the score is 0 of 20 from one piece and 20 of 20 from letters (`data/hook.json`). Over 200 words: 81 and 198.

The second one is a letter that John Walter, who founded The Times, sent to Benjamin Franklin in May 1785. His type had the whole language in joined words. In six months, not half of it was used. So he kept the common words whole, and took the rare ones "by Syllables". That is the idea of subword pieces, in lead.

The third one: in a small case of our own, one letter in a hundred of the pile is enough. The Shan sentence falls from 657 pieces to 163, and the English one stays at 40.

## The hook

First frame: a hot slug lifts off a sheet of paper and has burnt `strawberry` into it. The paper reads, and the metal is mirrored, as type is. First sentence: "Here is a word this machine writes perfectly, and cannot spell." The paper is "writes perfectly". A stick of wrong letters, printed on a strip, is "cannot spell".

## Three worlds

1. **A mosaic workshop.** A tile cannot be asked for its left half. But it has no number, and nothing counted it.
2. **A locksmith.** Good for the wrong key. Nothing in it counts, and nothing in it costs.
3. **The printing house of 1785, by day.** Chosen, because it happened there.

| The mechanism | In the world | Exact because |
| --- | --- | --- |
| A token | One piece of metal: a mirrored face that prints for you, a number on its foot | `strawberry`, 72,600 |
| The vocabulary | A wall of holes | 151,669: 256 bytes, 151,387 joins, 26 added |
| What the model gets | The number on the foot | An id selects a row. The characters do not go in |
| A merge | The two pieces that stand side by side most often are cast as one | The real order: `e`+`r` is 6, `s`+`t` is 12, ` straw`+`berry` is 72,345 |
| The cut of a word | One slug, or ten sorts | The two prompts are the same text, and the cut differs, also in the eight examples before the word |
| A letter with no piece | Splinters | 144 of 232 letters are cut, and 142 of these have no piece of their own |
| Price | Each piece has one size, long word or splinter | Services charge for each token |
| Why a language costs more | Which pile was counted | 657 to 163 with one letter in a hundred |

Where it breaks: a compositor can see the face, and the model cannot. So the machine side of each picture is the foot. A splinter is a drawing of bytes: the part of the line that its bytes cover.

## What the viewer believes first, and when it breaks

- "It reads what I type": at "this is what comes out".
- "Then it is stupid": at "And it spells it".
- "At least everybody gets the same deal": at the turn.

## The turn

Article 1 in English: thirty-three pieces on the stone. Silence. The same article in Shan is set piece after piece, and the camera goes with it at the height of the table, past the edge of the frame: three hundred and seventy-six. It does not rise. Then the case is filled again: 657, every byte on its own. One letter in a hundred of the pile changes: 163. The English block beside it does not move: 40 and 40.

## Color and light

Furnace orange is casting and counting. Paper white, with the white of a window, is what a person reads. Lead grey is the machine. No blue.

## Poster

The slug over its own burn. Three words: IT GETS NUMBERS.

## Shots

| # | Scene | Subject and change | Camera | Lands on | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | hook | The slug lifts off its burn | Slow push, near | "perfectly" | Metal ticks, a hiss |
| 2 | hook | Nine wrong letters are printed, one by one | Follows the strip | "this is what comes out" | A blow for each |
| 3 | hook, pieces | The slug turns over: the face goes, the number on its foot comes | With the turn | "The number underneath" | A low turn of metal |
| 4 | pieces | The slug goes into its hole, and the wall of holes is on both sides of it, to the end of the room | Along the wall, at the height of the hole. It does not rise | "A hundred and fifty-one thousand" | Room tone opens |
| 5 | press | A tray of 256 pieces | Over the tray | "Every byte there is" | A tray is set down |
| 6 | press | e and r are cast as one, then s and t, then faster | Beside the mould | "E and R", "Six castings later" | A hammer |
| 7 | press | The ten joins of the word | With them | "seventy-two thousandth" | Strikes, one chord |
| 8 | times | A case of joined words, half of it dusty. The rare ones are broken into syllables | Along the case | "not half of it" | Dust, metal |
| 9 | times | A line of type from its feet: only numbers. Then the printed name | From below, then the paper | "numbers before him", "The Times" | A press |
| 10 | seam | One slug, then ten sorts. The proof reads | Still | "And it spells it" | One strike |
| 11 | bill | The turn, as above | At the height of the table, beside the last piece | "Three hundred and seventy-six" | Silence, then the first piece |
| 12 | bill | The case is filled again: 657, 163, and 40 beside them | At the height of the table | "A hundred and sixty-three" | A pour, a settle |
| 13 | end | The slug turns its face away. The number stays | Still | "numbers" | One note |

## Numbers on screen

`data/facts.json`: 72,600; 151,669; 256; joins 6, 12 and 72,345; 151,387; 81 and 198 of 200; 33 and 376; 657, 163, 40. The limits are in `sources.md`.
