// Spinnerwort (invented)
//   roots   woody crown; rootlets hung with silk-wrapped sacs, one split and showing its seeds
//   stem    one stout stem dividing in three: two long arms bowed like a hoop, and a short one that holds the flower
//   web     real threads, from the arms to the flower, with a sagging spiral and beads of dew
//   leaves  round, stalked from the middle of the back edge, drawn in between the ribs like a web pulled tight, ring veins
//   flower  eight jointed petals round a fat striped ovary: a spider at the centre of its web
//   caught  little blue two-winged blossoms stuck in the threads
//   buds    young spiders, legs folded, let down on threads
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, mixp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const RED = '#a93a2c', PLUM = '#5c2f3f', GOLD = '#cf9a3a', BLUE = '#3f6493', GREEN = mix(C.sap, C.olive, .2), TEAL = mix(C.teal, C.sap, .3), PALE = mix(C.sap, '#d5cfa9', .4), STEM = mix(C.olive, PLUM, .3), SILK = '#dccfae';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 92, title: 'Spinnerwort' });
  const W = [498, 405];

  // a leaf like a small web. c = where the stalk meets it, a = the way it points
  const webLeaf = (c, a, R, color, n = 9) => {
    const ribs = []; for (let i = 0; i < n; i++) { const u = (i / (n - 1) * 2 - 1); ribs.push([a + u * 2.55 + s.rand(-.05, .05), R * (1 - .42 * Math.abs(u) ** 1.5) * s.rand(.94, 1.06)]); }
    const tips = ribs.map(([h, l]) => go(c, h, l)), pts = [go(c, a + Math.PI, R * .1)];
    const sag = (p, q, k) => { const m = mixp(p, q, .5); return mixp(m, c, k); };
    tips.forEach((t, i) => { if (i) { pts.push(mixp(tips[i - 1], sag(tips[i - 1], t, .2), .5), sag(tips[i - 1], t, .15), mixp(t, sag(tips[i - 1], t, .2), .5)); } pts.push(t); });
    // straight joins at the tips keep them sharp
    const out = []; for (let i = 0; i < pts.length; i++) out.push(pts[i]);
    s.part({ outline: spline(out, true, 1.2), mid: [c, go(c, a, R * .9)], angle: a }, color, { w: 1.5, rib: false, paint: { wet: .5 } });
    for (const [h, l] of ribs) s.line([c, go(c, h + .02, l * .5), go(c, h, l * .95)], { w: .9, noBreak: true, wob: .3 });
    for (const k of [.28, .48, .68, .85]) for (let i = 1; i < n; i++) { const p = go(c, ribs[i - 1][0], ribs[i - 1][1] * k), q = go(c, ribs[i][0], ribs[i][1] * k); s.line(spline([p, sag(p, q, .14), q], false, 2), { w: .6, noBreak: true, wob: .2 }); }
    s.part(blob(c, R * .06, R * .055, { seed: s.sd() }), PALE, { w: 1 });
  };
  const stalked = (from, c, a, R, color, bow = 20) => { const m = mixp(from, c, .5); s.part(tube([from, [m[0], m[1] + bow], c], 8, 5), STEM, { w: 1.3 }); webLeaf(c, a, R, color); };

  // a silk sac wound round with thread
  const sac = (c, rx, ry, rotA, open) => {
    s.part(blob(c, rx, ry, { rotA, seed: s.sd(), squash: .12 }), SILK, { w: 1.5, paper: '#f8f1dd', paint: { wet: .4, streak: .7 } });
    for (let i = -3; i <= 3; i++) { const x = i / 3.9 * ry, w = rx * Math.sqrt(1 - (x / ry) ** 2) * .9, k = i % 2 ? .22 : -.25; const f = (u, v) => go(go(c, rotA, u), rotA + Math.PI / 2, v); s.line(spline([f(-w, x - k * rx), f(0, x + rx * .16), f(w, x + k * rx)], false, 2), { w: .7, noBreak: true }); }
    if (open) { const hole = spline([go(c, rotA + 1.57, -ry * .5), go(c, rotA, rx * .42), go(c, rotA + 1.57, ry * .55), go(c, rotA, -rx * .4)], true, 2); s.part(hole, PLUM, { w: 1.4 });
      for (const [x, y] of [[0, -11], [-6, 0], [6, 2], [-2, 12], [2, 24], [0, -22]]) s.part(blob([c[0] + x, c[1] + y], 6, 5.5, { seed: s.sd() }), GOLD, { w: 1 }); }
  };

  // ---- roots and sacs
  s.reseed(3);
  const rts = [[[480, 1190], [400, 1215], [310, 1200], [225, 1232]], [[485, 1200], [430, 1250], [370, 1262], [330, 1292]], [[500, 1205], [488, 1255], [470, 1290], [462, 1305]], [[515, 1205], [560, 1250], [600, 1258], [622, 1286]], [[520, 1190], [610, 1216], [700, 1196], [772, 1236]]];
  for (const r of rts) { const t = s.part(root(r, 17, 4), C.tan, { w: 1.3 }); s.hatch(t.spine, 4, { w: .6, gap: 7 });
    for (const u of [.4, .62]) { const q = along(t.spine, u); s.line(spline([q.p, go(q.p, q.a + .9, 22), go(q.p, q.a + .5, 46)], false, 2), { w: 1, noBreak: true }); } }
  sac([222, 1262], 26, 35, .12); sac([326, 1325], 30, 40, .1); sac([461, 1337], 27, 36, -.05); sac([628, 1328], 34, 45, -.08, true); sac([778, 1268], 26, 35, -.15);

  // ---- the frame, worked out first
  const L = tube([[496, 935], [372, 868], [222, 735], [138, 545], [146, 320], [262, 128]], 20, 6), R = tube([[504, 862], [628, 838], [782, 742], [866, 590], [858, 405], [772, 262]], 20, 6), M = tube([[500, 1200], [482, 1070], [508, 900], [486, 730], [512, 590], [498, 440]], 28, 9);

  // ---- leaves
  s.reseed(9);
  const on = (t, u) => along(t.spine, u).p;
  stalked(on(M, .11), [262, 1086], Math.PI + .2, 134, GREEN, -14); stalked(on(M, .07), [742, 1118], -.2, 104, TEAL, -14);
  stalked(on(M, .29), [352, 938], Math.PI + .75, 74, TEAL, 14); stalked(on(M, .2), [690, 948], -.55, 122, GREEN, 14);
  stalked(on(L, .47), [104, 672], Math.PI - .15, 66, PALE, 6); stalked(on(R, .45), [888, 728], .2, 70, GREEN, 6);
  stalked(on(L, .93), [178, 170], UP - .8, 62, GREEN, 3); stalked(on(R, .93), [842, 232], UP + .75, 68, TEAL, 3);

  // ---- stems
  for (const t of [L, R]) { s.part(t, STEM, { w: 1.6 }); s.hatch(t.spine, 5, { w: .6, gap: 10 }); }
  s.part(M, STEM, { w: 1.7 }); s.hatch(M.spine, 8, { w: .7, gap: 8 });
  s.part(blob([500, 1202], 44, 22, { seed: 5, lumps: 6, lumpAmp: .1 }), mix(C.tan, C.rust, .4), { w: 1.6 }); s.hatch([[468, 1202], [500, 1197], [532, 1203]], 9, { w: .8, gap: 7 });
  s.part(blob([501, 928], 21, 14, { seed: 4 }), STEM, { w: 1.4 }); s.part(blob([505, 862], 19, 13, { seed: 6 }), STEM, { w: 1.4 });
  for (const [t, e] of [[L, 1], [R, -1]]) { const q = along(t.spine, .985), a = q.a, f = (h, l) => go(q.p, a + e * h, l); s.part(tube([q.p, f(.1, 22), f(.7, 40), f(1.35, 38), f(1.6, 24), f(1.15, 22)], 7, 3), STEM, { w: 1.2 }); }

  // ---- the web
  s.reseed(14); s.at(s.z + 1);
  const tl = L.spine.at(-1), tr = R.spine.at(-1), bridge = spline([tl, [400, 188], [530, 222], [660, 246], tr], false, 2);
  s.line(bridge, { w: 1.3, noBreak: true, wob: .3 });
  const anchors = [...[.985, .87, .74, .6, .45, .27].map((u) => on(L, u)), along(M.spine, .56).p, ...[.27, .45, .6, .74, .87, .985].map((u) => on(R, u)), ...[.8, .6, .4, .2].map((u) => along(bridge, u).p)];
  const N = anchors.length;
  for (const p of anchors) s.line([W, mixp(W, p, .5), p], { w: .95, noBreak: true, wob: .25 });
  const dew = [];
  for (let k = 0; k < 11; k++) for (let i = 0; i < N; i++) { // a true spiral: each turn starts where the last one stopped
    const f = (j) => .26 + (k + j / N) * .062, p = mixp(W, anchors[i], f(i)), q = mixp(W, anchors[(i + 1) % N], f(i + 1)), m = mixp(mixp(p, q, .5), W, .07);
    if (k === 7 && i > 8 && i < 11) continue; if (k === 8 && i === 9) continue; // a torn place
    s.line(spline([p, m, q], false, 3), { w: .7, noBreak: true, wob: .15 }); if (s.rand(0, 1) < .13) dew.push(m);
  }
  for (const p of dew) s.part(blob([p[0], p[1] + 3], 4.4, 5.2, { seed: s.sd() }), mix(BLUE, '#dfe6e2', .55), { w: .9 });

  // ---- blossoms caught in the web
  const fly = (p, a, k) => {
    const f = (x, y) => go(go(p, a, x * k), a + Math.PI / 2, y * k);
    for (const e of [-1, 1]) { s.part(spline([f(0, 0), f(-14, e * 14), f(-32, e * 27), f(-45, e * 24), f(-44, e * 11), f(-22, e * 3)], true, 2), BLUE, { w: 1.2, rib: false, paint: { angle: a + e * .5 } }); for (const [x, y] of [[-40, 21], [-41, 13]]) s.line([f(-5, e * 3), f(x * .6, e * y * .75), f(x, e * y)], { w: .5, noBreak: true }); }
    s.part(spline([f(9, 0), f(3, -6), f(-14, -6), f(-27, 0), f(-14, 6), f(3, 6)], true, 2), GOLD, { w: 1.2 }); for (const x of [-4, -11, -18]) s.line([f(x, -5), f(x - 1, 0), f(x, 5)], { w: .7, noBreak: true });
    s.part(blob(f(12, 0), 6.5 * k, 6 * k, { seed: s.sd() }), PLUM, { w: 1 }); for (const e of [-1, 1]) s.line([f(16, e * 2), f(24, e * 5), f(28, e * 11)], { w: .8, noBreak: true });
  };
  fly([268, 372], .5, .95); fly([738, 350], 2.5, 1); fly([335, 610], -1.1, .85); fly([708, 590], -2.2, .95); fly([392, 246], 1.9, .75);

  // ---- the flower: eight jointed petals, then the ovary
  s.reseed(33);
  const leg = (from, a, l1, bend, l2, w) => {
    const knee = go(from, a, l1), h = a + bend, tip = go(go(knee, h, l2 * .6), h + bend * .35, l2 * .42);
    const lower = tube([knee, go(knee, h, l2 * .55), tip], w * 1.25, 3), upper = tube([from, go(go(from, a, l1 * .5), a - bend, l1 * .05), knee], w * 1.1, w * 1.7);
    s.part(lower, RED, { w: 1.4 }); for (const u of [.3, .55]) { const q = along(lower.spine, u), v = along(lower.spine, u + .09), hw = w * .55 * (1 - u * .8); s.paint([go(q.p, q.a + 1.57, hw), go(v.p, v.a + 1.57, hw), go(v.p, v.a - 1.57, hw), go(q.p, q.a - 1.57, hw)], GOLD, { inset: 0, wander: .5 }); s.line([go(q.p, q.a + 1.57, hw), go(q.p, q.a - 1.57, hw)], { w: .8, noBreak: true }); }
    s.part(upper, RED, { w: 1.4 }); s.line(upper.spine.slice(4, -4), { w: .6, noBreak: true });
    s.part(blob(knee, w * .95, w * .9, { seed: s.sd() }), PLUM, { w: 1.2 });
    for (const t of [lower, upper]) for (let u = .12; u < .95; u += .13) for (const e of [-1, 1]) { const q = along(t.spine, u); s.line([go(q.p, q.a + e * 1.57, w * .62 * (t === lower ? 1 - u * .65 : 1)), go(q.p, q.a + e * 1.1, w * .62 * (t === lower ? 1 - u * .65 : 1) + 7)], { w: .6, noBreak: true, wob: .1 }); }
  };
  const X = [W[0], W[1] + 22];
  for (const e of [-1, 1]) { const f = (u) => e > 0 ? u : Math.PI - u, j = s.rand(-.05, .05);
    leg(go(X, f(-.7), 14), f(-.95 + j), 92, e * -.62, 88, 13); leg(go(X, f(-.2), 16), f(-.36 - j), 98, e * -.5, 82, 13);
    leg(go(X, f(.3), 16), f(.22 + j), 92, e * .55, 88, 13); leg(go(X, f(.9), 14), f(.78 - j), 82, e * .62, 100, 13); }
  // a ruff of small pale petals behind the ovary, and sepals under it, so it's a flower too
  for (let i = 0; i < 17; i++) { const h = UP + (i - 8) * .31 + s.rand(-.05, .05), c = [W[0], W[1] - 47], b = go(c, h, 30), l = s.rand(47, 58) + 9 * Math.abs(Math.sin(h)); s.part(spline([go(b, h + 1.57, 7), go(go(b, h, l * .6), h + 1.57, 10), go(b, h + .04, l), go(go(b, h, l * .6), h - 1.57, 10), go(b, h - 1.57, 7)], true, 2), '#ecd9a6', { w: 1.2, paper: '#fbf4df', rib: false, paint: { angle: h } }); s.line([go(b, h, 14), go(b, h, l * .8)], { w: .6, noBreak: true }); }
  for (const e of [-1.05, -.4, .3, 1]) { const q = [X[0], X[1] + 26], h = Math.PI / 2 + e; s.part(spline([go(q, h + 1.57, 6), go(go(q, h, 20), h + 1.57, 7), go(q, h + .15, 42), go(go(q, h, 20), h - 1.57, 7), go(q, h - 1.57, 6)], true, 2), GREEN, { w: 1.2, rib: false }); }
  { const c = [W[0], W[1] - 47], b = blob(c, 45, 57, { seed: 21, squash: -.08 }); s.part(b, GOLD, { w: 1.8, paint: { angle: UP, wet: .5 } });
    for (const [y, w] of [[-34, 26], [-14, 38], [8, 40], [28, 32]]) { s.paint(spline([[c[0] - w, c[1] + y], [c[0] - w * .5, c[1] + y - 9], [c[0], c[1] + y - 1], [c[0] + w * .5, c[1] + y - 9], [c[0] + w, c[1] + y], [c[0] + w * .5, c[1] + y + 1], [c[0], c[1] + y + 10], [c[0] - w * .5, c[1] + y + 1]], true, 2), RED, { inset: .5, wander: 1 }); s.line(spline([[c[0] - w, c[1] + y], [c[0] - w * .5, c[1] + y - 9], [c[0], c[1] + y - 1], [c[0] + w * .5, c[1] + y - 9], [c[0] + w, c[1] + y]], false, 2), { w: .9, noBreak: true }); } }
  s.part(blob([X[0], X[1] + 8], 25, 27, { seed: 8 }), PLUM, { w: 1.6 });
  for (const [x, y, r] of [[-8, 18, 5], [8, 18, 5], [-15, 10, 3.4], [15, 10, 3.4]]) s.part(blob([X[0] + x, X[1] + y], r, r, { seed: s.sd() }), '#ead9a8', { w: 1 });

  // ---- buds let down on threads
  for (const [t, u, l, k] of [[L, .4, 95, 1], [L, .28, 50, .75], [R, .37, 42, .95]]) {
    const p = on(t, u), side = t === L ? -1 : 1, q = [p[0] + side * (u > .5 ? 8 : 0), p[1] + (u > .5 ? 6 : 8)], c = [q[0] + side * (u > .5 ? 26 : 2), q[1] + l * (u > .5 ? .8 : 1)];
    if (u > .5) continue;
    s.at(s.z + 1); s.line([q, mixp(q, c, .5), c], { w: 1, noBreak: true });
    for (const e of [-1, 1]) for (const [x, y] of [[20, -6], [22, 6], [17, 17]]) s.line(spline([[c[0], c[1] + 12 * k], [c[0] + e * x * k, c[1] + y * k + 6], [c[0] + e * x * .55 * k, c[1] + (y + 24) * k]], false, 2), { w: 1.6, noBreak: true, color: PLUM });
    s.part(blob([c[0], c[1] + 14 * k], 13 * k, 18 * k, { seed: s.sd() }), RED, { w: 1.4 }); s.line([[c[0] - 9 * k, c[1] + 11 * k], [c[0], c[1] + 16 * k], [c[0] + 9 * k, c[1] + 11 * k]], { w: .8, noBreak: true }); s.part(blob([c[0], c[1] + 34 * k], 7 * k, 6 * k, { seed: 2 }), PLUM, { w: 1.1 });
  }
  return s;
};
