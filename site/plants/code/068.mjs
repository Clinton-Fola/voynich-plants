// Contrarywort (invented). It grows the wrong way up.
//   roots      a fat banded turnip held up in the air, its tail curling to the sky, side roots branched like antlers
//   stem       comes out of the bottom of the turnip and grows down; ridged, dull red
//   leaves     a skirt of long spotted tongues with frilled edges, hanging, the tips turning up again
//   flower     one great flower that opens downward into the soil, long beaded stamens spreading through the ground like roots
//   buds       on side stems that arch over and dive nose first into the soil
//   young      a seedling pushing its own small turnip up out of the ground
//   colours    plum and cream root, dull green, vermilion and ochre flower
import { Sheet, C, tube, root, blob, form, spline, along, dist, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], P = Math.PI;
const PLUM = '#7c4260', CREAM = '#e8d7b0', STEM = mix('#8f4a3c', C.olive, .35), VERM = '#bf4a2c', OCH = '#d9a23a', DARK = '#5a2436';
const LG = [mix(C.sap, C.olive, .25), mix(C.sapDeep, C.olive, .15), mix(C.teal, C.sap, .45)], EARTH = '#8a6440';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 68, title: 'Contrarywort' });
  const GY = 1056, ground = (x) => GY + 9 * Math.sin(x / 70) + 5 * Math.sin(x / 23);

  // a turnip standing on its leafy end. c: middle, k: size, lean: tilt
  const turnip = (c, k, lean = 0) => {
    const f = (x, y) => { const X = x * k, Y = y * k; return [c[0] + X * Math.cos(lean) - Y * Math.sin(lean), c[1] + X * Math.sin(lean) + Y * Math.cos(lean)]; };
    const w = (y) => y > -.1 ? 1.02 * Math.sqrt(Math.max(0, 1 - Math.pow((y + .1) / .92, 2.6))) : 1.02 * Math.pow(Math.max(0, 1 - Math.pow((-.1 - y) / 1.02, 1.7)), .85) + .07;
    const ys = [.8, .72, .55, .3, .05, -.2, -.45, -.7, -.9, -1.05], tail = [[.07, -1.2], [.1, -1.42], [.22, -1.56], [.34, -1.5]];
    const o = spline([...ys.map((y) => f(w(y), y)), ...tail.map(([x, y]) => f(x + .05, y + .02)), f(.36, -1.42), ...tail.slice(0, 3).reverse().map(([x, y]) => f(x - .06, y - (y < -1.5 ? .06 : 0))), ...ys.slice().reverse().map((y) => f(-w(y), y))], true, 2);
    s.part(o, CREAM, { w: k > 80 ? 2.1 : 1.4, paper: '#fbf3dd', paint: { angle: lean, wet: .3 } });
    const band = (y0, y1, col) => { const A = [], B = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1, sag = .12 * (1 - u * u); A.push(f(u * w(y0) * .985, y0 + sag)); B.push(f(u * w(y1) * .985, y1 + sag)); } s.paint(spline([...A, ...B.reverse()], true, 2), col, { angle: lean, inset: 1, wander: 1.8, wet: .6 }); s.line(spline(A, false, 2), { w: .9 }); };
    band(.66, .28, PLUM); band(.06, -.14, PLUM); band(-.34, -.48, PLUM); band(-.64, -.74, PLUM); if (k > 80) band(-.86, -.94, PLUM);
    if (k > 80) for (let i = 0; i < 26; i++) { const y = s.rand(-.8, .6), u = s.rand(-.85, .85), q = f(u * w(y), y + .1 * (1 - u * u)); s.line([q, go(q, lean + .1 * u, s.rand(8, 20))], { w: .7, noBreak: true }); }
    return f;
  };
  // a side root that forks like an antler
  const antler = (pts, w, tines) => { const r = root(pts, w, 2.5); for (const [t, side, len] of tines) { const q = along(r.spine, t), a = q.a + side * .95; const n = s.part(root([q.p, go(q.p, a, len * .5), go(go(q.p, a, len * .5), a - side * .45, len * .55)], w * .55 * (1.15 - t * .5), 1.5), EARTH, { w: 1.2 }); const h = along(n.spine, .6); s.line(spline([h.p, go(h.p, h.a + side * .6, 12), go(h.p, h.a + side * .8, 24)], false, 2), { w: .9, noBreak: true }); } s.part(r, EARTH, { w: 1.5 }); s.hatch(r.spine.slice(0, Math.floor(r.spine.length * .7)), w * .22, { w: .7, gap: 8 }); };

  s.reseed(1);
  antler([[400, 330], [300, 316], [206, 256], [146, 152]], 25, [[.36, 1, 80], [.52, -1, 62], [.7, 1, 66], [.82, -1, 42]]);
  antler([[600, 330], [704, 322], [800, 270], [862, 170]], 25, [[.34, -1, 84], [.5, 1, 58], [.68, -1, 62], [.84, 1, 40]]);
  antler([[430, 260], [366, 214], [322, 150], [312, 66]], 19, [[.42, 1, 58], [.6, -1, 48], [.76, 1, 40]]);
  antler([[570, 260], [630, 216], [684, 140], [686, 58]], 19, [[.4, -1, 58], [.62, 1, 50], [.78, -1, 36]]);

  // ---- stem and side stems, worked out first so the leaves can start from them
  const stem = tube([[500, 400], [490, 560], [512, 720], [494, 880], [502, 985]], 32, 20);
  const sl = tube([along(stem.spine, .42).p, [400, 640], [268, 680], [206, 800], [196, 960]], 15, 9), sr = tube([along(stem.spine, .5).p, [610, 690], [736, 716], [796, 826], [800, 950]], 15, 9);

  // ---- a hanging leaf: long, frilled, spotted
  const tongue = (p, a, L, color, { bend = .2, wide = .15, spots = 12 } = {}) => {
    const tip = go(p, a, L), m = spline([p, go(go(p, a, L * .5), a + P / 2, -bend * L * .55), go(go(p, a, L * .85), a + P / 2, -bend * L * .2), go(tip, a + P / 2, bend * L * .55)], false, 2);
    const w = (t) => L * wide * Math.pow(Math.sin(P * Math.min(1, .03 + Math.pow(t, 1.15) * .95)), .8) + 4 * (1 - t), n = Math.round(L / 13), side = (sd) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, q = along(m, t); o.push(go(q.p, q.a + sd * P / 2, w(t) * (i % 2 ? 1.1 : .9) + s.rand(-1, 1))); } return o; };
    s.part({ outline: spline([...side(1), along(m, 1).p, ...side(-1).reverse()], true, 1.5), mid: m, angle: a }, color, { w: 1.7, paint: { wet: .6 } });
    for (const sd of [-1, 1]) { const inn = []; for (let i = 2; i <= 18; i++) { const t = i / 20, q = along(m, t); inn.push(go(q.p, q.a + sd * P / 2, w(t) * .74)); } s.line(spline(inn, false, 2), { w: .7 }); for (let i = 1; i < 11; i++) { const t = i / 11.5, q = along(m, t), e = along(m, Math.min(.97, t + .07)); s.line(spline([q.p, go(e.p, e.a + sd * P / 2, w(t + .07) * .7)], false, 2), { w: .7, noBreak: true }); } }
    s.at(s.z + 1); for (let i = 0; i < spots; i++) { const t = .14 + .72 * i / spots, q = along(m, t), c = go(q.p, q.a + (i % 2 ? 1 : -1) * P / 2, w(t) * s.rand(.32, .5)), r = L * .017 * s.rand(.8, 1.3), b = blob(c, r * 1.3, r, { rotA: q.a, seed: s.sd() }); s.paperFill(b); s.paint(b, '#e4dcae', { wet: .1, streak: .3 }); s.outline(b, { w: .9 }); }
  };
  s.reseed(2);
  // the skirt under the turnip, back leaves first
  tongue([470, 408], P - .62, 300, LG[2], { bend: -.16 }); tongue([530, 408], .6, 305, LG[0], { bend: .16 });
  s.part(sl, STEM, { w: 1.5 }); s.part(sr, STEM, { w: 1.5 }); s.hatch(sl.spine, 3, { w: .6, gap: 8 }); s.hatch(sr.spine, 3, { w: .6, gap: 8 });
  tongue(along(stem.spine, .66).p, P - .72, 235, LG[0], { bend: -.2 }); tongue(along(stem.spine, .7).p, .76, 215, LG[2], { bend: .2 });
  tongue([480, 412], P - 1.02, 262, LG[1], { bend: -.15 }); tongue([520, 412], 1.0, 250, LG[1], { bend: .17 });

  // ---- the flower: petals fan downward from the end of the stem and spread into the ground
  s.reseed(3);
  const F = [503, 985];
  const PET = [[0, .05], [.18, .1], [.42, .17], [.66, .2], [.82, .15], [.92, .09], [1.04, .03], [1.08, 0], [1.02, -.04], [.92, -.1], [.8, -.16], [.64, -.2], [.42, -.16], [.18, -.1], [0, -.05]];
  const petal = (a, L, color, bend) => { const pf = form(PET, go(F, a, 10), go(F, a, L), { bend, seed: s.sd(), wide: 1.1 }); s.part(pf, color, { w: 1.8, paint: { wet: .6 } }); s.paint(spline([along(pf.mid, .02).p, go(along(pf.mid, .3).p, a + P / 2, L * .07), along(pf.mid, .52).p, go(along(pf.mid, .3).p, a - P / 2, L * .07)], true, 2), DARK, { angle: a, wander: 1.5 }); for (const d of [-.6, -.3, .3, .6]) s.line(spline([along(pf.mid, .2).p, go(along(pf.mid, .5).p, a + P / 2, d * L * .16), go(along(pf.mid, .82).p, a + P / 2, d * L * .15)], false, 2), { w: .7, noBreak: true }); };
  const threads = (list) => { for (const [a, L, b] of list) { const m = spline([go(F, a, 40), go(go(F, a, L * .55), a + P / 2, b), go(go(F, a, L * .8), a + P / 2, -b * .6), go(F, a, L)], false, 2); s.part(tube([m[0], along(m, .33).p, along(m, .66).p, m.at(-1)], 6, 3), OCH, { w: 1.1 }); for (const t of [.72, .82, .91, 1]) s.part(blob(along(m, t).p, 7.5 - (1 - t) * 6, 7 - (1 - t) * 6, { seed: s.sd() }), OCH, { w: 1.1 }); } };
  threads([[P - .42, 330, 16], [.42, 330, -16], [P - .85, 350, -18], [.88, 345, 18], [P / 2 + .3, 375, 16], [P / 2 - .28, 370, -16], [P / 2, 385, 10]]);
  const N = 9; for (let i = 0; i < N; i++) { const j = i % 2 ? N - 1 - (i >> 1) : i >> 1, a = .18 + (P - .36) * j / (N - 1); if (j % 2) petal(a, 235 + 28 * Math.sin(a) + s.rand(-8, 8), shade(VERM, -.12), s.rand(-.06, .06)); }
  for (const j of [0, 8, 2, 6, 4]) { const a = .12 + (P - .24) * j / 8; petal(a, 215 + 34 * Math.sin(a) + s.rand(-8, 8), VERM, s.rand(-.07, .07)); }
  threads([[P / 2 + .62, 200, 8], [P / 2 - .58, 205, -8], [P / 2 + .2, 215, -8], [P / 2 - .22, 210, 8]]);

  // ---- the buds going into the soil, and the seedling coming out
  s.reseed(4);
  const bud = (st, k) => { const e = st.spine.at(-1), a = st.spine.length && along(st.spine, 1).a; for (const d of [-.3, .3, 0]) { const pf = form([[0, .08], [.3, .2], [.65, .17], [1, 0], [.65, -.17], [.3, -.2], [0, -.08]], e, go(e, a + d * .7, k), { seed: s.sd() }); s.part(pf, d ? shade(VERM, -.1) : VERM, { w: 1.5 }); } for (const d of [-.55, .5, -.05]) s.part(form([[0, .1], [.4, .2], [1, 0], [.4, -.2], [0, -.1]], go(e, a, -8), go(e, a + d, k * .55), { seed: s.sd() }), LG[0], { w: 1.3 }); };
  bud(sl, 118); bud(sr, 126);
  s.part(stem, STEM, { w: 1.9 }); for (const d of [-6, 0, 6]) s.line(spline([0.02, .25, .5, .75, .97].map((t) => { const q = along(stem.spine, t); return go(q.p, q.a + P / 2, d * (1 - t * .35)); }), false, 2), { w: .8 });
  for (const t of [.42, .5]) s.part(blob(along(stem.spine, t).p, 17, 10, { lumps: 4, seed: 3 }), STEM, { w: 1.3 });
  for (const [d, l] of [[-1.25, 74], [1.25, 74], [-.75, 84], [.7, 82], [-.2, 88], [.25, 80]]) s.part(form([[0, .12], [.45, .2], [1, 0], [.45, -.2], [0, -.12]], go(F, P / 2, -14), go(F, P / 2 + d, l), { bend: d * .1, seed: s.sd() }), LG[1], { w: 1.4 });
  s.part(blob([502, 978], 20, 13, { lumps: 5, seed: 5 }), STEM, { w: 1.4 });

  // the turnip last, over the tops of leaves and roots
  s.reseed(5);
  turnip([500, 296], 142, .02);
  for (const [x, a] of [[-46, 2.1], [46, 1.0], [-18, 1.75], [22, 1.35]]) s.part(form([[0, .2], [.5, .24], [1, 0], [.5, -.24], [0, -.2]], [500 + x * .8, 400], go([500 + x * .8, 400], a, 46), { seed: s.sd() }), LG[0], { w: 1.3 });

  // seedling: two turned-up leaves under a small turnip
  s.reseed(6);
  const S = [905, 966]; s.part(tube([[898, ground(898) + 14], [908, 1028], [905, 996]], 11, 9), STEM, { w: 1.3 });
  s.part(form([[0, .06], [.4, .22], [.8, .2], [1, 0], [.8, -.2], [.4, -.2], [0, -.06]], [907, 1012], [858, 1040], { bend: -.2 }), LG[2], { w: 1.3 }); s.part(form([[0, .06], [.4, .22], [.8, .2], [1, 0], [.8, -.2], [.4, -.2], [0, -.06]], [907, 1012], [958, 1036], { bend: .2 }), LG[0], { w: 1.3 });
  turnip(S, 40, .08);
  s.part(spline([[868, 1076], [884, 1062], [902, 1056], [920, 1063], [936, 1078], [902, 1083]], true, 2), mix(EARTH, CREAM, .25), { w: 1.4 });

  // ---- the ground: a broken line with stones and soil marks, left clear where the flower goes in
  s.reseed(7);
  const clear = (x) => (x > 296 && x < 712);
  for (const [a, b] of [[48, 158], [236, 300], [720, 762], [842, 886], [914, 956]]) { const l = []; for (let x = a; x <= b; x += 8) l.push([x, ground(x)]); s.line(spline(l, false, 2), { w: 2.2 }); s.line(spline(l.slice(1, -1).map(([x, y]) => [x, y + 7]), false, 2), { w: .9 }); }
  for (let i = 0; i < 210; i++) { const x = s.rand(64, 940), d = s.rand(12, 130) * s.rand(.5, 1); if (clear(x) || (d < 34 && (Math.abs(x - 196) < 48 || Math.abs(x - 800) < 48))) continue; const y = ground(x) + d; s.line(spline([[x, y], [x + 6, y + 2], [x + s.rand(10, 18), y]], false, 1), { w: 1.3, noBreak: true, color: EARTH }); }
  for (const [x, d, r] of [[110, 40, 15], [74, 92, 12], [150, 74, 9], [826, 88, 14], [872, 66, 11], [920, 34, 13]]) { const b = blob([x, ground(x) + d], r * 1.4, r, { lumps: 4, seed: x }); s.part(b, mix(EARTH, CREAM, .4), { w: 1.3 }); }
  return s;
};
