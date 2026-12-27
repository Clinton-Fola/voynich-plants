// Chilli pepper (Capsicum annuum).
//   roots   a short tap root with many branching side roots
//   stem    one upright stem, woody at the foot, that forks and forks again into a spreading bush; swollen at the forks
//   leaves  alternate, stalked, egg-shaped to lance-shaped, smooth-edged, drawn out to a point, veins curving forward
//   flower  small, white, nodding, a flat star of 5 (sometimes 6) pointed lobes; 5 separate bluish anthers round a pale style
//   fruit   long glossy hanging pods on hooked stalks that thicken into a small toothed green cap; green, then orange, then red
//   tells   the hanging red pods with green caps, the white stars with blue anthers, the forking bush
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade, form } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .22), DEEP = mix(C.sapDeep, C.sap, .35), PALE = mix(C.sap, '#cfc98c', .32), STEM = mix(C.sap, C.olive, .45), WOOD = mix(C.tan, C.olive, .35), RED = '#bd2f22', ORANGE = '#cf6a2a', UNRIPE = mix(C.sapDeep, C.sap, .6), ANTHER = '#4d5f96';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], TAU = Math.PI * 2, UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 49, title: 'Chilli pepper' });

  // ---- a leaf on its stalk, starting at p
  const BLADE = [[0, .02], [.06, .1], [.18, .2], [.34, .245], [.5, .215], [.66, .14], [.8, .07], [.91, .036], [1, 0], [.9, -.042], [.78, -.085], [.64, -.155], [.48, -.225], [.32, -.24], [.17, -.185], [.06, -.09], [0, -.02]];
  const foliage = (p, a, L, color, bend = .06, wide = 1) => {
    const st = L * .2, j = go(p, a - bend * 2.4, st), tip = go(j, a, L * .86);
    s.part(tube([p, go(p, a - bend * 3.4, st * .5), go(j, a, 5)], 5.5, 4.5), color, { w: 1.2 });
    const lf = s.part(form(BLADE, j, tip, { bend, wide, seed: s.sd(), jit: .012 }), color, { w: 1.6, paint: { wet: .5 } });
    const len = L * .86;
    for (let i = 1; i <= 6; i++) for (const sd of [-1, 1]) {
      const t = i / 8.2 + (sd > 0 ? .025 : 0), q = along(lf.mid, t), h = len * wide * .182 * Math.sin(Math.PI * Math.min(1, t * .98 + .13)) ** 1.1 * (t > .55 ? .82 : 1);
      s.line(spline([q.p, go(go(q.p, q.a, h * .35), q.a + sd * Math.PI / 2, h * .5), go(go(q.p, q.a, h * 1.0), q.a + sd * Math.PI / 2, h * .82)], false, 2), { w: .75, noBreak: true });
    }
  };

  // ---- a pod hanging from p. The stalk rises out of the fork, hooks over and thickens into the cap
  const pod = (p, side, L, w, curve, color, stalk) => {
    const top = [p[0] + side * 26, p[1] + 34], a0 = Math.PI / 2 - side * .08;
    const mid = spline([top, [top[0] + side * curve * L * .5, top[1] + L * .36], [top[0] + side * curve * L * .55, top[1] + L * .72], [top[0] + side * curve * L * .1, top[1] + L]], false, 2);
    const prof = (t) => t < .12 ? .8 + .2 * Math.sin(t / .12 * Math.PI / 2) : Math.max(.03, Math.cos((t - .12) / .88 * Math.PI / 2) ** .72);
    const at = (t, k) => { const q = along(mid, Math.min(.999, t)); return go(q.p, q.a + Math.PI / 2, w * prof(t) * k * (1 + .05 * Math.sin(t * 17 + L))); };
    const T = [0, .05, .12, .25, .4, .55, .7, .82, .92, .98];
    if (stalk) { s.part(tube([p, [p[0] + side * 9, p[1] - 15], [p[0] + side * 23, p[1] - 4], go(top, a0, 4)], 6, 11), STEM, { w: 1.4 }); return; }
    s.part({ outline: spline([...T.map((t) => at(t, 1)), at(1, 0), ...T.slice().reverse().map((t) => at(t, -1))], true, 2), mid, angle: along(mid, .5).a }, color, { w: 1.8, rib: false, paint: { wet: .8 } });
    const U = [.14, .25, .4, .55, .68], V = U.slice().reverse();
    s.paint(spline([...U.map((t) => at(t, side * -.62)), ...V.map((t) => at(t, side * -.3 - .0))], true, 2), shade(color, .42), { angle: a0, wander: 1.2 });
    s.line(spline([.08, .3, .5, .7, .88].map((t) => at(t, side * .3)), false, 2), { w: .8, color: shade(color, -.55) });
    s.line(spline([.2, .4, .6].map((t) => at(t, side * .68)), false, 2), { w: .6, color: shade(color, -.55) });
    // the cap: a shallow green cup with five small teeth
    const c = (x, y) => go(go(top, a0, y), a0 - Math.PI / 2, x * w / 20);
    s.part(spline([c(-6, -7), c(-17, -1), c(-22, 8), c(-20, 17), c(-13, 11), c(-7, 19), c(0, 12), c(8, 19), c(13, 11), c(20, 16), c(22, 8), c(17, -1), c(6, -7)], true, 1.4), mix(STEM, C.sap, .5), { w: 1.4 });
    for (const x of [-10, 0, 10]) s.line([c(x * .5, -3), c(x, 9)], { w: .6, noBreak: true });
  };

  // ---- a flower on its hooked stalk
  const star = (p, side, R0, n, turn, squash, stalk) => {
    const R = R0 * 1.12, c = [p[0] + side * 36, p[1] - 4];
    if (stalk) { s.part(tube([p, [p[0] + side * 9, p[1] - 27], [p[0] + side * 26, p[1] - 27], c], 4.5, 5.5), STEM, { w: 1.2 }); return; }
    const sq = (q) => { const x = q[0] - c[0], y = (q[1] - c[1]) * squash, k = side * .25; return [c[0] + x * Math.cos(k) - y * Math.sin(k), c[1] + x * Math.sin(k) + y * Math.cos(k)]; };
    const o = []; for (let i = 0; i < n; i++) { const a = turn + i * TAU / n, r = R * s.rand(.94, 1.06), h = Math.PI / n; o.push(go(c, a - h, R * .56), go(c, a - h * .7, r * .72), go(c, a - h * .3, r * .92), go(c, a + .04, r * 1.04), go(c, a + h * .34, r * .9), go(c, a + h * .72, r * .7)); }
    s.part(spline(o.map(sq), true, 1.6), '#f5efde', { w: 1.6, paper: '#fcf8ea', paint: { wet: .15, streak: .4 } });
    for (let i = 0; i < n; i++) { const a = turn + i * TAU / n; s.line([sq(go(c, a, R * .3)), sq(go(c, a + .02, R * .82))], { w: .7, noBreak: true }); for (const d of [-.2, .2]) s.line([sq(go(c, a + d, R * .42)), sq(go(c, a + d * .8, R * .66))], { w: .45, noBreak: true }); }
    s.paint(blob(c, R * .34, R * .34 * squash, { seed: 4 }), '#c5c98a', { wet: .3 });
    s.at(s.z + 1);
    for (let i = 0; i < n; i++) { const a = turn + (i + .5) * TAU / n, b = sq(go(c, a, R * .3)); s.line([c, b], { w: 1, noBreak: true }); s.part(blob(b, R * .135, R * .085, { n: 18, rotA: a, seed: s.sd() }), ANTHER, { w: 1.1 }); }
    s.part(blob(c, R * .1, R * .1, { n: 18, seed: 6 }), PALE, { w: 1.1 });
  };
  const bud = (p, side, stalk) => { const c = [p[0] + side * 17, p[1] - 8]; if (stalk) { s.part(tube([p, [p[0] + side * 5, p[1] - 17], [p[0] + side * 14, p[1] - 17], c], 3.6, 4), STEM, { w: 1.1 }); return; } s.part(blob(go(c, Math.PI / 2, 9), 7.5, 10, { n: 24, seed: s.sd() }), '#f5efde', { w: 1.3, paper: '#fcf8ea' }); s.part(spline([[c[0] - 7, c[1] + 8], [c[0] - 5, c[1] - 1], [c[0] + 5, c[1] - 1], [c[0] + 7, c[1] + 8], [c[0], c[1] + 5]], true, 1.5), PALE, { w: 1.1 }); };

  // ---- the branches, worked out first
  const B = {
    c: tube([[552, 880], [566, 740], [536, 620], [566, 460], [520, 262]], 19, 6),
    l: tube([[548, 900], [486, 800], [398, 726], [350, 640]], 23, 16), r: tube([[552, 895], [622, 800], [706, 736], [752, 648]], 23, 16),
    l1: tube([[352, 650], [286, 572], [196, 540], [150, 448]], 15, 5), l2: tube([[350, 650], [372, 550], [334, 440], [352, 336]], 14, 5),
    r1: tube([[750, 658], [812, 578], [900, 510], [918, 380]], 15, 5), r2: tube([[752, 656], [730, 520], [772, 380], [738, 206]], 14, 5) };
  const P = (b, t) => along(B[b].spine, t).p;

  // ---- roots
  s.reseed(2);
  const roots = [[[[545, 1206], [440, 1230], [350, 1222], [270, 1262]], 13], [[[556, 1206], [650, 1236], [744, 1228], [836, 1270]], 13], [[[546, 1226], [470, 1270], [410, 1276], [340, 1330]], 11], [[[556, 1230], [634, 1280], [700, 1290], [754, 1340]], 11], [[[550, 1240], [510, 1300], [470, 1360]], 9], [[[554, 1240], [600, 1304], [622, 1366]], 9]];
  for (const [p, w] of roots) { const r = s.part(root(p, w, 1), C.tan, { w: 1.2 }); for (const t of [.35, .55, .75]) { const q = along(r.spine, t), sd = s.rand(-1, 1) > 0 ? 1 : -1; s.line(spline([q.p, go(q.p, q.a + sd * .8, 18), go(q.p, q.a + sd * .5, 40)], false, 2), { w: .85 }); } }

  // ---- leaves behind the branches: branch, place, direction, length, colour, bend
  s.reseed(4);
  const back = [['c', .985, UP + .1, 84, PALE, .05], ['c', .95, UP - .95, 128, GREEN, .09], ['c', .9, UP + .85, 150, DEEP, -.1], ['c', .74, -2.75, 165, DEEP, .09], ['c', .6, -.35, 152, GREEN, -.08],
    ['l2', .985, UP - .15, 78, PALE, -.05], ['l2', .95, UP + .7, 122, GREEN, -.1], ['l2', .84, UP - .95, 140, DEEP, .09], ['l2', .4, -.55, 116, GREEN, -.08],
    ['l1', .985, UP + .25, 80, PALE, .06], ['l1', .94, UP - .75, 116, DEEP, .1], ['l1', .8, UP + .75, 124, GREEN, -.1], ['l1', .58, 2.75, 142, PALE, -.09], ['l1', .3, 2.45, 168, GREEN, -.1],
    ['r2', .985, UP - .3, 88, PALE, .05], ['r2', .95, UP + .6, 138, GREEN, -.09], ['r2', .86, UP - 1, 134, DEEP, .1], ['r2', .6, -.15, 128, PALE, .08], ['r2', .36, -2.7, 116, GREEN, .08],
    ['r1', .985, UP, 82, PALE, -.06], ['r1', .95, UP + .95, 126, GREEN, -.1], ['r1', .86, UP - .85, 112, DEEP, .09], ['r1', .62, .35, 150, DEEP, .1], ['r1', .3, .85, 160, GREEN, .1],
    ['l', .5, 2.75, 205, DEEP, -.09], ['r', .5, .3, 196, GREEN, .09]];
  for (const [b, t, a, L, col, bend] of back) foliage(P(b, t), a, L * 1.1, col, bend, s.rand(.8, .95));

  // ---- the lower leaves
  s.reseed(11);
  for (const [b, t, a, L, col, bend] of [['l', .2, 2.45, 200, PALE, -.09], ['r', .2, .7, 204, DEEP, .09], ['c', .2, -2.5, 120, GREEN, .07]]) foliage(P(b, t), a, L, col, bend);
  foliage([541, 1100], 2.75, 190, GREEN, -.1); foliage([553, 1010], .3, 184, PALE, .1);

  // what hangs where. The stalks are drawn first, so the branches cover their cut ends
  const PODS = [[P('l1', .5), -1, 190, 20, .12, RED], [P('l', .97), 1, 214, 22, .14, RED], [P('c', .42), -1, 172, 19, .12, UNRIPE], [P('c', .3), 1, 206, 22, .1, RED],
    [P('r', .93), 1, 206, 21, .14, ORANGE], [P('r1', .5), 1, 196, 20, .12, RED], [P('r2', .42), -1, 150, 17, .1, UNRIPE], [P('l2', .56), 1, 140, 17, .12, RED]];
  const STARS = [[P('l2', .72), -1, 41, 5, .3, .86], [P('c', .8), 1, 45, 6, .1, .84], [P('r2', .74), 1, 42, 5, .8, .88], [P('l1', .88), 1, 40, 5, 1, .86], [P('r1', .74), -1, 41, 5, .5, .85]];
  const BUDS = [[P('c', .9), -1], [P('r2', .88), -1], [P('l2', .9), 1], [P('r1', .9), 1]];
  for (const o of PODS) pod(...o, true); for (const o of STARS) star(...o, true); for (const o of BUDS) bud(...o, true);

  // ---- branches, thin ones first, then the stem over the forks
  s.reseed(7);
  for (const k of ['l1', 'l2', 'r1', 'r2', 'c', 'l', 'r']) { s.part(B[k], STEM, { w: 1.7 }); s.hatch(B[k].spine, 4, { w: .6, gap: 12 }); }
  for (const [x, y, r] of [[351, 645, 12], [752, 653, 12]]) { s.part(blob([x, y], r, r * .85, { seed: s.sd() }), STEM, { w: 1.4 }); s.line([[x - 6, y + 2], [x, y + 5], [x + 6, y + 1]], { w: .7 }); }
  const trunk = tube([[550, 1215], [543, 1100], [556, 990], [550, 885]], 36, 29); s.part(trunk, STEM, { w: 1.9 });
  s.paint(spline([[533, 1214], [527, 1110], [536, 1040], [545, 1075], [553, 1030], [562, 1072], [566, 1120], [567, 1214]], true, 2), WOOD, { angle: UP, wet: .5 });
  s.hatch(trunk.spine, 13, { w: .7, gap: 6 });
  s.part(blob([550, 888], 21, 16, { lumps: 3, lumpAmp: .1, seed: 5 }), STEM, { w: 1.7 }); s.line([[538, 890], [550, 896], [562, 889]], { w: .8 });

  // ---- pods and flowers, in front
  s.reseed(14); for (const o of PODS) pod(...o);
  s.reseed(18); for (const o of STARS) star(...o);
  for (const o of BUDS) bud(...o);

  // ---- tap root and collar
  const tap = s.part(root([[550, 1204], [554, 1262], [545, 1320], [552, 1376]], 38, 2), mix(C.tan, WOOD, .3), { w: 1.7 }); s.hatch(tap.spine.slice(6, -20), 12, { w: .7, gap: 6 });
  s.part(blob([550, 1207], 25, 12, { lumps: 5, lumpAmp: .1, seed: 3 }), WOOD, { w: 1.6 });
  return s;
};
