# Storyboard

Script 10, the didactic rewrite. Times are from `timing.json` (voice af_heart, speed 1.0). `data/storyboard.py` writes this page and checks the labels. 1920 x 1080, sizes are the height of the type in px. The strip `1 words become numbers > 2 in each layer > 3 the next word` (44 px, at the top, from hook 5 to the end, the part that is now is lit) and the captions are not counted as words on the screen. In labels `·` is the dot of a token that starts with a space.

Film: 5:56.2 with the end card, the voice ends at 5:53.2, 716 words, 122 a minute with the rests.

**The rule of this script.** For each thing that moves or lights up there is a line `The words that name it`. The thing moves on these words, and nothing else moves then. If a move has no words here, leave it out.

**One meaning for each thing, all through.** Panel of lights = vector. Thin white frame = the vector of Robin. Amber beam = information from comedian. White beams = information from the other tokens. Fold and flash = feed-forward network. Hand of light = `if the model ended here`. Sign at the right = the guess, our question. Blade of dark = a cut. Amber bar = probability.

**No percent and no bar at the signs before token 6.** The signs show a word. The bars are explained at token 2 to token 4. At token 6 the bars grow at all signs, with the percents of the label list, and the voice says: half way, Hood had 99.5 percent. The other percent on the screen before that is 75 (the top sign).

**The set pieces of `setpieces.md` and their new words.** 1: numbers 0 `cut`, numbers 1 `own`, numbers 2 `lights`. 2: numbers 3 `first`, `added`. 3: layers 4 `attention`, layers 5 `amber`, layers 6 `added`. 4: layers 7 `looks`, layers 8 `add`, layers 9 `turn`. 5: layers 11 `go`, layers 12 `six`, layers 13 `eleven`. 6: cut 1 `cut`, cut 3 `Hood`. 7: cut 5 `Open`, cut 6 `any`. The test-two piece (6): cut 8 `switch`, cut 9 `sign`. 8: token 8 `again`. 9: scale 0 `large`.

**Not in the film any more:** the percents of the signs, the ten articles (3 and 42 of 100), 49,920 and ten million, the paper of 2017. See `sources.md` and `under.md`.

**The set.** An empty airfield, October, after rain. A long pale foundation with 1,024 numbered marks (GPT-2 has 1,024 places). On it an open tower: twelve floors of dark graphite, level 0 is the ground. A token is a block with raised red letters on its mark. Over it stands its column. On each level the column carries its vector: the row of 768 cells, folded into 24 lines of 32, warm plus, cool minus, brighter is larger (`panes.json`; the brightness scale is the 99th percentile of its own level, `paneScale` in `facts.json`). One cell is opened with digits, all through the film: the third number of Robin (0.23, 0.13, 0.36, 0.55, -0.11, 0.80).

**Straight on for the numbers.** From numbers 0 to 3, and from layers 4 to 10, the camera stands straight on to ONE level and FIVE columns and does not drift. The sum stands at the right of column 5. All digits 56 px or more.

**Light.** Evening: the line of sunlight climbs the tower while we climb (ground blue in question one, we reach the gold at floor 9, the roof has the last light in question three). Blue hour for the loop, night for the scale, a frost morning for the recap, sun from the other side.

**Rule for the director:** the largest and brightest thing is what the sentence says. The state of a step stays until the next state is there. The film never says or shows that the model thinks of Hood: the sign is our question.

## The riddle (0:00.1 to 0:46.1, 87 words, 113 a minute)

### hook 0, 0:00.1 to 0:06.1

> A small AI model gets a sentence: Everyone loves the comedian Robin.

- **On the screen:** `Everyone ·loves ·the ·comedian ·Robin` (96 px, 0:02.7 to 0:17.6); `AI model: GPT-2 (2019)` (48 px, 0:00.1 to 0:08.6).
- **Who does what to what:** A small AI model gets a sentence of five words.
- **What moves:** First frame: macro, the block ·Robin on mark 5 of a pale concrete foundation, raised red letters, a hand in a work glove still on it. On `Everyone` the camera is out far enough for five blocks on the marks 1 to 5. Each block lights on its word.
- **The words that name it:** five blocks of text: `gets a sentence`.
- **Camera:** Macro on ·Robin, then straight back to all five blocks.
- **Light:** Blue shade of an October evening at the ground. High up, a line of gold on the slabs.
- **Sound:** Wind. Glove on stone, then a ceramic click for each word. Theme, three low tones.
- **The viewer knows:** A model gets a sentence. Its last word is Robin.

### hook 1, 0:06.1 to 0:14.6

> The last word is Robin. What comes next? Hood? Williams?

- **On the screen:** `?` (200 px, 0:08.6 to 0:15.9); `·Hood ?` (96 px, 0:10.5 to 0:15.9); `·Williams ?` (96 px, 0:12.0 to 0:15.9).
- **Who does what to what:** The viewer is asked: what comes after Robin?
- **What moves:** On `last` only ·Robin is lit. On `What` mark 6 behind it lights, empty, with a question mark. On `Hood` and `Williams` the two blocks hang over it, one left, one right, thin as glass. Nothing moves for 1.6 s.
- **The words that name it:** the empty mark: `What comes next?`; the two glass blocks: `Hood? Williams?`.
- **Camera:** Still.
- **Light:** The empty mark is the brightest.
- **Sound:** The pulse stops. Two tones, one for each name.
- **The viewer knows:** I guess one of the two.

### hook 2, 0:14.6 to 0:24.5

> The model writes: Williams. But stop half way and read it the same way. The guess is Hood. Robin Hood.

- **On the screen:** `·Williams` (96 px, 0:15.9 to 0:18.1); `stop half way` (64 px, 0:17.6 to 0:24.7); `guess: ·Hood` (110 px, 0:21.2 to 0:27.4).
- **Who does what to what:** The model writes Williams. If it is stopped half way, its guess is Hood.
- **What moves:** On `Williams` the glass block ·Hood goes out, ·Williams becomes solid and falls on mark 6. On `stop` the camera rises on the fifth column past six dark floors, and a flat hand of light lies over the sixth: all above it goes dark. On `Hood` the sign at the right edge of this floor turns: `·Hood`. No percent and no bar.
- **The words that name it:** the falling block: `The model writes: Williams`; the hand of light: `stop the model half way`; the sign: `its guess is Hood`.
- **Camera:** Up along the column, stops straight on at floor 6.
- **Light:** The line of sunlight is still over floor 6.
- **Sound:** A click on the mark, a low tone for each floor, then it stops. On `Hood` the mystery theme, one note is wrong.
- **The viewer knows:** Half way the guess is another word.

### hook 3, 0:24.5 to 0:31.1

> How does Hood become Williams? With a transformer: the letter T in ChatGPT.

- **On the screen:** `Hood → Williams?` (84 px, 0:24.7 to 0:28.5); `TRANSFORMER` (200 px, 0:27.4 to 0:32.6); `ChatGPT` (160 px, 0:29.3 to 0:32.6).
- **Who does what to what:** The question of the film, and the name of the answer.
- **What moves:** The sign ·Hood and the block ·Williams in one frame, an arrow of light between them with a question mark. On `transformer` the letters TRANSFORMER rise along the foundation, on `letter T` its first letter lights, on `ChatGPT` the word stands over it, and its T is the same letter.
- **The words that name it:** the arrow: `How does Hood become Williams?`; the letters: `a transformer: the letter T in ChatGPT`.
- **Camera:** Back and down to a low, wide view.
- **Light:** The top two slabs are gold, the rest is blue.
- **Sound:** Thud of the letters, soft pulse starts.
- **The viewer knows:** The topic is the transformer.

### hook 4, 0:31.1 to 0:36.3

> Think of a transformer as a tower. Each floor is called a layer.

- **On the screen:** `layer = one floor` (72 px, 0:34.6 to 0:36.7).
- **Who does what to what:** A transformer is like a tower, and each floor is called a layer. (The one comparison of the film.)
- **What moves:** The whole tower: twelve open floors of graphite, five columns, all dark. On `floor` one floor lights at its edge, on `layer` all twelve light, from the bottom up, with their numbers 1 to 12.
- **The words that name it:** the tower: `Think of a transformer as a tower`; the edges: `Each floor is called a layer`.
- **Camera:** Wide, the tower fills the height, then still.
- **Light:** Dusk, the edges are the light.
- **Sound:** Twelve low tones, going up.
- **The viewer knows:** Layer is the name of a floor.

### hook 5, 0:36.3 to 0:46.1

> Three questions. How do words become numbers? What happens in each layer? How does the next word come out?

- **On the screen:** `1 words become numbers` (64 px, 0:38.9 to 0:48.7); `2 in each layer` (64 px, 0:41.2 to 0:48.7); `3 the next word` (64 px, 0:43.6 to 0:48.7).
- **Who does what to what:** The road map: three questions.
- **What moves:** Three places of the tower light on their question: the foundation (1), the floors (2), the roof (3). Then the three labels shrink and go up into the strip, which stays to the end (44 px): `1 words become numbers > 2 in each layer > 3 the next word`.
- **The words that name it:** the three lights: the three questions.
- **Camera:** Still, the whole tower.
- **Light:** One light goes up: foot, floors, roof.
- **Sound:** Three tones that rise.
- **The viewer knows:** I know what comes, and where in the tower.

## Question one: how words become numbers (0:46.5 to 1:27.3, 90 words, 132 a minute)

### numbers 0, 0:46.5 to 0:55.2

> Question one. The sentence is cut into pieces, called tokens. Here, each word is one token.

- **On the screen:** `token: a piece of text` (64 px, 0:50.6 to 0:57.2); `dot = a space in front` (44 px, 0:52.1 to 0:57.2); `Everyone | ·loves | ·the | ·comedian | ·Robin` (96 px, 0:49.3 to 0:57.2).
- **Who does what to what:** The sentence is cut into five tokens.
- **What moves:** SET PIECE 1. The sentence hangs as one long block of wet stone over the foundation. On `cut` it falls and breaks into five, on the marks 1 to 5. On `word` the five light one after the other. The strip is at 1.
- **The words that name it:** the falling block: `The sentence`; the break: `is cut into pieces, called tokens`.
- **Camera:** Straight on, table scale, five blocks across the frame.
- **Light:** Blue shade, a little light through the gaps.
- **Sound:** A fall, four cracks of stone.
- **The viewer knows:** A token is a piece of text. Here five.

### numbers 1, 0:55.2 to 1:05.2

> Each token has its own list of 768 numbers, learned in training from text. This number for Robin is 0.23.

- **On the screen:** `768 numbers` (84 px, 0:57.2 to 1:10.2); `Robin  0.23` (72 px, 1:03.0 to 1:27.7).
- **Who does what to what:** Each token has its own list of 768 numbers. The list was learned in training.
- **What moves:** On `own list` a dark panel rises out of the ground behind each block, five panels. On `This one` the third number of the panel of Robin comes forward as a tile with its digits: `0.23`. The voice says it in the same moment, so that the glowing bar has its name.
- **The words that name it:** the rising panels: `Each token has its own list of 768 numbers`; the tile: `This one is 0.23`.
- **Camera:** Straight on. A small push to the panel of Robin for the digits.
- **Light:** The panels are dark, the tile gives light.
- **Sound:** A slide of metal, one tick.
- **The viewer knows:** Each token has a list of numbers.

### numbers 2, 1:05.2 to 1:11.8

> These lights are the list: one light for each number. Such a list is called a vector.

- **On the screen:** `vector: a list of numbers` (72 px, 1:10.2 to 1:15.9).
- **Who does what to what:** The lights are the list. The name of such a list is vector.
- **What moves:** On `lights` the 768 cells of each panel ignite, row by row, from the bottom up (24 rows of 32, the real values of the token table, warm for plus, cool for minus, brighter is larger). On `one light` the cell of the tile blinks. On `vector` the five panels get a thin frame and the name.
- **The words that name it:** the lights: `These lights are the list: one light for each number`; the frame: `called a vector`.
- **Camera:** Straight on, all five panels.
- **Light:** The panels light the wet concrete.
- **Sound:** A run of 24 rising ticks, one tail.
- **The viewer knows:** The panel of lights IS the vector.

### numbers 3, 1:11.8 to 1:22.9

> Each place also has a list: first, second, third. It is added to the vector, number by number. So each vector says: which token, and where.

- **On the screen:** `+ place 0.13` (72 px, 1:15.9 to 1:27.7); `= which token, and where` (72 px, 1:20.6 to 1:27.7).
- **Who does what to what:** Each place has a list. It is added to the vector.
- **What moves:** SET PIECE 2. On `first, second, third` a wave of light comes along the runway and lights the marks 1, 2, 3, then 4 and 5: a thin panel of light stands on each mark, the list of this place. On `added` the thin panels melt into the vectors behind them (the real lists of the places 1 to 5 and their sums). On `number by number` the cells of the place go into the cells behind them one after the other, 768 in 1.5 s. At Robin the cell of the place slides into the cell of the tile (its number changes; no digits here: the sum comes at layers 10).
- **The words that name it:** the wave and the thin panels: `Each place also has a list: first, second, third`; the cells that go in: `It is added to the vector, number by number`.
- **Camera:** Straight on, the column of Robin at the left.
- **Light:** The wave is the brightest, then the panels.
- **Sound:** A long rush that comes near, five clicks, one low melt, a stamp.
- **The viewer knows:** The vector says which token it is and where it stands.

### numbers 4, 1:22.9 to 1:27.3

> Now we have five vectors, at the foot of the tower.

- **On the screen:** `5 tokens, 5 vectors` (72 px, 1:23.8 to 1:30.3).
- **Who does what to what:** RESULT: five vectors, at the foot of the tower. They go up later, at layers 4.
- **What moves:** The five panels stand at the foot of the tower under their columns. On `five` they light together, 1, 2, 3, 4, 5. Nothing else moves. At the right edge the empty tower.
- **The words that name it:** the five lit panels: `Now we have five vectors, at the foot of the tower`.
- **Camera:** Straight on, all five panels, the foot of the tower.
- **Light:** The panels are the light.
- **Sound:** Five soft ticks.
- **The viewer knows:** What we have: five vectors. They have not moved.

## Question two: what happens in each layer (1:27.7 to 3:10.3, 216 words, 126 a minute)

### layers 0, 1:27.7 to 1:35.3

> Question two. We follow the last vector, the vector of Robin: the next word comes after it.

- **On the screen:** `vector of Robin` (64 px, 1:31.8 to 1:36.9).
- **Who does what to what:** Question two. We follow one of the five vectors.
- **What moves:** The strip goes to 2. The five vectors at the ground. On `last` four go down to half, the fifth, over the block ·Robin, keeps its light and gets a thin white frame. It keeps this frame to the end of the film: the hero.
- **The words that name it:** the frame: `We follow the last vector, the vector of Robin`; the arrow to the empty next mark: `the next word comes after it`.
- **Camera:** Straight on, the ground and the foot of floor 1.
- **Light:** Only the vector of Robin is bright.
- **Sound:** One warm tone, the tone of Robin from now on.
- **The viewer knows:** I follow the vector of Robin.

### layers 1, 1:35.3 to 1:39.6

> We ask: if the model ended here, which word comes next?

- **On the screen:** `if the model ended here:` (56 px, 1:36.3 to 3:17.0); `next word?` (72 px, 1:37.5 to 1:44.9).
- **Who does what to what:** We ask the vector a question. (We, and not the model.)
- **What moves:** The label stands over the sign and stays there to cut 0 (K1 of the fact check). The flat hand of light of the hook lies over the ground: here it ends. On `which word` a rail of light goes from the vector of Robin to the right edge, to an empty sign.
- **The words that name it:** the hand of light: `if the model ended here`; the rail: `We ask`.
- **Camera:** A little to the right, vector and sign in one frame.
- **Light:** The rail is amber.
- **Sound:** A soft pull, then nothing.
- **The viewer knows:** The same question as in the hook: stop here, which word?

### layers 2, 1:39.6 to 1:43.8

> The sign shows its guess; question three explains how.

- **On the screen:** no new label.
- **Who does what to what:** The sign shows the guess. How it is asked is shown later.
- **What moves:** On `sign` the empty sign lights at its frame and swings a little. On `question three` part 3 of the strip and the roof light for a moment.
- **The words that name it:** the sign: `The sign shows its guess`; the roof: `question three explains how`.
- **Camera:** The same frame, on `question` a short look up to the roof and back.
- **Light:** Sign, then roof, then sign.
- **Sound:** A small metal swing. The third tone of the road map.
- **The viewer knows:** A sign is an answer to our question. How comes at the roof.

### layers 3, 1:43.8 to 1:52.4

> On the ground, the guess is Robin. The vector holds only its own token and place. It needs the others.

- **On the screen:** `·Robin` (110 px, 1:44.9 to 1:53.3); `only its own token + place` (64 px, 1:47.5 to 1:53.3).
- **Who does what to what:** At the ground the guess is Robin, because the vector holds only its own token and place.
- **What moves:** On `guess` the sign turns: `·Robin`. On `only` a thin fence of light stands around each of the five vectors: nothing goes between them. On `others` the fence of Robin opens to the left, and the four others come back to full light.
- **The words that name it:** the turning sign: `On the ground, the guess is Robin`; the fence: `holds only its own token and place`; the open fence: `It needs the others`.
- **Camera:** Straight on.
- **Light:** The fences are white, the sign is amber.
- **Sound:** The tone of Robin, then a dry knock.
- **The viewer knows:** Nothing of the sentence is in this vector yet. So it needs the others.

### layers 4, 1:52.4 to 2:01.3

> All five vectors go up into layer one. First, attention: a token takes information from earlier tokens.

- **On the screen:** `layer 1` (56 px, 1:54.2 to 2:50.9); `attention` (96 px, 1:56.3 to 2:17.1).
- **Who does what to what:** All five vectors go up into layer one. There, attention is the first thing.
- **What moves:** SET PIECE 3 begins. On `go up` all five rise to floor 1, and the hand of light goes with them and lies over slab 1. On `attention` beams strike like welding arcs: from each column to the columns at its right (the earlier token gives, the later one takes, and each also from itself), sparks fall on wet steel. On `information` light runs along the beams. No beam goes to a token that is earlier than its start.
- **The words that name it:** the rise: `All five vectors go up into layer one`; the beams: `a token takes information from earlier tokens`.
- **Camera:** Up with the vectors, then straight on to ONE floor. Holds to layers 9.
- **Light:** The beams are the light.
- **Sound:** Five soft lifts, arc strikes, sizzle.
- **The viewer knows:** In a layer, tokens take information from earlier tokens. This is attention.

### layers 5, 2:01.3 to 2:08.5

> Robin takes information from each of them. The amber beam carries it from comedian to Robin.

- **On the screen:** `information from comedian` (64 px, 2:04.7 to 2:11.9).
- **Who does what to what:** Robin takes information from each earlier token. The amber beam carries it from comedian to Robin.
- **What moves:** On `each` only the beams that end at Robin stay, as wide as the real numbers of layer 1 (Everyone 20, loves 9, the 11, comedian 21, itself 39 of 100, no digits). On `amber` the one from comedian burns amber, and amber grains run in it, from ·comedian to ·Robin. It is the only amber beam in the film from here on.
- **The words that name it:** the white beams: `Robin takes information from each of them`; the amber beam: `The amber beam carries it from comedian to Robin`.
- **Camera:** Straight on, a small push toward ·comedian and ·Robin.
- **Light:** The amber beam is the brightest.
- **Sound:** One warm hum that travels from left to right.
- **The viewer knows:** What moves: information. From comedian to Robin.

### layers 6, 2:08.5 to 2:17.1

> What Robin takes is added to its vector. A little of comedian is in it now. The guess is still Robin.

- **On the screen:** `+ total attention  0.55` (72 px, 2:09.8 to 2:50.9); `a little of comedian` (64 px, 2:11.9 to 2:18.0); `·Robin` (96 px, 2:14.6 to 2:37.2).
- **Who does what to what:** What Robin takes is added to its vector. A little of comedian is in it now. The guess is still Robin.
- **What moves:** On `added` the light of the beams runs into the panel of Robin, its cells change (the real sum), the tile `+ attention 0.55` stamps itself under the sum at the right. On `little` an amber shimmer goes one time over the panel. On `guess` the hand of light asks again and the sign shows `·Robin`, under `if the model ended here:`.
- **The words that name it:** the light that runs in: `What Robin takes is added to its vector`; the shimmer: `A little of comedian is in it now`; the sign: `The guess is still Robin`.
- **Camera:** Straight on, the sum at the right of column 5.
- **Light:** The panel takes the light of the beams.
- **Sound:** A pour, a stamp, then the tone of Robin.
- **The viewer knows:** RESULT of attention: a little of comedian is in the vector, and the guess is the same.

### layers 7, 2:17.1 to 2:22.3

> Second, the feed-forward network. It looks at no other token.

- **On the screen:** `feed-forward network` (96 px, 2:18.0 to 2:22.9).
- **Who does what to what:** The second thing is the feed-forward network. It looks at no other token.
- **What moves:** SET PIECE 4. The beams go out, one after the other. On `looks` dark walls come down between the five panels: each stands alone, in its own box.
- **The words that name it:** the walls: `It looks at no other token`.
- **Camera:** The same frame.
- **Light:** The five panels, each in its own box.
- **Sound:** Metal, five walls at one time.
- **The viewer knows:** The second kind of work: no exchange between tokens.

### layers 8, 2:22.3 to 2:33.0

> Think of 3,072 learned rules. Each checks a pattern. The better the vector fits it, the more of that rule’s change we add.

- **On the screen:** `3,072 learned rules` (72 px, 2:22.9 to 2:26.4); `pattern to match` (54 px, 2:26.4 to 2:30.5); `change to add` (54 px, 2:26.4 to 2:30.5); `+ feed-forward network  -0.11` (72 px, 2:31.0 to 2:50.9).
- **Who does what to what:** Think of 3,072 learned rules. Each says: the better the fit, the more of the change we add.
- **What moves:** One of the 3,072 lamps opens into two cards. The left card shows the pattern to match. It moves over Robin’s vector. The right card lights up and adds a scaled change.
- **The words that name it:** the lamps: `3,072 learned rules`; the two cards: `the better the fit, the more of the change we add`.
- **Camera:** The wall, then close on one lamp, then the panel.
- **Light:** The wall is dark, one lamp is lit.
- **Sound:** 3,072 soft ticks in one rush, a click, a pour.
- **The viewer knows:** A rule: fits this, so add that. There are 3,072 of them.

### layers 9, 2:33.0 to 2:40.9

> 814 rules fit the vector of Robin. Together, they turn the sign: Hood.

- **On the screen:** `814 of 3,072 rules fit` (64 px, 2:33.3 to 2:37.2); `·Hood` (130 px, 2:37.7 to 2:58.8).
- **Who does what to what:** 814 rules fit the vector of Robin. Together, they turn the sign: Hood.
- **What moves:** On `814` the lamps that fit Robin light up on the wall: 814 of them, at their true places (`patterns.json`, index list). On `Together` all their second lists pour into the panel of Robin at one time, its cells change (the true result), and the sign turns under `if the model ended here:`; on `Hood` it stands: `·Hood`. 1.4 s of rest.
- **The words that name it:** the lit lamps: `814 rules fit the vector of Robin`; the turning sign: `they turn the sign: Hood`.
- **Camera:** The wall, then the sign.
- **Light:** 814 lit lamps, then only the sign.
- **Sound:** A rush of small ticks, the wrong note of the theme.
- **The viewer knows:** RESULT of layer one: the guess is Hood. The rules that fit Robin made it.

### layers 10, 2:40.9 to 2:50.9

> Look at one light of the new vector. Its number is a sum of four: token, plus place, plus attention, plus feed-forward network.

- **On the screen:** `Robin  0.23` (72 px, 2:45.5 to 2:50.9); `+ place 5  0.13` (72 px, 2:46.4 to 2:50.9); `= 0.80` (84 px, 2:48.7 to 2:52.4).
- **Who does what to what:** One light of the new vector. Its number is a sum of four: token, plus place, plus attention, plus feed-forward network.
- **What moves:** On `one light` one cell of the panel of Robin comes to the front, large (the third number), all other 767 stay dim. The four tiles at the right light on their words: 0.23, +0.13, +0.55, -0.11. On `network` they fall together into the one cell: 0.80. 1.6 s of rest: the viewer adds.
- **The words that name it:** the one cell: `Look at one light of the new vector`; the four tiles: `token, plus place, plus attention, plus feed-forward network`; the cell that gets 0.80: `Its number is a sum of four`.
- **Camera:** The cell and the four tiles share the frame.
- **Light:** One cell, four tiles, nothing else.
- **Sound:** Four ticks and a chord.
- **The viewer knows:** I added it myself. Each layer adds to the vector.

### layers 11, 2:50.9 to 2:58.2

> All five new vectors go up into layer two. The same two steps, with other learned numbers.

- **On the screen:** `layer 2: other learned numbers` (64 px, 2:55.8 to 2:59.1).
- **Who does what to what:** CARRY-OVER: all five new vectors go up into layer two. There, the same two steps, with other learned numbers.
- **What moves:** SET PIECE 5 begins. On `go up` the tile locks into the panel, and all five panels rise to floor 2. On `same two steps` beams, then folds, at double speed. On `other` the grain in floor 2 is another pattern than in floor 1.
- **The words that name it:** the rise: `All five new vectors go up into layer two`; beams and folds: `The same two steps`; the grain: `with other learned numbers`.
- **Camera:** Out, and up with the vectors.
- **Light:** Floor 2 lights, floor 1 keeps a glow.
- **Sound:** Lift, arc, fold, flash: four sounds in 2 s.
- **The viewer knows:** What goes up: the new vectors. What is the same: two steps. What is new: the numbers.

### layers 12, 2:58.2 to 3:01.6

> Layer six, half way: still Hood.

- **On the screen:** `layer 6: ·Hood` (96 px, 2:58.8 to 3:02.0).
- **Who does what to what:** At layer six, half way, the guess is still Hood: the Hood of the hook.
- **What moves:** The climb, floor after floor ignites, the sign turns on each: 2 Hood, 3 Hood, 4 Hood, 5 Hood, 6 Hood, each under `if the model ended here:`. On `half way` the hand of light lies over floor 6, the same picture as in hook 2.
- **The words that name it:** the climbing vectors and signs: `Layer six`; the hand of light: `half way`.
- **Camera:** Straight on to the right edge of the tower, rises with the signs, stops at 6.
- **Light:** We rise to the line of sunlight.
- **Sound:** One low tone for each floor, always the same.
- **The viewer knows:** This is where the hook stopped.

### layers 13, 3:01.6 to 3:10.3

> The vectors go on up. Layer eleven: Williams. Layer twelve, the top: Williams.

- **On the screen:** `layer 11: ·Williams` (96 px, 3:04.3 to 3:17.0); `layer 12: ·Williams` (110 px, 3:06.9 to 3:17.0).
- **Who does what to what:** The vectors go on up. Layer eleven: Williams. Layer twelve, the top: Williams.
- **What moves:** The hand lifts, the climb goes on, faster than the camera: 7, 8, 9, 10 Hood. 0.5 s of silence. On `eleven` the sign turns gold: `·Williams`, on `twelve` again. Then the camera goes back: all thirteen signs in one column under `if the model ended here:`, one Robin, ten times Hood, two times Williams. Hold for 1.4 s and through `But why Williams`.
- **The words that name it:** the climb: `The vectors go on up`; the gold signs: `Layer eleven: Williams. Layer twelve, the top: Williams`.
- **Camera:** Rises, then straight back until the whole right edge is in the frame.
- **Light:** From floor 9 on we are in the last gold sun.
- **Sound:** Faster and faster, silence of 0.5 s, the right note, two times.
- **The viewer knows:** RESULT of question two: at the top the guess is Williams.

## Two tests (3:10.7 to 4:11.9, 112 words, 110 a minute)

### cut 0, 3:10.7 to 3:18.7

> But why Williams, and not Hood? We tried about 330 sentences and show this one, in two tests.

- **On the screen:** `about 330 sentences tried` (56 px, 3:14.0 to 3:20.8); `2 tests: why Williams?` (72 px, 3:17.0 to 3:20.8).
- **Who does what to what:** Why Williams? We tried about 330 sentences and show this one, in two tests.
- **What moves:** The column of thirteen signs, the last two gold. On `tried` rows of about 330 small blocks of text light on the grass at the foot of the tower (the sentences that were tried), and the block of our sentence stands in front of them, lit. On `two tests` two small lights stand at the foot.
- **The words that name it:** the signs: `why Williams, and not Hood?`; the rows of blocks: `We tried about 330 sentences and show this one`; the lights: `two tests`.
- **Camera:** From the top sign back to the whole tower, low at the end.
- **Light:** Dusk: the sun has left all floors but the roof.
- **Sound:** The theme, as a question. Two ticks.
- **The viewer knows:** A question, one of about 330 sentences, two tests.

### cut 1, 3:18.7 to 3:29.7

> Test one. We cut the beam from comedian to Robin, in all twelve layers. Every other link stays open. Later shares can change.

- **On the screen:** `test 1: no beam from comedian` (64 px, 3:20.8 to 3:33.7).
- **Who does what to what:** Test one: the beam from comedian to Robin is cut in all twelve layers. Every other link stays open. Later shares can change.
- **What moves:** SET PIECE 6. On `cut` a blade of dark falls between ·comedian and ·Robin, through all twelve floors: each amber beam breaks with sparks. On `stays` the white beams light on all floors. The signs go blank.
- **The words that name it:** the blade: `We cut the beam from comedian to Robin, in all twelve layers`; the white beams: `Every other link stays open. Later shares can change`.
- **Camera:** One floor, then back to the whole height.
- **Light:** The tower flickers.
- **Sound:** A long fall, twelve breaks.
- **The viewer knows:** One thing is changed: this beam.

### cut 2, 3:29.7 to 3:33.4

> What does the top sign say now?

- **On the screen:** `?` (200 px, 3:30.0 to 3:33.7).
- **Who does what to what:** The viewer is asked: what does the top sign say now?
- **What moves:** The sign at layer 12 is blank, with a question mark. Nothing moves for 1.6 s.
- **The words that name it:** the blank sign: `What does the top sign say now?`.
- **Camera:** Still, close on the top sign.
- **Light:** Only the top sign.
- **Sound:** The pulse stops. Silence of 0.8 s before the answer.
- **The viewer knows:** I guess.

### cut 3, 3:33.4 to 3:35.8

> Hood.

- **On the screen:** `without comedian: ·Hood` (110 px, 3:33.7 to 3:37.0).
- **Who does what to what:** The answer: Hood.
- **What moves:** The top sign falls back to `·Hood`. Under it, from the top down, all signs are Hood, the ground is Robin.
- **The words that name it:** the turning sign: `Hood`.
- **Camera:** From the top sign a little back.
- **Light:** The column is the only amber in the blue.
- **Sound:** The hit, the wrong note.
- **The viewer knows:** Without this beam: Hood.

### cut 4, 3:35.8 to 3:39.9

> Cut the beam from any other word: Williams.

- **On the screen:** `without Everyone, loves or the: ·Williams` (64 px, 3:37.0 to 3:40.6).
- **Who does what to what:** The control: a cut of the beam from any other word changes nothing at the top.
- **What moves:** The blade lifts from ·comedian. It falls before ·Everyone, lifts, before ·loves, lifts, before ·the: each time the top sign is `·Williams`. Three dry falls in 2 s.
- **The words that name it:** the three falls: `Cut the beam from any other word`; the sign: `Williams`.
- **Camera:** Still, the whole tower, the top sign in the frame.
- **Light:** The same.
- **Sound:** Three falls, three times the right note.
- **The viewer knows:** It is this word.

### cut 5, 3:39.9 to 3:46.8

> Back to comedian, all twelve cut. Open only one layer: still Hood.

- **On the screen:** `1 beam open, 11 cut` (64 px, 3:43.1 to 3:47.0); `·Hood` (110 px, 3:44.8 to 3:47.0).
- **Who does what to what:** Back to comedian, all twelve cut. Open only one layer: still Hood.
- **What moves:** SET PIECE 7. The blade stands before ·comedian again: all twelve amber beams are dark, one clap on `twelve`. On `Open` one door opens in the blade: one amber beam goes through, and the open door jumps through the twelve floors, one after the other: the top sign says `·Hood` all twelve times, fast, and then stands still on `still Hood`. 1.2 s of rest.
- **The words that name it:** the cut beams: `all twelve cut`; the open door with its beam: `Open only one layer`; the sign: `still Hood`.
- **Camera:** Close: the floor of the open beam is always in the frame.
- **Light:** Only the open floor has its amber beam.
- **Sound:** A clap, twelve dry clicks on the wrong note.
- **The viewer knows:** One layer is not enough.

### cut 6, 3:46.8 to 3:51.5

> Restore that beam in any six layers: Williams.

- **On the screen:** `6 beams open, any 6 layers: ·Williams` (72 px, 3:48.0 to 3:51.7).
- **Who does what to what:** Restore that beam in any six layers: Williams.
- **What moves:** On `six` the sign goes blank, six doors open, the set of six changes again and again (all 924 sets, no counter), faster and faster, until it clicks: the top sign is gold, `·Williams`. 1.2 s of rest.
- **The words that name it:** the six doors: `In any six`; the sign: `Williams`.
- **Camera:** The same.
- **Light:** Six amber beams.
- **Sound:** A run of clicks, one heavy click.
- **The viewer knows:** Several times are enough.

### cut 7, 3:51.5 to 3:56.1

> So attention brings comedian to Robin, layer after layer.

- **On the screen:** `layer after layer` (84 px, 3:54.4 to 3:56.5).
- **Who does what to what:** So attention brings comedian to Robin, layer after layer.
- **What moves:** On `attention` all doors open, the amber beam lights on all twelve floors, from the bottom up, as wide as its real weight (21, 13, 21, 19, 22, 8, 8, 4, 6, 7, 3, 5).
- **The words that name it:** the twelve beams: `attention brings comedian to Robin, layer after layer`.
- **Camera:** The same, still.
- **Light:** Twelve amber beams of twelve widths.
- **Sound:** Full chord.
- **The viewer knows:** RESULT of test one: comedian comes to Robin again and again, and this makes Williams.

### cut 8, 3:56.1 to 4:05.1

> Test two. The beams stay. We switch off the feed-forward network for Robin, in all twelve layers.

- **On the screen:** `test 2: no feed-forward network (Robin, all 12 layers)` (56 px, 4:00.1 to 4:05.5).
- **Who does what to what:** Test two. The beams stay. We switch off the feed-forward network for Robin, in all twelve layers.
- **What moves:** On `Test two` the whole tower in one wide frame with its beams lit. On `stay` the beams glow on all floors. On `switch off` the wall of lamps at Robin goes black on floor 1, then 2, then 3, up to 12, one after the other: twelve walls, twelve dull knocks (the other four columns keep their walls). Each wall of lamps is the same object as at layers 8. The panel of Robin goes past its black wall, not into it, and keeps its light. The sign is blank.
- **The words that name it:** the beams: `The beams stay`; the black walls: `We switch off the feed-forward network for Robin, in all twelve layers`.
- **Camera:** The same wide view, still, close enough to see the walls.
- **Light:** Only the walls of the fifth column are black.
- **Sound:** Twelve dull knocks.
- **The viewer knows:** One other thing is changed: the feed-forward network, for Robin only.

### cut 9, 4:05.1 to 4:08.6

> The sign says: we.

- **On the screen:** `·we` (130 px, 4:06.4 to 4:10.1).
- **Who does what to what:** The sign says: we.
- **What moves:** On `sign` the top sign lights, on `we` it stands: `·we`, small and grey, no name. 1.4 s of rest, nothing else moves.
- **The words that name it:** the sign: `The sign says: we`.
- **Camera:** Close on the top sign.
- **Light:** Only the sign.
- **Sound:** A small wrong note, then 1.0 s of nothing.
- **The viewer knows:** With the feed-forward network off, not even a name.

### cut 10, 4:08.6 to 4:11.9

> So here, Williams needs both.

- **On the screen:** `Williams needs both` (72 px, 4:09.4 to 4:15.0).
- **Who does what to what:** So here, Williams needs both.
- **What moves:** On `both` the walls light up again from 1 to 12, with the beams, one run up the tower, and the top sign is gold: `·Williams`.
- **The words that name it:** the run up: `So here, Williams needs both`.
- **Camera:** Wide, then the top sign.
- **Light:** The fifth column gets its walls back.
- **Sound:** The right note.
- **The viewer knows:** RESULT: both steps are needed, in this sentence.

## Question three: how the next word comes out (4:12.3 to 5:22.3, 150 words, 129 a minute)

### token 0, 4:12.3 to 4:20.3

> Question three. The vector of Robin goes up to the roof. There, the model rescales it.

- **On the screen:** `from layer 12: vector of Robin` (64 px, 4:14.5 to 4:21.0).
- **Who does what to what:** CARRY-OVER: question three starts with the vector of Robin, which goes up to the roof.
- **What moves:** The strip goes to 3. The vector of Robin, in its white frame, stands on floor 12 at the end of the tests. On `goes` it rises, floor 12 and then the roof, and the camera goes with it, so that the roof is never a cut. On `roof` the field of plates opens around it.
- **The words that name it:** the panel that rises: `The vector of Robin goes up to the roof. There, the model rescales it.`.
- **Camera:** Up with the panel, from floor 12 to the roof: one move, no cut.
- **Light:** The last gold light of the day.
- **Sound:** The tone of Robin.
- **The viewer knows:** What we start with.

### token 1, 4:20.3 to 4:26.2

> The model compares it with a list for each possible token: the lists of question one.

- **On the screen:** `one list for each possible token` (64 px, 4:21.8 to 4:26.5).
- **Who does what to what:** The model compares the vector with a list for each possible token: the lists of question one.
- **What moves:** The roof: a field of 50,257 small plates (225 x 224, the last row is short), one for each token, each with its list, a row of cells, the same cells as in numbers 1. On `compares` a line of light runs from the panel of Robin over all plates. On `lists` the lists of the five tokens of numbers 1 stand in the row that they come from, lit.
- **The words that name it:** the line of light: `The model compares it with a list for each possible token`; the five lit lists: `the lists of question one`.
- **Camera:** Over the edge of the roof, low along the field.
- **Light:** Long shadows on the plates.
- **Sound:** A soft rush, like rain on tin.
- **The viewer knows:** The vector meets a list for each token. I know these lists.

### token 2, 4:26.2 to 4:31.8

> Multiply number by number, add up: one score for each token.

- **On the screen:** `multiply number by number, add up: one score` (72 px, 4:26.5 to 4:36.8).
- **Who does what to what:** Multiply number by number, add up: one score for each token.
- **What moves:** Close on one plate: the panel slides over its list, cell on cell, all together in 1 s, and the light of all cells runs together into one drop with the number of its score (the score of Williams is not shown as a digit: all sums are below zero, -91.45 to -54.85; the drop is larger for the better one). Then the line of light writes a drop for every plate of the field, a wave of 50,257 drops.
- **The words that name it:** the cell on cell and the drop: `Multiply number by number, add up`; the drops: `one score for each token`.
- **Camera:** Close on one plate, then back over the field.
- **Light:** The drop, then the wave.
- **Sound:** Ticks, a drop, a rush of small drops.
- **The viewer knows:** A list is compared number by number and added up. One score for each token.

### token 3, 4:31.8 to 4:36.8

> The scores become shares of 100 percent: the higher, the larger.

- **On the screen:** `100% total` (72 px, 4:33.0 to 4:46.4).
- **Who does what to what:** The scores become shares of 100 percent: the higher, the larger.
- **What moves:** The drops of different size run into a glass that stands in the field, with a rim that reads `100 %`: the glass fills, and from the glass amber bars grow at the plates, at their true height (one big, others small, 50,252 can hardly be seen). NO sums as digits.
- **The words that name it:** the glass: `The scores become shares of 100 percent`; the bars: `the higher, the larger`.
- **Camera:** Back over the field.
- **Light:** The glass, then the bars, in their frame.
- **Sound:** One long rising tone.
- **The viewer knows:** A score becomes a share of 100 percent.

### token 4, 4:36.8 to 4:41.3

> A probability tells us how likely a token is to come next.

- **On the screen:** `probability: how likely it comes next` (72 px, 4:37.2 to 4:41.6).
- **Who does what to what:** The share has a name: probability, how likely the token comes next.
- **What moves:** The whole field: one bar is a tower, four are low, 50,252 can hardly be seen. The amber of all bars gets the name.
- **The words that name it:** the bars: `This share is called a probability`.
- **Camera:** Back and low along the field.
- **Light:** The bars are the light.
- **Sound:** One long tone.
- **The viewer knows:** An amber bar is a probability.

### token 5, 4:41.3 to 4:46.1

> Williams has the largest probability: 75 percent.

- **On the screen:** `·Williams 75 %` (120 px, 4:36.2 to 4:53.6).
- **Who does what to what:** Williams has the largest probability: 75 percent.
- **What moves:** The name at the highest bar, `·Williams 75 %`. (`·Th` 4, `·Roberts` 2, `·Wright` 2, `·Hood` 2 are low and have no name.) The bar goes out of the top of the frame.
- **The words that name it:** the highest bar: `Williams has the largest probability: 75 percent`.
- **Camera:** Slow rise with the bar.
- **Light:** The shadow of the bar lies over half of the field.
- **Sound:** Two tones, the second high. 1.1 s of rest.
- **The viewer knows:** RESULT: the most likely next token is Williams.

### token 6, 4:46.1 to 4:53.4

> We applied the same last step early. Half way, Hood had 99.5 percent.

- **On the screen:** `signs, percent: ground Robin 99.9 · 1 Hood 91 · 2 Hood 99.8 · 3 Hood 99.9 · 4 Hood 99.9 · 5 Hood 99.7 · 6 Hood 99.5 · 7 Hood 95 · 8 Hood 94 · 9 Hood 68 · 10 Hood 65 · 11 Williams 31 · 12 Williams 75` (44 px, 4:49.0 to 4:53.6).
- **Who does what to what:** We applied the same last step early. (This closes the question of layers 2.) Half way, Hood had 99.5 percent: the bars of Hood are longer than the last bar of Williams, and that is what the data say.
- **What moves:** A thin copy of the field slides down the outside of the tower like a tray and stops at each sign: an amber bar grows at each of the thirteen signs, its length is its real percent, with the name and the number on it (the label list), all on one common line. On `half` the bar of layer 6, Hood 99.5 percent, lights.
- **The words that name it:** the tray: `We applied the same last step early`; the lit bar of layer 6: `half way, Hood had 99.5 percent`.
- **Camera:** Down along the right edge, with the tray.
- **Light:** The tray is amber.
- **Sound:** Thirteen fast tones, going down.
- **The viewer knows:** So this is how a vector can answer.

### token 7, 4:53.4 to 4:60.0

> Here, the token with the largest probability is chosen, and added to the text.

- **On the screen:** `chosen: the largest probability` (64 px, 4:54.8 to 5:01.3); `Everyone ·loves ·the ·comedian ·Robin ·Williams` (72 px, 4:57.1 to 5:02.7).
- **Who does what to what:** Here, the token with the largest probability is chosen, and added to the text.
- **What moves:** The bar of Williams becomes a block with red letters. On `added` it glides down at the outside of the tower to mark 6. No light goes up yet.
- **The words that name it:** the block that glides: `is chosen, and added to the text`.
- **Camera:** Down with the block, outside of the tower, past the signs.
- **Light:** From the gold of the roof into the blue of the ground.
- **Sound:** A slide, a click on the mark.
- **The viewer knows:** One word is out. It is now part of the text.

### token 8, 4:60.0 to 5:06.7

> Then everything starts again, and again: Robin Williams, but he's also a great actor.

- **On the screen:** `Williams, but he's also a great actor.` (72 px, 5:02.7 to 5:10.5).
- **Who does what to what:** Everything starts again, and again: Robin Williams, but he's also a great actor.
- **What moves:** SET PIECE 8. On `again` the sixth column of dark panels grows out of ·Williams, a wave of light runs up through it to the roof, and the next block comes down: the first of nine waves (columns 6 to 14). `,` `·but` `·he` `'s` `·also` `·a` `·great` `·actor` `.`, each after the wave of the column before it. Column 15, the period, stands dark to the last picture.
- **The words that name it:** the new columns and waves: `Then everything starts again, and again`; the blocks: `Robin Williams, but he's also a great actor`.
- **Camera:** From the air, along the foundation to the right.
- **Light:** Blue hour, each column lights up but the last.
- **Sound:** Landing, nine runs of twelve tones, faster and faster.
- **The viewer knows:** For each token, the whole tower.

### token 9, 5:06.7 to 5:10.2

> And with outlaw in place of comedian?

- **On the screen:** `·comedian → ·outlaw` (96 px, 5:07.3 to 5:11.5).
- **Who does what to what:** The viewer is asked: what if comedian is outlaw?
- **What moves:** On `outlaw` a gloved hand takes the block `·comedian` from mark 4 and sets `·outlaw` there. All columns from 4 on go dark, the amber beam goes out, and the ten new blocks are gone. 1.2 s of nothing.
- **The words that name it:** the hand and the new block: `And with outlaw in place of comedian?`.
- **Camera:** Close on mark 4 and the hand, then back.
- **Light:** A lamp on the foundation.
- **Sound:** Glove on stone. A stop of the pulse.
- **The viewer knows:** I guess: Hood?

### token 10, 5:10.2 to 5:16.1

> Everyone loves the outlaw Robin Hood, but he's also a bad guy.

- **On the screen:** `Everyone loves the outlaw Robin Hood, but he's also a bad guy.` (72 px, 5:10.5 to 5:16.5).
- **Who does what to what:** The model writes: Robin Hood, but he's also a bad guy. (The words `Everyone loves the outlaw Robin` are the prompt.)
- **What moves:** On `Everyone` the five prompt blocks light, one after the other. On `Hood` the columns from 4 on light again up to the roof (the top sign: `·Hood`, the data in `panes-outlaw.json`), and the block ·Hood comes down, then `,` `·but` `·he` `'s` `·also` `·a` `·bad` `·guy` `.` in one run. On `bad guy` everything stops for 1.0 s.
- **The words that name it:** the blocks: `Everyone loves the outlaw Robin Hood, but he's also a bad guy`.
- **Camera:** From the air, along the foundation to the right, still on `guy`.
- **Light:** Blue hour, each new column lights.
- **Sound:** A run of tones, the wrong note of the theme. On `bad guy` the music makes a dry stop, 1.0 s.
- **The viewer knows:** One word changed, all that follows changed. And it is funny.

### token 11, 5:16.1 to 5:22.3

> So the text is not ready at the start. It is made one token at a time.

- **On the screen:** `one token at a time` (96 px, 5:19.6 to 5:22.7).
- **Who does what to what:** RESULT of question three: the text is made one token at a time.
- **What moves:** The building stands still, seen from the front. On `start` the new blocks are shown as empty marks, on `one token` they fill again, one after the other.
- **The words that name it:** the empty marks: `the text is not ready at the start`; the marks that fill: `one token at a time`.
- **Camera:** Still, frontal.
- **Light:** Blue hour.
- **Sound:** Ten clicks. Rest.
- **The viewer knows:** Takeaway of question three.

## How large (5:22.7 to 5:30.9, 16 words, 117 a minute)

### scale 0, 5:22.7 to 5:27.6

> A large transformer can have more than 100 layers.

- **On the screen:** `Llama 3.1 405B (Meta): 126 layers` (72 px, 5:25.1 to 5:27.9).
- **Who does what to what:** A large transformer can have more than 100 layers.
- **What moves:** SET PIECE 9. Night. The camera flies back without a stop. The small tower is lit. Behind it the edges of a dark giant light up, floor by floor, into the cloud, at the same scale: 127 levels, each vector 128 x 128 cells (4 times as wide, 52 times as high). No cell of it is lit: only its size is true. A person in a coat stands at the foot of the small one.
- **The words that name it:** the giant: `A large transformer`; the floors that light: `more than 100 layers` (the label names the model and its 126).
- **Camera:** Back and up, without a stop: the largest move of the film.
- **Light:** Night sky, low clouds that the tower lights from inside.
- **Sound:** Sub bass that rises, a floor count that runs away, nothing for 0.8 s.
- **The viewer knows:** The same thing, much larger.

### scale 1, 5:27.6 to 5:30.9

> Likely is not the same as true.

- **On the screen:** `likely is not the same as true` (84 px, 5:27.9 to 5:31.6).
- **Who does what to what:** Likely is not the same as true. (A plain statement. The outlaw run is no case for it: it says nothing about true or false.)
- **What moves:** The small tower again, its top sign `·Williams 75 %`, the amber bar. On `true` the light of the sign goes down to a thin line, and a dark sign of the same size stands beside it, empty.
- **The words that name it:** the bar: `Likely`; the empty sign: `is not the same as true`.
- **Camera:** Slow, to the top sign.
- **Light:** Night, amber sign.
- **Sound:** Low tone, then silence.
- **The viewer knows:** The bar is about the next word, and not about the world.

## The answer (5:31.3 to 5:53.2, 45 words, 124 a minute)

### recap 0, 5:31.3 to 5:42.4

> Each token gets a vector. Attention and the feed-forward network change it. Here, at the top, the token with the largest probability is chosen.

- **On the screen:** `1 each token gets a vector` (64 px, 5:32.5 to 5:42.7); `2 attention and feed-forward network` (64 px, 5:33.9 to 5:42.7); `3 the largest probability is chosen` (64 px, 5:39.3 to 5:42.7).
- **Who does what to what:** Each token gets a vector. Attention and the feed-forward network change it. Here, at the top, the token with the largest probability is chosen.
- **What moves:** First light, frost on the concrete. The whole path in one picture, a section of the tower. On `vector` the panels of numbers 2 ignite at their blocks. On `attention` one floor has the beams of layers 5, and on `feed-forward` the wall of lamps of layers 8. On `top` the bars of token 3 grow on the roof, on `chosen` the block ·Williams comes down to mark 6.
- **The words that name it:** the panels: `Each token gets a vector`; the beams and lamps: `Attention and the feed-forward network change it`; the bars and the block: `Here, at the top, the token with the largest probability is chosen`.
- **Camera:** Frontal section, still.
- **Light:** Grey morning, frost, the first sun touches the roof.
- **Sound:** The run of ticks of numbers 2, then arc, lamps, flash, the rising tone, a click.
- **The viewer knows:** The three questions, answered.

### recap 1, 5:42.4 to 5:48.9

> Robin takes in comedian, layer by layer. The network works on that.

- **On the screen:** `Hood → Williams` (84 px, 5:42.7 to 5:49.1); `if the model ended here:` (56 px, 5:43.1 to 5:49.1).
- **Who does what to what:** The answer to the hook: Robin takes information from comedian, layer after layer, and the feed-forward network works on it.
- **What moves:** The column of thirteen signs. On `comedian` the amber beam lights from ·comedian to ·Robin on floor 1, on `layer by layer` on all floors to the top, with its real widths, and the signs run Robin, Hood, Hood, ..., Williams. No lamps here: in layers 11 and 12 the patterns that fit alone do not give Williams (Delta 9).
- **The words that name it:** the amber beams: `Robin takes information from comedian, layer by layer`; the fold of Robin, one flash: `and the feed-forward network works on it`.
- **Camera:** Straight on to the right edge, the whole height.
- **Light:** Gold on the top, blue at the foot: the evening backwards.
- **Sound:** The theme of the mystery, solved: the wrong note goes to the right one.
- **The viewer knows:** I can say why, with both steps.

### recap 2, 5:48.9 to 5:53.2

> For every new token, one climb through the transformer.

- **On the screen:** `one climb for every new token` (84 px, 5:50.8 to 5:53.2).
- **Who does what to what:** For every new token, one climb through the transformer.
- **What moves:** The first picture, changed: macro, frost, mark 6, the block ·Williams. Behind it fifteen columns, and now the light goes up in the last one, the period. A gloved hand leaves the frame. The end card follows (3 s of the 4 s tail).
- **The words that name it:** the light in the last column: `For every new token, one climb through the transformer`.
- **Camera:** The same macro as the first frame, one mark further to the right.
- **Light:** Cold morning sun from the right, the evening had it from the left.
- **Sound:** Click of the block. The last word has only the wind.
- **The viewer knows:** The last line that I can say again.
