Same idea as 2022, with the year moving sideways and the source fading in behind it.

## The year

Five integers hold the pixels of 2023, one per row. `1<<i%w+t/5` shifts the column over time, so the digits slide to the left, one step every five ticks.

## The rain

Characters outside the digits get the colour `i/w-t%w`: a row number minus the time. It is not a colour at all, only a changing number such as `-7.35`, and the browser does what it can with it.

## Revealing the greeting

While `t%w<i` is false, a character gets the colour `undefined`, which is read as green. That boundary moves along the first line and lights up `/*Happy New Year*/`.
