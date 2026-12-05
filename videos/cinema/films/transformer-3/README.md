# The transformer, step by step

This shorter lesson follows the token Robin through GPT-2 with two different clues, comedian and outlaw. The panels show the values after attention and after the feed-forward step. The saved trace includes the model revision and both runs. These examples illustrate one model on two prompts.

From `videos/cinema`, run `tools/unpack.py transformer-2 transformer-3`. Keep the two folders side by side. The opening uses the original tower, measurements, and timing. `hook-marks.json` contains the original sound cues for the first 36.3 seconds.

Use the shared cinema build instructions and the Vizmatic revision in `library.txt`. The checked-in timing supports silent previews. To rebuild the story and tower from this folder, run `node story.mjs` and `node tower-setup.mjs`. To repeat the measurements, cache the GPT-2 revision in `../transformer-2/data/gpt2.py` and run `uv run measure.py`.

The optional `node join.mjs DIRECTORY` command expects the original 30 fps segments under `DIRECTORY/parts` and a local `narration.wav`. It checks frame counts and timestamps with FFprobe.
