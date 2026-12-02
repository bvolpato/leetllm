# Writes storyboard.md from check.json (the times) and from the text below. Run check.py first: uv run --script data/check.py && python3 data/storyboard.py
# Script 11, the didactic voice. M is a list of (what moves or lights: from where to where, what it carries; the words of the voice that name it).
import json, os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "")
c = json.load(open(F + "data/check.json"))
mm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
B = {}
def b(k, who, moves, cam, sound, knows): B[k] = (who, moves, cam, sound, knows)

b(("hook", 0), "An AI translator turns English into French. It gets one sentence.", [
  ("From the town through the snow to the little theater. It is the translator: the plate `AI translator: OPUS-MT` at its edge", "This AI translator"),
  ("The blocks `An` `elephant` `has` `a` `trunk` `.` fall on the stage, one on each word", "An elephant has a trunk")],
  "Flight (set piece 1), then still.", "Wind, five blows of wood.", "There is a translator and one sentence.")
b(("hook", 1), "The word trunk is a riddle: nose of an elephant, part of a tree, part of a car.", [
  ("The block `trunk` is lifted and alone in the light, a question mark of light over it", "The word trunk is a riddle"),
  ("On the cloth, one after the other, three shadows, each with a question mark: elephant, tree, car with an open trunk. They come from the block `trunk`: its own light throws them", "the nose of an elephant / part of a tree / of a car")],
  "In on the block, then back to the cloth.", "One note for each shadow.", "I know the riddle and I want the answer.")
b(("hook", 2), "French has a different word for each. The translator picks the right one. How does it know?", [
  ("The three shadows get their French words: `trompe`, `tronc`, `coffre`", "a different word for each"),
  ("Tree and car go out as ink in water, the elephant stays: `trompe = elephant's trunk`", "picks the right one")],
  "Straight on. In the rest of 1.5 s nothing moves but the snow.", "Two notes go out, one stays.", "It is right. How did it know?")
b(("hook", 3), "Trunk takes information from elephant. One sees it as light, and it goes from elephant to trunk.", [
  ("The front of the stage opens like a lid: the channel from `elephant` to `trunk` is seen, still dark. The two blocks are lit, the others go down", "Trunk takes information from elephant"),
  ("Light comes out of `elephant`, runs through the channel and arrives in `trunk` at the end of the sentence. It carries information", "You see this information as light. The light goes from elephant to trunk")],
  "Along the channel with the light, from left to right.", "The light that runs, a glass tone when it arrives.", "The light is information. It goes from elephant to trunk.")
b(("hook", 4), "We cut one connection between the two words. This light does not arrive any more. The translator writes tree trunk.", [
  ("The glove shuts the brass shutter: slam, sparks, snow slides off the roof, the snow in the air stands still for 0.5 s (set piece 3)", "Now we cut one connection between them"),
  ("The light stops at the shutter and dies before `trunk`", "does not reach trunk any more"),
  ("The trunk of the shadow breaks into leaves, the leaves come together as a tree on its face: `tronc = tree trunk`", "the translator writes: tree trunk")],
  "Macro on the shutter, then up to the cloth.", "Silence, slam, crack, leaves.", "Without this light the elephant gets a tree.")
b(("hook", 5), "Taking information from other words is called attention. ChatGPT uses it, too.", [
  ("The shutter opens, the light runs again from `elephant` to `trunk`", "Taking information from other words"),
  ("Snow falls and sticks on the cloth as ATTENTION (set piece 4). No other arcs: nobody explained them yet", "is called attention"),
  ("The camera rises over the roof: other small theaters with a light in each, to the horizon (set piece 15, moved here, no counter, no label, no claim of a number)", "ChatGPT uses attention, too")],
  "Up and in on the cloth.", "A chord that comes backward, snow, felt.", "The thing that I saw has a name.")
b(("hook", 6), "Three questions, three steps: compare, share, mix.", [
  ("Three lines of snow on the cloth, one for each question", "How does trunk find elephant? How much does it take? What does it take?"),
  ("The three names light in the lines, go up, and are the strip at the top, for the whole film", "Three steps: compare, share, mix")],
  "Still.", "Three taps.", "I know what will come.")

b(("same", 0), "The sentence becomes seven tokens: five words, the period, and an end mark.", [
  ("A gap opens between the blocks: five words, one after the other", "five words"),
  ("The block `.` is lit, then the block `end` (the translator adds it) slides in as the seventh: `7 tokens: 5 words + . + end`", "the period, and an end mark")],
  "Straight on, table height. First grey of the morning.", "Seven soft clicks.", "We have seven tokens, and I can count them.")
b(("same", 1), "Each token becomes a list of numbers. Trunk starts with the same list in each sentence.", [
  ("Under each block a drawer opens, and a ribbon of cells flies out and lies down under its block (set piece 5). Digits are readable only at `trunk`: -0.09, 0.80, 0.21, -0.37", "Each token becomes a list of numbers"),
  ("Two other sentences slide in behind: `A tree has a trunk`, `A car has a trunk`. Their ribbon under `trunk` flies to ours and lies on it: cell on cell, equal", "Trunk starts with the same list in each sentence")],
  "Along the ribbons.", "A run of notes that follow the values, the same run three times.", "A list belongs to each token. The list of trunk is always the same at the start.")
b(("same", 2), "This list alone cannot say which trunk. So our elephant has no trunk yet. The other tokens must help. All seven lists go into step one.", [
  ("Over the list of `trunk` the three shadows stand with question marks, small", "cannot say which trunk"),
  ("The trunk of the shadow on the cloth goes away as ink in water: the elephant stands there without it, until mix 6. It goes away here, not at same 0", "So our elephant has no trunk yet"),
  ("The other blocks light up", "The other tokens must help"),
  ("All seven ribbons roll up and travel to the right, through the first arch with the sign `1 compare`. The camera goes with them", "All seven lists go into step one")],
  "From the three shadows to the elephant without a trunk, then to the arch, with the lists.", "Ink, then seven rolls on wood.", "Why the elephant has no trunk now. We have seven lists. They go into step one.")

b(("compare", 0), "Step one: compare. The question is how trunk finds elephant.", [
  ("The strip: `compare` lights. The seven blocks and their ribbons arrive. The elephant on the cloth has no trunk", "Step one: compare"),
  ("`trunk` and `elephant` are lit, the space between them is dark", "How does trunk find elephant")],
  "Straight on. Morning: snow light through the dock door.", "A tap.", "I know the question of this step.")
b(("compare", 1), "From its list, trunk makes a query: a question in numbers, not words. Each token makes a key: a label in numbers.", [
  ("The ribbon of `trunk` runs as sparks into a groove under it, and two cells come out: `1.3` `1.9` (set piece 6)", "From its list, trunk makes a query"),
  ("The two cells are framed as the query. No speech mark with letters stands there: the numbers are the question. `query = a question in numbers`", "a question in numbers, not words"),
  ("Each ribbon runs into its groove, and at the front of each block two cells come out, one after the other from left to right. Also at `trunk`", "Each token makes a key"),
  ("The key cells take the shape of a luggage label with a cord, a light outline around the numbers: `key = a label in numbers`", "a label in numbers")],
  "In on `trunk`, then back to seven columns. A rest of 1.5 s: the labels stay.", "Sparks, two stamps, seven slides.", "The query is a question in numbers, each key is a label in numbers. Nobody can read them in words.")
b(("compare", 2), "Both are lists, and the two numbers that decide are shown. The better they match, the higher the score.", [
  ("Behind the two cells of each, 62 more cells are seen, dim, in depth: long lists", "Both are lists"),
  ("The two in front of each are lit: two of the query, two of each key", "we show the two numbers that decide"),
  ("The query stands over the key of elephant and then over the key of `has`. A tall and a short pillar of cold light stand over the two", "The better they match, the higher the score")],
  "Straight on.", "One bright note, one dull note.", "The two numbers that decide. A score says how well they match.")
b(("compare", 3), "Trunk asks elephant. First number of the query times first number of the key gives an area. When both are large, the area is large: a match.", [
  ("The query travels on the white line from `trunk` to `elephant` and stops over its key", "Trunk asks elephant"),
  ("The first number of the query, 1.3, is drawn as a width on the floor, the first number of the key, 6.6, as a height. The numbers stay at the two edges", "First number of the query times first number of the key"),
  ("The area between the two edges fills with cold light: `1.3 x 6.6 = 8.58`. Same scale for all areas of the film", "gives an area"),
  ("The height of 6.6 is seen beside the height of 0.8 of `has` for one look: a tall area and a flat one. Then only the tall one stays", "When both are large, the area is large: a match")],
  "In on the column of elephant, the area stands large at its right. The rest of 1.6 s is still.", "One tick, light that fills, one full note.", "Why to multiply finds a match: two large numbers make a large area.")
b(("compare", 4), "Second times second is below zero: a small area, taken away. Together, the score is 8.", [
  ("1.9 as a width, 0.3 as a height down (the number is -0.3): a small area, dark, with an edge of light: `1.9 x -0.3 = -0.57`. The minus sign is the one in front of 0.3", "Second times second is below zero: a small area"),
  ("The small dark area goes onto the large one, and a piece of the same size goes out of it", "taken away"),
  ("What stays melts into one plate: `8.58 - 0.57 = 8.01`, and 8.0 is stamped in brass over `elephant`", "Together, the score is 8")],
  "The same frame.", "One tick, a bite, one stamp.", "How a score is made. I could do it.")
b(("compare", 5), "Trunk asks each token, also itself. At the period, nearly all of the area is taken away: a score of 0.1.", [
  ("The query goes on to each other key and then to the key of `trunk` itself. At each one a score is stamped: 1.2, 0.7, 0.8, 2.5, and 2.2 at `trunk`", "Trunk asks each token, also itself"),
  ("At the period the two areas are drawn, in the same scale as at elephant: 1.43 and 1.33, nearly equal. The second is taken away, a thread of light stays", "At the period, nearly all is taken away"),
  ("`0.1` is stamped over the period", "a score of 0.1")],
  "With the query along the row, then in on the period.", "Six smaller stamps, the last one nearly without a tone.", "What a bad match looks like. Each token has a score now, trunk too.")
b(("compare", 6), "Seven scores. Trunk has found elephant. The scores go on to step two.", [
  ("It gets dark. Each key answers with a pillar of cold light, as high as its score (set piece 7)", "We have seven scores"),
  ("The pillar of elephant flares to the roof, a thin line from `trunk` to `elephant` stays", "Trunk has found elephant"),
  ("The query and the keys go dark. The seven score plates lift off and travel through the second arch, `2 share`", "All scores go on to step two")],
  "Wide, then with the plates through the arch.", "Seven notes, as high as the scores. Then plates on wood.", "We have seven scores. They go on.")

b(("share", 0), "Step two: share. The question is how much trunk takes from each token.", [
  ("The strip: `share` lights. The seven score plates land over their blocks", "Step two: share"),
  ("From each block a dark way to `trunk` is seen for a moment, all seven equal", "How much does trunk take from each token")],
  "Straight on. Noon from the roof hatch.", "Seven landings.", "I know the question of this step.")
b(("share", 1), "A rule called softmax turns each score into a share of one hundred percent. Each lamp is one share. The viewer guesses how much elephant gets.", [
  ("A brass press `softmax` comes down behind the seven plates", "A rule called softmax"),
  ("The plates begin to glow and lift their edges, not yet turned", "turns each score into a share"),
  ("One bar of white light, `100 %`, comes down over the whole stage", "one hundred percent"),
  ("Seven lamps come up, one at each block, all equally dim: no share is shown yet. The lamps come up on these words and not before", "Each lamp is one share"),
  ("At the bar over elephant a question mark moves left and right. Then all is still", "Your guess: how much goes to elephant")],
  "Straight on, held.", "A heavy brass tone, seven small glass sounds, then the clock of the house ticks three times.", "Softmax makes shares, one lamp for each. I have a guess.")
b(("share", 2), "99 percent.", [
  ("All light of the theater drains: 1,000 sparks run along the bar, 990 of them into the lamp of elephant, the six others get 1, 1, 1, 3, 0, 4 and drip in. Each lamp is as bright as its share (set piece 8). The plate 99.1 stays over elephant", "99 percent")],
  "Held, then a small push on the number.", "Drop of the music, rush, one low hit.", "Much more than I thought.")
b(("share", 3), "Softmax makes the lead of elephant larger. A share from softmax is called an attention weight.", [
  ("Two pillars side by side, scores 8.0 and 2.5, become 99.1 and 0.4 percent", "Softmax makes the lead of elephant larger"),
  ("Each plate turns over, on its back stands its share: 0.1, 99.1, 0.1, 0.1, 0.3, 0.0, 0.4 %", "A share from softmax"),
  ("The plates are fixed to the lamps, and all seven are lit with their names: `attention weight`", "is called an attention weight")],
  "Straight on, then along the lamps.", "One rising tone, seven flips, seven clicks.", "An attention weight is how bright the lamp is.")
b(("share", 4), "An attention weight says how much trunk takes, not which word comes next. The attention weights go on to step three.", [
  ("From each lamp the way to `trunk` is lit, as wide as its share and empty: elephant's is wide, the others are hairs, trunk's own (0.3) too", "how much trunk takes"),
  ("The word that comes next is seen small behind the stage as `trompe ?` with its own list of chances, and goes dark: it is another thing. Optional: if there is no place, only the label", "not which word comes next"),
  ("The lamps and the plates with the percents travel through the third arch, `3 mix`", "Each attention weight goes on to step three")],
  "Along the ways, then with the plates.", "A hum, plates on wood.", "It is not the chance of the next word. We have seven attention weights. They go on.")

b(("mix", 0), "Step three: mix. The question is what trunk takes from elephant.", [
  ("The strip: `mix` lights. The lamps land at their blocks with their plates, the way from elephant is wide and empty", "Step three: mix"),
  ("A question mark of light stands in the empty way", "What does trunk take from elephant")],
  "Straight on. Blue afternoon.", "A tap.", "I know the question of this step.")
b(("mix", 1), "Each token makes one more list, its value. The value is what a token hands over.", [
  ("The ribbon of each block (its list, seen again) runs into a third groove, and a ribbon of cells comes out and stands before the lamp like a slide", "Each token makes one more list, its value"),
  ("The slide of elephant is held out toward `trunk`", "what it hands over")],
  "Low, along the lamps.", "Seven small glass sounds.", "The value is one more list. It is what is handed over.")
b(("mix", 2), "Trunk takes 99 percent of elephant's value.", [
  ("The lamp of elephant, as bright as 99 percent, shines through the slide, and the cells run along the wide way to `trunk`", "Trunk takes 99 percent of elephant's value")],
  "Straight on, the seven lamps in a row.", "One full tone.", "How much comes from elephant.")
b(("mix", 3), "This is the light of the hook: elephant's value on its way to trunk.", [
  ("The frame of the hook: the light runs from `elephant` through the channel to `trunk`. In the light one sees the cells of the value travel", "This is the light from the start: elephant's value, on its way to trunk")],
  "Match to 0:30: the same frame, the same run.", "The same light that runs as in the hook.", "Now I know what the light is.")
b(("mix", 4), "The first number of elephant's value is 2.43; trunk gets 2.41. The other six add almost nothing.", [
  ("In the slide of elephant the first cell stands up and is lit: `first number of elephant's value: 2.43`", "The first number of elephant's value is 2.43"),
  ("The cell passes the plate of 99.1 % and loses a thin strip, and arrives at `trunk`: `99 % of 2.43 = 2.41`. The plate and the sum stay in the picture, the voice says only the result", "trunk gets 2.41"),
  ("The first cells of the six others (without digits) pass their hairs and become grains: `the other six: 0.00`. All fall into one cell at `trunk`", "The other six add almost nothing")],
  "In on the column of elephant, then to `trunk`: one move, no stop of the picture.", "A stamp, a slide, six grains.", "One number, one multiplication and one sum. I can do it.")
b(("mix", 5), "The same with each number gives the mix, a list again.", [
  ("The second, the third, ... cell of each slide run along the ways, faster and faster, 64 times, each makes one cell at `trunk`", "The same with each number"),
  ("At `trunk` lies a whole ribbon: `mix: a list`", "gives the mix, a list again")],
  "Back, so that all seven lamps and the ribbon are seen.", "A run of notes, then one chord.", "The mix is a list, made number by number.")
b(("mix", 6), "The mix is added to trunk's list. Trunk's list has something of elephant in it. The translator takes all seven lists through more steps, then picks the French word.", [
  ("Front view: two rows, named, `mix` above and `trunk's list` below, cell over cell. The row above comes down into the row below. The mix goes through one more groove first (the learned step of `under.md`), and 15 other thin ribbons come down, too, dim", "The mix is added to trunk's list"),
  ("Each cell of `trunk`'s list lights by how much it changed. No frames, no count of cells", "has something of elephant in it"),
  ("The seven ribbons rise together and go into a tunnel of dim frames, `more steps`, without detail (the picture tells that we skip them)", "The translator takes all seven lists through steps that we skip"),
  ("The seven ribbons come out on the other side at the translator's desk: `trompe = elephant's trunk`. On the word the trunk of the elephant grows as ink in water (set piece 10)", "then picks the French word")],
  "From `trunk`, with the ribbons through the steps and up to the cloth.", "Soft clicks, a short hum, then the warm chord.", "The elephant's information is in trunk's list. The translator goes on with all seven lists, and picks the word.")

b(("swap", 0), "How do we know what the key decides, and what the value decides?", [
  ("A second, equal theater slides in at the right, empty. The label `what does the key decide? what the value?`", "How do we know what the key decides"),
  ("At both `trunk` blocks the key cells light, then the slides with the values", "and what the value")],
  "Back, until both are in frame, symmetric. Dusk.", "Wood on wood.", "A question, and I want to see how one finds it out.")
b(("swap", 1), "A camel has no such nose. The translator is asked anyway: A camel has a trunk.", [
  ("On the second cloth comes the shadow of a camel, with its short nose", "A camel has no such nose"),
  ("The blocks of the second theater land: `A` `camel` `has` `a` `trunk` `.`", "A camel has a trunk")],
  "In on the second theater.", "Five blows of wood.", "The sentence is odd, and it is meant to be.")
b(("swap", 2), "Camel gets 97 percent. The value of camel is another list. The translator writes tree trunk, its usual word in such sentences.", [
  ("The lamp at `camel` gets bright, clearly the brightest: `97 %`", "Camel gets 97 percent"),
  ("The ribbon of camel's value beside the ribbon of elephant's: other cells along the whole ribbon", "Its value is another list"),
  ("The shadow of the camel gets a tree for a nose: `tronc = tree trunk`", "The translator writes: tree trunk"),
  ("The word `tronc` stays lit, a small row of the same word behind it", "its usual word in such sentences")],
  "From the lamp to the two ribbons, then to the camel's cloth.", "One tone, two runs of notes, the dull note.", "Nearly all of the 100 percent goes to camel, but another list comes, and another word.")
b(("swap", 3), "In the elephant sentence, camel's value is put in. Nothing else changes: elephant still gets 99 percent. What will the translator write?", [
  ("The camel theater goes dark. The hands take the slide of elephant out of its place, and put in the slide of camel (set piece 11, first half)", "In the elephant sentence, we put in camel's value"),
  ("Blocks, keys, lamp do not move, `99 %` is lit", "Nothing else changes: elephant still gets 99 percent"),
  ("The elephant's cloth goes blank with a question mark, 2 s", "What will the translator write")],
  "On the left theater only.", "Handle, set-down, then nothing.", "One change. I have a guess.")
b(("swap", 4), "Tree trunk.", [
  ("The shadow of the elephant gets a tree: `tronc = tree trunk`", "Tree trunk")],
  "In on the elephant.", "Crack.", "The value made the change.")
b(("swap", 5), "The other way: in the camel sentence, elephant's value is put in. The translator writes elephant's trunk.", [
  ("The elephant theater goes dark, the camel theater is lit", "The other way"),
  ("The hands put the slide of elephant in at `camel` (set piece 11, second half)", "in the camel sentence, we put in elephant's value"),
  ("The shadow of the camel grows an elephant's trunk: `trompe = elephant's trunk`. Hold it, then both theaters are lit", "The translator writes: elephant's trunk")],
  "On the right theater, then both.", "Handle, set-down, a small trumpet, far.", "The other way works, too. Funny.")
b(("swap", 6), "Query and key decide how much trunk takes. The value decides what trunk takes.", [
  ("The lamps and percents light: `query and key: how much`", "how much trunk takes"),
  ("The two slides light: `value: what`", "The value decides what trunk takes")],
  "Straight on, both theaters.", "Two notes.", "The difference between a key and a value.")

b(("cut", 0), "Back to the cut. Nothing comes through this connection.", [
  ("One theater again, the light runs from `elephant` to `trunk`, as in the hook. The glove shuts the shutter: slam, snow from the roof (set piece 12)", "Back to the cut"),
  ("The light stops at the shutter. `99.1 %` falls off, a dash stays", "Nothing comes through this connection")],
  "The frame of the hook. Evening.", "Slam, silence 0.5 s.", "I know this picture. Now I can explain it.")
b(("cut", 1), "The other six share the one hundred percent. So the mix is another list.", [
  ("The bar `100 %` is dealt to the six: 11.3, 7.0, 7.8, 30.6, 3.8, 39.6. Their shutters open to these widths, six lights run into the bowl", "The other six share the one hundred percent"),
  ("The whole ribbon in the bowl is seen: other colors along its whole length (`lists.json`, mix with the cut). No single cell is named", "the mix is another list")],
  "From the bar to the bowl.", "Six soft openings, another run of notes.", "Where the 100 percent went, and that the mix is another list.")
b(("cut", 2), "With this list, the translator writes its usual word again: tree trunk.", [
  ("The other ribbon rises to the cloth, the shadow gets its tree: `tronc = tree trunk`", "its usual word again: tree trunk")],
  "Up to the cloth.", "The dull note of the hook.", "That is why the elephant got a tree.")

b(("scale", 0), "All this was one head: the numbers that make queries, keys, and values. Learned in training, the same for each sentence.", [
  ("Our theater gets a frame of light, and under the stage the three grooves are named: `head: numbers that make queries, keys, values`. The grooves hold still for all of the beat", "one head"),
  ("The grooves light, one after the other", "numbers that make queries, keys, and values"),
  ("Paper with English and French lines runs through the grooves one time and is gone", "Learned in training"),
  ("The blocks of two more sentences go over the same grooves, the lists that come out differ, the grooves do not", "the same for each sentence")],
  "Low under the stage, then back, until the side walls are in frame. Night.", "Three notes, paper under stone, a hum behind the wall.", "What I saw has a name: head. Its numbers stay, the lists change.")
b(("scale", 1), "Each of the seven tokens can take from each of the seven: 49. The translator reads with 96 heads: 4,704 connections.", [
  ("Over the seven blocks 49 arcs are drawn, seven from each token: `7 x 7 = 49 connections`", "Each of the seven tokens can take from each of the seven: 49"),
  ("The camera rises: 96 theaters in 6 rows of 16 (`heads.json`)", "96 heads"),
  ("All their arcs light as one web (set piece 2), each as bright as its weight: `96 heads x 49 = 4,704`", "4,704 connections")],
  "Up, through the snow.", "Seven strums, then a choir, shimmer.", "Where 4,704 comes from.")
b(("scale", 2), "They were cut one at a time. Only this one changed the translation.", [
  ("A wave closes and opens each pane: one at a time in the first house, then at most one house at a time (set piece 13). One small cloth shows the elephant all the time", "We cut them one at a time"),
  ("At one arc all stands still: ours, from `elephant` to `trunk`. The small cloth turns to the tree. `1 changed the translation`", "Only this one changed the translation")],
  "Over the web, then in on the one.", "A rain of clicks, stop, a low bell.", "It was exactly this one.")

b(("recap", 0), "First, compare: the query of trunk meets each key.", [
  ("The frame of the first theater, ghost light. `trunk` is lit, its query goes over the keys, the pillar of elephant rises", "First, compare: the query of trunk meets each key")],
  "The frame of compare 6, then back.", "The note of step one.", "First ...")
b(("recap", 1), "Then, share: softmax turns each score into an attention weight. Then, mix: trunk takes the values.", [
  ("The lamp of elephant gets bright, the others are near dark: 99 %", "softmax turns each score into an attention weight"),
  ("The cells of the values run to `trunk`, the ribbon of `trunk` lights where it changed. The third door is short", "mix: trunk takes the values")],
  "The frames of share 2 and mix 3, one move.", "The notes of step two and three.", "Then ... Then ...")
b(("recap", 2), "The word trunk asks, and the word elephant answers: you are my nose.", [
  ("**The last picture is the first one, changed:** the stage in the snow, `elephant` and `trunk`. The white line of the query goes from `trunk` to `elephant`", "So the word trunk asks"),
  ("The light comes back from `elephant` to `trunk`, and the elephant has its trunk on the cloth: `trompe = elephant's trunk`", "the word elephant answers"),
  ("The elephant touches the block `trunk` with the shadow of its trunk. `You are my nose.` stands at its mouth", "you are my nose")],
  "The exact frame of 0:03.", "A question of two notes, the warm chord, then only wind.", "A sentence that I can tell a child.")

T = {"hook": "The riddle", "same": "What we start with", "compare": "Step 1: compare", "share": "Step 2: share", "mix": "Step 3: mix", "swap": "Test 1: key and value", "cut": "Test 2: the cut, explained", "scale": "One of many", "recap": "The answer"}
o = ["# Storyboard", "", "Script 11, the didactic voice. Each time is from `timing.json` (voice af_heart, speed 1.0) and `data/labels.py`, which `data/check.py` turned into times. 1920 x 1080, sizes in px. `data/storyboard.py` writes this page.", "",
     "**The law of this storyboard:** nothing important moves in silence. For each thing that moves or lights, the list says which words of the voice name it, and it moves ON these words: not before, not after. A thing with no words of the voice does not move (only snow, wind and the elephant that breathes). No label stands that the voice does not say.", "",
     "## The place", "",
     "A small wooden shadow theater in a snowy town, from one night to the next. The stage is one slab of dark graphite with seven slots. Tokens are blocks of limewood with raised red letters (no dots in this film: a dot would be a sign that nobody explains). Under each block lies its ribbon of cells: its list. Query: two cells that travel on a white line. Keys: two cells at the front of each block. Attention weights: how bright the lamp of each token is (not shutters, in share, mix and the second test). Values: the list that stands before each lamp like a slide; the light takes it to `trunk`. A cut is a closed shutter. Only the swap moves slides. Behind hangs the cloth with the shadow of what the translator writes, and its two words.", "",
     "**The light has one meaning, all through the film:** information that goes from a token to `trunk`. The hook shows it, mix 3 says what it is. It is the light of one head: the label and the picture never say \"all information\". Until mix 2 no light runs in a channel again: in compare a thin white line is the query, in share the sparks are the shares (along the bar, not in the channels).", "",
     "**A product is an area of light** (compare 3 to 5): width times height, in one scale. A negative product is an area that is taken away.", "",
     "**The carry-over is a journey:** lists (same 2), scores (compare 6), attention weights (share 4), the list of trunk (mix 6). Each time the things themselves travel through an arch to the next place, while the voice says it. The arches have the signs `1 compare`, `2 share`, `3 mix`.", "",
     "**The shadow is the one comparison.** Under each shadow of an answer stand two words: `trompe = elephant's trunk`, `tronc = tree trunk`. From same 2 (\"So our elephant has no trunk yet\") to mix 6 the elephant on the cloth has no trunk. The voice names one thing of the theater: \"Each lamp is one share\" (share 1). It never says stage, shutter, shadow or cloth.", "",
     "**The same numbers in each picture** (`facts.json`): query 1.3, 1.9, the keys, scores and weights as in `data/labels.py` (rows `row.*`). The exact weights add up to 100.1 after rounding.", "",
     "**Set pieces** (numbers of `setpieces.md`): 1, 3, 4, 5, 6, 7, 8, 10, 11, 12 and 13 stay. 2 (the web of 4,704) moves to scale 1. 15 (the theaters to the horizon) moves to hook 5, with no number. 11 (the swap of slides) is told one way at a time: swap 3 and swap 5. 9 (the stair of 2.7), 14 (arcs of GPT), the balance of the push and the counter of 8 billion go out. 16 is replaced by the last picture.", "",
     "**Light of the day:** night (hook), first grey (same), morning (compare), noon (share), blue afternoon (mix), dusk (swap), evening (cut), night from above (scale), ghost light (recap). Snow lights all of it.", ""]
seen = None
for x in c["beats"]:
    k = (x["scene"], x["beat"]); who, moves, cam, sound, knows = B[k]
    if x["scene"] != seen:
        seen = x["scene"]; s = c["film"]["scenes"][seen]
        o += [f"## {T[seen]} ({mm(s['start'])} to {mm(s['end'])}, {s['words']} words, {s['words a minute']} a minute)", ""]
    o += [f"### {seen} {x['beat']}, {x['at']} to {mm(x['end'])}", "", f"> {x['say']}", ""]
    lab = [l for l in c["labels"] if (l["id"].split('.')[0] == seen or l["id"].startswith(("row.", "map."))) and x["start"] - 0.45 <= l["on"] < x["end"] - 0.45]
    if lab: o += ["- **On the screen:** " + "; ".join(f"`{l['text']}` ({l['px']} px, {mm(l['on'])} to {mm(l['off'])})" for l in lab) + "."]
    o += [f"- **Who does what to what:** {who}", "- **What moves, and the words that name it:**"] + [f"  - {m}. *\"{w}\"*" for m, w in moves]
    o += [f"- **Camera:** {cam}", f"- **Sound:** {sound}", f"- **The viewer knows:** {knows}", ""]
    for m, w in moves:
        for part in w.split(" / "):
            q = part.rstrip(".?").lower()
            if q not in x["say"].lower() and not all(p.strip().rstrip(".?").lower() in x["say"].lower() for p in q.replace("?", ".").split(". ")): print("words that the beat does not say:", k, part)
open(F + "storyboard.md", "w").write("\n".join(o))
used = {l["id"] for x in c["beats"] for l in c["labels"] if (l["id"].split('.')[0] == x["scene"] or l["id"].startswith(("row.", "map."))) and x["start"] - 0.45 <= l["on"] < x["end"] - 0.45}
print("labels not placed:", [l["id"] for l in c["labels"] if l["id"] not in used], "beats:", len(B), len(c["beats"]))
