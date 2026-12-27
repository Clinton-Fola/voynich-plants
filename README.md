# Voynich Plants

A pen and brush for drawing plants in the style of the Voynich manuscript, with code. It comes with a skill for coding agents.

![Bellstalk, an imaginary plant, and a real foxglove drawing themselves](media/drawing.gif)

Try it at [voynich-plants.vercel.app](https://voynich-plants.vercel.app).

## Getting started

Add the skill to your coding agent. It works with Claude Code, Codex, Cursor and others.

```bash
npx skills add Clinton-Fola/voynich-plants
```

Then ask for a plant:

> Draw a hibiscus in the Voynich style.

The agent looks up what the plant looks like, draws it, and checks its own picture until it's right. You get three files:

- a PNG of the plant on old paper
- an SVG of the plant on its own, with a clear background
- a web page where the plant draws itself

It needs [Node.js](https://nodejs.org) 20.6 or later, and a browser like Chrome or Edge to make the PNG.

## Examples

![Hibiscus, sunflower, prickly pear, tomato, lavender, strawberry, monstera and wheelwort](media/plants.jpg)

Coding agents drew these eight with the skill. Seven are real plants and the last one, wheelwort, is made up. The code for each is in [`examples`](examples), and you can use it however you like. To draw one, copy this repo to your computer and run the command on its file:

```bash
git clone https://github.com/Clinton-Fola/voynich-plants
cd voynich-plants
npx voynich-plants examples/hibiscus.mjs
```

## Writing the code yourself

Make a file called `plant.mjs`:

```js
import { Sheet, tube, leaf, blob, C } from 'voynich-plants';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 320, h: 420, seed: 4 });

  // the stem
  s.part(tube([[160, 400], [150, 260], [160, 100]], 13, 8), C.sap);

  // three leaves, each with a start and an end
  s.part(leaf([153, 320], [44, 236], { width: 26 }), C.teal);
  s.part(leaf([150, 250], [276, 176], { width: 26 }), C.teal);
  s.part(leaf([152, 190], [74, 118], { width: 26 }), C.teal);

  // the flower
  s.part(blob([160, 80], 44, 42, { lumps: 6, lumpAmp: .25 }), C.indigo);

  return s;
};
```

Then run:

```bash
npx voynich-plants plant.mjs
```

To use it in your own project, run `npm install voynich-plants`. It has no dependencies. On a web page, `drawIn` shows the plant being drawn, one line at a time:

```js
import { drawIn } from 'voynich-plants';
import plant from './plant.mjs';

const drawing = drawIn(document.querySelector('#plant'), plant);
drawing.play(); // draw it again
```

The [docs](https://voynich-plants.vercel.app/docs.html) cover the main functions. The skill's [drawing guide](skills/draw-voynich-plants/references/drawing.md) lists all of them.

## What's in here

| Folder | What it is |
| --- | --- |
| `skills/draw-voynich-plants` | The skill, with a drawing guide and a poppy as a worked example |
| `src` | The pen, brush, paper and shapes |
| `bin` | The `voynich-plants` command |
| `examples` | The eight plants above, plus Bellstalk and the foxglove from the website |
| `index.html`, `docs.html`, `site` | The website |

## Licence

The code and the eight example plants above are MIT licensed, so you can use them for anything, and what you draw is yours. Bellstalk, the foxglove and the 91 plants on the website's [Plants page](https://voynich-plants.vercel.app/plants.html) are my own artwork: see [ARTWORK.md](ARTWORK.md). Fonts and other credits are in [CREDITS.md](CREDITS.md).
