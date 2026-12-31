2025 in white over green rain, for Jo.

## The year

Each row is an integer, and its bits are the pixels:

    61166  ·███·███·███·███
    10408  ···█·█·█···█·█··
    61102  ·███·█·█·███·███
    33442  ·█···█·█·█·····█
    61166  ·███·███·███·███

The first and last rows are the same, so `b=61166` is written only once. `1<<i%w+t` scrolls the year one column per tick.

## The rain

Characters outside the digits get `[0,i-t&31,0]`: no red, no blue, and a green that depends on position and time. `&31` keeps it between 0 and 31, which makes the drops repeat.

## The greeting

`t%w>i-1` turns the first line white, one character after another, and `/*Happy New Year, Jo!*/` appears.
