// Cassava (Manihot esculenta)
//   roots      a cluster of long, tapering, swollen roots fanning from the foot of the stem; rough brown bark, white flesh
//   stem       woody, grey-brown, knobbly with raised leaf scars, bare low down, forking near the top
//   leaves     alternate, on long stalks (red in many kinds), cut like a hand into 5 to 7 long lobes, widest past the middle, pointed
//   flower     loose bunches at the fork: small nodding bells, no petals, five pale yellow sepals streaked red
//   fruit      a round capsule with six wavy wings
//   tell-tales the fan of tubers, one cut to show the white; the hand-shaped leaves on red stalks; the scarred stem
import { Sheet, C, tube, root, blob, spline, along, offset, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .1), DEEP = mix(C.sapDeep, C.tealDeep, .3), PALE = mix(C.sap, '#cfd0a0', .4), STALK = '#ad4a38', WOOD = '#a08a68', YOUNG = mix(C.sap, C.ochre, .35), BARK = '#8a5a38', FLESH = '#f0e6cd', BELL = '#e0c878', STREAK = '#a3402f';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, Q = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 65, title: 'Cassava' });

  // ---- thin feeding roots, then the tubers from back to front
  s.reseed(2);
  for (const pts of [[[470, 1070], [380, 1078], [300, 1066], [226, 1084]], [[530, 1070], [610, 1080], [700, 1064], [776, 1082]], [[480, 1080], [470, 1180], [450, 1280], [456, 1372]]]) s.part(root(pts, 9, 1.2), BARK, { w: 1.1 });
  const tuber = (pts, w, cut) => {
    const mid = spline(pts, false, 2), W = (t) => w * (.3 + .7 * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + t * .62) * .8), 1.1)) * (cut ? 1 : Math.pow(Math.max(0, 1 - Math.pow(t, 3.2)), .8)) * (1 + .05 * Math.sin(t * 21 + w)) + (cut ? 0 : 1.2);
    s.part({ outline: [...offset(mid, W), ...offset(mid, (t) => -W(t)).reverse()], mid, angle: along(mid, .5).a }, mix(BARK, C.tan, s.rand(.05, .3)), { w: 1.9, rib: false, paint: { wet: .6, streak: 1.4 } });
    for (let i = 0; i < 13; i++) { const t = .1 + i * .064, at = along(mid, t), h = W(t), y0 = s.rand(-.85, .1), y1 = y0 + s.rand(.45, .85), f = (x, y) => go(go(at.p, at.a, x), at.a + Q, y * h); s.line(spline([f(0, y0), f(5, (y0 + y1) / 2), f(0, Math.min(.93, y1))], false, 2), { w: i % 3 ? .6 : 1.1, noBreak: true }); }
    for (let i = 0; i < 12; i++) { const at = along(mid, s.rand(.12, .8)), p = go(at.p, at.a + Q, s.rand(-.7, .7) * w * .8); s.line([p, go(p, at.a + s.rand(-.15, .15), s.rand(10, 24))], { w: .6, noBreak: true }); }
    if (cut) { const e = mid.at(-1), a = along(mid, .97).a, ww = W(1); s.part(blob(e, ww * .45, ww, { rotA: a, seed: 6 }), '#c98f78', { w: 1.8 }); s.part(blob(e, ww * .35, ww * .84, { rotA: a, seed: 6 }), FLESH, { w: 1.1, paper: '#fffaf0', paint: { wet: .1, streak: .2 } }); s.at(s.z + 1); for (let i = 0; i < 12; i++) { const u = i / 12 * Math.PI * 2, f = (k) => go(go(e, a, Math.cos(u) * ww * .35 * k), a + Q, Math.sin(u) * ww * .84 * k); s.line([f(.3), f(.8)], { w: .55, noBreak: true }); } s.dots([e], { r: 3.4, op: 1 }); }
  };
  s.reseed(7);
  tuber([[484, 1068], [400, 1106], [300, 1140], [170, 1160], [66, 1212]], 44); tuber([[516, 1068], [600, 1102], [700, 1136], [830, 1150], [936, 1206]], 42);
  tuber([[490, 1072], [420, 1150], [342, 1224], [250, 1304]], 46, true); tuber([[512, 1072], [590, 1160], [668, 1240], [770, 1330], [800, 1366]], 50);
  tuber([[500, 1072], [512, 1160], [502, 1260], [528, 1376]], 48);

  // ---- the wood: a trunk that forks into three
  const trunk = tube([[500, 1086], [486, 960], [508, 820], [496, 690]], 50, 36), L = tube([[492, 712], [440, 610], [372, 520], [340, 404]], 30, 15), R = tube([[500, 712], [566, 604], [610, 480], [656, 350]], 31, 15), Mi = tube([[497, 710], [502, 600], [486, 500], [498, 392]], 26, 13);

  // ---- leaves
  const hand = (c, a, R0, lobes, color, sag = .1) => { // c: where the stalk meets the blade; a: the way the middle lobe points
    const span = lobes === 7 ? 4.35 : lobes === 5 ? 3.3 : 2, g = span / (lobes - 1), ribs = [], pts = [];
    for (let i = 0; i < lobes; i++) {
      const u = i - (lobes - 1) / 2, th = a + u * g + s.rand(-.05, .05), len = R0 * (1 - .1 * Math.pow(Math.abs(u), 1.35)) * s.rand(.94, 1.06), down = (Math.cos(th) > 0 ? 1 : -1) * sag * Math.abs(Math.cos(th));
      const mid = spline([c, go(c, th, len * .5), go(go(c, th + down * .35, len * .8), 0, 0), go(c, th + down, len)], false, 2), wd = R0 * .118 * s.rand(.9, 1.1), P = (t, y) => { const at = along(mid, t); return go(at.p, at.a + Q, y * wd); };
      pts.push(...(i ? [] : [P(.2, -.5)]), P(.36, -.62), P(.52, -.92), P(.66, -1), P(.8, -.68), P(.92, -.2), mid.at(-1), P(.92, .2), P(.8, .7), P(.66, 1), P(.52, .9), P(.36, .6), i < lobes - 1 ? go(c, th + g / 2, R0 * s.rand(.14, .17)) : P(.2, .5));
      ribs.push({ mid, P });
    }
    const outline = spline([go(c, a + Math.PI, R0 * .035), ...pts], true, 1.5);
    s.part({ outline, mid: ribs[(lobes - 1) / 2].mid, angle: a }, color, { w: 1.6, rib: false, paint: { wander: 1.6, wet: .5 } });
    ribs.forEach(({ mid, P }, i) => {
      if (i % 2) s.paint(spline([P(.24, 0), P(.45, .5), P(.66, .85), P(.86, .35), mid.at(-6), P(.6, 0)], true, 2), shade(color, -.16), { angle: a, wet: .2, wander: 1 });
    });
    s.at(s.z + 1);
    ribs.forEach(({ mid, P }) => { s.line(mid.slice(0, -3), { w: 1.3, noBreak: true, color: '#7d3526' }); for (const d of [-1, 1]) for (let k = 0; k < 7; k++) { const t = .3 + k * .085, r = [.4, .55, .68, .78, .74, .58, .36][k]; s.line(spline([P(t, 0), P(t + .035, d * r * .55), P(t + .06, d * r)], false, 1.5), { w: .6, noBreak: true }); } });
    s.part(blob(c, R0 * .04 + 1.5, R0 * .036 + 1.5, { seed: 5 }), STALK, { w: 1.1 });
  };
  const leafOn = (stem, t, c, a, R0, lobes, color, bow = -20) => {
    const p = along(stem.spine, t).p, dx = c[0] - p[0], dy = c[1] - p[1], l = Math.hypot(dx, dy), n = dx > 0 ? 1 : -1, m = [p[0] + dx * .5 + (dy / l) * bow * n * -1, p[1] + dy * .5 + (dx / l) * bow * n];
    s.part(tube([p, m, c], 10, 5.5), STALK, { w: 1.4 }); hand(c, a, R0, lobes, color);
  };
  s.reseed(19);
  leafOn(R, .5, [722, 622], .7, 170, 5, PALE, 16);
  leafOn(L, .45, [282, 640], 2.55, 172, 7, GREEN, 16);
  leafOn(R, .8, [802, 404], .12, 172, 7, GREEN, 18);
  leafOn(L, .8, [190, 432], 3.05, 172, 5, DEEP, 18);
  leafOn(R, .97, [762, 214], -.72, 182, 7, DEEP, 16);
  leafOn(L, .97, [238, 220], -2.42, 184, 7, PALE, 16);
  leafOn(trunk, .62, [668, 846], .5, 166, 7, DEEP, 18);
  leafOn(trunk, .72, [332, 872], 2.72, 162, 5, YOUNG, 18);

  // ---- the flowers: a loose bunch, drawn larger than life
  s.reseed(27);
  const top = Mi.spine.at(-1), axis = tube([top, [506, 300], [494, 210], [508, 136]], 13, 6), bits = [];
  const bell = (p, a, k, open) => { // five sepals joined halfway, flaring at the lip
    const f = (x, y) => go(go(p, a, x * k), a + Q, y * k);
    if (open) { s.part(blob(f(35, 0), 6 * k, 19 * k, { rotA: a, seed: s.sd() }), shade(STREAK, .25), { w: 1.1 }); s.at(s.z + 1); for (const y of [-9, -3, 4, 10]) { s.line([f(26, y * .5), f(45, y)], { w: 1, noBreak: true }); s.dots([f(46, y)], { r: 2.8 * k, color: '#d99a2b', op: 1 }); } }
    s.part(spline([f(-1, -4), f(8, -15), f(24, -18), f(43, -27), f(36, -12), f(48, -7), f(37, 2), f(48, 10), f(36, 14), f(42, 27), f(23, 18), f(8, 15), f(-1, 4)], true, 1.2), BELL, { w: 1.5, rib: false, paint: { angle: a } });
    for (const [y0, y1, x1] of [[-6, -20, 36], [-2, -6, 42], [2, 8, 42], [6, 20, 35]]) s.line(spline([f(5, y0), f(20, y1 * .75), f(x1, y1)], false, 2), { w: 1.7, noBreak: true, color: STREAK });
  };
  const bud = (p, a, k) => { const f = (x, y) => go(go(p, a, x * k), a + Q, y * k); s.part(spline([f(-1, -4), f(10, -12), f(24, -9), f(34, 0), f(24, 9), f(10, 12), f(-1, 4)], true, 1.2), mix(BELL, GREEN, .3), { w: 1.3 }); for (const y of [-3, 3]) s.line([f(4, y), f(26, y * 1.2)], { w: .7, noBreak: true }); };
  const capsule = (p, a, k) => { // a round fruit with wavy wings; three of the six show
    const f = (x, y) => go(go(p, a, x * k), a + Q, y * k);
    s.part(spline([f(0, -5), f(4, -22), f(14, -25), f(24, -31), f(36, -25), f(46, -20), f(56, -6), f(58, 5), f(47, 19), f(36, 26), f(25, 30), f(14, 25), f(4, 21), f(0, 5)], true, 1.5), GREEN, { w: 1.6, paint: { angle: a } });
    for (const y of [-17, 0, 17]) { const w = [0, 1, 2, 3, 4, 5, 6].map((i) => f(5 + i * 8, y * Math.sin(Math.PI * (.2 + i * .1)) + (i % 2 ? 2.4 : -2.4))); s.line(spline(w, false, 1), { w: 1.4, noBreak: true }); s.line(spline(w.map(([x, z]) => [x + 3, z + 1]), false, 1), { w: .6, noBreak: true }); }
  };
  const twig = (t, e, hang, kind, k) => { const p = along(axis.spine, t).p, m = [lerp(p[0], e[0], .6), Math.min(p[1], e[1]) - 8]; s.part(tube([p, m, e], 6, 3.5), STALK, { w: 1.2 }); kind(e, Q + hang, k, k > 1); };
  twig(.12, [432, 330], .15, capsule, .95); twig(.18, [570, 312], -.12, capsule, .85);
  twig(.4, [424, 238], .3, bell, 1.08); twig(.48, [580, 222], -.28, bell, 1.12); twig(.68, [446, 160], .3, bell, .95); twig(.76, [560, 146], -.35, bell, 1.02); twig(.9, [474, 112], .2, bud, .9); twig(.95, [540, 104], -.5, bud, .85);
  s.part({ outline: axis.poly, mid: axis.spine, angle: UP }, STALK, { w: 1.4, rib: false });
  bud(axis.spine.at(-1), UP + .1, 1);

  // ---- the wood goes on last, over the ends of the stalks
  s.reseed(33);
  // trunk and branches share one outline, so the fork grows out of the trunk instead of sitting on it
  const sides = (st) => st.left[20][0] < st.right[20][0] ? [st.left, st.right] : [st.right, st.left];
  const [tl, tr] = sides(trunk), [ll, lr] = sides(L), [ml, mr] = sides(Mi), [rl, rr] = sides(R), xAt = (e, y) => e.reduce((b, q) => (Math.abs(q[1] - y) < Math.abs(b[1] - y) ? q : b))[0];
  const inL = lr.filter((q) => q[1] < 700 && xAt(ml, q[1]) - q[0] > 3), midL = ml.filter((q) => q[1] < inL[0][1]), inR = rl.filter((q) => q[1] < 700 && q[0] - xAt(mr, q[1]) > 3), midR = mr.filter((q) => q[1] < inR[0][1]);
  const body = [...tl.filter((q) => q[1] < 1030 && q[1] > 716), ...ll.filter((q) => q[1] < 684), ...inL.slice().reverse(), ...midL, ...midR.slice().reverse(), ...inR, ...rr.filter((q) => q[1] < 684).reverse(), ...tr.filter((q) => q[1] < 1030 && q[1] > 716).reverse(),
    ...spline([[520, 1040], [532, 1064], [552, 1090], [530, 1086], [514, 1104], [500, 1090], [484, 1106], [472, 1086], [446, 1092], [464, 1064], [471, 1040]], false, 2)];
  s.part({ outline: body, mid: trunk.spine, angle: UP }, WOOD, { w: 2, rib: false, paint: { angle: UP, wet: .5, streak: 1.5 } });
  s.paint([...ll.filter((q) => q[1] < 560), ...lr.filter((q) => q[1] < 560).reverse()], mix(WOOD, GREEN, .5), { angle: UP + .4 }); s.paint([...rl.filter((q) => q[1] < 540), ...rr.filter((q) => q[1] < 540).reverse()], mix(WOOD, GREEN, .5), { angle: UP - .4 }); s.paint([...ml.filter((q) => q[1] < 520), ...mr.filter((q) => q[1] < 520).reverse()], mix(WOOD, GREEN, .5), { angle: UP });
  for (const l of [[[478, 1020], [474, 1050], [458, 1084]], [[492, 1010], [490, 1050], [485, 1094]], [[506, 1016], [510, 1054], [516, 1092]], [[517, 1030], [524, 1060], [540, 1084]], [[482, 730], [474, 690], [456, 650]], [[496, 740], [499, 700], [498, 672]], [[512, 730], [524, 690], [546, 652]]]) s.line(spline(l, false, 2), { w: .9 });
  const scars = (st, w0, w1, n, from) => { for (let i = 0; i < n; i++) { // shield-shaped scars, turning round the stem, with a ridge under each
    const t = from + (i + s.rand(-.15, .15)) * ((.95 - from) / n), at = along(st.spine, t), h = lerp(w0, w1, t) / 2, side = [-.62, .3, .68, -.2][i % 4], k = h / 27 + .22, f = (x, y) => go(go(at.p, at.a, x * k), at.a + Q, side * h + y * k);
    s.part(spline([f(-8, -5), f(-10, 0), f(-8, 6), f(2, 11), f(7, 8), f(5, 0), f(7, -8), f(1, -11)], true, 1.2), mix(WOOD, BARK, .3), { w: 1.2 });
    s.dots([f(-3, -5), f(-5, 0), f(-3, 5)], { r: 1.1 * k + .3, gap: 1, op: 1 }); s.line(spline([f(-11, -8), f(-15, 0), f(-11, 8)], false, 1), { w: .9, noBreak: true });
  } };
  scars(trunk, 50, 36, 13, .14); scars(L, 30, 15, 8, .28); scars(Mi, 26, 13, 6, .3); scars(R, 31, 15, 8, .28);
  s.hatch(trunk.spine.slice(20, -20), 13, { w: .6, gap: 12, len: 1 });
  // growing tips: a few folded young leaves over the end of each branch
  for (const [st, k] of [[L, 1], [R, 1.1]]) { const e = st.spine.at(-1), a = along(st.spine, .97).a; for (const [d, l] of [[-.55, 40], [.5, 44], [0, 56]]) { const f = (x, y) => go(go(go(e, a, -8), a + d, x * k), a + d + Q, y * k); s.part(spline([f(0, -5), f(l * .4, -9), f(l, 0), f(l * .4, 9), f(0, 5)], true, 1.2), YOUNG, { w: 1.3 }); s.line([f(4, 0), f(l * .8, 0)], { w: .8, noBreak: true }); } }
  s.part(blob([498, 392], 9, 7, { seed: 4 }), mix(WOOD, GREEN, .4), { w: 1.2 });
  return s;
};
