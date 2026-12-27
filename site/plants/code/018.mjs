// Drownbell (invented): a land plant that looks as if it came up from the sea bed.
//   root     a leaning stack of flat round discs, like coins, with fine roots creeping out between them
//   stem     one thick smooth stalk, ringed, paler toward the top
//   leaves   from the base, like kelp: long straps with rippled edges, each with an air bladder at its foot
//   flower   one huge striped dome with a fringe of tongues, long threads trailing from under it that curl at the ends, and frilled ribbons round the stalk
//   buds     folded umbrellas on side stalks
//   strange  the flower is a jellyfish and the root is a pile of coins
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';

const ROSE = '#b9553f', CREAM = '#e6cfa0', INK = C.indigo, FRILL = '#cf8b74', KELP = mix(C.tealDeep, C.olive, .35), KELP2 = mix(C.teal, C.ochre, .35), STEM = mix(C.sap, '#d6c79a', .4), COIN = '#b08a4c';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 18, title: 'Drownbell' });

  // ---- the root: discs from the bottom up, each lying on the one below
  s.reseed(2);
  const discs = [[536, 1312, 62], [516, 1286, 96], [494, 1250, 82], [512, 1214, 118], [488, 1176, 92], [502, 1140, 70]];
  discs.forEach(([x, y, r], i) => {
    for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const b = [x + sd * r * .7, y + 12], L = s.rand(80, 180) * (i < 2 ? .7 : 1), m = i < 2 ? .35 : .6, a = sd > 0 ? s.rand(.05, m) : Math.PI - s.rand(.05, m); s.part(root([b, go(b, a, L * .4), go(go(b, a, L * .7), a + sd * .9, 16), go(b, a + sd * .12, L)], 7, 1), C.tan, { w: 1 }); }
  });
  discs.forEach(([x, y, r], i) => {
    const ry = r * .2, th = 19, tilt = [.06, -.05, .07, -.04, .05, 0][i], R = (p) => { const a = tilt, dx = p[0] - x, dy = p[1] - y; return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)]; };
    const E = (a0, a1, dy, k = 1) => Array.from({ length: 23 }, (_, j) => { const u = lerp(a0, a1, j / 22); return R([x + Math.cos(u) * r * k, y + dy + Math.sin(u) * ry * k]); });
    s.part([...E(Math.PI, Math.PI * 2, 0), ...E(0, Math.PI, th)], shade(COIN, -.22 + .04 * i), { w: 1.8, paint: { angle: UP } });
    for (let j = 1; j < 24; j++) { const u = Math.PI * j / 24, p = [x + Math.cos(u) * r, y + Math.sin(u) * ry]; s.line([R(p), R([p[0], p[1] + th])], { w: .75, noBreak: true }); }
    s.part(E(0, Math.PI * 2, 0).slice(0, -1), mix(COIN, C.ochre, i % 2 ? .45 : .1), { w: 1.5, paint: { angle: 0, wet: .5 } });
    for (const k of [.84, .62]) s.line(E(0, Math.PI * 2, 0, k), { w: .7 });
  });

  // ---- kelp leaves
  const kelp = (pts, W, color, waves) => {
    const sp = spline(pts, false, 4), L = sp.length * 4, ph = s.rand(0, 6);
    const prof = (u) => u < .16 ? .1 : Math.pow(Math.sin(Math.PI * Math.pow((u - .13) / .88, .8)), .7);
    const P = (u, v, rip = 0) => { const at = along(sp, Math.min(.998, u)); return go(at.p, at.a + Math.PI / 2, v * W * prof(u) + rip); };
    const edge = (sd) => Array.from({ length: 64 }, (_, i) => { const u = i / 64, k = u < .2 ? 0 : 1; return P(u, sd * (1 + k * .22 * Math.sin(u * waves * Math.PI * 2 + (sd > 0 ? 0 : 1.9) + ph))); });
    const o = [...edge(1), sp.at(-1), ...edge(-1).reverse()];
    s.part({ outline: spline(o, true, 3), mid: sp, angle: along(sp, .5).a }, color, { w: 1.7, rib: false, paint: { wander: 2 } });
    // darker middle, then ripple lines coming in from the edge
    s.paint([...Array.from({ length: 24 }, (_, i) => P(.17 + i * .032, .3)), ...Array.from({ length: 24 }, (_, i) => P(.17 + (23 - i) * .032, -.3))], shade(color, -.3), { angle: along(sp, .5).a, wander: 2 });
    s.at(s.z + 1); s.line(Array.from({ length: 30 }, (_, i) => P(i / 30.5, 0)), { w: 1.3 });
    for (let i = 0; i < waves * 2; i++) for (const sd of [-1, 1]) { const u = .22 + i * (.7 / waves / 2) + s.rand(-.01, .01); s.line(spline([P(u + .012, sd * .8), P(u, sd * .55), P(u - .03, sd * .34)], false, 2), { w: .8, noBreak: true }); s.line([P(u + .025, sd * .74), P(u + .016, sd * .5)], { w: .6, noBreak: true }); }
    const at = along(sp, .1), c = at.p, b = blob(c, 27, 17, { rotA: at.a, seed: s.sd() }); s.part(b, mix(C.ochre, C.olive, .35), { w: 1.6, paint: { angle: at.a, wet: .8 } });
    for (const d of [-8, 0, 8]) s.line(spline([go(go(c, at.a, -20), at.a + Math.PI / 2, d * .4), go(c, at.a + Math.PI / 2, d), go(go(c, at.a, 20), at.a + Math.PI / 2, d * .4)], false, 2), { w: .6, noBreak: true });
  };
  s.reseed(4);
  kelp([[486, 1128], [380, 1060], [250, 960], [140, 960], [66, 1060]], 44, KELP, 6);
  kelp([[516, 1128], [620, 1040], [740, 930], [860, 920], [940, 1010]], 44, KELP2, 6);
  // ---- side stalks with folded buds
  const bud = (pts, k, a) => {
    const t = tube(pts, 11, 7), o = t.spine.at(-1);
    const at = (x, y) => go(go(o, a, x * k), a + Math.PI / 2, y * k);
    for (const [y, l] of [[-18, 62], [-7, 86], [6, 70], [18, 54]]) { const e = at(-l, y * 1.7); s.line(spline([at(0, y * .6), at(-l * .5, y * 1.6), e, go(e, a + 2.2, 9 * k), go(e, a + 1.1, 7 * k)], false, 2), { w: 1.6, noBreak: true, color: shade(ROSE, -.25) }); }
    s.part(t, STEM, { w: 1.5 });
    const fold = [-34, -21, -8, 7, 21, 34], base = []; for (let i = 0; i < 6; i++) { base.push(at(i % 2 ? -4 : 8, fold[i])); if (i < 5) base.push(at(14, (fold[i] + fold[i + 1]) / 2)); }
    const o2 = spline([...base, at(60, 36), at(110, 22), at(146, 0), at(110, -23), at(60, -37)], true, 2);
    s.part(o2, CREAM, { w: 1.7, paper: '#f8edd2', paint: { angle: a } });
    for (const [y0, y1] of [[-29, -17], [-3, 10], [22, 31]]) s.paint(spline([at(12, y0), at(60, y0 * 1.05), at(132, 0), at(60, y1 * 1.05), at(12, y1)], true, 2), ROSE, { angle: a, wander: 1.6 });
    s.at(s.z + 1); for (const y of [-20, -7, 7, 20]) s.line(spline([at(14, y), at(66, y * 1.1), at(136, y * .06)], false, 2), { w: .9, noBreak: true });
    s.dots([at(152, 0)], { r: 4 * k, color: INK }); s.line([at(142, 0), at(152, 0)], { w: 2 });
  };
  bud([[492, 1060], [400, 950], [220, 850], [118, 760], [96, 690]], 1, UP - .05);
  bud([[510, 1040], [610, 920], [790, 830], [880, 770], [902, 716]], .8, UP + .12);

  // ---- threads and ribbons under the dome, back ones first
  const AP = [500, 118], RX = 350, H = 262, TL = 62;
  const D = (phi, v) => { const th = v * Math.PI / 2 * 1.02; return [AP[0] + RX * Math.sin(phi) * Math.sin(th), AP[1] + H * (1 - Math.cos(th)) + Math.cos(phi) * Math.sin(th) * TL]; };
  const thread = (x0, y0, x1, y1, curl, w, color) => {
    const pts = [[x0, y0], [lerp(x0, x1, .3) + curl * 14, lerp(y0, y1, .33)], [lerp(x0, x1, .75) - curl * 12, lerp(y0, y1, .7)], [x1, y1]];
    const R = s.rand(17, 26), c = [x1 + curl * R, y1]; for (let i = 1; i <= 9; i++) { const u = i / 9 * 7.4, r = R * (1 - i * .085); pts.push([c[0] - curl * Math.cos(u) * r, c[1] + Math.sin(u) * r]); }
    const t = tube(pts, w, 2.4); s.part(t, color, { w: 1.2 });
    for (let u = .12; u < .62; u += .07) { const at = along(t.spine, u); s.part(blob(at.p, 5.2, 4.2, { seed: s.sd() }), INK, { w: .9 }); }
  };
  s.reseed(6);
  const TH = [[232, 800, -1], [330, 850, 1], [410, 780, -1], [590, 850, 1], [672, 780, -1], [772, 800, 1]];
  TH.forEach(([x, y, c]) => thread(lerp(500, x, 1.02), 372, x, y - 40, c, 6, mix(ROSE, C.ochre, .55)));
  const ribbon = (pts, W, n, color) => {
    const sp = spline(pts, false, 3), P = (u, v) => { const at = along(sp, Math.min(.998, u)); return go(at.p, at.a + Math.PI / 2, v); }, w = (u) => W * (1 - u * .72);
    const e = (sd) => Array.from({ length: n * 2 + 1 }, (_, i) => { const u = i / (n * 2); return P(u, sd * w(u) * (i % 2 ? 1.25 : .62) * s.rand(.9, 1.1)); });
    s.part(spline([...e(1), P(.999, 0), ...e(-1).reverse()], true, 2), color, { w: 1.5, paint: { angle: UP, wet: .6 } });
    s.line(sp, { w: 1.1 }); for (let i = 1; i < n * 2; i += 2) for (const sd of [-1, 1]) { const u = i / (n * 2); s.line(spline([P(u - .02, sd * w(u) * .12), P(u, sd * w(u) * .55), P(u + .004, sd * w(u) * .98)], false, 2), { w: .7, noBreak: true }); }
  };
  ribbon([[470, 380], [430, 500], [452, 610], [412, 720], [430, 800]], 30, 12, FRILL);
  ribbon([[535, 380], [572, 500], [545, 600], [588, 700], [570, 768]], 30, 12, mix(FRILL, CREAM, .3));

  const stem = s.part(tube([[500, 1132], [492, 960], [508, 760], [498, 560], [500, 360]], 34, 24), STEM, { w: 1.9 });
  for (let u = .03; u < .98; u += .034) { const i = Math.floor(u * stem.left.length), L = stem.left[i], R = stem.right[Math.min(i, stem.right.length - 1)]; if (L && R) s.line(spline([L, [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2 + 6], R], false, 2), { w: .8, noBreak: true }); }

  s.reseed(9);
  kelp([[492, 1132], [430, 1120], [330, 1110], [236, 1150], [168, 1236]], 38, KELP2, 5);
  kelp([[508, 1132], [580, 1116], [680, 1096], [776, 1130], [846, 1210]], 38, KELP, 5);
  s.part(spline([[470, 1140], [476, 1112], [490, 1122], [501, 1106], [513, 1122], [526, 1111], [534, 1140], [502, 1152]], true, 2), mix(COIN, C.ochre, .4), { w: 1.6 });

  ribbon([[492, 390], [520, 500], [478, 620], [516, 730], [488, 860]], 27, 15, mix(FRILL, ROSE, .35));
  [[182, 640, 1], [285, 690, -1], [368, 660, 1], [640, 680, -1], [728, 650, 1], [822, 640, -1]].forEach(([x, y, c]) => thread(lerp(500, x, .97), 392, x, y - 20, c, 7, mix(ROSE, C.ochre, .25)));

  // ---- the fringe of tongues, then the dome over it
  s.reseed(12);
  const N = 18, ph = (i) => -Math.PI / 2 + i / N * Math.PI;
  for (let i = 0; i < N; i++) { const a = D(ph(i), .97), b = D(ph(i + 1), .97), m = D(ph(i + .5), 1), f = Math.cos(ph(i + .5)), l = 34 + 24 * f + s.rand(-4, 5), out = 14 * Math.sin(ph(i + .5)); const T = [m[0] + out, m[1] + l];
    s.part(spline([a, [a[0] + out * .5, a[1] + l * .55], T, [b[0] + out * .5, b[1] + l * .55], b], true, 2), i % 2 ? CREAM : ROSE, { w: 1.6, paper: '#f8edd2', paint: { angle: UP } });
    s.line([mixP(m, T, .1), mixP(m, T, .55)], { w: .7 }); if (f > .3) s.part(blob([lerp(m[0], T[0], .66), lerp(m[1], T[1], .66)], 7 * Math.max(.5, f), 7.5, { seed: s.sd() }), INK, { w: 1 }); }
  const mer = (phi, v0 = 0, v1 = 1, n = 22) => Array.from({ length: n + 1 }, (_, i) => D(phi, lerp(v0, v1, i / n)));
  const rim = Array.from({ length: 40 }, (_, i) => D(-Math.PI / 2 + (i + .5) / 40 * Math.PI, 1));
  s.part([...mer(-Math.PI / 2).reverse().slice(0, -1), ...mer(Math.PI / 2).slice(1), ...rim.reverse()], CREAM, { w: 2.1, paper: '#f8edd2', paint: { angle: UP, streak: .7, wet: .6 } });
  for (let i = 0; i < N; i += 2) s.paint([...mer(ph(i) + .012, .1), ...mer(ph(i + 1) - .012, .1).reverse()], ROSE, { angle: along(mer(ph(i + .5)), .6).a, wander: 2, wet: .5 });
  s.at(s.z + 1);
  for (let i = 1; i < N; i++) s.line(mer(ph(i), .1, .99), { w: 1.05 });
  for (let i = 0; i < N; i++) { const c = ph(i + .5); s.line(mer(c, .34 + s.rand(-.04, .04), .8, 9), { w: .6 }); for (const v of [.6, .7, .8]) { const h = .045; s.line(spline([D(c - h, v - .03), D(c, v + .012), D(c + h, v - .03)], false, 2), { w: .7, noBreak: true }); } }
  // a row of dark spots round the dome, and the knot at the crown
  for (let i = 1; i < N; i += 2) { const p = D(ph(i + .5), .9), f = Math.cos(ph(i + .5)); s.part(blob(p, 3 + 9 * f, 9, { seed: s.sd() }), INK, { w: 1.2 }); }
  s.line(Array.from({ length: 40 }, (_, i) => D(-Math.PI / 2 + (i + .5) / 40 * Math.PI, .965)), { w: .9 });
  for (let i = 0; i < 8; i++) { const a = Math.PI + (i + .5) / 8 * Math.PI, e = [AP[0] + Math.cos(a) * 44, AP[1] + 8 + Math.sin(a) * 34]; s.part(tube([[AP[0] + Math.cos(a) * 10, AP[1] + 6], [AP[0] + Math.cos(a) * 26, AP[1] - 2 + Math.sin(a) * 26], e], 6, 3), KELP2, { w: 1.1 }); s.part(blob(e, 5, 5, { seed: s.sd() }), C.ochre, { w: 1 }); }
  s.part(spline([[AP[0] - 40, AP[1] + 16], [AP[0] - 22, AP[1] - 7], [AP[0], AP[1] - 13], [AP[0] + 23, AP[1] - 6], [AP[0] + 40, AP[1] + 17], [AP[0], AP[1] + 27]], true, 2), INK, { w: 1.6 });
  for (const x of [-22, -8, 8, 22]) s.line([[AP[0] + x * .4, AP[1] - 6], [AP[0] + x, AP[1] + 20]], { w: .8, noBreak: true });
  return s;
};
