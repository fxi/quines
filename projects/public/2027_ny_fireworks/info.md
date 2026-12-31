Most of these quines print their function. This one prints its whole file, tag included: 330 characters, in a block of exactly 30 by 11.

## The whole file

The function rebuilds the page around itself:

    l=`<body id=p … onload=\x27setInterval(f=${f},t=99)\x27>`

`${f}` inserts its own source. `\x27` is a quote mark: a real one would end the `onload` attribute too early.

## The fireworks

`k=t-Math.hypot(i%30-15,i/15-9)` is the time minus the distance to the centre, so equal values of `k` form rings that grow. `[-k&95,k&32,-k&63]` turns `k` into red, green and blue, each fading at its own pace.

## The year

Five integers again, one per row of 2027, scrolling in white.
