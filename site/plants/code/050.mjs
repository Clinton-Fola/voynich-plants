// Feastwort (invented).
//   roots   three thick roots plaited together like bread, then parting over the ground
//   stem    ochre-green, twisted, passing straight through the middle of every leaf
//   strange the leaves are round tables, one above another and smaller toward the top; small goblet flowers stand on
//           them as if the table were laid, and red drops hang on threads from the rims
//   flower  one large scaled bud at the top, rose at the tips and ochre at the base, half open
//   colour  teal and olive, ochre, dull rose, red, browns
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade, form } from 'voynich-plants';

const TEAL = mix(C.teal, C.sap, .2), OLIVE = mix(C.sap, C.olive, .4), STEM = mix(C.sap, C.ochre, .42), RED = '#b8392a', ROSE = '#a8485a', GOLD = mix(C.ochre, '#dcb45c', .35);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], TAU = Math.PI * 2, UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 50, title: 'Feastwort' });
  const spine = spline([[500, 1085], [488, 960], [512, 770], [490, 590], [506, 440], [498, 300]], false, 2);
  const onStem = (y) => spine.reduce((b, p) => Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b);

  // ---- the plaited root: each strand swings from side to side, and is over the others for half of every swing
  s.reseed(3);
  const Y0 = 1062, Y1 = 1262, turns = 1.34, cols = [C.tan, mix(C.tan, '#a5563a', .45), mix(C.tan, C.ochre, .5)];
  const ends = [[[440, 1282], [388, 1300], [292, 1290], [172, 1352]], [[556, 1290], [622, 1308], [722, 1294], [842, 1346]], [[502, 1290], [516, 1332], [488, 1380]]];
  const strands = [0, 1, 2].map((k) => { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, ph = t * turns * TAU + k * TAU / 3; pts.push([500 + 33 * Math.sin(ph) * (.45 + .55 * Math.min(1, t * 4)), lerp(Y0, Y1, t)]); } return { k, pts }; });
  const order = strands.slice().sort((a, b) => a.pts.at(-1)[0] - b.pts.at(-1)[0]); const way = [ends[0], ends[2], ends[1]];
  order.forEach((st, i) => { st.path = [...st.pts.slice(0, -2), ...way[i]]; });
  const W = (y) => y < Y1 ? lerp(17, 14, (y - Y0) / (Y1 - Y0)) : 14;
  for (const st of [order[1], order[0], order[2]]) {
    const sp = spline(st.path, false, 2), n = sp.length, cut = sp.findIndex((p) => p[1] >= Y1), l = [], r = [];
    sp.forEach((p, i) => { if (i % 4 && i < n - 1) return; const q = along(sp, Math.min(.999, i / (n - 1))), w = i < cut ? W(p[1]) : lerp(14, 1, ((i - cut) / (n - cut)) ** .8); l.push(go(q.p, q.a + 1.57, w)); r.push(go(q.p, q.a - 1.57, w)); });
    for (const t of [.66, .74, .82, .9]) { const q = along(sp, t), a = Math.PI / 2 + s.rand(-.7, .7); s.line(spline([q.p, go(q.p, a, 20), go(q.p, a + s.rand(-.4, .4), 46)], false, 2), { w: .9 }); }
    s.part([...l, ...r.reverse()], cols[st.k], { w: 1.7 }); s.hatch(sp.slice(cut, -30), 6, { w: .65, gap: 7 }); st.sp = sp; st.cut = cut;
  }
  const over = [];
  for (const st of strands) for (let m = 0; m < 4; m++) { const a = m * Math.PI, f = (ph) => (ph - st.k * TAU / 3) / (turns * TAU), t0 = f(a - .12), t1 = f(a + Math.PI * .74); if (t1 > .02 && t0 < 1) over.push([Math.max(0, t0), Math.min(1, t1), st]); }
  over.sort((a, b) => a[0] - b[0]);
  for (const [t0, t1, st] of over) {
    const f = (t) => st.sp.findIndex((p) => p[1] >= lerp(Y0, Y1 - 1, t)), n = st.sp.length, i0 = Math.max(0, f(t0)), i1 = t1 >= 1 ? n - 1 : f(t1); if (i1 - i0 < 8) continue;
    // the last piece of a strand runs on to the tip of its root, so no cut shows
    const sub = st.sp.slice(i0, Math.min(i1, f(1))), l = [], r = [];
    for (let i = i0; i <= i1; i += 4) { const q = along(st.sp, Math.min(.999, i / (n - 1))), w = i < st.cut ? W(st.sp[i][1]) : lerp(14, 1, ((i - st.cut) / (n - st.cut)) ** .8); l.push(go(q.p, q.a + 1.57, w)); r.push(go(q.p, q.a - 1.57, w)); }
    const poly = [...l, ...r.slice().reverse()], w = W(sub[0][1]), tb = { spine: sub };
    s.at(s.z + 1); s.paperFill(poly); s.paint(poly, cols[st.k], { angle: along(sub, .5).a, inset: 0, shift: [0, 0], wander: .5, wet: .6 }); s.line(l, { w: 1.7, noBreak: true }); s.line(r, { w: 1.7, noBreak: true });
    if (t1 >= 1) s.hatch(st.sp.slice(st.cut, -30), 6, { w: .65, gap: 7 });
    for (const d of [-.4, .1, .5]) s.line([.15, .4, .65, .88].map((t) => { const q = along(tb.spine, t); return go(q.p, q.a + 1.57, w * d); }), { w: .65, noBreak: true });
  }

  // ---- a goblet flower standing on a leaf. p is its foot
  const goblet = (p, k, tilt, color) => {
    const a = UP + tilt, at = (x, y) => go(go(p, a, y * k), a + Math.PI / 2, x * k);
    s.part(tube([p, at(-1.5, 16), at(0, 34)], 5 * k, 5 * k), STEM, { w: 1.2 });
    s.part(blob(p, 7.5 * k, 3.4 * k, { n: 20, seed: s.sd() }), OLIVE, { w: 1.1 });
    s.part(spline([at(-20, 66), at(-10, 72), at(0, 74), at(10, 72), at(20, 66), at(10, 60), at(0, 58), at(-10, 60)], true, 1.5), shade(color, -.35), { w: 1.2 });
    for (const x of [-7, 0, 7]) { s.line([at(x * .6, 62), at(x, 82 - Math.abs(x) * .5)], { w: .9, noBreak: true }); s.dots([at(x, 83 - Math.abs(x) * .5), at(x + .8, 84 - Math.abs(x) * .5)], { r: 2.6 * k, gap: .7, color: RED, op: 1 }); }
    s.part(spline([at(-4, 30), at(-15, 38), at(-20, 52), at(-22, 67), at(-14, 63), at(-7, 69), at(0, 61), at(8, 69), at(14, 62), at(22, 66), at(20, 52), at(14, 38), at(4, 30)], true, 1.4), color, { w: 1.5, paint: { angle: a, wet: .6 } });
    for (const x of [-10, 0, 10]) s.line(spline([at(x * .4, 35), at(x * 1.05, 48), at(x * 1.15, 59)], false, 1), { w: .6, noBreak: true });
    s.part(blob(at(0, 31), 7 * k, 4 * k, { n: 20, rotA: tilt, seed: s.sd() }), OLIVE, { w: 1.1 });
  };

  // ---- a table leaf: a wavy round leaf seen from a little above
  const table = (c, R, sq, tilt, n, color, spin, clear = []) => {
    const P = (d, r) => { const x = Math.cos(d) * r * R, y = Math.sin(d) * r * R * sq; return [c[0] + x * Math.cos(tilt) - y * Math.sin(tilt), c[1] + x * Math.sin(tilt) + y * Math.cos(tilt) - (1 - Math.min(1, r)) * R * .035]; };
    const L = []; for (let i = 0; i < n; i++) L.push({ d: spin + (i + s.rand(-.13, .13)) * TAU / n, r: s.rand(.95, 1.06) });
    // a drop that would hang in front of a cup below gets a shorter thread, or is left out
    const drops = L.filter((l) => Math.sin(l.d) > .12).map((l) => { const p = P(l.d, l.r * .985), full = s.rand(24, 50) * (.55 + R / 600), hits = (n) => clear.some(([x, y]) => Math.abs(p[0] - x) < 36 && p[1] + n + 28 > y); return { p, len: !hits(full) ? full : hits(9) ? 0 : 9 }; }).filter((d) => d.len && Math.abs(d.p[0] - 500) > 36);
    // the threads start under the rim, so they go down first
    for (const d of drops) { d.e = [d.p[0] + s.rand(-3, 3), d.p[1] + d.len]; s.line(spline([[d.p[0], d.p[1] - 5], [d.p[0] + s.rand(-3, 3), d.p[1] + d.len * .5], d.e], false, 2), { w: 1.3, noBreak: true }); }
    const o = []; L.forEach((l, i) => { const nx = L[(i + 1) % n], gap = ((nx.d - l.d) % TAU + TAU) % TAU; o.push(P(l.d - .09, l.r * .985), P(l.d, l.r), P(l.d + .09, l.r * .985), P(l.d + gap / 2, .885)); });
    s.part({ outline: spline(o, true, 2), mid: [P(Math.PI, .9), c, P(0, .9)], angle: tilt }, color, { w: 1.9, rib: false, paint: { wet: .4 } });
    const ring = (r, w) => { const q = []; for (let i = 0; i < 40; i++) q.push(P(i / 40 * TAU, r * (1 + w * Math.cos(i / 40 * TAU * n)))); return spline(q, true, 2); };
    s.paint(ring(.56, .06), shade(color, .24), { angle: tilt, wet: .2 }); s.paint(ring(.27, .05), shade(mix(color, C.ochre, .55), -.05), { angle: tilt, wet: .3 });
    for (const l of L) {
      s.line(spline([P(l.d + .06, .1), P(l.d + .03, .5), P(l.d, l.r * .92)], false, 2), { w: 1, noBreak: true });
      for (const sd of [-1, 1]) for (const [a, b] of [[.45, .68], [.64, .84]]) s.line(spline([P(l.d + .02, a), P(l.d + sd * TAU / n * .18, (a + b) / 2 + .02), P(l.d + sd * TAU / n * .33, b)], false, 2), { w: .65, noBreak: true });
    }
    for (const d of drops) { const r = s.rand(7.5, 10) * (.7 + R / 1100); s.part(spline([[d.e[0], d.e[1] - r * 1.1], [d.e[0] - r * .55, d.e[1] + r * .2], [d.e[0] - r, d.e[1] + r * 1.3], [d.e[0] - r * .5, d.e[1] + r * 2.15], [d.e[0] + r * .5, d.e[1] + r * 2.15], [d.e[0] + r, d.e[1] + r * 1.3], [d.e[0] + r * .55, d.e[1] + r * .2]], true, 1.2), RED, { w: 1.4, paint: { wet: .7 } }); s.paint(blob([d.e[0] - r * .35, d.e[1] + r * 1.1], r * .22, r * .42), shade(RED, .5)); }
    return P;
  };

  // ---- the stem between two heights, twisted
  const piece = (y0, y1, w0, w1) => {
    const sub = spine.filter((p) => p[1] <= y0 && p[1] >= y1), n = 24, l = [], r = [];
    for (let i = 0; i <= n; i++) { const t = i / n, q = along(sub, Math.min(.999, t)), w = lerp(w0, w1, t) * (1 + .28 * (1 - t) ** 6 + .1 * Math.sin(Math.PI * t)); l.push(go(q.p, q.a + 1.57, w)); r.push(go(q.p, q.a - 1.57, w)); }
    s.part([...l, ...r.reverse()], STEM, { w: 1.9, paint: { angle: UP, wet: .5 } });
    const L = y0 - y1, m = Math.floor(L / 21);
    for (let i = 0; i < m; i++) { const t = (i + .5) / m, w = lerp(w0, w1, t) * .93; const q = (u, k) => { const h = along(sub, Math.min(.99, Math.max(.01, u))); return go(h.p, h.a + 1.57, w * k); }; s.line(spline([q(t - 9 / L, 1), q(t - 5 / L, .3), q(t + 5 / L, -.3), q(t + 9 / L, -1)], false, 1.5), { w: .9, noBreak: true }); }
  };

  // ---- from the ground up: stem, table, what stands on it, stem again
  const T = [ // height, radius, squash, tilt, points, colour, turn, goblets [direction, distance, size]
    [952, 372, .25, -.035, 17, TEAL, .1, [[-2.5, .68, 1.22], [-.62, .7, 1.12], [.2, .46, 1.2], [1.05, .66, 1.22], [2.45, .56, 1.28]]],
    [752, 292, .25, .05, 15, OLIVE, .25, [[-2.85, .74, 1.08], [-.32, .7, 1.14], [2.35, .55, 1.18], [.95, .62, 1.12]]],
    [574, 218, .26, -.06, 13, TEAL, .05, [[-2.5, .66, .96], [-.3, .66, 1], [2.05, .62, 1.02]]],
    [424, 148, .27, .06, 11, OLIVE, .2, [[2.9, .6, .8], [.35, .62, .84]]]];
  s.reseed(9);
  piece(1085, 940, 25, 20);
  s.part(blob([500, 1074], 40, 17, { lumps: 6, lumpAmp: .1, seed: 6 }), mix(C.tan, STEM, .35), { w: 1.7 }); s.line(spline([[470, 1074], [500, 1081], [530, 1073]], false, 2), { w: .8 }); s.line(spline([[476, 1066], [500, 1071], [526, 1065]], false, 2), { w: .7 });
  T.forEach(([y, R, sq, tilt, n, col, spin, cups], i) => {
    s.reseed(20 + i);
    const c = onStem(y), below = T[i - 1], clear = below ? below[7].map(([d, r, k]) => [onStem(below[0])[0] + Math.cos(d) * r * below[1], below[0] + Math.sin(d) * r * below[1] * below[2] - 88 * k]) : [], P = table(c, R, sq, tilt, n, col, spin, clear), next = i < 3 ? T[i + 1][0] - 6 : 292;
    const back = cups.filter(([d]) => Math.sin(d) < 0), front = cups.filter(([d]) => Math.sin(d) >= 0);
    for (const [d, r, k] of back) goblet(P(d, r), k, s.rand(-.12, .12), i % 2 ? ROSE : GOLD);
    piece(c[1] + 2, next, 20 - i * 2.4, 18 - i * 2.4);
    s.part(blob([c[0], c[1] + 1], 27 - i * 3, 9 - i, { lumps: 6, lumpAmp: .1, seed: 5 + i }), mix(STEM, C.ochre, .4), { w: 1.5 });
    for (const [d, r, k] of front) goblet(P(d, r), k, s.rand(-.12, .12), i % 2 ? ROSE : GOLD);
  });

  // ---- the scaled bud at the top, back rows first
  s.reseed(41);
  const B = [498, 300], SCALE = [[0, .16], [.2, .29], [.48, .33], [.74, .22], [.92, .07], [1, 0], [.92, -.08], [.74, -.23], [.48, -.32], [.2, -.28], [0, -.16]];
  const row = (n, spread, len, y, color, wide) => {
    const idx = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
    for (const i of idx) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = UP + u * spread + s.rand(-.03, .03), b = [B[0] + u * 26, B[1] - y + Math.abs(u) * 5], e = go(b, a, len * (1 - .1 * Math.abs(u)) * s.rand(.96, 1.05));
      const f = s.part(form(SCALE, b, e, { wide, bend: -u * .07, curl: u * .1, seed: s.sd(), jit: .01 }), color, { w: 1.6, paint: { wet: .7 } }), L = dist(b, e);
      s.paint(spline([[.62, .25], [.76, .18], [.97, 0], [.76, -.18], [.62, -.25], [.7, 0]].map(([x, v]) => go(go(b, f.angle, x * L), f.angle + 1.57, (v * wide * .9 - u * .07 * Math.sin(Math.PI * x) + u * .1 * x ** 3) * L)), true, 2), shade(ROSE, -.2), { angle: f.angle, wander: 1.2 });
      for (const v of [-.14, .14]) s.line(spline([.12, .4, .68].map((x) => go(go(b, f.angle, x * L), f.angle + 1.57, (v * wide * (1 - x * .4) - u * .07 * Math.sin(Math.PI * x)) * L)), false, 2), { w: .6, noBreak: true }); }
  };
  row(5, .5, 214, 6, shade(ROSE, -.08), .8); row(6, .8, 186, 4, ROSE, .82); row(5, .86, 150, 2, mix(ROSE, GOLD, .35), .95); row(6, 1.15, 116, 0, mix(ROSE, GOLD, .6), 1); row(5, 1.2, 80, -2, GOLD, 1.12);
  for (const u of [-1, 1, 0]) s.part(form([[0, .2], [.4, .26], [1, 0], [.4, -.26], [0, -.2]], [B[0] + u * 11, B[1] + 8], go([B[0] + u * 11, B[1] + 4], UP + u * 1.25, 50), { bend: -u * .1, seed: s.sd() }), OLIVE, { w: 1.3 });
  s.part(blob([B[0], B[1] + 6], 21, 10, { lumps: 5, lumpAmp: .08, seed: 8 }), STEM, { w: 1.5 });
  return s;
};
