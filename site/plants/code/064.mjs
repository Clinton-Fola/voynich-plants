// Millwort (invented)
//   roots      a pair of millstones, grooved like the real thing, with the stem through the eye and a fringe of fine roots under them
//   stem       woody, brown, squarish, running up behind the leaves
//   leaves     round, held from behind at the middle like a nasturtium's, with blunt teeth that mesh with the next leaf's teeth
//   flower     four lattice sails set crosswise like a windmill, checked red and cream, round a blue boss
//   buds       a smaller mill with its sails still furled
//   strange    turn one leaf and the whole plant would go round
import { Sheet, C, tube, root, blob, spline, along, offset, lerp, mix, shade } from 'voynich-plants';

const TAU = Math.PI * 2, Q = Math.PI / 2, UP = -Q, M = 19;
const GREEN = mix(C.sap, C.olive, .15), TEAL = mix(C.teal, C.tealDeep, .5), DEEP = mix(C.sapDeep, C.tealDeep, .25), GOLD = '#b9a04a', WOOD = '#8f6038', STONE = '#d6ccb2', RED = '#b3412e', CREAM = '#e9dfc2', BLUE = C.ultra;
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 64, title: 'Millwort' });

  // ---- the train of leaves: each one placed so its teeth fall in the gaps of the one it touches
  const train = [{ c: [292, 958], n: 18, ph: .1, color: DEEP }];
  const mesh = (i, th, n, color) => { const g = train[i], r = g.n * M / 2, R = n * M / 2, pitch = TAU / g.n; let d = (g.ph - th) % pitch; if (d < 0) d += pitch; train.push({ c: go(g.c, th, r + R + 2), n, ph: th + Math.PI - d * r / R + Math.PI / n, color }); };
  mesh(0, -.27, 14, GOLD); mesh(1, .14, 10, TEAL); mesh(1, -2.04, 16, TEAL); mesh(3, -.13, 13, GREEN); mesh(3, 3.0, 9, GOLD);

  // ---- fine roots under the stones
  s.reseed(3);
  for (let i = 0; i < 15; i++) { const x = 330 + i * 24.5, k = (i - 7) / 7, l = s.rand(84, 122) * (1 - .22 * k * k), y = 1262 - 26 * k * k; s.part(root([[x, y - 14], [x + k * 14 + s.rand(-9, 9), y + l * .4], [x + k * 46 + s.rand(-14, 14), y + l * .75], [x + k * 84, y + l]], 10, 1), i % 3 ? C.tan : WOOD, { w: 1.1 }); }

  // ---- the stones
  const stone = (cx, cy, rx, ry, h, color) => {
    const arc = (a0, a1, y, k = 1) => Array.from({ length: 25 }, (_, i) => { const a = lerp(a0, a1, i / 24); return [cx + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
    s.part(spline([...arc(Math.PI, 0, cy + h), ...arc(0, -Math.PI, cy)].map(([x, y]) => [x + s.rand(-1.5, 1.5), y + s.rand(-1.5, 1.5)]), true, 3), shade(color, -.1), { w: 2, paint: { angle: 0, wet: .6 } });
    for (let i = 1; i < 22; i++) { const a = Math.PI * i / 22, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; s.line([[x, y + 8], [x + s.rand(-2, 2), y + h * s.rand(.45, .85)]], { w: .8, noBreak: true }); }
    s.part(arc(0, TAU * .999, cy), color, { w: 1.9, rib: false, paint: { angle: 0 } });
    s.line(arc(0, TAU, cy, .93), { w: .8 });
    for (let k = 0; k < 10; k++) { // the dressing: ten harps of slanting furrows
      const a = k / 10 * TAU + .1, P = (t, r) => [cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r];
      s.line([P(a, .2), P(a + .1, .92)], { w: 1.4, noBreak: true });
      for (const [q, r] of [[.16, .45], [.32, .66]]) s.line([P(a + q * .9, r), P(a + q + .1, .92)], { w: .9, noBreak: true });
    }
  };
  s.reseed(6); stone(500, 1206, 226, 50, 44, STONE); stone(504, 1138, 168, 37, 42, mix(STONE, C.ochre, .25));
  s.part(blob([504, 1136], 40, 11, { seed: 9 }), '#4a3527', { w: 1.6 });

  // ---- stem and the stalks that hold the leaves from behind
  s.reseed(8);
  const F = [492, 236], stem = tube([[504, 1140], [516, 1010], [488, 840], [508, 640], [482, 480], [492, 350], F], 34, 15);
  const at = (t) => along(stem.spine, t).p, stalk = (t, k, bow) => { const a = at(t), b = train[k].c, m = [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5) + bow]; s.part(tube([a, m, b], 15, 10), WOOD, { w: 1.5 }); };
  stalk(.07, 0, 26); stalk(.12, 2, 30); stalk(.52, 4, 24); stalk(.6, 5, -10);
  // bud stalk
  const B = [806, 372]; s.part(tube([at(.72), [590, 462], [700, 470], [776, 436], B], 13, 8), WOOD, { w: 1.5 });
  s.part({ outline: stem.poly, mid: stem.spine, angle: UP }, WOOD, { w: 2, rib: false, paint: { angle: UP, streak: 1.4 } });
  for (const k of [-.45, .05, .5]) s.line(offset(stem.spine, (t) => k * lerp(17, 8, t)), { w: .8 });
  for (const t of [.03, .1, .8, .87]) { const p = along(stem.spine, t); s.line(spline([go(p.p, p.a + Q, t < .5 ? 10 : 6), go(p.p, p.a, 9), go(p.p, p.a - Q, t < .5 ? 10 : 6), go(p.p, p.a, -8)], true, 1), { w: .9, noBreak: true }); }

  // ---- the leaves
  const cog = ({ c, n, ph, color }, idx) => {
    s.reseed(100 + idx * 7);
    const r = n * M / 2, pitch = TAU / n, hub = go(c, .8 + idx, r * .05), ang = .5 + idx, pts = [];
    for (let i = 0; i < n; i++) { const a = ph + i * pitch, j = () => s.rand(-.018, .018) * pitch, out = r + M * .82 + s.rand(-2, 1.5), inn = r - M * .92 + s.rand(-1.5, 1.5);
      for (const [f, q] of [[-.36, inn + 1], [-.27, r - 7], [-.19, r + 6], [-.09, out - 1], [.03, out + 5], [.13, out - 3], [.2, r + 5], [.27, r - 7], [.36, inn + 1]]) pts.push(go(c, a + f * pitch + j(), q)); }
    const o = spline(pts, true, 1.5);
    s.part({ outline: o, mid: [c, go(c, 0, 1)], angle: ang }, color, { w: 1.8, rib: false, paint: { wet: .6, streak: 1.3, wander: 2 } });
    // a darker band, and a pale star round the middle
    const ring = (k, wob = 0) => spline(Array.from({ length: n * 2 }, (_, i) => go(c, ph + i * pitch / 2, r * k * (1 + (i % 2 ? -wob : wob)))), true, 2);
    s.paint(ring(.4, .24), shade(color, .5), { angle: ang, wet: .2, wander: 1.4 });
    s.at(s.z + 1);
    s.line(ring(.76, .012), { w: .8 });
    for (let i = 0; i < n; i++) {
      const a = ph + i * pitch, bend = s.rand(-.05, .05), tip = go(c, a, r + M * .45);
      s.line(spline([hub, go(c, a + bend, r * .45), tip], false, 3), { w: 1.2, noBreak: true });
      for (const d of [-1, 1]) { s.line(spline([go(c, a + bend * .8, r * .52), go(c, a + d * pitch * .2, r * .66), go(c, a + d * pitch * .37, r * .82)], false, 3), { w: .65, noBreak: true }); s.line([go(c, a, r * .84), go(c, a + d * pitch * .16, r + M * .35)], { w: .6, noBreak: true }); }
    }
    const h = Math.max(13, r * .13);
    s.part(blob(hub, h, h * .94, { seed: idx + 3 }), WOOD, { w: 1.6 }); s.line(blob(hub, h * .5, h * .46, { seed: idx + 5 }), { w: 1 }); s.dots([hub], { r: 2.6, op: 1 });
  };
  for (const i of [5, 2, 0, 4, 3, 1]) cog(train[i], i);

  // ---- sails
  const sail = (c, a, L, w, side, k = 1) => { // a stock with a lattice hung on one side of it; checks painted cell by cell
    const f = (x, y) => go(go(c, a, x), a + Q * side, y), r0 = L * .26, cols = 5, rows = 3, W = (t) => w * (.5 + .72 * Math.pow(t, .8));
    const X = (t) => lerp(r0, L * .97, t), edge = []; for (let i = 0; i <= cols * 2; i++) { const t = i / (cols * 2); edge.push(f(X(t), W(t) + (i % 2 ? 6 : -1) * k)); }
    s.part(spline([f(X(0), -7 * k), f(X(.5), -11 * k), f(X(1), -8 * k), f(X(1.07), W(1) * .45), ...edge.reverse()], true, 1.5), CREAM, { w: 1.9, paper: '#fbf6e8', paint: { angle: a, wet: .2, streak: .4 } });
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if ((i + j) % 2 === 0) { const t0 = i / cols, t1 = (i + 1) / cols, y0 = j / rows, y1 = (j + 1) / rows; s.paint([f(X(t0), W(t0) * y0), f(X((t0 + t1) / 2), W((t0 + t1) / 2) * y0), f(X(t1), W(t1) * y0), f(X(t1), W(t1) * (y0 + y1) / 2), f(X(t1), W(t1) * y1), f(X((t0 + t1) / 2), W((t0 + t1) / 2) * y1), f(X(t0), W(t0) * y1), f(X(t0), W(t0) * (y0 + y1) / 2)], RED, { angle: a, wander: 1, inset: 1.2 }); }
    s.at(s.z + 1);
    for (let i = 0; i <= cols; i++) { const t = i / cols; s.line([f(X(t), -5 * k), f(X(t) + 2, W(t) * .5), f(X(t), W(t) - 2)], { w: 1.1, noBreak: true }); }
    for (let j = 1; j < rows; j++) s.line(spline([0, .33, .66, 1].map((t) => f(X(t), W(t) * j / rows)), false, 3), { w: 1.1, noBreak: true });
    s.part(tube([c, f(L * .5, 1), f(L * 1.04, 0)], 13 * k, 8 * k), WOOD, { w: 1.5 });
  };
  s.reseed(41);
  for (let i = 0; i < 4; i++) { const a = .3 + i * Q + .62, t = go(F, a, 112), n = (x, y) => go(go(F, a, x), a + Q, y); s.part(spline([n(10, -12), n(52, -26), n(86, -15), t, n(84, 16), n(50, 25), n(10, 12)], true, 1.5), GREEN, { w: 1.6, paint: { angle: a } }); s.line([n(20, 0), n(98, 0)], { w: 1, noBreak: true }); for (const d of [-1, 1]) for (const x of [36, 54, 72]) s.line([n(x, 0), n(x + 12, d * 13)], { w: .7, noBreak: true }); }
  [[0, 196, 66], [1, 188, 70], [2, 200, 64], [3, 192, 68]].forEach(([i, L, w]) => sail(F, .3 + i * Q, L, w, 1));
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + s.rand(-.05, .05), e = go(F, a, s.rand(40, 49)); s.line([go(F, a, 20), e], { w: 1.1, noBreak: true }); s.dots([e], { r: 4, color: '#d2a23c', op: 1 }); }
  s.part(blob(F, 31, 30, { seed: 12 }), BLUE, { w: 1.8 }); s.line(blob(F, 18, 17, { seed: 14 }), { w: 1 }); for (let i = 0; i < 8; i++) s.line([go(F, i * TAU / 8, 19), go(F, i * TAU / 8 + .1, 28)], { w: .9, noBreak: true });
  s.part(blob(F, 9, 9, { seed: 15 }), '#d2a23c', { w: 1.3 });

  // ---- the furled bud
  s.reseed(52);
  for (const [a, L] of [[-2.35, 82], [-.75, 86], [-1.9, 104], [-1.2, 108], [-1.56, 116]]) { const f = (x, y) => go(go(B, a, x), a + Q, y);
    s.part(spline([f(0, -7), f(L * .35, -14), f(L * .8, -11), f(L, 0), f(L * .8, 11), f(L * .35, 14), f(0, 7)], true, 1.5), CREAM, { w: 1.5, paper: '#fbf6e8', paint: { angle: a, wet: .2, streak: .4 } });
    for (let i = 0; i < 4; i++) { const x = L * (.3 + i * .16); s.paint([f(x, -12), f(x + L * .08, -12), f(x + L * .13, 12), f(x + L * .05, 12)], RED, { angle: a, wander: .8, inset: 0 }); } }
  { const b = (x, y) => [B[0] + x, B[1] + y]; s.part(spline([b(-7, 22), b(-27, 6), b(-40, -24), b(-20, -16), b(-12, -40), b(0, -17), b(14, -41), b(21, -16), b(42, -22), b(28, 6), b(8, 22)], true, 1.5), GREEN, { w: 1.6 }); for (const x of [-20, -7, 7, 20]) s.line([b(x * .4, 16), b(x, -14)], { w: .7, noBreak: true }); }
  return s;
};
