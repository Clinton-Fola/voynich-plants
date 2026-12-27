// Goodfather (invented).
//   root      an old man's face, awake; the moustache and beard are the rootlets
//   stems     three flower stalks and five leaf stalks, all out of the crown of the head like hair
//   leaves    round, scalloped, pleated from one point, the pleats alternately two greens
//   flowers   hanging pointed hoods, ribbed in blue, the point curling over and ending in a tassel; red lining
//   strange   the root looks back at you
import { Sheet, C, tube, root, blob, spline, along, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const GREEN = mix(C.sap, C.olive, .2), DEEP = mix(C.teal, C.olive, .15), STEM = mix(C.sap, C.olive, .5), BLUE = mix(C.indigo, C.ultra, .45), RED = '#b23f2b', FLESH = mix(C.tan, '#e8d3ae', .5), HAIR = mix(C.tan, C.rust, .2), GOLD = C.ochre;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 56, title: 'Goodfather' });

  const leaf = (p, a, R, flip = 1) => {
    const n = 9, sp = 2.45, rad = (u) => R * (.66 + .34 * Math.cos(u * .62)) * (1 + .06 * flip * Math.sin(u)), out = [], ends = [];
    for (let i = 0; i < n; i++) {
      const u0 = -sp + 2 * sp * i / n, d = 2 * sp / n, k = s.rand(.94, 1.05);
      ends.push(u0);
      out.push(go(p, a + u0 + d * .04, rad(u0) * .87), go(p, a + u0 + d * .25, rad(u0) * .99 * k), go(p, a + u0 + d * .5, rad(u0 + d / 2) * 1.04 * k), go(p, a + u0 + d * .76, rad(u0 + d) * .99 * k));
    }
    ends.push(sp); out.push(go(p, a + sp, rad(sp) * .87));
    const o = spline([go(p, a + Math.PI, R * .02), ...out], true, 2);
    s.part(o, GREEN, { w: 1.7, paint: { angle: a, wet: .5 } });
    for (let i = 0; i < n; i++) {
      const u0 = ends[i], u1 = ends[i + 1], m = (u0 + u1) / 2;
      if (i % 2) s.paint(spline([go(p, a + m, R * .1), go(p, a + u0 + .05, rad(u0) * .6), go(p, a + u0 + .06, rad(u0) * .84), go(p, a + m, rad(m) * .98), go(p, a + u1 - .06, rad(u1) * .84), go(p, a + u1 - .05, rad(u1) * .6)], true, 2), DEEP, { angle: a + m, wander: 1.5 });
      s.line(spline([p, go(p, a + m + .03, rad(m) * .5), go(p, a + m, rad(m) * .95)], false, 2), { w: 1, noBreak: true });
      for (const t of [.55, .72]) for (const q of [-1, 1]) s.line([go(p, a + m, rad(m) * t), go(p, a + m + q * .17, rad(m) * (t + .13))], { w: .6, noBreak: true });
      if (i) s.line(spline([go(p, a + u0, R * .12), go(p, a + u0 + .02, rad(u0) * .5), go(p, a + u0, rad(u0) * .85)], false, 2), { w: .6, noBreak: true });
    }
  };

  // the hood hangs from p; a is the way its mouth faces, f which side the point falls
  const hood = (p, a, k, f) => {
    const at = (x, y) => go(go(p, a, y * k), a - Math.PI / 2, x * f * k), P = (l) => l.map(([x, y]) => at(x, y));
    // stamens first, so the mouth covers their tops
    for (const [x, l] of [[-30, 192], [-10, 208], [12, 200], [32, 186]]) { s.line(spline(P([[x * .5, 140], [x * .8, 170], [x, l]]), false, 2), { w: 1, noBreak: true }); s.part(blob(at(x, l + 5), 5 * k, 8 * k, { rotA: a - UP, seed: s.sd() }), GOLD, { w: 1 }); }
    // tassel under the point
    s.at(s.z + 1); for (let i = -3; i <= 3; i++) s.line(spline(P([[122, 50], [122 + i * 3, 66], [122 + i * 5 + s.rand(-2, 2), 92 + s.rand(-6, 6)]]), false, 2), { w: 1.3, noBreak: true, color: shade(RED, -.15) });
    const o = spline(P([[-30, 8], [-48, 56], [-62, 104], [-90, 142], [-50, 152], [0, 156], [50, 152], [90, 142], [64, 104], [52, 62], [50, 32], [66, 12], [92, 12], [110, 30], [118, 54], [128, 48], [128, 8], [102, -26], [60, -34], [20, -24], [-10, -10]]), true, 2);
    s.part(o, BLUE, { w: 1.8, paint: { angle: a, wet: .5 } });
    for (const pts of [[[-14, 0], [-28, 60], [-36, 110], [-54, 142]], [[8, -8], [-4, 60], [-10, 110], [-16, 148]], [[30, -16], [18, 50], [16, 110], [20, 148]], [[56, -22], [36, 30], [38, 100], [54, 142]]]) {
      s.line(spline(P(pts), false, 2), { w: 1, noBreak: true });
    }
    s.line(spline(P([[34, -20], [66, -12], [98, -6], [118, 26], [122, 48]]), false, 2), { w: .8, noBreak: true });
    // pale bands of dots between the ribs
    for (const pts of [[[-22, 20], [-42, 90], [-58, 126]], [[-6, 10], [-18, 90], [-30, 136]], [[18, 4], [4, 90], [2, 138]], [[40, 14], [27, 80], [34, 134]]]) s.dots(spline(P(pts), false, 2), { r: 2.2 * k, gap: 13 * k, color: '#f0e3c4', op: .95 });
    // the mouth, seen from a little below, with a scalloped rim
    const m = []; for (let i = 0; i < 26; i++) { const t = i / 26 * Math.PI * 2, r = i % 2 ? 1.05 : .95; m.push(at(Math.cos(t) * 92 * r, 146 + Math.sin(t) * 20 * r)); }
    s.part(spline(m, true, 1.5), RED, { w: 1.6, paint: { angle: a + UP } });
    const inn = []; for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2; inn.push(at(Math.cos(t) * 66, 147 + Math.sin(t) * 10)); }
    s.paint(inn, shade(RED, -.5), { angle: a + UP, wander: 1 });
    for (let i = 0; i < 26; i++) { const t = i / 26 * Math.PI * 2; s.line([at(Math.cos(t) * 68, 147 + Math.sin(t) * 11), at(Math.cos(t) * 86, 146 + Math.sin(t) * 18)], { w: .6, noBreak: true }); }
    // knot of the tassel and a small green cap at the stalk
    s.part(blob(at(122, 54), 8 * k, 7 * k, { seed: s.sd() }), GOLD, { w: 1.1 });
    s.part(spline(P([[-36, 24], [-24, -8], [0, -20], [26, -22], [34, 8], [20, -2], [14, 26], [2, 2], [-10, 34], [-16, 6]]), true, 1.5), GREEN, { w: 1.3 });
  };

  // a lock of beard: thin where it starts, full, then a long thin end
  const lock = (pts, W) => { const sp = spline(pts, false, 3), L = [], R = []; for (let i = 0; i <= 16; i++) { const t = i / 16, at = along(sp, t), w = W * Math.pow(Math.min(1, .06 + t * 5), .7) * (1 - t * .93); L.push(go(at.p, at.a + UP, w)); R.push(go(at.p, at.a - UP, w)); }
    s.part({ outline: spline([...L, ...R.reverse()], true, 2), mid: sp, angle: along(sp, .4).a }, HAIR, { w: 1.4, rib: false }); for (const d of [-.35, .3]) s.line(spline([.08, .3, .55, .8].map((t) => { const at = along(sp, t); return go(at.p, at.a + UP, W * d * (1 - t)); }), false, 2), { w: .7, noBreak: true }); };
  const K = [500, 965];
  s.reseed(3);
  // ---- stalks and leaves behind
  const stalk = (pts, a, b, c = STEM) => { const t = s.part(tube(pts, a, b), c, { w: 1.5 }); s.hatch(t.spine, a * .3, { w: .6, gap: 9 }); return t; };
  const LV = [[[[470, 980], [400, 880], [290, 838], [212, 806]], 3.5, 128], [[[535, 985], [610, 890], [715, 850], [798, 808]], -.4, 146], [[[455, 990], [370, 950], [300, 950], [246, 1000]], 2.55, 104], [[[548, 990], [640, 940], [730, 975], [772, 1040]], .55, 108]];
  for (const [pts] of LV) stalk(pts, 13, 7);
  const st = [stalk([[490, 980], [462, 800], [430, 560], [350, 366], [262, 340], [228, 372]], 17, 6), stalk([[512, 980], [560, 780], [606, 640], [690, 460], [785, 440], [812, 478]], 16, 6), stalk([[500, 980], [512, 760], [496, 500], [500, 280], [540, 160], [600, 130], [630, 160]], 22, 7)];
  s.reseed(8); for (const [pts, a, R] of LV) leaf(pts.at(-1), a, R, pts[3][0] < 500 ? 1 : -1);
  // two young leaves on the tall stalk
  for (const [t, a, R] of [[.42, UP + .95, 62], [.55, UP - 1.0, 54]]) { const p = along(st[2].spine, t).p, q = go(p, a, 50); s.part(tube([p, go(p, a + .3, 26), q], 6, 4), STEM, { w: 1.2 }); leaf(q, a, R); }
  // ---- hoods
  s.reseed(21); hood(st[0].spine.at(-1), Math.PI / 2 + .12, .86, 1); hood(st[1].spine.at(-1), Math.PI / 2 - .1, .8, -1); hood(st[2].spine.at(-1), Math.PI / 2 - .12, 1.12, 1);

  // ---- the head
  s.reseed(40);
  const H = [500, 1085];
  for (const side of [-1, 1]) { const x = (d) => H[0] + side * d; // ears, hair at the temples running off as side roots
    for (const [y, l, d] of [[1062, 70, 30], [1085, 105, 62], [1106, 80, 92]]) s.part(root([[x(92), y], [x(130), y + d * .2], [x(155), y + d], [x(100 + l), y + d + s.rand(-10, 14)]], 15, 1.5), HAIR, { w: 1.2 });
    const ear = spline([[x(98), 1052], [x(128), 1040], [x(140), 1066], [x(128), 1096], [x(100), 1108]], true, 2); s.part(ear, FLESH, { w: 1.6 }); s.line(spline([[x(108), 1062], [x(126), 1056], [x(124), 1080], [x(110), 1090]], false, 2), { w: .9, noBreak: true }); }
  const beard = [[-88, 1130, -170, 1330], [92, 1130, 178, 1318], [-70, 1150, -110, 1352], [74, 1150, 118, 1356], [-48, 1160, -66, 1368], [50, 1160, 72, 1372], [-24, 1165, -28, 1352], [26, 1165, 24, 1378], [0, 1165, -4, 1386]];
  const face = spline([[500, 968], [566, 976], [608, 1020], [612, 1080], [594, 1140], [552, 1186], [500, 1200], [448, 1186], [406, 1140], [388, 1080], [392, 1020], [434, 976]], true, 2);
  s.part(face, FLESH, { w: 2, paper: '#f6ecd4', paint: { angle: 1.5, wet: .3, streak: .7 } });
  for (const [x, y, X, Y] of beard) { const w = s.rand(-16, 16), yy = y; lock([[500 + x, y - 14], [500 + x * 1.35 + w, y + (Y - y) * .35], [500 + (x + X) / 2 - w, y + (Y - y) * .7], [500 + X, Y - 18]], 17); }
  s.at(s.z + 1);
  // cheeks, eyes, brows, wrinkles
  for (const side of [-1, 1]) { const x = (d) => 500 + side * d;
    s.paint(blob([x(66), 1108], 22, 16, { seed: s.sd() }), mix(RED, FLESH, .35), { angle: 0 });
    s.at(s.z + 1);
    s.part(spline([[x(24), 1066], [x(46), 1050], [x(74), 1062], [x(48), 1076]], true, 1.5), '#efe6cc', { w: 1.5, paper: '#fbf6e8', paint: { streak: .2, wet: .1 } });
    s.part(blob([x(47) + 3, 1063], 9, 11, { seed: s.sd() }), BLUE, { w: 1.1 }); s.dots([[x(47) + 3, 1063]], { r: 4, op: 1 });
    s.line(spline([[x(20), 1068], [x(46), 1047], [x(80), 1064]], false, 2), { w: 2.2, noBreak: true });
    s.line(spline([[x(28), 1084], [x(50), 1090], [x(72), 1080]], false, 2), { w: .8, noBreak: true });
    for (const d of [0, 7]) s.line([[x(84), 1064 + d], [x(98), 1058 + d * 2.4]], { w: .8, noBreak: true });
    for (let i = 0; i < 8; i++) s.line([[x(18 + i * 9), 1040 - Math.sin(i / 7 * 3) * 9], [x(26 + i * 10), 1026 - Math.sin(i / 7 * 3) * 9]], { w: 1.4, noBreak: true }); }
  for (const y of [996, 1009]) s.line(spline([[448, y + 6], [480, y], [520, y + 2], [552, y + 6]], false, 2), { w: .8 });
  s.part(spline([[492, 1050], [488, 1090], [474, 1114], [480, 1128], [500, 1133], [522, 1128], [526, 1114], [512, 1090], [508, 1050]], true, 2), mix(FLESH, RED, .12), { w: 1.5, rib: false });
  for (const x of [488, 512]) s.line([[x - 4, 1127], [x + 4, 1127]], { w: 1.8, noBreak: true });
  // lip, then the moustache, two more roots
  s.part(spline([[478, 1166], [500, 1163], [522, 1166], [500, 1184]], true, 1.5), RED, { w: 1.2 });
  for (const side of [-1, 1]) { lock([[500 - side * 4, 1138], [500 + side * 50, 1150 + side * 4], [500 + side * 105, 1184 + side * 5], [500 + side * 158, 1176], [500 + side * 176, 1142 - side * 6], [500 + side * 156, 1134]], 17); }
  // ---- crown of the head: a ring of leaf bases hiding the joins
  for (const [x, w, h] of [[-62, 20, 40], [62, 20, 38], [-36, 22, 52], [38, 22, 50], [-10, 24, 58], [14, 24, 48]]) s.part(spline([[K[0] + x - w, 988 + Math.abs(x) * .25], [K[0] + x - w * .8, 966], [K[0] + x * 1.15, 988 - h], [K[0] + x + w * .8, 966], [K[0] + x + w, 988 + Math.abs(x) * .25], [K[0] + x, 1008]], true, 2), mix(GREEN, C.ochre, .25), { w: 1.4 });
  return s;
};
