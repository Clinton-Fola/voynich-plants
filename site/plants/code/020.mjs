// Hoopwort (invented).
//   root     one thick rope of a root, tied in a knot, with fine rootlets
//   stem     a single ribbed stalk that bends round into one great hoop, then wraps its tip round itself to close it
//   leaves   ray outward from the hoop like a heraldic sun: straight ones and wavy flame ones by turns; two larger ones low on the stalk
//   flower   seven blue bells on the inside of the hoop, all facing the centre
//   fruit    a single red fruit, held up at the centre by the long styles of all seven flowers
//   strange  the plant is a wheel, and its flowers share one fruit
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';

const STEM = mix(C.sap, C.olive, .35), GREEN = mix(C.teal, C.sap, .45), GOLD = mix(C.ochre, C.olive, .28), BLUE = mix(C.ultra, '#7d9cc0', .35), PALE = '#a9bccb', RED = '#b5392b', ROOT = '#a8743f';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const rad = (d) => d * Math.PI / 180, UP = -Math.PI / 2;

// a stem's outline run on a little at both open ends, so paint meets the next length
const runOn = (t, x) => { const a = along(t.spine, 0).a + Math.PI, b = along(t.spine, 1).a; return [go(t.left[0], a, x), ...t.left, go(t.left.at(-1), b, x), go(t.right.at(-1), b, x), ...[...t.right].reverse(), go(t.right[0], a, x)]; };

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 20, title: 'Hoopwort' });
  const O = [500, 512], R = 262, on = (deg, r = R) => go(O, rad(deg), r);

  // ---- the knotted root: a trefoil, drawn in short lengths with the upper crossings last
  s.reseed(2);
  const K = [500, 1212], k = 40, kp = (t) => [K[0] + k * 1.12 * (Math.sin(t) + 2 * Math.sin(2 * t)), K[1] + k * .92 * (Math.cos(t) - 2 * Math.cos(2 * t))], kz = (t) => -Math.sin(3 * t);
  for (const [t, a, L] of [[.95, .35, 150], [1.1, .75, 130], [.8, .05, 140], [5.33, Math.PI - .35, 155], [5.18, Math.PI - .8, 130], [5.5, Math.PI - .02, 135], [0, 1.45, 95], [.2, 1.1, 110], [6.08, 2.1, 105]]) { const b = kp(t), e = go(b, a, L); s.part(root([b, go(go(b, a, L * .45), a + 1.5, s.rand(-14, 14)), e, go(e, a + s.rand(-.8, .8), 26)], 9, 1), C.tan, { w: 1.1 }); }
  const piece = (t0, t1) => {
    const t = tube(Array.from({ length: 13 }, (_, i) => kp(lerp(t0, t1, i / 12))), 38, 38), o = [...t.left, ...[...t.right].reverse()], a = along(t.spine, .5).a;
    s.at(s.z + 1); s.paperFill(o, { fill: '#e6cda0' }); s.paint(runOn(t, 2), ROOT, { angle: a, inset: .3, wander: 1, shift: [0, 0] }); s.at(s.z + 1); s.line(t.left, { w: 1.9, noBreak: true }); s.line(t.right, { w: 1.9, noBreak: true });
    // twist marks, as on a rope
    for (let u = .04; u < .99; u += .085) { const p = along(t.spine, u); s.line(spline([go(go(p.p, p.a, -9), p.a + Math.PI / 2, -16), go(p.p, p.a + Math.PI / 2, 0), go(go(p.p, p.a, 9), p.a + Math.PI / 2, 16)], false, 2), { w: .9, noBreak: true }); }
  };
  const th = Math.PI / 3; for (let i = 0; i < 6; i += 2) piece(i * th - .1, (i + 1) * th + .1); // under
  for (let i = 1; i < 6; i += 2) piece(i * th - .02, (i + 1) * th + .02); // over

  // ---- leaves
  const blade = (b, a, L, W, { waves = 0, amp = 0, color = GREEN, bend = 0, dir = 1 } = {}) => {
    const n = 40, sp = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return go(go(b, a, u * L), a + Math.PI / 2, bend * L * u * u + dir * amp * Math.sin(u * waves * Math.PI * 2) * Math.min(1, u * 3) * (1 - u * .35)); });
    const prof = (u) => u < .3 ? lerp(.3, 1, Math.sin(u / .3 * Math.PI / 2)) : Math.pow(1 - (u - .3) / .7, .85);
    const P = (u, v) => { const at = along(sp, Math.min(.995, u)); return go(at.p, at.a + Math.PI / 2, v * W * prof(u)); };
    const e = (sd) => Array.from({ length: 22 }, (_, i) => P(i / 22, sd * s.rand(.95, 1.05)));
    s.part({ outline: spline([...e(1), sp.at(-1), ...e(-1).reverse()], true, 2), mid: sp, angle: a }, color, { w: 1.7, rib: false, paint: { wander: 1.8, wet: .5 } });
    s.paint([...Array.from({ length: 16 }, (_, i) => P(i / 17, .06)), ...Array.from({ length: 16 }, (_, i) => P((15 - i) / 17, .9))], shade(color, -.28), { angle: a, wander: 1.4 });
    s.at(s.z + 1); s.line(sp.slice(0, -2), { w: 1.3, noBreak: true });
    const m = Math.round(L / 17); for (let i = 1; i < m; i++) for (const sd of [-1, 1]) { const u = i / m * .86; s.line(spline([P(u, 0), P(u + .05, sd * .5), P(u + .08, sd * .84)], false, 2), { w: .7, noBreak: true }); }
  };
  s.reseed(5);
  blade([498, 1010], Math.PI - .3, 330, 46, { waves: 1.5, amp: 20, color: GOLD, bend: -.18 });
  blade([502, 965], .22, 320, 46, { color: GREEN, bend: .16 });
  const nR = 13, rays = Array.from({ length: nR }, (_, i) => 90 + 37 + i * (286 / (nR - 1)));
  rays.forEach((d, i) => { const w = i % 2 === 1; blade(on(d, R - 2), rad(d + s.rand(-2, 2)), (w ? 192 : 176) + s.rand(-9, 9), w ? 31 : 37, w ? { waves: 1.5, amp: 13, color: mix(GOLD, C.ochre, s.rand(0, .3)), dir: i % 4 === 1 ? 1 : -1 } : { color: mix(GREEN, C.sap, s.rand(0, .5)), bend: s.rand(-.06, .06) }); });

  // ---- seven bells facing the centre, their styles meeting under one fruit
  s.reseed(8);
  const ds = [-90, -39, 13, 64, 116, 167, 219];
  for (const d of ds) { const a = rad(d) + Math.PI, r0 = 158; s.part(tube([on(d, r0), go(on(d, 98), a + Math.PI / 2, s.rand(-6, 6)), on(d, 40)], 5, 6), '#dcc58c', { w: 1.1 }); }
  const F = blob(O, 47, 45, { seed: 4 }); s.part(F, RED, { w: 2, paint: { angle: .6, wet: .9 } });
  s.at(s.z + 1);
  for (let i = 0; i < 7; i++) { const a = rad(ds[i] + 25); s.line(spline([go(O, a, 9), go(O, a + .12, 26), go(O, a, 43)], false, 2), { w: 1, noBreak: true }); }
  for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 40 * Math.sqrt((i + 3) / 33); s.dots([go(O, a, r)], { r: 1.5, color: '#f0d9a8', op: .9 }); }
  for (const d of ds) { const c = on(d, 45), a = rad(d); s.part(spline([go(c, a + Math.PI / 2, 10), go(c, a, 9), go(c, a - Math.PI / 2, 10), go(c, a + Math.PI, 8)], true, 2), C.ochre, { w: 1.2 }); }
  s.part(blob(O, 9, 8, { seed: 2 }), '#3a2320', { w: 1.1 });

  const bell = (d, L, W) => {
    const b = on(d, R - 24), a = rad(d) + Math.PI, at = (x, y) => go(go(b, a, x), a + Math.PI / 2, y);
    s.part(tube([on(d, R), b], 11, 9), STEM, { w: 1.4 });
    // the far lobes and the hollow mouth
    for (const y of [-.52, .5]) s.part(spline([at(L * .8, y * W - W * .3), at(L * 1.02, y * W - W * .26), at(L * 1.17, y * W), at(L * 1.02, y * W + W * .26), at(L * .8, y * W + W * .3)], true, 2), PALE, { w: 1.3 });
    s.part(Array.from({ length: 24 }, (_, i) => { const u = i / 24 * Math.PI * 2; return at(L * .86 + Math.cos(u) * 11, Math.sin(u) * W * .9); }), shade(BLUE, -.45), { w: 1.2 });
    for (const y of [-.45, .42]) { s.line([at(L * .8, y * W * .5), at(L * 1.2, y * W * .75)], { w: 1.1, noBreak: true }); s.part(blob(at(L * 1.24, y * W * .8), 6, 4, { rotA: a, seed: s.sd() }), C.ochre, { w: 1 }); }
    // the bell, with three near lobes curling at the lip
    const j = () => s.rand(-2, 2), e = [];
    e.push(at(0, -8), at(L * .16, -W * .56 + j()), at(L * .5, -W * .66), at(L * .8, -W * .9));
    e.push(at(L * 1.0, -W * 1.12 + j()), at(L * .93, -W * .55), at(L * .88, -W * .36), at(L * .97, -W * .22), at(L * 1.1, 0 + j()), at(L * .97, W * .22), at(L * .88, W * .36), at(L * .93, W * .55), at(L * 1.0, W * 1.12 + j()));
    e.push(at(L * .8, W * .9), at(L * .5, W * .66), at(L * .16, W * .56 + j()), at(0, 8));
    s.part(spline(e, true, 2), mix(BLUE, C.indigo, s.rand(0, .2)), { w: 1.8, paint: { angle: a, wet: .6 } });
    s.at(s.z + 1);
    for (const [y, x] of [[-.78, .92], [-.4, .82], [0, .98], [.4, .82], [.78, .92]]) s.line(spline([at(L * .2, y * W * .5), at(L * .55, y * W * .72), at(L * x, y * W * 1.05)], false, 2), { w: y ? .8 : 1.1, noBreak: true });
    for (const y of [-.2, .2]) for (let i = 0; i < 4; i++) s.dots([at(L * (.5 + i * .1), y * W * (.75 + i * .08))], { r: 1.7, color: '#efe3bd', op: .95 });
    for (const y of [-.5, 0, .5]) s.part(spline([at(-6, y * 14 - 6), at(L * .2, y * W * .95 - 7), at(L * .4, y * W * 1.12), at(L * .2, y * W * .95 + 7), at(-6, y * 14 + 6)], true, 2), mix(STEM, C.sapDeep, .3), { w: 1.2 });
  };
  s.reseed(11);
  for (const d of ds) bell(d, 88 + s.rand(-4, 4), 42 + s.rand(-2, 2));

  // ---- the stalk and hoop
  s.reseed(14);
  const ribs = (t, i0 = 0, i1 = 1) => { const n = t.left.length; for (const f of [.28, .55, .78]) { const l = []; for (let i = Math.floor(n * i0); i < n * i1; i += 3) { const L = t.left[i], Rr = t.right[Math.min(i, t.right.length - 1)]; l.push([lerp(L[0], Rr[0], f), lerp(L[1], Rr[1], f)]); } if (l.length > 3) s.line(l, { w: .75 }); } };
  const arc = (d0, d1, n) => Array.from({ length: n + 1 }, (_, i) => on(lerp(d0, d1, i / n), R + s.rand(-1.5, 1.5)));
  // second half first: up the left side and down to the bottom, where its tip will cross the stalk
  const B = s.part(tube(arc(-88, -262, 16), 24, 19), STEM, { w: 1.9 }); ribs(B);
  const tip = [on(-259), on(-270), [556, 778], [580, 800], [566, 834], [510, 850], [462, 838], [440, 856], [452, 886], [500, 896], [548, 890], [580, 906], [588, 932], [570, 946], [553, 936], [556, 922]];
  const T1 = s.part(tube(tip, 19, 5), mix(STEM, C.sap, .4), { w: 1.8 }); ribs(T1, 0, .6);
  const A = s.part(tube([[500, 1128], [490, 1040], [506, 950], [500, 872], [528, 802], ...arc(62, -95, 14)], 36, 23), STEM, { w: 2 }); ribs(A);
  // the tip goes behind the stalk once, so its first and last crossings are drawn again in front
  const TC = mix(STEM, C.sap, .4), over = (u0, u1) => { const n = T1.spine.length - 1, sp = T1.spine.slice(Math.round(n * u0), Math.round(n * u1)), t = tube(sp.filter((_, i) => i % 6 === 0 || i === sp.length - 1), lerp(19, 5, u0), lerp(19, 5, u1)), o = [...t.left, ...[...t.right].reverse()]; s.at(s.z + 1); s.paperFill(o, { fill: '#d5d6a8' }); s.paint(runOn(t, 1.5), TC, { angle: along(t.spine, .5).a, inset: .4, wander: .8, shift: [0, 0] }); s.at(s.z + 1); s.line(t.left, { w: 1.7, noBreak: true }); s.line(t.right, { w: 1.7, noBreak: true }); ribs(t, .05, .95); };
  over(.02, .3); over(.54, .78);
  // a ringed collar at every ray, and two over the joins
  for (const d of [...rays, -92, -258]) { const c = on(d), a = rad(d), j = d === -92 || d === -258, w = j ? 15 : 14, h = j ? 13 : 9; s.part(spline([go(go(c, a, -w), a + Math.PI / 2, -h * .7), go(go(c, a, 0), a + Math.PI / 2, -h), go(go(c, a, w + 2), a + Math.PI / 2, -h * .8), go(go(c, a, w + 2), a + Math.PI / 2, h * .8), go(go(c, a, 0), a + Math.PI / 2, h), go(go(c, a, -w), a + Math.PI / 2, h * .7)], true, 2), mix(GOLD, C.rust, .35), { w: 1.4 }); s.line([go(c, a, -w + 3), go(c, a, w - 1)], { w: .8, noBreak: true }); }
  for (const [x, y, l] of [[495, 1012, 22], [503, 966, 20]]) { const p = [x, y]; s.part(spline([[x - l, y - 4], [x, y - 11], [x + l, y - 4], [x + l, y + 6], [x, y + 11], [x - l, y + 6]], true, 2), mix(GOLD, C.rust, .35), { w: 1.4 }); s.line([[x - l + 4, y + 1], [x, y + 3], [x + l - 4, y + 1]], { w: .8 }); }
  s.part(spline([[462, 1130], [468, 1100], [484, 1112], [499, 1092], [515, 1112], [532, 1100], [538, 1130], [520, 1146], [480, 1146]], true, 2), mix(ROOT, C.ochre, .3), { w: 1.7 });
  for (const x of [480, 500, 520]) s.line([[x, 1114], [x + 2, 1136]], { w: .8 });
  return s;
};
