// Cyclamen, the ivy-leaved autumn one (Cyclamen hederifolium).
//   root     a flattened, corky tuber; thick roots come from its top and sides, the underside is bare
//   stem     none; every leaf and flower has its own long stalk from the top of the tuber
//   leaves   ivy-shaped, angled lobes, dark green with a silver pattern following the outline; purple-red underneath
//   flower   hangs nose down on a hooked stalk; five petals fused at the nose and swept straight back up, a little twisted; dark V at each base; small ears (auricles) round the mouth
//   buds     furled to a point, hanging
//   fruit    a round capsule, its stalk wound into a spring that pulls it to the ground
//   colours  rose pink, crimson nose, dark green and silver, brown tuber
import { Sheet, C, tube, root, form, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';

const PINK = '#e58fac', PINK2 = '#da7499', NOSE = '#8e2150', GREEN = mix(C.tealDeep, C.sapDeep, .4), SILVER = '#ccd8c0', STALK = '#a05a4c', PURPLE = '#8a4355', CORK = '#80583a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2;
const PETAL = [[0, .06], [.1, .1], [.3, .17], [.55, .225], [.78, .2], [.93, .1], [1, 0], [.94, -.09], [.78, -.185], [.55, -.215], [.3, -.165], [.1, -.1], [0, -.06]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 19, title: 'Cyclamen' });
  const T = [500, 1190];

  const petal = (base, a, L, { bend = 0, wide = 1, color = PINK, twist = 0 } = {}) => {
    const t = s.part(form(PETAL, base, go(base, a, L), { bend, wide, seed: s.sd() }), color, { w: 1.6, rib: false, paint: { angle: a, wet: .55, wander: 2 } });
    const W = L * wide, prof = (u) => lerp(.07, .19, Math.min(1, u / .5)) * (u > .7 ? 1 - (u - .7) * 2.4 : 1);
    const P = (u, v) => { const at = along(t.mid, u); return go(at.p, at.a + Math.PI / 2, v * W * prof(u)); };
    // the dark V, with streaks running up from it
    s.paint(spline([P(.01, -.9), P(.13, -.95), P(.34, -.6), P(.2, -.1), P(.3, .3), P(.36, .62), P(.13, .95), P(.01, .9)], true, 2), NOSE, { angle: a, wet: .5, wander: 1.6 });
    s.at(s.z + 1);
    for (const v of [-.75, -.42, -.08, .26, .6]) s.line(spline([P(.08, v * .8), P(.4, v), P(s.rand(.68, .88), v * .85)], false, 3), { w: .65, noBreak: true, color: '#7c2346' });
    // a folded edge where the petal twists
    if (twist) { const k = twist; s.part(spline([P(.42, k * .98), P(.62, k * 1.05), P(.84, k * .95), t.mid.at(-1), P(.8, k * .42), P(.6, k * .5)], true, 2), shade(color, .28), { w: 1.2, paint: { angle: a } }); }
  };

  // a hanging flower. o is the nose, a the way the petals sweep, side the side its stalk comes from
  const flower = (o, a, L, side, from, k = 1) => {
    const at = (x, y) => go(go(o, a, x), a + Math.PI / 2, y);
    const col = () => mix(PINK, PINK2, s.rand(0, 1));
    petal(at(4, -9 * k), a - .2, L * 1.0, { bend: .07, color: col() }); petal(at(4, 9 * k), a + .24, L * .97, { bend: -.08, color: col(), twist: 1 });
    petal(at(2, -20 * k), a - .6, L * .96, { bend: .16, color: col(), twist: -1 }); petal(at(2, 20 * k), a + .64, L * .93, { bend: -.17, color: col() });
    // the stalk climbs past the near petal, hooks over and drops into the cup, behind the front petal
    s.part(tube([...from, at(-6, side * 66 * k), at(52 * k, side * 62 * k), at(98 * k, side * 48 * k), at(112 * k, side * 24 * k), at(88 * k, side * 9 * k), at(30 * k, side * 4 * k)], 8.5, 8), STALK, { w: 1.5 });
    for (const y of [6, 20, 32]) s.part(spline([at(22 * k, side * y * .5 * k - 7), at(66 * k, side * y * k), at(22 * k, side * y * .5 * k + 7)], true, 2), mix(C.sap, C.olive, .3), { w: 1.1 });
    petal(at(0, side * -5 * k), a - side * .24, L * .84, { bend: side * .09, wide: 1.2, color: col(), twist: side });
    // nose: a ring of little ears round a dark mouth, and the style just showing
    const r = 34 * k; for (let i = 0; i <= 5; i++) { const u = (i / 5 * 2 - 1), c = at(-3 - 6 * (1 - u * u), u * r); s.part(blob(c, 9.5 * k, 8 * k, { seed: s.sd() }), mix(NOSE, PINK, .15 + .1 * (i % 2)), { w: 1.2 }); }
    s.part(spline([at(3, -r * .8), at(-10 * k, -r * .55), at(-14 * k, 0), at(-10 * k, r * .55), at(3, r * .8), at(4 * k, 0)], true, 2), shade(NOSE, -.35), { w: 1.3 });
    s.line([at(-10 * k, 1), at(-26 * k, 2)], { w: 2, noBreak: true, color: NOSE });
  };

  // an ivy-shaped leaf: o where the stalk joins, a the way the tip points
  const HALF = [[-.06, .05], [-.2, .12], [-.27, .27], [-.17, .43], [.02, .54], [.2, .46], [.36, .43], [.5, .4], [.6, .25], [.76, .19], [.9, .08]];
  const ivy = (stalk, a, L, { color = GREEN, under = false, squash = 1, bend = 0 } = {}) => {
    const o = stalk.at(-1); s.part(tube(stalk, 10, 7), STALK, { w: 1.4 });
    const at = (x, y, k = 1) => { const c = .34, X = c + (x - c) * k, Y = y * k * squash; return go(go(o, a, X * L), a + Math.PI / 2, (Y + bend * Math.sin(Math.PI * Math.max(0, X))) * L); };
    const J = HALF.map(() => [s.rand(-.022, .022), s.rand(-.03, .03)]), K = HALF.map(() => [s.rand(-.022, .022), s.rand(-.03, .03)]);
    const shape = (k, z = 0) => spline([...(k === 1 ? [at(.02, 0)] : []), ...HALF.map(([x, y], i) => at(x + J[i][0], y + J[i][1] + (i % 2 ? z : -z), k)), at(1, 0, k), ...HALF.map(([x, y], i) => at(x + K[i][0], -y + K[i][1] + (i % 2 ? -z : z), k)).reverse()], true, 3);
    const mid = spline([at(.02, 0), at(.5, 0), at(1, 0)], false, 3);
    s.part({ outline: shape(1), mid, angle: a }, under ? PURPLE : color, { w: 1.9, rib: false, paint: { wet: .5, wander: 2 } });
    if (!under) {
      s.at(s.z + 1); s.paperFill(shape(.77, .035), { fill: '#e9ead2' }); s.paint(shape(.77, .035), SILVER, { angle: a, wander: 3, wet: .3 });
      s.at(s.z + 1); const c = shape(.46, .05); s.paperFill(c, { fill: '#cfd6b6' }); s.paint(c, color, { angle: a, wander: 2.4, inset: 0 });
    }
    s.at(s.z + 1);
    const ends = [[.93, 0], [.46, .34], [.03, .46], [-.18, .24], [.46, -.34], [.03, -.46], [-.18, -.24]];
    for (const [x, y] of ends) {
      const l = spline([at(.02, 0), at(lerp(0, x, .5), y * .42), at(x, y)], false, 3); s.line(l, { w: y ? 1 : 1.4, noBreak: true });
      for (const u of [.42, .62, .8]) for (const sd of [-1, 1]) { const q = along(l, u), d = L * .11 * (1.25 - u); s.line([q.p, go(q.p, q.a + sd * .75, d * .6), go(q.p, q.a + sd * .5, d)], { w: .6, noBreak: true }); }
    }
  };

  const bud = (from, o, a, k) => { const at = (x, y) => go(go(o, a, x * k), a + Math.PI / 2, y * k); s.part(tube([...from, o], 7.5, 6), STALK, { w: 1.4 });
    s.part(spline([at(0, -12), at(26, -21), at(62, -17), at(112, 0), at(62, 18), at(26, 21), at(0, 12)], true, 2), PINK2, { w: 1.6, paint: { angle: a, wet: .7 } });
    s.paint(spline([at(4, -10), at(30, -8), at(4, 12)], true, 2), NOSE, { angle: a });
    s.at(s.z + 1); for (const y of [-15, -4, 8]) s.line(spline([at(12, y), at(56, y + 15), at(100, 2)], false, 2), { w: .9, noBreak: true });
    for (const y of [-11, 0, 11]) s.part(spline([at(-7, y * .4 - 4), at(26, y * 1.2), at(-7, y * .4 + 4)], true, 2), mix(C.sap, STALK, .35), { w: 1.1 }); };

  // ---- roots from the sides and shoulders of the tuber
  s.reseed(2);
  for (const [x, y, a, L] of [[-150, -22, 2.95, 190], [-168, 0, 2.6, 210], [-150, 24, 2.25, 150], [-110, -44, 3.3, 200], [150, -20, .2, 200], [168, 2, .55, 205], [148, 26, .95, 150], [108, -44, -.12, 215], [-172, 10, 2.85, 150], [172, 8, .3, 140]]) {
    const b = [T[0] + x * .94, T[1] + y], sd = x < 0 ? -1 : 1, e = go(b, a, L), m = go(b, a - sd * .12, L * .5); e[1] += 26;
    const r = s.part(root([b, m, go(e, a - Math.PI + sd * .25, L * .22), e], 12, 1.5), '#a98358', { w: 1.2 });
    for (const u of [.35, .55, .75]) { const q = along(r.spine, u); s.line(spline([q.p, go(q.p, q.a + s.rand(-.9, .9), 20), go(q.p, q.a + s.rand(-.8, .8), 40)], false, 2), { w: .9, noBreak: true }); }
  }

  // ---- flower stalks and flowers, back to front
  s.reseed(4);
  const r0 = (x) => [T[0] + x, T[1] - 60];
  bud([r0(-10), [456, 900], [412, 680], [400, 520], [430, 446]], [458, 462], 1.5, .85);
  flower([252, 468], UP - .2, 196, -1, [r0(-30), [390, 960], [246, 780], [176, 600]], .95);
  flower([722, 432], UP + .16, 208, 1, [r0(28), [622, 940], [744, 740], [796, 570]], 1);
  flower([478, 306], UP - .04, 232, 1, [r0(4), [518, 900], [560, 620], [556, 420]], 1.08);
  bud([r0(24), [576, 960], [622, 780], [630, 640], [604, 578]], [576, 592], 1.75, .75);
  flower([136, 742], UP - .06, 150, -1, [r0(-52), [330, 1010], [170, 930], [82, 838]], .74);
  flower([858, 668], UP + .12, 166, 1, [r0(50), [680, 1010], [850, 880], [922, 770]], .8);

  // ---- leaves
  s.reseed(6);
  const G2 = mix(GREEN, C.sap, .35);
  ivy([r0(-6), [470, 1000], [452, 860], [470, 750]], UP - .1, 170, { color: G2 });
  ivy([r0(-20), [420, 1020], [340, 900], [306, 830]], UP - .5, 175, { under: true, squash: .8 });
  ivy([r0(20), [580, 1010], [650, 900], [690, 830]], UP + .5, 190, {});
  ivy([r0(-60), [380, 1080], [280, 1030], [230, 985]], Math.PI + .02, 176, {});
  ivy([r0(60), [620, 1080], [720, 1030], [776, 985]], -.02, 182, { color: G2 });
  ivy([r0(-24), [446, 1070], [400, 1010], [388, 960]], UP - .45, 185, { color: mix(GREEN, C.olive, .25) });
  ivy([r0(28), [560, 1070], [596, 1010], [608, 950]], UP + .28, 178, { color: G2, bend: .04 });

  // ---- the seed capsule on its spring
  s.reseed(9);
  { const A = [720, 1108], B = [806, 1170], n = 5.5, ax = Math.atan2(B[1] - A[1], B[0] - A[0]), Lx = dist(A, B), R = 23;
    s.part(tube([[546, 1128], [610, 1080], [682, 1070], [735, 1090]], 9, 8), STALK, { w: 1.4 });
    const p = (t) => { const u = t / (n * 2 * Math.PI), c = go(A, ax, u * Lx); return go(go(c, ax + Math.PI / 2, -Math.cos(t) * R), ax, Math.sin(t) * 9); };
    const seg = (t0, t1) => { const t = tube(Array.from({ length: 9 }, (_, i) => p(lerp(t0, t1, i / 8))), 9, 9), o = [...t.left, ...[...t.right].reverse()]; s.at(s.z + 1); s.paperFill(o, { fill: '#e3c0a6' }); s.paint(o, STALK, { angle: ax + 1.5, inset: .4, wander: .8 }); s.at(s.z + 1); s.line(t.left, { w: 1.3, noBreak: true }); s.line(t.right, { w: 1.3, noBreak: true }); };
    for (let i = 0; i < n; i++) seg(i * 2 * Math.PI + Math.PI - .15, Math.min(n * 2 * Math.PI, (i + 1) * 2 * Math.PI) + .15);
    for (let i = 0; i < n; i++) seg(i * 2 * Math.PI - .1, i * 2 * Math.PI + Math.PI + .1);
    const c = go(B, ax, 44), cp = blob(c, 42, 39, { seed: 3 }); s.part(cp, mix(C.ochre, STALK, .55), { w: 1.7, paint: { angle: ax, wet: .8 } });
    const q = (x, y) => go(go(c, ax, x), ax + Math.PI / 2, y);
    for (const y of [-26, -9, 9, 26]) s.line(spline([q(-34, y * .5), q(0, y * 1.15), q(34, y * .45)], false, 2), { w: .8, noBreak: true });
    for (const y of [-22, -7, 9, 23]) s.part(spline([q(-40, y * .5 - 6), q(-22, y * 1.05 - 4), q(-8, y * 1.15), q(-22, y * 1.05 + 6), q(-40, y * .5 + 6)], true, 2), mix(C.sap, C.olive, .4), { w: 1.2 });
  }

  // ---- the tuber in front of everything that leaves it
  s.reseed(12);
  const cr = spline([[326, 1192], [342, 1150], [392, 1146], [440, 1124], [500, 1132], [552, 1122], [598, 1144], [650, 1146], [678, 1188], [654, 1226], [606, 1240], [572, 1266], [498, 1256], [440, 1268], [396, 1244], [348, 1236]], true, 2);
  s.part(cr, CORK, { w: 2.1, paint: { angle: .05, wet: .8, streak: 1.4 } });
  s.at(s.z + 1);
  for (let i = 0; i < 46; i++) { const u = s.rand(-1, 1), v = s.rand(-1, 1), h = Math.sqrt(1 - u * u * .92), x = T[0] + u * 152, y = T[1] + 6 + v * 56 * h, w = s.rand(8, 22), sl = -v * u * .5; s.line(spline([[x - w, y - w * sl + 3], [x, y - 2], [x + w, y + w * sl + 3]], false, 2), { w: s.rand(.7, 1.2), noBreak: true }); }
  for (let i = 0; i < 9; i++) { const x = 420 + i * 20; s.part(blob([x, 1138 + 6 * Math.abs(i - 4) * .4], 13, 10, { seed: s.sd() }), i % 2 ? '#a4684c' : STALK, { w: 1.2 }); }
  return s;
};
