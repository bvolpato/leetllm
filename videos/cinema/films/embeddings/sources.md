# Sources

Every number that the voice says is in `data/facts.json`, written by `data/globe.py`. The film reads that file and asserts
what it draws. The runs are `data/tokens.py` (text to word numbers), `data/read.py` (the machine), `data/places.py` (which
cities may be tested), `data/twins.py` (the three experiments on causes) and `data/sentence.py` (the newer machine).

## What the machine saw, and what it never saw

The machine reads text only. Coordinates never enter the training: `tokens.py` uses the GeoNames list for the spelling of
names of two or three words (New_York), never for a position, and `places.py` runs after the training. A city may be tested
when its name has one home with at least 50,000 people that holds 90 percent of all people of that spelling, and when the
word follows in, at, near, from, to or of at least once in four. Those rules use the name, the people and the words in
front of the name. None of them uses the result.

## Claims of the script

| Claim | Where it comes from | The number or the sentence |
| --- | --- | --- |
| "There is a town in the middle of the Atlantic Ocean" | `globe.py`, `facts.json` plymouth.static | The ruler reads the word Plymouth at 47.1 N, 29.8 W: 1,908 km from Plymouth in Devon and 3,250 km from Plymouth in Massachusetts. The largest American place of that name is in Minnesota, 4,778 km away; the film uses Devon and Massachusetts, which is what the two experiments split on |
| "hundreds of kilometres from the nearest land" | `globe.py` against [Natural Earth 50m coastline](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_coastline.geojson) | 848 km to Flores in the Azores. That coastline has no Corvo, which is about 25 km nearer, so it is 826 km to Corvo. This is one reading. Other rulers give 609 to 1,279 km, and five second readings of the same word give 269 to 610 km (`data/check/`), so the voice says "hundreds" |
| "It read a hundred and ninety-eight million words" | `tokens.py`, `read.py plain 198000000` | The first 198,000,000 words of the row: 312,244 articles of [Wikipedia 20231101.en](https://huggingface.co/datasets/wikimedia/wikipedia), shards 0 and 1 of 41. One run. Threads write over each other, so a second run gives the same map and not the same bytes |
| "Nobody gave it a map. Only sentences." | `tokens.py`, `read.py` | No latitude or longitude is read anywhere in the training |
| "Every word it meets gets two hundred numbers" | `read.py` | DIM = 200, one row for each of 122,988 words |
| "pulled a little closer ... a few picked at random get shoved away" | `read.py`, after [Mikolov et al.](https://arxiv.org/abs/1310.4546) | Skip-gram with negative sampling, window up to 8, five pushes for each pull. The paper: "By subsampling of the frequent words we obtain significant speedup and also learn more regular word representations." |
| "Take seventeen hundred cities ... try it on cities it has never seen" | `globe.py` | 1,682 cities of one home; ridge regression from 200 numbers to a point on the globe; ten folds, so a city is placed by a ruler that was fitted without it. The rule "one word in four follows in, at, near, from, to or of" was chosen out of a few rules because the map was better with it (R2 0.829 against 0.798 with one in eight) |
| "No map ever went in." | `tokens.py`, `read.py` | No coordinates went into the training. The articles do say where things are, in words |
| "The sand is the real coast. The boards are its guess." | Natural Earth 50m, `data/check/emb1.py` | The coast in the picture is Natural Earth. 63 percent of the 1,682 held-out cities are read on land. With each city at its true place, moved by its own error in a random direction, 57 percent are on land |
| "Half of them land within twelve hundred kilometres of home" | `facts.json` globe | median 1,152 km, mean 1,518 km, R2 0.829, 43 percent within 1,000 km. Best: Angers 48 km, Nitra 50 km, Regensburg 56 km |
| "Thirty-nine names that a British town and an American town both carry" | `facts.json` two_homes | Names with a place of 20,000 people or more in Great Britain and one in the United States, used as a place, 700 mentions or more |
| "Twenty-five of the thirty-nine are out at sea" | `facts.json` two_homes.in_box | 25 of 39 inside 30 to 64 N and 58 to 12 W. The box was drawn after we had seen a first map. With an earlier ruler it was 24 of 39. A narrower list of names, made later, gave 11 of 15; the film does not use it |
| "A British city with one home ends up out there about one time in six" | `facts.json` globe.in_box | 16.5 percent of the British cities of one home (4.2 percent of the American ones, 5.2 percent of all) |
| "A word gets one row of numbers. One." | `read.py` | One row for each entry of the vocabulary. Both Plymouths are the same entry |
| "The sentences about Devon pull that row east ... it hangs between them" | `twins.py split` | Plymouth, read again from the 369 mentions in Massachusetts articles: 36.2 N, 57.8 W (1,283 km from home). From the 1,529 in Devon and England articles: 51.1 N, 7.6 W (253 km). All together: 47.0 N, 29.3 W. Seven names were split. In each one the two parts move apart, west and east. How near they come to home differs: Birmingham 1,115 and 431 km, Portsmouth 844 and 93, Worcester 451 and 887, Newport 1,403 and 731, Cambridge 1,858 and 1,202, Georgia 428 and 3,111 |
| How good is such a second reading? | `twins.py again` and `small` | With the world held still, 60 cities of one home land a median of 1,117 km from home (986 km in the first run). With 350 mentions only, 9 cities: 1,501 km. So a part of a split name can not be trusted to more than that, and two of the fourteen parts (Cambridge west, Georgia east) are worse. The small control has only 9 cities |
| "Sixty pairs ... Nashville and Amsterdam. Louisville and Brussels ... reads their sentences again" | `twins.py merge` | 60 pairs, one city east of 100 W in the United States or Canada and one in Western Europe, drawn at random with nearly equal counts (ratio 0.8 to 1.25). **The world is held still:** no other word moves, and only the new name reads its own sentences, by the rule of `read.py`. The whole text is not read again. The two pairs that the voice names are in the 60 |
| "five in six of them stay out ... more than forty of the sixty walk in" | `facts.json` merge, `data/check/ctrl.py` | The control of the fact check: each of the 120 cities alone, read again by the same rule with the same number of mentions. 19 of 120 are in the box, so 101 stay out. One name for each pair: 46 of 60 in the box, and 46 with another seed. In the water: 42, and 45 with the other seed (Greenland three times and Newfoundland once are land). The picture has one board for each pair, so nine of its sixty boards go into the water alone (51 stay out, 85 percent) and 46 end in the box. One more, Savannah and Porto at 27.5 N, 28.2 W, ends in the water south of the box and is not counted |
| The board walks when the share walks | `data/share.py`, `data/share.json` | Nashville and Amsterdam under one name, with 0, 10, ... 100 percent of 3,000 mentions from Nashville: from 9.9 E to 71.3 W, in order. The film shows this pair because the voice names it, and the board stops at the share that the two towns really have: 4,968 mentions of Nashville against 5,340 of Amsterdam, so 0.482, which reads at 49.2 N, 33.4 W (`merge.json`). The board of the film walks the steps 0 to 0.4 and ends at that reading. Three seeds: the walk away from Amsterdam is 411 to 5,963 km, 633 to 6,133 km, and 444 to 6,501 km, and it never goes back. `facts.json` share has the older pair, Baltimore and Liverpool, from 5.9 W to 68.7 W |
| "Then came newer machines. They read the words around the name first." | [Devlin et al., BERT](https://arxiv.org/abs/1810.04805), `sentence.py` with [bert-large-cased](https://huggingface.co/google-bert/bert-large-cased) | BERT reads both sides of the name, so it also sees "Plymouth, England" when that is written. A new ruler is fitted on 3,471 real mentions of 697 cities of one home, five folds: R2 0.755 and a median error of 1,157 km at layer 20, the best R2 of the 13 layers that we read (with layer 22) |
| "a hundred and twenty real pieces of Wikipedia ... pages that say England ... pages that say Massachusetts ... At the start, one point" | `facts.json` context | 60 mentions from articles that say Massachusetts more often, 60 from articles that say Devon or England more often. The rule counts words: at least 19 of the western mentions and 5 of the eastern ones are another Plymouth, or a thing with that name. At layer 0 the 120 lie around 48.2 N, 33.7 W. The spread that `facts.json` gives is 373 km for the western mentions and 270 km for the eastern ones. The film draws one board for all of them |
| "Nine mentions in ten are on their own side of the ocean. One in three is still out at sea." | `facts.json` context.names.Plymouth, `data/check/emb4.py` | 40 of the 120 are still inside the box (25 eastern, 15 western), and 81 of 120 stand in water. Layer 20: 48.4 N, 62.3 W and 52.4 N, 11.8 W; 92 percent of each group is nearer its own town. This is Plymouth. Ten names were read, and not all do so well: Cambridge in Massachusetts 18 percent, Manchester in New Hampshire 58, Athens in Georgia 68, Georgia in the Caucasus 68; the others 78 to 100 |
| The boards MASSACHUSETTS / BAY / COLONY, / PLYMOUTH | `facts.json` plymouth.mentions, [Wikipedia, Kieft's War](https://en.wikipedia.org/wiki/Kieft%27s_War) | The mention that comes nearest on the side of Massachusetts: 67 km, at 42.4 N, 70.1 W. The sentence is a list: "The Massachusetts Bay Colony, Plymouth Colony, Saybrook Colony, Mohegan Indians, and Narragansett Indians had defeated". The name means Plymouth Colony, which was not a part of the Massachusetts Bay Colony, so the comma is on the board. The piece in our data ends at "Plymouth" |
| "The closest one came from a sentence about a theatre. It stops forty kilometres from the real Plymouth." | `facts.json` plymouth.mentions | [Wikipedia, Alan Garner](https://en.wikipedia.org/wiki/Alan_Garner): "The Owl Service was adapted for the stage in 2004 by The Drum Theatre in Plymouth": 42 km. At 50.0 N, 4.3 W it stands in the English Channel, in water. It is the best of 120. Medians: 785 km (England) and 1,005 km (Massachusetts), which is near the error of the map itself |

## What else we ran

- Five machines put the bare word Plymouth in the Atlantic: this one (47 N, 30 W), GloVe of Wikipedia and Gigaword (55 N, 42 W),
  and the input rows of Qwen2.5-1.5B (42 to 45 N, 57 to 60 W), Qwen3-4B (46 to 50 N, 45 to 49 W) and bert-large-cased (48 N, 34 W). These
  were scratch runs with their own rulers, and only the BERT one is in `facts.json`.
- Which machine reads the sentence was chosen after we had looked at three. Qwen3-4B, which reads only what is in front of the
  name, brings the Massachusetts mentions home (92 percent, layer 28) and leaves the English ones half way (72 percent). BERT
  does both. The film shows BERT and says so here.

## Which side a mention is on

`sentence.py` decides the side of a mention from the whole article, before any reading: the article is "west" when it says
Massachusetts more often than Devon and England, and "east" when the opposite holds. Articles that say neither, or both
equally often, are dropped. The count is of the whole article, so some mentions are on the wrong list: a car, a gin, a
football club, Plymouth in New Hampshire. The rule never looks at where the probe puts the word.

## This is not the first time somebody looked

- Louwerse and Zwaan, "Language Encodes Geographical Information", Cognitive Science 33 (2009), 51 to 73,
  [doi:10.1111/j.1551-6709.2008.01003.x](https://doi.org/10.1111/j.1551-6709.2008.01003.x). The publisher page is closed to
  us, so we have the title and the description of the method, not the text: 50 large cities of the United States, placed
  from how often their names stand together in newspapers. The film says nothing that leans on their numbers.
- Gurnee and Tegmark, [Language Models Represent Space and Time](https://arxiv.org/abs/2310.02207), 2024. From the abstract:
  "We discover that LLMs learn linear representations of space and time across multiple scales." They fit the same kind of
  ruler on a much larger model. Our film shows where the ruler reads water.

## Pictures

The coasts under the water are [Natural Earth](https://www.naturalearthdata.com/) 50m, public domain. The cities and their
people are [GeoNames cities15000](https://download.geonames.org/export/dump/), CC BY 4.0. The text is the
[Wikimedia Wikipedia dump 20231101.en](https://huggingface.co/datasets/wikimedia/wikipedia), CC BY-SA. The way of the words
through the training, for the shot where the map comes up, is `data/tracks.json`: 195 words at 73 moments of the run, each
read with the same ruler.
