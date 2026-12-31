A skull rolling through its own source, in rainbow colours.

## Nine characters, nine rows

`"ѱ˺ǼĤĤǼǜɲѱ"` is the picture. The code of each character, in binary, is one row of pixels:

    ѱ  1137  █···███···█·
    ˺   762  ·█·█████·█··
    Ǽ   508  ··███████···
    Ĥ   292  ··█··█··█···
    Ĥ   292  ··█··█··█···
    Ǽ   508  ··███████···
    ǜ   476  ··███·███···
    ɲ   626  ·█··███··█··
    ѱ  1137  █···███···█·

You can draw your own with [binutf](https://fxi.io/binutf/).

## Print yourself

`l=f+e` turns the function into its source. Each character goes into an `<f>` tag, which does not exist, but still accepts a background.

## Movement and colour

`1<<i%w-t` shifts the column on every tick. `hsl(${(i-20*t)%360},100%,50%)` mixes position and time, so the rainbow moves at its own speed.

## Signature

The comment at the end, `/*๏_๏*/`, does nothing.
