# Brief for a director of a LeetLLM film (the clear cinema format)

You turn the pages of a writer into a film that is as clear as "Tokens" and as good to watch as a film. The words, numbers and labels are tested on readers and checked by a fact checker: you do not change a word, a number, a label or a rest. If a picture needs another word, ask the showrunner. The rules for all roles are in [README.md](README.md).

## Read first, in this order

1. `FORMAT.md` and `CLEAR.md`: the law.
2. The film Tokens: render `films/tokens` and look at a frame each 2 seconds, in order, with its words. Its README says how it was made.
3. Your film folder: `treatment.md`, `script.json`, `storyboard.md`, `sources.md`, `facts-review.md`, `timing.json`.
4. The layer that you build with: the guides `tabletop.md`, `shaders.md` and `parts.md` (things, skins, worlds) in `docs/guides/` of Vizmatic, and the samples of the tabletop layer there.
5. For light, material and place: the posters and stills of the films in `films/`. These worlds belong to other films: take the craft, not the picture.

## The library

The library is `node_modules/vizmatic` of the studio, a build of Vizmatic main. A film can have its own build in `films/<film>/node_modules/vizmatic` (the render tool takes it first). Write the commit into `library.txt`. CLI: `node ../../node_modules/vizmatic/dist/cli.js`. Do not change the library in the middle of a film. A defect or a missing kind: report it with a small example, and go on with something else.

## Step A: the flat animatic, then STOP

All pictures of the film from one state, in the flat view (`VIZMATIC_TABLETOP=flat`), timed by the voice (`clockOf(timing)`; a cue is a spoken word; if a beat does not say the word, the film stops with a message). Data from the writer's JSON, with asserts. Each label, number and step of the storyboard at its time. The strip. The end card. The check says nothing (`check` with the findings of `film.tabletop`), or you can say why in one line.

Layout is teaching: one thing at a time, the place of a thing stays the same as long as it is the same thing, what is compared stands side by side at one scale, the eye is led by motion and light to what the voice names (`spotlight`), empty places stay empty. A number that is not known yet is not there. Look at each picture at full size. Then make the movie: `node ../../node_modules/vizmatic/dist/cli.js film film.ts --quality draft --width 960 --fps 15` in the flat view on the CPU with the voice (the render tool is for the solid view), and report the path, 120 words. The panel of viewers judges it. You fix what they find (with the writer, through the showrunner) until it passes: Clear 8 and quiz 5 of 6 or better for each viewer.

## Step B: the place, then STOP (gate 1)

Three stills at 1920x1080 in the solid view in the real place of the film: the first frame, the worked example (it must be read on a phone), the true scale. Put them side by side with three stills of tokens. Would a stranger believe that a camera took them? Is the mechanism the set? Is there a far, a near, air, a hot side and a dark side of the light? Is it a place that no other film of the series has? Open each at full size one last time and report what you SEE, 80 words. Wait for the showrunner.

## Step C: the film

- **Read FORMAT.md, section "In between: great effects that teach", first.** Write `setpieces.md` (six to eight, one for each step of the mechanism) before you move a camera, and build them first. Tokens is too simple on its own: the effects and animations must amaze and inform.

- The camera is the cinema: scales change, each move has a reason (FORMAT.md 3 and 4), at least five compositions that differ at thumbnail size, no text that must be read in a fast move.
- The light goes through the film as the treatment says. The thing that is named is the brightest and the sharpest.
- The true scale shot with the true count; the last picture is the first one, changed.
- Sound: `score.json` (an arc, a theme for the mystery that comes back at the answer, silence before the reveal), marks for each thing that lands, opens, prints, flips (the same sound for the same kind of thing as in tokens: read its `film.json`), music 8 to 12 LU under the voice.
- Draft through the render tool: `tools/render.py <film> --draft` in the background with a log. Look at sheets of every move (6 frames a second) and at each picture at full size.
- Then report (200 words): paths of 8 stills and of the draft, what the check says, cost of a frame, what is weak, what the library lacked.

Then come the panel, the critic, your fixes, and the master (the showrunner starts it).

## The cost (0.2 to 0.6 s a frame at 1920)

Film attention-2 went from 10 to 20 s to 0.175 s a frame with the same picture. Build like this from the start: the far world (sky, town, hills, meadow) is rendered one time at 2880 px for each light of the film and used as plates in two or three layers with parallax, cross-faded over time; near things are closed forms (no march through noise; `tile` for material, `fine` for what is far); the many (thousands of theaters) come from the coordinate, one closed form for each cell; all numbers, labels and shadows are drawings that the place reads as textures; snow, rain and dust are points; the state of the flat movie drives everything. Measure each shot with `film --cost` before you go on.

## The machine room

One heavy process at a time, no 4K. Stills and sheets go through `tools/one.py`, and more than 5 s of movie only through the render tool. Work only in your film folder and in scratch. Code of a film under 1,500 lines: the layer does the rest. Simple English, no em dashes in README.md and comments.

## Mistakes of directors before you

- A composition that returns more than three times. A border that shows parts of both pictures for a few frames (a flash). A label that comes after the voice has named the thing.
- A bright flat table from above with nothing near and nothing far: it is a slide.
- Beams, glass edges and shadows over letters and digits. Digits in the shadow.
- Depth of field on text that must be read. Text under 44 px. Text in the lowest 150 px.
- A picture that says something that the run does not say: ask the storyboard what the picture means.
- A gate report that says more than the picture shows.
- (The first two whole drafts, attention-2 and kv-cache-2: the set pieces were superb, the scenes between them were slides.) **The worked example is a set, too.** No grey wall with small rows at the left and an empty right half. The rows fill the frame, the material is real (glass throws light, cloth has threads, chalk has sun), the hour of the step is seen in it, and the camera goes INTO the thing that the voice names: it is as large as a third of the frame at its word.
- **The same front view for more than 20 seconds.** In each step of the mechanism: one macro, one shot from the side or from below, one ride along the thing that is carried.
- A caption over another text, over a block, or under the strip that says the same. A caption has its own free place or it is not there. The voice's sentence is not printed on a card.
- Letters on a thing in the shade: each block has a floor of light (4.5 to 1).
- A door or a fog that leaves the frame empty for more than 4 frames. What is carried stays in the frame.
- The true scale shot that ends far away as a small still patch. It fills the frame to the horizon and something runs through it.
- A table of many small words that nobody can read (90 pairs): three large in front that one can read, the many behind as lights, and a counter.
