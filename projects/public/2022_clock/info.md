It tells the time. Wait for it to scroll by: hours, then minutes, without the colon.

## Ten digits in ten characters

Digits are 3 pixels wide and 5 high. Each character holds one row of five digits side by side, 15 bits in all: `"俗⤕翕䡕俗"` for 0 to 4, `"翿嬉缿䬬缿"` for 5 to 9.

`c(n)` cuts digit `n` out of them. `[~~(n/5)]` picks the string, `charCodeAt` the row, and `7<<n%5*3` keeps the three bits of the digit.

## The time

`/\d+:\d+/.exec(Date())+o` finds something like `18:42` in the date. Assigning that string to `[A,B,,C,D]` splits it into characters, and the empty slot skips the colon.

## Placing the digits

`a-=5` runs on every call to `c`, so each digit lands 5 columns after the one before.
