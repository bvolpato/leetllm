# Sources for the diffusion film

The cat comes from [Google's DDPM cat model](https://huggingface.co/google/ddpm-ema-cat-256). The run uses seed 2 and saves the initial noise and 50 steps. The model takes no text prompt. The film shows the recorded intermediate images in order. The last image comes from the saved PNG.

The eight-pixel experiment uses the network and sampling code in `data/tiny.py`. The two saved networks have the same size. The second training set includes 2,000 extra copies of the first cat. The two sets of matching indices in `data/measures.json` determine which of the 500 lights turn on.

To recompute the measurements and picture sequence, set `DIFFUSION_RUNS` to the run archive and execute `uv run data/measures.py`. The archive must contain the two checkpoints and the two cat files named in the SHA-256 table in `data/measures.json`. You can render the film from `data/sequence.png` and `data/measures.json` without a network connection or model weights.

The archive’s `lib1/tiny3.py` trains model A on line 16 and model C2000 on lines 21–22. To train just those models, run `uv run data/train.py NEW_DIRECTORY` with a directory name that does not exist. Both runs use seed 0, a hidden layer width of 128 and 30,000 training steps. The film uses the archived checkpoints.

The training additions on screen are illustrations. The trained model’s example guess is 4.8 to one decimal place. The seven-step demonstration uses a selected start, rounds each guess to the nearest even number and halves the noise level after each step. Both outputs differ from all 2,000 training images. The separate 50-step test rounds only the final pixels. It counts matches with one target. Adding copies also changes the proportion of cats in the training set.
