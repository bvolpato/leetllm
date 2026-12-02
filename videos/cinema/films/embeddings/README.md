# A Town in the Middle of the Sea

A machine that only ever read sentences knows roughly where cities are, and it puts Plymouth in the open Atlantic,
hundreds of kilometres from the nearest land. Then a newer machine reads the sentence around the name, and the word
can go home.

- Slug `embeddings`. Lessons: word-embeddings-contextual-representations, dimensionality-reduction-embeddings,
  embeddings-cosine-dot-product-quantization.
- 3 minutes 11 seconds of film, 190.8 s with the end card. 434 words.
- The pages: `treatment.md` (the world and the shots), `script.json` (the voice), `sources.md` (every claim),
  `enemy.md` (what I would attack), `facts-review.md` (what the fact checker found, and what I changed).

## The world

A day of storm over the North Atlantic: a ceiling of cloud that ends some miles away, one bright slit of day under its edge, and single shafts of sun far off. The storm stays from the first frame to the turn. In `home` it is gone: a low clear sun, calm water and long shadows. Just before the last sentence a cloud goes over the board, and on "In a sentence" the sun comes back.

**Pale ochre sand** is ground that is really there. **Slate green, going to black** is deep water, where a reading has nothing under it. White paint is the third color. A word is a town board of three planks on two tarred posts. The boards are the same on sand and over the deep, so the paint never tells you which it is. The water does.

## What is the data, and what is scenery

| On the screen | What it is |
| --- | --- |
| Where the board Plymouth stands (the hook, the ropes of `why`) | The reading of our word2vec run through the ruler of `data/globe.py`: 47.1 N, 29.8 W |
| The sand under the water in the map shot | Natural Earth 1:50m land, the real coast, on the plane of `data/plane.py`. The machine never saw it |
| Every board of the map shot | One of the 1,682 cities of one home, where the ruler reads it. It comes up in the wave of its own fold, so each board is placed by a ruler that was fitted without it |
| Where the plane of the map flies | Our choice, made after we knew the readings: it flies where the ruler is right. At the moment when the sand is there, the 19 boards that are drawn within 900 km of the plane all stand on land, with a median error of 699 km (`data/check/mapcam.py`). Of all 1,682 cities, 63 percent are read on land |
| The cloud at the start of the map | Scenery |
| The five names of `deep` | The readings of five names that a British and an American town both carry (`facts.json` two_homes) |
| How hard each rope pulls in `why` | The mentions of each side: 1,529 in Devon and England, 369 in Massachusetts |
| The two banks of `made` | Scenery, with one rule: the sand lies east and west of the open water that the voice counts (58 to 12 W), and the water between them is as wide as that. A degree of longitude is 0.54 m and a degree of latitude is 1.47 of that (`lib/sixty.ts`) |
| The rows on the two banks | Scenery. The names are the 60 pairs of `data/merge.json`: first both towns of each pair, then one board for each pair. Every second pair keeps its European name, and the others keep the American one |
| The boards that go in on "five in six of them stay out" | The nine of those sixty boards whose own town, alone, is read in the open water (`merge.json` `w`, `e`). They go to that reading |
| The boards that go in on "walk in" | Each one goes to where its one name is read (`merge.json` `both`). The film asserts that 46 of 60 end in the box. Boards that would touch stand one behind the other: 15 moved by more than 0.1 degree of latitude, 0.45 at most. SAVANNAH (27.5 N) is a 47th board in the water, south of the box, and it is out of the frame in the last picture. Two towns that stand in the water alone are read on land as a pair: they end on sand, one of them at a spot of our choice because its reading (17 N, 93 W) is outside the picture |
| How far NASHVILLE walks | `data/share.py`: the steps 0, 10, 20, 30 and 40 percent of the sentences from Nashville, and then the reading of the real pair (4,968 and 5,340 mentions, 48 percent): 49.2 N, 33.4 W. In the close shot a degree is drawn a little under half as large as in the wide shot. It starts on dry sand, which is its own town in the picture and not its reading |
| The gust that changes the name | A picture of "one name for each pair". Nothing is measured |
| The two coasts of `home` | The real coast (`data/coast.json`, Natural Earth). A degree of longitude is 0.9 m and a degree of latitude is 2.07 m: 2.3 to 1, where the Earth at 48 N has 1.5 to 1. This is the same for all boards and for the coast. Land inside the open water (Newfoundland), and land far north, far west and far south, is put under water |
| The crowd of `home` | One board for each of the 120 real mentions, each at the longitude and latitude that BERT's layer 20 reads for it. Boards that would touch stand one behind the other: 12 moved by more than 0.1 degree, 0.2 at most. Nothing marks a side. The film asserts that 40 boards stand in the open water on "One in three" |
| The one point of `home` | The mean of the 120 readings at layer 0: 48.2 N, 33.7 W. One board is drawn for all of them. On this map they lie 1.9 m (median) and 4.7 m (at most) from it, and a board is 2.2 m wide. Only the time at which each board leaves is invented |
| The last shot | A nearer map (5.2 m for a degree of longitude, as on the Earth north to south) around the mention that came nearest: 50.0 N, 4.3 W, in the Channel, 42 km from Plymouth in Devon. The other boards in the frame are other mentions at their readings. It comes the last meters to its reading and stops |
| The boards THE DRUM, THEATRE, IN | The last words in front of the name in the mention that comes nearest home on the side of England (42 km). The film asserts that they are in its text. They are not readings: where they stand is scenery |
| The boards MASSACHUSETTS, BAY, COLONY with a comma | The last words in front of the name in the mention that comes nearest home on the side of Massachusetts (67 km). It is a list of colonies, and the name in it is Plymouth Colony. Where they stand is scenery. The model also reads words behind a name, and the film does not show any |
| TRUMPET, RIVER, BREAD and the others of `rule` | Words of the vocabulary of the machine. TRUMPET is word 5,745 and not a neighbor of Plymouth. The random draw that the picture shows is not a draw of the run |
| The two names of `rule` | The two nearest neighbours of Plymouth in the machine (`facts.json` neighbours) |
| The sea, the sky, the timber, the rope, the sand of the shore shots | Scenery. None of it is measured |
| Where the boards stand in `rule`, `deep` and `turn` | Scenery. In `deep` and `turn` only names that are read in the open water may stand (`in_box`), and each name of `deep` stands one time |
| The twenty-five boards on "Twenty-five of the thirty-nine" | The 25 names that are read in the open water (`in_box`), each one time. The film asserts the count. Their places are scenery, and they keep the pictures of the boards apart. One far board can be behind another one for a moment |

## The sea

`lib/ocean.ts` is a sea of its own: a JONSWAP spectrum with a cosine spread, four tiles of waves, Fourier transformed
on the processor for each frame, with the sideways shift that sharpens a crest. Where the water is pressed together
more than it can be, it breaks, and the foam that a break leaves stays and goes out over about two seconds. The GPU
reads the four tiles as height, slope and foam. A board floats on the mean of a spot as wide as itself, a quarter of
a second late, so it lifts and leans with the swell and never cuts through it.

A ray that runs along the far water and ends in a trough is water. It was the sky behind it before, which made hard white patches.

## The strand

`lib/strand.ts` is dry land in that sea: a grid of heights that the film and the GPU both read. Waves die where it is shallow, foam runs along the edge, a board stands on the sand or floats, and its posts drag furrows on sand and a wake in water. `made` and `home` use it.

## What was checked

- `vizmatic check film.ts --motion --text-size 44`: 0 findings in 13 sampled moments and 5,725 frames, before the last changes. After them, `deep` and `home` were checked alone with `--motion`: no error, and the only warnings are the ones of a film with one scene.
- Types: `tsc -p tsconfig.json` is clean.
- The numbers that the voice says are in `data/facts.json` and `data/share.json`. `sources.md` has one line for each claim, with the experiment or the source. The fact checker's own runs are in `data/check/`.
- The voice was transcribed on this machine (`narrated transcribe`). Every take says the words of the script. The recognizer writes numbers as digits and American spelling, and that is the only difference.
- The sound was measured, not heard (K-weighted over the whole band, on the stems). The voice is at -19.9 LUFS. The music is 10.9, 11.3, 10.0, 9.8, 9.6, 9.4, 8.5 and 10.2 LU under it in the eight scenes. The mixer measures in the band of the voice only, and it calls anything nearer than 18 dB too near. The standard wins, and the warning stays in the log.
- The dive is the loudest moment: -9.4 LUFS over 0.6 s. The loudest moment elsewhere is at -10.1. The rest before it is 0.8 s at about -48 dB. The master is at -14.2 LUFS with a true peak of -1.6 dBFS, in `narration.wav` and as AAC at 384 kbit/s.

## The sound

The score is composed from `score.json` (D minor, 66, mystery to wonder to heart, an impact on the dive). Water and wind are under each scene, and they go out before the dive. A rope is hauled in `rule`, and the ropes creak in `why`. In `made` a gust of sand takes the name (`assets/gust.wav`), and each board that meets the water has a splash at the moment and on the side where the picture shows it. Half of them also have the knock of a post, and all of them together are one wash of water and wood (`assets/wade.wav`). In `home` each word that comes up or goes down has a splash and a knock of wood, the sea is calm, and the last board touches the ground. `sfx.py` makes the three sounds that the catalog does not have.

## The ropes

A rope is three strands of hemp laid up right-handed, with the lay running on through the knot. It hangs from the
post in a catenary and meets the water along itself, so there is no angle where it goes in; where it goes in, there
is spray, and where it lies, the sea breaks over it. It frays, and the hairs catch the day from behind. Drops hang
under it and are thrown off when it thrums: a rope that has just taken the load moves two centimetres, eighteen
times in a second, which the shutter of 1/60 blurs. At the post it is a knot: three turns round the post and the end
tucked under them, and the knot is at the top of the post that the board's own pose gives, so it rides the swell
with the board. The creak is `assets/rope.wav`, made by `sfx.py`: stick and slip, 154 slips through the three
resonances of the lay.

## What is not finished

- The boards of `rule`, `deep` and `turn` are at invented places, at the right count.
- The map shot draws 572 of the 1,682 boards. 620 are inside the window of the plane, and near the plane, boards that would stand on one another are thinned. The 96 boards that are nearest to a point in front of the plane have their names, and the others are blank. JUPITER (Florida) and ATLANTIS (South Africa) stand in that picture as blank boards.
- One of the 120 mentions is read at 55 S, 178 E, in the South Pacific, and one at 26 N, 85 W. Their boards leave the frame first, to the south-east and the south-west. They do not reach their readings.
- In the first second of the split many boards stand in one another, so the middle is a stack of posts.
- In the last picture of `made` the far boards cover each other, because their readings do.
- The board is drawn again for each scene with the same cracks and the same peeled paint.
- The camera does not come up through the surface at the end of the turn. The turn cuts to the last scene.
- Nobody has heard the mix, and nobody has watched the film at full speed.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- `data/plane.json` (2.7 MB) is not in git. Download [ne_50m_land.geojson](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_land.geojson) (Natural Earth, public domain) to `~/.cache/leetllm-cinema/embeddings/dl-ne/land50.json`, then run `uv run data/plane.py`.
- Data: GeoNames cities15000, CC BY 4.0. The words of two mentions in `data/facts.json`: Wikipedia (`wikimedia/wikipedia` 20231101.en), articles [Alan Garner](https://en.wikipedia.org/wiki/Alan_Garner) and [Kieft's War](https://en.wikipedia.org/wiki/Kieft%27s_War), GFDL and CC BY-SA 4.0. The other 118 mentions have no text in git: `data/globe.py` reads them from the data set.
- Font: League Gothic, SIL Open Font License 1.1 (`fonts/`).
