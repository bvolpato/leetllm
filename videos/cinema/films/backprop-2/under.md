Backpropagation computes how sensitive the loss is to each weight. It multiplies local slopes along a path and adds the contributions when paths meet. An optimizer can then use the gradient to update the weights. The slopes describe small changes around the current values. A big step can overshoot.

In the GPT-2 experiment, changing one weight made “four” the top guess on six different sums. Only one of those answers was correct.
