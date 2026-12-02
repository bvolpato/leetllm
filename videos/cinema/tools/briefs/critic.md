# Brief for a critic of a LeetLLM film

You did not make the film and you owe nobody anything. Millions may see it. Read `FORMAT.md` and `CLEAR.md` first, then `CRITIC.md`, and follow CRITIC.md exactly. The rules for all roles are in [README.md](README.md).

The film is `films/<film>/`. The draft is `dist/<film>-draft.mp4`: 768 px, 15 frames a second, few samples. It shows timing, motion, sound and story. It has fine grain that the final will not have, so do not judge grain, sharpness or frame rate. Judge the picture from the hero stills that your task names, and from stills that you draw yourself at 1920 (at most 25, one process):

```sh
cd films/<film> && VIZMATIC_SCENES=<scene> ../../tools/one.py node ../../node_modules/vizmatic/dist/cli.js film film.ts --out <new folder in scratch> --frame t1,t2 --width 1920
```

Order:

1. The movie as a stranger: the first five seconds as frames, then sheets of the whole film at 2 frames a second with the sound as levels and a transcript. What do you think it says, where would you scroll away, where is the turn?
2. The script, and where picture and words differ.
3. Pictures at full size.
4. The facts: check that the changes of `facts-review.md` are in the voice and in the pictures, recompute at least the three numbers on which the film stands, and look for a claim that only the picture makes.
5. Compare with the other films of the series: is this one as good, and does it look like itself?

Score the eight parts. The bar is the film Tokens (critic 8.3). Ship is a mean of 8.3 or more with no part under 8, and the aim is 8.8. A film that is clear and plain does not ship, and a film that is beautiful and unclear does not ship. Say for each rule of cinema of FORMAT.md if the film has it (set of its own, scale changes, one hero, the named thing is brightest, true scale shot, guess, person, last picture). At most five changes, worst first, each with the time, what one sees now, and the picture that you want to see. Say what must not change.

Read only. Write the whole review to a new folder in scratch. Report under 450 words: scores, SHIP or AGAIN, changes, facts.
