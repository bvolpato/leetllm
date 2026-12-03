#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Writes ../storyboard.md from timing.json (the times of the words) and from the beats below. Checks each label: not too short, not
too many words at one time. A cue is "scene beat word" (start of that word, #2 for its second time), with an offset like +0.5 or -0.2,
or "scene beat" (start of the beat), or "scene beat end"."""
import json, re, sys
from pathlib import Path

D = Path(__file__).parent
T = json.loads((D.parent / "timing.json").read_text())
B, order, now = {}, [], T["intro"]
for sc in T["scenes"]:
    now += T["lead"]
    for i, b in enumerate(sc["beats"]):
        B[sc["id"], i] = {"start": now, "end": now + b["duration"] + b["hold"], "say": b["say"], "words": b["words"], "hold": b["hold"]}
        order.append((sc["id"], i)); now = B[sc["id"], i]["end"]
    now += T["gap"]
VOICE_END = now - T["gap"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def at(cue):
    m = re.match(r"^(\w+) (\d+)(?: ([^\s+#-]+(?:-[a-z]+)?)(?:#(\d))?)?([+-][\d.]+)?$", cue)
    assert m, cue
    b = B[m[1], int(m[2])]; off = float(m[5] or 0)
    if m[3] is None: return b["start"] + off
    if m[3] == "end": return b["end"] + off
    hits = [w for w in b["words"] if norm(w["text"]) == norm(m[3])]
    n = int(m[4] or 1)
    assert len(hits) >= n, (cue, [w["text"] for w in b["words"]])
    return b["start"] + hits[n - 1]["start"] + off


fm = lambda x: f"{int(x // 60)}:{x % 60:04.1f}"
# (scene, beat): labels [(text, px, from, to)], who, moves, camera, light, sound, knows
S = {}


def beat(key, labels, who, moves, named, camera, light, sound, knows):
    sc, i = key.split(); S[sc, int(i)] = dict(labels=labels, who=who, moves=moves, named=named, camera=camera, light=light, sound=sound, knows=knows)


# ── hook ────────────────────────────────────────────────────────────────────
beat("hook 0", [("Everyone ·loves ·the ·comedian ·Robin", 96, "hook 0 Everyone", "hook 2 stop"), ("AI model: GPT-2 (2019)", 48, "hook 0", "hook 1 What")],
     "A small AI model gets a sentence of five words.",
     "First frame: macro, the block ·Robin on mark 5 of a pale concrete foundation, raised red letters, a hand in a work glove still on it. On `Everyone` the camera is out far enough for five blocks on the marks 1 to 5. Each block lights on its word.",
     "five blocks of text: `gets a sentence`",
     "Macro on ·Robin, then straight back to all five blocks.", "Blue shade of an October evening at the ground. High up, a line of gold on the slabs.", "Wind. Glove on stone, then a ceramic click for each word. Theme, three low tones.",
     "A model gets a sentence. Its last word is Robin.")
beat("hook 1", [("?", 200, "hook 1 What", "hook 2 Williams"), ("·Hood ?", 96, "hook 1 Hood", "hook 2 Williams"), ("·Williams ?", 96, "hook 1 Williams", "hook 2 Williams")],
     "The viewer is asked: what comes after Robin?",
     "On `last` only ·Robin is lit. On `What` mark 6 behind it lights, empty, with a question mark. On `Hood` and `Williams` the two blocks hang over it, one left, one right, thin as glass. Nothing moves for 1.6 s.",
     "the empty mark: `What comes next?`; the two glass blocks: `Hood? Williams?`",
     "Still.", "The empty mark is the brightest.", "The pulse stops. Two tones, one for each name.",
     "I guess one of the two.")
beat("hook 2", [("·Williams", 96, "hook 2 Williams", "hook 2 half+0.2"), ("stop half way", 64, "hook 2 stop", "hook 3 How"), ("guess: ·Hood", 110, "hook 2 Hood", "hook 3 transformer")],
     "The model writes Williams. If it is stopped half way, its guess is Hood.",
     "On `Williams` the glass block ·Hood goes out, ·Williams becomes solid and falls on mark 6. On `stop` the camera rises on the fifth column past six dark floors, and a flat hand of light lies over the sixth: all above it goes dark. On `Hood` the sign at the right edge of this floor turns: `·Hood`. No percent and no bar.",
     "the falling block: `The model writes: Williams`; the hand of light: `stop the model half way`; the sign: `its guess is Hood`",
     "Up along the column, stops straight on at floor 6.", "The line of sunlight is still over floor 6.", "A click on the mark, a low tone for each floor, then it stops. On `Hood` the mystery theme, one note is wrong.",
     "Half way the guess is another word.")
beat("hook 3", [("Hood → Williams?", 84, "hook 3 How", "hook 3 letter"), ("TRANSFORMER", 200, "hook 3 transformer", "hook 4 tower"), ("ChatGPT", 160, "hook 3 ChatGPT", "hook 4 tower")],
     "The question of the film, and the name of the answer.",
     "The sign ·Hood and the block ·Williams in one frame, an arrow of light between them with a question mark. On `transformer` the letters TRANSFORMER rise along the foundation, on `letter T` its first letter lights, on `ChatGPT` the word stands over it, and its T is the same letter.",
     "the arrow: `How does Hood become Williams?`; the letters: `a transformer: the letter T in ChatGPT`",
     "Back and down to a low, wide view.", "The top two slabs are gold, the rest is blue.", "Thud of the letters, soft pulse starts.",
     "The topic is the transformer.")
beat("hook 4", [("layer = one floor", 72, "hook 4 layer-0.4", "hook 5 Three")],
     "A transformer is like a tower, and each floor is called a layer. (The one comparison of the film.)",
     "The whole tower: twelve open floors of graphite, five columns, all dark. On `floor` one floor lights at its edge, on `layer` all twelve light, from the bottom up, with their numbers 1 to 12.",
     "the tower: `Think of a transformer as a tower`; the edges: `Each floor is called a layer`",
     "Wide, the tower fills the height, then still.", "Dusk, the edges are the light.", "Twelve low tones, going up.",
     "Layer is the name of a floor.")
beat("hook 5", [("1 words become numbers", 64, "hook 5 words", "numbers 0 sentence"), ("2 in each layer", 64, "hook 5 happens", "numbers 0 sentence"), ("3 the next word", 64, "hook 5 next", "numbers 0 sentence")],
     "The road map: three questions.",
     "Three places of the tower light on their question: the foundation (1), the floors (2), the roof (3). Then the three labels shrink and go up into the strip, which stays to the end (44 px): `1 words become numbers > 2 in each layer > 3 the next word`.",
     "the three lights: the three questions",
     "Still, the whole tower.", "One light goes up: foot, floors, roof.", "Three tones that rise.",
     "I know what comes, and where in the tower.")

# ── question 1 ──────────────────────────────────────────────────────────────
beat("numbers 0", [("token: a piece of text", 64, "numbers 0 tokens", "numbers 1 768"), ("dot = a space in front", 44, "numbers 0 Here", "numbers 1 768"), ("Everyone | ·loves | ·the | ·comedian | ·Robin", 96, "numbers 0 cut", "numbers 1 768")],
     "The sentence is cut into five tokens.",
     "SET PIECE 1. The sentence hangs as one long block of wet stone over the foundation. On `cut` it falls and breaks into five, on the marks 1 to 5. On `word` the five light one after the other. The strip is at 1.",
     "the falling block: `The sentence`; the break: `is cut into pieces, called tokens`",
     "Straight on, table scale, five blocks across the frame.", "Blue shade, a little light through the gaps.", "A fall, four cracks of stone.",
     "A token is a piece of text. Here five.")
beat("numbers 1", [("768 numbers", 84, "numbers 1 768", "numbers 2 vector"), ("Robin  0.23", 72, "numbers 1 0.23", "layers 0")],
     "Each token has its own list of 768 numbers. The list was learned in training.",
     "On `own list` a dark panel rises out of the ground behind each block, five panels. On `This one` the third number of the panel of Robin comes forward as a tile with its digits: `0.23`. The voice says it in the same moment, so that the glowing bar has its name.",
     "the rising panels: `Each token has its own list of 768 numbers`; the tile: `This one is 0.23`",
     "Straight on. A small push to the panel of Robin for the digits.", "The panels are dark, the tile gives light.", "A slide of metal, one tick.",
     "Each token has a list of numbers.")
beat("numbers 2", [("vector: a list of numbers", 72, "numbers 2 vector", "numbers 3 It")],
     "The lights are the list. The name of such a list is vector.",
     "On `lights` the 768 cells of each panel ignite, row by row, from the bottom up (24 rows of 32, the real values of the token table, warm for plus, cool for minus, brighter is larger). On `one light` the cell of the tile blinks. On `vector` the five panels get a thin frame and the name.",
     "the lights: `These lights are the list: one light for each number`; the frame: `called a vector`",
     "Straight on, all five panels.", "The panels light the wet concrete.", "A run of 24 rising ticks, one tail.",
     "The panel of lights IS the vector.")
beat("numbers 3", [("+ place 0.13", 72, "numbers 3 It", "layers 0"), ("= which token, and where", 72, "numbers 3 which", "layers 0")],
     "Each place has a list. It is added to the vector.",
     "SET PIECE 2. On `first, second, third` a wave of light comes along the runway and lights the marks 1, 2, 3, then 4 and 5: a thin panel of light stands on each mark, the list of this place. On `added` the thin panels melt into the vectors behind them (the real lists of the places 1 to 5 and their sums). On `number by number` the cells of the place go into the cells behind them one after the other, 768 in 1.5 s. At Robin the cell of the place slides into the cell of the tile (its number changes; no digits here: the sum comes at layers 10).",
     "the wave and the thin panels: `Each place also has a list: first, second, third`; the cells that go in: `It is added to the vector, number by number`",
     "Straight on, the column of Robin at the left.", "The wave is the brightest, then the panels.", "A long rush that comes near, five clicks, one low melt, a stamp.",
     "The vector says which token it is and where it stands.")
beat("numbers 4", [("5 tokens, 5 vectors", 72, "numbers 4 five", "layers 0 last")],
     "RESULT: five vectors, at the foot of the tower. They go up later, at layers 4.",
     "The five panels stand at the foot of the tower under their columns. On `five` they light together, 1, 2, 3, 4, 5. Nothing else moves. At the right edge the empty tower.",
     "the five lit panels: `Now we have five vectors, at the foot of the tower`",
     "Straight on, all five panels, the foot of the tower.", "The panels are the light.", "Five soft ticks.",
     "What we have: five vectors. They have not moved.")

# ── question 2 ──────────────────────────────────────────────────────────────
beat("layers 0", [("vector of Robin", 64, "layers 0 Robin", "layers 1 ended")],
     "Question two. We follow one of the five vectors.",
     "The strip goes to 2. The five vectors at the ground. On `last` four go down to half, the fifth, over the block ·Robin, keeps its light and gets a thin white frame. It keeps this frame to the end of the film: the hero.",
     "the frame: `We follow the last vector, the vector of Robin`; the arrow to the empty next mark: `the next word comes after it`",
     "Straight on, the ground and the foot of floor 1.", "Only the vector of Robin is bright.", "One warm tone, the tone of Robin from now on.",
     "I follow the vector of Robin.")
beat("layers 1", [("if the model ended here:", 56, "layers 1 if", "cut 0 Two"), ("next word?", 72, "layers 1 which", "layers 3 guess")],
     "We ask the vector a question. (We, and not the model.)",
     "The label stands over the sign and stays there to cut 0 (K1 of the fact check). The flat hand of light of the hook lies over the ground: here it ends. On `which word` a rail of light goes from the vector of Robin to the right edge, to an empty sign.",
     "the hand of light: `if the model ended here`; the rail: `We ask`",
     "A little to the right, vector and sign in one frame.", "The rail is amber.", "A soft pull, then nothing.",
     "The same question as in the hook: stop here, which word?")
beat("layers 2", [],
     "The sign shows the guess. How it is asked is shown later.",
     "On `sign` the empty sign lights at its frame and swings a little. On `question three` part 3 of the strip and the roof light for a moment.",
     "the sign: `The sign shows its guess`; the roof: `question three explains how`",
     "The same frame, on `question` a short look up to the roof and back.", "Sign, then roof, then sign.", "A small metal swing. The third tone of the road map.",
     "A sign is an answer to our question. How comes at the roof.")
beat("layers 3", [("·Robin", 110, "layers 3 guess", "layers 4 vectors"), ("only its own token + place", 64, "layers 3 only", "layers 4 vectors")],
     "At the ground the guess is Robin, because the vector holds only its own token and place.",
     "On `guess` the sign turns: `·Robin`. On `only` a thin fence of light stands around each of the five vectors: nothing goes between them. On `others` the fence of Robin opens to the left, and the four others come back to full light.",
     "the turning sign: `On the ground, the guess is Robin`; the fence: `holds only its own token and place`; the open fence: `It needs the others`",
     "Straight on.", "The fences are white, the sign is amber.", "The tone of Robin, then a dry knock.",
     "Nothing of the sentence is in this vector yet. So it needs the others.")
beat("layers 4", [("layer 1", 56, "layers 4 layer", "layers 10 end"), ("attention", 96, "layers 4 attention", "layers 7")],
     "All five vectors go up into layer one. There, attention is the first thing.",
     "SET PIECE 3 begins. On `go up` all five rise to floor 1, and the hand of light goes with them and lies over slab 1. On `attention` beams strike like welding arcs: from each column to the columns at its right (the earlier token gives, the later one takes, and each also from itself), sparks fall on wet steel. On `information` light runs along the beams. No beam goes to a token that is earlier than its start.",
     "the rise: `All five vectors go up into layer one`; the beams: `a token takes information from earlier tokens`",
     "Up with the vectors, then straight on to ONE floor. Holds to layers 9.", "The beams are the light.", "Five soft lifts, arc strikes, sizzle.",
     "In a layer, tokens take information from earlier tokens. This is attention.")
beat("layers 5", [("information from comedian", 64, "layers 5 amber", "layers 6 little")],
     "Robin takes information from each earlier token. The amber beam carries it from comedian to Robin.",
     "On `each` only the beams that end at Robin stay, as wide as the real numbers of layer 1 (Everyone 20, loves 9, the 11, comedian 21, itself 39 of 100, no digits). On `amber` the one from comedian burns amber, and amber grains run in it, from ·comedian to ·Robin. It is the only amber beam in the film from here on.",
     "the white beams: `Robin takes information from each of them`; the amber beam: `The amber beam carries it from comedian to Robin`",
     "Straight on, a small push toward ·comedian and ·Robin.", "The amber beam is the brightest.", "One warm hum that travels from left to right.",
     "What moves: information. From comedian to Robin.")
beat("layers 6", [("+ total attention  0.55", 72, "layers 6 added", "layers 10 end"), ("a little of comedian", 64, "layers 6 little", "layers 7 feed-forward"), ("·Robin", 96, "layers 6 guess", "layers 9 Together")],
     "What Robin takes is added to its vector. A little of comedian is in it now. The guess is still Robin.",
     "On `added` the light of the beams runs into the panel of Robin, its cells change (the real sum), the tile `+ attention 0.55` stamps itself under the sum at the right. On `little` an amber shimmer goes one time over the panel. On `guess` the hand of light asks again and the sign shows `·Robin`, under `if the model ended here:`.",
     "the light that runs in: `What Robin takes is added to its vector`; the shimmer: `A little of comedian is in it now`; the sign: `The guess is still Robin`",
     "Straight on, the sum at the right of column 5.", "The panel takes the light of the beams.", "A pour, a stamp, then the tone of Robin.",
     "RESULT of attention: a little of comedian is in the vector, and the guess is the same.")

beat("layers 7", [("feed-forward network", 96, "layers 7 feed-forward", "layers 8 3,072")],
     "The second thing is the feed-forward network. It looks at no other token.",
     "SET PIECE 4. The beams go out, one after the other. On `looks` dark walls come down between the five panels: each stands alone, in its own box.",
     "the walls: `It looks at no other token`",
     "The same frame.", "The five panels, each in its own box.", "Metal, five walls at one time.",
     "The second kind of work: no exchange between tokens.")
beat("layers 8", [("3,072 learned rules", 72, "layers 8 3,072", "layers 8 pattern"), ("pattern to match", 54, "layers 8 pattern", "layers 8 change"), ("change to add", 54, "layers 8 pattern", "layers 8 change"), ("+ feed-forward network  -0.11", 72, "layers 8 add", "layers 10 end")],
     "Think of 3,072 learned rules. Each says: the better the fit, the more of the change we add.",
     "One of the 3,072 lamps opens into two cards. The left card shows the pattern to match. It moves over Robin’s vector. The right card lights up and adds a scaled change.",
     "the lamps: `3,072 learned rules`; the two cards: `the better the fit, the more of the change we add`",
     "The wall, then close on one lamp, then the panel.", "The wall is dark, one lamp is lit.", "3,072 soft ticks in one rush, a click, a pour.",
     "A rule: fits this, so add that. There are 3,072 of them.")
beat("layers 9", [("814 of 3,072 rules fit", 64, "layers 9 814", "layers 9 Together"), ("·Hood", 130, "layers 9 turn", "layers 12 six")],
     "814 rules fit the vector of Robin. Together, they turn the sign: Hood.",
     "On `814` the lamps that fit Robin light up on the wall: 814 of them, at their true places (`patterns.json`, index list). On `Together` all their second lists pour into the panel of Robin at one time, its cells change (the true result), and the sign turns under `if the model ended here:`; on `Hood` it stands: `·Hood`. 1.4 s of rest.",
     "the lit lamps: `814 rules fit the vector of Robin`; the turning sign: `they turn the sign: Hood`",
     "The wall, then the sign.", "814 lit lamps, then only the sign.", "A rush of small ticks, the wrong note of the theme.",
     "RESULT of layer one: the guess is Hood. The rules that fit Robin made it.")

beat("layers 10", [("Robin  0.23", 72, "layers 10 token", "layers 11"), ("+ place 5  0.13", 72, "layers 10 place", "layers 11"), ("= 0.80", 84, "layers 10 network", "layers 11 go")],
     "One light of the new vector. Its number is a sum of four: token, plus place, plus attention, plus feed-forward network.",
     "On `one light` one cell of the panel of Robin comes to the front, large (the third number), all other 767 stay dim. The four tiles at the right light on their words: 0.23, +0.13, +0.55, -0.11. On `network` they fall together into the one cell: 0.80. 1.6 s of rest: the viewer adds.",
     "the one cell: `Look at one light of the new vector`; the four tiles: `token, plus place, plus attention, plus feed-forward network`; the cell that gets 0.80: `Its number is a sum of four`",
     "The cell and the four tiles share the frame.", "One cell, four tiles, nothing else.", "Four ticks and a chord.",
     "I added it myself. Each layer adds to the vector.")
beat("layers 11", [("layer 2: other learned numbers", 64, "layers 11 other", "layers 12 half")],
     "CARRY-OVER: all five new vectors go up into layer two. There, the same two steps, with other learned numbers.",
     "SET PIECE 5 begins. On `go up` the tile locks into the panel, and all five panels rise to floor 2. On `same two steps` beams, then folds, at double speed. On `other` the grain in floor 2 is another pattern than in floor 1.",
     "the rise: `All five new vectors go up into layer two`; beams and folds: `The same two steps`; the grain: `with other learned numbers`",
     "Out, and up with the vectors.", "Floor 2 lights, floor 1 keeps a glow.", "Lift, arc, fold, flash: four sounds in 2 s.",
     "What goes up: the new vectors. What is the same: two steps. What is new: the numbers.")
beat("layers 12", [("layer 6: ·Hood", 96, "layers 12 six", "layers 13 vectors")],
     "At layer six, half way, the guess is still Hood: the Hood of the hook.",
     "The climb, floor after floor ignites, the sign turns on each: 2 Hood, 3 Hood, 4 Hood, 5 Hood, 6 Hood, each under `if the model ended here:`. On `half way` the hand of light lies over floor 6, the same picture as in hook 2.",
     "the climbing vectors and signs: `Layer six`; the hand of light: `half way`",
     "Straight on to the right edge of the tower, rises with the signs, stops at 6.", "We rise to the line of sunlight.", "One low tone for each floor, always the same.",
     "This is where the hook stopped.")
beat("layers 13", [("layer 11: ·Williams", 96, "layers 13 eleven", "cut 0 Two"), ("layer 12: ·Williams", 110, "layers 13 twelve", "cut 0 Two")],
     "The vectors go on up. Layer eleven: Williams. Layer twelve, the top: Williams.",
     "The hand lifts, the climb goes on, faster than the camera: 7, 8, 9, 10 Hood. 0.5 s of silence. On `eleven` the sign turns gold: `·Williams`, on `twelve` again. Then the camera goes back: all thirteen signs in one column under `if the model ended here:`, one Robin, ten times Hood, two times Williams. Hold for 1.4 s and through `But why Williams`.",
     "the climb: `The vectors go on up`; the gold signs: `Layer eleven: Williams. Layer twelve, the top: Williams`",
     "Rises, then straight back until the whole right edge is in the frame.", "From floor 9 on we are in the last gold sun.", "Faster and faster, silence of 0.5 s, the right note, two times.",
     "RESULT of question two: at the top the guess is Williams.")

# ── the two tests ───────────────────────────────────────────────────────────
beat("cut 0", [("about 330 sentences tried", 56, "cut 0 330", "cut 1 cut"), ("2 tests: why Williams?", 72, "cut 0 Two", "cut 1 cut")],
     "Why Williams? We tried about 330 sentences and show this one, in two tests.",
     "The column of thirteen signs, the last two gold. On `tried` rows of about 330 small blocks of text light on the grass at the foot of the tower (the sentences that were tried), and the block of our sentence stands in front of them, lit. On `two tests` two small lights stand at the foot.",
     "the signs: `why Williams, and not Hood?`; the rows of blocks: `We tried about 330 sentences and show this one`; the lights: `two tests`",
     "From the top sign back to the whole tower, low at the end.", "Dusk: the sun has left all floors but the roof.", "The theme, as a question. Two ticks.",
     "A question, one of about 330 sentences, two tests.")

beat("cut 1", [("test 1: no beam from comedian", 64, "cut 1 cut", "cut 3 Hood")],
     "Test one: the beam from comedian to Robin is cut in all twelve layers. Every other link stays open. Later shares can change.",
     "SET PIECE 6. On `cut` a blade of dark falls between ·comedian and ·Robin, through all twelve floors: each amber beam breaks with sparks. On `stays` the white beams light on all floors. The signs go blank.",
     "the blade: `We cut the beam from comedian to Robin, in all twelve layers`; the white beams: `Every other link stays open. Later shares can change`",
     "One floor, then back to the whole height.", "The tower flickers.", "A long fall, twelve breaks.",
     "One thing is changed: this beam.")
beat("cut 2", [("?", 200, "cut 2 What", "cut 3 Hood")],
     "The viewer is asked: what does the top sign say now?",
     "The sign at layer 12 is blank, with a question mark. Nothing moves for 1.6 s.",
     "the blank sign: `What does the top sign say now?`",
     "Still, close on the top sign.", "Only the top sign.", "The pulse stops. Silence of 0.8 s before the answer.",
     "I guess.")
beat("cut 3", [("without comedian: ·Hood", 110, "cut 3 Hood", "cut 4 other")],
     "The answer: Hood.",
     "The top sign falls back to `·Hood`. Under it, from the top down, all signs are Hood, the ground is Robin.",
     "the turning sign: `Hood`",
     "From the top sign a little back.", "The column is the only amber in the blue.", "The hit, the wrong note.",
     "Without this beam: Hood.")
beat("cut 4", [("without Everyone, loves or the: ·Williams", 64, "cut 4 other", "cut 5 comedian")],
     "The control: a cut of the beam from any other word changes nothing at the top.",
     "The blade lifts from ·comedian. It falls before ·Everyone, lifts, before ·loves, lifts, before ·the: each time the top sign is `·Williams`. Three dry falls in 2 s.",
     "the three falls: `Cut the beam from any other word`; the sign: `Williams`",
     "Still, the whole tower, the top sign in the frame.", "The same.", "Three falls, three times the right note.",
     "It is this word.")
beat("cut 5", [("1 beam open, 11 cut", 64, "cut 5 Open", "cut 6 Restore"), ("·Hood", 110, "cut 5 Hood", "cut 6 Restore")],
     "Back to comedian, all twelve cut. Open only one layer: still Hood.",
     "SET PIECE 7. The blade stands before ·comedian again: all twelve amber beams are dark, one clap on `twelve`. On `Open` one door opens in the blade: one amber beam goes through, and the open door jumps through the twelve floors, one after the other: the top sign says `·Hood` all twelve times, fast, and then stands still on `still Hood`. 1.2 s of rest.",
     "the cut beams: `all twelve cut`; the open door with its beam: `Open only one layer`; the sign: `still Hood`",
     "Close: the floor of the open beam is always in the frame.", "Only the open floor has its amber beam.", "A clap, twelve dry clicks on the wrong note.",
     "One layer is not enough.")
beat("cut 6", [("6 beams open, any 6 layers: ·Williams", 72, "cut 6 any", "cut 7 So")],
     "Restore that beam in any six layers: Williams.",
     "On `six` the sign goes blank, six doors open, the set of six changes again and again (all 924 sets, no counter), faster and faster, until it clicks: the top sign is gold, `·Williams`. 1.2 s of rest.",
     "the six doors: `In any six`; the sign: `Williams`",
     "The same.", "Six amber beams.", "A run of clicks, one heavy click.",
     "Several times are enough.")
beat("cut 7", [("layer after layer", 84, "cut 7 after", "cut 8 Test")],
     "So attention brings comedian to Robin, layer after layer.",
     "On `attention` all doors open, the amber beam lights on all twelve floors, from the bottom up, as wide as its real weight (21, 13, 21, 19, 22, 8, 8, 4, 6, 7, 3, 5).",
     "the twelve beams: `attention brings comedian to Robin, layer after layer`",
     "The same, still.", "Twelve amber beams of twelve widths.", "Full chord.",
     "RESULT of test one: comedian comes to Robin again and again, and this makes Williams.")
beat("cut 8", [("test 2: no feed-forward network (Robin, all 12 layers)", 56, "cut 8 switch", "cut 9 sign")],
     "Test two. The beams stay. We switch off the feed-forward network for Robin, in all twelve layers.",
     "On `Test two` the whole tower in one wide frame with its beams lit. On `stay` the beams glow on all floors. On `switch off` the wall of lamps at Robin goes black on floor 1, then 2, then 3, up to 12, one after the other: twelve walls, twelve dull knocks (the other four columns keep their walls). Each wall of lamps is the same object as at layers 8. The panel of Robin goes past its black wall, not into it, and keeps its light. The sign is blank.",
     "the beams: `The beams stay`; the black walls: `We switch off the feed-forward network for Robin, in all twelve layers`",
     "The same wide view, still, close enough to see the walls.", "Only the walls of the fifth column are black.", "Twelve dull knocks.",
     "One other thing is changed: the feed-forward network, for Robin only.")
beat("cut 9", [("·we", 130, "cut 9 we", "cut 10 both")],
     "The sign says: we.",
     "On `sign` the top sign lights, on `we` it stands: `·we`, small and grey, no name. 1.4 s of rest, nothing else moves.",
     "the sign: `The sign says: we`",
     "Close on the top sign.", "Only the sign.", "A small wrong note, then 1.0 s of nothing.",
     "With the feed-forward network off, not even a name.")
beat("cut 10", [("Williams needs both", 72, "cut 10 Williams", "token 0 Robin")],
     "So here, Williams needs both.",
     "On `both` the walls light up again from 1 to 12, with the beams, one run up the tower, and the top sign is gold: `·Williams`.",
     "the run up: `So here, Williams needs both`",
     "Wide, then the top sign.", "The fifth column gets its walls back.", "The right note.",
     "RESULT: both steps are needed, in this sentence.")

# ── question 3 ──────────────────────────────────────────────────────────────
beat("token 0", [("from layer 12: vector of Robin", 64, "token 0 vector", "token 1 compares")],
     "CARRY-OVER: question three starts with the vector of Robin, which goes up to the roof.",
     "The strip goes to 3. The vector of Robin, in its white frame, stands on floor 12 at the end of the tests. On `goes` it rises, floor 12 and then the roof, and the camera goes with it, so that the roof is never a cut. On `roof` the field of plates opens around it.",
     "the panel that rises: `The vector of Robin goes up to the roof. There, the model rescales it.`",
     "Up with the panel, from floor 12 to the roof: one move, no cut.", "The last gold light of the day.", "The tone of Robin.",
     "What we start with.")
beat("token 1", [("one list for each possible token", 64, "token 1 list", "token 2 Multiply")],
     "The model compares the vector with a list for each possible token: the lists of question one.",
     "The roof: a field of 50,257 small plates (225 x 224, the last row is short), one for each token, each with its list, a row of cells, the same cells as in numbers 1. On `compares` a line of light runs from the panel of Robin over all plates. On `lists` the lists of the five tokens of numbers 1 stand in the row that they come from, lit.",
     "the line of light: `The model compares it with a list for each possible token`; the five lit lists: `the lists of question one`",
     "Over the edge of the roof, low along the field.", "Long shadows on the plates.", "A soft rush, like rain on tin.",
     "The vector meets a list for each token. I know these lists.")
beat("token 2", [("multiply number by number, add up: one score", 72, "token 2 Multiply", "token 4")],
     "Multiply number by number, add up: one score for each token.",
     "Close on one plate: the panel slides over its list, cell on cell, all together in 1 s, and the light of all cells runs together into one drop with the number of its score (the score of Williams is not shown as a digit: all sums are below zero, -91.45 to -54.85; the drop is larger for the better one). Then the line of light writes a drop for every plate of the field, a wave of 50,257 drops.",
     "the cell on cell and the drop: `Multiply number by number, add up`; the drops: `one score for each token`",
     "Close on one plate, then back over the field.", "The drop, then the wave.", "Ticks, a drop, a rush of small drops.",
     "A list is compared number by number and added up. One score for each token.")

beat("token 3", [("100% total", 72, "token 3 shares", "token 6 We")],
     "The scores become shares of 100 percent: the higher, the larger.",
     "The drops of different size run into a glass that stands in the field, with a rim that reads `100 %`: the glass fills, and from the glass amber bars grow at the plates, at their true height (one big, others small, 50,252 can hardly be seen). NO sums as digits.",
     "the glass: `The scores become shares of 100 percent`; the bars: `the higher, the larger`",
     "Back over the field.", "The glass, then the bars, in their frame.", "One long rising tone.",
     "A score becomes a share of 100 percent.")

beat("token 4", [("probability: how likely it comes next", 72, "token 4 probability", "token 5 Williams")],
     "The share has a name: probability, how likely the token comes next.",
     "The whole field: one bar is a tower, four are low, 50,252 can hardly be seen. The amber of all bars gets the name.",
     "the bars: `This share is called a probability`",
     "Back and low along the field.", "The bars are the light.", "One long tone.",
     "An amber bar is a probability.")
beat("token 5", [("·Williams 75 %", 120, "token 3 higher+1.4", "token 7 Here")],
     "Williams has the largest probability: 75 percent.",
     "The name at the highest bar, `·Williams 75 %`. (`·Th` 4, `·Roberts` 2, `·Wright` 2, `·Hood` 2 are low and have no name.) The bar goes out of the top of the frame.",
     "the highest bar: `Williams has the largest probability: 75 percent`",
     "Slow rise with the bar.", "The shadow of the bar lies over half of the field.", "Two tones, the second high. 1.1 s of rest.",
     "RESULT: the most likely next token is Williams.")
beat("token 6", [("signs, percent: ground Robin 99.9 · 1 Hood 91 · 2 Hood 99.8 · 3 Hood 99.9 · 4 Hood 99.9 · 5 Hood 99.7 · 6 Hood 99.5 · 7 Hood 95 · 8 Hood 94 · 9 Hood 68 · 10 Hood 65 · 11 Williams 31 · 12 Williams 75", 44, "token 6 half", "token 7 Here")],
     "We applied the same last step early. (This closes the question of layers 2.) Half way, Hood had 99.5 percent: the bars of Hood are longer than the last bar of Williams, and that is what the data say.",
     "A thin copy of the field slides down the outside of the tower like a tray and stops at each sign: an amber bar grows at each of the thirteen signs, its length is its real percent, with the name and the number on it (the label list), all on one common line. On `half` the bar of layer 6, Hood 99.5 percent, lights.",
     "the tray: `We applied the same last step early`; the lit bar of layer 6: `half way, Hood had 99.5 percent`",
     "Down along the right edge, with the tray.", "The tray is amber.", "Thirteen fast tones, going down.",
     "So this is how a vector can answer.")
beat("token 7", [("chosen: the largest probability", 64, "token 7 largest", "token 8 again"), ("Everyone ·loves ·the ·comedian ·Robin ·Williams", 72, "token 7 added", "token 8 Robin")],
     "Here, the token with the largest probability is chosen, and added to the text.",
     "The bar of Williams becomes a block with red letters. On `added` it glides down at the outside of the tower to mark 6. No light goes up yet.",
     "the block that glides: `is chosen, and added to the text`",
     "Down with the block, outside of the tower, past the signs.", "From the gold of the roof into the blue of the ground.", "A slide, a click on the mark.",
     "One word is out. It is now part of the text.")
beat("token 8", [("Williams, but he's also a great actor.", 72, "token 8 Robin", "token 10 Everyone")],
     "Everything starts again, and again: Robin Williams, but he's also a great actor.",
     "SET PIECE 8. On `again` the sixth column of dark panels grows out of ·Williams, a wave of light runs up through it to the roof, and the next block comes down: the first of nine waves (columns 6 to 14). `,` `·but` `·he` `'s` `·also` `·a` `·great` `·actor` `.`, each after the wave of the column before it. Column 15, the period, stands dark to the last picture.",
     "the new columns and waves: `Then everything starts again, and again`; the blocks: `Robin Williams, but he's also a great actor`",
     "From the air, along the foundation to the right.", "Blue hour, each column lights up but the last.", "Landing, nine runs of twelve tones, faster and faster.",
     "For each token, the whole tower.")
beat("token 9", [("·comedian → ·outlaw", 96, "token 9 outlaw", "token 10 outlaw")],
     "The viewer is asked: what if comedian is outlaw?",
     "On `outlaw` a gloved hand takes the block `·comedian` from mark 4 and sets `·outlaw` there. All columns from 4 on go dark, the amber beam goes out, and the ten new blocks are gone. 1.2 s of nothing.",
     "the hand and the new block: `And with outlaw in place of comedian?`",
     "Close on mark 4 and the hand, then back.", "A lamp on the foundation.", "Glove on stone. A stop of the pulse.",
     "I guess: Hood?")
beat("token 10", [("Everyone loves the outlaw Robin Hood, but he's also a bad guy.", 72, "token 10 Everyone", "token 11 text")],
     "The model writes: Robin Hood, but he's also a bad guy. (The words `Everyone loves the outlaw Robin` are the prompt.)",
     "On `Everyone` the five prompt blocks light, one after the other. On `Hood` the columns from 4 on light again up to the roof (the top sign: `·Hood`, the data in `panes-outlaw.json`), and the block ·Hood comes down, then `,` `·but` `·he` `'s` `·also` `·a` `·bad` `·guy` `.` in one run. On `bad guy` everything stops for 1.0 s.",
     "the blocks: `Everyone loves the outlaw Robin Hood, but he's also a bad guy`",
     "From the air, along the foundation to the right, still on `guy`.", "Blue hour, each new column lights.", "A run of tones, the wrong note of the theme. On `bad guy` the music makes a dry stop, 1.0 s.",
     "One word changed, all that follows changed. And it is funny.")
beat("token 11", [("one token at a time", 96, "token 11 one", "scale 0")],
     "RESULT of question three: the text is made one token at a time.",
     "The building stands still, seen from the front. On `start` the new blocks are shown as empty marks, on `one token` they fill again, one after the other.",
     "the empty marks: `the text is not ready at the start`; the marks that fill: `one token at a time`",
     "Still, frontal.", "Blue hour.", "Ten clicks. Rest.",
     "Takeaway of question three.")

# ── scale ───────────────────────────────────────────────────────────────────
beat("scale 0", [("Llama 3.1 405B (Meta): 126 layers", 72, "scale 0 100", "scale 1 likely")],
     "A large transformer can have more than 100 layers.",
     "SET PIECE 9. Night. The camera flies back without a stop. The small tower is lit. Behind it the edges of a dark giant light up, floor by floor, into the cloud, at the same scale: 127 levels, each vector 128 x 128 cells (4 times as wide, 52 times as high). No cell of it is lit: only its size is true. A person in a coat stands at the foot of the small one.",
     "the giant: `A large transformer`; the floors that light: `more than 100 layers` (the label names the model and its 126)",
     "Back and up, without a stop: the largest move of the film.", "Night sky, low clouds that the tower lights from inside.", "Sub bass that rises, a floor count that runs away, nothing for 0.8 s.",
     "The same thing, much larger.")
beat("scale 1", [("likely is not the same as true", 84, "scale 1 Likely", "recap 0 Each")],
     "Likely is not the same as true. (A plain statement. The outlaw run is no case for it: it says nothing about true or false.)",
     "The small tower again, its top sign `·Williams 75 %`, the amber bar. On `true` the light of the sign goes down to a thin line, and a dark sign of the same size stands beside it, empty.",
     "the bar: `Likely`; the empty sign: `is not the same as true`",
     "Slow, to the top sign.", "Night, amber sign.", "Low tone, then silence.",
     "The bar is about the next word, and not about the world.")

# ── recap ───────────────────────────────────────────────────────────────────
beat("recap 0", [("1 each token gets a vector", 64, "recap 0 vector", "recap 1 Robin"), ("2 attention and feed-forward network", 64, "recap 0 attention", "recap 1 Robin"), ("3 the largest probability is chosen", 64, "recap 0 largest", "recap 1 Robin")],
     "Each token gets a vector. Attention and the feed-forward network change it. Here, at the top, the token with the largest probability is chosen.",
     "First light, frost on the concrete. The whole path in one picture, a section of the tower. On `vector` the panels of numbers 2 ignite at their blocks. On `attention` one floor has the beams of layers 5, and on `feed-forward` the wall of lamps of layers 8. On `top` the bars of token 3 grow on the roof, on `chosen` the block ·Williams comes down to mark 6.",
     "the panels: `Each token gets a vector`; the beams and lamps: `Attention and the feed-forward network change it`; the bars and the block: `Here, at the top, the token with the largest probability is chosen`",
     "Frontal section, still.", "Grey morning, frost, the first sun touches the roof.", "The run of ticks of numbers 2, then arc, lamps, flash, the rising tone, a click.",
     "The three questions, answered.")
beat("recap 1", [("Hood → Williams", 84, "recap 1 Robin", "recap 2 For"), ("if the model ended here:", 56, "recap 1 takes", "recap 2 For")],
     "The answer to the hook: Robin takes information from comedian, layer after layer, and the feed-forward network works on it.",
     "The column of thirteen signs. On `comedian` the amber beam lights from ·comedian to ·Robin on floor 1, on `layer by layer` on all floors to the top, with its real widths, and the signs run Robin, Hood, Hood, ..., Williams. No lamps here: in layers 11 and 12 the patterns that fit alone do not give Williams (Delta 9).",
     "the amber beams: `Robin takes information from comedian, layer by layer`; the fold of Robin, one flash: `and the feed-forward network works on it`",
     "Straight on to the right edge, the whole height.", "Gold on the top, blue at the foot: the evening backwards.", "The theme of the mystery, solved: the wrong note goes to the right one.",
     "I can say why, with both steps.")
beat("recap 2", [("one climb for every new token", 84, "recap 2 climb", "recap 2 end")],
     "For every new token, one climb through the transformer.",
     "The first picture, changed: macro, frost, mark 6, the block ·Williams. Behind it fifteen columns, and now the light goes up in the last one, the period. A gloved hand leaves the frame. The end card follows (3 s of the 4 s tail).",
     "the light in the last column: `For every new token, one climb through the transformer`",
     "The same macro as the first frame, one mark further to the right.", "Cold morning sun from the right, the evening had it from the left.", "Click of the block. The last word has only the wind.",
     "The last line that I can say again.")

# ── checks and page ─────────────────────────────────────────────────────────
assert list(S) == order, [k for k in order if k not in S]
flat, warn = [], []
for k in order:
    for text, px, a, b in S[k]["labels"]:
        t0, t1 = at(a), at(b)
        flat.append((t0, t1, text, px, k))
        if t1 - t0 < 2.0: warn.append(f"short {t1 - t0:.1f} s: {text} ({k})")
        if px < 44: warn.append(f"small: {text}")
t = 0.0
while t < VOICE_END:
    n = sum(len(re.findall(r"[A-Za-z]{2,}", x[2].replace("Everyone | ·loves | ·the | ·comedian | ·Robin", ""))) for x in flat if x[0] <= t < x[1] and not x[2].startswith(("signs", "Vaswani")))
    if n > 16: warn.append(f"{fm(t)}: {n} words: " + " / ".join(x[2] for x in flat if x[0] <= t < x[1]))
    t += 1.0
out = ["# Storyboard", "", "Script 10, the didactic rewrite. Times are from `timing.json` (voice af_heart, speed 1.0). `data/storyboard.py` writes this page and checks the labels. 1920 x 1080, sizes are the height of the type in px. The strip `1 words become numbers > 2 in each layer > 3 the next word` (44 px, at the top, from hook 5 to the end, the part that is now is lit) and the captions are not counted as words on the screen. In labels `·` is the dot of a token that starts with a space.", "",
       f"Film: {fm(VOICE_END + T['tail'])} with the end card, the voice ends at {fm(VOICE_END)}, {sum(len(B[k]['say'].split()) for k in order)} words, {sum(len(B[k]['say'].split()) for k in order) / VOICE_END * 60:.0f} a minute with the rests.", "",
       "**The rule of this script.** For each thing that moves or lights up there is a line `The words that name it`. The thing moves on these words, and nothing else moves then. If a move has no words here, leave it out.", "",
       "**One meaning for each thing, all through.** Panel of lights = vector. Thin white frame = the vector of Robin. Amber beam = information from comedian. White beams = information from the other tokens. Fold and flash = feed-forward network. Hand of light = `if the model ended here`. Sign at the right = the guess, our question. Blade of dark = a cut. Amber bar = probability.", "",
       "**No percent and no bar at the signs before token 6.** The signs show a word. The bars are explained at token 2 to token 4. At token 6 the bars grow at all signs, with the percents of the label list, and the voice says: half way, Hood had 99.5 percent. The other percent on the screen before that is 75 (the top sign).", "",
       "**The set pieces of `setpieces.md` and their new words.** 1: numbers 0 `cut`, numbers 1 `own`, numbers 2 `lights`. 2: numbers 3 `first`, `added`. 3: layers 4 `attention`, layers 5 `amber`, layers 6 `added`. 4: layers 7 `looks`, layers 8 `add`, layers 9 `turn`. 5: layers 11 `go`, layers 12 `six`, layers 13 `eleven`. 6: cut 1 `cut`, cut 3 `Hood`. 7: cut 5 `Open`, cut 6 `any`. The test-two piece (6): cut 8 `switch`, cut 9 `sign`. 8: token 8 `again`. 9: scale 0 `large`.", "",
       "**Not in the film any more:** the percents of the signs, the ten articles (3 and 42 of 100), 49,920 and ten million, the paper of 2017. See `sources.md` and `under.md`.", "",
       "**The set.** An empty airfield, October, after rain. A long pale foundation with 1,024 numbered marks (GPT-2 has 1,024 places). On it an open tower: twelve floors of dark graphite, level 0 is the ground. A token is a block with raised red letters on its mark. Over it stands its column. On each level the column carries its vector: the row of 768 cells, folded into 24 lines of 32, warm plus, cool minus, brighter is larger (`panes.json`; the brightness scale is the 99th percentile of its own level, `paneScale` in `facts.json`). One cell is opened with digits, all through the film: the third number of Robin (0.23, 0.13, 0.36, 0.55, -0.11, 0.80).", "",
       "**Straight on for the numbers.** From numbers 0 to 3, and from layers 4 to 10, the camera stands straight on to ONE level and FIVE columns and does not drift. The sum stands at the right of column 5. All digits 56 px or more.", "",
       "**Light.** Evening: the line of sunlight climbs the tower while we climb (ground blue in question one, we reach the gold at floor 9, the roof has the last light in question three). Blue hour for the loop, night for the scale, a frost morning for the recap, sun from the other side.", "",
       "**Rule for the director:** the largest and brightest thing is what the sentence says. The state of a step stays until the next state is there. The film never says or shows that the model thinks of Hood: the sign is our question.", ""]
titles = {s["id"]: s["title"] for s in json.loads((D.parent / "script.json").read_text())["scenes"]}
last = None
for k in order:
    if k[0] != last:
        bs = [x for x in order if x[0] == k[0]]; a, b = B[bs[0]]["start"], B[bs[-1]]["end"]; w = sum(len(B[x]["say"].split()) for x in bs)
        out += [f"## {titles[k[0]]} ({fm(a)} to {fm(b)}, {w} words, {w / (b - a) * 60:.0f} a minute)", ""]; last = k[0]
    s = S[k]
    out += [f"### {k[0]} {k[1]}, {fm(B[k]['start'])} to {fm(B[k]['end'])}", "", f"> {B[k]['say']}", "",
            "- **On the screen:** " + ("; ".join(f"`{x}` ({px} px, {fm(at(a))} to {fm(at(b))})" for x, px, a, b in s["labels"]) or "no new label") + ".",
            f"- **Who does what to what:** {s['who']}", f"- **What moves:** {s['moves']}", f"- **The words that name it:** {s['named']}.", f"- **Camera:** {s['camera']}", f"- **Light:** {s['light']}", f"- **Sound:** {s['sound']}", f"- **The viewer knows:** {s['knows']}", ""]
(D.parent / "storyboard.md").write_text("\n".join(out))
(D / "labels.json").write_text(json.dumps([{"from": round(a, 2), "to": round(b, 2), "text": x, "px": px, "beat": f"{k[0]} {k[1]}"} for a, b, x, px, k in flat], indent=1, ensure_ascii=False))
(D / "label-cues.json").write_text(json.dumps([dict(beat=f"{k[0]} {k[1]}", text=x, px=p, **{"from":a,"to":b}) for k in order for x,p,a,b in S[k]["labels"]], indent=1, ensure_ascii=False))

print("\n".join(warn) or "no warnings"); print(len(flat), "labels,", fm(VOICE_END))
