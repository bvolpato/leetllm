# How a Word Decides Where to Look

**Logline.** The word "it" means nothing on its own. It has a hundred lights to spend, and it becomes whatever it spends them on.

## The hook

First frame: the two letters "it", cut in a pale stone at night, as large as the frame. The dot of the i is a living light. The voice: "In ten seconds, a word will move inside your head." The light leaves the dot, jumps from stone to stone with each word of the sentence, and the last stone changes from "tired" to "wide". The viewer feels the word move from the animal to the street. Nobody can stop that jump in their own head, so the film has proved its point before it explains anything.

## Three worlds

1. **A theater.** Words on a stage with spotlights. A beam goes to one place, so a split of the budget is hard to see. And a beam between two words is the arc that everyone has drawn.
2. **A mirror.** The word "it" is a sign of one hundred mirror tiles. Each tile turns to one word and takes its color. The budget and the mix are exact, but a question and a label have no body in it.
3. **A stone circle at night.** Chosen. A word is a stone: it does not move, and it knows only the name that is cut in it. In the middle, pale and empty, stands "it". The dot of its i is the home of one hundred lights.

| Part of attention | In the picture | Exact because |
| --- | --- | --- |
| A word at its place | A stone with its name | 12 words are 12 stones. The marks of the model ([CLS], the full stop, [SEP]) are one low blank stone. [SEP] has 26 of its 29 lights. |
| Key | The label: a row of eight cuts under the name | The cuts are the key vector of the word in this head, in a basis of eight directions. Their products give the real scores (correlation 0.997). |
| Query | The question: a ring of light with a row of eight marks | The query vector of "it" in the same basis. |
| Dot product | Mark on mark: where they agree, the stone lights up | The brightness of each stone is its real score. |
| Softmax | One hundred lights, split | The count for each stone is its real weight, rounded so that the sum is 100. |
| Value | The color inside a stone | Gold for "The animal", azure for "the street", earth colors for the rest. |
| Output | The color that "it" takes | The sum of weight times color, in plain light. |
| Self-attention | Every stone sends its own hundred | The real row of each word. |
| Heads and layers | Other circles on the plain | 144 circles, each with the real weights of one of the 144 heads. |

Where the mapping breaks, and the fix: a light goes to one place only, so a share of 0.335 is 34 lights of a hundred. The question is asked of all stones at the same time, so the stones are in a circle and the ring reaches them together. A change of the last word changes what "it" asks, and also what the stones answer: by layer 7 every word has heard the new word. The new question on the old labels gives the street 52, and "it" with no view of the last word in layers 1 to 6 still gives the street 67. So the voice says that every stone has heard the new word.

## The turn

Silence. "You have only watched one word." Every stone lights its own hundred lights at the same moment, and the circle is full. Then the eye rises, and the plain is full of circles to the horizon, each with another pattern, under the Milky Way.

## What the viewer believes at first

"It listens to all the words." The fair plan is tried: eight lights for each stone. What comes back is mud. "A word that listens to everyone hears no one."

## Shots

| # | Scene | Place and subject | What changes | Camera | Light | Word | Sound |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | hook | "it" in stone, macro | The dot leaves the i | slow push | moon from behind, the dot | "move" | a breath, a wing |
| 2 | hook | Inside the circle | The light jumps from stone to stone with the voice | turn of 220 degrees, at eye level | the light | each word | a note for each stone |
| 3 | hook | The last stone | "tired" crumbles, "wide" is cut | still, near | letters glow | "change", "wide" | stone breaks |
| 4 | hook | Both gates and "it" | The light jumps from the animal to the street | wide, low | gold left, azure right | "jump" | whoosh, two tones |
| 5 | stakes | Sixty lights over the dark stones | 25 of 60 go out: 58% | slow rise | cold | "fifty-eight" | lights die |
| 6 | stones | The circle from above, down to "it" | Names come up, the dot fills | descent | moon | "twelve", "nothing else" | low bell |
| 7 | stones | From above | Lights go out evenly, come back, "it" is mud | top | white, then brown | "fair", "mud" | a dull chord |
| 8 | ask | "it" and the ring of light | The ring runs over the grass, stones answer | low, push | the ring | "every stone at once" | a deep ping |
| 9 | ask | The label of a stone | Marks of light on cut marks | near, three stones | marks | "agree", "disagree" | ticks, hum |
| 10 | split | From high, all 13 stones | The lights lie in heaps before their stones: 55, 10, 29 | slow arc | heaps | "fifty-five" | a swarm |
| 11 | mix | "it" | Gold pours in through the dot | push | gold | "pours" | warm chord |
| 12 | flip | The last stone, the ring, the wide | 85 cross to the street | pan with the swarm | azure | "eighty-five" | the swarm turns |
| 13 | turn | Every stone, then 144 circles | All at once, then the plain | rise of 60 m | all | "all of them" | silence, drop |
| 14 | end | "it", near | The last light comes home to the dot, then looks at you | push | one light | "so do you" | one note |

## Numbers

`data/attention.py` runs bert-base-uncased on both sentences. Layer 7, head 11. Tired: "The animal" 21 + 34 = 55, "the street" 4 + 6, the marks 29. Wide: "the street" 27 + 58 = 85. `lib/model.ts` asserts each number that the voice says.

## Read as an enemy

- "A row of carved words at night is a graveyard." The stones are megaliths, two pairs have lintels, and the noun with its article is a gate.
- "Eight marks is a diagram." It is 20 seconds, cut in stone, and it is the only part with the word key.
- "The numbers are a detail." Three are spoken: 58, 55 and 85. Each is a share of a hundred things that the viewer sees.
