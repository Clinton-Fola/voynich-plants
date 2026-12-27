// Quarrelcock (invented)
//   root       two banded spurs hooked through each other, with thin rootlets
//   stem       two smooth stems that cross once, then lean apart and turn back to face each other
//   leaves     curved like a cock's sickle feathers, barbed and split along one edge, sprung in tails from the outer side
//   flower     a cockerel's head: red comb petals, two horn-coloured bracts for a beak, hanging red wattles,
//              and a ruff of pointed hackle sepals down the neck
//   bud        between them, a speckled egg, cracked, with the comb showing
//   strange    the two flowers of one plant are squaring up to fight
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const RED = '#b93a2b', GOLD = '#cf9a3e', HORN = '#d9bf86', RUST = mix(C.rust, GOLD, .25), CREAM = '#e3d3a6';
const STEM = mix(C.sap, C.olive, .45), T1 = mix(C.teal, C.indigo, .35), T2 = mix(C.teal, C.olive, .25), T3 = mix(C.sap, C.teal, .4);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1440, seed: 82, title: 'Quarrelcock' });

  // a sickle leaf along a path: smooth on the outside of the curve, split into barbs on the inside
  const sickle = (pts, W, color, inner, splits = [.4, .62, .78]) => {
    const mid = spline(pts, false, 3), N = 22, h = (t) => W * Math.pow(Math.sin(Math.PI * Math.min(.995, .06 + .94 * Math.pow(t, .8))), .7);
    const side = (d) => { const o = []; for (let i = 1; i < N; i++) { const t = i / N, q = along(mid, t), cut = d === inner && splits.some((x) => Math.abs(x - t) < .5 / N + .001); o.push(go(q.p, q.a + d * H, h(t) * (cut ? .38 : d === inner ? s.rand(.95, 1.12) : .85))); } return o; };
    const A = side(-1), B = side(1), an = along(mid, .5).a;
    s.part({ outline: spline([mid[0], ...A, mid.at(-1), ...B.reverse()], true, 2.5), mid, angle: an }, color, { w: 1.6, rib: false, paint: { wet: .5, wander: 2 } });
    // darker toward the tip half
    const th = [.5, .62, .74, .86, .95]; s.paint(spline([...th.map((t) => go(along(mid, t).p, along(mid, t).a - inner * H, h(t) * .75)), ...th.reverse().map((t) => along(mid, t).p)], true, 2), mix(color, C.indigo, .55), { angle: an, streak: .7 });
    for (let i = 2; i < 40; i++) { const t = i / 42, q = along(mid, t); for (const d of [-1, 1]) { const u = Math.min(.98, t + .04), r = along(mid, u), e = go(r.p, r.a + d * H, h(u) * (d === inner ? .82 : .68) * (splits.some((x) => d === inner && Math.abs(x - u) < .035) ? .35 : 1)); s.line([q.p, [lerp(q.p[0], e[0], .5), lerp(q.p[1], e[1], .5)], e], { w: .55, noBreak: true, wob: .2 }); } }
    s.at(s.z + 1); s.part(tube(pts, 6, 1.5), CREAM, { w: .9 });
  };

  // ---- the head. x runs toward the beak, y runs up
  const cock = (p, lean, k, flip, { hackle, comb, gape, skin }) => {
    const at = (x, y) => { const X = x * k * flip, Y = -y * k, c = Math.cos(lean), n = Math.sin(lean); return [p[0] + X * c - Y * n, p[1] + X * n + Y * c]; }, P = (l) => l.map((v) => at(...v));
    const petal = (b, ang, L, W, color, { bend = 0, tip = .5, lines = 2, w = 1.4 } = {}) => {
      const m = []; let q = b; for (let i = 0; i <= 8; i++) { m.push(q); const r = ang + bend * i / 8; q = [q[0] + Math.cos(r) * L / 8, q[1] + Math.sin(r) * L / 8]; }
      const wd = (t) => W * (tip > .5 ? .5 + .62 * Math.sin(Math.PI * Math.pow(t, 1.5) * .8) : Math.pow(Math.sin(Math.PI * (.2 + .8 * t)), .8)), A = [], B = [];
      for (let i = 0; i < 8; i++) { const r = ang + bend * i / 8 + H, d = wd(i / 8) * s.rand(.92, 1.08); A.push([m[i][0] + Math.cos(r) * d, m[i][1] + Math.sin(r) * d]); B.push([m[i][0] - Math.cos(r) * d, m[i][1] - Math.sin(r) * d]); }
      const mid = P(m), an = along(mid, .5).a;
      s.part({ outline: spline([...P(A), mid[8], ...P(B).reverse()], true, 2), mid, angle: an }, color, { w, rib: false, paint: { angle: an, wet: .5, wander: 1.6 } });
      for (let j = 0; j < lines; j++) { const u = lines === 1 ? 0 : (j / (lines - 1) * 2 - 1) * .5; s.line(spline(P(m.slice(1, 7).map((c, i) => { const e = u < 0 ? B[i + 1] : A[i + 1]; return [lerp(c[0], e[0], Math.abs(u)), lerp(c[1], e[1], Math.abs(u))]; })), false, 2), { w: .65, noBreak: true, color: shade(color, -.5) }); }
    };
    // hackles, lowest row first
    const rows = [[-168, 74, 108, 9, 19], [-126, 62, 104, 8, 18], [-84, 50, 96, 7, 17], [-44, 41, 84, 6, 16], [-6, 43, 72, 7, 15]];
    rows.forEach(([y, half, L, n, W], r) => { const order = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
      for (const i of order) { const u = n === 1 ? 0 : i / (n - 1) * 2 - 1; petal([u * half, y - Math.abs(u) * -8], -H + u * .42 + s.rand(-.05, .05), L * s.rand(.9, 1.1), W, hackle[(i + r) % hackle.length], { bend: u * .28 + s.rand(-.08, .08), lines: 2 }); } });
    // comb, back to front
    comb.forEach(([x, y, a, L, W]) => petal([x, y], a, L, W, mix(RED, C.rust, s.rand(0, .3)), { tip: 1, lines: 3, w: 1.6, bend: s.rand(-.15, .15) }));
    // wattle behind, beak, skull, wattle in front
    petal([44, -14], -H + .28, 62, 13, shade(RED, -.15), { tip: 1, lines: 1 });
    const low = -gape;
    s.part(spline(P([[36, -4], [70, -8 + low * .5], [104, -10 + low], [84, -20 + low * .8], [52, -24 + low * .3], [34, -22]]), true, 2), mix(HORN, C.ochre, .3), { w: 1.6 });
    if (gape > 8) petal([52, -9], -.1 - gape * .006, 40, 4, RED, { lines: 0, w: 1 }); // a tongue, the style of the flower
    s.part(spline(P([[34, 34], [66, 30], [100, 20], [124, -2], [120, -11], [104, -3], [70, -3], [36, -4]]), true, 2), HORN, { w: 1.7, paint: { wet: .5 } });
    s.line(P([[62, 17], [70, 19], [76, 16]]), { w: 1.6, noBreak: true }); s.line(spline(P([[46, 26], [80, 20], [108, 8]]), false, 2), { w: .7, noBreak: true });
    s.part(spline(P([[46, 34], [30, 54], [2, 62], [-28, 52], [-46, 26], [-46, -8], [-34, -34], [-10, -44], [18, -40], [40, -28], [48, -6]]), true, 2), skin, { w: 1.8, paint: { wet: .55 } });
    // fine down on the back of the head
    for (let i = 0; i < 22; i++) { const a = s.rand(1.7, 4.4), d = s.rand(24, 44), x = Math.cos(a) * d, y = 6 + Math.sin(a) * d; s.line(P([[x, y], [x - 5, y - 5], [x - 8, y - 12]]), { w: .6, noBreak: true }); }
    // the bare red cheek and the eye, a small daisy-ringed seed
    s.part(spline(P([[44, 22], [26, 38], [2, 34], [-10, 14], [0, -8], [22, -18], [42, -10]]), true, 2), RED, { w: 1.3 });
    const e = at(17, 13), R = k * 11.5; s.part(blob(e, R, R * .95, { seed: 4 }), '#e8c35a', { w: 1.5 });
    for (let i = 0; i < 12; i++) s.line([go(e, i * .5236, R * .5), go(e, i * .5236, R * .85)], { w: .6, noBreak: true });
    s.dots([e, go(e, 1, .6), go(e, 3, .6)], { r: R * .42, gap: .6, op: 1, color: '#241a1c' }); s.line(spline(P([[2, 21], [16, 28], [34, 24]]), false, 2), { w: 1.8, noBreak: true });
    petal([38, -18], -H + .05, 74, 15, RED, { tip: 1, lines: 3, w: 1.6 });
  };

  // ---- roots: rootlets, then two spurs hooked through each other
  s.reseed(2);
  for (const r of [[[470, 1240], [400, 1246], [350, 1286], [292, 1292]], [[462, 1280], [410, 1310], [380, 1356], [330, 1372]], [[636, 1240], [700, 1250], [748, 1290], [812, 1290]], [[646, 1282], [696, 1316], [722, 1360], [776, 1380]], [[506, 1335], [490, 1384], [500, 1400], [486, 1420]], [[602, 1335], [612, 1386], [600, 1402], [616, 1422]]]) s.part(root(r, 9, 1.5), C.tan, { w: 1.1 });
  const spur = (pts, w0, w1, color, from = 0, to = 1, fine = true) => {
    const full = tube(pts, w0, w1), n = full.spine.length, sl = full.spine.slice(Math.floor(n * from), Math.ceil(n * to));
    const t = s.part(from || to < 1 ? tube(sl.filter((_, i) => i % 6 === 0 || i === sl.length - 1), lerp(w0, w1, from), lerp(w0, w1, to)) : full, color, { w: 1.8, paint: { wet: .6 } });
    if (fine) for (let i = 1; i < 26 * (to - from); i++) { const u = i / (26 * (to - from)), q = along(t.spine, u), h = lerp(lerp(w0, w1, from), lerp(w0, w1, to), u) / 2 * .86; s.line(spline([go(q.p, q.a - H, h), go(q.p, q.a, h * .4), go(q.p, q.a + H, h)], false, 2), { w: i % 3 ? .6 : 1.2, noBreak: true }); }
    return t;
  };
  const S1 = [[498, 1176], [462, 1240], [476, 1318], [560, 1352], [640, 1326], [676, 1262], [716, 1226]], S2 = [[612, 1176], [650, 1236], [632, 1312], [556, 1300], [486, 1270], [440, 1206], [388, 1172]];
  spur(S1, 62, 5, mix(C.tan, GOLD, .3)); spur(S2, 60, 5, mix(C.tan, C.rust, .35));

  // ---- the tails
  s.reseed(9);
  const L1 = [[596, 1190], [586, 1070], [500, 930], [380, 810], [312, 680], [330, 480]], L2 = [[512, 1190], [528, 1070], [612, 925], [738, 800], [806, 650], [786, 440]];
  const A = tube(L1, 27, 19), B = tube(L2, 27, 19);
  const tail = (t, u, list) => { for (const [du, d1, d2, d3, W, c, inn, sp] of list) { const p = along(t.spine, u + du).p; sickle([p, [p[0] + d1[0], p[1] + d1[1]], [p[0] + d2[0], p[1] + d2[1]], [p[0] + d3[0], p[1] + d3[1]]], W, c, inn, sp); } };
  tail(A, .5, [[.1, [-90, -110], [-190, -130], [-270, -40], 25, T1, -1], [.06, [-100, -50], [-210, -30], [-280, 90], 28, T2, -1, [.35, .55, .8]], [.01, [-90, 0], [-190, 60], [-230, 200], 27, T1, -1, [.5, .7]], [-.05, [-70, 40], [-140, 130], [-150, 260], 23, T3, -1]]);
  tail(B, .5, [[.1, [80, -120], [180, -160], [268, -90], 24, T2, 1, [.45, .7]], [.05, [100, -60], [210, -60], [290, 50], 28, T1, 1], [.0, [100, -10], [200, 40], [256, 170], 28, T3, 1, [.38, .58, .8]], [-.05, [70, 40], [150, 110], [176, 250], 24, T1, 1, [.55, .75]]]);
  // low leaves near the ground
  sickle([along(B.spine, .06).p, [430, 1110], [330, 1090], [220, 1150]], 24, T2, -1, [.5, .72]); sickle([along(A.spine, .06).p, [680, 1105], [780, 1080], [890, 1130]], 25, T3, 1, [.42, .66]);

  // ---- the egg bud between them, then the stems
  s.reseed(15);
  s.part(tube([[556, 1010], [562, 900], [548, 800], [556, 742]], 13, 10), STEM, { w: 1.5 });
  { const c = [556, 668];
    for (const [a, L] of [[-2.0, 74], [-1.72, 92], [-1.42, 96], [-1.12, 78]]) { const b = [c[0] + Math.cos(a) * 14, c[1] - 26], t = go(b, a, L), f = blob(go(b, a, L * .55), L * .5, 14, { rotA: a, seed: Math.round(L) }); s.part(f, RED, { w: 1.4 }); s.line([b, t].map((q, i) => i ? go(b, a, L * .85) : q), { w: .7, noBreak: true }); }
    const egg = []; for (let i = 0; i <= 18; i++) { const a = -.25 + (Math.PI + .5) * i / 18; egg.push([c[0] + Math.cos(a) * 52, c[1] + Math.sin(a) * 74]); } const z = [[-52, -20], [-36, -44], [-22, -18], [-6, -48], [10, -20], [26, -46], [38, -16]].map(([x, y]) => [c[0] + x, c[1] + y]);
    s.part({ outline: [...spline(egg, false, 3), ...z], mid: [[556, 600], [556, 740]], angle: H }, '#dfd3b0', { w: 1.8, rib: false, paper: '#fbf6e8', paint: { wet: .4, streak: .5 } });
    for (let i = 0; i < 44; i++) { const a = i * 2.4, d = Math.sqrt(i / 44); s.dots([[c[0] + Math.cos(a) * 43 * d, c[1] + 16 + Math.sin(a) * 50 * d]], { r: s.rand(.9, 2.6), color: C.rust }); }
    s.line([z[2], [c[0] - 16, c[1] - 2], [c[0] - 24, c[1] + 12]], { w: .9, noBreak: true }); s.line([z[4], [c[0] + 14, c[1]], [c[0] + 8, c[1] + 10], [c[0] + 16, c[1] + 22]], { w: .9, noBreak: true });
    for (const [dx, a] of [[-26, -2.35], [26, -.8], [-9, -1.85], [10, -1.3]]) { const b = [556 + dx * .2, 750], t = go(b, a, 58); s.part(spline([[b[0] - 7, b[1]], go(go(b, a, 28), a - H, 10), t, go(go(b, a, 28), a + H, 10), [b[0] + 7, b[1]]], true, 2), T3, { w: 1.3 }); s.line([b, go(b, a, 44)], { w: .6, noBreak: true }); } }
  s.reseed(19);
  for (const [t, c] of [[A, STEM], [B, mix(STEM, C.teal, .2)]]) { s.part(t, c, { w: 1.8, paint: { wet: .5 } }); s.line(t.spine.slice(6, -20).map((p) => [p[0] + 4, p[1]]), { w: .6 });
    for (let i = 0; i < 26; i++) { const u = s.rand(.03, .72), q = along(t.spine, u); s.line([go(q.p, q.a + H, s.rand(-9, 2)), go(go(q.p, q.a, 7), q.a + H, s.rand(-8, 4))], { w: .7, noBreak: true }); } }
  // scaly collar where the stems meet the spurs
  s.reseed(23);
  s.part(blob([556, 1200], 98, 36, { seed: 6, lumps: 5, lumpAmp: .03 }), mix(GOLD, C.olive, .5), { w: 1.6 });
  for (const [y, n, half, w] of [[1184, 8, 88, 17], [1204, 7, 76, 18], [1222, 5, 46, 17]]) for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, x = 556 + u * half + s.rand(-3, 3), v = y - Math.abs(u) * 7, d = u * 7;
    s.part(spline([[x - w, v - 18], [x, v - 25], [x + w, v - 18], [x + w * .75 + d * .6, v + 8], [x + d, v + 24], [x - w * .75 + d * .6, v + 8]], true, 2), mix(mix(GOLD, C.olive, .45), C.rust, s.rand(0, .3)), { w: 1.4 }); s.line([[x, v - 14], [x + d * .7, v + 12]], { w: .7, noBreak: true }); }

  // ---- the two fighters
  s.reseed(31);
  cock([336, 352], .1, 1.24, 1, { hackle: [GOLD, RUST, mix(GOLD, CREAM, .4)], gape: 24, skin: mix(GOLD, RUST, .4), comb: [[-42, 24, 2.7, 58, 17], [30, 40, .98, 54, 16], [-30, 38, 2.32, 84, 20], [14, 46, 1.35, 80, 19], [-9, 46, 1.83, 104, 21]] });
  s.reseed(37);
  cock([778, 318], .04, 1.18, -1, { hackle: [CREAM, mix(C.indigo, C.teal, .4), mix(CREAM, GOLD, .4)], gape: 6, skin: mix(CREAM, C.tan, .3), comb: [[-42, 22, 2.78, 56, 16], [32, 38, .9, 48, 15], [-33, 36, 2.4, 82, 20], [18, 46, 1.27, 76, 19], [-8, 48, 1.76, 108, 22]] });
  return s;
};
