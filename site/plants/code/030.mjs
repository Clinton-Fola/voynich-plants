// Haresleep. An invented plant.
//   root     a sleeping hare, brown and furred with root hairs, paws tucked under it; fine roots grow from its feet, belly and tail
//   leaves   long hare's ears, green outside and rust within. The two largest really are the hare's ears
//   stem     one stem out of the hare's back, with stalks arching to both sides
//   flower   five moons in a ring of pale blue petals, showing the month from left to right: crescent, half, full, half, crescent.
//            Each moon has a sleeping face
//   colours  brown, green, rust, pale blue, night blue, dull gold
//   strange  the root is asleep, and the plant is what it dreams
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], Q = Math.PI / 2, UP = -Q;
const FUR = '#a5794e', FUR2 = '#b98f61', STEM = mix(C.sap, C.olive, .4), GREENS = [mix(C.sap, C.teal, .35), C.sap, mix(C.sap, C.olive, .35)], INNER = '#b5674a', PETAL = '#91a8b0', NIGHT = '#33485f', MOON = '#e0bd6a';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 30, title: 'Haresleep' });

  // an ear: outer blade, the hollow inside it, and a fold at the base
  const ear = (p, a, L, W, bend, col, { hare = false } = {}) => {
    const up = Math.cos(a) > 0 ? 1 : -1, mid = spline([p, go(go(p, a, L * .5), a - Q * up, L * bend), go(p, a, L)], false, 2), P = (t, v) => { const q = along(mid, t); return go(q.p, q.a + Q, v * L); };
    const w = (t) => W * (t < .1 ? .3 + t * 2.2 : Math.pow(Math.sin(Math.PI * Math.pow((t + .06) / 1.07, .82)), .75)), l = [], r = [];
    for (let i = 0; i <= 11; i++) { const t = i / 12; l.push(P(t, -w(t) * s.rand(.95, 1.04))); r.push(P(t, w(t) * s.rand(.88, 1))); }
    s.part({ outline: spline([...l, P(1, 0), ...r.reverse()], true, 2), mid, angle: a }, col, { w: 1.9, rib: false, paint: { wet: .5 } });
    const il = [], ir = []; for (let i = 0; i <= 10; i++) { const t = .1 + i * .078; il.push(P(t, -w(t) * .58)); ir.push(P(t, w(t) * .46)); }
    const hollow = spline([P(.05, 0), ...il, P(.93, 0), ...ir.reverse()], true, 2); s.paint(hollow, INNER, { angle: a, wet: .5, wander: 1.8 }); s.outline(hollow, { w: 1 });
    if (hare) { const f = []; for (let i = 0; i <= 5; i++) f.push(P(i * .045, -w(i * .045) * .97)); const g = []; for (let i = 0; i <= 5; i++) g.push(P(i * .045, w(i * .045) * .9)); s.paint([...f, P(.3, 0), ...g.reverse()], FUR, { angle: a, wet: .3, dry: 1.6 }); }
    s.at(s.z + 1);
    s.line(spline([P(.03, 0), P(.3, .004), P(.6, -.004), P(.92, 0)], false, 3), { w: 1.3, noBreak: true });
    const n = Math.round(L / 26); for (let i = 1; i <= n; i++) for (const sd of [-1, 1]) { const t = .08 + i * .74 / n; s.line(spline([P(t, 0), P(t + .045, sd * w(t) * .3), P(t + .075, sd * w(t) * (sd < 0 ? .54 : .42))], false, 2), { w: .75, noBreak: true }); }
    for (let i = 0; i < n * 1.6; i++) { const t = .08 + i * .8 / (n * 1.6), sd = i % 2 ? 1 : -1; s.line([P(t, sd * w(t) * .72), P(t + .035, sd * w(t) * .84)], { w: .7, noBreak: true }); }
  };

  // short strokes that follow a rounded shape, like fur or root bark
  const fur = (pts, c, rings, gap, len, col = '#4a2f1d') => { const o = spline(pts, true, 2); for (const k of rings) for (let t = s.rand(0, gap); t < 1; t += gap * s.rand(.8, 1.25) / Math.max(k, .4)) { const q = along(o, t), p = [c[0] + (q.p[0] - c[0]) * k, c[1] + (q.p[1] - c[1]) * k], a = q.a + s.rand(.05, .35), l = len * s.rand(.7, 1.2); s.line(spline([p, go(p, a, l * .5), go(p, a + .16, l)], false, 2), { w: .8, noBreak: true, color: col }); } };

  // a flower: petals around a round moon. lit: 1 full, 0 half, -.55 crescent; side: which side is lit
  const moon = (c, R, lit, side, tilt) => {
    const V = (x, y) => go(go(c, tilt, x * R), tilt + Q, y * R), n = R > 90 ? 17 : 14;
    for (const back of [1, 0]) for (let i = 0; i < n; i++) { const a = tilt + (i + (back ? .5 : 0)) / n * Math.PI * 2 + s.rand(-.04, .04), l = R * (back ? .56 : .44) * s.rand(.9, 1.1), b = go(c, a, R * .86), w = R * (back ? .13 : .16);
      s.part(spline([go(b, a - Q, w * .7), go(go(b, a, l * .6), a - Q, w), go(b, a + s.rand(-.06, .06), l + R * .1), go(go(b, a, l * .6), a + Q, w), go(b, a + Q, w * .7)], true, 1.5), back ? mix(PETAL, NIGHT, .28) : PETAL, { w: 1.3, paint: { angle: a, wander: 1.2 } });
      s.line([go(c, a, R * 1.0), go(b, a, l * .85)], { w: .7, noBreak: true }); }
    const ring = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; ring.push(V(Math.cos(a) * s.rand(.985, 1.015), Math.sin(a) * s.rand(.985, 1.015))); }
    s.part(spline(ring, true, 2), lit === 1 ? MOON : NIGHT, { w: 1.9, paper: '#f8eecb', paint: { angle: tilt + .5, wet: .5, streak: .8 } });
    const ink = { noBreak: true, w: R > 90 ? 1.7 : 1.4 };
    const lid = (x, y, k) => { s.line(spline([V(x - k, y - .02), V(x, y + .07), V(x + k, y - .02)], false, 1), ink); for (const u of [-.6, 0, .6]) s.line([V(x + u * k, y + .055 - .05 * u * u), V(x + u * k * 1.25, y + .12)], { w: .9, noBreak: true }); s.line(spline([V(x - k * 1.15, y - .17), V(x, y - .25), V(x + k * 1.15, y - .18)], false, 1), { ...ink, w: ink.w * .8 }); };
    if (lit === 1) {
      s.at(s.z + 1);
      for (const x of [-.46, .46]) s.paint(blob(V(x, .24), R * .15, R * .12, { seed: s.sd() }), INNER, { dry: 2, wet: .3 });
      s.at(s.z + 1); lid(-.36, -.08, .17); lid(.36, -.08, .17);
      s.line(spline([V(-.1, -.2), V(-.07, .05), V(-.12, .24), V(-.02, .3), V(.09, .26)], false, 1.5), ink);
      s.part(spline([V(-.17, .48), V(-.06, .44), V(0, .46), V(.06, .44), V(.17, .48), V(.05, .56), V(-.05, .56)], true, 1), '#a8432f', { w: 1.2, paint: { inset: .4, wander: .5 } }); s.line([V(-.15, .485), V(0, .5), V(.15, .485)], { w: 1, noBreak: true });
      s.line(spline([V(-.12, .74), V(0, .77), V(.12, .74)], false, 1), { w: 1, noBreak: true });
      for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; s.line([V(Math.cos(a) * .97, Math.sin(a) * .97), V(Math.cos(a) * .89, Math.sin(a) * .89)], { w: .8, noBreak: true }); }
    } else {
      const prof = [[-.98, 0], [-.7, 0], [-.42, .02], [-.26, .035], [-.16, -.015], [0, .1], [.1, .19], [.17, .15], [.2, .035], [.28, .09], [.33, .035], [.38, .08], [.45, .01], [.56, .08], [.68, .05], [.84, 0], [.98, 0]];
      const k = lit < 0 ? .42 : 0, edge = prof.map(([v, b]) => V(side * (k * Math.sqrt(1 - v * v) - b), v)), arc = []; for (let i = 0; i <= 14; i++) { const a = Math.PI / 2 - i / 14 * Math.PI; arc.push(V(side * Math.cos(a) * .985, Math.sin(a) * .985)); }
      s.part([...spline(edge, false, 1.5), ...spline(arc, false, 2)], MOON, { w: 1.6, paper: '#f8eecb', paint: { angle: tilt + .5, wet: .4 } });
      s.at(s.z + 1); const ex = side * (lit < 0 ? .56 : .3); s.paint(blob(V(ex + side * .1, .24), R * .11, R * .1, { seed: s.sd() }), INNER, { dry: 2 }); s.at(s.z + 1); lid(ex, -.05, .14);
      s.line(spline([V(side * (k * .95 - .03), .345), V(side * (k * .95 + .07), .35), V(side * (k * .95 + .13), .325)], false, 1), ink);
      for (let i = 1; i < 14; i++) { const a = side > 0 ? -Q + i / 14 * Math.PI : Q + i / 14 * Math.PI; s.line([V(Math.cos(a) * .96, Math.sin(a) * .96), V(Math.cos(a) * .88, Math.sin(a) * .88)], { w: .8, noBreak: true }); }
      for (const [x, y] of [[.62, -.3], [.4, -.62], [.7, .2], [.36, .6], [.42, .02], [.12, -.8]]) if (lit < 0 || x > .3) { const q = V(-side * x, y), r = R * .035; for (const a of [0, Q]) s.line([go(q, a + tilt, r * 1.6), go(q, a + tilt + Math.PI, r * 1.6)], { w: 1.2, noBreak: true, color: '#efe2b8' }); }
    }
  };

  // ---- roots from under the hare
  s.reseed(3);
  for (const [x, y, dx, dy, w] of [[350, 1285, -120, 70, 11], [395, 1290, -50, 88, 11], [470, 1295, -18, 92, 10], [545, 1298, 34, 84, 11], [620, 1295, 20, 96, 11], [690, 1285, 80, 88, 12], [750, 1255, 130, 74, 12], [775, 1215, 160, 6, 11]]) { const r = s.part(root([[x, y - 18], [x + dx * .3, y + dy * .45], [x + dx * .72, y + dy * .6], [x + dx, y + dy]], w, 1.5), mix(C.tan, FUR, .5), { w: 1.2 });
    for (let i = 3; i < 8; i++) { const q = along(r.spine, i / 9), k = q.a + (i % 2 ? .9 : -.9); s.line(spline([q.p, go(q.p, k, 9), go(q.p, k - .3, s.rand(16, 26))], false, 2), { w: .9, noBreak: true }); } }

  // ---- stem and stalks
  const main = tube([[570, 1080], [548, 900], [520, 700], [508, 480], [512, 250]], 24, 11);
  const stalk = (t, pts, w) => { const st = s.part(tube([along(main.spine, t).p, ...pts], w, w * .6), STEM, { w: 1.5 }); s.line(st.spine.filter((_, i) => i % 9 === 3).map((p) => [p[0], p[1] + 1]), { w: .6 }); };
  s.reseed(7);
  stalk(.47, [[400, 610], [262, 560], [180, 590], [158, 650]], 11); stalk(.5, [[620, 610], [770, 590], [848, 630], [866, 690]], 11);
  stalk(.66, [[440, 420], [350, 370], [290, 352]], 11); stalk(.7, [[590, 400], [680, 366], [742, 372]], 11);

  // ---- leaves on the stem
  s.reseed(11);
  const lf = (t, a, L, W, b, c) => ear(along(main.spine, t).p, a, L, W, b, GREENS[c]);
  lf(.31, UP + 1.02, 265, .125, .1, 0); lf(.37, UP - .95, 190, .125, .08, 2); lf(.14, UP + 1.28, 300, .125, .13, 1); lf(.565, UP + .62, 118, .14, .06, 2); lf(.585, UP - .6, 112, .14, .08, 0);
  s.part(main, STEM, { w: 1.8 }); for (const o of [-5, 4]) s.line(main.spine.filter((_, i) => i > 8 && i % 11 === 0).map((p, i) => [p[0] + o * (1 - i * .012), p[1]]), { w: .75 });

  // ---- the moons
  s.reseed(19);
  moon([160, 700], 64, -.55, 1, .1); moon([868, 742], 64, -.55, -1, -.1);
  moon([272, 350], 76, 0, 1, .06); moon([752, 372], 76, 0, -1, -.06);
  moon([512, 200], 102, 1, 1, .04);

  // ---- the hare
  s.reseed(23);
  // tail
  { const o = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; o.push(go([792, 1192], a, i % 2 ? 40 : 30)); } s.part(spline(o, true, 1.5), '#e4d5b2', { w: 1.6, paper: '#fbf4e0' }); for (let i = 0; i < 9; i++) { const a = -1.6 + i * .36; s.line([go([786, 1192], a, 10), go([788, 1192], a + .1, 27)], { w: .8, noBreak: true }); } }
  const body = [[372, 1120], [440, 1068], [530, 1046], [630, 1052], [722, 1092], [776, 1160], [788, 1230], [760, 1284], [680, 1306], [560, 1310], [440, 1306], [372, 1284], [344, 1210]];
  s.part(spline(body, true, 2), FUR, { w: 2, paint: { angle: .1, wet: .6 } });
  s.at(s.z + 1); fur(body, [570, 1190], [.94, .86, .77, .68, .58, .47], .017, 20);
  // shadow under the belly
  s.paint(spline([[400, 1296], [470, 1268], [560, 1264], [630, 1276], [640, 1300], [540, 1304], [440, 1302]], true, 2), '#c9a673', { angle: 0, dry: 2, wander: 3 });
  for (let i = 0; i < 30; i++) { const p = [450 + (i % 6) * 27 + s.rand(-9, 9), 1146 + Math.floor(i / 6) * 21 + s.rand(-6, 6)], a = s.rand(-.05, .3); s.line(spline([p, go(p, a, 9), go(p, a + .14, s.rand(16, 22))], false, 2), { w: .8, noBreak: true, color: '#4a2f1d' }); }
  s.part(tube([[566, 1036], [570, 1060], [573, 1092]], 22.5, 24), STEM, { w: 1.7 });
  // sheaths where the stem breaks out of the fur
  for (const [x, a, l] of [[538, UP - .5, 58], [598, UP + .45, 60], [556, UP - .16, 74], [588, UP + .16, 70], [571, UP - .02, 84]]) { const b = [x, 1084], o = spline([[x - 13, 1088], go(go(b, a, l * .5), a - Q, 14), go(b, a, l), go(go(b, a, l * .5), a + Q, 14), [x + 13, 1088]], true, 2); s.part(o, mix(FUR2, STEM, .55), { w: 1.6, paint: { angle: a } }); s.line([go(b, a, 8), go(b, a, l * .75)], { w: .8, noBreak: true }); s.line([go(go(b, a, 8), a + Q, 6), go(go(b, a, l * .55), a + Q, 6)], { w: .7, noBreak: true }); }
  for (let i = 0; i < 17; i++) { const x = 516 + i * 6.6, a = UP + (i - 8) * .09; s.line(spline([[x, 1098 + s.rand(-4, 6)], go([x, 1092], a, 10), go([x, 1092], a + .15, s.rand(18, 27))], false, 2), { w: 1, noBreak: true, color: '#4a2f1d' }); }
  // hind foot, then the haunch over it
  const foot = [[742, 1262], [700, 1284], [600, 1286], [530, 1284], [496, 1296], [500, 1312], [540, 1320], [660, 1322], [745, 1312], [772, 1286]]; s.part(spline(foot, true, 2), FUR2, { w: 1.8, paint: { angle: 0 } }); for (const x of [512, 526]) s.line(spline([[x + 4, 1292], [x, 1301], [x + 3, 1312]], false, 1), { w: 1.2, noBreak: true }); for (let x = 560; x < 730; x += 15) s.line([[x, 1300 + s.rand(-5, 6)], [x + 13, 1301 + s.rand(-5, 6)]], { w: .8, noBreak: true });
  const haunch = [[604, 1206], [622, 1144], [676, 1110], [738, 1126], [778, 1180], [784, 1240], [756, 1284], [700, 1296], [640, 1286], [610, 1254]]; s.part(spline(haunch, true, 2), mix(FUR, FUR2, .4), { w: 1.9, paint: { angle: 1, wet: .6 } }); s.at(s.z + 1); fur(haunch, [696, 1208], [.9, .76, .6], .034, 18);
  // forepaws
  for (const [dx, dy, c] of [[-26, -10, FUR], [0, 0, FUR2]]) { const o = [[430, 1258], [380, 1272], [316, 1276], [282, 1286], [280, 1304], [312, 1314], [390, 1314], [440, 1302]].map(([x, y]) => [x + dx, y + dy]); s.part(spline(o, true, 2), c, { w: 1.8, paint: { angle: 0 } }); for (const x of [294, 306]) s.line(spline([[x + dx + 3, 1285 + dy], [x + dx - 1, 1295 + dy], [x + dx + 2, 1306 + dy]], false, 1), { w: 1.2, noBreak: true }); for (let x = 330; x < 420; x += 16) s.line([[x + dx, 1296 + dy + s.rand(-5, 5)], [x + dx + 13, 1296 + dy + s.rand(-5, 5)]], { w: .8, noBreak: true }); }
  // ears, then the head over their roots
  s.reseed(29);
  ear([372, 1138], UP - .16, 372, .112, .09, GREENS[2], { hare: true }); ear([346, 1132], UP - .72, 400, .112, .1, GREENS[0], { hare: true });
  const head = [[404, 1172], [388, 1124], [342, 1100], [296, 1108], [254, 1142], [216, 1186], [190, 1214], [188, 1236], [208, 1252], [256, 1266], [322, 1278], [380, 1262], [406, 1222]];
  s.part(spline(head, true, 2), FUR2, { w: 2, paint: { angle: -.6, wet: .5 } });
  s.paint(spline([[200, 1244], [250, 1236], [310, 1250], [350, 1262], [318, 1273], [256, 1261]], true, 2), '#e4d5b2', { angle: .2, wander: 2 });
  s.at(s.z + 1);
  s.line(spline([[262, 1184], [278, 1198], [300, 1199], [318, 1186]], false, 1.5), { w: 2.6, noBreak: true }); for (const [x, y, d] of [[268, 1191, -7], [280, 1199, -4], [293, 1201, 0], [307, 1196, 5]]) s.line([[x, y], [x + d, y + 10]], { w: 1.2, noBreak: true }); s.line(spline([[260, 1168], [286, 1156], [316, 1164]], false, 1.5), { w: 1.1, noBreak: true });
  s.part(spline([[186, 1214], [198, 1204], [208, 1212], [202, 1224], [190, 1226]], true, 1), '#8a4233', { w: 1.3 }); s.line(spline([[196, 1226], [202, 1238], [218, 1241], [232, 1237]], false, 1), { w: 1.5, noBreak: true });
  for (const [x, y, a, l] of [[222, 1222, 2.75, 78], [224, 1227, 2.95, 84], [226, 1232, 3.14 - .05, 80], [228, 1226, .35, 62], [230, 1230, .55, 58]]) s.line(spline([[x, y], go([x, y], a, l * .5), go([x, y], a - .1, l)], false, 2), { w: .8, noBreak: true }); s.dots([[222, 1218], [230, 1222], [224, 1228], [234, 1230]], { r: 1.3, gap: 3 });
  for (const [x, y, a] of [[330, 1122, .3], [350, 1132, .5], [366, 1150, .8], [310, 1130, .2], [336, 1150, .5], [354, 1172, .9], [378, 1180, 1.2], [340, 1196, 1.1], [362, 1206, 1.3], [384, 1214, 1.5], [336, 1222, 1], [356, 1236, 1.1], [286, 1132, -.2], [270, 1148, -.4], [244, 1172, -.6], [312, 1216, .7], [292, 1226, .5]]) s.line(spline([[x, y], go([x, y], a, 8), go([x, y], a + .15, 17)], false, 2), { w: .8, noBreak: true, color: '#4a2f1d' });
  return s;
};
