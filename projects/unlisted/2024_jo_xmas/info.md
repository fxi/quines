XMAS, then JO and a smile, going round and round. For Jo.

## The picture is the name of the page

There is no picture in the code. It is hidden in the `id` of the page: `<body id=杵╲䝕畐耀耀⑶T䉕㱶 …>`. The function reads it with `document.body.id`.

    杵  █·█·███·███··██·
    ╲  ·█··███·█·█··█··
    䝕  █·█·█·█·███···█·
    畐  ····█·█·█·█·███·

    ⑶  ·██·███···█··█··
    T  ··█·█·█·········
    䉕  █·█·█·█··█····█·
    㱶  ·██·███···████··

Because the `id` sits outside the function, the quine never prints it.

## Turning

`charCodeAt((i/w+t)%12)` moves up one row per tick. The string has ten characters: the two missing rows give no bits, so they stay blank.
