# Facts review: embeddings

This check is of `script.json` from 2026-11-29 04:13. The main result holds: names with two homes move into the Atlantic, and it is caused by the shared name. Six lines must change, and two pictures say more than the runs.

## Lines that must change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "Nobody ever told it where anything is." | "No map ever went in." | FALSE. Wikipedia says where things are in almost each first sentence ("a port city in Devon"). The line also comes directly after the ruler, which was told where about 1,500 cities are. The true claim is that no coordinates went into the training. `map2.ts` uses this line as a cue, so change both. |
| 2 | "The coast is soft, but it is the coast." | "The sand is the real coast. The boards are its guess." | FALSE. The coast in the picture is Natural Earth. The machine does not make a coast: 63 percent of the 1,682 held-out cities are read on land. If each city is put at its true place and moved by its own error in a random direction, 57 percent are on land. Half of the British cities of one home stand in water. |
| 3 | "Then the newer machines changed one thing. They read the words around the name first." | "Then came newer machines. They read the words around the name first." | FALSE. BERT differs from this word2vec in the network, the size, the tokens, the task, and the text. |
| 4 | "Sixty from pages about England, sixty from pages about Massachusetts." | "Sixty from pages that say England, sixty from pages that say Massachusetts." | FALSE for "about". The rule counts words in the article. I read all 120. At least 19 of the 60 western mentions are something else: three cars, a gin, Plymouth in Vermont, Minnesota, Indiana and Connecticut, Plymouth State in New Hampshire, Plymouth Argyle, the University of Plymouth, and three ships in Plymouth in England. At least 5 of the 60 eastern ones are something else (New Plymouth, the Brethren, Michigan, the Colony). |
| 5 | "Nine mentions in ten are on their own side of the ocean." | "Nine mentions in ten are on their own side of the ocean. One in three is still out at sea." | TRUE, but the measure changed. The first half of the film counts who is inside the box. With the same box, 40 of these 120 are still inside (25 eastern, 15 western), and 81 of 120 stand in water. A listener believes that they went home. |
| 6 | "On their own, six in seven of them stay out of that water. With one name between them, forty-six of the sixty walk in." | "On their own, five in six of them stay out of that water. With one name between them, more than forty of the sixty walk in." | The two sides differ in two things. "On their own" is the first run, and "one name" is the second reading of `twins.py`. I ran the missing control (each city alone, read again by the same rule, same number of mentions): 19 of 120 in the box, so 101 stay out. One name: 46, and 46 again with another seed. But 4 of the 46 stand on land (Greenland three times, Newfoundland once). In the water: 42, and 45 with the other seed. |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "There is a town in the middle of the Atlantic Ocean." | TRUE BUT CAREFUL | The reading of the word is 47.1 N, 29.8 W. Eleven other rulers (four rules for cities, three strengths) and five second readings all stay in the open Atlantic. | Keep |
| "No one lives there. There is nothing under it but open water, more than eight hundred kilometres from the nearest land." | TRUE BUT CAREFUL | True of this one reading: 848 km to Flores, and I compute 826 km to Corvo. It is luck. Other rulers give 609 to 1,279 km. The same word read again with five seeds gives 269, 329, 509, 568 and 610 km. | "... nothing under it but open water, hundreds of kilometres from the nearest land." |
| "It read a hundred and ninety-eight million words, and this is where it thinks Plymouth is." | TRUE BUT CAREFUL | The number is right. The machine has no idea of a place. Our ruler has, and the film says so only later. | "... and this is where its numbers put Plymouth." |
| "Nobody gave it a map. Only sentences." | TRUE | `tokens.py` uses GeoNames for the spelling of names only. | Keep |
| "Every word it meets gets two hundred numbers." | FALSE (small) | Words that come fewer than 60 times are dropped: 122,988 words stay. Each word also has a second row of 200 numbers, which is thrown away at the end. | "Every word it meets often gets two hundred numbers." |
| "Two words that keep the same company get pulled a little closer. A few picked at random get shoved away. That is the whole rule." | TRUE BUT CAREFUL | The code pulls two words that stand near each other (up to 8 words). "The same company" is the result, not the rule. | "Two words that stand side by side get pulled a little closer. ..." |
| "Take seventeen hundred cities with only one home, and fit a ruler ... Then try it on cities it has never seen." | TRUE BUT CAREFUL | 1,682, ten folds, so each ruler has about 1,514. "Only one home" is a rule on people in GeoNames. The list has Ontario (California), Wyoming (a city in Michigan), Norfolk and Suffolk (Virginia), St Petersburg (Florida), Jupiter, Surrey (Canada). The threshold of one in four was chosen because the map was better. | "Take seventeen hundred cities with one main home ..." |
| "Half of them land within twelve hundred kilometres of home." | TRUE | Median 1,152 km. Other rulers: 1,117 to 1,295. | Keep |
| "Bristol. Cambridge. Portsmouth. Birmingham. Thirty-nine names that a British town and an American town both carry." | TRUE BUT CAREFUL | All four are in the box. 61 names have a British and an American place of 20,000 people. 22 are left out by the other rules (Boston, Richmond, York, Lincoln, Reading). A listener hears that 39 is all. Derry is in the list and counts as British. | "We took thirty-nine names that a British town and an American town both carry." |
| "Twenty-five of the thirty-nine are out at sea." | TRUE | All 25 are in water by Natural Earth. Eleven other rulers give 24 to 28. Five more are in water outside the box. The box was drawn after a first map, but the control uses the same box. | Keep |
| "A British city with one home ends up out there about one time in six." | TRUE | 16.5 percent of 121. Other rulers: 11 to 29 percent. | Keep |
| "A word gets one row of numbers. One." | TRUE BUT CAREFUL | One row is kept. A second row is used in training. | Keep |
| "Every sentence about Devon pulls that row east. Every sentence about Massachusetts pulls it west." | TRUE BUT CAREFUL | The split was run for groups and not for each sentence. Three seeds: the parts go to 55 to 59 W and 8 to 10 W, so the direction holds. 1,113 of 3,032 mentions say neither word, and these alone also land at 29 to 36 W. | "The sentences about Devon pull that row east. The sentences about Massachusetts pull it west." |
| "Sixty pairs of cities with nothing to do with each other. Nashville and Amsterdam. Louisville and Brussels." | TRUE | Drawn at random, both pairs are in the 60. | Keep |
| "One name for each pair, and the machine reads their sentences again." | TRUE BUT CAREFUL | The world is held still, and the second list of numbers is learned again first. | Keep |
| "None of these towns is there. Every one of them is an average." | TRUE BUT CAREFUL | One British city of one home in six is out there too, and it is not an average of two homes. True if the boards in the frame are the shared and the made names. | "None of these towns is there. They are averages." |
| "At the start, one point, out in the deep." | TRUE | Layer 0: all 120 in the box, within 373 km of their middle. | Keep |
| "Twenty layers in, the point has split in two." | TRUE BUT CAREFUL | 92 and 92 percent. Layer 20 has the fewest mentions in the box of the layers before 24. Plymouth is one of ten names (Cambridge west: 18 percent), and BERT is the best of three machines. Only 48 of the 120 pieces contain the word that chose the side, so it is more than a copy of the label. | Keep, with line 5 above |
| "The closest one came from a sentence about a theatre. It stops forty kilometres from the real Plymouth." | TRUE | 42 km, at 50.0 N, 4.3 W. That is in the English Channel, so the board stands in water. | Keep |
| "Alone, a word is the average of everyone who shares its name. In a sentence, it can go home." | TRUE BUT CAREFUL | "Can" carries it. It is true in this machine, weighted by how often each is written. | Keep |

## Pictures

1. `map2.ts` brings up the sand (`SAND`, real coast of Natural Earth) exactly on "Nobody ever told it where anything is". This says that the machine drew the coast. Show the sand before the boards move, or let the voice say whose sand it is (line 2).
2. The comment in `map2.ts` says that the marks "draw the coast themselves". They do not, see line 2. The marks come in on an invented spiral. Only the 195 boards have real tracks, and those boards are read by a ruler that was fitted with them, so they are better than the number in the voice.
3. `home` puts the crowd on sand. 81 of 120 boards must stand in water, 40 of them in the deep, and the closest board also in water.
4. `rule`, `deep` and `made` have invented positions. The boards of `made` carry the strongest claim of the film and are not data.
5. `meta.json`: "draws the map of the world". The ruler is ours. New: "A machine that only read sentences knows roughly where cities are, and puts Plymouth in the open Atlantic."
6. `treatment.md` says "eight hundred and fifty" and "60 Devon pieces and 60 Massachusetts pieces". Both are old.

## What I ran

The programs of the checker are in `data/check/`: `emb1.py` (land and water with Natural Earth 50m), `emb2.py` (twelve rulers), `ctrl.py`, `ctrl2.py`, `ctrl3.py` (the missing control, other seeds), `emb4.py` (all layers of BERT). I did not train word2vec again, and I did not run BERT again.
