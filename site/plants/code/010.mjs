// Almsglove (invented).
//   roots      a plump ringed tap root that forks into two crossed toes
//   stem       one soft stem in a slow S, dull red, with swollen joints
//   leaves     open hands: a thumb and four pointed fingers, a frilled cuff at the wrist, a vein up each finger; one at each joint
//   fruit      a single gold berry lying in each palm
//   buds       closed green fists on short stalks
//   flower     three pleated ruffs stacked one on another, rose, cream and blue, with an ochre dome on top
//   known by   the hands holding out berries; the ruffs
import { Sheet, C, tube, root, blob, spline, along, mix, shade } from 'voynich-plants';
const GREEN = mix(C.sap, C.olive, .2), COOL = mix(C.teal, C.sap, .3), PALE = mix(C.sap, '#d5cf9f', .38), STEM = '#a4604c', ROSE = '#bb4f56', CREAM = '#ead9b8', BLUE = mix(C.indigo, C.ultra, .4), GOLD = mix(C.ochre, '#dca33c', .55);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2, UP = -H;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 53, title: 'Almsglove' });

  // ---- root
  s.reseed(1);
  for (const p of [[[480, 1190], [410, 1196], [360, 1222], [296, 1214]], [[520, 1188], [590, 1190], [650, 1218], [716, 1204]], [[486, 1230], [430, 1256], [394, 1296]], [[520, 1226], [580, 1246], [612, 1290]]]) s.part(root(p, 9, 1), C.tan, { w: 1.1 });
  const toe = s.part(root([[498, 1225], [498, 1296], [452, 1338], [386, 1374]], 34, 2), mix(C.tan, C.rust, .4)); s.hatch(toe.spine.slice(0, -30), 9, { w: .7, gap: 7 });
  const tap = s.part(root([[500, 1140], [498, 1200], [500, 1262], [540, 1320], [604, 1368]], 84, 2), mix(C.tan, C.rust, .15), { w: 1.7 });
  for (let i = 0; i < 9; i++) { const t = .13 + i * .07, m = along(tap.spine, t), w = 35 * (1 - t * 1.12) * s.rand(.55, .95), o = s.rand(-6, 6); s.line(spline([go(m.p, m.a + H, w + o), go(go(m.p, m.a, 6), m.a + H, o), go(m.p, m.a - H, w - o)], false, 2), { w: .9 }); }

  const stem = tube([[500, 1165], [470, 1000], [500, 830], [540, 660], [506, 490], [500, 330]], 32, 17);

  // ---- a leaf that is a hand. u runs from the wrist to the fingertips, v across
  const FING = [[.16, -.12, -.82, .33, .056], [.42, -.145, -.24, .37, .05], [.45, -.045, -.05, .45, .052], [.44, .055, .11, .4, .05], [.38, .145, .34, .3, .045]];
  const hand = (p, a, reach, L, flip, color, { curl = 0, berry = 1 } = {}) => {
    L *= 1.13; const w = go(p, a, reach), stalk = tube([p, go(go(p, a, reach * .5), a + H * flip, reach * .12), w], 9, 8), a2 = along(stalk.spine, .98).a;
    const m = ([u, v]) => go(go(w, a2, u * L), a2 + H, v * L * flip), o = [[-.02, -.055], [.06, -.075]], tips = [];
    FING.forEach(([u, v, d0, l0, h0], i) => {
      const d = d0 + s.rand(-.05, .05), l = l0 * s.rand(.94, 1.06), c = curl * (i ? 1 : -.4) + s.rand(-.06, .06), at = (t, k) => { const dd = d + c * t * t, q = [u + Math.cos(d + c * t * .5) * l * t, v + Math.sin(d + c * t * .5) * l * t]; return [q[0] - Math.sin(dd) * h0 * k, q[1] + Math.cos(dd) * h0 * k]; };
      o.push(at(.12, -.95), at(.5, -1.02), at(.82, -.72), at(1, 0), at(.84, .7), at(.5, 1), at(.14, .95)); tips.push([u, v, at]);
      if (i === 0) o.push([.33, -.19]);
    });
    o.push([.22, .165], [.07, .08], [-.02, .055]);
    s.part(stalk, STEM, { w: 1.4 });
    s.part({ outline: spline(o.map(m), true, 1.5), angle: a2 }, color, { w: 1.6, paint: { inset: 1 } });
    tips.forEach(([u, v, at], i) => { const st = i ? [.13, v * .25] : [.05, -.02]; s.line(spline([m(st), m([(st[0] + u) * .52, (st[1] + v) * .55]), m(at(.1, 0)), m(at(.5, 0)), m(at(.9, 0))], false, 2), { w: 1, noBreak: true });
      for (const t of [.25, .45, .65]) for (const sd of [-1, 1]) s.line([m(at(t, 0)), m(at(t + .13, sd * .66))], { w: .6, noBreak: true }); });
    // creases of the palm
    s.line(spline([[.36, -.17], [.31, -.05], [.33, .06], [.38, .13]].map(m), false, 2), { w: .8, noBreak: true }); s.line(spline([[.3, -.17], [.2, -.08], [.1, -.045]].map(m), false, 2), { w: .8, noBreak: true });
    if (berry) { const c = m([.24, .035]), r = L * .092; s.part(blob(c, r, r * .94, { seed: s.sd() }), GOLD, { w: 1.6 }); s.paint(blob(go(c, -2.3, r * .42), r * .3, r * .22, { rotA: -.7, seed: 2 }), '#f0d59a', { wander: .5 }); s.line(spline([go(c, .1, r * .72), go(c, .8, r * .76), go(c, 1.5, r * .72)], false, 1), { w: .8, noBreak: true }); for (let i = 0; i < 5; i++) s.line([go(c, i * 1.26, 1), go(c, i * 1.26, r * .26)], { w: 1.1, noBreak: true }); }
    // cuff
    const cf = []; for (let i = 0; i <= 8; i++) cf.push([.035 + (i % 2 ? .035 : 0), -.115 + i * .0288]); cf.push([-.045, .062], [-.06, 0], [-.045, -.062]);
    s.part(spline(cf.map(m), true, 1), ROSE, { w: 1.3, paint: { angle: a2, wander: 1 } }); for (let i = 1; i < 8; i++) s.line([m([-.035, -.05 + i * .0125]), m([.03, -.1 + i * .025])], { w: .7, noBreak: true });
  };

  // ---- a bud: a closed fist
  const fist = (p, a, reach, L, flip, color) => {
    const w = go(p, a, reach), st = tube([p, go(go(p, a, reach * .5), a - H * flip, reach * .14), w], 7, 6), a2 = along(st.spine, .97).a, m = ([u, v]) => go(go(w, a2, u * L), a2 + H, v * L * flip);
    s.part(st, STEM, { w: 1.3 });
    s.part(spline([[-.05, -.16], [.2, -.3], [.6, -.42], [.9, -.36], [.95, .1], [.8, .4], [.4, .38], [.1, .22], [-.05, .16]].map(m), true, 1.5), color, { w: 1.5, paint: { angle: a2 } });
    for (let i = 0; i < 4; i++) { const v = -.4 + i * .2, e = [.06, 0, .02, .1][i]; s.part(spline([[.48 + e, v + .01], [.62, v - .02], [.96 - e, v + .02], [1.04 - e, v + .11], [.95 - e, v + .2], [.6, v + .21], [.48 + e, v + .18], [.44 + e, v + .1]].map(m), true, 1.5), i % 2 ? color : shade(color, .1), { w: 1.3, paint: { angle: a2 } }); s.line([m([.78, v + .03]), m([.8, v + .16])], { w: .7, noBreak: true }); }
    s.part(spline([[.12, -.26], [.3, -.36], [.46, -.2], [.56, .02], [.5, .12], [.4, .1], [.3, -.06], [.18, -.1]].map(m), true, 1.5), shade(color, .16), { w: 1.4, paint: { angle: a2 } });
    s.part(spline([[.1, -.25], [.03, -.13], [.11, -.06], [.04, .02], [.11, .1], [.03, .16], [.09, .25], [-.12, .14], [-.12, -.14]].map(m), true, 1), ROSE, { w: 1.2 }); for (const v of [-.12, -.03, .06, .14]) s.line([m([-.09, v * .7]), m([.04, v])], { w: .7, noBreak: true });
  };

  const J = (t) => along(stem.spine, t).p;
  s.reseed(2);
  hand(J(.09), Math.PI - .02, 96, 285, 1, COOL, { curl: -.25 });
  hand(J(.17), -.02, 100, 300, -1, GREEN, { curl: .1 });
  hand(J(.33), Math.PI + .3, 92, 278, 1, GREEN, { curl: .15 });
  hand(J(.44), -.34, 84, 275, -1, PALE, { curl: -.1 });
  hand(J(.6), Math.PI + .42, 84, 240, 1, PALE, { curl: .2 });
  hand(J(.7), -.5, 74, 205, -1, COOL, { curl: .15 });
  fist(J(.81), Math.PI + .5, 78, 74, 1, GREEN); fist(J(.87), -.42, 82, 64, -1, PALE);

  s.part(stem, STEM); for (const o of [-6, 5]) s.line(stem.spine.filter((_, i) => i % 9 === 0).map(q => [q[0] + o, q[1]]), { w: .7 });
  [.09, .17, .33, .44, .6, .7, .81, .87].forEach((t, i) => { const c = J(t), k = 21 - t * 8, b = blob(c, k, k * .62, { seed: 20 + i }); s.part(b, mix(STEM, C.ochre, .25), { w: 1.5 }); s.line(spline([[c[0] - k * .6, c[1]], [c[0], c[1] + k * .24], [c[0] + k * .6, c[1] - 1]], false, 2), { w: .8, noBreak: true }); });
  // collar over the join of stem and root
  for (const [x, a, l] of [[472, UP - .42, 58], [528, UP + .45, 54], [500, UP + .03, 70]]) { const b = [x, 1172], w = 20; s.part(spline([go(b, Math.PI, w), go(go(b, a, l * .5), a - H, w), go(b, a, l), go(go(b, a, l * .5), a + H, w), go(b, 0, w), [x, 1184]], true, 1.5), x === 500 ? GREEN : COOL, { w: 1.4, paint: { angle: a } }); for (const o of [-8, 0, 8]) s.line([[x + o, 1170], go([x + o * .5, 1172], a, l * .72)], { w: .6, noBreak: true }); }

  // ---- the flower
  s.reseed(4);
  const X = 502;
  s.part(spline([[X - 12, 372], [X - 34, 346], [X - 78, 318], [X - 104, 280], [X, 268], [X + 106, 280], [X + 80, 318], [X + 36, 346], [X + 12, 372]], true, 2), GREEN); for (let i = -3; i <= 3; i++) s.line(spline([[X + i * 3, 366], [X + i * 12, 338], [X + i * 27, 306]], false, 2), { w: .8, noBreak: true });
  const ruff = (y, rx, ry, col, edge, n, tilt) => {
    const at = (th, k, dy = 0) => { const x = Math.cos(th) * rx * k, yy = Math.sin(th) * ry * k; return [X + x, y + yy + x * tilt + dy]; }, o = [];
    for (let i = 0; i < n * 2; i++) { const th = i / (n * 2) * Math.PI * 2, front = Math.sin(th) > 0 ? 8 : 0; o.push(at(th + s.rand(-.015, .015), i % 2 ? .93 : 1.03, i % 2 ? -3 : front * .6)); }
    s.part(spline(o, true, 1.5), col, { w: 1.7, paint: { angle: H, wet: .35 } });
    for (let i = 0; i < n * 2; i++) { const th = i / (n * 2) * Math.PI * 2; if (i % 2 === 0) { const q = spline([at(th - .075, .97), at(th, 1.0), at(th + .075, .97), at(th + .05, .82), at(th, .77), at(th - .05, .82)], true, 1); s.paint(q, edge, { wander: .7, inset: .8 }); } s.line(spline([at(th + .03, .38), at(th + .015, .66), at(th, i % 2 ? .92 : .8)], false, 2), { w: i % 2 ? 1.1 : .7, noBreak: true }); }
  };
  ruff(262, 212, 58, ROSE, CREAM, 19, .03); ruff(212, 158, 45, CREAM, ROSE, 16, -.035); ruff(168, 108, 32, BLUE, CREAM, 13, .04);
  s.part(spline([[X - 52, 164], [X - 50, 128], [X - 28, 96], [X + 2, 84], [X + 32, 97], [X + 51, 130], [X + 52, 164], [X + 26, 178], [X - 26, 177]], true, 2), GOLD, { w: 1.7 });
  for (let r = 0; r < 5; r++) { const y = 104 + r * 16, w = [16, 32, 41, 45, 44][r]; for (let i = 0; i < 3 + r; i++) { const u = (i / (2 + r)) * 2 - 1, c = [X + u * w, y + (1 - u * u) * 7]; s.outline(blob(c, 4.6, 4, { seed: s.sd() }), { w: .8 }); s.dots([c], { r: 1.6, color: '#5c2c22', op: 1 }); } }
  return s;
};
