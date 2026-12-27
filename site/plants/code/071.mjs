// Coffee (Coffea arabica)
//   roots      a stout tap root, short and forking, with finer side roots near the surface
//   stem       one upright, pale brown woody stem, jointed where the branches leave
//   branches   in opposite pairs, nearly level, drooping with the crop
//   leaves     opposite pairs, elliptic with a long drip tip, wavy edge, glossy dark green, side veins that loop near the edge
//   flowers    white, five-pointed stars in tight clusters sitting right in the leaf joints, five thin anthers, forked style
//   fruit      oval cherries packed around the joints, green to yellow to red, each with a small navel at the end
//   beans      two to a cherry, flat side with a groove
//   recognise  red cherries strung in knots along level branches, glossy wavy paired leaves, white stars in the joints
import { Sheet, C, tube, root, blob, form, spline, along, mix, shade } from 'voynich-plants';

const RED = '#b5352a', WHITE = '#ece6d6', BARK = mix(C.tan, C.rust, .25), TWIG = mix(C.olive, C.tan, .45);
const G1 = mix(C.sapDeep, C.teal, .3), G2 = mix(C.sap, C.olive, .2), G3 = mix(C.sap, C.tealDeep, .4);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const LEAF = [[0, .018], [.07, .022], [.16, .12], [.27, .195], [.36, .2], [.46, .235], [.56, .205], [.66, .2], [.76, .125], [.86, .055], [.94, .022], [1, 0], [.94, -.018], [.86, -.06], [.77, -.13], [.68, -.175], [.58, -.215], [.48, -.205], [.38, -.225], [.27, -.18], [.16, -.125], [.07, -.022], [0, -.018]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1140, h: 1400, seed: 71, title: 'Coffee' });

  const coffeeLeaf = (p, a, L, color, bend = 0) => {
    const lf = form(LEAF, p, go(p, a, L), { bend, seed: s.sd(), wide: s.rand(.95, 1.12) });
    s.part(lf, color, { w: 1.6, paint: { wet: .5, streak: 1.2 } });
    for (let i = 1; i <= 6; i++) for (const side of [-1, 1]) {
      const t = .09 + i * .115, at = along(lf.mid, t), h = L * .185 * Math.sin(Math.PI * Math.min(1, t * .95 + .06)), b = at.a + side * .92;
      s.line(spline([at.p, go(at.p, b, h * .6), go(at.p, b - side * .12, h * 1.02), go(at.p, b - side * .34, h * 1.28)], false, 2), { w: .7, noBreak: true });
    }
  };

  const cherry = (p, a, r, color) => {
    const c = go(p, a, r * 1.05), b = blob(c, r * 1.12, r * .92, { rotA: a, seed: s.sd() });
    s.part(b, color, { w: 1.4, paint: { angle: a, wet: .6 } });
    s.paint(blob(go(c, UP - .5, r * .42), r * .33, r * .2, { rotA: a, seed: s.sd() }), shade(color, .5), { wet: 0, streak: 0 });
    const n = go(p, a, r * 1.95); s.dots([n], { r: 2.6 });
    s.line(spline([go(n, a + 1.6, 4.5), go(n, a + 3.1, 3.5), go(n, a - 1.6, 4.5)], false, 1), { w: .8, noBreak: true });
  };
  const cherries = (p, n, ripe) => { // packed round the joint, upper ones behind
    const L = []; for (let i = 0; i < n; i++) L.push(Math.PI * 2 * i / n + s.rand(-.2, .2));
    L.sort((x, y) => Math.sin(x) - Math.sin(y));
    for (const a of L) { const k = ripe + s.rand(-.35, .35); cherry(go(p, a, 4), a, s.rand(15.5, 19), k > .55 ? mix(RED, C.rust, s.rand(0, .35)) : k > .3 ? mix(C.ochre, RED, .3) : mix(C.sap, C.ochre, .35)); }
    cherry(go(p, UP, 7), Math.PI / 2 + s.rand(-.5, .5), 15, ripe > .4 ? RED : C.ochre);
  };

  const star = (c, r, turn, tilt = 1, ta = 0) => {
    const T = (a, l) => { const x = Math.cos(a) * l * tilt, y = Math.sin(a) * l; return [c[0] + x * Math.cos(ta) - y * Math.sin(ta), c[1] + x * Math.sin(ta) + y * Math.cos(ta)]; };
    for (let i = 0; i < 5; i++) {
      const a = turn + i * Math.PI * .4 + s.rand(-.07, .07), l = r * s.rand(.92, 1.08);
      s.part(spline([T(a - .5, l * .1), T(a - .3, l * .45), T(a - .2, l * .75), T(a + .03, l), T(a + .22, l * .74), T(a + .32, l * .42), T(a + .5, l * .1)], true, 1.5), WHITE, { w: 1.4, rib: false, paper: '#fcf8ec', paint: { angle: a, wet: .1, streak: .3 } });
      s.line([T(a, l * .2), T(a + .02, l * .8)], { w: .6, noBreak: true }); s.line([T(a + .12, l * .3), T(a + .1, l * .62)], { w: .5, noBreak: true });
    }
    s.at(s.z + 1);
    for (let i = 0; i < 5; i++) { const a = turn + (i + .5) * Math.PI * .4; s.line([T(a, r * .1), T(a, r * .5)], { w: .9, noBreak: true }); s.line([T(a - .05, r * .4), T(a + .05, r * .66)], { w: 3.4, noBreak: true, color: mix(C.ochre, C.rust, .35) }); }
    s.part(blob(c, r * .13, r * .13, { seed: s.sd() }), C.ochre, { w: 1 });
  };
  const budStalk = (p, a, l) => { const e = go(p, a, l); s.part(tube([p, go(p, a + .1, l * .6), e], 5, 7), WHITE, { w: 1.1, paper: '#fcf8ec', paint: { wet: .1, streak: .2 } }); s.part(form([[0, .12], [.3, .26], [.7, .2], [1, 0], [.7, -.2], [.3, -.26], [0, -.12]], go(p, a, l * .85), go(p, a, l * 1.7), { seed: s.sd() }), WHITE, { w: 1.2, rib: false, paper: '#fcf8ec', paint: { wet: .1, streak: .3 } }); };

  // ---- root
  s.reseed(1);
  for (const pts of [[[535, 1185], [480, 1205], [410, 1196], [345, 1225]], [[545, 1190], [610, 1212], [690, 1204], [748, 1240]], [[538, 1210], [490, 1245], [440, 1262], [408, 1306]], [[545, 1215], [588, 1250], [640, 1272], [662, 1318]], [[538, 1250], [510, 1290], [494, 1345]]]) {
    const r = s.part(root(pts, 13, 1.2), BARK, { w: 1.2 }); s.hatch(r.spine.slice(0, -20), 3.5, { w: .6, gap: 7 });
    for (const t of [.45, .7]) { const q = along(r.spine, t); s.line(spline([q.p, go(q.p, q.a + .8, 16), go(q.p, q.a + .5, 34)], false, 2), { w: 1 }); }
  }
  // stem and tap root are one outline, so nothing shows where they meet
  const spine = spline([[552, 1366], [541, 1310], [549, 1245], [540, 1165], [530, 1060], [553, 900], [562, 740], [540, 560], [524, 400], [540, 205]], false, 2);
  const half = (y) => y > 1165 ? 21 * Math.pow(Math.max(0, (1368 - y) / 203), .75) + 1 : 5 + 14 * (y - 205) / 960 + (y > 1080 ? 2 * (y - 1080) / 85 : 0);
  const sides = [1, -1].map((d) => spine.filter((_, i) => i % 9 === 0 || i === spine.length - 1).map((p) => [p[0] + d * half(p[1]), p[1]]));
  const stem = { spine: spine.filter((p) => p[1] < 1200), outline: spline([...sides[0], ...sides[1].reverse()], true, 2), angle: UP };

  // ---- level branches. [height, side, length, droop, what the joints carry]
  s.reseed(2);
  const S = (y) => stem.spine.reduce((b, p) => Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b);
  const branches = [[1000, -1, 358, 122, 'ccc'], [985, 1, 420, 70, 'ccc'], [762, -1, 398, 90, 'ccf'], [745, 1, 360, 10, 'cfc'], [528, -1, 330, 34, 'gff'], [512, 1, 380, 70, 'ffg'], [330, -1, 235, -14, 'fg'], [318, 1, 215, -80, 'gf']];
  const jobs = [];
  for (const [y, d, L, droop, load] of branches) {
    const p = S(y), tw = tube([p, [p[0] + d * L * .35, p[1] - 22 + droop * .1], [p[0] + d * L * .7, p[1] - 6 + droop * .5], [p[0] + d * L, p[1] + droop]], 11, 4), n = load.length;
    const end = tw.spine.at(-1), ea = along(tw.spine, .98).a;
    coffeeLeaf(end, ea - d * .38, s.rand(135, 158), G2, d * .05); coffeeLeaf(end, ea + d * .42, s.rand(125, 150), G1, -d * .06);
    for (let i = n - 1; i >= 0; i--) {
      const at = along(tw.spine, (i + .95) / (n + .55)), k = .82 + .18 * (y / 1000), l = s.rand(172, 212) * k;
      coffeeLeaf(at.p, at.a - d * s.rand(.95, 1.2), l, [G1, G2, G3][(i + (d > 0)) % 3], d * s.rand(-.1, .1)); coffeeLeaf(at.p, at.a + d * s.rand(.85, 1.1), l * s.rand(.9, 1.05), [G3, G1, G2][i % 3], d * s.rand(-.12, .06));
      jobs.push([at.p, load[i], y]);
    }
    s.part(tw, TWIG, { w: 1.5 });
  }
  // ---- top pair and the young tip
  s.reseed(3);
  const top = stem.spine.at(-1);
  coffeeLeaf(top, UP - .82, 158, G1, -.08); coffeeLeaf(top, UP + .75, 164, G3, .08); coffeeLeaf(top, UP - .2, 104, mix(G2, C.rust, .35), .06); coffeeLeaf(top, UP + .2, 92, mix(G2, C.rust, .5), -.05);
  s.part(stem, BARK, { w: 1.9, rib: false, paint: { angle: UP } }); s.hatch(spine.slice(40), 9, { w: .7, gap: 8, len: 1.2 });
  for (const y of [992, 753, 520, 323]) { const p = S(y), w = 8 + y / 105; s.part(blob(p, w + 3, 8, { seed: s.sd() }), BARK, { w: 1.4 }); s.line(spline([[p[0] - w, p[1] + 2], [p[0], p[1] + 6], [p[0] + w, p[1] + 1]], false, 2), { w: .8 }); }
  // ---- what sits in the joints
  s.reseed(4);
  for (const [p, k, y] of jobs) {
    if (k === 'c') cherries(p, y > 900 ? 9 : 7, y > 900 ? .85 : .5);
    if (k === 'g') cherries(p, 5, .1);
    if (k === 'f') { for (const a of [UP - .75, UP + .8, UP + .05]) budStalk(p, a + s.rand(-.15, .15), 24); const t = s.rand(0, 1); star(go(p, Math.PI * .9, 27), 34, t, .8, .4); star(go(p, .12, 28), 34, t + .5, .82, -.4); star(go(p, Math.PI / 2, 20), 40, t + .9); }
  }
  // ---- two beans beside the root: groove side and back
  s.reseed(5);
  for (const [c, a, g] of [[[826, 1290], -.35, 1], [[896, 1318], .5, 0]]) { const b = blob(c, 31, 21, { rotA: a, seed: s.sd() }); s.part(b, mix(C.tan, C.sap, .25), { w: 1.6, paint: { angle: a } }); if (g) s.line(spline([go(c, a, -28), go(go(c, a, -8), a + 1.5, 4), go(go(c, a, 9), a - 1.5, 4), go(c, a, 28)], false, 2), { w: 2, noBreak: true }); else for (const k of [-9, 0, 8]) s.line(spline([go(go(c, a, -20), a + 1.57, k * .6), go(c, a + 1.57, k * 1.3), go(go(c, a, 20), a + 1.57, k * .6)], false, 2), { w: .6 }); }
  return s;
};
