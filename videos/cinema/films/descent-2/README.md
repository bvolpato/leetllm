# Gradient descent

Run `uv run tools/unpack.py descent-2` from the cinema directory before rendering. The lossless WebP files contain the basin backgrounds. The shader is in `look/plates.ts`.

The film reads the slope samples in `lib/cells.json`. To regenerate them, run `uv run data/gpt2.py` from this folder to write `data/slopes.npz`. Then run `uv run lib/cells.py`. Rendering the film does not require GPT-2.
