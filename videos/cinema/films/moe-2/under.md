In IBM Granite, each layer scores 32 experts for each token and runs the eight with the highest scores. The layer multiplies each output by its share and adds the results. In the first layer, “bank” and the preceding “the” use entirely different experts. Skipping an expert saves computation for one token. The full model still needs that expert's parameters available.

The shares come from the recorded scores. The output numbers in the arithmetic exercise are hypothetical.
