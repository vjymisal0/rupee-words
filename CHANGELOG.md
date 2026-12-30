# Changelog

## 1.2.0

- Stricter: a string with a comma between digits after the decimal point, such as `1.234,56`, now throws `Invalid number format`. Before, it was read as 1.23.
- Fixed numbers that JavaScript writes with an exponent, which are those from 1e21 up and those below 0.000001. `toRupeeWords(1e21)` returned "Rupees One Thousand Twenty-One Only", and `toRupeeWords(1e-7)` returned "Rupees One Thousand Only". A tiny remainder from a subtraction, such as `0.3 - 0.2 - 0.1`, now gives "Zero Rupees Only".
- Fixed `toIndianWords` and `numberOnly` rounding the whole part while also saying every decimal. `toIndianWords(1.999)` returned "Two Point Nine Nine Nine" and now returns "One Point Nine Nine Nine".
- Fixed `toIndianWords` and `numberOnly` dropping the minus sign of numbers between -0.005 and 0.
- Fixed a stack overflow on strings with around 100,000 digits.
- An empty `negativePrefix`, `decimalConnector` or currency name no longer leaves a leading or double space.
- The README no longer says that the output follows Reserve Bank of India or GST rules for wording, and no longer gives speed figures that contradicted each other.

## 1.1.4

- README: npm downloads badge, default badge style; License and Support are the last sections.
- LICENSE names Vijay Misal as the copyright holder.

## 1.1.3

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 1.1.0

- Raised the minimum supported Node.js version to 20 (Node 16 and 18 are end-of-life).
- Upgraded dev tooling (Vitest 5, TypeScript 5.9, tsup 8.5) and resolved all audit advisories.
- CI now tests on Node 22 and 24 and smoke-tests the packed package on Node 20.

## 1.0.2

- Expanded API documentation and documented limitations.

## 1.0.0

- Documented package metadata and release baseline.
