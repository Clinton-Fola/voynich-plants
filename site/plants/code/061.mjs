// Ginger (Zingiber officinale)
//   roots      a knobbly, branching "hand" of rhizome lying flat, pale buff, ringed with scale scars, pink-tinged buds, stringy roots below
//   stem       reedy false stems made of rolled leaf sheaths, unbranched, about a metre
//   leaves     narrow, long-pointed, in two flat ranks, alternate, clasping the stem with no stalk
//   flower     on separate short leafless shoots straight from the rhizome: a cone of overlapping yellow-green bracts;
//              small pale yellow flowers peep out, with a dark purple lip speckled yellow
//   tell-tales the ringed hand, the ladder of narrow leaves, the cone standing apart from the leaves
import { Sheet, C, tube, root, blob, spline, along, offset, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .12), DEEP = mix(C.sapDeep, C.teal, .2), PALE = mix(C.sap, '#d8cf9c', .4), SKIN = '#d3b27c', PINK = '#c0705c', BRACT = '#a9ad5e', EDGE = '#dcc887', PLUM = '#5d2b4d', CREAM = '#e6cf77';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 61, title: 'Ginger' });

  // one finger of the rhizome: blunt end, swollen between its rings
  const finger = (pts, w, rings, bud) => {
    const mid = spline(pts, false, 2), W = (t) => w * (.86 + .13 * Math.abs(Math.sin(t * rings * Math.PI))) * Math.min(1, .55 + t * 5) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - .82) / .18), 2.4)));
    const outline = [...offset(mid, W), ...offset(mid, (t) => -W(t)).reverse()];
    if (bud) { const e = along(mid, .95), f = (x, y) => go(go(e.p, e.a, x * w), e.a + Math.PI / 2, y * w);
      s.part(spline([f(-.3, -.6), f(.35, -.52), f(.85, -.2), f(1.12, .06), f(.8, .26), f(.35, .52), f(-.3, .6)], true, 1.5), PINK, { w: 1.4, paint: { angle: e.a } });
      for (const [x, y] of [[.45, .4], [.7, .24]]) s.line(spline([f(x - .1, -y), f(x + .1, 0), f(x - .1, y)], false, 1), { w: .8, noBreak: true }); }
    s.part({ outline, mid, angle: along(mid, .5).a }, s.rand(0, 1) > .5 ? SKIN : mix(SKIN, C.ochre, .3), { w: 1.7, rib: false, paint: { wet: .5 } });
    for (let i = 1; i < rings; i++) for (const k of [0, .035]) {
      const t = i / rings + k; if (t > .93) continue; const at = along(mid, t), h = W(t) * .93, n = at.a + Math.PI / 2;
      s.line(spline([go(at.p, n, -h), go(go(at.p, at.a, 7), n, -h * .4), go(go(at.p, at.a, 7), n, h * .4), go(at.p, n, h)], false, 2), { w: k ? .6 : 1.1, noBreak: true });
    }
    for (let i = 0; i < rings * 2; i++) { const at = along(mid, s.rand(.1, .85)), p = go(at.p, at.a + Math.PI / 2, s.rand(-.6, .6) * w); s.line([p, go(p, at.a + s.rand(-.2, .2), s.rand(6, 13))], { w: .6, noBreak: true }); }
  };

  // a narrow blade along its own curve; veins leave the midrib at a slant
  const blade = (pts, w, color) => {
    const mid = spline(pts, false, 2), W = (t) => w * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, t * .97 + .03), .72)), .8) * (1 + .04 * Math.sin(t * 17 + w));
    const L = offset(mid, W), R = offset(mid, (t) => -W(t));
    s.part({ outline: [...L, ...R.reverse()], mid: mid.slice(0, -8), angle: along(mid, .4).a }, color, { w: 1.5, paint: { wander: 1.8 } });
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const t0 = .05 + i * .085, pt = (t, k) => { const at = along(mid, t); return go(at.p, at.a + side * Math.PI / 2, W(t) * k); };
      s.line(spline([pt(t0, .03), pt(t0 + .06, .45), pt(t0 + .15, .84)], false, 2), { w: .55, noBreak: true });
    }
  };

  const cane = (pts, w0, w1, from, n, len, firstSide, wide = 21) => {
    const t = tube(pts, w0, w1), nodes = [];
    for (let i = 0; i < n; i++) nodes.push({ t: from + (i / (n - 1)) * (.985 - from), side: i % 2 ? -firstSide : firstSide, i });
    for (const o of nodes) {
      const at = along(t.spine, o.t), u = o.i / (n - 1), L = len * (.72 + .5 * Math.sin(Math.PI * (.15 + u * .75))) * s.rand(.9, 1.08) * (n === 15 && o.i === 2 ? .72 : 1), a = at.a + o.side * (1.02 - .55 * u + s.rand(-.1, .1));
      const e = go(at.p, a, L), droop = L * (.2 - .1 * u) * s.rand(.6, 1.4), m1 = go(at.p, a - o.side * .12, L * .33), m2 = go(at.p, a - o.side * .06, L * .68);
      blade([at.p, m1, [m2[0], m2[1] + droop * .15], [e[0], e[1] + droop]], wide * s.rand(.88, 1.12) * (1 - .15 * u), [GREEN, DEEP, GREEN, PALE][(o.i * 3 + n) % 4]);
    }
    s.part(t, PALE, { w: 1.6, paint: { dry: 1.6 } });
    for (const o of nodes) { // the sheath's lip, and its open edge running down
      const at = along(t.spine, o.t), n0 = at.a + Math.PI / 2, h = (w0 + (w1 - w0) * o.t) / 2;
      s.line(spline([go(at.p, n0, h * o.side), go(go(at.p, at.a, 5), n0, 0), go(go(at.p, at.a, -4), n0, -h * o.side)], false, 1), { w: 1.2, noBreak: true });
      const a2 = along(t.spine, Math.max(.01, o.t - .07)); s.line([go(at.p, n0, -h * .5 * o.side), go(a2.p, n0, h * .3 * o.side)], { w: .6, noBreak: true });
    }
    for (const u of [.04, .09, .15]) { const at = along(t.spine, u); s.line(spline([go(at.p, at.a + 1.57, w0 / 2), go(at.p, at.a, 6), go(at.p, at.a - 1.57, w0 / 2)], false, 1), { w: 1, noBreak: true }); }
    for (const [k, c] of [[48, mix(PALE, PINK, .45)], [34, PINK]]) s.paint([...t.left.slice(0, k), along(t.spine, (k + 9) / t.spine.length).p, ...t.right.slice(0, k).reverse()], c, { angle: UP, wet: .3 });
  };

  const lipFlower = (p, a, k) => { // a pale tube, three thin segments, a dark speckled lip
    const f = (x, y) => go(go(p, a, x * k), a + Math.PI / 2, y * k);
    s.part(spline([f(0, -4), f(26, -5), f(26, 5), f(0, 4)], true, 1), CREAM, { w: 1.1 });
    for (const [e, y] of [[62, -34], [58, 32], [72, -8]]) s.part(spline([f(22, y * .1 - 4), f(44, y * .55 - 8), f(e, y), f(42, y * .55 + 8), f(22, y * .1 + 4)], true, 1), CREAM, { w: 1.2 });
    const lip = spline([f(20, -3), f(30, 9), f(38, 23), f(54, 27), f(64, 15), f(61, 6), f(66, -3), f(56, -13), f(38, -10)], true, 1);
    s.part(lip, PLUM, { w: 1.3, paint: { angle: a } });
    s.at(s.z + 1); for (const [x, y] of [[36, 4], [43, 11], [49, 3], [52, 15], [44, -3], [57, 8], [38, 13], [55, -3]]) s.dots([f(x, y)], { r: 1.9 * k, color: CREAM, op: 1 });
  };

  // the flowering shoot: a scaly stalk, then a cone built from the top down
  const cone = (pts, H, R, flowers) => {
    const st = tube(pts, 19, 15), top = st.spine.at(-1), ax = along(st.spine, .97).a;
    s.part(st, PALE, { w: 1.6 });
    for (let i = 0; i < 6; i++) { // sheathing scales up the stalk
      const at = along(st.spine, .05 + i * .155), side = i % 2 ? 1 : -1, n = at.a + Math.PI / 2, f = (x, y) => go(go(at.p, at.a, x), n, y * side);
      s.part(spline([f(0, -10), f(-3, 0), f(0, 11), f(30, 14), f(72, 11), f(46, -2), f(26, -10)], true, 1), i % 3 ? PALE : mix(PALE, PINK, .4), { w: 1.2 });
      for (const y of [-3, 3]) s.line([f(4, y), f(30, y + 3)], { w: .5, noBreak: true });
    }
    const f = (x, y) => go(go(top, ax, x), ax + Math.PI / 2, y), rows = 8;
    s.at(s.z + 1);
    for (const [row, side, tilt, k] of flowers) { const u = row / rows; lipFlower(f(H * u * .85 + 20, side * R * .82), ax + side * tilt, k); }
    for (let r = rows - 1; r >= 0; r--) {
      const u = r / rows, half = R * Math.pow(Math.sin(Math.PI * (.26 + u * .66)), .8), count = r === rows - 1 ? 1 : r % 2 ? 2 : 3;
      const xs = count === 1 ? [0] : count === 2 ? [-.5, .5] : [-.86, .86, 0];
      for (const x of xs) {
        const b = f(H * u * .86 + Math.abs(x) * (r < 2 ? 20 : 6), x * half), a = ax + x * .3 * (1 - u * .6) + s.rand(-.04, .04), l = H * .27 * s.rand(.94, 1.06), wd = R * .56 * (1 - u * .38), g = (p, q) => go(go(b, a, p * l), a + Math.PI / 2, q * wd);
        s.part(spline([g(0, -.55), g(.3, -.98), g(.62, -.92), g(.86, -.42), g(1.05, 0), g(.86, .42), g(.62, .92), g(.3, .98), g(0, .55)], true, 1.5), (r + count) % 3 ? BRACT : mix(BRACT, C.sap, .5), { w: 1.5, paint: { angle: a, wet: .5 } });
        s.paint(spline([g(.6, -.9), g(.86, -.42), g(1.04, 0), g(.86, .42), g(.6, .9), g(.74, .4), g(.84, 0), g(.74, -.4)], true, 1), EDGE, { angle: a + 1.57, wander: 1 });
        for (const y of [-.6, -.3, 0, .3, .6]) s.line(spline([g(.08, y * .7), g(.45, y), g(.76 - Math.abs(y) * .15, y * .8)], false, 2), { w: .6, noBreak: true });
      }
    }
  };

  // ---- roots
  s.reseed(3);
  for (const [x, y, dx, dy] of [[230, 1240, -110, 80], [300, 1260, -50, 105], [380, 1270, -20, 100], [455, 1235, 5, 110], [560, 1260, 10, 110], [630, 1260, 60, 90], [720, 1240, 60, 100], [790, 1220, 105, 70], [520, 1262, -40, 95]])
    s.part(root([[x, y], [x + dx * .3 + s.rand(-14, 14), y + dy * .4], [x + dx * .75 + s.rand(-10, 10), y + dy * .65], [x + dx, y + dy]], 9, 1.2), C.tan, { w: 1.1 });

  // ---- leafy shoots
  s.reseed(11); cane([[330, 1190], [312, 960], [262, 700], [196, 440]], 20, 7, .3, 11, 215, -1, 18);
  s.reseed(21); cane([[505, 1190], [512, 900], [488, 560], [512, 180]], 25, 8, .27, 15, 268, 1, 22);

  // ---- flowering shoots
  s.reseed(31); cone([[735, 1180], [756, 1060], [762, 930], [796, 805]], 250, 70, [[4.4, 1, .8, 1.3], [2.2, -1, .95, 1.2], [6.4, -1, .5, 1.25]]);

  // ---- the hand
  s.reseed(41);
  finger([[330, 1235], [250, 1225], [190, 1180], [150, 1120]], 34, 5, true);
  finger([[300, 1250], [220, 1262], [130, 1240]], 30, 5, true);
  finger([[640, 1235], [650, 1270], [690, 1310]], 30, 4, false);
  finger([[720, 1225], [800, 1215], [858, 1160]], 33, 5, true);
  finger([[400, 1240], [400, 1290], [360, 1330]], 28, 4, true);
  finger([[790, 1220], [850, 1240], [905, 1225]], 24, 4, true);
  finger([[520, 1235], [400, 1205], [262, 1232]], 44, 6, false);
  finger([[450, 1225], [560, 1240], [670, 1205], [775, 1212]], 47, 8, false);
  for (const [x, y, w] of [[331, 1183, 15], [507, 1187, 18], [736, 1172, 15]]) { // collars where the shoots come up
    for (const d of [-1, 1]) s.part(spline([[x - d * 2, y + 14], [x + d * w, y + 10], [x + d * w * 1.05, y - 12], [x + d * w * .55, y - 36], [x - d * w * .3, y - 8]], true, 1), mix(SKIN, PINK, .3), { w: 1.3 });
  }
  return s;
};
