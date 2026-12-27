// Twicecurl (invented). A plant that curls at both ends.
//   roots    one great root coiled like a sea shell, in ochre and red-brown bands, with thin hairs along its underside
//   stem     comes out of the mouth of the coil, sways once, and rolls itself up again at the top
//   leaves   few and large, broad with a drawn-out tip, banded dark and pale like a feather
//   flower   plum bells with gold throats, all along the outside of the upper coil, opening from the outside in
//   buds     shrink to beads toward the middle of the coil
//   strange  the root and the flower stalk are the same curl, one heavy and one light
import { Sheet, C, tube, root, blob, leaf, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const PLUM = '#8d3458', GOLD = '#d3a03a', RUST = '#a34a2c', OCHRE = '#cf9d4c', DARK = mix(C.tealDeep, C.sap, .3), LIGHT = '#a9bd8c', STEM = mix(C.sap, C.olive, .4);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 40, title: 'Twicecurl' });

  // ---- the coiled root. u is how far in from the mouth, in radians
  const O = [430, 1140], R = 205, A0 = -.52, k = .6 / (Math.PI * 2), r = (u) => R * Math.exp(-k * u), P = (u, f) => go(O, A0 + u, r(u) + (r(u + Math.PI * 2) - r(u)) * f); // f 0 outside, 1 inside
  for (let i = 0; i < 15; i++) { const u = 1.0 + i * .125, b = P(u, .1), a = A0 + u + s.rand(-.15, .15), l = s.rand(40, 88); s.part(root([b, go(go(b, a, l * .55), a + 1.57, s.rand(-9, 9)), go(b, a + s.rand(-.2, .2), l + 12)], 6, 1), C.tan, { w: 1 }); }
  const cuts = [0]; while (cuts.at(-1) < 17.5) cuts.push(cuts.at(-1) + .2 + .012 * cuts.at(-1));
  for (let i = cuts.length - 2; i >= 0; i--) {
    const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, sk = .1, o = spline([P(a, .02), P(m, -.045), P(b, .02), P(b + sk * .6, .35), P(b + sk, .68), P(b + sk * .5, .99), P(m + sk * .5, 1.02), P(a + sk * .5, .99), P(a + sk, .68), P(a + sk * .6, .35)], true, 2);
    s.part({ outline: o, angle: A0 + m }, i % 2 ? shade(RUST, s.rand(-.06, .1)) : shade(OCHRE, s.rand(-.08, .06)), { w: a > 9 ? 1.1 : 1.5, rib: false, paint: { inset: 1, wander: 1.8 } });
    if (a < 9) for (const f of [.3, .5, .7]) s.line([P(a + .05 + sk * f, f), P(b - .04 + sk * f, f + s.rand(-.03, .03))], { w: .6, noBreak: true });
  }
  s.part(blob(O, 32, 31, { seed: 3 }), RUST, { w: 1.3 }); s.line(spline([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => go(O, i * 1.1, 26 - i * 2.8)), false, 1), { w: 1.1, noBreak: true });

  // ---- the stem, from the mouth to the upper coil, as one path
  const Q = [505, 335], R2 = 192, k2 = .74 / (Math.PI * 2), mouth = P(0, .5), coil = [];
  for (let u = 0; u <= 15; u += .35) coil.push(go(Q, .12 - u, R2 * Math.exp(-k2 * u)));
  const pts = [mouth, [500, 965], [462, 850], [480, 710], [568, 590], [662, 480], ...coil], path = spline(pts, false, 3), first = path.reduce((b, p, i) => dist(p, coil[0]) < dist(path[b], coil[0]) ? i : b, 0);
  const wid = (i) => i < first ? lerp(21, 15, i / first) : Math.max(2.6, 15 * Math.exp(-.085 * (i - first) / (path.length - first) * 15 * 1.25));
  const l = [], rr = []; path.forEach((p, i) => { const q = path[Math.min(i + 1, path.length - 1)], o = path[Math.max(0, i - 1)], a = Math.atan2(q[1] - o[1], q[0] - o[0]), w = wid(i) * s.rand(.96, 1.04); l.push(go(p, a - 1.57, w)); rr.push(go(p, a + 1.57, w)); });
  const stemAt = (f) => { const i = Math.round(f * first), p = path[i], q = path[i + 1]; return { p, a: Math.atan2(q[1] - p[1], q[0] - p[0]) }; };

  // ---- banded leaves
  s.reseed(5);
  const banded = (f, tip, o, dark, light) => {
    const pre = leaf(stemAt(f).p, tip, { petiole: .14, ...o });
    const lf = s.part(leaf(stemAt(f).p, tip, { petiole: .14, ...o }), dark, { w: 1.8, rib: false, paint: { wet: .5 } });
    s.at(s.z + 1);
    for (let t = .24; t < .78; t += .098) { const b = .05; for (const E of [lf.left, lf.right]) {
      const q = (x, y) => { const m = along(lf.mid, x).p, e = along(E, Math.min(.98, x + .1)).p; return [m[0] + (e[0] - m[0]) * y, m[1] + (e[1] - m[1]) * y]; };
      s.paint(spline([q(t, .06), q(t + .012, .5), q(t + .006, .82), q(t + b, .84), q(t + b + .012, .5), q(t + b, .06)], true, 2), light, { inset: 0, wander: 2.2, angle: Math.atan2(q(t, .9)[1] - q(t, 0)[1], q(t, .9)[0] - q(t, 0)[0]) });
    } }
    s.at(s.z + 1); s.line(lf.mid.slice(Math.floor(lf.mid.length * .1)), { w: 1.9, noBreak: true });
    s.part(tube([stemAt(f).p, along(pre.mid, .08).p, along(pre.mid, .19).p], 13, 5), STEM, { w: 1.4 });
    for (let t = .22; t < .86; t += .049) for (const E of [lf.left, lf.right]) { const m = along(lf.mid, t).p, e = along(E, Math.min(.985, t + .1)).p; s.line(spline([m, [m[0] + (e[0] - m[0]) * .5 + 1, m[1] + (e[1] - m[1]) * .5 + 2], [m[0] + (e[0] - m[0]) * .93, m[1] + (e[1] - m[1]) * .93]], false, 2), { w: .75, noBreak: true }); }
  };
  banded(.62, [198, 505], { width: 62, bend: -.12, peak: .5 }, mix(DARK, C.sap, .4), LIGHT);
  banded(.3, [92, 770], { width: 84, bend: .16, peak: .46 }, DARK, LIGHT);
  banded(.2, [905, 940], { width: 92, bend: -.14, peak: .44 }, DARK, shade(LIGHT, .1));
  banded(.52, [890, 640], { width: 70, bend: .12, peak: .48 }, mix(DARK, C.sap, .35), LIGHT);

  // ---- bells along the outside of the upper coil
  s.reseed(7);
  const bell = (b, a, z, open) => {
    const at = (x, y) => go(go(b, a, y * z), a + Math.PI / 2, x * z), st = 16;
    s.part(tube([at(0, -4), at(s.rand(-2, 2), st * .6), at(0, st + 3)], 6 * z, 5 * z), STEM, { w: 1.2 });
    const rim = []; const n = open > .8 ? 5 : 3, W = 34 * open; for (let i = 0; i < n; i++) { const x0 = -W + i * 2 * W / n, w = 2 * W / n, c = Math.abs(i - (n - 1) / 2); rim.push(at(x0 + w * .02, st + 62 - c * 2), at(x0 + w * .5 + (i - (n - 1) / 2) * 4 * open, st + 84 - c * 6 + s.rand(-3, 3))); } rim.push(at(W, st + 58));
    s.part({ outline: spline([at(-5, st), at(-16, st + 9), at(-20, st + 28), at(-22, st + 44), ...rim, at(22, st + 44), at(20, st + 28), at(16, st + 9), at(5, st)], true, 1.3), angle: a }, PLUM, { w: 1.5, rib: false, paint: { wet: .6, inset: 1.1 } });
    for (const x of [-.7, -.35, 0, .35, .7]) s.line(spline([at(x * 14, st + 6), at(x * 22, st + 30), at(x * W * 1.02, st + 66)], false, 2), { w: .75, noBreak: true, color: shade(PLUM, -.5) });
    if (open > .8) { s.part(spline([at(-W * .72, st + 58), at(0, st + 49), at(W * .72, st + 58), at(0, st + 68)], true, 1.2), GOLD, { w: 1.1, paint: { inset: .5 } }); for (const x of [-8, 0, 8]) { const e = at(x * 1.5, st + 82 + (x ? 0 : 9)); s.line([at(x * .6, st + 58), e], { w: 1.2, noBreak: true }); s.dots([e], { r: 3.2 * z, op: 1, color: GOLD }); } }
    s.part(spline([at(-4, st - 5), at(-13, st + 4), at(-21, st + 23), at(-9, st + 14), at(0, st + 27), at(9, st + 14), at(21, st + 23), at(13, st + 4), at(4, st - 5)], true, 1.1), STEM, { w: 1.2 });
  };
  const on = (u) => { const p = go(Q, .12 - u, R2 * Math.exp(-k2 * u)); return [p, .12 - u]; };
  const list = []; { let u = -.02; while (u < 5.75) { const z = 1.2 * Math.exp(-.115 * u); list.push([u, z]); u += 54 * z / (R2 * Math.exp(-k2 * u) + 62 * z); } }
  for (const [u, z] of list.reverse()) { const [p, a] = on(u); bell(p, a + .16 + s.rand(-.06, .06), z, Math.max(.55, 1.06 - u * .075)); }
  for (let u = 13; u > 5.9; u -= .27 + (13 - u) * .012) { const [p, a] = on(u), z = Math.exp(-.12 * (u - 5.9)), e = go(p, a + .2, 15 * z + 3); s.line([p, e], { w: 1.6 * z + .5, noBreak: true }); s.part(blob(go(e, a + .2, 7 * z), 9.5 * z, 6.8 * z, { rotA: a + .2, seed: s.sd() }), mix(PLUM, C.sap, Math.min(.75, .15 + (u - 5.9) * .1)), { w: 1.1, paint: { inset: .5 } }); }

  s.part(blob(path.at(-1), 9, 8, { seed: 2 }), mix(PLUM, C.sap, .6), { w: 1.2 });
  s.reseed(9);
  s.part({ outline: [...l, ...rr.reverse()], angle: UP }, STEM, { w: 1.8, rib: false });
  for (const d of [-.45, .05, .5]) s.line(path.filter((_, i) => i < first * 1.25 && i > 3).map((p, i) => { const q = path[i + 5], a = Math.atan2(q[1] - p[1], q[0] - p[0]); return go(p, a + 1.57, d * wid(i + 4)); }), { w: .7 });

  // ---- the lip of the shell over the foot of the stem
  const lip = []; for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2, w = r(0) - r(Math.PI * 2), x = Math.cos(t) * w * .6, y = Math.sin(t) * 17; lip.push([mouth[0] + x * Math.cos(A0) - y * Math.sin(A0), mouth[1] + x * Math.sin(A0) + y * Math.cos(A0) + 6]); }
  s.part(spline(lip, true, 2), shade(RUST, -.12), { w: 1.7 });
  for (let i = -4; i <= 4; i++) { const c = go([mouth[0], mouth[1] + 6], A0, i * 10); s.line([go(c, A0 - 1.57, 9), go(c, A0 + 1.57, 9)], { w: .9, noBreak: true }); }
  return s;
};
