// Fuchsia (Fuchsia magellanica, the hardy fuchsia).
//   roots      woody, branching, fibrous
//   stem       a shrub: several thin woody stems from one base, arching over, young twigs reddish
//   leaves     opposite or in threes at each joint, on short red stalks, oval with a point, small teeth, veins curving forward
//   flower     hangs on a long thread from a leaf joint: small green ovary, short red tube, four pointed red sepals spread wide,
//              four violet petals wrapped in a short cup below them, eight long stamens and one longer style with a knob
//   buds       red drops with a point; fruit an oblong dark purple berry
//   known by   the hanging "dancer": red wings, violet skirt, long red legs
import { Sheet, C, tube, root, leaf, blob, spline, along, mix, shade } from 'voynich-plants';
const RED = '#bd3a3f', VIOLET = '#5f4585', GREEN = mix(C.sap, C.olive, .22), COOL = mix(C.teal, C.sap, .35), PALE = mix(C.sap, '#d5cf9f', .36), WOOD = mix(C.tan, C.rust, .32), TWIG = '#a0594a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2, UP = -H;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 41, title: 'Fuchsia' });

  const oneLeaf = (p, a, len, color, bend) => {
    const lf = leaf(p, go(p, a, len), { width: len * .215, peak: .42, petiole: .13, teeth: 9, toothDepth: 3.6, bend });
    s.part(lf, color, { w: 1.4, paint: { inset: 1 } });
    for (let i = 1; i <= 5; i++) for (const sd of [-1, 1]) { const t = .17 + i * .115, m = along(lf.mid, t), l = len * .235 * Math.sin(Math.PI * (t * .86 + .06)) * (1.12 - t * .62), d = m.a + sd * .85; s.line(spline([m.p, go(m.p, d, l * .55), go(go(m.p, d, l * .85), m.a, l * .2)], false, 2), { w: .7, noBreak: true }); }
  };

  const flower = (p, len, k, lean, turn = 0, droop = 0) => {
    const a = H + lean, c = [p[0] + Math.sin(-lean) * len * .5, p[1] + len], at = (x, y) => go(go(c, a, y * k), a - H, x * k);
    s.part(tube([p, [p[0] + (c[0] - p[0]) * .2 + 5 * Math.sign(turn || 1), p[1] + len * .4], at(0, 3)], 3.4, 3), TWIG, { w: 1 });
    const sepal = (f, pts, col) => { const o = pts.map(([x, y]) => at(x * f * (1 - Math.abs(droop) * .25), y + droop * x)); s.part(spline(o, true, 1.5), col, { w: 1.5, paint: { angle: Math.atan2(o[4][1] - o[0][1], o[4][0] - o[0][0]), wet: .5 } });
      const e = o[4], b = at(3 * f, 52), m = (u) => { const l = o[2], r = o[6]; return u === .5 ? [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2] : null; };
      s.line(spline([b, m(.5), [e[0] * .85 + m(.5)[0] * .15, e[1] * .85 + m(.5)[1] * .15]], false, 2), { w: .8, noBreak: true, color: shade(RED, -.5) }); };
    // two sepals behind
    sepal(-1, [[2, 44], [22, 38], [48, 32], [70, 24], [92, 8], [80, 36], [56, 52], [28, 60], [4, 60]], shade(RED, -.12));
    sepal(1, [[2, 44], [22, 40], [46, 36], [68, 30], [88, 16], [78, 42], [54, 56], [28, 62], [4, 60]], shade(RED, -.1));
    // stamens and style
    s.at(s.z + 1);
    for (let i = 0; i < 8; i++) { const u = (i / 7) * 2 - 1, l = 150 + ((i * 5) % 8) * 4 - Math.abs(u) * 10, e = at(u * 21 + turn * 5, l); s.line(spline([at(u * 9, 96), at(u * 15 + turn * 2, 125), e], false, 2), { w: 1.2, noBreak: true, color: shade(RED, -.2) }); const b = blob(e, 4.6 * k, 3 * k, { rotA: a + u * .5 + .5, seed: s.sd() }); s.part(b, C.ochre, { w: .9 }); }
    s.at(s.z + 1); s.line(spline([at(1, 100), at(3 + turn * 3, 150), at(1 + turn * 9, 203)], false, 2), { w: 1.7, noBreak: true, color: RED }); s.part(blob(at(1 + turn * 9, 206), 4.6 * k, 6 * k, { rotA: a + H, seed: 3 }), shade(RED, .2), { w: 1.1 });
    // the skirt: four petals wrapped round each other
    for (const [pts, col] of [[[[-3, 52], [-22, 66], [-31, 88], [-27, 107], [-12, 112], [0, 96]], shade(VIOLET, -.12)], [[[3, 52], [23, 66], [32, 88], [28, 107], [12, 113], [0, 96]], shade(VIOLET, -.06)], [[[-6, 52], [-19, 72], [-19, 98], [-9, 114], [8, 113], [14, 98], [6, 72]], shade(VIOLET, .16)], [[[2, 52], [-3, 78], [2, 104], [12, 116], [24, 108], [25, 86], [15, 64]], VIOLET]]) {
      s.part(spline(pts.map(([x, y]) => at(x, y)), true, 1.5), col, { w: 1.4, paint: { angle: a, wet: .5, wander: 1.4 } });
      const [bx, by] = pts[0], n = pts.length, cx = pts.slice(2, n - 1).reduce((q, v) => q + v[0], 0) / (n - 3); for (const o of [-6, 0, 6]) s.line([at(bx + o * .2, by + 14), at((bx + cx) / 2 + o * .7, 80), at(cx + o, 102)], { w: .6, noBreak: true });
    }
    // two sepals in front, then tube and ovary
    sepal(-1, [[1, 48], [20, 47], [44, 56], [64, 58], [84, 47], [72, 72], [48, 78], [24, 70], [2, 64]], RED);
    sepal(1, [[1, 48], [20, 48], [42, 60], [62, 66], [83, 60], [68, 82], [44, 85], [22, 73], [2, 64]], shade(RED, .08));
    const T = spline([at(-5, 12), at(-7, 26), at(-9, 40), at(-13, 54), at(-6, 63), at(1, 60), at(8, 64), at(13, 54), at(9, 40), at(7, 26), at(5, 12)], true, 1.5); s.part(T, RED, { w: 1.5, paint: { angle: a } });
    for (const x of [-4, 0, 4]) s.line([at(x * .7, 18), at(x * 1.5, 52)], { w: .6, noBreak: true, color: shade(RED, -.5) });
    s.part(blob([p[0], p[1] + 3], 6.5, 5.5, { seed: 4 }), TWIG, { w: 1.1 });
    s.part(blob(at(0, 7), 10 * k, 6.5 * k, { rotA: a, seed: 6 }), GREEN, { w: 1.3 });
  };
  const bud = (p, len, k, lean) => { const a = H + lean, c = [p[0] - lean * 10, p[1] + len], at = (x, y) => go(go(c, a, y * k), a - H, x * k); s.part(tube([p, [p[0] + 3, p[1] + len * .5], at(0, 2)], 3, 2.6), TWIG, { w: 1 });
    s.part(spline([at(-5, 10), at(-6, 28), at(-13, 48), at(-14, 64), at(-6, 82), at(0, 97), at(6, 82), at(14, 64), at(13, 48), at(6, 28), at(5, 10)], true, 1.5), RED, { w: 1.4, paint: { angle: a, wet: .5 } }); for (const x of [-1, 1]) s.line(spline([at(x * 2, 16), at(x * 5.5, 56), at(x, 90)], false, 2), { w: .8, noBreak: true }); s.part(blob(at(0, 6), 8 * k, 5.5 * k, { rotA: a, seed: 6 }), GREEN, { w: 1.1 }); };
  const berry = (p, len, k, dx = 2) => { const c = [p[0] + dx, p[1] + len + 20 * k]; s.part(tube([p, [p[0] + dx * .8, p[1] + len * .35], [c[0], c[1] - 16 * k]], 3, 2.6), TWIG, { w: 1 }); s.part(blob(c, 12 * k, 21 * k, { lumpAmp: .03, seed: s.sd() }), '#4a2a45', { w: 1.4 }); s.paint(blob([c[0] - 4 * k, c[1] - 5 * k], 3 * k, 9 * k, { seed: 2 }), '#8a6684', { wander: .6 }); s.line([[c[0] - 5, c[1] + 19 * k], [c[0], c[1] + 23 * k], [c[0] + 5, c[1] + 19 * k]], { w: 1.2 }); };

  // ---- roots
  s.reseed(1);
  for (const [p, w] of [[[[500, 1190], [430, 1214], [350, 1210], [262, 1242]], 20], [[[550, 1190], [630, 1210], [710, 1206], [806, 1238]], 20], [[[505, 1205], [450, 1250], [400, 1290], [352, 1306]], 17], [[[552, 1205], [604, 1250], [640, 1300], [706, 1318]], 17], [[[528, 1200], [520, 1260], [540, 1320], [522, 1382]], 24], [[[440, 1250], [400, 1246], [366, 1262], [322, 1264]], 7.1], [[[528, 1290], [488, 1318], [470, 1356]], 8], [[[615, 1262], [660, 1262], [704, 1276]], 7], [[[536, 1310], [574, 1336], [586, 1370]], 8]].sort((x, y) => x[1] - y[1])) { const r = s.part(root(p, w, 1.2), C.tan, { w: 1.3 }); if (w > 10) s.hatch(r.spine.slice(0, -40), w * .28, { w: .7, gap: 7 }); }

  // ---- branches
  const B = {
    mid: tube([[524, 1190], [512, 980], [530, 760], [505, 540], [526, 330], [610, 190], [716, 152]], 25, 5),
    right: tube([[540, 1190], [586, 1050], [676, 910], [796, 800], [920, 746], [1012, 790]], 20, 4.5),
    left: tube([[506, 1190], [466, 1010], [392, 820], [300, 650], [196, 536], [100, 526]], 21, 4.5),
  };
  // leaves at each joint: [branch, t, [angle offset from the branch, length, colour, bend]...]
  const nodes = [
    ['mid', .3, [-1.0, 128, GREEN, .05], [1.05, 120, COOL, -.06]], ['mid', .44, [-1.15, 150, COOL, .08], [.95, 142, GREEN, -.05]], ['mid', .58, [-1.0, 160, PALE, .06], [1.35, 112, COOL, -.09]],
    ['mid', .72, [-1.1, 150, GREEN, .08]], ['mid', .87, [-1.0, 128, COOL, .06]], ['mid', .985, [-.75, 104, GREEN, .08], [.05, 112, PALE, .05], [.75, 90, COOL, .1]],
    ['right', .24, [1.0, 112, PALE, -.06]], ['right', .4, [-1.0, 128, COOL, .06], [.95, 134, GREEN, .08]], ['right', .59, [-1.05, 150, GREEN, .07]], ['right', .77, [-1.1, 128, PALE, .08], [-.45, 108, COOL, .05]], ['right', .985, [-1.0, 88, GREEN, .06], [-.1, 96, COOL, .06]],
    ['left', .22, [-.95, 118, COOL, .06]], ['left', .38, [-1.0, 130, GREEN, -.08], [1.0, 116, PALE, .05]], ['left', .57, [1.05, 136, COOL, -.07]], ['left', .75, [1.1, 130, GREEN, -.08], [.5, 112, PALE, -.05]], ['left', .985, [1.0, 84, COOL, -.06], [-.15, 74, GREEN, -.06]],
  ];
  s.reseed(2);
  for (const [b, t, ...ls] of nodes) { const at = along(B[b].spine, t); for (const [da, l, c, bd] of ls) oneLeaf(at.p, at.a + da, l, c, bd); }
  for (const k of ['left', 'right', 'mid']) { s.part(B[k], WOOD, { w: 1.7 }); const n = B[k].spine.length; s.hatch(B[k].spine.slice(0, Math.floor(n * .55)), 6, { w: .7, gap: 8 }); }
  for (const [b, t] of nodes) if (t < .95) { const at = along(B[b].spine, t), w = (b === 'mid' ? 14 : 11) * (1 - t * .8) * .82; s.line(spline([go(at.p, at.a - H, w), go(at.p, at.a, 3), go(at.p, at.a + H, w)], false, 1), { w: 1.4, noBreak: true }); }
  // woody base over the ends
  s.part(spline([[490, 1206], [486, 1180], [494, 1150], [508, 1138], [520, 1150], [532, 1136], [546, 1152], [556, 1144], [562, 1176], [566, 1204], [540, 1218], [512, 1218]], true, 1.5), mix(WOOD, C.olive, .15), { w: 1.7, paint: { angle: UP } }); s.hatch([[526, 1210], [526, 1150]], 26, { w: .8, gap: 4, len: 1.5 });

  // ---- what hangs from the joints
  s.reseed(3);
  const j = (b, t) => along(B[b].spine, t).p;
  berry(j('right', .4), 62, 1.1, -34); berry(j('mid', .58), 78, 1.05, -46); berry(j('mid', .58), 52, .85, -30);
  bud(j('left', .985), 34, .8, .08); bud(j('right', .985), 40, .82, -.06); bud(j('mid', .985), 38, .85, .05);
  flower(j('left', .75), 62, 1.08, .06, -1, -.06); flower(j('left', .57), 84, .96, -.06, 1, .42);
  flower(j('right', .77), 62, 1.16, -.07, 1, .06); flower(j('right', .59), 92, 1.02, .08, -1, .3);
  flower(j('mid', .87), 78, 1.28, -.05, 1, .14);
  return s;
};
