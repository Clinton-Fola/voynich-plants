// Nestmother (invented).
//   root     three fat hanging tubers, like a clutch slung under the ground, with hair roots
//   stem     three woody stems plaited together; at the top they spread and weave themselves into a nest
//   leaves   shaped like feathers: a quill, a split vane, dark bars across; alternate up the plait
//   flowers  rise out of the nest on downy necks, each a gaping two-lipped beak, red inside with a yellow rim, one long pistil for a tongue
//   fruit    speckled blue eggs lying in the nest
//   strange  the plant builds a nest, and its fruit are the eggs its flowers seem to have hatched from
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';

const BARK = '#a9713f', BARK2 = '#8c5a34', BARK3 = '#bd8a4e', BLUE = '#7fa3ad', RED = '#b8402c', YEL = '#d9a441', GREEN = mix(C.teal, C.olive, .25), DOWN = mix(C.sap, C.ochre, .3);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 16, title: 'Nestmother' });

  // a length of stem with open ends, so woven pieces run on under each other
  const band = (pts, w0, w1, color, marks = true) => {
    const t = tube(pts, w0, w1); s.at(s.z + 1);
    s.paperFill([...t.left, ...[...t.right].reverse()], { fill: mix(color, '#ecd9b0', .6) });
    const x = 1.5, e0 = along(t.spine, 0).a + Math.PI, e1 = along(t.spine, 1).a;
    s.paint([go(t.left[0], e0, x), ...t.left, go(t.left.at(-1), e1, x), go(t.right.at(-1), e1, x), ...[...t.right].reverse(), go(t.right[0], e0, x)], color, { angle: along(t.spine, .5).a, wander: .8, inset: .3, shift: [0, 0], dry: .8 });
    s.at(s.z + 1); s.line(t.left, { w: 1.6, noBreak: true }); s.line(t.right, { w: 1.6, noBreak: true });
    if (marks) for (const d of [-.22, .2]) { const n = t.left.length, a = Math.floor(n * s.rand(.05, .3)), b = Math.floor(n * s.rand(.6, .95)); const l = []; for (let i = a; i < b; i++) { const L = t.left[i], R = t.right[i]; if (R) l.push(lerp2(L, R, .5 + d)); } if (l.length > 2) s.line(l, { w: .7 }); }
    return t;
  };
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  // a feather leaf
  const feather = (base, tip, { wide = .15, bend = .1, color = GREEN, bars = 4, splits = [[1, .5], [-1, .68]] } = {}) => {
    const L = dist(base, tip), a0 = Math.atan2(tip[1] - base[1], tip[0] - base[0]), m = go(lerp2(base, tip, .5), a0 - Math.PI / 2, L * bend);
    const mid = spline([base, m, tip], false, 2);
    const q = .15, pt = (t, side, k) => { const at = along(mid, Math.min(t, .995)); return go(at.p, at.a + side * Math.PI / 2, L * wide * k); };
    const prof = (t) => Math.pow(Math.sin(Math.PI * Math.pow((t - q) / (1.0 - q), .74)), .78);
    const edge = (side) => { const r = [], sp = splits.filter((x) => x[0] === side).map((x) => x[1]), k = side > 0 ? 1 : .82; for (let t = q + .02; t < .985; t += .035) { const hit = sp.find((x) => Math.abs(x - t) < .0176); r.push(pt(t, side, prof(t) * k * s.rand(.95, 1.04))); if (hit) { r.push(pt(t - .05, side,   .12 * k)); r.push(pt(t + .012, side, prof(t) * k * .93)); } } return r; };
    const A = edge(1), B = edge(-1), outline = [along(mid, q).p, ...A, tip, ...B.reverse()];
    s.part({ outline: spline(outline, true, 3), mid, angle: a0 }, color, { w: 1.6, rib: false, paint: { wander: 2, streak: .8 } });
    // dark bars, then barbs
    for (let i = 0; i < bars; i++) { const t = .36 + i * (.5 / bars), th = .035; for (const side of [-1, 1]) { const k = prof(t) * (side > 0 ? 1 : .82) * .74; s.paint(spline([along(mid, t - .06).p, pt(t + .005, side, k), pt(t + th + .02, side, k), along(mid, t - .06 + th).p], true, 3), shade(color, -.42), { angle: a0 + side * .8, wander: 1.4, wet: .3 }); } }
    s.at(s.z + 1);
    for (let t = q + .03; t < .9; t += .021) for (const side of [-1, 1]) { const k = prof(Math.min(t + .06, .97)) * (side > 0 ? 1 : .82) * s.rand(.72, .9); s.line([along(mid, t).p, pt(t + .035, side, k * .55), pt(t + .06, side, k)], { w: .6, noBreak: true, wob: .3 }); }
    const quill = tube(mid.filter((_, i) => i % 8 === 0 || i === mid.length - 1), 8, 1.5); s.part(quill, '#d8c89a', { w: 1.2 });
  };

  const egg = (c, r, rot, color) => {
    const pts = []; for (let i = 0; i < 14; i++) { const u = i / 14 * Math.PI * 2, x = Math.cos(u) * r * 1.3, y = Math.sin(u) * r * (1 - .16 * Math.cos(u)); pts.push(go(go(c, rot, x), rot + Math.PI / 2, y)); }
    s.part(spline(pts, true, 2), color, { w: 1.7, paint: { angle: rot, wet: .6 } });
    s.at(s.z + 1);
    for (let i = 0; i < 34; i++) { const u = i * 2.4, d = Math.sqrt(i / 34) * .86, p = go(go(c, rot, Math.cos(u) * r * 1.3 * d), rot + Math.PI / 2, Math.sin(u) * r * d); s.dots([p], { r: s.rand(.9, 3.4), color: '#4a3226', op: .85 }); }
  };

  // a flower like a hungry beak, facing along a
  const gape = (pts, a, k, open = .5, w = 1) => {
    const neck = tube(pts, 24 * k, 17 * k); s.part(neck, DOWN, { w: 1.5 });
    for (let t = .04; t < .97; t += .022) { const at = along(neck.spine, t); for (const d of [-1, -.35, .3, 1]) { const q = go(at.p, at.a + Math.PI / 2, d * 9.5 * k); s.line([q, go(q, at.a + d * .75 + s.rand(-.15, .15), s.rand(7, 13) * k)], { w: .65, noBreak: true, wob: .2 }); } }
    const o = go(neck.spine.at(-1), a, -6 * k), f = Math.cos(a) < 0 ? -1 : 1, at = (x, y) => go(go(o, a, x * k), a + Math.PI / 2, y * k * f);
    const uT = go(o, a - f * open * .95, 142 * k), lT = go(o, a + f * open, 122 * k);
    // inside of the mouth
    s.part(spline([at(8, -26), lerp2(at(20, -20), uT, .75), at(86, -10), at(84, 14), lerp2(at(20, 18), lT, .75), at(8, 26)], true, 2), RED, { w: 1.2, paint: { angle: a, wet: .7 } });
    s.paint(spline([at(12, -14), at(52, -12), at(60, 4), at(50, 16), at(12, 14)], true, 2), shade(RED, -.5), { angle: a, wet: .6 });
    s.at(s.z + 1);
    for (const y of [-26, -15, 14, 25]) s.line([at(30, y * .5), at(62, y * .95), at(88, y * 1.45)], { w: .7, noBreak: true });
    // tongue: pistil with a forked tip, two stamens
    for (const [y, l] of [[-9, 84], [11, 78]]) { s.line(spline([at(26, y * .3), at(l * .6, y * .8), at(l, y * 1.5)], false, 2), { w: 1.2, noBreak: true }); s.part(blob(at(l, y * 1.5), 7 * k, 4.5 * k, { rotA: a, seed: s.sd() }), YEL, { w: 1 }); }
    s.part(tube([at(24, 0), at(70, 3), at(112, -3)], 6 * k, 5 * k), '#e2b97a', { w: 1.1 });
    s.part(blob(at(116, -4), 8 * k, 6 * k, { seed: s.sd() }), '#e2b97a', { w: 1.1 });
    // the two lips, yellow-rimmed
    const lip = (T, sg, h) => {
      const A = at(-4, sg * 6), b = at(4, sg * 30), dir = Math.atan2(T[1] - o[1], T[0] - o[0]), n = dir + sg * f * Math.PI / 2, M = lerp2(o, T, .55);
      const outer = spline([A, b, go(M, n, h * k), go(lerp2(o, T, .88), n, h * .55 * k), T], false, 2), inner = spline([T, go(lerp2(o, T, .8), n, -3 * k), go(M, n, 4 * k), at(20, sg * 9)], false, 2);
      s.part([...outer, ...inner], YEL, { w: 1.7, paint: { angle: dir, wet: .5 } });
      s.paint([...outer.slice(2, -8), go(lerp2(o, T, .8), n, h * .4 * k), go(M, n, h * .48 * k), at(16, sg * 18)], '#cf7a3a', { angle: dir, wander: 2 });
      s.at(s.z + 1);
      for (const u of [.28, .5, .72]) s.line(spline([at(14, sg * (12 + u * 14)), go(M, n, h * u * k), go(lerp2(o, T, .84), n, h * .55 * u * k)], false, 2), { w: .7, noBreak: true });
    };
    lip(lT, 1, 30); lip(uT, -1, 36);
    // downy sepals at the back of the head
    for (const [d, l] of [[-1.5, 44], [1.45, 40], [-.8, 54], [.75, 50], [0, 56]]) { const b = at(-16, d * 9), e = at(l - 16, d * 21); s.part(spline([go(b, a + Math.PI / 2, 8 * k), go(lerp2(b, e, .5), a + Math.PI / 2, 9 * k), e, go(lerp2(b, e, .5), a - Math.PI / 2, 9 * k), go(b, a - Math.PI / 2, 8 * k)], true, 2), mix(DOWN, C.olive, s.rand(.1, .5)), { w: 1.2, paint: { angle: a } }); s.line([b, lerp2(b, e, .8)], { w: .7, noBreak: true }); }
  };

  // ---- roots
  s.reseed(2);
  for (const pts of [[[470, 1120], [410, 1150], [330, 1150], [270, 1184]], [[530, 1120], [600, 1146], [676, 1150], [736, 1192]], [[490, 1130], [440, 1190], [420, 1250], [380, 1290]], [[512, 1130], [560, 1200], [572, 1260], [610, 1306]]]) s.part(root(pts, 10, 1), C.tan, { w: 1.1 });
  const tuber = (top, c, rx, ry, rot, col) => {
    s.part(tube([top, [lerp(top[0], c[0], .6), lerp(top[1], c[1], .35)], c], 16, 12), C.tan, { w: 1.4 });
    const ax = go(c, rot, 0), P = (x, y) => go(go(ax, rot, x), rot + Math.PI / 2, y);
    s.part(spline([P(-rx - 12, -7), P(-rx * .5, -ry * .8), P(rx * .3, -ry), P(rx * .85, -ry * .5), P(rx * 1.18, 0), P(rx * .85, ry * .5), P(rx * .25, ry * .95), P(-rx * .5, ry * .75), P(-rx - 12, 7)], true, 2), col, { w: 1.8, paint: { angle: rot, wet: .6 } });
    for (let i = -3; i <= 4; i++) { const x = i * rx * .21, h = ry * Math.sqrt(1 - (x / rx / 1.15) ** 2) * .82; s.line(spline([P(x, -h), P(x + 7, -h * .2), P(x + 5, h * s.rand(.1, .8))], false, 2), { w: .7 }); }
    for (let i = 0; i < 5; i++) { const q = P(rx * s.rand(.95, 1.12), ry * (i - 2) * .16); s.line(spline([q, go(q, rot + (i - 2) * .22, 22), go(q, rot + (i - 2) * .1 + s.rand(-.3, .3), 46)], false, 2), { w: .9, noBreak: true }); }
  };
  tuber([486, 1130], [378, 1226], 62, 36, 2.25, '#b98d5c'); tuber([516, 1130], [632, 1232], 66, 35, .95, '#b98d5c'); tuber([500, 1130], [498, 1258], 66, 40, 1.6, '#a87a4c');

  // ---- feather leaves, behind the plait
  s.reseed(5);
  feather([478, 1060], [120, 1085], { bend: .13, wide: .15 });
  feather([524, 1020], [884, 1062], { bend: .12, wide: .14, color: mix(GREEN, C.sap, .5), splits: [[1, .4], [-1, .57]] });
  feather([478, 930], [92, 850], { bend: .1, wide: .15, color: mix(GREEN, C.sap, .4), splits: [[1, .62], [-1, .36]] });
  feather([524, 880], [912, 800], { bend: -.08, wide: .155, splits: [[-1, .5], [1, .71]] });
  feather([478, 780], [150, 610], { bend: .09, wide: .15, bars: 3, splits: [[1, .47]] });
  feather([522, 740], [862, 560], { bend: -.1, wide: .15, bars: 3, color: mix(GREEN, C.sap, .55), splits: [[-1, .43], [1, .6]] });

  // ---- the plait: three strands, each drawn in short lengths, the ones in front last
  s.reseed(7);
  const y0 = 1130, y1 = 640, A = 27, per = 210, cols = [BARK, BARK2, BARK3], pieces = [];
  const X = (y, k) => 500 + 5 * Math.sin(y / 90) + A * (1 + .25 * (y - y1) / (y0 - y1)) * Math.sin((y0 - y) / per * Math.PI * 2 + k * Math.PI * 2 / 3);
  const Z = (y, k) => Math.sin(2 * ((y0 - y) / per * Math.PI * 2 + k * Math.PI * 2 / 3));
  for (let k = 0; k < 3; k++) { let st = y0, sg = Z(y0 - 1, k) > 0; for (let y = y0 - 2; y >= y1; y -= 2) { const g = Z(y, k) > 0; if (g !== sg || y - 2 < y1) { const pts = []; for (let yy = Math.min(y0, st + 12); yy >= Math.max(y1 - 4, y - 12); yy -= 6) pts.push([X(yy, k), yy]); if (pts.length > 2) pieces.push({ pts, k, front: sg }); st = y; sg = g; } } }
  for (const p of pieces.filter((p) => !p.front)) band(p.pts, 25, 25, cols[p.k]);
  for (const p of pieces.filter((p) => p.front)) band(p.pts, 25, 25, cols[p.k]);
  s.part(spline([[446, 1132], [456, 1108], [478, 1116], [500, 1104], [524, 1116], [546, 1106], [556, 1132], [530, 1156], [498, 1162], [466, 1152]], true, 2), BARK2, { w: 1.7 });
  for (const x of [468, 490, 512, 534]) s.line([[x, 1122], [x + 3, 1138], [x - 1, 1150]], { w: .8 });

  // ---- the nest: back rim, hollow, eggs, flowers, then the woven front
  s.reseed(9);
  const N = [500, 440], RX = 205, RY = 46, BOT = 652;
  for (const [x, y, dx, dy] of [[310, 440, -70, -34], [316, 470, -66, 22], [690, 446, 72, -42], [682, 480, 70, 14], [350, 420, -50, -60], [655, 418, 46, -62]]) s.part(tube([[x + (x < 500 ? 40 : -40), y + 10], [x, y], [x + dx, y + dy]], 9, 3), BARK3, { w: 1.2 });
  const ell = (rx, ry, y = 0, a0 = 0, a1 = Math.PI * 2, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const u = a0 + (a1 - a0) * i / n; return [N[0] + Math.cos(u) * rx, N[1] + y + Math.sin(u) * ry]; });
  s.part(ell(RX, RY).slice(0, -1), '#6b4429', { w: 1.6, paint: { wet: .6 } });
  s.at(s.z + 1);
  for (let i = 0; i < 17; i++) { const x = 330 + i * 21; s.line([[x, 412 + Math.abs(x - 500) * .07], [x + 8, 432], [x + 3, 452]], { w: .9 }); }
  gape([[470, 470], [440, 380], [396, 338], [344, 312]], Math.PI + .12, .92, .46);
  gape([[540, 470], [566, 390], [612, 330], [668, 304]], -.3, .95, .5);
  gape([[505, 470], [512, 370], [492, 270], [522, 196]], UP + .42, 1.06, .42);
  egg([398, 432], 36, -1.2, BLUE); egg([602, 434], 37, -1.9, mix(BLUE, '#b9c4a4', .35)); egg([452, 446], 38, -1.75, mix(BLUE, C.teal, .25)); egg([548, 448], 38, -1.3, BLUE); egg([500, 456], 39, -1.5, mix(BLUE, '#d8d3b9', .3));

  const cupX = (v) => RX * Math.pow(1 - Math.pow(v, 2.1), .5) * (1 - v * .12) + 30 * v; // half width at depth v (0 rim, 1 bottom)
  const cup = (u, v) => { const x = Math.sin(u * Math.PI / 2); return [N[0] + x * cupX(v), N[1] + (BOT - N[1]) * v + Math.cos(u * Math.PI / 2) * RY * (1 - v * .85)]; };
  const side = (u) => Array.from({ length: 13 }, (_, i) => cup(u, i / 12));
  s.part([...ell(RX, RY, 0, Math.PI, 0, 20), ...side(1), ...side(-1).reverse()], '#7a4d2d', { w: 1.8, paint: { angle: Math.PI / 2 } });
  const nW = 11, rows = 7, us = Array.from({ length: nW }, (_, i) => -.93 + i * 1.86 / (nW - 1));
  us.forEach((u, i) => band([0, .2, .45, .7, .88, 1].map((v) => cup(u, v)), 20, 7, cols[i % 3], false));
  for (let r = 0; r < rows; r++) { const v = .13 + r * .118, w = 23 - r * 1.1; for (let i = -1; i < nW; i++) if ((i + r) % 2 === 0) { const c = i < 0 ? -1 : us[i], h = .115, a = Math.max(-.97, c - h), b = Math.min(.97, c + h); if (b - a < .12) continue; band([0, .33, .66, 1].map((t) => { const p = cup(lerp(a, b, t), v); return [p[0], p[1] + s.rand(-1, 1)]; }), w, w, cols[(r + i + 3) % 3]); } }
  // twisted rim
  for (let i = 0; i < 23; i++) { const u = Math.PI - (i + .5) / 23 * Math.PI, c = [N[0] + Math.cos(u) * RX, N[1] + Math.sin(u) * RY], tan = Math.atan2(-Math.cos(u) * RY, Math.sin(u) * RX), l = 13 + 8 * Math.sin(u); s.part(spline([go(c, tan + 2.7, l), go(c, tan - 1.9, 9), go(c, tan - .4, l + 2), go(c, tan + 1.2, 9)], true, 2), cols[i % 3], { w: 1.5, paint: { angle: tan - .4 } }); s.line([go(c, tan + 2.7, l * .6), go(c, tan - .4, l * .6)], { w: .7 }); }
  // the three stems spreading under the cup
  const ends = [[[430, 612], [352, 560]], [[502, 610], [500, 552]], [[580, 612], [650, 556]]], order = [0, 1, 2].sort((a, b) => X(664, a) - X(664, b));
  for (const i of [0, 2, 1]) { const k = order[i], t = band([[X(690, k), 690], [X(676, k), 676], [X(662, k), 660], ...ends[i]], 25, 5, cols[k]); s.hatch(t.spine, 6, { w: .7, gap: 11 }); }
  return s;
};
