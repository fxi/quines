The 2023 card, five bytes shorter, with a stranger palette.

## The function as a colour

The digits are drawn with `fontcolor(f)`: the colour is the source code of the function itself. The browser reads the first characters of the program as a colour, and finds a warm yellow.

## The year

    22391  ███·███·███·█·█·
    21588  ··█·█·█···█·█·█·
    30551  ███·█·█·███·███·
    16721  █···█·█·█·····█·
    18295  ███·███·███···█·

`1<<i%w+t` scrolls it one column per tick.

## The rest

Everything else is coloured with `t%w-i/w`, a number that was never meant to be a colour. The greeting on the first line lights up as `t%w` passes over it.
