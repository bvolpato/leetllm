# Who Is to Blame?

**Idea.** Backpropagation is a pull. Pull the answer of a machine, and each part feels its share at the same time. The part that feels it most is not the part that is wrong.

**World.** A ropewalk on a winter morning. Rods are signals, beads are weights, cords add, gongs are words. White sun is the question on its way to the gongs. Ember red is the pull on its way back, and the only red of the film.

**What is the model and what is scenery.** The lean of the 768 rods of the last row, the places of their beads, the bead that is blamed (rod 496), the rods 288, 71 and 493 of the law, the ropes, and all gongs of the six rounds are runs of GPT-2 (`data/`). The scenes assert them. The long hall shows about 40,000 beads, with places and leans from a sample of the real ones, in place of 124 million. In `law`, the cords of each bay are as bright as the real size of the pull on that bay. In `turn` and `hair`, the brightness of the cords in the hall is drawn, not measured.

**Scale.** A place of 1.0 is half a metre. A notch is 0.01 mm. The line of bare metal in `hair` is 0.06 mm wide in the scene. Not every bead has one: 12 percent are back where they began.

**The turn.** At 2:58.1 the crack: one front of glints starts on the nearest beads in the first frame and runs 346 m to the door in 1.2 s, on the blow. The rounds that follow are one locked frame of the wall: a hammer hits, the gong swings, no letter glows, and the hammer of a right answer stays up at the bronze in pale felt, so a viewer can count 0, 3 and 5 of six. ONE falls into shade from round three, because it is not struck again.

**Sound.** `sfx.py` makes the gongs and the machine. The even gongs are the D major pentatonic, so the last round climbs. ONE, THREE and FIVE do not fit in it, on purpose.

**Measured in the mix of 2026-11-29, 18:03.** The music is under the voice, in LU (ebur128 on the voice stem and on the music stem, in the beats of each scene): one 11.7, weeks 10.5, pull 11.0, law 10.5, blame 10.5, turn 10.9, hair 10.7, and 10.8 over the film. The beat where it is nearest is the lever in law (7.4), and the beats where it is farthest are the first two questions (16 and 15), "Everyone else." (19, the rest before the crack) and "Again." (18). The mix command warns that the music is near the voice in the band of the voice; the standard of the series is the LU target. The mixer leaves three blows up to 0.3 dB over -1.5 dBFS, so run `master.py` after each `narrated mix`. The result is -14.2 LUFS and a true peak of -1.5 dBFS (ebur128). As AAC 384k without noise reconstruction it is -14.2 LUFS and -1.3 dBFS. The crack of the turn is -10.2 dB for 0.4 s: louder than the first gong (-11.3) and quieter than the six right gongs (-9.7). Music that was too near in the turn (5.0 LU) is now lower.

**What was checked.** Each change was looked at as a 1920 still, and the places as clips (`dist/backprop-draft-*.mp4`), which a scan for damaged frames read. The layout check of the whole film with `--motion` (`narrated check . --motion`, 2026-11-29) has no finding: 16 moments and 7177 frames, on the GPU. It ran after the last change to a scene. Nobody has listened to the sound.

**The wall.** Shadows of the gongs are closed disks and lines, not a march through the letters, so a shadow has no holes. A rope is tied to the beam, which does not move, and to its gong. The odd gongs hang 0.3 m behind, so their ropes pass behind the gongs over them. A hammer that stays at the bronze goes with the gong when it swings.

**The crack.** `lib/burst.ts` is the light of the lens: a soft light around each bead that flashes, a veil over the rows, and flares on three near beads. The beads are brass with three caps of light at the place where they mirror the sun; on the first frame of the crack, the white covers 8 to 20 percent of seven near beads. The shots of the big models (3:34) and of the last line have the same light. In the shot of the big models, the fronts start 0.5 s before their sound, so that they are at the near rows on the sound. At 320 x 180 and 30 fps, no more than 0.4 percent of the picture of that shot has more than three flashes in a second (a change of 0.1 of the relative luminance), and no part has more than three red flashes.

**The poster.** `poster.ts` makes `poster.png`: it is drawn at 3840 and made smaller.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
