// Gatepurse (invented)
//   roots      two different ones: a violet bulb where it starts, a coiled root where the stem comes down again
//   stem       one thick jointed stem that bends over and roots at its far end, making a gate
//   leaves     long, round-lobed, only on the outer side of the arch, one at each joint, standing out like rays
//   flower     one big sun-shaped flower at the very top: long split rays, a short violet ring, a seeded middle
//   fruit      purses hanging on the inner side, tied at the neck with a red cord, violet with yellow stitching
//   seeds      red; the middle purse has split and dropped them
//   strange    it is a gateway, and a small one is starting under it
import { Sheet, C, tube, root, leaf, form, blob, spline, along, dist, mix, shade } from 'voynich-plants';
const G = mix(C.sap, C.olive, .15), T1 = mix(C.teal, C.sap, .2), PALE = mix(C.sap, '#dcd3a8', .4), STEM = mix(C.sap, C.ochre, .32), VIO = '#66507f', GOLD = '#d3a03c', RED = '#b63c2b', BARK = mix(C.tan, C.rust, .2);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, TAU = Math.PI * 2;
const T = (p, a, k, f = 1) => (x, y) => [p[0] + (Math.cos(a) * x - Math.sin(a) * y * f) * k, p[1] + (Math.sin(a) * x + Math.cos(a) * y * f) * k];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1200, h: 1370, seed: 44, title: 'Gatepurse' });
  const thin = (pts, w = .7, color) => s.line(spline(pts, false, 2), { w, noBreak: true, wob: .3, ...(color ? { color } : {}) });

  // round-lobed leaf
  const lobed = (p, a, L, n, bend, color) => {
    const t = T(p, a, L), B = (x) => bend * Math.sin(Math.PI * x * .9), W = (x) => .2 * Math.sin(Math.PI * Math.pow(.12 + x * .86, .8)) + .015, ribs = [];
    const edge = (m) => { const o = []; for (let i = 0; i < n; i++) { const x0 = .14 + i * (.74 / n) + (m > 0 ? .02 : 0), d = .74 / n, h = W(x0 + d * .5) * s.rand(.9, 1.12), q = (x, y) => t(x, m * y + B(x)); o.push(q(x0, .035), q(x0 + d * .1, h * .62), q(x0 + d * .38, h), q(x0 + d * .78, h * .92), q(x0 + d * .96, h * .5)); ribs.push([q(x0 + d * .02, 0), q(x0 + d * .3, h * .45), q(x0 + d * .62, h * .8)]); ribs.push([q(x0 + d * .2, h * .3), q(x0 + d * .3, h * .55), q(x0 + d * .3, h * .78)]); } return o; };
    const U = edge(1), D = edge(-1), mid = spline([0, .25, .5, .75, .99].map((x) => t(x, B(x))), false, 2);
    s.part({ outline: spline([t(0, .014), t(.08, .016 + B(.08)), ...U, t(.93, .045 + B(.93)), t(1.0, B(1)), t(.93, -.045 + B(.93)), ...D.reverse(), t(.08, -.016 + B(.08)), t(0, -.014)], true, 2), mid, angle: a }, color, { w: 1.6 });
    for (const r of ribs) thin(r, .75);
  };

  // ---- coiled root on the right, bulb on the left
  s.reseed(2);
  const X = [926, 1090], cc = [906, 1186], coil = []; // the stem goes down the outside and winds in
  for (let i = 0; i <= 44; i++) { const h = -.55 + i / 44 * TAU * 2.35, r = 78 * (1 - i / 44) + 5; coil.push([cc[0] + Math.cos(h) * r, cc[1] + Math.sin(h) * r]); }
  for (const [h, l] of [[-.1, 90], [.35, 120], [.75, 110], [1.15, 90], [1.6, 82], [2.05, 92], [2.5, 100], [2.95, 90], [3.4, 64]]) { const p = go(cc, h, 74 - h * 5), m = go(p, h + .25, l * .5), e = go(m, h + (h < 1.5 ? .1 : -.2), l * .5); s.part(root([p, m, e], 9, 1), BARK, { w: 1 }); thin([m, go(m, h - .5, 16), go(m, h - .3, 32)], .8); }
  const cr = s.part(tube([[932, 1087], [958, 1120], ...coil.slice(1)], 34, 5), BARK, { w: 1.6 }); s.hatch(cr.spine.slice(16, -20), 6, { w: .7, gap: 6 });
  const bc = [282, 1150];
  for (let i = 0; i < 13; i++) { const u = (i - 6) / 6, p = [bc[0] + u * 34, 1196 - Math.abs(u) * 8], l = 96 - Math.abs(u) * 26 + s.rand(-10, 10); s.part(root([p, [p[0] + u * 26 + s.rand(-6, 6), p[1] + l * .5], [p[0] + u * 60 + s.rand(-10, 10), p[1] + l]], 6, 1), i % 2 ? BARK : mix(BARK, C.ochre, .4), { w: .9 }); }
  const bulbO = spline([[266, 1078], [256, 1102], [222, 1128], [212, 1162], [236, 1196], [282, 1208], [330, 1196], [352, 1160], [340, 1126], [308, 1102], [300, 1078]], true, 2);
  s.part(bulbO, mix(VIO, C.rust, .3), { w: 1.8, paint: { angle: Math.PI / 2 } });
  for (const u of [-.8, -.5, -.18, .15, .48, .8]) thin([[283 + u * 12, 1088], [283 + u * 46, 1122], [283 + u * 64, 1160], [283 + u * 26, 1203]], .9);
  s.paint(spline([[262, 1112], [240, 1136], [232, 1164], [246, 1168], [254, 1140], [270, 1114]], true, 2), '#c9a9ae', { angle: Math.PI / 2 });
  s.paint(spline([[250, 1196], [282, 1201], [316, 1196], [282, 1209]], true, 2), C.ochre, { angle: 0 });

  // ---- the arch
  const arch = tube([[282, 1094], [268, 920], [292, 690], [374, 465], [486, 330], [606, 282], [726, 325], [832, 458], [908, 680], [934, 900], [928, 1094]], 38, 32);
  const J = (t) => along(arch.spine, t);
  // leaves on the outer side, longest at the shoulders
  s.reseed(3);
  const Ls = [[.1, 185, .32], [.19, 215, .3], [.275, 232, .24], [.35, 226, .16], [.42, 196, .06], [.585, 192, -.04], [.655, 224, -.14], [.73, 236, -.22], [.81, 218, -.3], [.9, 186, -.34]];
  Ls.forEach(([t, L, tilt], i) => { const q = J(t); lobed(go(q.p, q.a + UP, 8), q.a + UP + tilt * .8 + s.rand(-.05, .05), L * s.rand(.96, 1.04), i % 2 ? 4 : 5, (t < .5 ? -1 : 1) * s.rand(.03, .09), i % 3 === 0 ? T1 : i % 3 === 1 ? G : mix(T1, PALE, .35)); });
  // hanging stalks
  s.reseed(4);
  const hang = [[.3, 170, .92], [.41, 236, 1.08], [.497, 270, 1.36], [.592, 256, 1.02], [.7, 150, .96]].map(([t, l, k], i) => { const q = J(t), e = [q.p[0] + [8, 14, 2, -14, -8][i], q.p[1] + l]; const st = s.part(tube([q.p, [q.p[0] + [18, 12, 8, -10, -18][i], q.p[1] + l * .45], e], 8, 5), STEM, { w: 1.3 }); return { p: st.spine.at(-1), k, i }; });
  s.part(arch, STEM, { w: 2 });
  s.paint([...spline([.002, .2, .35, .5, .65, .8, .998].map((t) => go(J(t).p, J(t).a + Math.PI / 2, 6)), false, 3), ...spline([.002, .2, .35, .5, .65, .8, .998].map((t) => go(J(t).p, J(t).a + Math.PI / 2, 13)), false, 3).reverse()], mix(C.olive, C.rust, .4), { wander: 1.5, inset: .2 });
  s.hatch(arch.spine.slice(10, -10), 10, { w: .7, gap: 9 });
  for (const t of [.1, .19, .275, .35, .42, .585, .655, .73, .81, .9]) { const q = J(t), h = 18.5; s.part(spline([go(q.p, q.a + UP, h + 3), go(go(q.p, q.a + UP, h), q.a, 7), go(q.p, q.a, 10), go(go(q.p, q.a - UP, h), q.a, 7), go(q.p, q.a - UP, h + 3), go(go(q.p, q.a - UP, h), q.a, -4), go(q.p, q.a, -1), go(go(q.p, q.a + UP, h), q.a, -4)], true, 1.5), mix(STEM, C.rust, .4), { w: 1.4, paint: { inset: .4, wander: 1 } }); }
  s.part(blob([283, 1086], 28, 11, { seed: 3 }), mix(BARK, STEM, .3), { w: 1.4 }); s.part(blob([930, 1086], 26, 11, { seed: 5 }), mix(BARK, STEM, .3), { w: 1.4 });

  // ---- the purses
  s.reseed(5);
  const purse = ({ p, k, i }) => {
    const t = T(p, 0, k), j = () => s.rand(-2.5, 2.5), col = i % 2 ? VIO : mix(VIO, C.indigo, .35), open = i === 2;
    // frill above the cord
    s.part(spline([t(-7, 24), t(-15, 10), t(-24, 0), t(-17, 1), t(-13, -7), t(-7, -1), t(0, -9), t(6, -1), t(13, -7), t(17, 1), t(25, 1), t(15, 11), t(7, 24)], true, 1.2), mix(col, '#d9c7c9', .35), { w: 1.3, rib: false });
    for (const x of [-14, -5, 5, 14]) thin([t(x, 2), t(x * .5, 20)], .7);
    const R = [t(8, 24), t(26, 38 + j()), t(43 + j(), 66), t(48 + j(), 98), t(34, 128 + j()), t(12, 143)], Lh = [t(-12, 143), t(-35, 127 + j()), t(-49 + j(), 96), t(-42 + j(), 64), t(-25, 38 + j()), t(-8, 24)];
    s.part(spline([...R, t(0, 156), ...Lh], true, 2), col, { w: 1.8, paint: { angle: Math.PI / 2 } });
    for (const u of [-.78, -.4, 0, .4, .78]) { const o = [t(u * 7, 27), t(u * 30, 46), t(u * 46, 80), t(u * 44, 108), t(u * 20, 138)]; thin(o, .8); const d = spline(o.map((q) => [q[0] + 2.5, q[1]]), false, 2); s.dots(d.slice(4, -4), { r: 1.7 * k, gap: 8 * k, color: GOLD, op: 1 }); }
    s.at(s.z + 1); for (const y of [62, 104]) { const o = []; for (let q = 0; q <= 6; q++) o.push(t(-40 + q * 13.3, y + (q % 2 ? 6 : -2) + 5 * Math.sin(Math.PI * q / 6))); s.line(o, { w: 2, noBreak: true, color: GOLD, wob: .3 }); }
    if (open) {
      const slit = spline([t(-4, 74), t(12, 88), t(20, 112), t(13, 136), t(2, 153), t(-12, 138), t(-19, 112), t(-13, 88)], true, 2); s.part(slit, '#ead9b4', { w: 1.5, paint: { wet: .4 } });
      for (const [x, y] of [[-7, 96], [6, 100], [-9, 112], [3, 115], [12, 118], [-6, 128], [6, 131], [0, 144]]) { s.part(blob(t(x, y), 6.4 * k, 5 * k, { seed: s.sd() }), RED, { w: 1.1, paint: { inset: .3, wander: .6 } }); }
    } else for (const [x, l] of [[-5, 16], [0, 24], [5, 17]]) thin([t(x * .4, 154), t(x, 154 + l * .5), t(x * 1.5, 154 + l)], 1.2, shade(GOLD, -.35));
    s.part(spline([t(-11, 20), t(0, 23), t(11, 20), t(11, 28), t(0, 31), t(-11, 28)], true, 1.5), RED, { w: 1.2, paint: { inset: .3, wander: .6 } });
    const d = i % 2 ? 1 : -1; for (const [x, y] of [[20, 44], [28, 34]]) thin([t(d * 9, 25), t(d * x * .8, 25), t(d * x, y)], 1.8, RED);
  };
  for (const h of [hang[0], hang[4], hang[1], hang[3], hang[2]]) purse(h);

  // ---- fallen seeds and the young gate
  s.reseed(6);
  const seed = (p, r) => { s.part(blob(p, r, r * .78, { seed: s.sd(), rotA: s.rand(0, 3) }), RED, { w: 1.2, paint: { inset: .3, wander: .7 } }); s.dots([[p[0] - r * .3, p[1] - r * .25]], { r: 1.6, color: '#e9b9a0', op: 1 }); };
  for (const p of [[604, 836], [614, 880], [598, 922]]) seed(p, 7.5);
  { const g = tube([[552, 1096], [548, 1052], [572, 1006], [612, 988], [652, 1006], [674, 1052], [670, 1094]], 11, 8);
    for (const [x, m] of [[552, -1], [670, 1]]) for (const u of [-1, 0, 1]) s.part(root([[x, 1090], [x + u * 14, 1118], [x + u * 30 + m * 4, 1146 - Math.abs(u) * 8]], 6, 1), BARK, { w: .9 });
    for (const [t, L] of [[.2, 62], [.38, 72], [.62, 72], [.8, 62]]) { const q = along(g.spine, t); lobed(q.p, q.a + UP, L, 3, t < .5 ? -.05 : .05, t < .5 ? PALE : G); }
    s.part(g, PALE, { w: 1.4 }); for (const t of [.2, .38, .62, .8]) { const q = along(g.spine, t); thin([go(q.p, q.a + UP, 5), go(q.p, q.a - UP, 5)], 1.4); }
    const b = along(g.spine, .5).p; s.part(blob([b[0], b[1] - 5], 13, 11, { seed: 4 }), GOLD, { w: 1.3 }); for (const u of [-1, 0, 1]) thin([[b[0] + u * 3, b[1] - 13], [b[0] + u * 7, b[1] - 5], [b[0] + u * 3, b[1] + 3]], .8); }
  for (const [x, y] of [[596, 1090], [612, 1098], [630, 1090], [584, 1104], [605, 1110], [625, 1107], [642, 1103]]) seed([x, y], s.rand(7, 9));

  // ---- the flower on the crown of the arch
  s.reseed(7);
  const F = [606, 262], RAY = [[0, .045], [.3, .1], [.65, .135], [.88, .13], [1, .07], [.93, .01], [1.02, -.06], [.88, -.125], [.6, -.125], [.3, -.09], [0, -.045]];
  const ray = (a, L, col, line) => { const e = go(F, a, L), f = s.part(form(RAY, go(F, a, 24), e, { seed: s.sd(), bend: s.rand(-.06, .06) }), col, { w: 1.6, rib: false }), t = T(go(F, a, 24), a, L - 24); for (const u of [-.6, -.2, .2, .6]) thin([t(.25, u * .08), t(.55, u * .115), t(s.rand(.75, .87), u * .11)], .65, line); s.paint(spline([t(.1, .05), t(.4, .06), t(.52, 0), t(.4, -.06), t(.1, -.05)], true, 2), RED, { angle: a }); };
  for (let i = 0; i < 13; i++) ray(i / 13 * TAU + .24, 150 * s.rand(.95, 1.06), mix(GOLD, C.rust, .4), shade(C.rust, -.4));
  for (let i = 0; i < 13; i++) ray(i / 13 * TAU + s.rand(-.04, .04), 128 * s.rand(.95, 1.05), GOLD, shade(C.rust, -.3));
  for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + s.rand(-.05, .05), t = T(go(F, a, 22), a, s.rand(34, 40)); s.part(spline([t(0, .16), t(.5, .3), t(1, .02), t(.5, -.3), t(0, -.16)], true, 1.5), VIO, { w: 1.3, rib: false }); thin([t(.2, 0), t(.8, 0)], .8); }
  s.part(blob(F, 33, 32, { seed: 6 }), mix(C.olive, C.ochre, .5), { w: 1.6 }); s.at(s.z + 1);
  for (let i = 2; i < 52; i++) { const q = go(F, i * 2.4, 29 * Math.sqrt(i / 52)); s.dots([q], { r: 1.6 + i / 45, color: i > 34 ? '#5a2a20' : '#3c3a1c', op: 1 }); }
  return s;
};
