// Sacred lotus (Nelumbo nucifera)
//   roots      a creeping rhizome in swollen links like sausages, pinched at each joint; air holes in the cut end; roots at the joints
//   stem       no upright stem. Each leaf and flower stands on its own tall stiff stalk from a joint, rough with small prickles
//   leaves     round, held above the water, NO slit: the stalk joins in the middle underneath. Wavy rim, veins raying out and forking; often cupped
//   flower     one per stalk, large, about 20 broad cupped pink petals, paler at the base; a flat-topped yellow cone in the middle, set with
//              little pits, inside a thick fringe of yellow stamens
//   buds       fat, pointed, deep pink
//   fruit      the cone grows into a brown funnel like a watering-can rose, a seed loose in each hole, nodding when ripe
//   recognise  the pitted seed cone, slitless cupped leaves on tall prickly stalks, linked rhizome with holes
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.teal, C.sap, .35), DEEP = mix(C.sapDeep, C.tealDeep, .4), PALE = mix(C.sap, '#d9d3b9', .5), STALK = mix(C.sap, C.olive, .45), PINK = '#c9566b', BLUSH = '#ecc9bf', GOLD = '#dba62e', POD = mix(C.rust, C.olive, .35), MUD = mix(C.tan, '#e6d3a8', .35);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], TAU = Math.PI * 2, H = Math.PI / 2;
const PETAL = [[0, .06], [.12, .15], [.32, .27], [.55, .31], [.77, .24], [.91, .1], [1.02, 0], [.92, -.09], [.78, -.22], [.56, -.3], [.32, -.28], [.12, -.16], [0, -.06]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1050, h: 1480, seed: 23, title: 'Lotus' });
  const stalk = (pts, w0, w1, col = STALK) => { const t = s.part(tube(pts, w0, w1), col, { w: 1.5 }), n = t.spine.length;
    for (let d = .04; d < .95; d += .021) { const at = along(t.spine, d + s.rand(-.006, .006)), w = lerp(w0, w1, d) / 2, sd = s.rand(-1, 1) > 0 ? 1 : -1, b = go(at.p, at.a + sd * H, w - .5); s.line([b, go(b, at.a + sd * 1.1, 6.5)], { w: 1.1, noBreak: true, wob: .1 }); if (s.rand(0, 1) > .4) s.dots([go(at.p, at.a + H, s.rand(-.3, .3) * w)], { r: 1.2 }); }
    return t; };
  const veins = (map, n, reach = .93, split = .55, skip = () => false) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + s.rand(-.04, .04), k = split + s.rand(-.06, .06); if (skip(a)) continue;
    s.line(spline([map(a, .09), map(a + s.rand(-.04, .04), .32), map(a, k)], false, 2), { w: 1.05, noBreak: true });
    for (const d of [-1, 1]) s.line(spline([map(a, k), map(a + d * .055, k + .17), map(a + d * .1, reach - s.rand(0, .07))], false, 2), { w: .7, noBreak: true }); } };
  const rim = (seed, amp) => (a) => 1 + amp * Math.sin(a * 6 + seed) + amp * .7 * Math.sin(a * 11 + seed * 2.3);
  const ell = (c, rx, ry, turn) => (a, r, dy = 0) => { const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r + dy; return [c[0] + x * Math.cos(turn) - y * Math.sin(turn), c[1] + x * Math.sin(turn) + y * Math.cos(turn)]; };
  const ringOf = (map, w, n = 34) => spline(Array.from({ length: n }, (_, i) => map(i / n * TAU, w(i / n * TAU))), true, 3);

  // a leaf looked down on: a whole round plate, no slit
  const plate = (c, rx, ry, turn, color) => { const m = ell(c, rx, ry, turn), mid = (a, r) => m(a, r * w(a), -ry * .1 * (1 - r)), w = rim(s.rand(0, 6), .032);
    s.part(ringOf(m, w), color, { w: 2, paint: { angle: turn + .15, streak: 1.3, wet: .5 } }); veins(mid, 19);
    s.part(ringOf((a, r) => { const q = m(0, 0, -ry * .1); return [q[0] + Math.cos(a) * 11 * r, q[1] + Math.sin(a) * 8 * r]; }, () => 1, 10), PALE, { w: 1.2 }); };
  // a young leaf cupped like a bowl, seen from the side: pale underside, dark inside
  const bowl = (c, rx, ry, depth, turn, inside, outside) => { const m = ell(c, rx, ry, turn), w = rim(s.rand(0, 6), .04), foot = m(H, 0, depth);
    const under = [m(Math.PI, w(Math.PI))]; for (const [x, y] of [[-.86, .52], [-.5, .84], [-.1, .99], [.1, .99], [.5, .84], [.86, .52]]) under.push(m(0, 0, 0).map((v, i) => v + (i ? x * rx * Math.sin(turn) + y * depth * Math.cos(turn) : x * rx * Math.cos(turn) - y * depth * Math.sin(turn)))); under.push(m(0, w(0)), m(-.6, .7), m(-H, .6), m(-2.5, .7));
    s.part(spline(under, true, 3), outside, { w: 2, paint: { angle: turn + .1, wet: .6 } });
    for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12, t = m(a, w(a)), b = foot; s.line(spline([[lerp(t[0], b[0], .97), lerp(t[1], b[1], .97)], [lerp(t[0], b[0], .5) + (t[0] - b[0]) * .16, lerp(t[1], b[1], .42)], t], false, 2), { w: .8, noBreak: true }); }
    s.part(ringOf(m, w), inside, { w: 2, paint: { angle: turn, wet: .6 } }); veins((a, r) => m(a, r * w(a), ry * .3 * (1 - r)), 15, .92, .5); s.dots([m(0, 0, ry * .3)], { r: 4 }); };
  // an old leaf hanging over its stalk like an umbrella
  const umbrella = (c, rx, h, turn, color) => { const T = (x, y) => [c[0] + x * Math.cos(turn) - y * Math.sin(turn), c[1] + x * Math.sin(turn) + y * Math.cos(turn)];
    const hem = Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return T(u * rx * -1, h * (.86 + .16 * Math.cos(u * 1.4)) + (i % 2 ? 13 : -9) * (1 - .4 * Math.abs(u)) + s.rand(-4, 4)); });
    s.part(spline([T(-rx * .93, h * .55), T(-rx * .64, h * .16), T(-rx * .2, -4), T(0, 8), T(rx * .22, -6), T(rx * .66, h * .14), T(rx * .95, h * .52), ...hem], true, 3), color, { w: 2, paint: { angle: turn + 1.2, streak: 1.4, wet: .6 } });
    hem.forEach((q, i) => { const top = T(0, 14), u = 1 - i / 6; const p = T(u * rx * .62, h * (.12 + .28 * u * u)); if (i === 0 || i === 12) return; s.line(spline([top, p, [lerp(p[0], q[0], .62), lerp(p[1], q[1], .62)]], false, 2), { w: 1.05, noBreak: true }); for (const d of [-9, 10]) s.line([[lerp(p[0], q[0], .6), lerp(p[1], q[1], .6)], [lerp(p[0], q[0], .92) + d, lerp(p[1], q[1], .92)]], { w: .7, noBreak: true }); });
    s.dots([T(0, 14)], { r: 4.5 }); };

  // ---- roots at the joints, then all the stalks
  s.reseed(2);
  const J = [[352, 1322], [642, 1326]];
  for (const j of J) for (let i = 0; i < 9; i++) { const x = j[0] + (i - 4) * 5, d = s.rand(66, 116); s.part(root([[x, j[1]], [x + (i - 4) * 7, j[1] + d * .5], [x + (i - 4) * 12 + s.rand(-12, 12), j[1] + d + 12]], 7, 1), mix(C.tan, C.rust, .2), { w: 1 }); }
  s.reseed(3);
  const A = J[0], B = J[1];
  stalk([[A[0] - 12, A[1]], [280, 1130], [176, 860], [200, 600]], 15, 11);
  stalk([[B[0] + 8, B[1]], [740, 1120], [800, 860], [806, 640]], 16, 12);
  stalk([[A[0] + 4, A[1]], [330, 1180], [262, 1060], [258, 930]], 15, 12);
  stalk([[B[0] + 20, B[1]], [770, 1220], [852, 1110], [850, 990]], 15, 11);
  const bs = stalk([[A[0] + 14, A[1]], [404, 1060], [352, 700], [330, 480], [236, 330]], 14, 9);
  const ps = stalk([[B[0] - 4, B[1]], [650, 1040], [720, 700], [726, 400], [768, 176], [836, 138], [880, 176]], 15, 10, mix(STALK, C.rust, .25));
  stalk([[B[0] - 18, B[1]], [570, 1080], [540, 760], [530, 430]], 19, 15);

  // ---- leaves
  s.reseed(4);
  plate([196, 590], 172, 120, -.14, GREEN);
  bowl([820, 520], 178, 58, 142, .1, DEEP, PALE);
  umbrella([254, 830], 196, 168, -.05, mix(GREEN, C.olive, .45));
  plate([836, 940], 176, 116, .12, DEEP);
  { // a young leaf still rolled into two scrolls, on a short stalk
    const t = stalk([[A[0] + 24, A[1]], [466, 1220], [488, 1100]], 11, 8), p = t.spine.at(-1);
    for (const [y, col] of [[-10, GREEN], [8, PALE]]) { const o = spline([[p[0] - 70, p[1] + y + 8], [p[0] - 40, p[1] + y - 13], [p[0] + 36, p[1] + y - 15], [p[0] + 66, p[1] + y - 8], [p[0] + 40, p[1] + y + 13], [p[0] - 34, p[1] + y + 14]], true, 2); s.part(o, col, { w: 1.6, paint: { angle: 0 } }); for (const k of [-5, 3]) s.line(spline([[p[0] - 50, p[1] + y + k + 3], [p[0], p[1] + y + k - 2], [p[0] + 46, p[1] + y + k - 4]], false, 2), { w: .7 }); } }

  // ---- petals: a pale base that flushes pink to the tip
  const petal = (b, t, { wide = 1, bend = 0, back = false } = {}) => {
    const a = Math.atan2(t[1] - b[1], t[0] - b[0]), L = Math.hypot(t[0] - b[0], t[1] - b[1]);
    const f = s.part(form(PETAL, b, t, { wide, bend, seed: s.sd() }), BLUSH, { w: 1.7, rib: false, paper: '#fdf3e8', paint: { angle: a, wet: .2, streak: .6 } });
    const u = (p) => ((p[0] - b[0]) * Math.cos(a) + (p[1] - b[1]) * Math.sin(a)) / L;
    for (const [k, col] of [[back ? .3 : .42, mix(PINK, BLUSH, .5)], [back ? .52 : .66, PINK]]) { const tip = f.outline.filter((p) => u(p) > k), e0 = tip.at(-1), e1 = tip[0], edge = Array.from({ length: 13 }, (_, j) => { const d = (j + 1) / 14; return go([lerp(e0[0], e1[0], d), lerp(e0[1], e1[1], d)], a, L * (.1 * Math.sin(Math.PI * d) + (j % 2 ? .035 : -.045))); }); s.paint([...tip, ...edge], col, { angle: a, wet: .5, streak: 1.4 }); }
    for (const v of [-.72, -.45, -.2, .04, .28, .52, .74]) { const q = [.08, .35, .65, .9 - Math.abs(v) * .16].map((d) => { const m = along(f.mid, d); return go(m.p, m.a + H, v * L * .29 * wide * Math.sin(Math.PI * Math.min(.94, .12 + d * .8))); }); s.line(spline(q, false, 2), { w: .6, noBreak: true, color: '#7c2d3c' }); }
  };

  // ---- the bud
  { const p = bs.spine.at(-1), a = -2.0; s.reseed(6); petal(p, go(p, a - .16, 150), { wide: 1.05, back: true }); petal(p, go(p, a + .2, 146), { wide: 1.0, back: true }); petal(p, go(p, a + .02, 166), { wide: 1.12, back: true });
    for (const d of [-.62, .62]) s.part(form(PETAL, p, go(p, a + d, 48), { wide: 1.1 }), PALE, { w: 1.3 }); }

  // ---- the ripe seed head, nodding
  { const p = ps.spine.at(-1), a = 1.12, k = 1.12, P = (x, y) => go(go(p, a, y * k), a + H, x * k);
    s.part(spline([P(-7, -4), P(-16, 24), P(-42, 66), P(-76, 100), P(0, 122), P(76, 100), P(44, 66), P(17, 24), P(7, -4)], true, 2), POD, { w: 1.9, paint: { angle: a, wet: .7 } });
    for (let i = -4; i <= 4; i++) s.line(spline([P(i * 1.4, 4), P(i * 4.2, 30), P(i * 11, 66), P(i * 16, 98)], false, 2), { w: .8 });
    const face = spline(Array.from({ length: 18 }, (_, i) => { const u = i / 18 * TAU, w = i % 2 ? 1.03 : .97; return P(Math.cos(u) * 80 * w, 106 + Math.sin(u) * 31 * w); }), true, 2); s.part(face, mix(POD, C.ochre, .5), { w: 1.9, paint: { angle: a + H } });
    for (const [x, y] of [[-52, -4], [-28, -15], [0, -19], [29, -14], [53, -3], [-32, 6], [-3, 1], [27, 7], [-12, 19], [14, 20]]) { const q = P(x, 106 + y); s.part(blob(q, 11.5, 7.5, { rotA: a + H, seed: x + 60 }), '#e8d6a6', { w: 1.2 }); s.part(blob(q, 6.5, 5, { rotA: a, seed: y + 30 }), '#4a3426', { w: 1 }); } }

  // ---- the rhizome, over the stalk ends
  s.reseed(8);
  const link = (x0, x1, y0, y1, r) => { const L = x1 - x0, Y = (u) => lerp(y0, y1, u), o = spline([[x0, Y(0) - 15], [x0 + L * .14, Y(.14) - r * .88], [x0 + L * .5, Y(.5) - r], [x0 + L * .86, Y(.86) - r * .9], [x1, Y(1) - 15], [x1, Y(1) + 15], [x0 + L * .84, Y(.84) + r * .9], [x0 + L * .48, Y(.48) + r * 1.04], [x0 + L * .15, Y(.15) + r * .9], [x0, Y(0) + 15]], true, 3); s.part(o, MUD, { w: 2, paint: { wet: .6, angle: .05 } });
    for (const v of [-.55, -.2, .25, .6]) s.line(spline([[x0 + L * .12, Y(.12) + v * r * .7], [x0 + L * .5, Y(.5) + v * r], [x0 + L * .88, Y(.88) + v * r * .7]], false, 3), { w: .6 }); for (let i = 0; i < 12; i++) { const u = s.rand(.14, .84), v = s.rand(-.65, .65) * r; s.line([[x0 + L * u, Y(u) + v], [x0 + L * u + 9, Y(u) + v + 1]], { w: .9 }); } };
  link(116, 352, 1306, 1322, 45); link(352, 642, 1322, 1326, 49); link(642, 868, 1326, 1300, 41);
  s.part(blob([124, 1306], 21, 37, { seed: 3 }), '#ecdcb8', { w: 1.8 }); for (let i = 0; i < 7; i++) { const u = i / 7 * TAU; s.part(blob([124 + Math.cos(u) * 11.5, 1306 + Math.sin(u) * 22], 3.6, 6, { seed: i }), '#4a3426', { w: .9 }); } s.dots([[124, 1306]], { r: 3 });
  s.part(form(PETAL, [856, 1302], [950, 1262], { wide: .8, bend: -.1 }), PALE, { w: 1.6 }); s.part(form(PETAL, [852, 1306], [916, 1302], { wide: .7 }), mix(PALE, C.rust, .4), { w: 1.4 });
  for (const j of J) { s.part(spline([[j[0] - 11, j[1] - 22], [j[0], j[1] - 26], [j[0] + 12, j[1] - 21], [j[0] + 10, j[1] + 20], [j[0], j[1] + 25], [j[0] - 11, j[1] + 20]], true, 2), mix(C.rust, C.tan, .5), { w: 1.5 }); }
  for (const [x, y, d] of [[A[0] - 22, A[1] - 12, -20], [A[0] + 26, A[1] - 12, 14], [B[0] - 26, B[1] - 12, -14], [B[0] + 28, B[1] - 14, 18], [A[0] + 2, A[1] - 6, 0], [B[0] + 2, B[1] - 6, 2]]) s.part(spline([[x - 15, y + 12], [x + d * .4 - 11, y - 18], [x + d, y - 46], [x + d * .4 + 12, y - 16], [x + 15, y + 12]], true, 2), mix(C.rust, C.tan, .35), { w: 1.4 });

  // ---- the flower, from the side and a little above
  s.reseed(12);
  const F = [530, 372], up = (dx, a, r, o) => petal([F[0] + dx, F[1]], go([F[0] + dx, F[1]], a - H, r), o);
  for (const [dx, a, r, w] of [[-14, -1.38, 250, .9], [14, 1.36, 254, .9], [-10, -.98, 262, .98], [10, 1.0, 258, .98], [-6, -.58, 270, 1], [8, .6, 274, 1], [0, .02, 282, 1.04]]) up(dx, a, r, { wide: w, bend: -a * .07, back: true });
  for (const [dx, a, r, w] of [[-10, -1.16, 212, .95], [10, 1.18, 214, .95], [-6, -.76, 218, 1.02], [7, .78, 222, 1], [-3, -.3, 228, 1.04], [4, .33, 224, 1.05]]) up(dx, a, r, { wide: w, bend: -a * .06 });
  // stamens behind, the cone, stamens in front
  const M = [F[0], F[1] - 52];
  const fringe = (a0, a1, n, r0) => { s.at(s.z + 1); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)) + s.rand(-.03, .03), r = s.rand(.86, 1.12) * r0, b = [F[0] + Math.cos(a) * 26, F[1] - 18 + Math.sin(a) * 10], t = [F[0] + Math.cos(a) * r, F[1] - 34 + Math.sin(a) * r * .66]; const q = [lerp(b[0], t[0], .62), lerp(b[1], t[1], .62) - 5]; s.line(spline([b, q, t], false, 2), { w: 1.1, noBreak: true, color: '#8a6420' }); s.part(form([[0, .16], [.5, .2], [1, .06], [1, -.06], [.5, -.2], [0, -.16]], q, t, {}), GOLD, { w: .9, rib: false }); } };
  fringe(-Math.PI - .1, .1, 30, 98);
  s.part(spline([[M[0] - 20, M[1] + 52], [M[0] - 38, M[1] + 22], [M[0] - 53, M[1]], [M[0] + 53, M[1]], [M[0] + 39, M[1] + 22], [M[0] + 21, M[1] + 52]], true, 2), mix(GOLD, C.sap, .35), { w: 1.7, paint: { angle: H } });
  for (let i = -3; i <= 3; i++) s.line([[M[0] + i * 6, M[1] + 48], [M[0] + i * 13, M[1] + 12]], { w: .7, noBreak: true });
  s.part(blob(M, 56, 23, { seed: 4 }), mix(GOLD, '#e9dc8e', .35), { w: 1.8, paint: { angle: 0 } });
  for (const [x, y] of [[-36, -2], [-19, -10], [2, -13], [22, -9], [38, -1], [-22, 5], [-1, 0], [20, 6], [-6, 13], [10, 13]]) { s.outline(blob([M[0] + x, M[1] + y], 6, 3.8, { seed: x + 50 }), { w: 1 }); s.dots([[M[0] + x, M[1] + y]], { r: 1.8 }); }
  fringe(.12, Math.PI - .12, 23, 92);
  // the petals that fall open toward us
  for (const [dx, a, r, w] of [[-30, -2.02, 212, .95], [30, 2.0, 216, .95], [-20, -2.62, 168, 1.12], [22, 2.58, 172, 1.12], [0, 3.1, 146, 1.3]]) petal([F[0] + dx, F[1] + 10], go([F[0] + dx, F[1] + 10], a - H, r), { wide: w, bend: a * .03 });
  return s;
};
