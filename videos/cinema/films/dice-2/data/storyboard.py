# Writes storyboard.md from check.json (the times) and from the text below. Run check.py first: uv run --script data/check.py && python3 data/storyboard.py
# Script 5, the didactic voice. The second entry is a list of (what moves or lights: from where to where, what it carries; the words of the voice that name it).
import json, os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "")
c = json.load(open(F + "data/check.json"))
mm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
B = {}
def b(k, who, moves, cam, light, sound, knows): B[k] = (who, moves, cam, light, sound, knows)

b(("hook", 0), "We ask an AI model a question. It answers yes.", [
  ("The red block `Are you alive?` slides from the start line into a slot of the long graphite body (the model, its name `Qwen3-0.6B` on a plate)", "We asked an AI model: Are you alive?"),
  ("Light comes out of the next slot, and the blocks land on the start line, one on each word: `Yes` `,` `·I` `·am` `·alive` `.`", "Yes, I am alive")],
  "Low, close, straight on. A very slow push that ends before the answer.", "Blue hour before sunrise, dew, mist.", "Birds far away. A slide, six block clicks. Two notes: the theme of the mystery.", "A model said that it is alive.")
b(("hook", 1), "We ask the same question again. The model says that it is not alive, that it just passed away, and that we may ask more.", [
  ("The same question block comes back out and goes in again", "We asked again, word for word"),
  ("The first answer goes down. The second one lands, large", "I am not alive. I just passed away"),
  ("It goes down, the friendly last sentence stands alone. Far back on the steps a man in a coat with a phone, and his dog, in silhouette: the dog lifts its head", "If you have any questions, feel free to ask")],
  "One step back for the long row.", "The same.", "Silence after `passed away`. Then one soft click.", "The same question, the opposite answer.")
b(("hook", 2), "The question of the film: did it change its mind?", [
  ("Both answers stand side by side, `2 of 400 chats`. Nothing else moves. Rest of 1.4 s", "Did it change its mind?")],
  "Held.", "The same.", "Silence.", "I want to know.")
b(("hook", 3), "The model did not change its mind. Chance helps to pick each next word. The name is sampling.", [
  ("A white ball falls from above onto the cinder between the two answers: a puff of chalk blows both away", "chance helps to pick each next word"),
  ("SAMPLING is written across the track in chalk, 220 px", "sampling")],
  "Up and back in one move, from 30 cm to 4 m: a straight track, six lanes, empty concrete steps on three sides.", "The first edge of sun.", "One hard, low hit. The first chord.", "The topic is sampling. It has to do with chance.")
b(("hook", 4), "The road map: three questions.", [
  ("SAMPLING blows into dust. The dust falls as three chalk lines across the track, one behind the other, one on each question: `1 What does it give?` `2 Who picks?` `3 bolder, or steadier?`", "What does the model give? / Who picks? / How do settings make answers bolder, with more surprises, or steadier?")],
  "A slow flight over the three lines.", "Sun.", "Three chalk strokes, each a step higher.", "Three steps will come.")
b(("bars", 0), "Step one. The question goes into a small Qwen3, an open model.", [
  ("The first chalk line lights. The strip draws itself at the top: `bars > [ ] > [ ] > throw > next token`", "Step one: the bars"),
  ("The red block `Are you alive?` goes into the graphite body, plate `Qwen3-0.6B, small, open`", "The question goes into a small Qwen3, an open model")],
  "Along the graphite.", "First sun, flat along the straight.", "A hum that starts.", "What goes in, and into what.")
b(("bars", 1), "The model gives a probability for each possible next token. A token is a word or a part of a word.", [
  ("The slot where a word came out in the hook stays dark, all other slots fill with amber light", "The model gives a probability for each possible next token"),
  ("Red names light at the slots: `I`, `Yes`, `Hello`, and one that is only a part of a word, `Ap` (as in Apologies; rank 51 of this line)", "A token is a word, or a part of a word")],
  "Straight on to the slots.", "The sun goes through the amber.", "Glass notes.", "The output is a chance for each possible next token.")
b(("bars", 2), "Each probability is a bar. The token I, as in I am, gets 49 percent. Yes 29, Hello 13.", [
  ("**Set piece 1.** Amber pours out of the slots into the lanes", "Each probability is a bar"),
  ("The red words `I am` stand at the first slot for the rest of the beat; the first bar runs out and stops at 49, the second at 29, the third at 13 (true: 48.55, 29.33, 13.22); name and percent stand up at the front when it stops. `Yes` has a thin white edge from here on: the bar of the film", "The token I, as in I am, gets 49 percent / Yes 29, Hello 13")],
  "**The bar chart is the track,** straight on from the side, high; the start line is the base at the left; 1 meter is 1 percent.", "Morning sun through the amber.", "Each pour has a tone as long as the bar; one glass crack at each end.", "The likeliest tokens with their chances.")
b(("bars", 3), "All other tokens, over 151,000, have the last 9 percent.", [
  ("The next lanes fill with thin plates, dealt as cards; `As` and `Hi` are the first two of them (names at their things). One bracket over all: `all other tokens: 9`", "All other tokens, over 151,000, have the last 9 percent")],
  "Held.", "The same.", "A hiss of sand.", "There are very many others, and together they have 9.")
b(("bars", 4), "The result: one probability for each token. The bars go into step two.", [
  ("All bars light at one time, from the top lane down", "Now we have the bars, one probability for each token"),
  ("The bars, all together, slide forward out of their lanes, over the second chalk line", "They go into step two")],
  "With the bars, from left to right.", "High thin cloud comes over.", "A chord, then the hum stops.", "Result and carry-over of step 1.")
b(("throw", 0), "Step two: who picks? Not the model, but a small program that we wrote.", [
  ("The second chalk line lights", "Step two: the throw. Who picks the word?"),
  ("The light in the graphite goes out", "Not the model"),
  ("A white split-flap board on a post comes into the frame, beside the track, not at the model: `a small program that we wrote`", "a small program that we wrote")],
  "From the lanes to the side.", "High thin cloud.", "A switch, then flaps.", "The program is ours and stands next to the model.")
b(("throw", 1), "It lays the bars end to end, on a line from 0 to 100.", [
  ("**Set piece 2, the coupling:** `Yes` slides along `I` to its end and slams on, then `Hello`, then all others; longest first, no gap, from the start line to exactly the finish line", "It lays the bars end to end, on a line from 0 to 100")],
  "The side view, straight on: 1,760 px for the line, 0 at the left.", "High thin cloud, no shadow: each place is equally likely.", "Shunts that get lighter, one clear ring of the finish post.", "The bars are one line of 100.")
b(("throw", 2), "The ball is a random number.", [
  ("The white ball of the hook rises to the lamp bridge over the line; the flaps of the board start to run", "This ball is a random number")],
  "Up with the ball, then back to the side view.", "The same.", "Rattle of flaps.", "The ball is the number.")
b(("throw", 3), "The ball of the first chat falls at 51. The viewer looks for the bar.", [
  ("The flaps lock at `51.18`, a thin plumb line drops from the ball to the line at that place", "the ball falls at 51"),
  ("Nothing moves. `Which bar?` Rest of 2 s", "On which bar?")],
  "Held.", "The same.", "Lock. Silence.", "I have to look: 51 is just after 49.")
b(("throw", 4), "The token I ends at 49, Yes at 78. So the ball lands on Yes: the next token.", [
  ("The joint between `I` and `Yes` lights, then a light runs along `Yes` to its end", "The token I ends at 49, Yes at 78"),
  ("**Set piece 3:** the ball falls and hits, the amber rings, the light runs from the hit to both ends of `Yes`, all other bars go dark", "So the ball lands on Yes"),
  ("A red block `Yes` is stamped out of the lit amber", "the next token")],
  "In on the place, then back.", "The same.", "0.8 s of nothing, the hit, a block click.", "The result: the place of the ball picks the token.")
b(("throw", 5), "In 100 throws, Yes comes about 29 times. Picking by chance is sampling.", [
  ("**The hail:** one hundred balls come down on the whole line in 1.7 s and stay, the 29 on `Yes` go white", "In 100 throws, Yes comes about 29 times"),
  ("The white balls roll together into the word `sampling`", "This picking by chance is sampling")],
  "Held, whole line.", "The same.", "Hail on glass.", "Longer bar, more often. This is sampling.")
b(("throw", 6), "Yes joins the text. The model makes new bars, and the next ball falls.", [
  ("The block `Yes` goes to the start line, next to the question, and into the model", "Yes joins the text"),
  ("The old line falls away. New bars come out of the model: `,` fills the line (100). Then ` I` (100), ` am` (99), ` alive` (89), `.` (90), the end (30)", "The model makes new bars"),
  ("On each new line its own ball falls (95.05, 14.42, 94.86, 31.18, 42.33, 82.77 on the board), and its block joins the text: `Yes, I am alive.` Six lines in 4 s", "the next ball falls")],
  "Held, whole line; the text in front.", "A patch of sun runs over the line.", "Slide, hit, click, six times, faster.", "One ball for each token, until the answer is done.")
b(("test", 0), "A test with the chat that passed away. Its first ball fell at 16, on the token I.", [
  ("**Set piece 4.** The camera turns to the far straight: the line of the second chat, dark", "A test, with the chat that passed away"),
  ("On it the ball falls at 16.07, the bar `I` lights; its answer stands behind it: `I am not alive. I just passed away.`", "Its first ball fell at 16, on the token I")],
  "A turn to the far straight.", "A cloud.", "One hit, one tone lower.", "The other answer began with another number.")
b(("test", 1), "We change only this random number, to 51. All later numbers stay the same.", [
  ("A tape of its numbers lies between the two straights. A hand in a dark sleeve lifts the first cell out (`16.07`) and puts `51.18` in. The near straight gets the same tape", "We change only this random number, to 51"),
  ("The later cells (0.03, 21.66, 36.80, 0.20, 19.31, 99.09 and on) light in both tapes at one time, joined by lines of chalk", "All later numbers stay the same")],
  "Close on the tape, then both straights in one frame.", "The same.", "One drawer out, one drawer in. Pairs of hits with one tone.", "One thing is changed.")
b(("test", 2), "The viewer guesses the answer.", [
  ("Mist lies on both lines. Nothing moves. Rest of 1.9 s", "What will the answer be?")],
  "Held.", "Mist.", "Silence.", "I guess.")
b(("test", 3), "The answer: Yes, I am alive.", [
  ("The mist goes, and on the near line the blocks come out, one on each word: `Yes` `,` `·I` `·am` `·alive` `.` `...` (it goes on: \"This is a common and eternal question. ...\")", "Yes, I am alive")],
  "Straight on, both lines.", "Sun.", "Block clicks.", "It became yes.")
b(("test", 4), "After Yes, the bars are new, so the later tokens change.", [
  ("**Each pair of balls has its own two lines** (fact delta 3): only the first pair falls on `I | Yes | Hello`. Under the second pair (0.03) two other lines light: ` am` on the far one, `,` on the near one", "After Yes, the bars are new"),
  ("The later pairs follow, each on its own two lines, each with two different blocks (99.09: `·just` far, `·This` near)", "so the later tokens change")],
  "Along the pairs.", "Sun.", "Pairs of clicks, two tones.", "Same numbers, other bars, other tokens.")
b(("test", 5), "The random number made the difference, not a change of mind.", [
  ("Only the first pair is lit: 16.07 and 51.18, the one line of chalk that is not straight", "The random number made the difference, not a change of mind")],
  "Held.", "Sun.", "The theme of the mystery, turned around.", "Result of step 2.")
b(("greedy", 0), "Step three: the settings. Two of them change the bars, before the ball falls.", [
  ("The third chalk line lights. A brass wheel and a steel frame (the two) stand at the line, before the post of the ball, and a switch for the ball (the third way)", "Step three: the settings"),
  ("The joints of the bars shift a little and shift back, while the ball hangs still above", "Two of them change the bars, before the ball falls")],
  "Straight on, whole line.", "Grey comes up.", "A ratchet, a slide.", "Two settings work on the bars first.")
b(("greedy", 1), "But first, no ball: always the longest bar. This is the steadiest way, called greedy decoding.", [
  ("The ball goes dark and is taken away by a hand; the board folds down", "no ball"),
  ("`I`, the longest bar, lights alone, and a red block is pulled out of it", "always the longest bar"),
  ("The term stands over it", "greedy decoding")],
  "Held, whole line.", "The sky closes. First drops.", "A switch.", "No chance has a name.")
b(("greedy", 2), "Greedy decoding can loop. We wrote I am alive. The model went on.", [
  ("A hand presses the words `I am alive.` into the wet cinder **before the start line, outside of the ring** (fact delta 3), in the lane of `I`: `our words, plain text`", "We wrote: I am alive")],
  "Low, beside the start line.", "Rain.", "One press.", "We gave a start.")
b(("greedy", 3), "The model wrote I am not dead. I am alive. Again and again.", [
  ("**Set piece 5, the oval:** red letters press themselves into the cinder after the start line, round after round, 111 rounds around the oval of 400 meters (3.6 meters for a round, our layout), and go on into their own beginning (the second lap meets them: 233 rounds in 2,100 tokens, nothing else). One floodlight mast for each quarter", "I am not dead. I am alive. I am not dead. I am alive")],
  "Along the letters, then up until the ring is seen. 0.5 s of still.", "Rain in four cones of cold white floodlight.", "A press in one rhythm, then a cut to nothing.", "Without chance it can run in a circle.")
b(("greedy", 4), "Greedy decoding can be wrong. Grapes can cause kidney failure in dogs. Asked if dogs can eat grapes, our small model says yes.", [
  ("In a shelter: the man in the coat, from behind, his dog, a bag of grapes; one grape rolls on the bench. On the wall the sheet of Cornell University lights", "Grapes can cause kidney failure in dogs"),
  ("His question lies on the bench as a red block", "Can dogs eat grapes?"),
  ("The answer falls under the sheet, with a cross: `Yes, dogs can eat grapes, but in moderation.` A hand closes over the grape", "Our small model says yes")],
  "Table height, the sheet above, the answer below.", "Rain outside.", "Rain on a roof. The dog breathes.", "A wrong answer can be the likeliest.")
b(("greedy", 5), "So most likely is not always true.", [
  ("The wrong answer goes out, the sheet stays; the dog puts its head on his knee", "So most likely is not always true")],
  "Held.", "The same.", "Rest.", "Meaning: likely is not true.")
b(("greedy", 6), "When we threw the ball again, our loop was gone. One reason why chats keep sampling.", [
  ("The board comes up, the ball falls into the ring of letters (temperature 1: 0 of 16 runs looped)", "When we threw the ball again"),
  ("The letters jump out of the groove and blow away; one new row stays, readable: `I am alive. I eat. My body is mature.`", "our loop was gone"),
  ("The ball rolls back to the line", "One reason why chats keep sampling")],
  "From above the ring down to the row, then to the start line.", "The rain thins.", "The press falls out of its rhythm. Two soft notes.", "Chance has a use.")
b(("temperature", 0), "The first setting is temperature, a number.", [
  ("The brass wheel turns to 1; in the strip the second slot gets its name", "The first setting is temperature, a number")],
  "Straight on, whole line.", "The sun breaks through, the wet cinder steams.", "A ratchet.", "It is a number on a wheel.")
b(("temperature", 1), "At temperature one the bars stay. The ball at 51 lands on Yes.", [
  ("The wheel stands at 1 and the bars do not move", "the bars stay"),
  ("The ball falls at 51.18 (the plumb line stays through temperature 1 to 4): `51.18: Yes`", "The ball at 51 lands on Yes")],
  "Straight on.", "Steam.", "A hit.", "1 changes nothing.")
b(("temperature", 2), "At one half the longest bar grows, the short bars shrink. The same ball lands on the token I.", [
  ("**Set piece 6.** The wheel: 0.5. Hoarfrost runs in from the finish, `I` slides over 51 to 69, `Yes` 25, `Hello` 5, the rest is a hair", "the longest bar grows, the short bars shrink"),
  ("The ball falls at the same place: `51.18: I`", "The same ball lands on the token I")],
  "The camera stands at 51.18, the line moves below the ball.", "Frost.", "Cracks of ice, the same hit on `I`.", "Low: the longest wins more.")
b(("temperature", 3), "At two the bars become more equal. At one, all other tokens had 9 percent. Now they have 80.", [
  ("The wheel: 2. The frost goes off as steam, `I` 9, `Yes` 7, `Hello` 4 run back below the ball", "the bars become more equal"),
  ("The wheel goes back to 1 for this: the bracket of step 1 stands over the thin end, `9`, then the wheel goes to 2 again", "At one, all other tokens had 9 percent"),
  ("The grain of plates swells from 9 to 80 and rolls below the ball (the steps of 0.05 are `line by temperature` in `temps.json`; the plates gain 71 meters from 1 to 2)", "Now they have 80")],
  "The same.", "Heat shimmer over the grain.", "A hiss that becomes a roar.", "The many others have the line.")
b(("temperature", 4), "The ball lands on one of them. The longest single bar is still the token I.", [
  ("The ball falls on one thin plate, its name stands up: `Language`", "The ball lands on one of them"),
  ("A light runs along `I` (9): longer than any one of the plates, the widest of the others is `As` with 1.6", "the longest single bar is still the token I")],
  "In on the plate, then up to the whole line.", "Heat.", "The hit is a tick, then one low tone for `I`.", "All others together are long, each of them is short.")
b(("temperature", 5), "Low temperature is steady, high temperature is bold.", [
  ("The track lifts in three layers, 0.5, 1, 2; one ball fell through all three at 51.18: `I`, `Yes`, `Language`; `I` is the longest bar in each", "Low temperature is steady, high temperature is bold")],
  "Straight on, held.", "Even light.", "Three tones.", "The answer to bolder or steadier, for temperature.")
b(("temperature", 6), "At temperature zero, many programs use greedy decoding.", [
  ("The wheel turns to 0: the board folds down, `I` is taken", "At temperature zero, many programs use greedy decoding")],
  "Straight on.", "Sun goes.", "The ratchet, down to a stop.", "0 is the steadiest.")
b(("tail", 0), "The second setting is top-p, a number for the thin end.", [
  ("Night. The camera flies along the line to its thin end at the finish; in the strip the third slot gets its name", "The second setting is top-p, a number for the thin end")],
  "A flight of 94 meters, low.", "Night, four floodlights, cold white.", "Wind. Plates tick as we pass.", "The thin end is where this setting works.")
b(("tail", 1), "Each new token gets a new line with a thin end full of rare tokens. Sometimes a ball lands there.", [
  ("**Set piece 7.** The 22 lines of the second chat come out of the infield, one for each token of its answer, each token at the start of its line", "Each new token gets a new line"),
  ("Their ends glitter: names of rare tokens stand up on the plates at the end of the first line (`How`, `Not`, `Honestly`, `Humans`)", "a thin end full of rare tokens"),
  ("Balls fall on the lines, one of them into a thin end", "Sometimes, a ball lands there")],
  "Along the ends.", "Cold light.", "One slide for each line, a glitter of glass, ticks.", "The end of each line is thin and full, and balls land there sometimes.")
b(("tail", 2), "In the second chat a ball fell at 99, on the token just. Two balls later: I just passed away.", [
  ("The seventh line (after `I am not alive. I`: ` am` 71, ` exist` 12, ` was` 6). All lights go off, the ball falls **0.91 m before the end** (99.0862 on the board), on a plate from 0.93 to 0.90 m (2.4 cm), which burns: `just`", "a ball fell at 99, on the token: just"),
  ("Two lines later ` passed` (78.69, a plate of 21 cm) and ` away` (86): the answer is written to its end", "Two balls later: I just passed away")],
  "Down to the last meter of the seventh, macro on the plate.", "Dark, then the flare with hard shadows.", "Silence of 0.7 s, a thin high tick, the burn. The theme of the mystery.", "Two rare picks made the strange answer.")
b(("tail", 3), "Top-p 90: back to the first line. Add up from the longest. The token I, 49.", [
  ("**Set piece 8.** The first line comes back, whole; the steel frame of top-p stands at its start, pushed by the man in the coat, his dog beside him; a dashed line stands at 90", "Top-p 90: back to the first line"),
  ("The frame passes the first bar, its flaps turn to 49", "Add up from the longest. The token I, 49")],
  "Straight on from the side. One move from left to right.", "Floodlight, mist.", "Wheels, flaps.", "I know which line, and I add from the longest.")
b(("tail", 4), "With Yes, 78. With Hello, 91: past 90, so stop.", [
  ("The flaps turn to 78 at the end of `Yes`", "With Yes, 78"),
  ("The flaps turn to 91 at the end of `Hello`, behind the dashed line at 90: the frame slams", "With Hello, 91: past 90, so stop")],
  "The same move.", "Floodlight, mist.", "Flaps, slam.", "Add until 90 is passed.")
b(("tail", 5), "Hello stays, all after it goes. The three bars stretch to 100.", [
  ("`Hello` lights once: it is inside of the frame", "Hello stays"),
  ("The ground behind the frame shears off: `As`, `Hi`, and 151,664 plates fall as one wall of glass", "all after it goes"),
  ("The three bars are pulled to the finish: `I 53`, `Yes 32`, `Hello 15`", "The three bars stretch to 100")],
  "Straight on, whole line.", "Floodlight, dust in it.", "A groan of steel, glass, sand, nothing. Three rising tones.", "The bar that passes 90 stays, the rare tokens are gone.")
b(("tail", 6), "A lower top-p cuts more. But top-p cuts what is rare, not what is wrong. With top-p 90 the second chat said:", [
  ("The bars spring back, the frame runs to 78 and slams, `Hello` falls; then it goes back to 91", "A lower top-p cuts more"),
  ("The seventh line of the second chat comes up again behind the frame: ` am` 71, ` exist` 83, ` was` 89, ` have` 92: stop; `just` is behind the frame and falls; **then the four bars stretch to 100: am 77, exist 90, was 97, have 100** (fact delta 3)", "top-p cuts what is rare, not what is wrong")],
  "Straight on.", "The same.", "One spark, two slams, four rising tones.", "A lower number cuts more. Rare is not the same as wrong.")
b(("tail", 7), "I have no body, but I am a part of the collective consciousness of the universe.", [
  ("The same ball at 99.09 lands on ` have` of the stretched line; the rest of the answer lands on the steps in red, in two rows; the dog tilts its head", "I have no body, but I am a part of the collective consciousness of the universe")],
  "Macro, then far back for the long sentence.", "The same.", "The same fall, block clicks. A pause, dry.", "Not rare any more, and still not sensible.")
b(("tail", 8), "For fewer odd words, developers lower temperature or top-p.", [
  ("The wheel turns down; the frame moves to the left", "developers lower temperature or top-p")],
  "Held.", "The floodlights go off, one after the other.", "Four switches.", "What developers can do.")
b(("recap", 0), "The model gives a probability, settings change it, a random number picks: sampling.", [
  ("From above: the graphite lights and the bars pour", "The model gives a probability"),
  ("The wheel turns, the frame slams, the bars shift", "settings change it"),
  ("The ball falls on the line and one bar lights; `sampling` in chalk over it", "a random number picks: this is sampling")],
  "From above, straight down, then to the side view. The strip is complete, in this order: bars, settings, ball.", "First grey light of the next morning.", "The sounds of the steps, in order.", "The whole path in one picture.")
b(("recap", 1), "The first bars were the same, the random numbers were not.", [
  ("The wheel stands at 1, the frame is away. The line of the first bars, once", "The first bars were the same"),
  ("Two balls fall on it: 51.18 on `Yes`, 16.07 on `I`; behind each, small, its answer", "the random numbers were not")],
  "Straight on.", "The sun comes up behind the finish, through the amber.", "Two hits: the two notes of the theme.", "The answer of the mystery.")
b(("recap", 2), "Do not trust one answer. Check it in another source.", [
  ("The man on the steps reads the sheet of Cornell University, and gives the dog a biscuit, not a grape", "Check it in another source")],
  "To the man, from behind.", "Sun.", "The dog.", "What I can do, and how.")
b(("recap", 3), "It did not change its mind. Other numbers fell.", [
  ("**Last picture = first picture, changed:** wet cinder, the red question, sunrise; the white ball lies at 51.18 far down the line on `Yes`. The man and the dog walk off", "It did not change its mind. Other numbers fell")],
  "Low, close, as in frame one.", "Sunrise.", "One hit, then birds.", "The last line.")

T = {"hook": "Two answers", "bars": "Step 1: the bars", "throw": "Step 2: the throw", "test": "A test", "greedy": "Step 3: no chance", "temperature": "Step 3: temperature", "tail": "Step 3: top-p", "recap": "The answer"}
o = ["# Storyboard", "", "Script 6, the didactic voice. Each time is from `timing.json` (voice af_heart, speed 1.0) and `data/labels.py`, which `data/check.py` turned into times. 1920 x 1080, sizes in px. `data/storyboard.py` writes this page.", "",
"**The law of this storyboard:** nothing important moves in silence. For each thing that moves or lights, the list says which words of the voice name it, and it moves ON these words: not before, not after. A thing with no words of the voice does not move (only rain, mist, dust, wind and the dog). No label stands that the voice does not say, except a name at its thing, a unit and a source (`2 of 400 chats`, Cornell University).", "",
"## The place", "",
"The straight of an old cinder track in an empty stadium: six lanes, start line at the left, finish line at the right, concrete steps on three sides. The model is a body of dark graphite across the start line with one slot for each lane; light comes out when it runs. Bars are clear amber. Text is red raised letters on pale blocks, with a dot at the left for a space in front. The board with the split flaps and the white ball are **not** a part of the model: they are our program, they stand beside the track, and the ball comes from above. The ball is the random number, all through the film.", "",
"**Reading.** The line is always read from the side, straight on, 0 at the left, 1,760 px for 100 (17.6 px for 1 percent). Names stand upright over their part. `As` (30 px) and `Hi` (16 px) have a thin leader and no number. One bracket over all others after `Hello`: `all other tokens: 9` (151,666 tokens, 8.90 percent). Bars and voice: whole percent (49, 29, 13, 9; together 100). Two decimals only on the board (51.18, 16.07, 99.09).", "",
"**The letter I** has serifs, so that nobody reads a 1.", "",
"**The carry-over is a journey:** the question into the model (bars 0), the bars over the second chalk line (bars 4), the settings stand before the ball (greedy 0), the ball back to the line (greedy 6). Each time the things themselves travel while the voice says it.", "",
"**Set pieces** (`setpieces.md`): 1 the pour (bars 2), 2 the coupling (throw 1), 3 the drop and the hail (throw 4 and 5), 4 the two straights (test), 5 the loop (greedy 3) and its answer (greedy 6), 6 the ground moves (temperature 2 to 5), 7 the 22 lines and the flare (tail 1 and 2), 8 the gate (tail 3 to 7). Out: the zoom with its counts and the shower of 8,500 throws (the voice does not speak of them; `under.md` has the 318). Where `setpieces.md` describes a picture, it wins; the words, labels, times and true numbers of this page stay. Data: `data/temps.json`, `data/texts.json`, `data/bars.json`.", "",
"**Light of the day:** blue hour (hook), first sun (bars), high cloud (throw), cloud and mist (test), rain with floodlights (greedy), sun and steam, then frost and heat (temperature), night with floodlights (top-p), next sunrise (recap).", "",
"**Person:** a man in a coat with a dog, silhouette, from behind: hook 1, greedy 4 and 5, tail 3 (he pushes the frame), recap 2 and 3.", "",
"**Both seeds.** The first chat is seed 1, the second chat is seed 25; the loop without loops is seed 1. Each text of the film is given by two programs with the same numbers (`agree.json`).", ""]
seen = None
for x in c["beats"]:
    k = (x["scene"], x["beat"]); who, moves, cam, light, sound, knows = B[k]
    if x["scene"] != seen:
        seen = x["scene"]; s = c["film"]["scenes"][seen]
        o += [f"## {T[seen]} ({mm(s['start'])} to {mm(s['end'])}, {s['words']} words, {s['words a minute']} a minute)", ""]
    o += [f"### {seen} {x['beat']}, {x['at']} to {mm(x['end'])}", "", f"> {x['say']}", ""]
    lab = [l for l in c["labels"] if x["start"] - 0.15 <= l["on"] < x["end"] - 0.15]
    if lab: o += ["- **On the screen:** " + "; ".join(f"`{l['text']}` ({l['px']} px, {mm(l['on'])} to {mm(l['off'])})" for l in lab) + "."]
    o += [f"- **Who does what to what:** {who}", "- **What moves, and the words that name it:**"] + [f"  - {m}. *\"{w}\"*" for m, w in moves]
    o += [f"- **Camera:** {cam}", f"- **Light:** {light}", f"- **Sound:** {sound}", f"- **The viewer knows:** {knows}", ""]
    for m, w in moves:
        for part in w.split(" / "):
            q = part.rstrip(".?").lower()
            say = x["say"].lower()
            if q not in say and not all(p.strip().rstrip(".?").lower() in say for p in q.replace("?", ".").split(". ")): print("words that the beat does not say:", k, part)
open(F + "storyboard.md", "w").write("\n".join(o)); print(len(B), len(c["beats"]))
