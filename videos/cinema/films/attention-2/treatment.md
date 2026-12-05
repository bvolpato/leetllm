# Why the elephant got a tree trunk: Attention

Lesson: scaled-dot-product-attention. Planned length 4:50, about 620 words. Gate 0, 2026-11-30. All numbers are from my runs (`scratch/attention-2/x1` and `x3`: `final.py`, `gate0.py`, `list20.py`, `a8.py`, `a9.py`, `a11.py`, `a12.py`). Model: `Helsinki-NLP/opus-mt-tc-big-en-fr`, an open translator from English to French (University of Helsinki, 2022, 232,743,936 numbers; the half that reads English has 6 layers of 16 heads). CPU, float32, always the likeliest next token. `data/` gets clean programs after the go.

## In one sentence

Attention is the step in which a token compares its query with the key of each token, turns the scores into shares of 100 percent, and takes from each value by its share, so that it carries information from the words around it.

## The mystery

An AI translator gets "An elephant has a trunk." It writes "Un éléphant a une **trompe**." A trompe is the trunk of an elephant. The half of the model that reads this sentence has 4,704 attention connections (6 layers x 16 heads x 7 x 7 tokens). We cut one of them, and only one. Now it writes "Un éléphant a un **tronc**." That is the word for the trunk of a tree.

I cut each of the 4,704 connections, one at a time. 4,703 cuts change nothing in the translation. One cut changes it: layer 2, head 5, from *trunk* to *elephant*.

A stranger stays because the picture is absurd (an elephant with a tree for a nose), it is a real answer, and one cut did it. The guess: "the translator knows the word trunk, and looks it up." Wrong: `·trunk` goes in as token ID 49,728 each time, and comes out as three French words.

| Sentence | It writes | What *trunk* takes from the noun in this head |
| --- | --- | --- |
| It has a trunk. | tronc (tree trunk) | 3 % |
| A tree has a trunk. | tronc | 80 % |
| A car has a trunk. | coffre (car trunk) | 39 % |
| An elephant has a trunk. | trompe | 99 % |
| the same, one connection cut | **tronc** | 0 % |

## The worked example (seven things, on paper)

`An` `·elephant` `·has` `·a` `·trunk` `.` `end`. One head: layer 2, head 5. The token that looks is `·trunk`. Its **query is (1.3, 1.9)**.

| Token | Key | Products | Score | 2.7 to the score | Attention weight | Value | Weight x value | After the cut: weight | Weight x value |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| An | 1.1, -0.1 | 1.43 -0.19 | 1.2 | 3 | 0.1 % | +0.13 | 0.00 | 11.3 % | +0.01 |
| **elephant** | 6.6, -0.3 | 8.58 -0.57 | **8.0** | **3,096** | **99.1 %** | **+1.12** | **+1.11** | cut | |
| has | 0.8, -0.2 | 1.04 -0.38 | 0.7 | 2 | 0.1 % | +0.57 | 0.00 | 7.0 % | +0.04 |
| a | 1.2, -0.4 | 1.56 -0.76 | 0.8 | 2 | 0.1 % | +0.68 | 0.00 | 7.8 % | +0.05 |
| trunk | 2.3, -0.4 | 2.99 -0.76 | 2.2 | 9 | 0.3 % | -0.57 | 0.00 | 30.6 % | -0.17 |
| . | 1.1, -0.7 | 1.43 -1.33 | 0.1 | 1 | 0.0 % | +0.31 | 0.00 | 3.8 % | +0.01 |
| end | 2.5, -0.4 | 3.25 -0.76 | 2.5 | 12 | 0.4 % | +0.10 | 0.00 | 39.6 % | +0.04 |
| | | | | 3,125 | 100 % | | **+1.11** | 100 % | **-0.02** |

(The fifth column is 2.718 to the exact score, and 3,096 of 3,125 is 99.1 percent. From the scores of the table, which are rounded, it is 99.0.)

**Key and query.** The real lists have 64 numbers. I turned the 64 directions so that 62 numbers of this query are exactly zero, and only two numbers of each key count. A turn changes no score. All seven scores of the table are the scores of the model to one decimal. In the real numbers: 64 products for elephant, 42 plus (9.58) and 22 minus (-1.54), sum 8.04. The film shows the 64 cells first, then the two.

**Value.** A value has 64 numbers, too. We show one thing: how much this value pushes the translation to *trompe* (plus) or to *tronc* (minus), measured with the gradient of the model. The rest of the model pushes -0.11. With the connection: +1.11 - 0.11 = **+1.00**, over zero, trompe (the model: +1.00, 24 % for "une trompe" and 9 % for "un tronc"). With the cut: -0.02 - 0.11 = **-0.13**, under zero, tronc (the model: -0.36, 15 % and 21 %).

The word *trunk* alone pushes to the tree (-0.57), and *elephant* pushes to the elephant (+1.12). So the cut does not add an error. It leaves the word alone.

## Steps

1. **Ask and compare.** Terms: query, key. "The query of trunk says what it looks for. Each token has a key, which queries are compared with." Multiply, add: the score. Takeaway: "Query times key is a score: how well they match." *But* a score is not yet a share.
2. **Share.** Terms: attention weight, softmax. **The viewer's guess:** "Elephant has 8.0, the next one has 2.5. All seven share 100 percent. How much does elephant get?" Most say half (8.0 of 15.5 is 52 percent). It is **99**. One point more makes a share 2.7 times as large. Takeaway: "Softmax turns scores into shares of 100 percent." One sentence for quiz 4: the 99 percent is how much *trunk* takes, not a chance for the next word. *But* "A horse has a trunk.": in this head the horse gets 97 percent, and the translator writes the tree trunk. So the share is not the meaning.
3. **Mix.** Term: value. Weight times value, add up, and the result is added to the list of *trunk*. **The intervention:** elephant sentence, same query, same key, same 99 percent, only the 64 numbers of the value come from horse: "Un éléphant a un **tronc**." (-0.51 in place of +1.12: the mix is -0.50.) The other way, a lion with the value of elephant: "Un lion a une **trompe**." Takeaway: "The key decides how much is taken. The value decides what." *So* what happens when the beam is cut?
4. **Cut.** The 100 percent are dealt again among six (31 for trunk itself, 40 for the end), and the mix is zero. Tree. Evidence: 20 sentences with an elephant, written before the run. The model wrote trompe in 18. One cut: tronc in **15 of 18**.

Then: 16 heads side by side in each layer, 96 in all, each with its own queries, keys and values. A model that writes, like ChatGPT, works the same way, but a token may use only itself and the tokens before it. *Trunk* can look at *elephant*, *elephant* can never look at *trunk*.

**The terms:** attention, query, key, attention weight, softmax, value, attention head.

## The set

1. A black stage with spotlights. The beams are true, but the value has no place, and all hours are the same.
2. Signal stations in a valley at the blue hour. Great distances, but a station must be decoded, and it is a plain at night, as in the old `attention` and `descent`.
3. **A small wooden shadow theater in a snowy town, from one night to the next.** Chosen. The stage floor is one slab of dark graphite with seven slots: it is the head, and its plate says `layer 2, head 5`. The tokens stand in the slots, limewood with red letters, as large as a person. Each has its key on the front (cells) and its value behind a brass shutter (a light, warm for plus, cool for minus). The query goes out from `·trunk` as a thin white line that touches each key, and the score is stamped over the token. The shutter opens as wide as the attention weight, and the beam comes back to `·trunk`. Light adds, so the mix is exact. Behind all hangs a cloth of raw linen, and on it is the shadow of what the model writes: a tree, a car, an elephant, with the French word. The cloth has a zero line: over it trompe, under it tronc.

**Light.** Ghost light at night (mystery), snow light through the open dock door in the morning (query and key), noon from the roof hatch (the guess), warm rehearsal lamps in the afternoon (mix), dark house in the evening, one beam (cut), night from above (scale), ghost light again (recap). Materials: graphite, limewood, linen, brass, snow at the door. It is not like the others: tokens is a white room, kv-cache-2 a chalk shaft, transformer-2 an open tower on an airfield, the old attention a stone circle, moe a hall. No film has a stage or shadows.

## The pictures

1. **First frame:** one bare bulb on a stand, one block, `·trunk`, and on the cloth behind it the huge shadow of a tree.
2. Macro: 64 cells of the query over 64 cells of the key, two stay lit, 8.0 is stamped.
3. Profile: seven blocks in a row, one beam as wide as a door, six like hairs.
4. Two halves: elephant and horse, two equal beams (99 and 97), two shadows.
5. A hand in a work glove closes one shutter. The shadow of the elephant is there, its nose is a tree.
6. **True scale:** the camera goes up through the ropes and out of the roof. Our stage is one lit square of 96, each with the real 49 weights of its head, 96 different figures of light in the snow. Then GPT-3: 96 layers x 96 heads, a square field of **9,216** stages to the horizon. Counter for a text of 1,000 tokens: **4,612,608,000** attention weights (500,500 pairs x 9,216).

**Last frame:** the first one. `·elephant` stands beside `·trunk`, one beam, and the shadow is an elephant.

**Hero:** the block `·trunk`. **Sound:** a brass click for a shutter, a hum that grows with the weight. Silence of 0.8 s after the cut, then the dry crack of wood.

## Person, risk

A study by doctors of a hospital in Los Angeles, 2019 to 2020, gave Google Translate the sentence "You can take over the counter ibuprofen as needed for pain." In Armenian it became, read back in English: "You may take **anti-tank missile** as much as you need for pain." (Taira 2021, J Gen Intern Med, table 3. I read the table. Meaning kept in 330 of 400 translations, 55 percent for Armenian.) A patient's hand and a sheet of paper. We do not say that attention was the cause: we say that a translator must get each word from its neighbors.

**Last line:** "Alone, a trunk is a tree. Attention gives it the elephant."

## What surprised me

1. One connection of 4,704 decides, and the 4,703 others, each alone, do not.
2. A score of 8.0 against 2.5 is 99 against 0.4.
3. The horse gets 97 percent and no elephant trunk. Only the value tells them apart. This head is no "elephant head": a baby gets 97, a boat 90, a woman 3. I can not say in words what its query asks, so the film does not.
4. The car trunk does not come from this head: with the same cut it is still *coffre*.
5. The same translator is wrong without any cut: "A dog has a bark" is the bark of a tree, "A fish has a scale" is a scale to weigh with, "She has a mole on her nose" is the animal. Good for one joke.

## The old example, checked again

"It" with tired and wide is not in this film. In this translator "it" does change (*il*, *elle*), and I used "The dog dropped the ball because it was tired / heavy." But the heads do not look at dog or ball: in layer 4, head 2, "it" gives 100 percent to *tired*. When I cut "it" to *tired* in all 96 heads, the answer stays (64 to 50 percent for *il*). So there is no clean cause. The old film showed weights of BERT and no cut that changes an answer. It also needs a word that comes later, and a model that writes can not look there. Here the deciding word comes first.

## Risks

- I tried about 200 sentences (other words, too) before this one. It is a case. The 20 sentences are the test: 15 of 18. With the other setting of the model (it compares 4 continuations) 13 of 19. The elephant sentence, the cut, the value of horse and the lion are the same with both.
- *Tronc* is a tree trunk and also the torso of a body. A small label says so. The film says "the word for a tree trunk".
- "Value" is one measured direction of 64 numbers, for small changes. The predicted change for the cut is -1.13, the real one -1.36. The side of zero is right in all cases that we show.
- A cut means that this connection gets no share and the others share 100 percent again.
- 4,704 counts only the half that reads. The half that writes has its own heads.
- The reading half looks both ways. The film says so when ChatGPT is named.
- kv-cache-2 also swaps a value (fox and rabbit), and transformer-2 also cuts a beam (comedian). Here the cut is one connection of one head, and it is the mystery.

## After the go (2026-11-30): what is different in the script

- **Camel in place of horse.** The value of elephant in the horse sentence gives trompe only with the likeliest token. With camel (97 percent) both directions and both settings hold, so the two lanterns are swapped.
- **30 new sentences in place of 20.** Some of the 20 were near to sentences that I had tried. The new list was written before its first run: 28 and 23.
- **Llama 3.1 405B in place of GPT-3.** GPT-3 has some layers with sparse attention, so 4.6 billion would be wrong. 126 x 128 = 16,128 heads, 8,072,064,000 weights.
- **Bark.** "A dog has a bark" is right with the search of the model. "The bark of the dog was loud." is wrong with both.
- **Last line:** "Cut one connection, and the elephant gets a tree."
- The voice says no French word.
