// One leaf. The smallest useful drawing: paper, paint, pen.
import { Sheet } from '../src/brush.mjs';
import { leaf } from '../src/shapes.mjs';
import { C } from '../src/palette.mjs';

export function drawLeaf(Pen = Sheet, seed = 4) {
  const s = new Pen({ w: 320, h: 320, seed, title: 'Leaf' });
  const l = leaf([60, 270], [260, 50], { width: 52, bend: .08, teeth: 9, petiole: .12 });
  s.paperFill(l.outline);
  s.paint(l.outline, C.sap, { angle: l.angle });
  s.outline(l.outline);
  s.line(l.mid);
  return s.svg();
}
