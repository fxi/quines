The first New Year card of the series. The text is the source of the function that draws it, and 2022 scrolls through it from bottom to top.

## Print yourself

`f=H=>{…}` keeps the function in `f`. `l=f+o` adds a string to it, so JavaScript turns the function into its own source code. A loop then goes through `l`, one character at a time, and starts a new line every `w=19`.

## A year in five numbers

Each row of 2022 is an integer. Written in binary, its bits are the pixels, lowest bit on the left:

    30583  ███·███·███·███·
    17492  ··█·█·█···█···█·
    30551  ███·█·█·███·███·
     4433  █···█·█·█···█···
    30583  ███·███·███·███·

`[…][i/w+t&7]` picks the row, and `t` moves it on every tick. `&1<<i%w-3` picks the pixel.

## Two colours for free

`fontcolor()` is an old string method that wraps text in a `<font>` tag. Here it only ever receives `false` or `undefined`. Neither is a colour, but the HTML rules for broken colours still make one: magenta for `false`, which draws the digits, and green for `undefined`.

## The greeting

The unused argument is called `H`, and a comment follows it: `H/*appy New Year*/`.
