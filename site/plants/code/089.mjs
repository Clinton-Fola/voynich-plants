// Wild rose, the dog rose (Rosa canina)
//   roots    woody, forked, spreading from a knotty crown, with a sucker shoot coming up beside it
//   stem     several long green canes, tinted red on one side, arching over; strong hooked prickles with broad bases, pointing down
//   leaves   alternate, each of 5 or 7 oval leaflets with sharp saw teeth, in pairs with one at the end;
//            a pair of leafy stipules joined to the foot of the stalk
//   flower   five broad, shallowly notched petals, pale pink going white at the base, flat open; a ring of many yellow stamens round a small knob of styles
//   sepals   five, long and green, some with small side lobes, turned back after flowering
//   buds     pointed, deep pink, wrapped in the lobed sepals
//   fruit    smooth, egg-shaped, scarlet hips, hanging two or three together
//   it is    single pink flowers, hooked prickles on arching canes, red hips
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const PINK = '#dc9791', PALE = '#ecbdb0', DEEP = '#b5495a', HIP = '#bf3a22', CANE = mix(C.sap, C.olive, .35), G = [mix(C.sap, C.olive, .2), mix(C.sap, C.teal, .35), mix(C.sap, C.olive, .5), mix(C.sap, '#c9cba0', .3)], BARK = mix(C.tan, C.rust, .35), GOLD = '#d19a2c';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], PI = Math.PI, UP = -PI / 2, mixp = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 89, title: 'Wild rose' });

  // one saw-toothed leaflet
  const leaflet = (b, a, L, W, col) => {
    const bend = s.rand(-.1, .1), mid = spline([b, go(go(b, a, L * .5), a + PI / 2, bend * L), go(b, a, L)], false, 2), n = 9, sideP = (sd) => {
      const o = []; for (let i = 0; i < n; i++) { const w = (t) => W * Math.sin(PI * Math.min(1, t) ** .82) ** .85, t = .05 + i / n * .89, t2 = t + .8 / n, q = along(mid, t), r = along(mid, Math.min(1, t2)); o.push(go(q.p, q.a + sd * PI / 2, w(t) * .97), go(go(r.p, r.a + sd * PI / 2, w(t2) + 2.6), r.a, 3)); } return o; };
    const out = [b, ...sideP(-1), go(b, a, L * 1.06 + 4), ...sideP(1).reverse()];
    s.part({ outline: out, mid, angle: a }, col, { w: 1.25, paint: { wet: .4 } });
    for (let i = 1; i <= 5; i++) for (const sd of [-1, 1]) { const t = i / 6.6, q = along(mid, t), l = W * Math.sin(PI * t ** .82) * 1.02, aa = q.a + sd * .85; s.line(spline([q.p, go(q.p, aa, l * .6), go(q.p, aa - sd * .15, l * 1.05)], false, 2), { w: .55, noBreak: true }); }
  };
  // a whole leaf: stalk, pairs, end leaflet, stipules
  const leafOn = (p, a, L, { pairs = 3, sag = .18, col = G[0] } = {}) => {
    const sd = Math.cos(a) >= 0 ? 1 : -1, tip = go(p, a, L * .68), st = tube([p, go(go(p, a, L * .36), a - sd * PI / 2, L * sag * .5), go(tip, a + sd * PI / 2, L * sag * .3)], 4.6, 2.2);
    for (let i = 0; i < pairs; i++) { const t = pairs === 3 ? .36 + i * .26 : .48 + i * .34, q = along(st.spine, t); for (const k of [-1, 1]) { const l = L * (pairs === 3 ? .27 : .32) * (.88 + i * .1) * s.rand(.92, 1.08); leaflet(q.p, q.a + k * (1.12 - i * .09) + s.rand(-.08, .08), l, l * s.rand(.27, .31), k * sd > 0 ? col : mix(col, G[1], .35)); } }
    const e = along(st.spine, 1); leaflet(e.p, e.a + s.rand(-.08, .08), L * .36, L * .105, col);
    s.part(st, CANE, { w: 1.1 });
    const q = along(st.spine, .2); for (const k of [-1, 1]) s.part(spline([p, go(mixp(p, q.p, .5), a + k * PI / 2, 5.5), go(q.p, q.a + k * 1.1, 15), go(q.p, q.a, 1)], true, 1.5), G[2], { w: 1 });
  };
  const sepal = (p, a, L, lobed, col = G[0]) => {
    const at = (x, y) => go(go(p, a, x * L), a + PI / 2, y * L), o = lobed ? [at(0, -.11), at(.3, -.12), at(.42, -.3), at(.46, -.09), at(.6, -.07), at(.7, -.2), at(.74, -.05), at(1.04, 0), at(.8, .05), at(.66, .19), at(.6, .07), at(.42, .1), at(.36, .28), at(.27, .12), at(0, .11)] : [at(0, -.11), at(.35, -.13), at(.7, -.05), at(.9, -.045), at(1.05, 0), at(.88, .05), at(.7, .05), at(.35, .13), at(0, .11)];
    s.part({ outline: o, mid: [p, at(1, 0)], angle: a }, col, { w: 1.1, rib: false }); s.line([p, at(.8, 0)], { w: .6, noBreak: true });
  };
  // the open flower. k squashes it, turn is the direction it is tipped in
  const rose = (c, R, turn, k, rot0) => {
    const T = (p) => { const x = p[0] - c[0], y = p[1] - c[1], u = x * Math.cos(turn) + y * Math.sin(turn), v = -x * Math.sin(turn) + y * Math.cos(turn); return [c[0] + u * k * Math.cos(turn) - v * Math.sin(turn), c[1] + u * k * Math.sin(turn) + v * Math.cos(turn)]; };
    for (let i = 0; i < 5; i++) { const a = rot0 + PI / 5 + i * 2 * PI / 5, q = T(go(c, a, R * .7)); sepal(q, Math.atan2(q[1] - c[1], q[0] - c[0]), R * .42, i % 2 === 0); }
    for (const i of [0, 2, 4, 1, 3]) {
      const a = rot0 + i * 2 * PI / 5 + s.rand(-.05, .05), r = R * s.rand(.95, 1.06), wd = s.rand(.74, .8), rim = [];
      for (let j = 0; j <= 14; j++) { const u = j / 14 * 2 - 1, notch = .17 * Math.exp(-((u / .2) ** 2)); rim.push(T(go(c, a + u * wd, r * (1 - .2 * Math.abs(u) ** 2.6 - notch + .018 * Math.sin(j * 1.9 + i * 2))))); }
      const o = spline([T(go(c, a, R * .05)), T(go(c, a - wd * .95, R * .3)), T(go(c, a - wd * .9, R * .55)), ...rim, T(go(c, a + wd * .9, R * .55)), T(go(c, a + wd * .95, R * .3))], true, 2), ang = Math.atan2(T(go(c, a, R))[1] - c[1], T(go(c, a, R))[0] - c[0]);
      s.part(o, i % 2 ? PINK : mix(PINK, PALE, .35), { w: 1.6, paper: '#f7ecdc', paint: { angle: ang, wet: .45, streak: 1.2, wander: 2 } });
      s.paint(spline([T(go(c, a - wd * .6, R * .1)), T(go(c, a - wd * .66, R * .33)), T(go(c, a - wd * .45, R * .43)), T(go(c, a - .2, R * .46)), T(go(c, a, R * .5)), T(go(c, a + .2, R * .45)), T(go(c, a + wd * .45, R * .42)), T(go(c, a + wd * .66, R * .33)), T(go(c, a + wd * .6, R * .1))], true, 2), '#efdcc4', { angle: ang, wet: .1, inset: 1 });
      for (let j = 0; j < 9; j++) { const u = (j / 8 * 2 - 1) * .8, l = s.rand(.68, .86) - (j === 4 ? .08 : 0); s.line(spline([T(go(c, a + u * wd * .8, R * .32)), T(go(c, a + u * wd * .9 + s.rand(-.02, .02), R * .55)), T(go(c, a + u * wd, R * l))], false, 2), { w: .6, noBreak: true, color: '#8a3f48' }); }
    }
    s.at(s.z + 1);
    for (let i = 0; i < 38; i++) { const a = i / 38 * 2 * PI + s.rand(-.07, .07), l = R * s.rand(.2, .38), e = T(go(c, a, l)); s.line([T(go(c, a, R * .08)), T(go(c, a + .06, l * .6)), e], { w: .75, noBreak: true, color: '#7d5a1e' }); s.dots([go(e, a + 1.5, -1.3), e, go(e, a + 1.5, 1.3)], { r: 2.7, gap: .7, color: i % 4 ? GOLD : '#a8691d', op: 1 }); }
    s.part(blob(c, R * .1, R * .095, { seed: 6 }), mix(G[3], GOLD, .4), { w: 1.2 }); s.dots(spline([go(c, 0, R * .05), go(c, 2, R * .05), go(c, 4.2, R * .05)], true, 2), { r: 1.1, gap: 4 });
  };
  const urn = (p, a, k, col) => { const at = (x, y) => go(go(p, a, y * k), a + PI / 2, x * k); s.part(spline([at(-3, -2), at(-9, 8), at(-10, 20), at(-6, 30), at(6, 30), at(10, 20), at(9, 8), at(3, -2)], true, 1.5), col, { w: 1.3, paint: { angle: a } }); s.line([at(-3, 5), at(-4, 24)], { w: .6, noBreak: true }); return at(0, 28); };
  // a flower from the side: a wide cup
  const cup = (p, a, k) => {
    const c = urn(p, a, k, G[0]), at = (x, y) => go(go(c, a, y * k), a + PI / 2, x * k), petal = (o, col) => s.part(spline(o.map((q) => at(...q)), true, 2), col, { w: 1.5, paper: '#f7ecdc', paint: { angle: a, wet: .45 } });
    petal([[-6, 0], [-30, 34], [-44, 74], [-22, 84], [-10, 78], [6, 86], [24, 74], [10, 30], [4, 0]], PALE); petal([[-2, 0], [6, 40], [10, 78], [28, 84], [38, 78], [54, 66], [36, 30], [6, 0]], PALE);
    s.at(s.z + 1); for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, e = at(u * 27, 66 + s.rand(-7, 9) - Math.abs(u) * 6); s.line([at(u * 5, 20), at(u * 18, 46), e], { w: .8, noBreak: true, color: '#7d5a1e' }); s.dots([e, go(e, a + 1.5, 1.5)], { r: 2.8, gap: .7, color: GOLD, op: 1 }); }
    petal([[-4, 0], [-34, 14], [-66, 42], [-74, 66], [-58, 64], [-46, 70], [-26, 56], [-8, 28], [1, 0]], PINK); petal([[4, 0], [32, 12], [66, 36], [78, 58], [62, 60], [50, 68], [28, 54], [8, 28], [-1, 0]], mix(PINK, PALE, .3)); petal([[-4, 0], [-22, 20], [-34, 46], [-20, 52], [-2, 45], [16, 53], [32, 44], [20, 18], [4, 0]], PINK);
    for (const [x0, x1, y] of [[-2, -18, 42], [0, -8, 39], [0, 3, 38], [1, 13, 42], [2, 21, 38]]) s.line(spline([at(x0, 8), at(x1 * .7, y * .55), at(x1, y)], false, 2), { w: .6, noBreak: true, color: '#8a3f48' });
    for (const d of [-1, 1]) for (const [x, y] of [[44, 44], [54, 46], [38, 45]]) s.line(spline([at(d * 6, 8), at(d * x * .55, y * .45), at(d * x, y)], false, 2), { w: .6, noBreak: true, color: '#8a3f48' });
    for (const [d, l] of [[-1.75, 1], [1.7, 0], [-2.5, 0], [2.45, 1]]) sepal(at(d * 2, 1), a + d, 34 * k, l);
  };
  const bud = (p, a, k, open = 0) => { const c = urn(p, a, k * .8, G[0]), at = (x, y) => go(go(c, a, y * k), a + PI / 2, x * k);
    s.part(spline([at(-5, -2), at(-15, 16), at(-13 - open * 5, 36), at(-3, 58), at(3, 62), at(12 + open * 5, 38), at(15, 16), at(5, -2)], true, 1.5), DEEP, { w: 1.4, paint: { angle: a } }); s.line(spline([at(-10, 16), at(2, 34), at(2, 58)], false, 2), { w: .9 }); s.line(spline([at(10, 14), at(6, 32), at(-1, 50)], false, 2), { w: .8 });
    sepal(at(-7, -1), a - .32, 58 * k, true); sepal(at(7, -1), a + .3, 52 * k, true, G[1]); sepal(at(0, -2), a + .02, 46 * k, false, G[3]); };
  const hip = (p, a, k, col = HIP) => { const at = (x, y) => go(go(p, a, y * k), a + PI / 2, x * k);
    s.at(s.z + 1); for (let i = -2; i <= 2; i++) s.part([at(i * 2 - 2, 62), at(i * 5 - 1, 74), at(i * 7, 82 - Math.abs(i) * 3), at(i * 5 + 2, 73), at(i * 2 + 2, 62)], '#5b3a22', { w: 1 });
    s.part({ outline: spline([at(-4, 0), at(-18, 14), at(-23, 34), at(-16, 56), at(-6, 66), at(6, 66), at(16, 56), at(23, 34), at(18, 14), at(4, 0)], true, 1.6), mid: [at(0, 0), at(0, 60)], angle: a }, col, { w: 1.6, rib: false, paint: { wet: .7 } });
    s.paint(spline([at(-14, 20), at(-17, 34), at(-11, 47), at(-8, 34), at(-9, 20)], true, 1.6), shade(col, .4), { angle: a, wet: .1 }); for (const x of [2, 10]) s.line(spline([at(x * .5, 8), at(x * 1.4, 34), at(x * .7, 58)], false, 2), { w: .6, noBreak: true }); };
  const stalk = (pts, a = 6, b = 4.5) => { const t = s.part(tube(pts, a, b), mix(CANE, C.rust, .12), { w: 1.2 }); return t.spine.at(-1); };
  // hooked prickles, drawn before the cane that covers their feet
  const prickles = (sp, w0, w1, from, to, n) => { for (let i = 0; i < n; i++) { const t = lerp(from, to, i / (n - 1)) + s.rand(-.012, .012), q = along(sp, t), sd = i % 2 ? 1 : -1, w = lerp(w0, w1, t) / 2, b = go(q.p, q.a + sd * PI / 2, w - 1.5), L = s.rand(15, 20) * lerp(1, .75, t), o = q.a + sd * PI / 2, bk = q.a + PI;
      s.part(spline([go(b, q.a, 8), go(go(b, o, L * .5), q.a, 2), go(go(b, o, L), bk, 9), go(go(b, o, L * .42), bk, 5), go(b, bk, 9)], false, 1.5), i % 3 ? mix(C.rust, RED(), .3) : C.rust, { w: 1.1 }); } };
  function RED() { return '#a53b2c'; }

  // ---- roots
  s.reseed(3);
  for (const [pts, w] of [[[[486, 1212], [430, 1250], [350, 1262], [262, 1304]], 22], [[[520, 1212], [590, 1254], [668, 1262], [742, 1312]], 22], [[[498, 1220], [470, 1284], [486, 1330], [462, 1372]], 20], [[[512, 1220], [548, 1280], [552, 1326], [582, 1362]], 17], [[[470, 1225], [404, 1290], [372, 1312], [352, 1350]], 13], [[[530, 1230], [616, 1290], [640, 1318], [648, 1352]], 11]]) { const k = s.part(root(pts, w, 1.5), BARK, { w: 1.5 }); s.hatch(k.spine.slice(0, -26), w * .3, { w: .7, gap: 7 });
    for (const t of [.5, .72]) { const q = along(k.spine, t), a = q.a + s.rand(.6, .9) * (s.rand(0, 1) > .5 ? 1 : -1); s.part(root([q.p, go(q.p, a, 22), go(q.p, a + .3, s.rand(38, 52))], 5, .8), C.tan, { w: .9 }); } }

  // ---- the canes
  const A = [[490, 1210], [462, 1010], [380, 790], [262, 590], [160, 490], [84, 470], [54, 424]], B = [[508, 1210], [520, 960], [560, 720], [588, 500], [560, 330], [478, 232]], D = [[522, 1212], [600, 1080], [712, 950], [832, 880], [924, 904]];
  const tA = tube(A, 24, 6), tB = tube(B, 26, 7), tD = tube(D, 19, 6);
  const at = (t, u) => along(t.spine, u).p;

  s.reseed(7);
  leafOn(at(tB, .2), -.62, 178, { pairs: 2, col: G[1] }); leafOn(at(tB, .46), -.24, 240, { col: G[0] }); leafOn(at(tB, .36), PI + .8, 200, { pairs: 2, col: G[2] });
  leafOn(at(tA, .19), PI + .02, 280, { col: G[0], sag: -.12 }); leafOn(at(tA, .4), PI - .08, 262, { col: G[3] }); leafOn(at(tA, .54), -1.0, 215, { pairs: 2, col: G[1] }); leafOn(at(tA, .76), PI * .66, 200, { pairs: 2, col: G[0], sag: .1 });
  leafOn(at(tD, .32), .85, 232, { col: G[0] }); leafOn(at(tD, .6), -1.3, 172, { pairs: 2, col: G[1] }); leafOn(at(tD, .985), -1.25, 98, { pairs: 2, col: G[3] });
  leafOn(at(tB, .8), PI - .12, 205, { col: G[0], pairs: 2 });

  s.reseed(12);
  // laterals that carry the flowers, buds and fruit
  const p1 = stalk([at(tB, .985), [450, 214], [430, 216]], 7, 6);
  const p2 = stalk([at(tB, .68), [660, 470], [728, 400]], 8, 6);
  const b1 = stalk([at(tB, .9), [590, 250], [604, 170]], 6, 4.5), b2 = stalk([at(tB, .7), [690, 520], [792, 520], [850, 470]], 6, 4.5);
  const c1 = stalk([at(tA, .69), [206, 452], [184, 372]], 7, 5), b3 = tA.spine.at(-1);
  bud(b1, UP + .12, .95); bud(b2, UP + .35, .9, 1); bud(b3, UP - .12, .85);
  cup(c1, UP - .12, 1.2);
  const hs = [[[838, 884], [812, 926], [806, 960]], [[884, 886], [882, 944], [890, 992]], [[918, 902], [944, 926], [948, 950]]].map((q) => stalk(q, 5, 4));
  hip(hs[0], PI / 2 + .12, 1.06); hip(hs[2], PI / 2 - .12, .9, mix(HIP, C.ochre, .3)); hip(hs[1], PI / 2, 1.12);

  s.reseed(17);
  prickles(tA.spine, 24, 6, .07, .9, 15); prickles(tB.spine, 26, 7, .06, .9, 16); prickles(tD.spine, 19, 6, .12, .88, 10);
  for (const [t, w0, w1] of [[tD, 19, 6], [tA, 24, 6], [tB, 26, 7]]) { s.part(t, CANE, { w: 1.7, paint: { dry: 1.6 } }); const n = t.spine.length, side = t.spine.map((p, i) => go(p, along(t.spine, i / (n - 1)).a + PI / 2, lerp(w0, w1, i / n) * .24)); s.paint([...t.spine.slice(4, -8).map((p, i) => go(p, along(t.spine, (i + 4) / (n - 1)).a + PI / 2, lerp(w0, w1, i / n) * .16)), ...t.spine.slice(4, -8).map((p, i) => go(p, along(t.spine, (i + 4) / (n - 1)).a + PI / 2, lerp(w0, w1, i / n) * .4)).reverse()], C.rust, { wet: .2, inset: .4, wander: 1 }); s.line(side.slice(12, Math.round(n * .7)), { w: .6 }); }
  // the woody crown
  s.part(spline([[462, 1206], [474, 1186], [492, 1194], [506, 1180], [522, 1192], [540, 1184], [552, 1206], [548, 1230], [520, 1244], [486, 1242], [464, 1230]], true, 2), BARK, { w: 1.8, paint: { wet: .6 } }); s.hatch([[472, 1212], [508, 1218], [544, 1212]], 18, { w: .8, gap: 6 }); s.line(blob([492, 1222], 7, 5, { seed: 2 }), { w: 1 });

  // ---- open flowers
  s.reseed(22);
  void p1; void p2;
  rose([742, 372], 112, .5, .84, -1.2);
  rose([412, 212], 138, 2.4, .95, UP + .1);
  return s;
};
