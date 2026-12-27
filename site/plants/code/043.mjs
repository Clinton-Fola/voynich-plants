// Broad bean (Vicia faba)
//   roots      strong tap root with side roots and small nodules
//   stem       stout, stiff, square, hollow, unbranched above; several can rise from the base
//   leaves     alternate, grey-green, 2-7 big smooth oval leaflets, no tendril: the stalk ends in a tiny bristle
//   stipules   small, toothed, with a dark spot
//   flower     short clusters of 1-6 in the leaf joints, white, purple-brown lines on the standard, a black spot on each wing
//   pods       thick, leathery, downy, pointing up and out; green, turning black-brown; big flat beans in a white woolly lining
//   recognise  the black-spotted flowers, square upright stem, fat upright pods
import { Sheet, C, tube, root, leaf, blob, spline, along, mix, shade } from 'voynich-plants';
const GREY = mix(C.teal, '#93a183', .42), GREY2 = mix(C.sap, '#8f9f86', .4), PALE = mix(C.sap, '#d5d5b6', .5), STEM = mix(C.sap, '#a08a5a', .28), POD = mix(C.sap, C.ochre, .12), OLD = '#4b3a2c', BEAN = '#b3ba6c', WHITE = '#fffaf0', BLACK = '#1f191c', VEIN = '#6d3f4a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const T = (p, a, k, f = 1) => (x, y) => [p[0] + (Math.cos(a) * x - Math.sin(a) * y * f) * k, p[1] + (Math.sin(a) * x + Math.cos(a) * y * f) * k];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 43, title: 'Broad bean' });
  const thin = (pts, w = .7, color) => s.line(spline(pts, false, 2), { w, noBreak: true, wob: .3, ...(color ? { color } : {}) });

  const leaflet = (p, a, L, color, wide = .23) => {
    const j = () => s.rand(-.018, .018), b = s.rand(-.09, .09), t = T(p, a, L), at = ([x, y]) => t(x, y + b * Math.sin(Math.PI * x));
    const U = [[.07, .02], [.16, wide * .55], [.36, wide * .95 + j()], [.6, wide + j()], [.82, wide * .74 + j()], [.94, wide * .36]], D = [[.95, -wide * .32], [.82, -wide * .72 + j()], [.6, -wide * .97 + j()], [.36, -wide * .9 + j()], [.16, -wide * .5], [.07, -.02]];
    s.part({ outline: spline([t(0, .016), ...U.map(at), at([.985, .03]), at([1.035, 0]), at([.985, -.03]), ...D.map(at), t(0, -.016)], true, 2), mid: spline([t(0, 0), at([.5, 0]), at([1, 0])], false, 2), angle: a }, color, { w: 1.6 });
    for (const [x, r] of [[.13, .5], [.24, .68], [.36, .76], [.48, .76], [.6, .66], [.72, .46]]) for (const m of [-1, 1]) thin([at([x + (m > 0 ? .02 : 0), 0]), at([x + .08, m * wide * r * .6]), at([x + .19, m * wide * r])], .7);
  };
  const leafOn = (p, a, L, up, n, color) => { // n leaflets, the last pair near the tip, then a bristle
    const st = tube([p, go(p, a, L * .5), go(go(p, a, L * .5), a - up * .18, L * .5)], 7.5, 3.5), e = st.spine.at(-1), ea = along(st.spine, .97).a;
    thin([e, go(e, ea, 12), go(e, ea + .3 * up, 22)], 1.3);
    const pairs = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) { const k = Math.floor(i / 2), m = i % 2 ? 1 : -1, q = along(st.spine, (pairs === 3 ? [.4, .7, .98] : pairs === 2 ? [.5, .97] : [.94])[k] - (m > 0 ? .05 : 0)); leaflet(go(q.p, q.a, 0), q.a + m * (.92 - k * .16) * s.rand(.92, 1.08), L * (.6 - k * .02) * s.rand(.93, 1.06), i % 3 === 1 ? mix(color, PALE, .32) : color); }
    s.part(st, STEM, { w: 1.4 });
  };
  const calyx = (p, a, k, col = GREY2) => { const t = T(p, a, k); s.part(spline([t(-3, -5), t(8, -11), t(26, -12), t(36, -16), t(32, -6), t(42, -3), t(33, 3), t(43, 8), t(28, 10), t(8, 9), t(-3, 5)], true, 1.2), col, { w: 1.2, paint: { inset: .4, wander: 1, angle: a } }); };
  const flower = (p, a, k, f) => { // long, side on; the standard folds back at the tip
    const t = T(p, a, k, f), o = { paper: '#fffaf0', w: 1.5, rib: false, paint: { wet: .06, streak: .2 } };
    s.part(spline([t(24, 8), t(52, 18), t(84, 22), t(96, 12), t(92, 2), t(60, 0)], true, 1.6), WHITE, o); // keel and far wing
    s.part(spline([t(20, 2), t(44, -4), t(74, -10), t(98, -8), t(108, 4), t(100, 17), t(76, 16), t(46, 11)], true, 1.8), WHITE, o); // wing
    s.at(s.z + 1); s.paint(spline([t(62, -4), t(80, -6), t(95, -2), t(98, 7), t(86, 12), t(68, 8)], true, 1.5), BLACK, { wet: .7, inset: 0, wander: 1.2, dry: .3, angle: a }); s.paint(spline([t(64, -3), t(80, -5), t(94, -1), t(96, 7), t(86, 11), t(69, 7)], true, 1.5), BLACK, { inset: 0, wander: 1, dry: .3, angle: a });
    s.part(spline([t(16, -6), t(30, -15), t(58, -25), t(80, -42), t(98, -64), t(116, -62), t(122, -44), t(112, -24), t(92, -12), t(62, -5), t(34, 3), t(18, 4)], true, 2), WHITE, o);
    for (const [x, y, m, n] of [[100, -56, 70, -26], [110, -50, 76, -22], [113, -40, 80, -18], [108, -28, 80, -13], [90, -48, 64, -26]]) thin([t(36, -6), t(m, n), t(x, y)], .8, VEIN);
    calyx(t(0, 0), a, k);
  };
  const cluster = (p, side, n, k, tilt = 0) => { // a short stalk with flowers all turned outward
    const st = tube([p, go(p, UP + side * .5, 24 * k), go(p, UP + side * .55, 58 * k)], 6, 4), A = [-.95, -.35, .28, .8];
    const base = (i) => along(st.spine, .98 - i * .22).p;
    s.part(st, STEM, { w: 1.3 });
    for (let i = 0; i < n; i++) { const a = A[i] + tilt + s.rand(-.06, .06); flower(base(i), side > 0 ? a : Math.PI - a, k * (.98 - i * .02), side); }
  };
  const pod = (p, a, L, f, { col = POD, open = false, wide = 1 } = {}) => {
    const t0 = T(p, a, L, f), t = (x, y) => t0(x, y * wide + .06 * Math.sin(Math.PI * x));
    s.part({ outline: spline([t(.02, .02), t(.1, .075), t(.24, .108), t(.37, .098), t(.5, .115), t(.63, .1), t(.76, .108), t(.88, .07), t(.96, .025), t(1.05, .01), t(.96, -.02), t(.88, -.06), t(.7, -.085), t(.4, -.09), t(.2, -.08), t(.08, -.05), t(.02, -.02)], true, 2), mid: [t(0, 0), t(1, 0)], angle: a }, col, { w: 1.8, rib: false });
    const ink = col === OLD ? '#1d1512' : undefined;
    if (!open) {
      thin([t(.06, .03), t(.2, .073), t(.5, .078), t(.8, .064), t(.95, .01)], .8, ink);
      for (const x of [.24, .5, .75]) { thin([t(x - .08, .05), t(x - .03, .062), t(x + .05, .05), t(x + .08, .01), t(x + .05, -.03)], .8, ink); s.paint(blob(t(x, .012), L * .06, L * .035 * wide, { rotA: a, seed: 4 }), shade(col, .28), { angle: a, inset: 0, streak: .5 }); }
      for (let i = 0; i < 46; i++) { const q = t(s.rand(.1, .9), s.rand(-.06, .06)); s.line([q, go(q, a + .4, 5)], { w: .5, noBreak: true, ...(ink ? { color: ink } : {}) }); }
    } else {
      s.part(spline([t(.08, .01), t(.2, .072), t(.5, .083), t(.78, .076), t(.92, .02), t(.86, -.045), t(.6, -.062), t(.3, -.062), t(.12, -.035)], true, 2), WHITE, { w: 1.2, paint: { wet: .1, streak: .3 } });
      for (let i = 0; i < 60; i++) { const q = t(s.rand(.13, .88), (i % 2 ? 1 : -1) * s.rand(.045, .062)); s.line([q, go(q, a + s.rand(-.5, .5), 6)], { w: .5, noBreak: true, color: '#9a926f' }); }
      for (const [i, x] of [.225, .39, .555, .72, .85].entries()) { const r = L * (i === 4 ? .042 : .068), q = t(x, .008), sh = []; for (let u = 0; u < 12; u++) { const h = u / 12 * 6.283; sh.push(go(q, a + h, r * (1 - .1 * Math.cos(h) + s.rand(-.02, .02)) * (Math.abs(Math.sin(h)) > .8 ? .82 : 1))); } s.part(spline(sh, true, 2), BEAN, { w: 1.5, paint: { inset: .5, angle: a + 1 } }); s.paint(blob(go(q, a + 2.6, r * .35), r * .35, r * .24, { seed: 2 }), shade(BEAN, .45), { inset: 0 }); s.line(spline([go(q, a - 1.1, r * .72), go(q, a - 1.57, r * .66), go(q, a - 2.05, r * .72)], false, 1), { w: 3, noBreak: true, color: BLACK }); }
    }
    calyx(go(p, a, -4), a, L / 260, col === OLD ? mix(OLD, C.ochre, .35) : GREY2);
  };
  const stipule = (p, side) => { const t = T(p, UP + side * .5, 1, side); s.part(spline([t(-4, -4), t(12, -10), t(36, -6), t(24, 3), t(27, 11), t(14, 9), t(12, 18), t(1, 12), t(-9, 14), t(-8, 4)], true, 1.2), GREY2, { w: 1.2, paint: { inset: .4, wander: .8 } }); s.dots([t(10, 1)], { r: 3.4, color: BLACK, op: .9 }); };
  // a square stem: one lit face, one shaded, a hard line between
  const square = (pts, w0, w1) => {
    const m = tube(pts, w0, w1); s.part(m, STEM, { w: 1.9 });
    const n = m.spine.length, off = (u) => m.spine.filter((_, i) => i % 14 === 0 || i === n - 1).map((q, i, arr) => { const t = i / (arr.length - 1), at = along(m.spine, Math.min(.995, Math.max(.005, t))); return go(at.p, at.a + Math.PI / 2, (w0 + (w1 - w0) * t) * u); });
    const e = off(.14), r = off(.46); s.paint([...spline(e, false, 3), ...spline(r, false, 3).reverse()], shade(mix(STEM, C.rust, .35), -.1), { angle: UP, inset: .2, wander: 1, streak: 1.4 });
    s.line(spline(e, false, 3), { w: 1.2 }); s.line(spline(off(-.3), false, 3), { w: .5 }); return m;
  };

  // ---- roots
  s.reseed(2);
  const rt = root([[490, 1176], [496, 1240], [484, 1310], [496, 1376]], 34, 2);
  for (const [t, d, l] of [[.06, -1, 210], [.1, 1, 220], [.2, -1, 180], [.26, 1, 190], [.38, -1, 140], [.46, 1, 140], [.6, -1, 90], [.68, 1, 84]]) {
    const at = along(rt.spine, t), a = Math.PI / 2 - d * 1.1, m = go(at.p, a - d * .12, l * .5), e = go(m, a + d * s.rand(.2, .55), l * .5), r = s.part(root([at.p, m, e], 10, 1.2), C.tan, { w: 1.1 });
    for (const u of [.4, .62, .82]) { const q = along(r.spine, u), z = u === .62 ? 1 : -1; if (s.rand(0, 1) > .3) s.part(blob(go(q.p, q.a + z * 1.4, 7), 7, 5.5, { seed: s.sd() }), '#bf7f6d', { w: 1 }); thin([q.p, go(q.p, q.a - z * .9, 18), go(q.p, q.a - z * .6, 38)], .9); }
  }
  s.part(rt, C.tan, { w: 1.6 }); s.hatch(rt.spine.slice(0, -25), 9, { w: .7, gap: 5 });

  // ---- the shorter stem behind
  s.reseed(3);
  const P2 = [[505, 1176], [596, 1068], [690, 975], [756, 860]], back = tube(P2, 19, 11);
  const bn = [.42, .64, .84].map((t, i) => ({ p: along(back.spine, t).p, side: i % 2 ? -1 : 1 }));
  { const e = back.spine.at(-1); leaflet(e, UP - .5, 95, GREY2); leaflet(e, UP + .75, 105, GREY); leaflet(e, UP + .1, 112, mix(GREY, PALE, .35)); }
  leafOn(bn[0].p, .12, 190, 1, 4, GREY); leafOn(bn[1].p, -2.5, 95, -1, 2, GREY2); leafOn(bn[2].p, -.12, 125, 1, 2, GREY2);
  square(P2, 19, 11); { const e = back.spine.at(-1); leaflet(go(e, UP, -9), UP - .25, 62, PALE); leaflet(go(e, UP, -9), UP + .5, 56, GREY2); }

  // ---- the main stem and what grows from each joint
  const P = [[486, 1180], [478, 960], [490, 740], [478, 520], [488, 330], [482, 200]];
  const main = tube(P, 34, 15), J = (t) => along(main.spine, t).p;
  // the leafy tip, unfolding
  s.reseed(4);
  { const e = main.spine.at(-1); for (const [a, L, c] of [[-1.15, 150, GREY], [1.2, 146, GREY2], [-.62, 158, GREY2], [.68, 160, GREY], [.02, 150, mix(GREY, PALE, .3)], [-.32, 104, PALE], [.36, 100, PALE]]) leaflet(e, UP + a, L, c, .24); }
  const joints = [ // t up the stem, side, leaf angle from level, length, leaflets
    [.16, -1, -.12, 250, 4, 0], [.27, 1, .1, 200, 2, 0], [.38, -1, .16, 240, 5, 0], [.49, 1, .3, 235, 5, 0], [.6, -1, .34, 225, 4, 0], [.705, 1, .42, 215, 4, 0], [.805, -1, .5, 200, 4, 0], [.89, 1, .55, 175, 4, 0],
  ];
  s.reseed(5);
  joints.forEach(([t, side, a, L, n], i) => leafOn(J(t), side > 0 ? -a : Math.PI + a, L, side, n, i % 2 ? GREY : GREY2));
  square(P, 34, 15);
  { const e = go(main.spine.at(-1), UP, -14); leaflet(e, UP - .42, 92, PALE, .24); leaflet(e, UP + .38, 86, GREY2, .24); }
  for (const [t, side] of joints) stipule(go(J(t), side > 0 ? 0 : Math.PI, 6), side);
  s.part(blob([492, 1180], 30, 14, { seed: 7 }), mix(C.tan, STEM, .3), { w: 1.5 }); s.hatch([[470, 1180], [514, 1180]], 7, { w: .7, gap: 6 });
  s.reseed(6);
  const S = (t, side) => go(J(t), side > 0 ? 0 : Math.PI, 12);
  pod(S(.17, -1), UP - .5, 250, -1, { col: OLD, wide: .95 });
  pod(S(.275, 1), UP + .62, 270, 1, { open: true, wide: 1.15 });
  pod(S(.39, -1), UP - .42, 215, -1);
  s.reseed(7);
  cluster(S(.5, 1), 1, 3, 1.1, -.1); cluster(S(.61, -1), -1, 4, 1.08); cluster(S(.715, 1), 1, 3, 1.04); cluster(S(.815, -1), -1, 3, .92, -.1);
  return s;
};
