// Runner bean (Phaseolus coccineus)
//   roots      thick, fleshy, tuberous tap root with side roots
//   stem       thin, twining many turns round a pole, front strands rising from left to right
//   leaves     alternate, long-stalked, in three broad pointed smooth-edged leaflets; the side two lopsided
//   flower     scarlet bean flowers in long upright clusters from the leaf joints: small folded-back standard, two broad wings,
//              a keel coiled into a tight spiral; buds at the tip
//   pods       long, flat, rough, slightly curved, hanging; large seeds, pink-purple splashed with black
//   recognise  the scarlet clusters on a twining vine, three-part leaves, long hanging pods
import { Sheet, C, tube, root, blob, spline, along, mix, shade } from 'voynich-plants';
const G = mix(C.sap, C.olive, .12), T1 = mix(C.teal, C.sap, .4), PALE = mix(C.sap, '#d9d4a6', .35), STEM = mix(C.sap, C.ochre, .25), RED = '#c63a22', DEEP = '#9f2a1d', POD = mix(C.sap, C.ochre, .2), SEED = '#b57a90', BLACK = '#251a22', POLE = mix(C.tan, C.rust, .15);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, TAU = Math.PI * 2;
const T = (p, a, k, f = 1) => (x, y) => [p[0] + (Math.cos(a) * x - Math.sin(a) * y * f) * k, p[1] + (Math.sin(a) * x + Math.cos(a) * y * f) * k];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 45, title: 'Runner bean' });
  const thin = (pts, w = .7, color) => s.line(spline(pts, false, 2), { w, noBreak: true, wob: .3, ...(color ? { color } : {}) });

  // broad pointed leaflet; up and dn are the half widths of its two sides
  const leaflet = (p, a, L, up, dn, color) => {
    const j = () => s.rand(-.015, .015), b = s.rand(-.06, .06), t = T(p, a, L), at = ([x, y]) => t(x, y + b * Math.sin(Math.PI * x)), S = [[.1, .3], [.17, .72], [.3, 1], [.46, .96], [.62, .7], [.78, .37], [.9, .14]];
    s.part({ outline: spline([t(0, .014), t(.08, .016), ...S.map(([x, y]) => at([x, y * up + j()])), t(1, 0), ...S.slice().reverse().map(([x, y]) => at([x + .01, -y * dn + j()])), t(.08, -.016), t(0, -.014)], true, 2), mid: spline([t(0, 0), t(.1, 0), at([.5, 0]), t(.99, 0)], false, 2), angle: a }, color, { w: 1.7 });
    const V = [[.12, .2, .78], [.13, .36, .82], [.28, .5, .7], [.42, .63, .5], [.56, .75, .3], [.69, .85, .15]];
    for (const [m, h] of [[1, up], [-1, dn]]) { for (const [x, x1, y] of V) thin([at([x, 0]), at([(x + x1) / 2 + .02, m * y * h * .6]), at([x1, m * y * h * .95])], .8);
      for (const [x, y] of [[.27, .25], [.33, .45], [.4, .22], [.47, .42], [.54, .2]]) thin([at([x, m * y * h]), at([x + .035, m * (y + .1) * h]), at([x + .085, m * (y + .1) * h])], .45); }
  };
  const leafOn = (p, a, stalk, L, side, sag, c) => {
    const st = tube([p, go(go(p, a, stalk * .5), UP, stalk * .1), go(p, a, stalk)], 6, 4.5), e = st.spine.at(-1), h = a + side * sag;
    const st2 = tube([e, go(e, (a + h) / 2, L * .3)], 4.5, 3.5), e2 = st2.spine.at(-1);
    leaflet(e, h - 1.13, L * .94, side > 0 ? .27 : .38, side > 0 ? .38 : .27, side > 0 ? c[0] : c[1]); leaflet(e, h + 1.2, L * .94, side > 0 ? .38 : .27, side > 0 ? .27 : .38, side > 0 ? c[1] : c[0]);
    s.part(st2, STEM, { w: 1.2 }); leaflet(e2, h, L, .35, .35, c[2]); s.part(st, STEM, { w: 1.4 }); s.part(blob(e, 6, 5, { seed: 3 }), STEM, { w: 1.1 });
  };
  const O = { w: 1.4, rib: false, paint: { wander: 1.6, inset: .8 } };
  const flower = (p, a, k, f) => { // side on, facing along a
    const t = T(p, a, k, f), ink = shade(RED, -.55);
    s.part(spline([t(10, 3), t(2, -14), t(0, -32), t(12, -45), t(28, -44), t(36, -32), t(34, -16), t(26, -2)], true, 1.6), DEEP, O); // standard, folded back
    for (const [x, y] of [[8, -32], [17, -38], [27, -34]]) thin([t(17, -4), t(x, y)], .7, '#4d1510');
    s.part(spline([t(16, -4), t(34, -20), t(56, -26), t(72, -14), t(70, 2), t(52, 8), t(30, 5)], true, 1.6), mix(RED, DEEP, .4), O); // far wing
    s.part(spline([t(24, -1), t(36, -10), t(47, -6), t(47, 6), t(36, 9), t(27, 6)], true, 1.2), '#eac7a0', { w: 1.1, rib: false }); const c = []; for (let i = 0; i < 16; i++) c.push(t(38 + Math.cos(i * .75) * (6.5 - i * .36), 0 + Math.sin(i * .75) * (6 - i * .33))); thin(c, .9);
    s.part(spline([t(16, 3), t(30, 4), t(50, 4), t(68, 14), t(70, 32), t(54, 42), t(36, 34), t(22, 17)], true, 1.6), RED, O); // near wing
    for (const [x, y] of [[62, 20], [60, 31], [49, 36]]) thin([t(24, 9), t(42, 15 + (y - 20) * .4), t(x, y)], .7, ink);
    s.part(spline([t(-2, -4), t(8, -10), t(20, -9), t(17, -3), t(23, 2), t(17, 5), t(17, 10), t(7, 9), t(-2, 4)], true, 1.2), G, { w: 1.1, paint: { inset: .4, wander: .8 } });
  };
  const bud = (p, a, k) => { const t = T(p, a, k); s.part(spline([t(0, -3), t(10, -8), t(22, -8), t(32, 1), t(22, 8), t(8, 7), t(0, 3)], true, 1.2), RED, { w: 1.2, rib: false, paint: { inset: .4, wander: .8 } }); s.part(spline([t(-1, -4), t(8, -9), t(13, -6), t(10, 0), t(14, 6), t(7, 8), t(-1, 4)], true, 1), G, { w: 1, paint: { inset: .3, wander: .6 } }); };
  const raceme = (pts, from, n, k) => { // flowers in pairs, buds at the tip
    const st = tube(pts, 6.5, 2.6), it = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), t = from + (1 - from) * u * .985; it.push([t, u, i % 2 ? 1 : -1]); }
    for (const [t, u, m] of it.slice().reverse()) { const q = along(st.spine, Math.min(t, .99)), open = u < .62, h = q.a + m * (open ? 1.15 - u * .3 : .95 - (u - .6) * 1.6), l = open ? 15 : 7, e = go(q.p, h, l); s.part(tube([q.p, go(q.p, h - m * .2, l * .5), e], 3, 2.6), STEM, { w: .9 }); if (open) { const fa = h + m * .15; flower(e, fa, k * (1.02 - u * .25), Math.cos(fa) >= 0 ? 1 : -1); } else bud(e, h, k * (1.05 - (u - .6) * 1.3)); }
    s.part(st, STEM, { w: 1.3 }); return st;
  };
  const pod = (p, a, L, f, open) => {
    const t0 = T(p, a, L, f), t = (x, y) => t0(x, y + .09 * Math.sin(Math.PI * x)), wv = (x) => .006 * Math.sin(x * 40);
    const U = [.1, .22, .34, .46, .58, .7, .82].map((x) => t(x, .05 + wv(x))), D = [.84, .72, .6, .48, .36, .24, .12].map((x) => t(x, -.045 - wv(x)));
    s.part({ outline: spline([t(0, .014), ...U, t(.93, .03), t(.975, .008), t(1.04, -.012), t(.97, -.014), t(.93, -.028), ...D, t(0, -.014)], true, 2), mid: [t(0, 0), t(1, 0)], angle: a }, POD, { w: 1.6, rib: false });
    if (!open) {
      thin([t(.04, .02), ...[.2, .4, .6, .8].map((x) => t(x, .036)), t(.95, .012)], .7);
      for (let i = 0; i < 6; i++) { const x = .17 + i * .13; thin([t(x - .04, .02), t(x, .026), t(x + .04, .015), t(x + .045, -.018)], .75); s.paint(blob(t(x, 0), L * .035, L * .02, { rotA: a, seed: 3 }), shade(POD, .3), { angle: a, inset: 0, streak: .4 }); }
      for (let i = 0; i < 60; i++) { const q = t(s.rand(.08, .92), s.rand(-.032, .032)); s.line([q, go(q, a + 1 * f, 4)], { w: .5, noBreak: true }); }
    } else {
      s.part(spline([t(.07, .012), ...[.2, .4, .6, .8].map((x) => t(x, .037)), t(.92, .012), ...[.8, .6, .4, .2].map((x) => t(x, -.033)), t(.08, -.012)], true, 2), '#e6dbb0', { w: 1.1 });
      for (let i = 0; i < 6; i++) bean(t(.17 + i * .132, .002), a + Math.cos(Math.PI * (.17 + i * .132)) * .27 * f, L * (.05 - (i === 5 ? .008 : 0)));
    }
    const c = T(p, a, 1); s.part(spline([c(-3, -5), c(8, -9), c(18, -8), c(14, -1), c(18, 7), c(7, 9), c(-3, 5)], true, 1.2), G, { w: 1.1, paint: { inset: .4, wander: .8 } });
  };
  const bean = (p, a, r) => { // kidney seed, splashed with black
    const t = T(p, a, r); s.part(spline([t(-1, .1), t(-.75, -.5), t(-.2, -.5), t(.05, -.42), t(.35, -.52), t(.85, -.45), t(1, .1), t(.7, .58), t(0, .68), t(-.7, .58)], true, 1.2), SEED, { w: 1.3, paint: { inset: .4, wander: .8 } });
    for (const [x, y, q] of [[-.6, .12, .16], [-.25, .35, .2], [.2, .1, .15], [.55, .3, .19], [.7, -.12, .12], [-.35, -.18, .13], [.15, .47, .11]]) s.paint(blob(t(x, y), r * q * 1.4, r * q * .8, { seed: s.sd(), rotA: a + s.rand(-.6, .6), lumps: 3, lumpAmp: .2 }), BLACK, { inset: 0, wander: .5, dry: .4 });
  };

  // ---- fleshy root
  s.reseed(2);
  const rx = [404, 1186];
  for (const pts of [[[390, 1216], [330, 1226], [272, 1262], [226, 1268]], [[420, 1214], [480, 1246], [540, 1254], [592, 1290]], [[384, 1250], [340, 1288], [296, 1300], [270, 1340]], [[424, 1256], [462, 1300], [512, 1322], [532, 1352]], [[398, 1300], [372, 1336], [352, 1370]]]) { const r = s.part(root(pts, 12, 1.4), C.tan, { w: 1.1 }); for (const u of [.4, .62, .82]) { const q = along(r.spine, u), m = u === .62 ? 1 : -1; thin([q.p, go(q.p, q.a + m * .9, 16), go(q.p, q.a + m * .6, 34)], .8); } }
  const tb = spline([[394, 1180], [378, 1202], [364, 1236], [370, 1276], [392, 1316], [410, 1350], [424, 1380], [422, 1346], [434, 1304], [450, 1262], [444, 1220], [426, 1198], [414, 1180]], true, 2);
  s.part({ outline: tb, mid: [rx, [420, 1370]], angle: Math.PI / 2 }, mix(C.tan, C.ochre, .3), { w: 1.8, rib: false });
  for (const [y, w, x] of [[1212, 24, 404], [1232, 32, 406], [1254, 36, 408], [1280, 30, 410], [1306, 19, 412], [1330, 9, 415]]) thin([[x - w, y - 3], [x - w * .3, y + 4], [x + w * .3, y + 3]], .7);
  for (const [x, y] of [[424, 1222], [388, 1244], [432, 1262], [400, 1292]]) thin([[x - 7, y], [x, y + 3], [x + 8, y]], .9);

  // ---- the pole and the vine's path round it
  const CX = 500, A = 31, H = 186, Y0 = 1092, hw = 11, TURNS = 4.95;
  const px = (y) => CX + (y - 640) * .006; // it leans a very little
  const helix = (f) => { const y = Y0 - f / TAU * H; return [px(y) + A * Math.sin(f), y]; };
  const pts = [[404, 1190], [410, 1160], [432, 1136], [458, 1122]]; for (let f = -.9; f < TURNS * TAU; f += .45) pts.push(helix(f));
  const top = pts.at(-1); pts.push([top[0] + 8, top[1] - 26], [top[0] + 34, top[1] - 58], [top[0] + 68, top[1] - 62]);
  const vine = tube(pts, 15, 6);
  const RN = (k) => helix(Math.PI / 2 + TAU * k), LN = (k) => helix(-Math.PI / 2 + TAU * k);

  // stalks, leaves and pods start behind the vine
  s.reseed(3);
  leafOn(LN(1), Math.PI - .02, 120, 158, -1, .42, [T1, G, G]);
  leafOn(RN(1), -.14, 112, 160, 1, .3, [G, mix(T1, PALE, .3), T1]);
  leafOn(LN(3), Math.PI + .3, 104, 142, -1, .42, [G, T1, mix(G, PALE, .3)]);
  leafOn(RN(3), -.3, 98, 138, 1, .4, [T1, G, G]);
  leafOn(RN(4), -.62, 74, 98, 1, .5, [G, PALE, T1]);
  s.reseed(4);
  { const p = RN(0), st = tube([p, [600, 1022], [690, 1010], [748, 1032]], 7, 5); s.part(tube([[668, 1012], [664, 1026], [660, 1040]], 5, 4), STEM, { w: 1 }); s.part(st, STEM, { w: 1.3 }); pod([659, 1040], 1.62, 262, 1); pod(st.spine.at(-1), 1.02, 322, 1, true); }
  { const st = raceme([LN(2), [360, 722], [220, 690], [142, 610], [122, 480]], .47, 12, .86); for (const [t, a, L, f] of [[.33, 1.62, 200, -1], [.2, 1.42, 178, 1]]) { const q = along(st.spine, t).p; s.part(tube([q, [q[0] - 2, q[1] + 12], [q[0], q[1] + 22]], 4.5, 4), STEM, { w: 1 }); pod([q[0], q[1] + 20], a, L, f); } }
  s.reseed(5);
  raceme([RN(2), [640, 660], [790, 624], [866, 540], [882, 400]], .44, 13, .9);
  raceme([LN(4), [410, 326], [330, 286], [288, 196], [292, 84]], .28, 11, .84);

  s.part(vine, STEM, { w: 1.6 }); thin(vine.spine.filter((_, i) => i % 8 === 0).map(([x, y]) => [x + 1, y]), .5);
  const yT = 74, yB = 1262;
  s.part([[px(yT) - hw + 2, yT + 5], [px(yT), yT - 3], [px(yT) + hw - 1, yT + 7], ...Array.from({ length: 24 }, (_, i) => { const y = yT + 40 + i * 47; return [px(y) + hw + s.rand(-.8, .8), y]; }), [px(yB), yB + 26], ...Array.from({ length: 24 }, (_, i) => { const y = yT + 40 + (23 - i) * 47; return [px(y) - hw + s.rand(-.8, .8), y]; })], POLE, { w: 1.6, paint: { angle: UP } });
  s.hatch([[px(90), 90], [px(1240), 1240]], 6, { w: .6, gap: 7, len: 1.5 });
  // the strands that pass in front, cut out of the same path; the joints cover where they meet
  const near = (q) => { let b = 0, m = 1e9; vine.spine.forEach((v, i) => { const d = Math.hypot(v[0] - q[0], v[1] - q[1]); if (d < m) { m = d; b = i; } }); return b; }, VN = vine.spine.length;
  for (const [i, j] of [[0, near(RN(0))], ...[1, 2, 3, 4].map((k) => [near(LN(k)), near(RN(k))]), [near(LN(5)), VN - 1]]) { const sl = vine.spine.slice(i, j + 1); s.part(tube(sl.filter((_, k) => k % 6 === 0 || k === sl.length - 1), 15 - 9 * i / VN, 15 - 9 * j / VN), STEM, { w: 1.6 }); thin(sl.filter((_, k) => k % 8 === 4), .5); }
  // joints
  for (const [p, m] of [[RN(0), 1], [LN(1), -1], [RN(1), 1], [LN(2), -1], [RN(2), 1], [LN(3), -1], [RN(3), 1], [LN(4), -1], [RN(4), 1], [LN(5), -1]]) { s.part(blob([p[0] + m * 3, p[1]], 9, 8, { seed: s.sd() }), STEM, { w: 1.2 }); s.part(spline([[p[0] + m * 2, p[1] + 5], [p[0] + m * 13, p[1] - 1], [p[0] + m * 16, p[1] - 12], [p[0] + m * 6, p[1] - 6]], true, 1), PALE, { w: 1 }); }
  // young tip
  const e = vine.spine.at(-1); leaflet(e, -.5, 58, .3, .2, PALE); leaflet(e, .35, 50, .2, .3, G); s.part(blob(e, 5, 5, { seed: 2 }), STEM, { w: 1 });
  // three loose beans
  bean([726, 1236], -.3, 25); bean([772, 1288], .5, 25); bean([706, 1306], .1, 24);
  return s;
};
