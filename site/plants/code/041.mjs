// Garden pea (Pisum sativum)
//   roots      thin tap root, many fine side roots with small pink nodules
//   stem       slender, hollow, smooth, blue-green, a little zigzag; it leans and climbs by tendrils
//   leaves     alternate, 1-3 pairs of oval smooth-edged leaflets, the leaf ending in a branched tendril
//   stipules   a pair at every node, bigger than the leaflets, clasping the stem, toothed at the base
//   flower     white butterfly flower: broad notched standard, two wings, small keel; 1-3 on a stalk from the leaf joint
//   pods       hanging, plump, straight, with the calyx at the top and a small beak; round green peas in a row
//   recognise  the huge stipules, the curling tendrils, the open pod of peas
import { Sheet, C, tube, root, blob, spline, along, mix, shade } from 'voynich-plants';
const G = mix(C.teal, C.sap, .45), G2 = mix(C.sap, C.olive, .2), PALE = mix(C.sap, '#dcd8b4', .45), STEM = mix(C.sap, C.teal, .3), POD = mix(C.sap, C.ochre, .16), PEA = '#8fa63e', WHITE = '#fffaf0';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
// local drawing space: x runs along angle a, y to its side, k is the size
const T = (p, a, k, f = 1) => (x, y) => [p[0] + (Math.cos(a) * x - Math.sin(a) * y * f) * k, p[1] + (Math.sin(a) * x + Math.cos(a) * y * f) * k];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 41, title: 'Garden pea' });
  const thin = (pts, w = .7, color) => s.line(spline(pts, false, 2), { w, noBreak: true, wob: .3, ...(color ? { color } : {}) });

  const tendril = (p, a, l, dir, w = 1.5, turns = 2) => {
    const pts = []; let q = p, h = a;
    for (let i = 0; i < 8; i++) { pts.push(q); h += dir * (.05 + .05 * Math.sin(i)); q = go(q, h, l / 8); }
    const n = Math.round(turns * 14); for (let i = 0; i < n; i++) { pts.push(q); h += dir * 6.283 / 14; q = go(q, h, l * .075 * (1 - .72 * i / n)); }
    s.line(spline(pts, false, 2), { w, noBreak: true, wob: .2, color: '#4c5a2c' });
  };
  const leaflet = (p, a, L, color, wide = .27) => {
    const j = () => s.rand(-.02, .02), b = s.rand(-.06, .06), t = T(p, a, L);
    const up = [[.09, .02], [.2, wide * .72 + j()], [.42, wide + j()], [.68, wide * .84 + j()], [.89, wide * .4]], dn = [[.9, -wide * .38], [.7, -wide * .8 + j()], [.44, -wide * .95 + j()], [.2, -wide * .75 + j()], [.09, -.02]];
    const B = (x) => b * Math.sin(Math.PI * x), at = ([x, y]) => t(x, y + B(x));
    s.part({ outline: spline([t(0, .012), ...up.map(at), t(1, 0), ...dn.map(at), t(0, -.012)], true, 2), mid: spline([t(0, 0), at([.5, 0]), t(1, 0)], false, 2), angle: a }, color, { w: 1.4, paint: { inset: 1, wander: 2 } });
    for (const [x, r] of [[.15, .62], [.28, .72], [.42, .68], [.57, .5]]) for (const m of [-1, 1]) thin([at([x, 0]), at([x + .1, m * wide * r * .55]), at([x + .2, m * wide * r])], .65);
  };
  const leafOn = (p, a, L, side, pairs, color) => {
    const pts = [p, go(p, a, L * .5), go(go(p, a, L * .5), a + side * .22, L * .5)], st = tube(pts, 5.5, 3), e = st.spine.at(-1), ea = along(st.spine, .97).a;
    tendril(e, ea, L * .5, side, 1.7, 2.1); tendril(e, ea - side * .55, L * .42, -side, 1.4, 1.8); tendril(along(st.spine, .92).p, ea + side * .75, L * .3, side, 1.3, 1.6);
    for (let i = 0; i < pairs; i++) { const at = along(st.spine, pairs === 3 ? .32 + i * .25 : .42 + i * .32); for (const m of [-1, 1]) leaflet(go(at.p, at.a, m * 3), at.a + m * s.rand(.95, 1.15), L * (.45 - i * .045) * s.rand(.95, 1.05), m === side ? color : mix(color, PALE, .3)); }
    s.part(st, STEM, { w: 1.3 });
  };
  // half-heart stipule, its round toothed lobe hanging below the node
  const stipule = (p, a, L, f, color) => {
    const t = T(p, a, L, f), v = () => s.rand(-.015, .015);
    const o = [[0, -.03], [.3, -.09], [.68, -.08], [1, .04], [.84, .22], [.55, .38 + v()], [.22, .46 + v()], [.0, .46], [-.06, .4], [-.16, .42], [-.2, .33], [-.3, .31], [-.29, .21], [-.35, .14], [-.26, .06], [-.1, .02]].map((q) => t(...q));
    s.part({ outline: spline(o, true, 2), mid: spline([t(0, 0), t(.5, .06), t(1, .04)], false, 2), angle: a }, color, { w: 1.5, rib: false });
    thin([t(0, 0), t(.4, .06), t(.92, .05)], .9); thin([t(0, 0), t(.3, .17), t(.72, .22)]); thin([t(0, 0), t(.15, .22), t(.45, .36)]); thin([t(0, 0), t(-.02, .2), t(.08, .39)]); thin([t(0, 0), t(-.12, .15), t(-.18, .27)]);
  };
  const calyx = (p, a, k) => { // five green teeth round the base of a flower or pod
    const t = T(p, a, k); s.part(spline([t(-3, -4), t(5, -11), t(24, -17), t(13, -6), t(29, -5), t(15, 1), t(28, 8), t(12, 7), t(21, 17), t(4, 11), t(-3, 4)], true, 1.2), G2, { w: 1.2, paint: { inset: .4, wander: 1 } });
  };
  // flower from the side and a little in front. x is forward
  const flower = (p, a, k, f) => {
    const t = T(p, a, k, f), o = { paper: '#fcf8ec', w: 1.5, rib: false, paint: { wet: .05, streak: .2 } };
    s.part(spline([t(8, 4), t(10, -28), t(-2, -58), t(6, -92), t(34, -108), t(56, -98), t(66, -104), t(90, -84), t(94, -50), t(74, -18), t(44, 4)], true, 2), WHITE, o);
    for (const [x, y] of [[8, -76], [26, -94], [46, -92], [66, -90], [82, -72], [82, -46]]) thin([t(26, -4), t(26 + (x - 26) * .5, y * .55), t(x, y)], .6, '#7d8a55');
    s.part(spline([t(18, 8), t(40, 14), t(62, 10), t(72, -8), t(60, -4), t(34, -4)], true, 1.5), mix(WHITE, PALE, .5), o);
    s.part(spline([t(16, 2), t(30, -22), t(56, -38), t(82, -30), t(90, -8), t(74, 8), t(44, 9)], true, 2), WHITE, o);
    s.paint(spline([t(18, 1), t(32, -8), t(60, -4), t(80, -4), t(70, 6), t(42, 8)], true, 2), '#cfc79c', { wet: .2, streak: .4 });
    for (const [x, y] of [[62, -28], [76, -18], [76, -4]]) thin([t(24, 0), t(48, y * .8), t(x, y)], .6, '#7d8a55');
    calyx(t(0, 0), a, k);
  };
  const POD_UP = [[.02, .02], [.09, .085], [.3, .115], [.6, .12], [.84, .1], [.95, .05]], POD_DN = [[.97, -.05], [.84, -.078], [.5, -.09], [.2, -.085], [.06, -.05], [.02, -.015]];
  const pod = (p, a, L, f, open) => {
    const c = s.rand(.03, .06), t0 = T(p, a, L, f), t = (x, y) => t0(x, y + c * Math.sin(Math.PI * x));
    s.part({ outline: spline([...POD_UP.map((q) => t(...q)), t(1.05, -.03), ...POD_DN.map((q) => t(...q))], true, 2), mid: [t(0, 0), t(1, 0)], angle: a }, POD, { w: 1.7, rib: false });
    if (!open) {
      s.paint(spline([t(.08, -.03), t(.4, -.065), t(.9, -.05), t(.86, -.02), t(.4, -.03)], true, 2), shade(POD, .3), { angle: a });
      thin([t(.05, .035), t(.3, .088), t(.6, .093), t(.92, .045)], .8);
      for (let i = 0; i < 6; i++) { const x = .19 + i * .125; thin([t(x - .035, .045), t(x, .066), t(x + .045, .04), t(x + .052, -.005)], .7); }
    } else {
      s.part(spline([t(.07, .01), t(.2, .078), t(.55, .092), t(.85, .07), t(.96, 0), t(.84, -.05), t(.5, -.062), t(.2, -.055)], true, 2), '#d5d49a', { w: 1.1 });
      for (let i = 0; i < 7; i++) { const x = .17 + i * .112, r = L * (.052 + .009 * Math.sin(Math.PI * (i + .5) / 7)), q = t(x, .014); thin([t(x, -.055), q], 1.1); const b = blob(q, r, r * .97, { seed: s.sd(), lumpAmp: .03 }); s.part(b, PEA, { w: 1.3, paint: { inset: .4, wander: .8 } }); s.paint(blob([q[0] - r * .3, q[1] - r * .3], r * .32, r * .26, { seed: 3 }), shade(PEA, .5), { inset: 0 }); }
    }
    calyx(p, a, L / 290);
  };

  // ---- roots
  const rt = root([[470, 1174], [476, 1225], [464, 1290], [474, 1368]], 17, 1.5);
  for (const [t, d, l] of [[.12, 1, 150], [.17, -1, 170], [.27, 1, 190], [.33, -1, 140], [.45, 1, 120], [.52, -1, 130], [.66, 1, 80], [.74, -1, 66]]) {
    const at = along(rt.spine, t), a = Math.PI / 2 - d * 1.05, m = go(at.p, a - d * .2, l * .5), e = go(m, a + d * s.rand(.2, .6), l * .5), r = s.part(root([at.p, m, e], 6, 1), C.tan, { w: 1 });
    for (const u of [.35, .58, .8]) { const q = along(r.spine, u), h = q.a + (u === .58 ? 1 : -1) * 1.3; s.part(blob(go(q.p, h, 6), 6.5, 5, { seed: s.sd() }), '#c98a78', { w: 1 }); if (u > .5) thin([q.p, go(q.p, q.a - 1, 16), go(q.p, q.a - .7, 32)], .8); }
  }
  s.part(rt, C.tan, { w: 1.4 }); s.hatch(rt.spine.slice(0, -25), 5, { w: .6, gap: 6 });

  // ---- the two stems, worked out first; a zigzag at each node
  const M = [[470, 1178], [492, 1030], [462, 880], [500, 725], [468, 575], [510, 430], [488, 300], [518, 190], [530, 120]];
  const main = tube(M, 15, 6);
  const nodes = [[1, 1], [2, -1], [3, 1], [4, -1], [5, 1], [6, -1], [7, 1]].map(([i, side]) => { let b = 0, d = 1e9; main.spine.forEach((q, j) => { const e = Math.hypot(q[0] - M[i][0], q[1] - M[i][1]); if (e < d) { d = e; b = j; } }); return { p: main.spine[b], side, i }; });
  // what hangs or stands from each joint, behind the leaves
  const ped = (p, pts, w = 5) => { const t = tube([p, ...pts], w, 3.4); s.part(t, STEM, { w: 1.2 }); return t; };
  s.reseed(5);
  const LV = [null, [-.42, 262, 3], [-.5, 268, 3], [-.62, 250, 3], [-.66, 232, 2], [-.8, 200, 2], [-.95, 150, 2], [-1.1, 105, 1]];
  // back stipules, stem, then leaves and front stipules
  for (const n of nodes) { const L = [0, 128, 134, 130, 120, 104, 84, 62][n.i]; stipule(n.p, UP - n.side * .75, L * .92, -n.side, mix(G, PALE, .4)); }
  s.part(main, STEM, { w: 1.6 }); s.part(blob([470, 1177], 13, 10, { seed: 4 }), mix(C.tan, STEM, .3), { w: 1.2 }); thin(main.spine.filter((_, i) => i > 9 && i % 9 === 0).map(([x, y]) => [x + 2, y]), .6);
  for (const n of nodes) { const [a, L, pr] = LV[n.i]; leafOn(n.p, n.side > 0 ? a : Math.PI - a, L, -n.side, pr, n.i % 2 ? G : G2); }
  // pods and flowers on the side away from the leaf
  s.reseed(9);
  { const p = nodes[0].p, t = ped(p, [[430, 985], [352, 985], [318, 1012]]); pod(t.spine.at(-1), 1.95, 235, 1); }
  { const p = nodes[1].p, t = ped(p, [[520, 838], [600, 838], [632, 872]]); pod(along(t.spine, .55).p, 1.72, 176, -1); pod(t.spine.at(-1), .72, 292, 1, true); }
  { const p = nodes[2].p, t = ped(p, [[450, 690], [372, 676], [330, 700]]); pod(t.spine.at(-1), 1.95, 200, 1); }
  { const p = nodes[3].p, t = ped(p, [[540, 545], [620, 512], [680, 512]]); flower(along(t.spine, .74).p, -.72, .74, 1); flower(t.spine.at(-1), .12, 1.12, 1); }
  { const p = nodes[4].p, t = ped(p, [[440, 385], [372, 352], [316, 350]]); flower(t.spine.at(-1), Math.PI - .05, 1.12, -1); }
  { const p = nodes[5].p, t = ped(p, [[540, 262], [606, 226], [640, 224]]); flower(t.spine.at(-1), -.1, .85, 1); }
  s.reseed(13);
  for (const n of nodes) { const L = [0, 128, 134, 130, 120, 104, 84, 62][n.i]; stipule(n.p, UP + n.side * .55, L, n.side, n.i % 2 ? G2 : G); }
  // the young tip, folded leaves
  const e = main.spine.at(-1); tendril(e, UP + .3, 70, 1, 1.2, 1.6); leaflet(e, UP - .55, 62, PALE, .24); leaflet(e, UP + .5, 58, G2, .24); leaflet(go(e, UP, -8), UP, 66, G, .26);
  return s;
};
