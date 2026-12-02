# The Dice Inside Every Answer

Lessons: decoding-strategies-greedy-beam-nucleus, decoding-algorithms

## Logline

Behind the glass of your screen somebody throws a heavy die against it, once for each word, and the model only loads the die.

## The surprise

The model never chooses a word. It gives a chance to each of 50,257 pieces of words, and then a random number picks. GPT-2 on this laptop, asked "Should I quit my job?", gives No 23% and Yes 19%. Always the largest one: "No. You can't quit your job. You can't quit your job. You can't quit your job.", without end. With a throw: "Yes. You can quit your job and have your own life." or "No. You can't quit your job. It's not an option. A simple life has no value." All of it is real output.

## The hook

First frame: a dark screen with your question on it, a cursor, and behind the glass something heavy with light in it that comes at you and turns. First sentence: "Should I quit my job?" The die hits the inside of the screen, and the face that lies on the glass is the answer: Yes. Then the same again: No. Strange: your screen has an other side, and there is an object on it with weight.

## Three worlds

1. The die on felt under a lamp, seen from above (the proposal of the catalog). It reads at once as a die. It breaks in two places: the face that a die falls on is hidden, and the text of an answer has no place to be.
2. A railway junction at night: each word a switch, two trains part. Good for the fork. Nothing is random in it, and temperature and the tail have no object.
3. **Behind the glass.** The screen is a window in a table. You are under the table. On the table there is dark blue felt, one lamp, and the die. It falls on the glass, you see the face that lies on the glass, and it leaves its word there. Chosen.

| Mechanism | Object |
| --- | --- |
| The text on your screen | What was pressed on the glass |
| The numbers of the model for the next word | The die: one flat for each word. Seen from the middle of the die, a flat takes up as much of the view as its word is likely (solid angle = probability, computed and asserted) |
| All words that could come | The light that comes out of the cut letters. While the die is in the air, all of them shine |
| The pick | The throw. A random number, and one face on the glass |
| One word after the other | One throw for each word. After each, the die is cut again, because the text is now longer |
| Greedy | No throw: the die is set down on its largest flat |
| Temperature | Heat. Scores divided by T. Cold: a coin with a heavy side. Hot: a ball, all flats as small as dust |
| The tail | The dust: 50,237 words on the back of the die |
| Top p | The fence: flats light up from the largest down until they hold nine tenths, the rest is shut |
| The same question, two answers | The die on its edge between Yes and No |

Where it broke, and the repair: on felt, the face that lands is hidden and prints backwards. On glass, seen from below, it is the one face that you see sharp, and it reads the right way round. From the other side, the words on the glass read backwards, as they must. If a real die of this shape is dropped with no spin on a floor with no bounce, it comes to rest on a flat as often as the solid angle of the flat says. The throws of the film are a rigid body that bounces: the word is drawn first, and the start of the throw is searched until the die ends on the word. A probability over one half has no flat that large, so cold dice are seen only where the mapping is a ratio of two faces (the coin, by its mass and not by its flats).

## The wrong belief, and when it breaks

Belief: the best machine always takes its best word. It breaks at 1:10, when we do that, and the screen fills with "You can't quit your job." Second belief: an answer is an opinion. It breaks on the edge.

## The turn

The die comes down in slow motion and lands on the edge between Yes and No. Silence. From below we read both faces, gold light left and cold light right. Then it falls both ways, and the screen is two screens. Two answers are written at the same time. Then the two screens get small, and there are a thousand of them, like the windows of a tower at night: a thousand answers of the same model to the same question, gold for Yes, cold for No.

## Shots

| # | Place | Subject and change | Camera and light | Lands on | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | Under the glass | Question, cursor, the die falls at us and lands on Yes | Straight up. Gold from the letters, cold room light from us | "Yes" | Air, a heavy blow on glass |
| 2 | Under the glass | The same, No | The same frame | "No" | The same blow, lower |
| 3 | Through the glass | Out on the other side: felt, lamp, the die | Through the letter, up and around | "something was thrown" | The room opens |
| 4 | Table | The die on the felt, the window with your words backwards | Slow push | "never see the throw" | Lamp hum |
| 5 | Table, close | A blank ball. Your question shines up. Flats are cut, each with a word and a number | Orbit, warm key | "No", "Yes", "If" | A stone on a wheel |
| 6 | Table | "It only loads the die." The die jumps to the glass | Low, follows | "throws" | A roll of drums, a blow |
| 7 | Under | Blows walk along the line: a sentence appears | Follows the line | each word | Blows as a beat |
| 8 | Under | Greedy: set down, set down, faster, the screen is full | Pull back | "And again" | A machine |
| 9 | Table, dark | Frost: the die thins to a coin. It lands on No each time | Side, cold | "a coin" | A coin that rings |
| 10 | Table | Red heat: the flats shrink, a ball | Side, its own light | "a ball" | A roar |
| 11 | Under | The ball rolls and leaves nonsense | | "any word" | |
| 12 | Under, dark | The back of the die: fifty thousand points of light, as in a planetarium. Near ones are words | Rise into the stars | "fifty thousand" | Silence, glass harmonica |
| 13 | Table | The fence: flats light from the largest, the number climbs to 90%, the stars go out, twenty faces | Orbit | "nine tenths" | Ticks, a lock |
| 14 | Under | The edge. Both ways. Two screens. A thousand | Still, then back and back | "one throw" | Nothing, then the blow, then all |
| 15 | Under | The last throw | Still | "It rolled again." | One blow |

## Numbers on screen

From data/gpt2.json, which data/gpt2.py makes with GPT-2 (124M) on this machine: the odds of the first word at T = 1 and at T = 0.8, 50,257, the twenty words that the fence keeps, the greedy text, the two answers with the odds of each word, the hot text, and the counts of a thousand answers. Shapes: lib/body.ts solves the heights of the flats and asserts the solid angles.

## Where would you scroll away?

- Shot 5, if it is a lecture on probability. So it is an object that is cut, 12 seconds, three numbers.
- Between the temperature and the fence: two knobs. So the first one is told as three shapes of one thing (coin, die, ball), and the second one starts with the most beautiful picture of the film.
- The two answers are text. So the voice is silent there and the music carries it.
