// Aloe vera
//   roots      shallow, thick, cord-like, yellowish; short runners carry young plants beside the mother
//   stem       almost none; the leaves clasp each other at the base in a rosette
//   leaves     thick, fleshy, tapering to a point, hollowed along the upper side, grey-green, some with pale flecks;
//              small pale teeth along both edges; clear jelly inside when cut
//   flower     a tall leafless stalk, sometimes with a side branch, ending in a dense spike of narrow yellow tubes about 2-3 cm long;
//              open ones hang down against the stalk with stamens just showing, buds above point out, then up
//   recognised by   the toothed fleshy rosette, the yellow spike, the pups, the cut leaf
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const G1 = mix(C.teal, '#93a58c', .38), G2 = mix(C.sap, '#8ea48c', .4), G3 = mix(C.teal, C.olive, .35), PALE = '#e8e2c2', YEL = '#e2b63a', LIME = mix(C.sap, YEL, .45), STEM = mix(C.sap, C.olive, .45);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1440, seed: 85, title: 'Aloe vera' });

  // a fleshy leaf. `turn` (-1 to 1) is which way the hollow faces; `cut` ends it in a slice through the jelly
  const fleshy = (pts, W, color, { turn = 0, flecks = 26, cut = 0, gap = 25, back = false } = {}) => {
    const full = spline(pts, false, 3), mid = cut ? full.slice(0, Math.floor(full.length * cut)) : full, len = mid.reduce((a, p, i) => i ? a + Math.hypot(p[0] - mid[i - 1][0], p[1] - mid[i - 1][1]) : 0, 0);
    const h = (t) => { const u = cut ? t * cut : t; return W * (.86 + .3 * Math.sin(Math.PI * Math.min(1, u * 1.7)) * .6) * Math.pow(Math.max(0, 1 - Math.pow(u, 1.55)), .92) + .6; };
    const edge = (d, k = 1) => { const o = []; for (let i = 0; i <= 20; i++) { const t = i / 20, q = along(mid, t); o.push(go(q.p, q.a + d * H, h(t) * k)); } return o; };
    // teeth behind the edge
    for (const d of [-1, 1]) for (let x = 16; x < len * .96; x += gap * s.rand(.8, 1.2)) { const t = x / len, q = along(mid, t), b = go(q.p, q.a + d * H, h(t) - 1.5), z = 4.2 + 3 * h(t) / W * (W > 30 ? 1 : .5); s.part([go(b, q.a, -z * .8), go(go(b, q.a + d * H, z * 1.35), q.a, z * .5), go(b, q.a, z * .7)], PALE, { w: 1.1, paper: '#fbf6e8', paint: { inset: .2, wander: .4 } }); }
    const L = edge(-1), R = edge(1), an = along(mid, .4).a;
    s.part({ outline: spline([...L, ...(cut ? [] : [mid.at(-1)]), ...R.reverse()], true, 3), mid, angle: an }, color, { w: 1.8, rib: false, paint: { wet: .6 } });
    if (!back) { // the hollow down the upper side: a shaded band with a line along each lip
      const a = edge(1, turn * .55 + .42), b = edge(1, turn * .55 - .42); s.paint(spline([...a.slice(0, 19), ...b.slice(0, 19).reverse()], true, 3), shade(color, -.17), { angle: an, streak: .8, wet: .4 });
      s.line(spline(a.slice(0, 18), false, 3), { w: .8 }); s.line(spline(b.slice(0, 18), false, 3), { w: .8 });
    } else for (const k of [-.45, .1, .5]) s.line(spline(edge(1, k).slice(1, 17), false, 3), { w: .65 });
    s.at(s.z + 1); for (let i = 0; i < flecks; i++) { const t = s.rand(.05, .82), q = along(mid, t), p = go(q.p, q.a + H, h(t) * s.rand(-.8, .8)), l = s.rand(3, 8); s.line([p, go(p, q.a + .05, l / 2), go(p, q.a, l)], { w: W > 30 ? 2.1 : 1.4, noBreak: true, color: '#d9dfc0', wob: .2 }); }
    if (cut) { const q = along(mid, .999), r = h(1), o = blob(q.p, r * .7, r * 1.06, { rotA: q.a, seed: 5 }); s.part(o, color, { w: 1.7 }); s.part(blob(q.p, r * .48, r * .84, { rotA: q.a, seed: 6 }), '#d6dfc0', { w: 1, paper: '#fbf6e8', paint: { wet: .3, streak: .4 } });
      for (const k of [-.4, 0, .42]) s.line([go(q.p, q.a + H, r * k), go(go(q.p, q.a + H, r * k), q.a, r * .16)], { w: .8, noBreak: true });
      const d = go(q.p, H, r * .8); s.part(spline([[d[0], d[1] - 6], [d[0] + 7, d[1] + 12], [d[0], d[1] + 22], [d[0] - 7, d[1] + 12]], true, 1.5), '#cfdcc0', { w: 1.2, paper: '#fbf6e8' }); }
  };

  // ---- a spike of flowers along the top of a stalk
  const spike = (spine, from, n, k, w0, w1) => {
    const list = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), t = lerp(from, .992, Math.pow(u, .93)); list.push([t, u, i]); }
    // side: sweep round the stalk so some sit in front
    const items = list.map(([t, u, i]) => ({ t, u, x: Math.sin(i * 2.4 + .7), z: Math.cos(i * 2.4 + .7) })).sort((a, b) => (a.z > .35) - (b.z > .35) || b.t - a.t);
    let stalkDone = false;
    for (const { t, u, x, z } of items) {
      if (z > .35 && !stalkDone) { s.part(tube(spine.slice(Math.floor(spine.length * (from - .02))).filter((_, i, a) => i % 6 === 0 || i === a.length - 1), lerp(w0, w1, from - .02), w1), STEM, { w: 1.4 }); stalkDone = true;
        const e = along(spine, from - .02), w = lerp(w0, w1, from) / 2 + 3; s.part(spline([go(go(e.p, e.a + H, w), e.a, 9 * k), go(e.p, e.a, 15 * k), go(go(e.p, e.a - H, w), e.a, 9 * k), go(go(e.p, e.a - H, w * .8), e.a, -8 * k), go(e.p, e.a, -17 * k), go(go(e.p, e.a + H, w * .8), e.a, -8 * k)], true, 1.5), mix(C.tan, PALE, .5), { w: 1.2 }); } // a clasping bract hides the join
      const q = along(spine, t), d = x < 0 ? -1 : 1, spread = Math.abs(x) * .62 + .1, droop = u < .5 ? 1 : u < .8 ? lerp(1, .45, (u - .5) / .3) : lerp(.45, 0, (u - .8) / .2);
      const a = lerp(-H + d * .35 * Math.abs(x), H - d * spread, droop) + s.rand(-.07, .07), A = droop > .3 && droop < .75 ? (d > 0 ? lerp(-.5, .9, droop) : Math.PI - lerp(-.5, .9, droop)) : a;
      const L = k * lerp(74, 26, Math.pow(u, 1.5)) * s.rand(.93, 1.05), W = k * lerp(10.5, 6, u), root0 = go(q.p, 0, x * 6 * k), knee = go(root0, d > 0 ? -.35 : Math.PI + .35, 9 * k * Math.abs(x) + 2), b = go(knee, A, 6 * k);
      s.part(tube([root0, knee, b], 4.4 * k, 3.6 * k), LIME, { w: 1 });
      const T = (v, w) => go(go(b, A, v * L), A + H, w * W), open = u < .42, col = u > .78 ? mix(LIME, C.sap, .3) : u > .55 ? mix(YEL, LIME, .4) : mix(YEL, C.ochre, s.rand(0, .16));
      if (open) for (const w of [-.5, .1, .6]) { const e = T(1.19 + s.rand(-.03, .05), w * 1.1); s.line([T(.8, w * .6), e], { w: 1, noBreak: true }); s.dots([e], { r: 2.1 * k, color: C.rust, op: 1 }); }
      const o = open ? [T(0, -.5), T(.2, -.95), T(.6, -.95), T(.85, -.9), T(1.02, -1.5), T(.95, -.45), T(1.06, -.05), T(.95, .45), T(1.02, 1.5), T(.85, .9), T(.6, 1), T(.2, .95), T(0, .5)] : [T(0, -.5), T(.25, -.95), T(.65, -.95), T(1, 0), T(.65, .95), T(.25, .95), T(0, .5)];
      s.part({ outline: spline(o, true, 1.5), mid: [T(0, 0), T(1, 0)], angle: A }, col, { w: 1.3, rib: false, paint: { wet: .55, wander: 1, inset: .7 } });
      for (const w of [-.38, .36]) s.line(spline([T(.08, w), T(.5, w * 1.2), T(.88, w)], false, 2), { w: .7, noBreak: true, color: u > .55 ? undefined : shade(C.sap, -.25) });
      // the small papery bract
      s.part(spline([go(root0, 0, -4 * k), go(root0, H - d * .5, 13 * k), go(root0, 0, 4 * k)], true, 1.5), mix(C.tan, PALE, .5), { w: .9 });
    }
  };

  // ---- roots and runners
  s.reseed(3);
  const O = [500, 1140];
  for (const [p, w] of [[[[450, 1160], [390, 1215], [360, 1250], [312, 1330]], 13], [[[470, 1165], [440, 1230], [446, 1290], [405, 1370]], 15], [[[490, 1170], [488, 1240], [470, 1310], [482, 1400]], 14], [[[512, 1170], [524, 1240], [512, 1300], [540, 1384]], 13], [[[530, 1165], [572, 1230], [574, 1290], [618, 1362]], 15], [[[548, 1160], [612, 1210], [650, 1262], [700, 1318]], 13], [[[460, 1168], [410, 1240], [404, 1290], [360, 1372]], 9], [[[540, 1166], [600, 1236], [622, 1300], [660, 1340]], 9]]) {
    const r = s.part(root(p, w, 2), mix(C.ochre, C.tan, .55), { w: 1.3 }); s.hatch(r.spine.slice(4, -8), w * .3, { w: .55, gap: 7 }); for (const t of [.45, .7]) { const q = along(r.spine, t), d = s.rand(0, 1) > .5 ? 1 : -1; s.line(spline([q.p, go(q.p, q.a + d * .8, 16), go(q.p, q.a + d * .5, 34)], false, 2), { w: .9, noBreak: true }); } }
  const run = (p, w) => { const r = s.part(tube(p, w, w * .8), mix(C.tan, C.rust, .2), { w: 1.5 }); for (let i = 1; i < 9; i++) { const q = along(r.spine, i / 9); s.line(spline([go(q.p, q.a - H, w * .4), go(q.p, q.a, 3), go(q.p, q.a + H, w * .4)], false, 1), { w: .9, noBreak: true }); } };
  run([[460, 1152], [372, 1206], [262, 1236], [158, 1254]], 17); run([[540, 1152], [636, 1202], [744, 1242], [848, 1262]], 17);
  for (const p of [[[146, 1274], [130, 1312], [138, 1340], [112, 1378]], [[164, 1276], [184, 1316], [176, 1350], [198, 1384]], [[844, 1282], [828, 1322], [838, 1352], [816, 1388]], [[862, 1280], [886, 1316], [882, 1346], [908, 1372]]]) s.part(root(p, 8, 1.5), mix(C.ochre, C.tan, .55), { w: 1.1 });

  // ---- back leaves
  s.reseed(9);
  const up = (tx, ty, bx, bow, W, c, o) => { const b = [O[0] + bx, O[1]], m = [lerp(b[0], tx, .5), lerp(b[1], ty, .5)], n = [-(ty - b[1]), tx - b[0]], l = Math.hypot(...n), f = (t, k) => [lerp(b[0], tx, t) + n[0] / l * bow * k, lerp(b[1], ty, t) + n[1] / l * bow * k]; fleshy([b, f(.28, .8), f(.62, .95), [tx, ty]], W, c, o); };
  up(392, 640, -30, -34, 40, G3, { back: true, flecks: 16 }); up(640, 610, 30, 38, 41, G1, { back: true, flecks: 16 });
  // ---- the stalks
  s.reseed(12);
  const main = tube([[505, 1080], [500, 860], [512, 640], [504, 400], [512, 96]], 23, 9), side = tube([along(main.spine, .4).p, [560, 636], [634, 560], [664, 450], [668, 262]], 13, 7);
  s.part(side, STEM, { w: 1.5 }); s.part(main, STEM, { w: 1.8, paint: { wet: .5 } }); s.line(main.spine.slice(10, -120).map((p) => [p[0] + 4, p[1]]), { w: .6 });
  for (const [t, d] of [[.32, -1], [.4, 1], [.5, -1]]) { const q = along(main.spine, t), b = go(q.p, 0, d * 5); s.part(spline([go(b, H, 10), go(b, -.6 * d + (d < 0 ? Math.PI : 0), 26), go(b, -H, 12)], true, 1.5), mix(C.tan, PALE, .5), { w: 1.1 }); }
  s.reseed(14); spike(side.spine, .55, 26, .78, 13, 7);
  s.reseed(15); spike(main.spine, .58, 50, 1.06, 23, 9);
  // ---- the rosette, from the back outward to the front
  s.reseed(21);
  up(250, 690, -48, -46, 43, G1, { turn: .3 }); up(768, 700, 50, 48, 43, G2, { turn: -.3 });
  up(120, 800, -62, -60, 44, G2, { turn: .35 }); up(896, 822, 62, 66, 45, G1, { turn: -.35 });
  s.reseed(24);
  up(56, 986, -70, -76, 41, G3, { turn: .4 }); up(976, 1010, 70, 74, 45, G2, { turn: -.4, cut: .62 });
  up(330, 800, -28, -30, 46, G2, { turn: .15 }); up(690, 830, 32, 34, 46, G3, { turn: -.15 });
  s.reseed(27);
  up(204, 1026, -52, -44, 38, G1, { turn: .4 }); up(800, 1034, 50, 42, 37, G1, { turn: -.4 });
  up(452, 850, -10, -22, 47, G1, { turn: .06, flecks: 34 }); up(588, 916, 22, 24, 43, G2, { turn: -.12, flecks: 30 });
  up(352, 966, -30, -30, 38, G3, { turn: .25 });
  // ---- the short stem: clasping leaf bases
  s.reseed(31);
  for (const [x, w, y] of [[-66, 34, 1146], [66, 34, 1146], [-34, 38, 1154], [36, 38, 1154], [0, 42, 1160]]) { const c = O[0] + x; s.part({ outline: spline([[c - w, y - 22], [c, y - 34], [c + w, y - 22], [c + w * .8, y + 8], [c, y + 19], [c - w * .8, y + 8]], true, 2), mid: [[c, y - 30], [c, y + 15]], angle: H }, mix(PALE, G2, .45), { w: 1.6, rib: false }); for (const k of [-.5, 0, .5]) s.line([[c + k * w, y - 16], [c + k * w * .8, y + 8]], { w: .6, noBreak: true }); }

  // ---- the pups
  s.reseed(35);
  for (const [x, y, k, set] of [[154, 1270, 1, [[-14, -138, 8], [24, -128, -8], [-62, -106, -16], [66, -92, 16], [-84, -48, -16], [10, -84, -4]]], [854, 1278, 1, [[10, -124, 6], [-34, -108, -10], [54, -104, 14], [82, -52, 16], [-74, -58, -14], [-6, -76, 5]]]]) {
    set.forEach(([dx, dy, bow], i) => { const b = [x + Math.sign(dx) * 7, y], n = [-dy, dx], l = Math.hypot(...n); fleshy([b, [x + dx * .5 + n[0] / l * bow, y + dy * .5 + n[1] / l * bow], [x + dx, y + dy]], 15 * k, [G2, G1, G3][i % 3], { flecks: 9, gap: 17, turn: -Math.sign(dx) * .2 }); });
    s.part(blob([x, y + 3], 21, 10, { seed: 3 }), mix(PALE, G2, .45), { w: 1.4 }); }
  return s;
};
