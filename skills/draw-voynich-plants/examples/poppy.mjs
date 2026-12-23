// Common poppy (Papaver rhoeas). A worked example: read it for how a plant file is built, then draw your own plant's
// own shapes. Don't reuse these petals and leaves for another species.
//
// What makes it a poppy, written down before drawing:
//   roots      one thin tap root with a few side roots
//   stem       wiry, one flower each, covered in stiff hairs that stand straight out
//   leaves     cut almost to the midrib into toothed, pointed lobes; most of them low on the plant
//   buds       hang upside down on a hooked stalk, hairy, green
//   flower     four crumpled petals, two wide ones in front of two behind, a dark blotch at each base
//   middle     a pale green capsule with a flat ridged cap, inside a ring of near-black stamens
//   seed head  the same capsule, bare and upright, with a scalloped lid
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const RED = '#c2412d', DARK = '#2a1b22', GREEN = mix(C.sap, C.olive, .18), PALE = mix(C.sap, '#d9d3b9', .45), STEM = mix(C.sap, C.olive, .35);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]; // from p, l units in direction a
const UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 12, title: 'Poppy' });

  // stiff hairs standing out on both sides of a stalk
  const hairs = (spine, half, gap, len) => {
    for (let d = gap; d < 1; d += gap) for (const side of [-1, 1]) {
      const at = along(spine, d + s.rand(-.3, .3) * gap), a = at.a + side * (Math.PI / 2 + s.rand(-.25, .25)), b = go(at.p, a, half);
      s.line([b, go(b, a, len * .5), go(b, a + .1 * side, len * s.rand(.8, 1.1))], { w: .7, noBreak: true, wob: .2 });
    }
  };
  const stalk = (pts, w0, w1) => { const t = s.part(tube(pts, w0, w1), STEM, { w: 1.5, paint: { dry: 2 } }); hairs(t.spine, w0 / 2, 14 / (t.spine.length * 2), 10); return t; };

  // a leaf cut into toothed lobes. The outline runs up one side and back down the other
  const cutLeaf = (base, tip, { lobes = 6, wide = .34, sag = .1, color = GREEN } = {}) => {
    const mid = spline([base, [lerp(base[0], tip[0], .5), lerp(base[1], tip[1], .5) + Math.abs(tip[0] - base[0]) * -sag], tip], false, 2), L = Math.hypot(tip[0] - base[0], tip[1] - base[1]), ribs = [];
    const edge = (side) => {
      const pts = [];
      for (let i = 0; i < lobes; i++) {
        const t = .16 + i * (.72 / lobes), at = along(mid, t), len = L * wide * Math.sin(Math.PI * (.2 + .68 * t)) * s.rand(.85, 1.1), a = at.a + side * (.85 - t * .3), end = go(at.p, a, len);
        const near = go(along(mid, t - .025).p, at.a + side * Math.PI / 2, L * .02), far = go(along(mid, t + .06).p, at.a + side * Math.PI / 2, L * .022);
        const back = [lerp(near[0], end[0], .5), lerp(near[1], end[1], .5)], front = [lerp(far[0], end[0], .55), lerp(far[1], end[1], .55)];
        pts.push(near, go(back, a + side * 1.3, len * .1), go(back, a + side * .7, len * .24), go(back, a + side * .3, len * .17), end, go(front, a - side * .5, len * .2), go(front, a - side * 1.2, len * .04), far);
        ribs.push([at.p, go(at.p, a, len * .8)]);
      }
      return pts;
    };
    const outline = spline([base, ...edge(1), tip, ...edge(-1).reverse()], true, 1.5);
    s.part({ outline, mid, angle: along(mid, .5).a }, color, { w: 1.3, paint: { inset: .8, wander: 1.6 } });
    for (const r of ribs) s.line(r, { w: .7, noBreak: true });
  };

  // a petal: narrow at the claw, wide and crumpled at the rim, darker toward the middle
  const petal = (c, a, R, wide, blotch = true) => {
    const rim = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1; rim.push(go(c, a + u * wide, R * (1 - .2 * u * u) * (1 + .035 * Math.sin(i * 2.4 + a * 3) + s.rand(-.015, .015)))); }
    const claw = go(c, a, R * .04), outline = spline([claw, go(c, a - wide * .8, R * .42), ...rim, go(c, a + wide * .8, R * .42)], true, 2);
    s.part(outline, RED, { w: 1.6, paint: { angle: a, streak: 1.2, wet: .5, wander: 2.4 } });
    for (let i = 0; i < 9; i++) { const u = (i / 8 * 2 - 1) * .82, l = s.rand(.7, .9); s.line(spline([go(c, a + u * wide * .7, R * .3), go(c, a + u * wide * .88 + s.rand(-.03, .03), R * .55), go(c, a + u * wide, R * l)], false, 2), { w: .6, noBreak: true, color: shade(RED, -.45) }); }
    if (blotch) s.paint(spline([go(c, a - wide * .5, R * .1), go(c, a - wide * .45, R * .27), go(c, a, R * .34), go(c, a + wide * .45, R * .27), go(c, a + wide * .5, R * .1)], true, 2), DARK, { angle: a, wet: .6, wander: 2 });
  };

  // the capsule, seen from the side: a rounded cup with a flat, ridged lid
  const capsule = (p, a, k, color) => {
    const at = (x, y) => { const q = go(p, a, y * k); return go(q, a + Math.PI / 2, x * k); };
    s.part(spline([at(-5, 0), at(-17, 16), at(-20, 34), at(-15, 50), at(15, 50), at(20, 34), at(17, 16), at(5, 0)], true, 1.5), color, { w: 1.4, paint: { angle: a, wander: 1.4 } });
    for (const x of [-9, 0, 9]) s.line(spline([at(x * .4, 5), at(x * 1.25, 26), at(x, 47)], false, 1), { w: .6, noBreak: true });
    const lid = []; for (let i = 0; i <= 8; i++) lid.push(at(-23 + i * 5.75, i % 2 ? 50 : 54)); for (let i = 0; i <= 6; i++) { const t = i / 6; lid.push(at(23 - 46 * t, 55 + 9 * Math.sin(Math.PI * t))); }
    s.part(spline(lid, true, 1), mix(color, C.olive, .4), { w: 1.3, paint: { angle: a + Math.PI / 2, wander: .8 } });
    for (let i = -3; i <= 3; i++) s.line([at(0, 63), at(i * 6, 54)], { w: .6, noBreak: true });
  };

  // ---- the root, then the stalks from back to front
  for (const pts of [[[500, 1200], [470, 1232], [420, 1250], [392, 1286]], [[502, 1215], [540, 1240], [590, 1252], [616, 1280]], [[500, 1240], [478, 1276], [460, 1318]]]) s.part(root(pts, 9, 1), C.tan, { w: 1.1 });
  const tap = s.part(root([[500, 1180], [503, 1240], [494, 1300], [504, 1362]], 26, 1.5), C.tan, { w: 1.5 }); s.hatch(tap.spine.slice(0, -30), 7, { w: .7, gap: 6 });

  const main = stalk([[500, 1190], [492, 1000], [512, 780], [496, 560], [505, 400]], 13, 9);
  const left = stalk([[494, 1150], [430, 1010], [350, 860], [318, 700], [306, 610]], 10, 6);
  const right = stalk([[504, 1130], [590, 980], [672, 800], [704, 640], [690, 560], [650, 536], [622, 566]], 10, 5);

  // ---- leaves: big and low, then smaller up the stalks
  cutLeaf([492, 1185], [150, 1150], { lobes: 7, wide: .3 }); cutLeaf([508, 1185], [856, 1165], { lobes: 7, wide: .3, color: PALE });
  cutLeaf([496, 1165], [222, 984], { lobes: 6, color: PALE }); cutLeaf([506, 1160], [800, 1010], { lobes: 6 });
  for (const [t, dx, dy] of [[.42, -170, -110], [.56, 150, -120]]) { const p = along(main.spine, t).p; cutLeaf(p, [p[0] + dx, p[1] + dy], { lobes: 5 }); }
  { const p = along(right.spine, .4).p; cutLeaf(p, [p[0] + 150, p[1] - 60], { lobes: 4, color: PALE }); }

  // ---- the seed head and the hanging bud
  capsule(left.spine.at(-1), UP - .08, 1.25, mix(PALE, C.ochre, .35));
  { const p = right.spine.at(-1), a = Math.PI / 2 + .25, c = go(p, a, 44), b = blob(c, 46, 27, { seed: 5, rotA: a, squash: .08 });
    s.part(b, GREEN, { w: 1.5, paint: { angle: a } }); s.line(spline([go(p, a, 3), go(c, a - Math.PI / 2, 8), go(p, a, 86)], false, 2), { w: 1, noBreak: true });
    for (let i = 0; i < 26; i++) { const u = i / 26 * Math.PI * 2, e = [c[0] + Math.cos(u) * 46, c[1] + Math.sin(u) * 27], q = go(c, Math.atan2(e[1] - c[1], e[0] - c[0]) + a, Math.hypot(e[0] - c[0], e[1] - c[1])), h = u + a; s.line([q, go(q, h, 6), go(q, h + .1, 12)], { w: .7, noBreak: true }); } }

  // ---- the flower, tipped slightly toward us: a petal above and one below, then two in front, then the middle
  const F = [505, 300];
  petal(F, UP + .03, 205, .98); petal(F, -UP - .04, 178, 1.02);
  petal(F, Math.PI - .05, 214, .92); petal(F, .06, 210, .9);
  s.at(s.z + 1);
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + s.rand(-.06, .06), l = s.rand(56, 100), e = go(F, a, l); s.line([go(F, a, 18), go(F, a + .06, l * .6), e], { w: .8, noBreak: true, color: DARK }); s.dots([e, go(e, a, .5), go(e, a, 1), go(e, a, 1.5)], { r: 3.6, gap: .7, color: DARK, op: 1 }); }
  const cap = blob(F, 27, 24, { seed: 8 }); s.part(cap, PALE, { w: 1.4 });
  for (let i = 0; i < 10; i++) s.line([go(F, i * .628, 3), go(F, i * .628, 21)], { w: 1.1, noBreak: true, color: DARK });
  return s;
};
