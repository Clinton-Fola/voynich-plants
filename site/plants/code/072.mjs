// Hemwort (made up). A plant that seems to have been sewn.
//   root       a wooden thread spool wound with red; the loose ends run off as roots
//   stem       one stout green stem with a stitched seam up its front, two side stems
//   leaves     alternate, large, broad; each pieced from four to six patches, dotted, striped or checked, joined with red stitches
//   flowers    pincushions: a quilted blue dome in a zigzag collar, stuck with long pins with bead heads
//   buds       thimbles, dimpled, on hooked stalks
//   strange    the lowest leaf isn't finished: a patch hangs by its thread, with the needle still in it
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';

const THREAD = '#b0322a', G = mix(C.sap, C.olive, .2), T = mix(C.sapDeep, C.teal, .45), O = mix(C.ochre, C.tan, .25), B = mix(C.indigo, C.ultra, .35), R = mix(C.rust, C.red, .3), WOOD = mix(C.tan, C.ochre, .2);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, Q = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 72, title: 'Hemwort' });

  // stitches across a path: slanting bars, or crosses
  const sew = (path, { gap = 13, len = 11, cross = false, w = 2.1 } = {}) => {
    let L = 0; for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    const n = Math.max(2, Math.round(L / gap));
    for (let i = 0; i < n; i++) { const at = along(path, (i + .5) / n), a = at.a + Q + s.rand(-.1, .1), h = len / 2 * s.rand(.85, 1.15);
      for (const k of cross ? [-.6, .6] : [.35]) s.line([go(at.p, a + k, h), go(at.p, a + k, -h)], { w, noBreak: true, color: THREAD, wob: .2 }); }
  };

  // a leaf with its own coordinates: t runs base to tip, u runs across from -1 to 1
  const pieced = (base, tip, H, cols, { bend = .1, cuts = [.42, .5, .74, .7], pats = '', missing = -1 } = {}) => {
    const L = Math.hypot(tip[0] - base[0], tip[1] - base[1]), a0 = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
    const mid = spline([base, go(go(base, a0, L * .33), a0 + Q, bend * L), go(go(base, a0, L * .7), a0 + Q, bend * L * .8), tip], false, 2), ph = s.rand(0, 6);
    const W = (t, side) => { const x = Math.max(0, (t - .13) / .87); return 5 + H * Math.pow(Math.sin(Math.PI * Math.pow(x, .72)), .8) * (1 + .055 * Math.sin(t * 17 + ph + side * 1.3)) * (side > 0 ? 1.06 : .94) * (t > .99 ? 0 : 1); };
    const at = (t, u) => { const m = along(mid, Math.min(.999, t)); return go(m.p, m.a + Q, u * W(t, Math.sign(u) || 1)); };
    const run = (f, n = 16) => { const o = []; for (let i = 0; i <= n; i++) o.push(f(i / n)); return o; };
    const [c1, c2, c3, c4] = cuts, cells = [[-1, 0, c1], [1, 0, c2], [-1, c1, c3], [1, c2, c4], [-1, c3, 1], [1, c4, 1]];
    cells.forEach(([side, t0, t1], i) => {
      if (i === missing) return;
      const poly = [...run((k) => at(lerp(t0, t1, k), 0)), ...run((k) => at(t1, side * k), 6), ...run((k) => at(lerp(t1, t0, k), side), 16), ...run((k) => at(t0, side * (1 - k)), 6)].filter((p, j, A) => !j || Math.hypot(p[0] - A[j - 1][0], p[1] - A[j - 1][1]) > 1.2);
      s.part({ outline: poly, mid, angle: a0 }, cols[i], { w: 1.7, rib: false, paint: { wander: 1.8, wet: .4 } });
      const lo = Math.max(t0, .2) + .03, hi = Math.min(t1, .93) - .03, dark = shade(cols[i], -.5), pale = shade(cols[i], .65);
      s.at(s.z + 1);
      const p = pats[i];
      if (p === 'd') for (let t = lo; t <= hi; t += 15 / L) for (let u = .2 + (Math.round((t - lo) * L / 15) % 2) * .13; u < .9; u += 15 / Math.max(20, W(t, side))) s.dots([at(t, side * u)], { r: 2.1, color: pale, op: .95 });
      if (p === 's') for (let u = .14; u < .92; u += .13) s.line(spline(run((k) => at(lerp(lo, hi, k), side * u), 5), false, 3), { w: 1, noBreak: true, color: dark });
      if (p === 'v') for (let t = lo; t <= hi - .02; t += .055) s.line(spline([at(t, 0), at(t + .035, side * .5), at(t + .05, side * .86)], false, 2), { w: .8, noBreak: true });
      if (p === 'c') { for (let t = lo; t <= hi; t += 17 / L) s.line(spline([at(t, side * .06), at(t, side * .5), at(t, side * .92)], false, 3), { w: .8, noBreak: true, color: dark }); for (let u = .2; u < .95; u += .2) s.line(spline(run((k) => at(lerp(lo, hi, k), side * u), 5), false, 3), { w: .8, noBreak: true, color: dark }); }
      if (p === 'z') for (let t = lo; t <= hi - .01; t += 20 / L) s.line(run((k) => at(t + (Math.round(k * 6) % 2) * 9 / L, side * (.1 + k * .8)), 6), { w: 1, noBreak: true, color: dark });
    });
    s.at(s.z + 1);
    sew(run((k) => at(.17 + k * .76, 0), 24), { cross: true });
    for (const [side, t, i] of [[-1, c1, 0], [1, c2, 1], [-1, c3, 2], [1, c4, 3]]) if (missing !== i && missing !== i + 2) sew(run((k) => at(t, side * (.1 + .82 * k)), 6), { gap: 12, len: 13 });
    return at;
  };

  const needle = (p, a, l) => { const e = go(p, a, l), o = (d, h) => go(go(p, a, l * d), a + Q, h); s.part([p, o(.05, 3.6), o(.2, 4), o(.6, 2.6), e, o(.6, -2.6), o(.2, -4), o(.05, -3.6)], '#8d8f8a', { w: 1.3, rib: false }); s.line([o(.05, 0), o(.15, 0)], { w: 2, noBreak: true }); };

  const cushion = (c, a, R) => { // seen from the side, dome along a
    const q = (x, y) => go(go(c, a, y * R), a + Q, x * R);
    const pins = []; for (let i = 0; i < 13; i++) { const k = (i + .5) / 13 * 2 - 1; pins.push([k * 1.18 + s.rand(-.06, .06), 1 - i % 3 * .16]); }
    pins.forEach(([k, d], i) => { const b = q(Math.sin(k) * .8, .15 + Math.cos(k) * .7), e = go(b, a + k, R * (.62 + d * .42)); s.line([b, e], { w: 1.8, noBreak: true, wob: .3 }); s.part(blob(e, R * .085, R * .085, { seed: s.sd() }), [THREAD, C.ochre, '#e8e0cb'][i % 3], { w: 1.2 }); });
    s.part(spline([q(-.86, .1), q(-1, .32), q(-.82, .74), q(-.42, 1), q(.05, 1.06), q(.5, .97), q(.86, .7), q(1, .3), q(.85, .1), q(0, .04)], true, 2), B, { w: 2, paint: { angle: a, wet: .6 } });
    for (const x of [-.72, -.36, 0, .36, .72]) s.line(spline([q(x * .8, 0), q(x * 1.2, .4), q(x * .85, .8), q(x * .12, 1.04)], false, 2), { w: 1.1, noBreak: true });
    for (const y of [.35, .68]) s.line(spline([q(-.95 + y * .12, y), q(-.4, y - .13), q(.4, y - .13), q(.95 - y * .12, y)], false, 2), { w: .8, noBreak: true });
    s.at(s.z + 1); for (const y of [.2, .5, .84]) for (let i = 0; i < 14; i++) { const x = (-.86 + i * .132) * Math.sqrt(1 - y * y * .75), p = q(x, y - .1 * (1 - x * x) + s.rand(-.03, .03)); s.line([go(p, a + .5, R * .035), go(p, a + .5, -R * .035)], { w: 1.4, noBreak: true, color: shade(B, .62) }); }
    s.at(s.z + 1);
    for (const [x, y] of [[-.54, .3], [-.17, .25], [.2, .26], [.56, .32], [-.4, .62], [0, .58], [.4, .63]]) { const p = q(x, y); s.dots([p], { r: R * .04, color: C.ochre, op: 1 }); }
    const z = [q(-.95, .14)]; for (let i = 0; i < 7; i++) { const x = -.82 + i * .273; z.push(q(x, -.42 + .1 * Math.abs(i - 3) * .7), q(Math.min(.95, x + .137), .12 - .1 * (1 - Math.abs(x)))); } z.push(q(.5, .2), q(0, .14), q(-.5, .2));
    s.part(z, G, { w: 1.7, paint: { angle: a } }); s.at(s.z + 1); sew(spline([q(-.86, .12), q(-.4, .04), q(.4, .04), q(.86, .12)], false, 2), { gap: 12, len: 9 });
    s.part(blob(q(0, -.26), R * .2, R * .15, { rotA: a, seed: s.sd() }), G, { w: 1.5 });
  };

  const thimble = (p, a, k) => {
    const q = (x, y) => go(go(p, a, y * k), a + Q, x * k);
    s.part(spline([q(-.62, .1), q(-.5, .8), q(-.36, 1.25), q(0, 1.42), q(.36, 1.25), q(.5, .8), q(.62, .1), q(0, .02)], true, 2), O, { w: 1.7, paint: { angle: a, wet: .6 } });
    s.at(s.z + 1);
    for (let y = .42; y < 1.3; y += .17) for (let x = -.42; x < .45; x += .17) if (Math.abs(x) < .5 - Math.max(0, y - .8) * .5) s.dots([q(x + (Math.round(y / .17) % 2) * .07, y)], { r: 1.7, op: .9 });
    s.part(spline([q(-.7, .14), q(-.3, .2), q(.3, .2), q(.7, .14), q(.66, -.06), q(0, -.02), q(-.66, -.06)], true, 1.5), shade(O, -.15), { w: 1.5, paint: { angle: a + Q } });
    s.part(form([[0, .1], [.4, .3], [1, .34], [.8, .1], [1.05, 0], [.8, -.1], [1, -.34], [.4, -.3], [0, -.1]], go(p, a, -k * .22), go(p, a, k * .34), { seed: s.sd() }), G, { w: 1.3, rib: false });
  };

  // ---- roots: thread ends that turn woody, then the spool
  s.reseed(1);
  for (const pts of [[[470, 1290], [400, 1280], [330, 1318], [250, 1300], [190, 1330]], [[600, 1290], [680, 1300], [740, 1268], [820, 1300], [900, 1284]], [[480, 1310], [430, 1340], [380, 1350], [330, 1376]], [[590, 1310], [640, 1346], [700, 1344], [760, 1374]], [[520, 1320], [508, 1350], [480, 1384]], [[555, 1320], [566, 1356], [600, 1386]]]) { const r = s.part(root(pts, 11, 2), mix(C.tan, THREAD, .3), { w: 1.2 }); for (let t = .06; t < .8; t += .05) { const m = along(r.spine, t); s.line([go(m.p, m.a + .9, 5 * (1 - t)), go(m.p, m.a + .9, -5 * (1 - t))], { w: .8, noBreak: true }); } }
  const lower = spline([[428, 1292], [436, 1316], [535, 1332], [634, 1316], [642, 1290], [535, 1300]], true, 2); s.part(lower, WOOD, { w: 1.9 });
  const body = spline([[462, 1130], [450, 1180], [444, 1235], [456, 1300], [535, 1312], [612, 1300], [626, 1235], [620, 1180], [606, 1130], [535, 1142]], true, 2); s.part(body, THREAD, { w: 1.9, paint: { angle: 0, streak: 1.6 } });
  for (let y = 1143; y < 1302; y += 9) { const w = 78 + 13 * Math.sin((y - 1130) / 170 * Math.PI) - (y > 1290 ? 6 : 0); s.line(spline([[535 - w, y + s.rand(-2, 2)], [500, y + 12], [570, y + 11 + s.rand(-3, 3)], [535 + w, y - 3 + s.rand(-2, 2)]], false, 3), { w: .9, noBreak: true, color: shade(THREAD, -.55) }); }

  // ---- stems
  const stem = tube([[535, 1140], [548, 1000], [520, 830], [540, 640], [528, 470], [546, 330]], 32, 17);
  const L1 = tube([along(stem.spine, .52).p, [440, 640], [350, 560], [300, 430], [292, 372]], 17, 10), R1 = tube([along(stem.spine, .6).p, [630, 600], [740, 540], [800, 440], [806, 400]], 17, 10);
  const b1 = tube([along(L1.spine, .55).p, [300, 590], [214, 560], [176, 598], [172, 640]], 8, 5), b2 = tube([along(R1.spine, .52).p, [800, 590], [890, 556], [932, 590], [938, 636]], 8, 5), b3 = tube([along(stem.spine, .84).p, [600, 420], [650, 330], [690, 330], [706, 362]], 8, 5);
  // ---- leaves
  s.reseed(2);
  const P = (t) => along(stem.spine, t).p;
  pieced(P(.36), [200, 742], 96, [G, T, O, G, T, B], { bend: -.08, pats: 'vdsvvc', cuts: [.44, .5, .76, .7] });
  pieced(P(.44), [905, 738], 98, [T, G, G, R, O, G], { bend: .1, pats: 'vcvsdv', cuts: [.5, .42, .7, .78] });
  const hang = pieced(P(.1), [120, 1010], 112, [T, G, B, G, G, O], { bend: -.1, pats: 'vvdzvs', cuts: [.4, .46, .72, .76] });
  const open = pieced(P(.16), [990, 985], 116, [G, B, O, T, T, G], { bend: .1, pats: 'vdcvvv', cuts: [.45, .4, .73, .68], missing: 5 });
  // the piece still to be sewn on, hanging from its thread
  s.at(s.z + 1);
  { const o = (x, y) => [900 + x, 1140 + y], patch = spline([o(-52, 2), o(0, 12), o(58, -4), o(52, 50), o(30, 98), o(-6, 134), o(-34, 90), o(-56, 46)], true, 2);
    s.part(patch, R, { w: 1.7, paint: { angle: 1.4 } }); for (let i = 0; i < 6; i++) s.line(spline([o(-38 + i * 15, 20), o(-34 + i * 13, 50), o(-20 + i * 6, 96 - Math.abs(i - 2) * 6)], false, 2), { w: .9, noBreak: true });
    s.at(s.z + 1); // in and out of the cut edge of the leaf, down to the patch, through it, and on to the needle
    const A = open(.655, .3), D = open(.655, .62), E = open(.72, .06);
    s.line(spline([A, E, [A[0] + 34, A[1] + 14], D, [D[0] + 30, D[1] + 8], o(-16, -14), o(-30, 14), o(-6, 26), o(20, 2), o(36, 22), o(74, 6), o(104, 34), o(96, 82)], false, 2), { w: 2, noBreak: true, color: THREAD });
    needle(o(96, 78), 1.75, 96); }

  // ---- buds and flowers, then the stems over their ends
  s.reseed(3);
  for (const b of [b1, b2, b3]) { s.part(b, G, { w: 1.5 }); const e = along(b.spine, .99); thimble(go(e.p, e.a, 8), e.a, b === b3 ? 42 : 50); }
  for (const t of [L1, R1]) { s.part(t, G, { w: 1.8 }); s.at(s.z + 1); sew(t.spine.slice(12), { gap: 17, len: 8 }); }
  s.part(stem, G, { w: 2.1 }); s.at(s.z + 1); sew(stem.spine.slice(6), { gap: 17, len: 14, cross: true });
  const e1 = L1.spine.at(-1), e2 = R1.spine.at(-1), e0 = stem.spine.at(-1);
  cushion(go(e1, UP - .12, 28), UP - .12, 78); cushion(go(e2, UP + .16, 28), UP + .16, 72); cushion(go(e0, UP + .03, 40), UP + .03, 118);

  // ---- the spool's upper rim, over the foot of the stem, with a leafy collar
  s.reseed(4);
  s.part(spline([[430, 1118], [440, 1144], [535, 1158], [630, 1142], [640, 1114], [535, 1100]], true, 2), WOOD, { w: 1.9, paint: { angle: 0 } });
  s.line(spline([[436, 1126], [535, 1143], [634, 1123]], false, 2), { w: 1 }); s.hatch(spline([[450, 1138], [535, 1150], [620, 1137]], false, 2), 4, { w: .7, gap: 9 });
  for (const [x, a, l] of [[522, UP - .9, 62], [552, UP + .85, 58], [536, UP - .25, 54], [540, UP + .35, 50]]) s.part(form([[0, .14], [.35, .25], [.75, .13], [1, 0], [.75, -.13], [.35, -.25], [0, -.14]], [x, 1126], go([x, 1126], a, l), { seed: s.sd() }), T, { w: 1.5 });
  s.part(blob([537, 1124], 27, 9, { seed: 3 }), T, { w: 1.5 });
  return s;
};
