// Kola nut (Cola nitida)
//   roots      strong and woody, the foot of the trunk spreading into low buttresses
//   trunk      grey-brown, thick bark with deep upright cracks
//   leaves     alternate but crowded at the twig ends, stalked, long and oblong, leathery, edges wavy without teeth, tip drawn out suddenly
//   flowers    no petals: a cup of five pointed cream-yellow lobes, each with dark red lines running to a red throat; loose bunches
//   fruit      up to five big knobbly green pods joined at one point in a star, each with a seam and a beak; it splits along the seam
//   seeds      fat, packed in a pod, white-skinned, the nuts beneath red, pink or cream, dividing in two
//   recognise  the green five-pod star with one pod open on red and white nuts; the red-lined flowers
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';

const BARK = mix(C.tan, '#8b8578', .55), G1 = mix(C.sapDeep, C.olive, .15), G2 = mix(C.sapDeep, C.tealDeep, .45), G3 = mix(C.sap, C.olive, .25), POD = mix(C.sap, C.ochre, .42);
const CREAM = '#e4d196', BLOOD = '#7f2430', NUT = '#a8364a', PINK = '#cf8a80', PALE = '#efe6cf';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, Q = Math.PI / 2;
const BLADE = [[0, .012], [.16, .016], [.22, .075], [.34, .14], [.45, .165], [.55, .155], [.66, .175], [.77, .15], [.86, .085], [.91, .03], [1, 0], [.91, -.028], [.85, -.09], [.75, -.145], [.64, -.158], [.54, -.172], [.43, -.15], [.32, -.14], [.22, -.07], [.16, -.016], [0, -.012]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1140, h: 1400, seed: 73, title: 'Kola nut' });

  const kolaLeaf = (p, a, L, color, bend) => {
    const lf = form(BLADE, p, go(p, a, L), { bend, seed: s.sd(), wide: s.rand(.95, 1.15) });
    s.part(lf, color, { w: 1.7, rib: false, paint: { wet: .55, streak: 1.3 } });
    for (let i = 0; i < 8; i++) for (const side of [-1, 1]) {
      const t = .23 + i * .083, m = along(lf.mid, t), h = L * .175 * Math.sin(Math.PI * Math.min(1, (t - .12) / .8)), b = m.a + side * 1.02;
      s.line(spline([m.p, go(m.p, b, h * .6), go(m.p, b - side * .16, h * 1.0)], false, 2), { w: .8, noBreak: true });
    }
    s.at(s.z + 1); // the strong pale midrib
    s.line(lf.mid.slice(0, -14), { w: 4.2, noBreak: true, wob: .3 }); s.at(s.z + 1); s.line(lf.mid.slice(2, -22), { w: 2.3, noBreak: true, wob: .3, color: mix(C.ochre, '#e9dfb4', .5) });
  };
  const tuft = (p, list) => list.forEach(([a, L, b], i) => kolaLeaf(go(p, a, 5), a, L, [G1, G3, G2][i % 3], b));

  const flower = (c, r, turn, tilt = 1, ta = 0) => {
    const T = (a, l) => { const x = Math.cos(a) * l * tilt, y = Math.sin(a) * l; return [c[0] + x * Math.cos(ta) - y * Math.sin(ta), c[1] + x * Math.sin(ta) + y * Math.cos(ta)]; };
    const rim = []; for (let i = 0; i < 5; i++) { const a = turn + i * Math.PI * .4; rim.push(T(a - .6, r * .5), T(a - .34, r * .76), T(a - .1, r * .95), T(a + .02, r * s.rand(1.02, 1.12)), T(a + .13, r * .93), T(a + .36, r * .74)); }
    s.part(spline(rim, true, 1.5), CREAM, { w: 1.6, paper: '#fbf3dc', paint: { wet: .3, streak: .6 } });
    s.paint(blob(c, r * .36, r * .36, { seed: s.sd() }), BLOOD, { wet: .5, wander: 1.5 });
    s.at(s.z + 1);
    for (let i = 0; i < 5; i++) { const a = turn + i * Math.PI * .4; for (const [d, l] of [[0, .86], [-.17, .7], [.17, .7], [-.36, .56], [.36, .56]]) s.line(spline([T(a + d * .8, r * .25), T(a + d * 1.1, r * l * .65), T(a + d * .8, r * l)], false, 2), { w: d ? 1.5 : 2, noBreak: true, color: BLOOD }); s.line([T(a + Math.PI * .2, r * .3), T(a + Math.PI * .2, r * .56)], { w: .8, noBreak: true }); }
    for (let i = 0; i < 10; i++) s.dots([T(i * .628, r * .19)], { r: r * .05, color: '#ecd9a0', op: 1 });
    s.dots([T(0, 0)], { r: r * .07, color: C.ochre, op: 1 });
  };
  const bud = (p, a, r) => { const c = go(p, a, r); s.part(blob(c, r * 1.15, r * .85, { rotA: a, seed: s.sd() }), CREAM, { w: 1.3 }); s.line([go(p, a, r * .3), go(p, a, r * 2)], { w: .8, noBreak: true }); s.line(spline([go(p, a, r * .3), go(c, a + Q, r * .5), go(p, a, r * 2)], false, 2), { w: .8, noBreak: true }); };

  // a pod along direction a: knobbly, seam down the front, hooked beak
  const pod = (c, a, L, open) => {
    const q = (x, y) => go(go(c, a, x * L), a + Q, y * L * 1.14), k = () => s.rand(-.014, .014);
    const top = [[.03, .06], [.13, .15], [.25, .225 + k()], [.35, .25 + k()], [.44, .235], [.54, .262 + k()], [.65, .235], [.75, .225 + k()], [.84, .15], [.91, .075], [1.02, .045]], bot = [[1, -.01], [.9, -.06], [.83, -.14], [.74, -.21 + k()], [.64, -.225], [.53, -.262 + k()], [.42, -.24], [.32, -.245 + k()], [.21, -.2], [.12, -.13], [.03, -.06]];
    s.part({ outline: spline([...top, ...bot].map(([x, y]) => q(x, y)), true, 2), mid: [q(0, 0), q(1, 0)], angle: a }, POD, { w: 2, rib: false, paint: { wet: .65, streak: 1.2 } });
    if (!open) {
      s.line(spline([q(.05, 0), q(.3, .045), q(.6, .05), q(.88, .02)], false, 2), { w: 1.5, noBreak: true }); s.line(spline([q(.1, .02), q(.32, .068), q(.58, .072), q(.8, .045)], false, 2), { w: .7, noBreak: true });
      for (const [x, y, r] of [[.2, .12, .03], [.34, .16, .04], [.52, .17, .036], [.68, .14, .034], [.22, -.09, .03], [.38, -.13, .042], [.56, -.14, .036], [.71, -.11, .034], [.46, -.05, .024], [.8, .09, .02], [.8, -.05, .02], [.3, -.04, .02]]) { const p = q(x + k(), y + k()); s.line(spline([go(p, a + 2.4, r * L), go(p, a - 2.6, r * L), go(p, a - 1, r * L), go(p, a + .5, r * L)], false, 2), { w: 1.3, noBreak: true }); s.paint(blob(p, r * L * .75, r * L * .5, { seed: s.sd() }), shade(POD, .4), { wet: 0, streak: .2 }); }
      for (let i = 0; i < 26; i++) { const x = s.rand(.12, .84), y = s.rand(-.17, .19); s.dots([q(x, y)], { r: 1.2, op: .7 }); }
    } else {
      s.part(spline([[.1, 0], [.2, .115], [.38, .17], [.6, .175], [.78, .12], [.88, .015], [.78, -.105], [.6, -.165], [.38, -.16], [.2, -.1]].map(([x, y]) => q(x, y)), true, 2), PALE, { w: 1.6, paper: '#fbf5e4', paint: { wet: .2, streak: .4 } });
      const nuts = [[.24, .035, NUT], [.4, .085, PALE], [.38, -.075, NUT], [.555, .0, NUT], [.56, .125, PINK], [.57, -.12, PINK], [.72, .06, NUT], [.715, -.06, PALE]];
      for (const [x, y, col] of nuts) { const p = q(x, y), ra = a + s.rand(-.7, .7); s.part(blob(p, L * .1, L * .08, { rotA: ra, seed: s.sd() }), col, { w: 1.5, paper: '#fbf5e4', paint: { wet: .5 } }); s.line(spline([go(p, ra, -L * .06), go(p, ra + Q, L * .012), go(p, ra, L * .062)], false, 2), { w: 1, noBreak: true }); }
    }
  };

  // ---- roots, then the trunk drawn as one outline from buttress to fork
  s.reseed(1);
  for (const [pts, w] of [[[[440, 1215], [370, 1238], [290, 1232], [200, 1268]], 26], [[[620, 1215], [690, 1246], [770, 1238], [850, 1282]], 26], [[[478, 1195], [420, 1280], [340, 1306], [300, 1352]], 24], [[[580, 1225], [622, 1286], [700, 1312], [724, 1360]], 24], [[[520, 1230], [506, 1290], [526, 1330], [508, 1380]], 28]]) { const r = s.part(root(pts, w, 2), BARK, { w: 1.6 }); s.hatch(r.spine.slice(0, -20), w * .28, { w: .8, gap: 7, len: 1.3 }); for (const t of [.4, .66]) { const m = along(r.spine, t); s.line(spline([m.p, go(m.p, m.a + .9, 24), go(m.p, m.a + .5, 46)], false, 2), { w: 1.3 }); } }
  // branches first
  const limb = (pts, a, b) => tube(pts, a, b);
  const LB = limb([[520, 850], [450, 740], [340, 640], [300, 520], [310, 440]], 42, 17), RB = limb([[525, 830], [610, 700], [730, 610], [820, 500], [840, 420]], 44, 17), MB = limb([[520, 860], [530, 690], [510, 520], [550, 380], [555, 290]], 46, 17);
  const FS = tube([along(RB.spine, .5).p, [760, 680], [800, 760], [810, 850]], 17, 14), PS = tube([along(LB.spine, .62).p, [250, 640], [205, 700], [196, 790], [222, 900]], 9, 4);

  // ---- leaves at the twig ends, back ones first
  s.reseed(2);
  tuft([310, 440], [[UP - .15, 235, .05], [UP - .75, 265, -.08], [Math.PI + .28, 262, -.1], [Math.PI - .22, 235, -.14], [UP + .5, 200, .08], [.5, 150, .1]]);
  tuft([840, 420], [[UP + .05, 240, -.05], [UP + .65, 268, .08], [-.28, 268, .1], [.2, 262, .14], [UP - .55, 205, -.08], [.85, 225, .12]]);
  tuft([555, 290], [[UP + .5, 232, .07], [UP - .5, 240, -.06], [-.2, 205, .12], [Math.PI + .2, 215, -.12], [UP, 226, .05]]);
  // two leaves lower on the limbs
  { const m = along(LB.spine, .3), n = along(MB.spine, .5); kolaLeaf(m.p, 2.5, 188, G2, .1); kolaLeaf(n.p, -.55, 178, G3, .1); const k = along(MB.spine, .42); kolaLeaf(k.p, Math.PI + .75, 160, G1, -.08); }
  s.part(PS, G3, { w: 1.5 });
  s.part(FS, BARK, { w: 1.7 }); s.hatch(FS.spine, 5, { w: .7, gap: 7 });
  // trunk and limbs are one skin: up the left foot, round each limb in turn, down the right foot
  const edge = (b, w0, w1, side, from) => { const o = []; for (let i = 0; i <= 9; i++) { const t = lerp(from, .995, i / 9), m = along(b.spine, t); o.push(go(m.p, m.a + side * Q, lerp(w0, w1, t) / 2 + s.rand(-1, 1))); } return o; };
  const skin = spline([[446, 1168], [478, 1090], [489, 1000], [486, 900], ...edge(LB, 48, 17, -1, .26), ...edge(LB, 44, 17, 1, .3).reverse(), [504, 742], ...edge(MB, 42, 17, -1, .33), ...edge(MB, 42, 17, 1, .36).reverse(), [556, 734], ...edge(RB, 46, 17, -1, .34), ...edge(RB, 46, 17, 1, .3).reverse(), [568, 890], [561, 1000], [572, 1090], [612, 1170], [664, 1226], [606, 1240], [568, 1246], [546, 1212], [520, 1252], [492, 1244], [478, 1206], [444, 1240], [398, 1224]], true, 2);
  s.part({ outline: skin, mid: [[525, 1230], [525, 790]], angle: UP }, BARK, { w: 2.1, rib: false });
  for (const [b, w] of [[LB, 6], [RB, 6], [MB, 7]]) s.hatch(b.spine.slice(Math.floor(b.spine.length * .2)), w * 1.3, { w: .8, gap: 7, len: 1.5 });
  for (const [p, a] of [[[310, 440], UP], [[840, 420], UP + .1], [[555, 290], UP]]) s.part(form([[0, .3], [.4, .34], [1, 0], [.4, -.34], [0, -.3]], go(p, a, -12), go(p, a, 32), { seed: s.sd() }), mix(C.rust, C.olive, .4), { w: 1.4, rib: false });
  s.reseed(3);
  for (let i = 0; i < 30; i++) { const y = s.rand(800, 1130), x = 527 + s.rand(-30, 30), l = s.rand(24, 58); s.line(spline([[x, y], [x + s.rand(-4, 4), y + l * .5], [x + s.rand(-3, 3) + (x - 527) * .1, y + l]], false, 2), { w: s.rand(.9, 1.7) }); }
  for (const pts of [[[500, 1090], [484, 1160], [446, 1206]], [[520, 1100], [514, 1170], [510, 1232]], [[552, 1090], [574, 1160], [622, 1210]], [[536, 1110], [542, 1160], [548, 1200]]]) s.line(spline(pts, false, 2), { w: 1.4 });

  // ---- the bunch of flowers on the left
  s.reseed(4);
  const spots = [[.3, -1, 60], [.44, 1, 72], [.62, -1, 62], [.74, 1, 84], [.86, -1, 86]], ends = [];
  for (const [t, d, l] of spots) { const m = along(PS.spine, t), a = m.a + d * -1.0, e = go(m.p, a, l); s.part(tube([m.p, go(m.p, a + .15 * d, l * .55), e], 4, 5), G3, { w: 1.2 }); ends.push([e, a]); const h = go(m.p, m.a + d * .9, 34); s.part(tube([m.p, h], 3, 3), G3, { w: 1 }); bud(h, m.a + d * .8, 9 + 3 * (1 - t)); }
  ends.forEach(([e], i) => flower(go(e, i % 2 ? 0 : Math.PI, 8), 47 - i * 1.5, .3 + i * .5, [.9, .8, 1, .86, .95][i], i % 2 ? -.4 : .4));
  flower(PS.spine.at(-1), 46, UP);

  // ---- the star of five pods on the right, then loose nuts
  s.reseed(5);
  const K = [812, 872];
  pod(K, UP - .95, 178); pod(K, UP + .82, 186); pod(K, Math.PI - .3, 192); pod(K, .32, 196); pod(K, Q + .04, 232, true);
  s.part(blob(K, 25, 20, { seed: 4 }), mix(BARK, C.olive, .4), { w: 1.6 }); for (let i = 0; i < 9; i++) s.line([go(K, i * .7, 6), go(K, i * .7, 16)], { w: .8, noBreak: true });
  const nut = (c, a, r, col, half) => { s.part(blob(c, r * 1.15, r * .88, { rotA: a, seed: s.sd() }), col, { w: 1.6, paper: '#fbf5e4' }); if (half) { s.line(spline([go(c, a, -r * .6), go(c, a + Q, r * .2), go(c, a, r * .7)], false, 2), { w: 1.2 }); } else { s.line(spline([go(c, a, -r * 1.1), go(go(c, a, -r * .3), a + Q, r * .18), go(go(c, a, r * .4), a + Q, -r * .1), go(c, a, r * 1.1)], false, 2), { w: 1.7, noBreak: true }); s.paint(blob(go(c, a - Q, r * .42), r * .32, r * .15, { rotA: a, seed: s.sd() }), shade(col, .45), { wet: 0 }); } };
  nut([930, 1306], -.3, 31, NUT); nut([1004, 1330], .4, 28, PALE); nut([1058, 1284], 1.1, 27, PINK);
  return s;
};
