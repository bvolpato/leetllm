We asked Qwen3-0.6B two versions of the same question with thinking off. The model chose the highest-probability token each time. We rounded the model's weight matrices, then converted the codes back to numbers for the calculation. We measured the effect on the answer. We did not measure memory use or speed.

The lights show the first 256 entries of one table. The percentages count zeros in all 3,145,728 entries of that table. With four bits and one scale, 3,081,650 became zero. With one scale for each group of 32, 376,867 became zero.

The ruler and the eight-billion-weight model are examples. The storage calculation uses a billion bytes per gigabyte and excludes the scales and other data. These examples cannot establish the accuracy of a model.

The four-bit model answered eight for “How many legs does a spider have?” and six for “How many legs does an adult spider have?” The table and answer tests were separate. The table test does not show what caused either answer.
