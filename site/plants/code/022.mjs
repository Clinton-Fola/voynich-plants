// Eggthroat, an invented plant
//   root       a tapering tail in stacked rings, like a rattle, with fine side roots
//   stem       one fat, scaled, winding stem that has swallowed its own fruits: it bulges round each one, and a slit shows it
//   leaves     long forked tongues, alternate, on the outside of each bend, the two points curling apart
//   flower     one, facing us: blue flame petals round an open mouth, a ring of pale teeth, a red fruit halfway down the throat
//   buds       small closed hoods on thin side stalks
//   strange    it eats its own fruit
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';

const SKIN = mix(C.teal, C.olive, .3), BELLY = mix(C.ochre, C.tan, .4), LEAF = mix(C.sap, C.olive, .3), LEAF2 = mix(C.sapDeep, C.teal, .25), EGG = '#bd3f2b', BLUE = mix(C.indigo, C.ultra, .45), DARK = '#35161a', TOOTH = '#f1e6c8', TAIL = mix(C.rust, C.tan, .4);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], TAU = Math.PI * 2, H = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1050, h: 1500, seed: 22, title: 'Eggthroat' });
  const F = [520, 300];
  const spine = spline([[500, 1262], [560, 1190], [690, 1080], [660, 930], [480, 850], [345, 750], [400, 610], [560, 545], [600, 450], [530, 330]], false, 3);
  const EGGS = [[.2, 34], [.42, 30], [.6, 27], [.775, 22]];
  const half = (t) => 27 - t * 7 + EGGS.reduce((m, [e, k]) => m + k * Math.exp(-(((t - e) / .042) ** 2)), 0);

  // a leaf like a forked tongue: a ribbon that splits into two curling points
  const tongue = (pts, w, color, spread = 1) => {
    const mid = spline(pts, false, 2), L = mid.length, body = (side) => [0, .06, .2, .4, .58, .7].map((t) => { const at = along(mid, t); return go(at.p, at.a + side * H, w * (.3 + .85 * Math.sin(Math.PI * Math.min(.62, t + .06)))); });
    const f = along(mid, .74), len = Math.hypot(mid[0][0] - mid.at(-1)[0], mid[0][1] - mid.at(-1)[1]) * .42;
    const prong = (side, k) => { const p0 = go(f.p, f.a + side * H, w * .62), a = f.a + side * .3 * spread, p1 = go(p0, a, len * .45 * k), p2 = go(p1, a + side * .5, len * .4 * k), p3 = go(p2, a + side * 1.25, len * .3 * k); return { p: [p0, p1, p2, p3], a: [a, a + side * .5, a + side * 1.25] }; };
    const A = prong(-1, s.rand(.9, 1.15)), B = prong(1, s.rand(.8, 1.05)), th = [.44, .27];
    const inner = (P, side) => [go(P.p[1], P.a[0] - side * H, w * th[0] * 1.2), go(P.p[2], P.a[1] - side * H, w * th[1] * 1.1)];
    const outer = (P, side) => [go(P.p[1], P.a[0] + side * H, w * th[0] * .7), go(P.p[2], P.a[1] + side * H, w * th[1] * .6), P.p[3]];
    const outline = spline([mid[0], ...body(-1), ...outer(A, -1), ...inner(A, -1).reverse(), go(f.p, f.a, w * .55), ...inner(B, 1), ...outer(B, 1).reverse(), ...body(1).reverse()], true, 2);
    s.part({ outline, mid: mid.slice(0, Math.floor(L * .76)), angle: along(mid, .5).a }, color, { w: 1.7, paint: { wet: .5 } });
    for (const [P, sd] of [[A, -1], [B, 1]]) s.line(spline([f.p, lerp2(f.p, P.p[1], .6), P.p[1], P.p[2], lerp2(P.p[2], P.p[3], .6)], false, 2), { w: 1, noBreak: true });
    for (let i = 1; i < 12; i++) for (const side of [-1, 1]) { const at = along(mid, .05 + i * .054), r = w * (.3 + .85 * Math.sin(Math.PI * Math.min(.62, .11 + i * .054))) * .82; s.line(spline([at.p, go(go(at.p, at.a + side * H, r * .5), at.a, 8), go(go(at.p, at.a + side * H, r), at.a, 24)], false, 2), { w: .65, noBreak: true }); }
  };
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  // ---- the rattle root
  s.reseed(2);
  const tail = spline([[500, 1240], [478, 1310], [500, 1380], [560, 1420], [640, 1424]], false, 2);
  for (let i = 0; i < 11; i++) { const at = along(tail, .06 + i * .07), side = i % 2 ? 1 : -1, l = s.rand(80, 150), a = at.a + side * s.rand(.8, 1.2); s.part(root([at.p, go(at.p, a, l * .5), go(go(at.p, a, l * .55), a - side * s.rand(.3, .8), l * .5)].map(([x, y], j) => [x, Math.min(y + j * j * 16, 1478)]), 7, 1), mix(TAIL, C.tan, .5), { w: 1 }); }
  for (let i = 9; i >= 0; i--) { const at = along(tail, i * .1 + .03), w = 44 - i * 3.6, h = 27 - i * 1.3, P = (u, v) => go(go(at.p, at.a, v), at.a + H, u);
    s.part(spline([P(-w * .8, -h), P(-w * 1.02, 0), P(-w * .8, h * .8), P(0, h * 1.15), P(w * .8, h * .8), P(w, 0), P(w * .82, -h), P(0, -h * .7)], true, 2), i % 2 ? TAIL : mix(TAIL, BELLY, .5), { w: 1.6, paint: { angle: at.a + H } });
    for (const v of [.1, .5]) s.line(spline([P(-w * .8, h * v), P(0, h * (v + .3)), P(w * .8, h * v)], false, 2), { w: .7 }); }

  // ---- side stalks with closed hoods, then the leaves
  s.reseed(3);
  const at = (t) => along(spine, t);
  const bud = (t, pts, k) => { const p0 = at(t).p, sp = tube([p0, ...pts], 9, 5); s.part(sp, LEAF, { w: 1.3 }); const p = sp.spine.at(-1), a = along(sp.spine, .97).a, B = (x, y) => go(go(p, a, y * k), a + H, x * k);
    s.part(spline([B(-5, 0), B(-24, 18), B(-26, 48), B(-10, 82), B(6, 104), B(12, 78), B(25, 46), B(22, 16), B(5, 0)], true, 2), BLUE, { w: 1.5, paint: { angle: a } });
    for (const x of [-15, -5, 6, 15]) s.line(spline([B(x * .7, 14), B(x, 44), B(x * .3 + 3, 88)], false, 2), { w: .6, color: '#1b2033' });
    for (const x of [-1, 1, 0]) s.part(spline([B(x * 9 - 7, -3), B(x * 17 - 7, 18), B(x * 20, 42), B(x * 17 + 7, 18), B(x * 9 + 7, -3)], true, 2), LEAF2, { w: 1.2 }); };
  bud(.5, [[410, 850], [320, 868], [236, 826]], 1); bud(.71, [[600, 596], [710, 598], [800, 552]], .85);
  tongue([at(.05).p, [430, 1180], [320, 1172], [215, 1225]], 38, LEAF);
  tongue([at(.11).p, [690, 1200], [800, 1210], [910, 1160]], 36, LEAF2, 1.1);
  tongue([at(.3).p, [760, 900], [850, 850], [905, 750]], 36, LEAF, .9);
  tongue([at(.37).p, [450, 955], [340, 995], [215, 985]], 34, LEAF2);
  tongue([at(.55).p, [270, 725], [205, 670], [170, 585]], 34, LEAF, 1.1);
  tongue([at(.45).p, [590, 800], [680, 765], [755, 775]], 25, mix(LEAF, BELLY, .3), .9);
  tongue([at(.66).p, [330, 560], [240, 480], [205, 400]], 27, LEAF2);
  tongue([at(.83).p, [700, 480], [800, 440], [880, 440]], 27, LEAF, 1.1);

  // ---- the stem
  s.reseed(4);
  const N = 90, L = [], R = []; for (let i = 0; i <= N; i++) { const t = i / N, q = at(t), w = half(t); L.push(go(q.p, q.a - H, w)); R.push(go(q.p, q.a + H, w)); }
  s.part({ outline: [...L, ...R.reverse()], mid: spine }, SKIN, { w: 2.2, rib: false, paint: { angle: 1, wet: .5 } });
  // scales, in staggered rows that widen with the bulge
  const total = 1390, rows = 86;
  for (let r = 1; r < rows; r++) { const t = r / rows, q = at(t), w = half(t), n = 5; if (t > .95) break;
    for (let i = 0; i < n; i++) { const u = ((i + (r % 2 ? .5 : 0)) / (n - .5)) * 2 - 1, d = .19, X = (v, k) => go(go(q.p, q.a + H, Math.max(-.87, Math.min(.87, v)) * w), q.a, k); if (u > 1) continue;
      s.line(spline([X(u - d, 0), X(u - d * .7, 9), X(u, 14), X(u + d * .7, 9), X(u + d, 0)], false, 2), { w: .75, noBreak: true, wob: .3 }); } }
  // the slits, with the fruit inside
  EGGS.forEach(([t, k], i) => { const q = at(t), w = half(t), P = (u, v) => go(go(q.p, q.a, v), q.a + H, u), l = w * 1.2, m = w * .55;
    const lens = (g) => spline([P(0, -l * g), P(-m * g * .8, -l * .5 * g), P(-m * g, 0), P(-m * g * .8, l * .5 * g), P(0, l * g), P(m * g * .8, l * .5 * g), P(m * g, 0), P(m * g * .8, -l * .5 * g)], true, 2);
    s.part(lens(1.16), BELLY, { w: 1.7, paint: { angle: q.a } }); s.part(lens(.92), DARK, { w: 1.4, paint: { angle: q.a, wet: .2 } });
    const e = blob(q.p, w * .74, w * .44, { rotA: q.a, seed: i + 2 }); s.part(e, EGG, { w: 1.5, paint: { angle: q.a, wet: .6 } });
    s.paint(blob(P(-w * .16, -w * .22), w * .26, w * .12, { rotA: q.a, seed: i }), shade(EGG, .4), { angle: q.a });
    for (let j = 0; j < 9; j++) s.dots([P(s.rand(-.3, .3) * w, s.rand(-.5, .6) * w)], { r: 1.7 });
    for (let j = 0; j < 7; j++) for (const sd of [-1, 1]) { const v = (j / 6 * 2 - 1) * .72, g = Math.cos(v * 1.45) * m * 1.0; s.line([P(sd * g * .98, v * l), P(sd * (g + 5) * 1.12, v * l * 1.04)], { w: .8, noBreak: true }); } });

  // a collar of small husks where the stem meets the root
  for (const [d, l] of [[-34, 52], [34, 56], [-17, 66], [18, 62], [0, 58]]) { const q = at(.012), a = q.a - .12, b = go(go([496, 1262], a + H, d), a, -16); s.part(form([[0, .24], [.3, .3], [.7, .2], [1, 0], [.7, -.2], [.3, -.3], [0, -.24]], b, go(b, a + d * .006, l + 14), { seed: s.sd() }), d % 2 ? BELLY : mix(TAIL, BELLY, .25), { w: 1.4 }); }

  // ---- the flower
  s.reseed(6);
  const FLAME = [[0, .09], [.2, .17], [.42, .2], [.6, .13], [.78, .1], [1, .03], [.84, -.05], [.68, -.09], [.5, -.18], [.24, -.18], [0, -.09]];
  const flames = (n, R0, off, col, wide) => { for (let i = 0; i < n; i++) { const a = off + i / n * TAU + s.rand(-.06, .06), r = R0 * s.rand(.92, 1.08), b = go(F, a, 70), t = go(F, a, r), fm = s.part(form(FLAME, b, t, { wide: wide, bend: s.rand(-.08, .08), flip: i % 3 === 0, seed: s.sd() }), col, { w: 1.7, rib: false, paint: { wet: .6 } });
    if (col === BLUE) s.paint(form(FLAME, b, go(F, a, 70 + (r - 70) * .5), { wide: wide * 1.25, seed: 1 }).outline, C.ochre, { angle: a, wet: .3 });
    for (const u of [-.6, -.25, .1, .45]) { const q = [.08, .35, .72].map((d) => { const m = along(fm.mid, d); return go(m.p, m.a + H, u * (r - 70) * .16 * wide * (1 - d * .7)); }); s.line(spline(q, false, 2), { w: .65, noBreak: true, color: '#1b2033' }); } } };
  flames(11, 214, .14, LEAF2, .95); flames(11, 232, -.14, BLUE, 1.35);
  const ringPts = (rx, ry, n, amp) => spline(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 1 + (i % 2 ? amp : -amp); return [F[0] + Math.cos(a) * rx * k, F[1] + Math.sin(a) * ry * k]; }), true, 2);
  s.part(ringPts(108, 100, 26, .035), BELLY, { w: 1.9 });
  for (let i = 0; i < 52; i++) { const a = i / 52 * TAU; s.line([[F[0] + Math.cos(a) * 88, F[1] + Math.sin(a) * 82], [F[0] + Math.cos(a) * (i % 2 ? 98 : 103), F[1] + Math.sin(a) * (i % 2 ? 91 : 96)]], { w: .7, noBreak: true }); }
  s.part(blob(F, 86, 79, { seed: 3 }), DARK, { w: 1.8, paint: { wet: .2 } });
  s.part(blob([F[0] + 2, F[1] + 8], 50, 57, { seed: 8, rotA: .15 }), EGG, { w: 1.8, paint: { angle: 1.3, wet: .6 } });
  s.paint(blob([F[0] - 15, F[1] - 14], 13, 22, { seed: 1, rotA: .3 }), shade(EGG, .4), { angle: 1.4 });
  for (let i = 0; i < 26; i++) { const a = s.rand(0, TAU), r = Math.sqrt(s.rand(0, 1)); s.dots([[F[0] + 2 + Math.cos(a) * 42 * r, F[1] + 8 + Math.sin(a) * 48 * r]], { r: 1.9 }); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1, l = (i % 2 ? 26 : 36) * s.rand(.92, 1.1), o = (d, r) => [F[0] + Math.cos(a + d) * r * 1.05, F[1] + Math.sin(a + d) * r * .97]; s.part(spline([o(-.13, 86), o(-.07, 86 - l * .55), o(.03, 86 - l), o(.1, 86 - l * .5), o(.13, 86), o(0, 90)], true, 1.5), TOOTH, { w: 1.3, paper: '#fbf6e8', paint: { wet: .1, streak: .3 } }); }
  return s;
};
