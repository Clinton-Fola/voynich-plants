// Turmeric (Curcuma longa)
//   roots      an egg-shaped mother rhizome with finger rhizomes growing off it, ringed, brown-orange skin, deep orange inside; thin roots
//   stem       a short false stem of rolled leaf sheaths
//   leaves     big, broad, oblong to elliptic blades on long stalks, narrowing to a point, in two ranks; many slanting side veins
//   flower     one stout spike rising out of the middle of the leaves: pale green pouched bracts in a spiral,
//              a tuft of longer white bracts flushed pink at the top, and small yellow flowers sitting in the green pouches
//   tell-tales the snapped orange finger, the canna-like leaves, the green spike with its white and pink top
import { Sheet, C, tube, root, blob, spline, along, offset, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .15), DEEP = mix(C.sapDeep, C.sap, .3), PALE = mix(C.sap, '#d8d39d', .42), SKIN = '#bd8440', FLESH = '#df7a1c', BRACT = '#9db77c', WHITE = '#ece3d0', PINK = '#c56a78', YELLOW = '#e3b534';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, Q = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 63, title: 'Turmeric' });

  // a big leaf: stalk points, then blade points; `fold` turns the far half over to show its pale back
  const bigLeaf = (stalk, blade, w, color, w0 = 26) => {
    const st = tube([...stalk, [lerp(blade[0][0], blade[1][0], .6), lerp(blade[0][1], blade[1][1], .6)]], w0, 2), mid = spline(blade, false, 2);
    const W = (t) => w * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, t), .82)), .62) * (1 - .72 * Math.pow(t, 6)) * (1 + .035 * Math.sin(t * 23 + w)) + 1;
    const A = offset(mid, W), B = offset(mid, (t) => -W(t) * .94), ang = along(mid, .45).a, pt = (t, k) => { const at = along(mid, Math.min(.995, t)); return go(at.p, at.a + Q, W(t) * k); };
    s.part({ outline: [...A, ...B.slice().reverse()], mid, angle: ang }, color, { w: 1.9, rib: false, paint: { wet: .5, streak: 1.3 } });
    // soft darker pleats between the veins
    for (const d of [-1, 1]) for (let i = 1; i < 13; i += 2) { const t = .02 + i * .064; s.paint(spline([pt(t, 0), pt(t + .06, d * .5), pt(t + .13, d * .9), pt(t + .165, d * .9), pt(t + .1, d * .5), pt(t + .035, 0)], true, 3), shade(color, -.14), { angle: ang + d * .6, wet: .1, wander: 1 }); }
    s.at(s.z + 1);
    for (const d of [-1, 1]) for (let i = 0; i < 25; i++) { const t = .015 + i * .034; if (t > .84) break; s.line(spline([pt(t, 0), pt(t + .055, d * .45), pt(t + .13, d * .92)], false, 3), { w: i % 2 ? .5 : .9, noBreak: true }); }
    for (const k of [-3.2, 3.2]) s.line(offset(mid, (t) => k * (1 - t)), { w: 1.2, noBreak: true });
    s.part({ ...st, outline: st.poly, mid: st.spine, angle: along(st.spine, .5).a }, PALE, { w: 1.7, rib: false });
    for (const k of [-.45, .1, .5]) s.line(offset(st.spine, (t) => k * lerp(w0, 2, t) / 2 * 1.2), { w: .7, noBreak: true });
  };

  // ---- roots
  s.reseed(3);
  for (const [x, y, dx, dy] of [[440, 1190, -190, 30], [450, 1230, -60, 150], [500, 1245, -14, 130], [540, 1245, 40, 125], [560, 1200, 230, 130], [440, 1170, -210, -10]])
    s.part(root([[x, y], [x + dx * .35 + s.rand(-12, 12), y + dy * .3 + 8], [x + dx * .7 + s.rand(-10, 10), y + dy * .72], [x + dx, y + dy + 8]], 9, 1.2), C.tan, { w: 1.1 });

  // ---- the fingers, then the mother rhizome
  const finger = (pts, w, rings, cut) => {
    const mid = spline(pts, false, 2), W = (t) => w * (.88 + .12 * Math.abs(Math.sin(t * rings * Math.PI))) * (cut ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - .72) / .28), 2.2)))) * (1 - .12 * t);
    s.part({ outline: [...offset(mid, W), ...offset(mid, (t) => -W(t)).reverse()], mid, angle: along(mid, .5).a }, mix(SKIN, C.ochre, s.rand(0, .3)), { w: 1.8, rib: false, paint: { wet: .6 } });
    for (let i = 1; i < rings; i++) { const t = i / rings, at = along(mid, t), h = W(t) * .94, f = (x, y) => go(go(at.p, at.a, x), at.a + Q, y); s.line(spline([f(0, -h), f(7, -h * .4), f(7, h * .4), f(0, h)], false, 2), { w: 1.2, noBreak: true }); for (let k = -3; k <= 3; k++) s.line([f(6 - Math.abs(k), k * h * .26), f(6 - Math.abs(k) + s.rand(6, 13), k * h * .27)], { w: .55, noBreak: true }); }
    if (cut) { const e = mid.at(-1), a = along(mid, .97).a, b = blob(e, w * .4, w * .92, { rotA: a, seed: 6 }); s.part(b, FLESH, { w: 1.8, paint: { angle: a + Q, wet: .5 } }); s.line(blob(e, w * .24, w * .6, { rotA: a, seed: 8 }), { w: .9, color: shade(FLESH, -.45) }); for (let i = 0; i < 7; i++) s.dots([go(go(e, a + Q, s.rand(-.45, .45) * w), a, s.rand(-.14, .14) * w)], { r: 1.6, color: shade(FLESH, -.45) }); }
  };
  s.reseed(8);
  finger([[318, 1232], [330, 1272], [306, 1322]], 20, 4); finger([[690, 1224], [752, 1172], [822, 1146]], 22, 4);
  finger([[455, 1190], [370, 1228], [300, 1230], [232, 1282]], 31, 7); finger([[560, 1190], [640, 1226], [712, 1228], [770, 1262]], 33, 6, true);
  finger([[470, 1215], [420, 1280], [392, 1342]], 27, 5); finger([[545, 1215], [588, 1278], [648, 1330]], 28, 5);
  const M = spline([[458, 1112], [428, 1146], [418, 1190], [436, 1234], [480, 1264], [520, 1268], [562, 1246], [586, 1204], [582, 1154], [548, 1112]], true, 2);
  s.part(M, SKIN, { w: 2, paint: { angle: 0, wet: .6 } });
  for (const [y, h, d] of [[1140, 68, 10], [1166, 78, 13], [1194, 80, 15], [1222, 68, 15], [1246, 44, 11]]) { s.line(spline([[502 - h, y], [502 - h * .4, y + d], [502 + h * .4, y + d], [502 + h, y]], false, 2), { w: 1.2, noBreak: true }); for (let k = -4; k <= 4; k++) s.line([[502 + k * h * .21, y + d - k * k * .5], [502 + k * h * .21 + 1, y + d - k * k * .5 + s.rand(6, 12)]], { w: .55, noBreak: true }); }

  // ---- back leaves
  s.reseed(15);
  bigLeaf([[486, 1130], [462, 960], [424, 800]], [[396, 690], [330, 500], [268, 300], [196, 92]], 84, DEEP);
  bigLeaf([[516, 1130], [560, 950], [614, 800]], [[652, 700], [728, 505], [822, 350], [944, 236]], 84, GREEN);

  // ---- the spike
  s.reseed(23);
  const stem = s.part(tube([[501, 1130], [498, 900], [506, 700], [502, 380]], 24, 16), PALE, { w: 1.7 });
  const ax = (y) => { let b = stem.spine[0]; for (const p of stem.spine) if (Math.abs(p[1] - y) < Math.abs(b[1] - y)) b = p; return b; };
  const bract = (b, a, L, w, color, blush, flower) => {
    const f = (x, y) => go(go(b, a, x * L), a + Q, y * w);
    if (flower) { // a yellow flower: hood behind, broad two-lobed lip in front
      const c = f(1.13, 0), g = (x, y) => go(go(c, a, x), a + Q, y);
      s.part(spline([g(-30, -9), g(8, -21), g(32, -10), g(35, 6), g(12, 20), g(-30, 9)], true, 1.5), mix(WHITE, YELLOW, .45), { w: 1.2 });
      s.part(spline([g(-34, -8), g(-8, -25), g(16, -21), g(11, -2), g(19, 15), g(-4, 26), g(-34, 8)], true, 1.5), YELLOW, { w: 1.3 }); s.line([g(-20, 0), g(7, -2)], { w: 3, noBreak: true, color: '#c9701e' });
    }
    s.part(spline([f(0, -.4), f(.25, -.85), f(.6, -1), f(.88, -.66), f(1, 0), f(.9, .64), f(.6, 1), f(.25, .85), f(0, .4)], true, 1.5), color, { w: 1.6, ...(blush ? { paper: '#fbf6e8' } : {}), paint: { angle: a, wet: blush ? .15 : .6, streak: blush ? .4 : 1 } });
    if (blush) s.paint(spline([f(.62, -.9), f(.88, -.6), f(.98, 0), f(.88, .6), f(.62, .9), f(.74, .3), f(.7, -.2)], true, 1.5), PINK, { angle: a, wet: .5 });
    else { s.at(s.z + 1); s.line(spline([f(.74, -.72), f(.86, -.4), f(.9, 0), f(.86, .4), f(.74, .72)], false, 2), { w: .8, noBreak: true }); }
    for (const y of [-.62, -.32, 0, .32, .62]) s.line(spline([f(.1, y * .6), f(.45, y), f(.8 - Math.abs(y) * .22, y * .82)], false, 2), { w: .65, noBreak: true });
  };
  const N = 11;
  for (let r = 0; r < N; r++) { // from the top row down, so each row covers the feet of the one above
    const u = r / (N - 1), y = 392 + u * 320, tuft = r < 4, p = ax(y), xs = r === 0 ? [0] : r % 2 ? [-.55, .55] : [-1, 1, 0];
    for (const x of xs) {
      const a = UP + x * (tuft ? .5 + r * .1 : .72) + s.rand(-.05, .05), L = tuft ? 150 - r * 9 : 92 + s.rand(-4, 6), w = tuft ? 27 : 37;
      bract([p[0] + x * (tuft ? 12 : 30), y + Math.abs(x) * -6], a, L, w, tuft ? WHITE : r === 4 ? mix(BRACT, WHITE, .4) : (r + (x > 0)) % 3 ? BRACT : mix(BRACT, C.sap, .4), tuft, !tuft && ((r % 2 === 0 && x !== 0 && r < 10) || (r === 7 && x < 0)));
    }
  }

  // ---- front leaves
  s.reseed(37);
  bigLeaf([[488, 1130], [440, 1010], [372, 900]], [[320, 842], [220, 730], [130, 640], [44, 610]], 70, GREEN);
  bigLeaf([[512, 1130], [566, 1040], [622, 968]], [[680, 910], [774, 826], [870, 786], [966, 826]], 72, DEEP);
  bigLeaf([[494, 1132], [452, 1070], [398, 1024]], [[350, 1000], [260, 960], [168, 968], [88, 1040]], 50, PALE, 24);

  // ---- the rolled sheaths at the foot
  for (const [x, w, h, lean] of [[474, 27, 170, -22], [530, 26, 150, 24], [502, 30, 112, 3]]) {
    const o = spline([[x - w, 1138], [x - w * .95, 1138 - h * .5], [x + lean - 5, 1138 - h], [x + lean + 6, 1138 - h * .96], [x + w * .95, 1138 - h * .45], [x + w, 1138], [x, 1146]], true, 2);
    s.part(o, x === 502 ? mix(PALE, C.ochre, .3) : PALE, { w: 1.7, paint: { angle: UP } });
    for (const k of [-.6, -.25, .1, .5]) s.line(spline([[x + k * w, 1134], [x + k * w * .95, 1138 - h * .4], [x + lean * .8 + k * w * .35, 1138 - h * .8]], false, 2), { w: .7, noBreak: true });
  }
  return s;
};
