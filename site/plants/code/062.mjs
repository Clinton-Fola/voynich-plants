// Trothknot (invented)
//   roots      a pale tuber bound like a parcel by its own dark rootlet, frayed threads below
//   stem       one thick smooth stem that ties itself in a loose, woven knot before it flowers; a red dotted seam shows which way it runs
//   leaves     broad spades on long stalks, from the outside of the knot only, teal with a pale flame down the middle
//   flower     one great tassel: a lashed green cup, then a fan of blue-striped straps that roll back at the tips, gold threads in the middle
//   buds       two, still whipped shut with thread
//   strange    everything about it is tied
import { Sheet, C, tube, root, blob, spline, along, offset, lerp, mix, shade } from 'voynich-plants';

const STEM = mix(C.sap, C.olive, .3), RED = '#b23f2c', BLUE = C.ultra, CREAM = '#eadfbf', GOLD = '#cf9f3f', CORD = '#7a4528', TUBER = '#d9bd8c', LEAF = mix(C.tealDeep, C.sapDeep, .4), FLAME = '#c3c98d';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, Q = Math.PI / 2;

const KNOT = [[500, 1165], [496, 1080], [440, 975], [318, 890], [232, 770], [262, 640], [385, 600], [500, 690], [606, 812], [732, 842], [796, 726], [736, 606], [604, 604], [490, 716], [380, 830], [318, 950], [382, 1062], [540, 1046], [648, 930], [656, 790], [596, 655], [516, 545], [500, 430]];

// where a path crosses itself: [i, j] index pairs
const crossings = (P) => {
  const out = [], hit = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  for (let i = 0; i < P.length - 3; i += 3) for (let j = i + 12; j < P.length - 3; j += 3) if (hit(P[i], P[i + 3], P[j], P[j + 3])) out.push([i + 1, j + 1]);
  return out;
};

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 62, title: 'Trothknot' });
  const T = tube(KNOT, 46, 31), sp = T.spine;

  // ---- roots: loose threads, the tuber, then the cord that binds it
  s.reseed(2);
  for (const [x, dx, l] of [[-70, -90, 70], [-40, -40, 105], [-12, -22, 118], [18, 26, 112], [44, 50, 98], [72, 100, 62]])
    s.part(root([[500 + x, 1275], [500 + x + dx * .3 + s.rand(-10, 10), 1275 + l * .45], [500 + x + dx * .6 + s.rand(-14, 14), 1275 + l * .7], [500 + x + dx, 1275 + l]], 10, 1.2), CORD, { w: 1.1 });
  const tb = spline([[472, 1130], [420, 1158], [372, 1205], [368, 1262], [420, 1304], [500, 1318], [586, 1302], [634, 1256], [622, 1200], [574, 1156], [528, 1130]], true, 2);
  s.part(tb, TUBER, { w: 2, paint: { angle: 0, wet: .6 } });
  s.paint(spline([[380, 1262], [420, 1284], [500, 1298], [586, 1284], [628, 1248], [622, 1268], [584, 1300], [500, 1316], [420, 1302]], true, 2), mix(TUBER, CORD, .4), { angle: 0, wander: 3 });
  for (const y of [1150, 1160, 1172]) s.line(spline([[448 - (y - 1150) * 1.6, y + 6], [500, y + 16], [552 + (y - 1150) * 1.6, y + 5]], false, 2), { w: .7 });
  for (const [x, y, l] of [[410, 1212, 22], [440, 1188, 16], [560, 1196, 20], [592, 1232, 16], [402, 1262, 18], [572, 1284, 24], [450, 1292, 20], [500, 1168, 14], [540, 1258, 15], [462, 1244, 14]]) s.line(spline([[x, y], [x + l / 2, y + 4], [x + l, y + 1]], false, 2), { w: .8, noBreak: true });
  const cord = (pts, w = 12) => { const c = s.part(tube(pts, w, w), CORD, { w: 1.2 }); const n = Math.floor(c.spine.length / 5); for (let i = 1; i < n; i++) { const a = along(c.spine, i / n); s.line([go(a.p, a.a + Q + .7, -w * .5), go(a.p, a.a + Q + .7, w * .5)], { w: .7, noBreak: true }); } };
  cord([[388, 1184], [440, 1214], [500, 1236], [560, 1276], [596, 1298]]); cord([[612, 1186], [566, 1210], [500, 1236], [430, 1270], [398, 1292]]);
  cord([[500, 1236], [454, 1200], [444, 1240], [500, 1238]], 10); cord([[500, 1236], [548, 1196], [566, 1234], [500, 1238]], 10);
  cord([[500, 1236], [484, 1270], [494, 1300], [478, 1336]], 9); cord([[502, 1236], [522, 1262], [520, 1296], [540, 1330]], 9);
  s.part(blob([500, 1237], 15, 13, { seed: 4 }), CORD, { w: 1.4 }); s.line([[492, 1230], [507, 1244]], { w: .8, noBreak: true }); s.line([[498, 1227], [512, 1239]], { w: .8, noBreak: true });

  // ---- leaves: a spade with a wavy edge; the pale flame is painted from the midrib outward
  const spade = (i, a0, stalk, a, L, wd, color, sag) => {
    const b = sp[i], e = go(b, a0, stalk), k = go(go(b, a0, stalk * .55), a0 + Q, sag), st = tube([b, k, e], 11, 7), mid = spline([e, go(go(e, a, L * .5), a + Q, L * .07 * Math.sign(sag || 1)), go(e, a, L)], false, 2);
    const pt = (t, y) => { const at = t < 0 ? { p: go(e, a, L * t), a } : along(mid, Math.min(.995, t)); return go(at.p, at.a + Q, y * wd * L); };
    const side = (d) => [[-.1, .2], [-.13, .46], [-.02, .74], [.12, .93], [.24, .9], [.36, .98], [.48, .8], [.6, .68], [.72, .42], [.85, .22]].map(([t, y], n) => pt(t + s.rand(-.012, .012), d * y * (1 + (n % 2 ? .04 : -.05)) * s.rand(.96, 1.04)));
    s.part(st, STEM, { w: 1.4 });
    s.part({ outline: spline([pt(.03, 0), ...side(1), pt(1, 0), ...side(-1).reverse()], true, 2), mid, angle: a }, color, { w: 1.7, rib: false, paint: { wet: .5 } });
    const fl = []; for (let n = 0; n <= 12; n++) fl.push([.05 + n * .068, (n % 2 ? .42 : .12) * Math.sin(Math.PI * (.2 + .72 * n / 12))]);
    s.paint(spline([pt(.02, 0), ...fl.map(([t, y]) => pt(t, y)), pt(.94, 0), ...fl.reverse().map(([t, y]) => pt(t - .02, -y))], true, 2), FLAME, { angle: a, wander: 1, wet: .2 });
    s.at(s.z + 1); s.line(mid, { w: 1.5, noBreak: true });
    for (const d of [-1, 1]) for (let n = 0; n < 7; n++) { const t = .04 + n * .115, r = [.62, .74, .72, .62, .5, .36, .22][n]; s.line(spline([pt(t, 0), pt(t + .03 - (n ? 0 : .06), d * r * .5), pt(t + .09 - (n ? 0 : .14), d * r)], false, 2), { w: .8, noBreak: true }); }
  };
  const near = (x, y) => { let b = 0, m = 1e9; sp.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; b = i; } }); return b; };
  s.reseed(5);
  spade(near(250, 680), Math.PI + .5, 95, -2.05, 215, .36, LEAF, -14);
  spade(near(262, 830), Math.PI - .25, 90, 2.45, 200, .38, mix(LEAF, C.sap, .5), 12);
  spade(near(785, 690), -.75, 80, -1.12, 215, .35, mix(LEAF, C.sap, .35), 12);
  spade(near(740, 838), .3, 100, .85, 205, .37, LEAF, -12);
  spade(near(620, 985), .5, 75, .5, 170, .38, mix(LEAF, C.sap, .6), -8);

  // ---- buds on curling stalks, whipped shut
  const bud = (i, pts, a) => {
    s.part(tube([sp[i], ...pts], 11, 7), STEM, { w: 1.4 }); const p = pts.at(-1), f = (x, y) => go(go(p, a, x), a + Q, y);
    s.part(spline([f(-4, -5), f(20, -19), f(56, -21), f(84, -9), f(108, -14), f(98, 0), f(112, 10), f(84, 9), f(56, 21), f(20, 19), f(-4, 5)], true, 1.5), BLUE, { w: 1.6, rib: false, paint: { angle: a } });
    for (const y of [-.6, -.2, .2, .6]) s.line(spline([f(6, y * 9), f(38, y * 21), f(82, y * 9), f(100, y * 14)], false, 2), { w: 1, noBreak: true });
    s.part(spline([f(-6, -7), f(14, -19), f(36, -25), f(28, -8), f(44, 0), f(28, 8), f(36, 25), f(14, 19), f(-6, 7)], true, 1.2), STEM, { w: 1.4 });
    for (const x of [72, 78, 84, 90]) s.line(spline([f(x, -13), f(x + 3, 0), f(x, 13)], false, 1), { w: 2.6, noBreak: true, color: RED });
  };
  bud(near(372, 600), [[352, 650], [372, 690], [345, 735]], Q + .22); bud(near(690, 590), [[706, 630], [688, 655], [706, 684]], Q - .12);

  // ---- the stem, laid over and under itself
  s.reseed(9);
  const xs = crossings(sp), hits = xs.flatMap(([i, j], k) => [{ i, k }, { i: j, k }]).sort((a, b) => a.i - b.i); hits.forEach((h, n) => { h.over = n % 2 === 0; });
  const piece = (a, b) => {
    const L = T.left.slice(a, b), R = T.right.slice(a, b), poly = [...L, ...R.slice().reverse()], m = sp.slice(a, b); s.at(s.z + 1);
    s.paperFill(poly); const pa = Math.max(0, a - 1), pb = b + 1; s.paint([...T.left.slice(pa, pb), ...T.right.slice(pa, pb).reverse()], STEM, { angle: Math.atan2(m.at(-1)[1] - m[0][1], m.at(-1)[0] - m[0][0]), wander: 1.2, wet: .15, shift: [0, 0] });
    s.at(s.z + 1); s.line(L, { w: 2, noBreak: true }); s.line(R, { w: 2, noBreak: true });
    const h = (i) => lerp(23, 15.5, i / sp.length);
    s.line(offset(m, h(a) * .52), { w: .7, noBreak: true }); s.line(offset(m, -h(a) * .52), { w: .7, noBreak: true });
    s.dots(m, { r: 2.7, gap: 13, color: RED, op: 1 });
  };
  const cuts = [0, ...hits.slice(1).map((h, n) => Math.round((h.i + hits[n].i) / 2)), sp.length];
  hits.forEach((h, n) => { h.a = Math.max(0, cuts[n] - 2); h.b = Math.min(sp.length, cuts[n + 1] + 2); });
  for (const o of [false, true]) for (const h of hits) if (h.over === o) piece(h.a, h.b);
  // joints between the crossings: a narrow ring, a little wider than the stem
  for (const c of cuts.slice(1, -1)) {
    const a = along(sp, c / sp.length), h = lerp(26.5, 18.5, c / sp.length), f = (x, y) => go(go(sp[c], a.a, x), a.a + Q, y);
    s.part(spline([f(-8, -h + 1), f(-4, 0), f(-8, h - 1), f(0, h + 1.5), f(8, h - 1), f(12, 0), f(8, -h + 1), f(0, -h - 1.5)], true, 1.2), '#c08a45', { w: 1.6, paint: { angle: a.a + Q } });
    s.line(spline([f(1, -h + 1), f(4.5, 0), f(1, h - 1)], false, 1), { w: .8, noBreak: true });
  }

  // ---- scales where the stem leaves the tuber
  s.reseed(12);
  for (const [x, w, h] of [[-26, 19, 62], [27, 18, 54], [0, 22, 42]]) { const X = 500 + x, o = Math.sign(x); s.part(spline([[X - w, 1176], [X - w * 1.05, 1150], [X + o * 7, 1168 - h], [X + w * 1.05, 1150], [X + w, 1176], [X, 1186]], true, 1.5), mix(TUBER, CORD, .35), { w: 1.6 }); for (const d of [-.4, 0, .4]) s.line([[X + d * w, 1172], [X + d * w * .6 + o * 4, 1185 - h * .85]], { w: .7, noBreak: true }); }

  // ---- the tassel
  s.reseed(14);
  const F = [500, 372];
  const strap = (a, L, curl, wd, color, stripe) => { // a strap that rises, spreads and rolls back
    const d = Math.sign(curl), mid = spline([go(F, a, 6), go(F, a, L * .4), go(F, a + curl * .16, L * .76), go(F, a + curl * .42, L * .98), go(F, a + curl * .72, L * .93), go(F, a + curl * .8, L * .78)], false, 2);
    const W = (t) => wd * (.42 + .58 * Math.sin(Math.PI * Math.min(1, .1 + t * .72))) * (t > .9 ? Math.sqrt(Math.max(0, (1 - t) / .1)) : 1), side = (k) => offset(mid, (t) => W(t) * k);
    s.part({ outline: [...side(1), ...side(-1).reverse()], mid, angle: a }, color, { w: 1.7, rib: false });
    for (const k of stripe ? [-.55, 0, .55] : [0]) { const A = offset(mid, (t) => W(t) * (k + .16)), B = offset(mid, (t) => W(t) * (k - .16)); s.paint([...A, ...B.reverse()], stripe ? BLUE : shade(BLUE, .3), { angle: a, wander: .8, inset: .2 }); }
    for (const k of [-.78, -.27, .27, .78]) s.line(offset(mid, (t) => W(t) * k).slice(8, -14), { w: .7, noBreak: true });
  };
  for (const [a, L, c] of [[-.42, 268, .75], [.3, 282, -.72], [-.72, 256, -.7], [.7, 250, .75]]) strap(UP + a, L, c, 21, BLUE, false);
  s.at(s.z + 1); for (let i = 0; i < 22; i++) { const a = UP + (i / 21 - .5) * 1.25 + s.rand(-.03, .03), e = go(F, a, s.rand(225, 300)); s.line(spline([go(F, a, 40), go(F, a + s.rand(-.05, .05), 140), e], false, 3), { w: 1.2, noBreak: true, color: shade(GOLD, -.35) }); s.dots([e, go(e, a, 3), go(e, a, 6)], { r: 4.4, gap: 2.5, color: GOLD, op: 1 }); }
  for (const [a, L, c] of [[-1.34, 205, -.8], [1.28, 232, .98], [-.95, 246, -.9], [.96, 226, .8], [-.52, 218, -.72], [.44, 230, .74], [-.1, 205, .74]]) strap(UP + a, L, c, 25, CREAM, true);
  const cup = (x, y) => [F[0] + x, F[1] + y];
  s.part(spline([cup(-18, 72), cup(-40, 40), cup(-50, 4), cup(-64, -34), cup(-34, -16), cup(-22, -48), cup(-4, -18), cup(18, -50), cup(32, -16), cup(62, -36), cup(50, 4), cup(38, 42), cup(18, 72)], true, 1.5), STEM, { w: 1.9, paint: { angle: UP } });
  for (const x of [-34, -12, 12, 34]) s.line(spline([cup(x * .5, 66), cup(x, 30), cup(x * 1.15, -8)], false, 2), { w: .8, noBreak: true });
  for (let i = 0; i < 5; i++) { const y = 34 + i * 8.5, h = 41 - i * 5.2; s.part(spline([cup(-h, y - 4), cup(0, y + 1), cup(h, y - 4), cup(h, y + 4), cup(0, y + 9), cup(-h, y + 4)], true, 1), RED, { w: 1 }); }
  return s;
};
