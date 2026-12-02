# The standard of the first 16 films

**This page is history. [FORMAT.md](FORMAT.md) and [CLEAR.md](CLEAR.md) are above it: a film teaches, in plain words, with the real thing on the screen. Where they differ, FORMAT.md and CLEAR.md win. The parts on sound, craft and truth still hold.**

A stranger who does not care about the topic keeps watching to the end. Afterwards, the stranger can explain the idea to a friend, and the explanation is true. This one sentence is the standard. The rules below are how films reach it.

## Shape

| Time | What happens |
| --- | --- |
| 0:00 to 0:05 | **The hook.** The first frame already has the subject, large and in motion. The first sentence is a paradox, a threat or a promise, in at most 18 words. No logo, no title card, no "in this video". |
| 0:05 to 0:25 | **The stakes.** Why this matters, in one picture. The open question is said one time. |
| 0:25 to 2:20 | **The mechanism,** in three or four steps. Each step answers one question and opens the next. At least one step surprises: what the viewer expects fails on screen, and then the real thing works. |
| about 2:20 | **The turn.** The same picture at its real scale, or seen from a new side. This is the shot that people send to a friend. |
| last 20 s | **The payoff.** The question of the hook is answered with the object of the hook. The last line is worth writing down. Then the end card, three seconds. |

- The film is 2:30 to 4:00 long, and 4:30 is the limit. That is 380 to 600 spoken words.
- One idea. If a sentence does not serve it, it goes to the article.
- One world. A film takes place somewhere: a kitchen, a mountain, a submarine, inside a chip. The place comes from the idea, its objects are the parts of the mechanism, and the mapping is exact. A metaphor that breaks is worse than none.
- One object that the eye follows from the hook to the payoff.

## Words

- Write for the ear: short sentences, a person, a verb. Say "you". Read it aloud.
- A number is spoken only when it makes someone feel a size. Compare it with a thing that people know.
- Introduce a technical word after the viewer has seen the thing that it names. At most five technical words in a film.
- Each claim is true at the strength that you say it. Facts with a date, a name or a number have a source in `sources.md`, and you read the source.
- No filler: "essentially", "basically", "let's dive in", "as we can see", "imagine that".

## Picture

- **Full bleed.** The picture fills the frame, from edge to edge. There is no heading bar, no bullet, no card, no panel of text, no table, no chapter number.
- **Real things.** Things have form, material, light and shadow: `solid3d`, `figure3d`, `prop3d`, `material`, `panel3d`. A glowing outline of a box is a symbol, and symbols read as fake. Use diagrams only when the idea is a diagram, and then make it large, physical and in motion.
- **Light.** Each shot has a key light, a direction, and a dark side. Objects have the light of the place. Use air: `haze`, dust, rays, a reflection on the floor.
- **Composition.** One subject in each shot, large: between a third and two thirds of the frame height. Use depth: something near, the subject, something far. Leave quiet room where text goes.
- **Camera.** The camera moves with a reason: push in on a question, pull out for scale, follow the object. A cut lands on a word or on a beat. No shot rests for more than four seconds without a change that means something.
- **Text.** At most nine words on the screen, and never a sentence that the voice also says, except for the one line of the turn and the last line. At least 44 px, and 90 px for a title word. Nothing in the lowest 150 px, where captions go.
- **Color and time of day.** Each film has a light of its own, as a place has: noon in a desert, a winter morning, a greenhouse, neon rain, an operating theater, snow light, a forest after rain, a studio with one white wall. Two or three colors, each with one meaning, and no other film has the same pair. Night with gold against blue is the first idea of everybody: at most one film in six may use it. Cyan and violet of the brand only on the end card and as small accents. Text must read: a dark part of the picture, or type that is dark on a light part.
- **Real models.** What moves is computed: the attention weights, the descent, the queue, the wavefront. Assert the numbers that the film shows.

## Motion and sound

- A change starts on a spoken word (`c.on`, `c.showWords`, `c.cue`), not on a guess in seconds.
- Motion has weight: things accelerate, overshoot a little and settle. Fast things have motion blur or a trail.
- Moments that matter are louder than others: a score with a build, a drop and a rest (`score.json`), an impact on the turn, silence before it. The music never audibly drops under the voice.
- Every object that hits, opens, rolls or breaks has a sound.

## Craft

- 1920 x 1080 at 30 frames a second with a shutter of 1/60 s, H.264 with the grain of `--dither`. The poster is a designed picture with two to four words, not a frame with a caption.
- `vizmatic check --motion --text-size 44` has no error that you cannot explain in one line.
- Every still that you deliver was looked at in full size. Fast moments were looked at as dense sheets of 6 frames a second.

## What the first films taught

Independent critics found these defects in films that were already beautiful. Look for each one in yours.

- **The last picture says the last line.** One film said "the next step down" while the hiker walked up. Play the last ten seconds with no sound: do they still say it?
- **A claim stands on a frame that is the data.** "This mountain is real" needs the part of the land that is the model. Scenery is allowed beside it, and the README says which is which.
- **Cause needs an experiment.** "It looks at X because of Y" is a claim about a cause. Change Y in the model and see. If the result does not change, do not say it.
- **A sentence about a method must be true for the run that you show.** "Without it, you dance forever" was false for the exact slope that the film used.
- **A pair differs in one thing only.** "One throw apart" needs two runs that share every other number. Two samples that you liked are not a pair.
- **What is shown is what counts.** If a group of words wins one throw in ten, show the words that win it, not the funny ones.
- **Silence, then the hit.** The turn has 0.5 to 0.8 s of silence before it. The loudest moment of the film is on the first frame of the reveal, not seconds later.
- **The bed is heard.** Music is 8 to 12 LU under the voice. At 15 to 19 it is not there.
- **No cut without a reason.** A jump of color or light between two pictures of one thing reads as an error. Let the light drain, move or go out.
- **A number is beside its thing and true to it.** The largest heap has the largest number, and it lands when the heap lands.
- **People shift their weight.** A figure that holds one pose for a second is a statue. Show people from behind, in silhouette, or as hands at work. No close view of a face.
- **The frame is never only numbers.** If a moment is a still picture with figures, the things must do what the figures say.
- **A plain has no edge and a light has no disc.** Mist, dark or the frame ends the world.
- **One composition returns at most three times,** and each time something in it has changed.

## Never

A logo first. A cream page. A heading with a list. A table of decimals. A voice that reads the screen. An example about invented tickets, receipts or tenants when the real thing is more interesting. A diagram of boxes and arrows as the main picture. A chart that is not the point. A title that explains instead of asking. A disclaimer. Two ideas.

## The score

A critic who did not make the film gives each part 0 to 10, with the moment and the reason for each point that is missing.

| Part | 10 means |
| --- | --- |
| Hook | I could not scroll past it. |
| Story | Each scene made me want the next one, and the end answered the beginning. |
| Idea | I can explain it, and it is exactly true. |
| Picture | I would frame three of these shots. |
| Motion | It moves like a film, and each move means something. |
| Sound | Voice, music and effects feel like one piece. |
| Craft | I found no defect at full size and at full speed. |
| Share | I know who I would send it to. |

A film ships with a mean of 8.5 or more and no part under 8. The critic does not round up. A film below goes back with at most five changes, the largest first.
