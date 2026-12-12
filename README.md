# Amer Karim · Histograms and Frequency Density

Grouped frequency tables where the classes are not the same width, which is exactly when frequency density matters. In Arabic.

**Live:** https://amerkarim09.github.io/Amer-Karim-Histogram-Frequency-Density/

## What it does

1. **The table.** Type the classes and their frequencies. Every row gets its width, its frequency density (`f ÷ width`) and its running total, and a blank row is ignored so you can leave the last ones empty.
2. **The summary.** The total frequency, the mean from the class midpoints, the modal class, and the median estimated by reading inside its class. The modal class is chosen by density, not by frequency: in the example the 20–40 class has the biggest frequency and is still not the mode, because its bar is not the tallest.
3. **The drawing.** Bars whose width is the class width and whose height is the frequency density, so each bar's area is its frequency and the areas add up to the total.

Classes must be contiguous. A gap between two classes is refused rather than quietly bridged, because a gap means the table is wrong.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Histogram.summarise([
  { from: 0, to: 10, f: 4 },
  { from: 10, to: 20, f: 10 },
  { from: 20, to: 40, f: 16 },
  { from: 40, to: 60, f: 10 }
]);
// rows with width 10, 10, 20, 20 and density 0.4, 1, 0.8, 0.5
// total 40, mean 28.75, median 27.5, modal class 10 to 20
```

Every refusal throws with an Arabic message the page shows as it is: an empty table, a class whose end is not above its start, a negative frequency, a gap between classes, a zero width, and a total frequency of zero.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the widths and densities of the example, the running total reaching 40, the mean from the midpoints, the median and its class, the modal class being the tallest bar rather than the biggest frequency, equal classes keeping density in proportion, six refusals with their Arabic messages, a zero-frequency class keeping the table connected, the library in a bare `vm` context, and the page loading that same library without doing its own running total.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
