# Drawing with voynich-plants

- [The plant file](#the-plant-file)
- [Functions](#functions)
- [Shapes](#shapes)
- [How to draw each part](#how-to-draw-each-part)
- [Colour](#colour)
- [Mistakes that keep coming up](#mistakes-that-keep-coming-up)
- [Writing on the page](#writing-on-the-page)
- [On a website](#on-a-website)

## The plant file

```js
import { Sheet, C, tube, leaf } from 'voynich-plants';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 7, title: 'Hibiscus' });
  const stem = s.part(tube([[500, 1200], [490, 800], [510, 400]], 18, 9), C.sap);
  s.part(leaf([496, 900], [760, 760], { width: 60 }), C.teal);
  return s;
};
```

Use `new Pen(...)`, never `new Sheet(...)`, inside the function. The command passes in a pen that remembers the order you drew things, which is how the plant draws itself later. For the same reason, draw in the order a person would: root, stem, leaves, flower.

Use `s.rand(from, to)` for small random differences. Never use `Math.random()`, because the drawing has to come out the same every time.

A point is `[x, y]`. Angles are in radians: 0 points right, `-Math.PI / 2` points up, `Math.PI / 2` points down.

## Functions

| Function | What it does |
| --- | --- |
| `s.part(shape, colour, { w, paint, paper, rib })` | Draws a finished part: paper, paint, then the pen outline. It goes on a new layer, so it covers everything drawn before it. `w` is the pen width, `paint` takes the options below, `paper` is the colour under the paint, and `rib: false` leaves out a leaf's middle line. `shape` is anything from the Shapes table, a list of points, or your own `{ outline, mid, angle }`. Returns the shape. |
| `s.line(points, { w, noBreak, color, wob })` | Draws a pen line through the points. `w` is the width (default 1.9), `noBreak: true` stops it lifting partway, `wob` is how shaky it is (default .75). |
| `s.outline(points, { w })` | Draws a pen line around a shape. |
| `s.paint(points, colour, { angle, wet, streak, wander, inset, dry })` | Fills a shape with paint. `angle` is the direction of the brush streaks. `wet` (0 to 1) is how much the colour pools at one side. `streak` (default 1) is how many streaks. `wander` (default 3.2) is how loosely it follows the edge, `inset` (1.6) is how far inside the edge it stays, and `shift` (`[x, y]`, random up to 1.6) moves it off the outline a little. `dry` (1) is how much paper shows through. `part` keeps the paint closer to the line on small shapes. |
| `s.paperFill(points, { fill })` | Fills a shape with the paper colour, hiding what's behind it. |
| `s.hatch(path, width, { w, gap, len, color })` | Draws short pen marks along a path. For roots, bark and stems. |
| `s.dots(points, { r, gap, color, op })` | Draws small dots along a path. `r` is the size (default 1), `gap` the distance between them (5.5), `op` how solid they are (.85). Give it a single point for one dot. |
| `s.at(layer)` | Chooses the layer. Higher numbers cover lower ones. `s.z` is the current layer, so `s.at(s.z + 1)` starts a new one on top. |
| `s.rand(a, b)` | A random number that is the same every time the file runs. |
| `s.sd()` | A random seed to give a shape, so its wobble differs from the others. |
| `s.reseed(number)` | Restarts the random numbers. Call it with a different number before each kind of part. Then adding a leaf won't change a flower you've already finished. |

`line` and `paint` go on the current layer. Straight after `s.part(leaf)`, `s.line(vein)` lands on that leaf, which is what you want.

Within one layer, all pen lines sit under all paint. To put paint under a line you can see clearly, or cover a line, start a new layer.

Helpers that work on points: `spline(points, closed, step)` turns a few points into a smooth curve. `along(path, t)` gives the point `p`, direction `a` and sideways direction `n` at fraction `t` of a path. `offset(path, d)` shifts a path sideways. `rot(point, angle, centre)`, `lerp(a, b, t)` and `dist(a, b)` do what they say.

## Shapes

These work out the points for common parts. They are a start, and any list of points works in their place.

| Shape | Gives you |
| --- | --- |
| `tube(points, startWidth, endWidth)` | A stem along the points. Has `.spine` (the middle path), `.left` and `.right`. |
| `root(points, startWidth, endWidth)` | A root that tapers. Has `.spine`, `.outline`. |
| `leaf(base, tip, { width, peak, bend, petiole, teeth, toothDepth, tipCurl })` | A pointed leaf. `width` is half its width, `peak` (0 to 1) is where it's widest, `bend` curves it, `petiole` is the bare stalk as a fraction of the length, `teeth` is how many. Has `.outline`, `.mid`, `.left`, `.right`, `.angle`. |
| `form(TEMPLATE, base, tip, { wide, bend, curl, flip, seed })` | Any outline you describe once and reuse at different sizes and angles. Has `.outline`, `.mid`, `.angle`. |
| `blob(centre, rx, ry, { lumps, lumpAmp, rotA, squash, seed })` | A round, uneven shape. For fruit, bulbs, flower centres. This one is a plain list of points. |
| `scallop(path, size)` | A bumpy edge along a path. |

`form` is the one to know. A template is a list of points for a part lying on its side: the base is at `[0, 0]`, the tip at `[1, 0]`, and y is a fraction of the length. Go along one side to the tip and back along the other. Eight to eighteen points are enough. Ready ones are `PADDLE`, `LANCE`, `RAY`, `TONGUE` and `CLAW`, but draw your own for the petals and leaves people will look at:

```js
// a broad petal, narrow at the base, with a notch at the tip
const PETAL = [[0, .05], [.2, .16], [.5, .34], [.8, .38], [.97, .22], [.92, 0], [.98, -.2], [.8, -.36], [.5, -.33], [.2, -.15], [0, -.05]];
s.part(form(PETAL, base, tip, { seed: s.sd() }), RED, { rib: false });
```

## How to draw each part

**Stem.** Two to seven points with a slight wander, never a straight line. Thicker at the bottom. Work out every leaf and flower position from the stem itself: `const at = along(stem.spine, .4)`, then start the leaf at `at.p`. Draw side branches and leaf stalks before the stem they grow from, so the stem covers their cut ends. If you need the stem's path first, work it out with `const stem = tube(...)`, draw the leaves, then call `s.part(stem, colour)`. For a woody stem, use a brown, add `s.hatch(stem.spine, halfWidth, { len: 1.4 })` and a few knots.

**Roots.** Always show them, as the manuscript does. A tap root with side roots, a bundle of 8 to 14 thin ones fanning out, a bulb, a tuber or a creeping stem, whichever is true. Give each its own curve, and hatch the thick ones.

Where the stem meets the root, two parts leave a line across. Hide it with a crown (a small `blob` or a few leaf bases on top), or draw stem and tap root as one outline and paint the lower part brown. Many stems from one point need a crown too: draw the stems first, then a woody lump over their ends.

**Leaves.** The outline and the veins matter most.
- Edge: smooth, toothed, lobed or cut into separate leaflets. For lobes, build the outline yourself, up one side and down the other. `cutLeaf` in `examples/poppy.mjs` shows how. For palm-shaped leaves, work out one lobe per direction from the leaf's base.
- Compound leaves (rose, tomato, fern): draw a thin stalk, then a separate small leaf for each leaflet along it. Give each leaflet a short stalk (`petiole: .12`) so it doesn't look chopped off, and draw the main stalk last. Leaflets usually come in pairs that shrink toward the tip, with one at the end:

```js
const stalk = tube([base, bend, tip], 5, 2);
for (const t of [.35, .55, .75]) for (const side of [-1, 1]) {
  const at = along(stalk.spine, t), a = at.a + side * 1.1, len = 110 * (1.2 - t);
  s.part(leaf(at.p, [at.p[0] + Math.cos(a) * len, at.p[1] + Math.sin(a) * len], { width: len * .24, petiole: .12, teeth: 6, bend: side * .06 }), GREEN);
}
s.part(leaf(stalk.spine.at(-1), end, { width: 30, petiole: .1, teeth: 7 }), GREEN);
s.part(stalk, GREEN);
```

- Veins: a middle line, then side veins from the middle line to near the edge, thinner (`w: .7`). Parallel veins for lilies, irises and grasses. In big leaves, add finer cross lines (`w: .5`).
- Vary the length, the bend and the shade of green. Let one or two show a paler underside, or curl.
- Set the paint `angle` to the leaf's own angle, so the streaks run along it. `part` does this for shapes with an angle.

```js
// side veins on any leaf() or form(): from the middle line toward the edge
const veins = (s, lf, n = 6, reach = .8) => {
  const L = dist(lf.mid[0], lf.mid.at(-1));
  for (let i = 1; i <= n; i++) for (const side of [-1, 1]) {
    const t = i / (n + 1.5), at = along(lf.mid, t), len = L * .3 * Math.sin(Math.PI * t) * reach, a = at.a + side * .8;
    s.line(spline([at.p, [at.p[0] + Math.cos(a) * len * .6, at.p[1] + Math.sin(a) * len * .6], [at.p[0] + Math.cos(a - side * .25) * len, at.p[1] + Math.sin(a - side * .25) * len]], false, 2), { w: .7, noBreak: true });
  }
};
```

The `.3` is about half the leaf's width divided by its length. Change it for wider or narrower leaves, and check that no vein runs past the edge.

**A stem through a leaf** (honeysuckle, some made-up plants). Draw the whole stem, then the leaf over it, then the upper piece of the stem again from the same path: `tube(stem.spine.slice(i), w, w1)`, where `w` is the stem's width at that point. Cover the bottom end of that piece with a small oval ring.

**Cactus pads and other parts that grow from an edge.** Find the point on the parent's outline and the direction away from its centre: `const p = outline[i], a = Math.atan2(p[1] - centre[1], p[0] - centre[0])`. Start the child slightly inside that point, facing `a`. Draw the children first and the parent after, so the joins are hidden.

**Fruit.** Draw the stalk, the fruit, then the sepals on top where they meet. Add a second paint, `shade(colour, .3)`, as a small patch on the lit side, and a few thin lines or dots that follow the curve. Hanging fruit pulls its stalk down into a hook.

**Two colours on one part.** Draw the part in the main colour, then `s.paint` a second shape over some of it, on the same layer. Take the second shape's edge from the same outline points, so no sliver of the first colour shows. Add a few `s.line` strokes across where the colours meet.

**Flowers seen from the front.** Draw the back petals first, then the front ones, then the middle. Give each petal its own angle, length and wobble. Petals should overlap and meet at the centre with no gaps. Add 4 to 9 thin lines running out along each petal, and a second, darker or lighter paint near the base. The middle needs real parts: stamens as thin lines with a small `blob` or dots at the tip, and a pistil.

**Flowers seen from the side.** Most plants show several, and turning them different ways keeps the drawing alive. For bells and trumpets, draw the tube outline, then the inside of the mouth as a second, paler shape. Put green sepals where the flower joins its stalk.

To turn a front view toward one side, squash it: scale every point's y around the centre by .5 to .8, then rotate it.

**Flower heads made of many small flowers** (lavender, clover, elderflower, sunflower middles). Place them with a rule, then vary each one. For a round head, use the golden angle: flower `i` sits at angle `i * 2.4` and distance `R * Math.sqrt(i / n)`. Draw the ones at the back first. Past about 80 small parts, use `s.line` and `s.dots` and fewer `part` calls, to keep the file small.

**Thorns, hairs, seeds, tendrils.** These are often what makes the plant recognisable. Hairs are short lines, `w: .5` to `.8`. A tendril is one curling line through a spiral of points.

**Holes in leaves (monstera).** Draw the leaf, then each hole on the same layer: `s.paperFill(hole)` and `s.outline(hole, { w: 1.2 })`. The hole shows cream paper, so keep other parts from passing behind it. Slits work better as part of the leaf's own outline.

**Climbing and aerial roots.** Draw them before the stem, so it covers their flat ends. If the top of a stem shows, cover it with a young leaf or a bud.

**Leaves in three parts (strawberry, clover).** Start all three leaflets at the end of the same stalk, with `petiole: .08`, about 70 degrees apart. Draw a small `blob` over the point where they meet.

**Hairs.** Step along `stem.left` and `stem.right` and draw a short `s.line` outward every 8 to 12 units. `hairs` in `examples/poppy.mjs` does this.

**Ferns and grasses.** Build one frond from a curved stalk and many small leaflets that shrink toward the tip. Then draw several fronds at different lengths and angles.

## Colour

The paints in `C` are `sap`, `sapDeep`, `teal`, `tealDeep` and `olive` (greens), `rust`, `red`, `ochre`, `tan`, `indigo` and `ultra`. Any hex colour works. `mix(a, b, t)` blends two, `shade(colour, k)` darkens it (`k` below 0) or lightens it (above 0).

The manuscript's paints were earth and mineral colours, so keep them slightly dull: `#c2412d` and not `#ff0000`. Mix a little olive or ochre into greens. Use four to seven colours in total.

White or very pale flowers disappear on old paper. Give them a paper fill lighter than the page and a faint wash: `s.part(petal, '#e9e2cf', { paper: '#fbf6e8', paint: { wet: .1, streak: .3 } })`. A darker page also helps.

## Mistakes that keep coming up

- **A leaf floats beside the stem.** Its base was guessed. Take it from `along(stem.spine, t).p`.
- **Lines show through a part.** Two parts are on the same layer. Use `part`, or call `s.at(s.z + 1)` first.
- **Everything points up at the same angle.** Leaves lower down usually hang or lie flatter. Change the angle a little with height.
- **It looks like clip art.** The leaves are plain ovals with one line. Add the true edge, side veins and a bend.
- **It looks mirrored.** Move, resize and turn one side.
- **The flower is tiny.** Real proportions can make it hard to see. The manuscript exaggerates, so make the flower up to twice its true size.
- **Pen lines look too heavy or too thin.** 1.9 suits a sheet 1000 wide. Use 1.3 to 1.6 for small parts and .5 to .9 for veins and hairs.
- **The outline has a knot or a loop.** The points of the outline cross each other. Check their order. It also happens when smoothed points sit very close together, so use fewer points on small parts.
- **The command is slow.** There are too many parts. Join tiny ones into lines or dots.

## Writing on the page

```js
import { write, callout, fig } from 'voynich-plants';

write(s, 'The calyx is dried for a sour red drink.', 640, 160, 280, { size: 26 });
callout(s, [640, 300], [540, 360]);
fig(s, 1, 700, 900);
```

`write(s, text, x, y, width, { size })` writes in the same pen, wrapped to the width. `y` is the top of the first line, and each line takes `size * 1.32`. It returns `{ x, y, w, h, lines }`, so you can place the next note under it. `callout(s, from, to)` draws a thin curved line from a note to the part it names, with a dot at the end. Check that it doesn't cross another part. `fig(s, number, x, y)` writes a small red "fig. 1".

Leave room for the notes when you plan the sheet, and keep them short. Small studies beside the plant (a flower cut in half, a seed, a single leaf) suit this style well.

## On a website

```js
import { drawIn } from 'voynich-plants';
import hibiscus from './hibiscus.mjs';

const drawing = drawIn(document.querySelector('#plant'), hibiscus);
drawing.play(); // draw it again
```

`drawIn(element, plant, { time, scale })` draws the plant into the element, one line at a time. `time` is `{ ink: 3, paint: 2 }` in seconds.
