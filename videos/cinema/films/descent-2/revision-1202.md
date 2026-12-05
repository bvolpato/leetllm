# Gradient descent, December 2 revision

This revision supersedes the earlier storyboard and teaching notes. The original review logs describe earlier cuts. The time beside each line below marks the start of its recorded take.

## Picture and calculations

The board follows eruption 3 in the R faithful data. It lasted 3.333 minutes, about 3 minutes 20 seconds. The next eruption came 74 minutes later. Only rows 1 and 2 contribute to training loss.

The canyon height is the mean squared error. The minimum is at (125/9, 29). The first coordinate rounds to 13.9. At the origin the two derivatives are −381.6 and −133. The gradient points uphill. Both arrows start at the block. The step points downhill, opposite to the gradient. The arrows show direction. The learning rate sets the step length.

Subtract each signed derivative times the learning rate from its weight. Use both derivatives at the same starting point. At 0.05 the two changes are +19.08 and +6.65. The loss falls from 4,578.5 to 91.2831. The inset shows a hypothetical positive slope of 100 and a change of −5. The training block stays at (0, 0) until it begins the first step.

On the third eruption the 14-step forecast rounds to 78 minutes. After 600 steps it rounds to 75 minutes. These are checkpoints. Step 3 first rounds to 78 minutes and step 284 first rounds to 75. Even an exact fit to the training pair predicts about 75.3 minutes on this eruption.

The GPT-2 example uses one plain gradient descent update at 0.05 on a single passage. The loss on that passage rises from 3.52 to 72.19. The prompt shown is an excerpt. The passage continues with “Old Faithful.” The repeated word is from greedy decoding. The result applies to this experiment.

## The riddle

**0.1 s** Old Faithful erupted for three and a third minutes. Our model predicts when it erupts again.

**7.1 s** The model says: in 38 years.

**10.6 s** Training changes the model step by step. One step later: 98 years ago.

**17.3 s** We change one number and train again: in 78 minutes. The real time was 74.

**24.4 s** This is gradient descent. Large language models use versions of it.

**30.2 s** What does the model change when it learns? How does it know which way? How far does it go?

## Question one: what changes?

**37.8 s** Question one: what does the model change?

**41.2 s** This block is the model. It has two numbers inside: its weights.

**46.8 s** Its prediction: weight one times the minutes of the last eruption, plus weight two.

**52.6 s** We train with two other eruptions. The first lasted 3.6 minutes.

**58.5 s** Both weights are zero: 0 times 3.6, plus 0. The prediction is 0 minutes.

**65.8 s** But the next one came after 79 minutes: too low by 79. The second one: too low by 54.

**74.3 s** 79 times 79. 54 times 54. So high and low count alike.

**82.1 s** The average is about 4,600. This is the loss: how wrong the model is.

**89.2 s** Height shows loss. We plot every pair of weights. So we get a canyon.

**95.9 s** East is weight one, north is weight two. The height is the loss.

**101.7 s** At the lowest point, about 13.9 and 29, both predictions are right. We see it. The model cannot.

**111.5 s** So learning means: change the weights, make the loss smaller. We keep the start and its loss.

## Question two: which way?

**118.8 s** Question two: which way is down? The block starts here, at zero and zero, with the loss 4,600.

**127.0 s** It is like a walk downhill in the dark. The model can only feel the ground.

**132.8 s** Make weight one larger by 0.01. The loss falls by 3.8. At that pace, a whole unit would cut loss by about 380.

**143.6 s** The exact slope here is minus 381.6.

**148.4 s** These two planks are the slopes: of weight one, and of weight two, minus 133.

**155.1 s** Both slopes are negative here. Increase either weight a little, and loss falls. Decrease it, and loss rises. The two slopes form the gradient. It points uphill. We step the other way.

## Question three: how far?

**169.9 s** How much should each weight increase?

**173.0 s** We choose the learning rate: 0.05 for all weights. Subtract each slope times the rate.

**180.7 s** The slope is minus 381.6. Subtract that times 0.05. The step is positive.

**190.2 s** Here, downhill means up in weight. So weight one gains 19.08 and weight two gains 6.65.

**198.9 s** If a slope is plus 100, uphill, that weight goes down. 100 times 0.05: by 5.

**207.8 s** Now the block slides from zero and zero to these new weights.

**212.8 s** The loss was 4,600. Now it is 91: 98 percent is gone.

**220.3 s** Then again: feel the slopes, take a step. This is gradient descent.

## The test

**226.7 s** Now a test. We change only the learning rate, from 0.05 to 0.2.

**234.4 s** The first step is four times as long. Your guess: what happens?

**240.6 s** The block jumps over the floor, up the other wall. For our three and a third minute eruption, the prediction: in 5 hours.

**249.5 s** There, the wall is steeper. So each next step is longer, and ends higher.

**255.7 s** Then the prediction is below zero: 8 hours ago. Then: in one day.

**262.3 s** Jump 13: in 38 years. Jump 14: 98 years ago.

**269.3 s** So the number was the learning rate. Too large: the model flies out. Too small: thousands of steps.

## A compromise

**278.2 s** With 0.05, 238 more steps bring both misses under one minute. The floor is almost flat: small slope, small step.

**288.9 s** Across, the canyon is steep. One learning rate for both is a compromise.

## Large models

**295.6 s** Even with no map, a large model can use local slopes.

**300.4 s** We ask GPT-2 to finish: We gave it the name of. The text says Old Faithful. We train for one step at 0.05.

**310.6 s** Loss jumps. It writes from, from, from. Too large for this text.

## One step

**317.8 s** The largest Llama 3.1 model has 405 billion slopes. Two millimeters for each: to the Moon and back.

## The answer

**327.2 s** Gradient descent: feel the slopes, then subtract each slope times the learning rate.

**333.3 s** Why 38 years? The learning rate was too large. At 14 steps, 78 minutes. At 600 steps, 75. The real wait was 74.

**346.8 s** No map. Feel the slope, take a small step, and again.
