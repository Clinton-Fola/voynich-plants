// Venus flytrap (Dionaea muscipula)
//   roots    a short, white, bulb-like underground stem with a few dark thin roots
//   leaves   four to seven in a flat rosette. Each has a leafy, heart-shaped stalk, pinched to nothing where the trap starts
//   trap     two rounded lobes hinged on the midrib, red inside, green at the margin, a comb of stiff bristles on each rim,
//            three trigger hairs on each lobe. Shut traps lace their bristles together
//   flower   one tall bare stalk with a flat-topped cluster; each flower has 5 white petals with fine green veins, 5 green sepals,
//            10 to 15 stamens
//   colours  yellow-green, madder red, white
//   tells    the toothed red traps, the winged stalks, the white flowers held far above them
import { Sheet, C, tube, root, blob, spline, along, form, mix, shade } from 'voynich-plants';

const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], Q = Math.PI / 2, D = Math.PI / 180;
const GREEN = mix(C.sap, C.olive, .3), LIME = mix(C.sap, '#c9bd5a', .4), RED = '#b4372f', STEM = mix(C.sap, C.olive, .45), FLY = '#2b2a33';
// a leaf stalk with wings that broaden toward the trap, then stop in two round shoulders
const WING = [[0, .055], [.2, .05], [.42, .1], [.64, .2], [.84, .27], [.96, .2], [1, .03], [1, -.03], [.95, -.2], [.82, -.26], [.62, -.18], [.4, -.09], [.2, -.05], [0, -.055]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 27, title: 'Venus flytrap' });

  const wing = (p, a, L, bend, color, wide = 1) => {
    const e = go(p, a, L), f = s.part(form(WING, p, e, { bend, wide, seed: s.sd() }), color, { w: 1.8, rib: false, paint: { wet: .5 } });
    s.line(f.mid, { w: 1.6, noBreak: true });
    for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const t = .38 + i * .08, q = along(f.mid, t), l = L * wide * Math.max(.02, .235 * Math.sin(Math.PI * Math.min(.5, (t - .22) * .8))) * (t > .8 ? .8 : 1), b = q.a + sd * .85;
      s.line(spline([q.p, go(q.p, b, l * .6), go(q.p, b - sd * .22, l)], false, 2), { w: .7, noBreak: true }); }
    return { end: f.mid.at(-1), a: along(f.mid, .97).a };
  };

  // local frame of a trap: x along the hinge from the leaf stalk, y out to one side
  const frame = (p, a, L) => (x, y) => go(go(p, a, x * L), a + Q, y * L);
  const comb = (P, rim, sd, n, len, lean = 0) => { // one spiky shape, drawn behind the lobe
    const pts = [], m = spline(rim, false, 1.5); let prev;
    for (let i = 0; i < n; i++) { const t = .05 + .9 * i / (n - 1), q = along(m, t), out = q.a + sd * Q, l = len * (.72 + .42 * Math.sin(Math.PI * t)) * s.rand(.9, 1.08);
      const b1 = along(m, t - .017).p, b2 = along(m, t + .017).p, k = out + (t - .5) * -.3 * sd + lean, tip = go(q.p, k, l), md = go(q.p, k - .05, l * .55);
      pts.push(go(b1, out, -5), go(b1, k, l * .25), go(md, q.a, -1.5), go(tip, q.a, -.7), go(tip, q.a, .7), go(md, q.a, 1.6), go(b2, k, l * .25), go(b2, out, -5)); }
    const back = []; for (let i = 0; i <= 10; i++) { const q = along(m, .95 - i * .09); back.push(go(q.p, q.a + sd * Q, -14)); }
    s.part([...pts, ...back], LIME, { w: 1.15, paint: { inset: .3, wander: .5 } });
  };
  const RIM = [[.02, .0], [-.07, .2], [-.05, .48], [.12, .78], [.36, .94], [.62, .95], [.87, .8], [1.05, .5], [1.07, .22], [.98, 0]];

  // open: both lobes seen from inside. wa and wb are how far each is spread
  const open = (p, a, L, wa, wb) => {
    const P = frame(p, a, L), lobes = [[-1, wa], [1, wb]]; if (wa > wb) lobes.reverse();
    for (const [sd, w] of lobes) {
      const rim = RIM.map(([x, y]) => P(x + s.rand(-.008, .008), sd * y * w)); comb(P, rim, sd, 17, L * .3);
      const L1 = spline(rim, false, 2); s.part([...L1, P(.75, 0), P(.5, sd * -.008), P(.25, 0)], LIME, { w: 1.9, paint: { angle: a + Q, wet: .3 } });
      const k = (f, g) => spline(RIM.map(([x, y]) => P(.5 + (x - .5) * f, sd * (y * w * g + .012))), true, 2);
      s.paint(k(.9, .87), RED, { angle: a + sd * Q, wet: .7, streak: 1.3, wander: 2 });
      s.paint(k(.72, .42), shade(RED, -.28), { angle: a + sd * Q, wet: .5, wander: 3 });
      s.at(s.z + 1);
      for (let i = 0; i < 9; i++) { const x = .1 + i * .1, sp = .5 + (x - .5) * 1.12, h = w * .86 * Math.pow(Math.sin(Math.PI * (.08 + .84 * (i + .5) / 9)), .55); s.line(spline([P(x, sd * .05), P((x + sp) / 2, sd * h * .5), P(sp, sd * h * s.rand(.84, .95))], false, 2), { w: .65, noBreak: true, color: '#5d1a1c' }); }
      for (const [x, y] of [[.32, .42], [.68, .42], [.5, .62]]) { const b = P(x, sd * y * w); s.line([b, go(b, a + sd * Q * .6 - .3, L * .1)], { w: 1.7, noBreak: true, color: '#1f1512' }); s.dots([b], { r: 2.2, op: 1 }); }
    }
    s.part(tube([P(-.05, 0), P(.3, .008), P(.7, -.008), P(1.0, 0)], L * .07, L * .035), GREEN, { w: 1.3 });
    return P;
  };
  // half shut: the near lobe seen from outside, the red inside of the far lobe showing above it
  const half = (p, a, L, sd, gape) => {
    const P = frame(p, a, L), far = RIM.map(([x, y]) => P(x + gape * .1, sd * y * (.92 + gape * .1))), near = RIM.map(([x, y]) => P(x, sd * y * (.78 - gape * .25)));
    comb(P, far, sd, 15, L * .28); s.part([...spline(far, false, 2), P(.5, 0)], LIME, { w: 1.8, paint: { angle: a + Q } });
    s.paint(spline(RIM.map(([x, y]) => P(.5 + (x - .5) * .88 + gape * .1, sd * (.02 + y * .86))), true, 2), RED, { angle: a + sd * Q, wet: .7, streak: 1.3 });
    s.at(s.z + 1); for (let i = 0; i < 8; i++) { const x = .14 + i * .1; s.line([P(x, sd * .5), P(.5 + (x - .5) * 1.12 + gape * .1, sd * .8 * Math.pow(Math.sin(Math.PI * (.12 + i * .108)), .4))], { w: .65, noBreak: true, color: '#5d1a1c' }); }
    comb(P, near, sd, 15, L * .27); shell(P, near, sd, a, L, .78 - gape * .25);
  };
  const shell = (P, rim, sd, a, L, w) => {
    s.part([...spline(rim, false, 2), P(.75, -.02 * sd), P(.5, -.035 * sd), P(.25, -.02 * sd)], GREEN, { w: 1.9, paint: { angle: a + Q, wet: .6 } });
    for (let i = 0; i < 10; i++) { const x = .09 + i * .092, h = w * .86 * Math.pow(Math.sin(Math.PI * (.08 + .84 * (i + .5) / 10)), .5); s.line(spline([P(x, sd * .02), P(.5 + (x - .5) * 1.08, sd * h * .5), P(.5 + (x - .5) * 1.13, sd * h)], false, 2), { w: .7, noBreak: true }); }
    s.line(spline(RIM.map(([x, y]) => P(.5 + (x - .5) * .92, sd * y * w * .92)).slice(1, -1), false, 2), { w: .8, noBreak: true });
  };
  // shut: one lobe from outside, bristles from both rims laced across each other
  const shut = (p, a, L, sd) => {
    const P = frame(p, a, L), w = .62, rim = RIM.map(([x, y]) => P(x, sd * y * w)); comb(P, rim, sd, 15, L * .26, .42); comb(P, rim, sd, 15, L * .26, -.42); shell(P, rim, sd, a, L, w);
  };

  const flower = (c, R, turn, sq, from) => {
    const T = (a, l) => { const x = Math.cos(a) * l, y = Math.sin(a) * l * sq, k = turn; return [c[0] + x * Math.cos(k) - y * Math.sin(k), c[1] + x * Math.sin(k) + y * Math.cos(k)]; };
    for (let i = 0; i < 5; i++) { const a = from + (i + .5) * 72 * D; s.part(spline([T(a - .5, R * .2), T(a - .2, R * .55), T(a, R * .74), T(a + .2, R * .55), T(a + .5, R * .2)], true, 1.5), GREEN, { w: 1.2 }); }
    for (const i of [0, 2, 4, 1, 3]) { const a = from + i * 72 * D + s.rand(-.06, .06), r = R * s.rand(.94, 1.06), o = [[.1, -.6], [.4, -.5], [.7, -.56], [.93, -.42], [1.02, -.16], [.98, .02], [1.03, .18], [.92, .44], [.7, .57], [.4, .5], [.1, .6]].map(([l, u]) => T(a + u, r * l));
      s.part(spline(o, true, 1.5), '#f3eedd', { w: 1.5, paper: '#fdf9ec', paint: { angle: a, wet: .1, streak: .3 } });
      for (const u of [-.38, -.2, 0, .2, .38]) s.line(spline([T(a + u * .7, r * .2), T(a + u * .95, r * .55), T(a + u * 1.05, r * s.rand(.76, .9))], false, 2), { w: .7, noBreak: true, color: '#7d8a4c' }); }
    s.at(s.z + 1);
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + s.rand(-.1, .1), e = T(a, R * s.rand(.34, .48)); s.line([T(a, R * .06), e], { w: 1, noBreak: true }); s.dots([e, [e[0] + 2, e[1] + 1]], { r: 5.5, gap: 1.5, color: '#c08c26', op: 1 }); }
    s.part(blob(c, R * .15, R * .14 * Math.max(sq, .8), { seed: s.sd() }), LIME, { w: 1.3 }); for (let i = 0; i < 6; i++) s.line([c, T(i * 1.05, R * .12)], { w: .8, noBreak: true });
  };
  const bud = (p, a, L) => { s.part(spline([p, go(go(p, a, L * .45), a - Q, L * .33), go(p, a, L), go(go(p, a, L * .45), a + Q, L * .33)], true, 1.5), '#ece6d2', { w: 1.4, paper: '#fdf9ec' });
    for (const u of [-.32, .32, 0]) s.part(spline([go(p, a, -2), go(go(p, a, L * .4), a + u * 3, L * .24), go(p, a + u * .6, L * (u ? .74 : .84)), go(go(p, a, L * .3), a + u * 3 + Q * (u >= 0 ? 1 : -1), L * .13)], true, 1.5), GREEN, { w: 1.1 }); };

  // ---- roots and the bulb-like stem
  const O = [500, 985], ROOT = '#6b513c';
  s.reseed(2);
  for (const p of [[[494, 1078], [420, 1160], [380, 1240], [318, 1290]], [[496, 1100], [456, 1210], [446, 1300], [408, 1362]], [[500, 1120], [506, 1230], [488, 1300], [506, 1374]], [[504, 1100], [550, 1206], [552, 1290], [600, 1354]], [[506, 1078], [576, 1150], [622, 1236], [690, 1280]]]) { const r = s.part(root(p, 13, 2), ROOT, { w: 1.3 }); s.hatch(r.spine.slice(0, -20), 4, { w: .6, gap: 8 }); }
  s.reseed(5);
  // overlapping white leaf bases make the bulb
  for (const [x, w, h] of [[-34, 20, 140], [36, 20, 136], [-18, 22, 160], [20, 22, 158], [0, 24, 176]]) { const o = spline([[500 + x * .9 - w, 975], [500 + x * 1.1 - w * 1.15, 975 + h * .55], [500 + x * .45 - 6, 975 + h], [500 + x * .45 + 6, 975 + h], [500 + x * 1.1 + w * 1.15, 975 + h * .55], [500 + x * .9 + w, 975]], true, 2);
    s.part(o, '#e6dab4', { w: 1.6, paper: '#fbf4de', paint: { angle: Q, wet: .3 } }); for (const u of [-.45, 0, .45]) s.line(spline([[500 + x * .9 + u * w, 1010], [500 + x * 1.1 + u * w * 1.2, 975 + h * .55], [500 + x * .5 + u * 9, 975 + h * .88]], false, 2), { w: .7 }); }

  // ---- the leaves that lie behind
  s.reseed(11);
  const leafAt = (deg, L, bend, color, wide, tr) => { const w = wing(go(O, deg * D, 14), deg * D, L, bend, color, wide); tr(go(w.end, w.a, -3), w.a); };
  leafAt(-122, 215, .06, GREEN, .95, (p, a) => open(p, a - .1, 142, .52, .72));
  leafAt(-55, 225, -.07, LIME, .95, (p, a) => half(p, a + .15, 150, 1, .35));
  // ---- the flower stalk
  const scape = tube([[500, 985], [508, 800], [494, 620], [506, 440]], 15, 10), T = [506, 446];
  const fl = [[[306, 352], 92, -.35, .84, -1.7], [[690, 290], 94, .35, .84, -1.4], [[500, 196], 104, 0, .96, -1.57]];
  for (const [c] of fl) s.part(tube([T, [(T[0] + c[0]) / 2 + (c[0] - T[0]) * .16, (T[1] + c[1]) / 2 + 22], c], 7, 5), STEM, { w: 1.3 });
  for (const [e, a, l] of [[[420, 432], -2.5, 44], [[600, 430], -.55, 48]]) { s.part(tube([T, [(T[0] + e[0]) / 2, 446], e], 6, 4), STEM, { w: 1.2 }); bud(e, a, l); }
  s.part(scape, STEM, { w: 1.6 }); { const pts = scape.spine.filter((_, i) => i % 12 === 0).map((p) => [p[0] + 2, p[1]]); s.line(pts, { w: .7 }); }
  for (const a of [-2.7, -.45, -1.9, -1.15]) s.part(form([[0, .1], [.5, .2], [1, 0], [.5, -.2], [0, -.1]], [T[0], T[1] + 6], go(T, a, 32), { seed: s.sd() }), GREEN, { w: 1.2 });
  s.reseed(40); for (const [c, R, k, q, f] of fl) flower(c, R, k, q, f);

  // ---- side and front leaves
  s.reseed(17);
  leafAt(-168, 215, -.06, LIME, 1, (p, a) => half(p, a - .05, 150, 1, .3));
  leafAt(-10, 215, .06, GREEN, 1, (p, a) => { const P = open(p, a - .05, 148, .74, .6);
    // a fly has landed on it
    const c = P(.56, .3); s.at(s.z + 1); for (const [dx, dy] of [[-15, -13], [0, -18], [15, -13], [-15, 13], [0, 18], [15, 13]]) s.line([c, [c[0] + dx * .7, c[1] + dy], [c[0] + dx * 1.2, c[1] + dy * 1.25]], { w: 1.2, noBreak: true });
    s.part(blob(c, 15, 9, { seed: 3 }), FLY, { w: 1.3 }); s.part(blob([c[0] + 15, c[1]], 6.5, 6.5, { seed: 4 }), RED, { w: 1.2 });
    for (const k of [-.45, .45]) { const w = go(c, Math.PI + k, 26); s.part(spline([[c[0] + 4, c[1]], go(go(c, Math.PI + k, 14), Math.PI + k - Q, 6), w, go(go(c, Math.PI + k, 14), Math.PI + k + Q, 6)], true, 1), '#cfcdb8', { w: 1 }); } });
  leafAt(148, 200, .07, GREEN, 1.05, (p, a) => open(p, a + .05, 146, .56, .7));
  leafAt(33, 205, -.06, LIME, 1.05, (p, a) => shut(p, a - .1, 150, -1));
  // a young leaf, its trap still folded, covers the heart of the rosette
  { const w = wing([504, 1012], -80 * D, 110, .05, LIME, .9); shut(go(w.end, w.a, -3), w.a + .1, 62, 1); }
  // short leaf bases close over the middle
  for (const [x, a, l] of [[482, -2.3, 54], [522, -.8, 56], [502, -1.65, 50]]) { const f = s.part(form([[0, .16], [.3, .3], [.65, .25], [1, 0], [.65, -.25], [.3, -.3], [0, -.16]], [x, 1032], go([x, 1032], a, l), { seed: s.sd() }), mix(LIME, '#e6dab4', .35), { w: 1.4, rib: false }); s.line(f.mid.slice(4, -8), { w: .7, noBreak: true }); }
  return s;
};
