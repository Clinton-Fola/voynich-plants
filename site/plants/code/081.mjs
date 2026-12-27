// Bird of paradise (Strelitzia reginae)
//   roots      short rhizome with thick, fleshy, finger-like roots
//   stem       none above ground; round, stiff flower stalks as tall as the leaves or taller
//   leaves     all from the base in two ranks, like a fan; long channelled stalks, stiff leathery oblong blades,
//              pale or reddish midrib, many close parallel side veins running out to the edge; smooth edge
//   flower     a hard beak-shaped sheath held level, green with a red upper edge; flowers rise out of it one at a time,
//              each with three pointed orange sepals and a blue arrow-shaped tongue
//   recognised by   the crested bird's head, the blue arrow, the paddle leaves on long stalks
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const ORANGE = '#d9782a', BLUE = mix(C.indigo, C.ultra, .55), RED = '#b04534';
const LEAF = mix(C.teal, C.olive, .3), LEAF2 = mix(C.sap, C.teal, .45), PALE = mix(C.sap, '#cdd0b0', .42), STEM = mix(C.sap, C.olive, .4);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 81, title: 'Bird of paradise' });

  // a paddle blade along a curved midrib, with close side veins. `near` narrows one half, as if the leaf is turned
  const blade = (pts, W, color, { near = 1, far = 1, gap = 13 } = {}) => {
    const mid = spline(pts, false, 3), N = 16, half = (t) => W * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, .72) * .985 + .012)), .62);
    const edge = (side, k) => { const o = []; for (let i = 1; i < N; i++) { const t = i / N, q = along(mid, t); o.push(go(q.p, q.a + side * Math.PI / 2, half(t) * k * s.rand(.95, 1.05))); } return o; };
    const L = edge(-1, near), R = edge(1, far), outline = spline([mid[0], ...L, mid.at(-1), ...R.reverse()], true, 3);
    s.part({ outline, mid, angle: along(mid, .5).a }, color, { w: 1.8, rib: false, paint: { wet: .5 } });
    // the half in shade
    const dark = spline([mid[0], ...L.map((p, i) => { const q = along(mid, (i + 1) / N).p; return [lerp(q[0], p[0], .93), lerp(q[1], p[1], .93)]; }), mid.at(-1), ...[.8, .6, .4, .2].map((t) => along(mid, t).p)], true, 3);
    s.paint(dark, shade(color, -.16), { angle: along(mid, .5).a, streak: .6, wet: .3 });
    const len = mid.reduce((a, p, i) => i ? a + Math.hypot(p[0] - mid[i - 1][0], p[1] - mid[i - 1][1]) : 0, 0);
    for (const [side, k] of [[-1, near], [1, far]]) for (let d = 14; d < len * .9; d += gap * s.rand(.85, 1.2)) {
      const t = d / len, u = Math.min(.985, t + .075), a = along(mid, t), b = along(mid, u), e = go(b.p, b.a + side * Math.PI / 2, half(u) * k * s.rand(.84, .93)), m = go(along(mid, t + .028).p, a.a + side * Math.PI / 2, half(u) * k * .5);
      s.line(spline([a.p, m, e], false, 3), { w: .6, noBreak: true, wob: .3 });
    }
    s.at(s.z + 1);
    s.part(tube(pts, 9, 2), mix(PALE, RED, .28), { w: 1 });
    return mid;
  };
  // a leaf: a long grooved stalk, then the blade
  const paddle = (stalk, pts, W, color, o) => {
    const t = s.part(tube([...stalk, pts[0]], 19, 10), mix(PALE, STEM, .5), { w: 1.6 });
    s.line(t.spine.slice(8, -3), { w: .8 });
    blade(pts, W, color, o);
  };

  // ---- flower head. x runs along the beak, y rises out of it
  const head = (p, a, k, flip, crest, tongues) => {
    const at = (x, y) => { const c = Math.cos(a), n = Math.sin(a), X = x * k * flip, Y = -y * k; return [p[0] + X * c - Y * n, p[1] + X * n + Y * c]; };
    const sepal = (x, ang, L, W, bend, color) => {
      const dir = (t) => { const r = ang + bend * (t - .5); return r; }, m = []; let q = [x, 6];
      for (let i = 0; i <= 10; i++) { m.push(q); const r = dir(i / 10); q = [q[0] + Math.cos(r) * L / 10, q[1] + Math.sin(r) * L / 10]; }
      const w = (t) => W * Math.pow(Math.sin(Math.PI * (.12 + .88 * Math.pow(t, .85))), .85), A = [], B = [];
      for (let i = 0; i < 10; i++) { const r = dir(i / 10) + Math.PI / 2, h = w(i / 10) * s.rand(.92, 1.08); A.push([m[i][0] + Math.cos(r) * h, m[i][1] + Math.sin(r) * h]); B.push([m[i][0] - Math.cos(r) * h, m[i][1] - Math.sin(r) * h]); }
      const P = (l) => l.map((v) => at(...v)), mid = P(m), an = along(mid, .5).a;
      s.part({ outline: spline([...P(A), mid[10], ...P(B).reverse()], true, 2), mid, angle: an }, color, { w: 1.5, rib: false, paint: { angle: an, streak: 1.3, wet: .55 } });
      s.paint(spline([...P(B.map((b, i) => [lerp(m[i][0], b[0], .9), lerp(m[i][1], b[1], .9)])), mid[9], ...P(m.slice(1, 9)).reverse()], true, 2), mix(color, RED, .5), { angle: an, streak: .7 });
      s.line(spline(mid.slice(0, 10), false, 2), { w: 1, noBreak: true });
      for (const [l, u] of [[A, .5], [B, .5]]) s.line(spline(P(l.slice(1, 8).map((b, i) => [lerp(m[i + 1][0], b[0], u), lerp(m[i + 1][1], b[1], u)])), false, 2), { w: .6, noBreak: true, color: shade(RED, -.4) });
    };
    // the arrow: a slim shaft, two barbs near the end, and the pale stigma past the tip
    const arrow = (x, ang, L) => {
      const T = (u, v) => at(x + Math.cos(ang) * u - Math.sin(ang) * v, 6 + Math.sin(ang) * u + Math.cos(ang) * v);
      const st = [T(L * .93, 0), T(L * 1.12, 3), T(L * 1.3, 0)]; s.part(tube(st, 5 * k, 2), '#e9e0c4', { w: 1 });
      const o = [T(0, 7), T(L * .3, 6), T(L * .56, 9), T(L * .53, 33), T(L * .68, 25), T(L * .84, 13), T(L, 0), T(L * .84, -13), T(L * .68, -24), T(L * .54, -31), T(L * .56, -9), T(L * .3, -6), T(0, -7)];
      s.part({ outline: spline(o, true, 2), mid: [T(0, 0), T(L, 0)], angle: Math.atan2(T(L, 0)[1] - T(0, 0)[1], T(L, 0)[0] - T(0, 0)[0]) }, BLUE, { w: 1.5, rib: false, paint: { wet: .7, streak: 1.3, wander: 1.4 } });
      s.at(s.z + 1); s.line([T(8, 0), T(L * .5, 1), T(L * .95, 0)], { w: 1.2, noBreak: true });
      for (const v of [1, -1]) s.line(spline([T(L * .59, 22 * v), T(L * .74, 13 * v), T(L * .9, 4 * v)], false, 2), { w: .7, noBreak: true });
    };
    crest.forEach((c) => c[0] === 'a' ? arrow(...c.slice(1)) : sepal(...c.slice(1)));
    // the beak, over the feet of the flowers
    const P = (l) => l.map((v) => at(...v));
    const top = [[-26, 14], [20, 27], [90, 27], [180, 19], [270, 11], [352, 7]], bot = [[270, -9], [180, -22], [90, -34], [20, -38], [-22, -24]], an = a + (flip < 0 ? Math.PI : 0);
    s.part({ outline: spline(P([...top, ...bot]), true, 2), mid: P([[-20, 0], [340, 6]]), angle: an }, mix(STEM, C.teal, .3), { w: 1.8, rib: false, paint: { wet: .5 } });
    s.paint(spline(P([[-18, 12], [20, 25], [90, 25], [180, 17], [270, 9], [345, 6], [270, 1], [180, 6], [90, 12], [20, 11]]), true, 2), RED, { angle: an, wet: .5 });
    s.at(s.z + 1);
    s.line(spline(P([[-16, 8], [30, 11], [90, 12], [180, 6], [270, 1], [335, 5]]), false, 2), { w: 1, noBreak: true });
    for (const y of [-6, -16, -26]) s.line(spline(P([[-8, y * .8], [60, y], [150, y * .72], [250 + y * 2, y * .3]]), false, 2), { w: .65 });
    // the wrinkled neck where stalk turns into beak
    for (const x of [-14, -6, 3]) s.line(spline(P([[x, -30], [x - 6, -14], [x, 2]]), false, 2), { w: .8, noBreak: true });
  };
  const scape = (pts, w0, w1, sheaths) => {
    const t = s.part(tube(pts, w0, w1), STEM, { w: 1.7, paint: { dry: 1.5 } });
    s.line(t.spine.slice(12, -12).map((p) => [p[0] + w0 * .18, p[1]]), { w: .6 });
    for (const [u, side] of sheaths) { // a papery sheath clasping the stalk
      const q = along(t.spine, u), r = along(t.spine, u + .16), h = lerp(w0, w1, u) / 2 + 3.5, N = Math.PI / 2;
      const o = [go(q.p, q.a - N, h), go(along(t.spine, u + .08).p, q.a - N, h + 1), go(r.p, r.a + side * N, h + 5), go(along(t.spine, u + .08).p, q.a + N, h + 1), go(q.p, q.a + N, h)];
      s.part({ outline: spline(o, true, 2), mid: [q.p, r.p], angle: q.a }, mix(PALE, RED, .22), { w: 1.3, rib: false });
      s.line(spline([go(q.p, 0, 1), go(along(t.spine, u + .07).p, 0, side * 2), go(r.p, r.a + side * N, h)], false, 2), { w: .6, noBreak: true });
    }
  };

  // ---- roots
  s.reseed(3);
  const roots = [[[430, 1205], [360, 1225], [290, 1222], [215, 1262]], [[445, 1215], [385, 1262], [330, 1280], [285, 1335]], [[470, 1220], [440, 1280], [446, 1320], [410, 1366]], [[500, 1222], [506, 1285], [492, 1330], [508, 1372]], [[530, 1220], [570, 1270], [572, 1312], [612, 1358]], [[556, 1214], [622, 1250], [672, 1262], [716, 1318]], [[570, 1204], [650, 1214], [720, 1212], [792, 1246]]];
  for (const r of roots) { const t = s.part(root(r, 27, 5), mix(C.tan, C.ochre, .35), { w: 1.5 }); s.hatch(t.spine.slice(6, -8), 8, { w: .6, gap: 8 }); const q = along(t.spine, .62); s.line(spline([q.p, go(q.p, q.a + .9, 18), go(q.p, q.a + .6, 36)], false, 2), { w: .9, noBreak: true }); }
  // ---- leaves at the back
  s.reseed(11);
  paddle([[520, 1195], [590, 1000], [668, 830]], [[700, 745], [752, 610], [796, 480], [812, 395]], 72, LEAF2, { near: .8 });
  paddle([[478, 1195], [420, 1000], [348, 830]], [[312, 735], [270, 620], [215, 520], [150, 440]], 64, mix(LEAF, PALE, .3), { near: .9, far: .7 });
  paddle([[486, 1195], [420, 1070], [350, 985]], [[290, 928], [215, 868], [140, 826], [58, 812]], 58, LEAF, { far: .75 });
  // ---- flower stalks
  s.reseed(21);
  scape([[482, 1195], [470, 960], [440, 700], [372, 420], [352, 345]], 25, 18, [[.28, 1], [.58, -1]]);
  scape([[500, 1195], [512, 1060], [566, 930], [600, 800], [612, 706]], 20, 14, [[.4, 1]]);
  // ---- leaves in front
  s.reseed(31);
  paddle([[532, 1195], [600, 1090], [690, 990]], [[742, 940], [812, 850], [880, 775], [948, 736]], 74, LEAF, { near: .95, far: .85 });
  paddle([[466, 1195], [400, 1130], [330, 1095]], [[272, 1072], [200, 1038], [130, 1026], [56, 1052]], 50, LEAF2, { far: .7, gap: 11 });
  // ---- the crown of leaf bases
  s.reseed(41);
  for (const [x, y, dx, w] of [[440, 1212, -34, 34], [562, 1212, 38, 34], [474, 1218, -8, 38], [530, 1218, 16, 38], [502, 1224, 4, 40]]) {
    const o = spline([[x - w, y - 4], [x - w * .8 + dx * .4, y - 48], [x + dx, y - 124 + Math.abs(dx) * .7], [x + w * .8 + dx * .4, y - 46], [x + w, y - 2], [x, y + 16]], true, 2);
    s.part({ outline: o, mid: [[x, y], [x + dx, y - 90]], angle: -Math.PI / 2 }, mix(PALE, C.ochre, .25), { w: 1.6, rib: false });
    for (const k of [-.5, -.1, .35]) s.line(spline([[x + k * w * 1.3, y + 6], [x + k * w * .9 + dx * .35, y - 46], [x + dx * .8 + k * 7, y - 96 + Math.abs(dx) * .75]], false, 2), { w: .7, noBreak: true });
  }
  // ---- the flowers
  s.reseed(51);
  head([350, 350], -.08, 1.12, 1, [['s', 40, 2.02, 215, 21, -.35, ORANGE], ['s', 62, 1.72, 236, 23, .25, mix(ORANGE, C.ochre, .3)], ['s', 84, 1.42, 226, 21, -.3, ORANGE], ['s', 116, 1.12, 204, 21, .3, mix(ORANGE, RED, .2)], ['s', 146, .8, 190, 18, .4, mix(ORANGE, C.ochre, .3)], ['a', 96, 1.2, 172], ['a', 150, .42, 214]], 2);
  s.reseed(61);
  head([612, 712], .16, .47, -1, [['s', 30, 2.1, 190, 21, -.3, mix(ORANGE, RED, .2)], ['s', 56, 1.72, 216, 22, .3, ORANGE], ['s', 82, 1.32, 206, 21, -.2, mix(ORANGE, C.ochre, .3)], ['a', 100, .74, 190]], 1);
  return s;
};
