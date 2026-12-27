// Ladderwort (invented).
//   roots      two tap roots that cross over each other and finish as one twisted tail, with fine side roots
//   stem       twin stems, smooth, joined by swollen-ended rungs like a ladder; they close together under the flower
//   leaves     one at the outer end of each rung; the upper edge is smooth, the lower edge is cut into round fingers
//   flower     a single bowl of overlapping scales, brimming with red strap petals, ochre threads in the middle
//   small      blue bells hanging under the rungs, two or one to a rung
//   colours    olive green, brick red, dull blue, ochre, tan
//   known by   the ladder; the half-fingered leaves; the brimming bowl
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade, form } from 'voynich-plants';
const GREEN = mix(C.sap, C.olive, .25), COOL = mix(C.teal, C.olive, .25), PALE = mix(C.sap, '#d9d3b9', .4), STEM = mix(C.sap, C.ochre, .3), RED = '#b8412f', BLUE = mix(C.indigo, C.ultra, .5);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, H = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 61, title: 'Ladderwort' });

  // roots: crossing twice
  s.reseed(1);
  for (const p of [[[392, 1150], [330, 1172], [290, 1160], [238, 1190]], [[400, 1172], [350, 1212], [300, 1222], [262, 1262]], [[616, 1150], [676, 1166], [724, 1156], [770, 1184]], [[606, 1176], [660, 1210], [700, 1226], [752, 1270]], [[520, 1290], [570, 1306], [600, 1340]], [[495, 1300], [450, 1318], [424, 1350]]]) s.part(root(p, 10, 1), C.tan, { w: 1.1 });
  const rA = [[399, 1150], [410, 1176], [470, 1220], [540, 1256], [520, 1300], [492, 1330], [500, 1375]], rB = [[611, 1150], [598, 1174], [540, 1218], [474, 1254], [488, 1300], [520, 1332], [512, 1372]];
  const a1 = s.part(root(rA, 36, 3), C.tan); s.hatch(a1.spine.slice(0, -30), 10, { w: .7, gap: 6 });
  const b1 = s.part(root(rB, 36, 3), mix(C.tan, C.rust, .25)); s.hatch(b1.spine.slice(0, -30), 10, { w: .7, gap: 6 });

  const L = tube([[394, 1150], [368, 980], [386, 780], [420, 590], [482, 430]], 26, 15), R = tube([[614, 1150], [640, 985], [612, 770], [588, 600], [520, 430]], 26, 15);
  const rungs = [.13, .32, .5, .67, .82].map((t, i) => [along(L.spine, t).p, along(R.spine, t + [.01, -.015, .012, -.01, .005][i]).p]);

  // leaf: smooth on one edge, fingered on the other
  const halfComb = (base, a, len, side, bend, color, n = 6) => {
    const tip = go(base, a, len), mid = spline([base, go(go(base, a, len * .5), a - side * H, len * bend), tip], false, 2);
    const smooth = [], comb = [], ribs = [];
    for (const [t, w] of [[.1, .012], [.2, .05], [.4, .115], [.6, .125], [.8, .066], [.93, .014]]) { const m = along(mid, t); smooth.push(go(m.p, m.a - side * H, len * w * s.rand(.92, 1.08))); }
    for (let i = 0; i < n; i++) {
      const t = .15 + i * .76 / n, m = along(mid, t), m2 = along(mid, t + .55 / n), l = len * .37 * Math.sin(Math.PI * (.17 + .7 * t)) * s.rand(.95, 1.05), d = m.a + side * (1.25 - t * .45), e = go(m2.p, d, l), hw = len * .12 / n;
      comb.push(go(m.p, m.a + side * 1.2, l * .3), go(go(m2.p, d, l * .62), d + side * H, hw * .85), go(go(e, d, -l * .1), d + side * H, hw * .75), e, go(go(e, d, -l * .12), d - side * H, hw * .8), go(go(m2.p, d, l * .55), d - side * H, hw * .8));
      ribs.push(spline([along(mid, t + .02).p, go(m2.p, d + side * .06, l * .45), go(m2.p, d, l * .84)], false, 2));
    }
    s.part({ outline: spline([base, ...smooth, tip, ...comb.reverse()], true, 1.5), mid, angle: along(mid, .5).a }, color, { w: 1.5, paint: { inset: 1 } });
    for (const r of ribs) s.line(r, { w: .8, noBreak: true });
    for (let i = 0; i < 11; i++) { const m = along(mid, .17 + i * .068), l = len * .1 * Math.sin(Math.PI * (.1 + .85 * (.17 + i * .068))), d = m.a - side * .95; s.line(spline([m.p, go(m.p, d, l * .6), go(m.p, d + side * .15, l)], false, 2), { w: .7, noBreak: true }); }
  };
  s.reseed(2);
  [[0, -1, Math.PI - .16, 262, .13, COOL], [1, -1, Math.PI + .22, 300, .12, GREEN], [2, -1, Math.PI + .42, 290, .1, PALE], [3, -1, Math.PI + .5, 235, .12, COOL], [4, -1, Math.PI + .62, 165, .1, GREEN],
   [0, 1, .22, 292, .16, GREEN], [1, 1, -.1, 262, .08, COOL], [2, 1, -.34, 318, .13, GREEN], [3, 1, -.52, 240, .1, PALE], [4, 1, -.6, 180, .12, COOL]].forEach(([i, sd, a, len, b, c]) => halfComb(rungs[i][sd < 0 ? 0 : 1], a, len, -sd * -1 * 1, b, c, len > 200 ? 6 : 5));

  // rungs, then the bells that hang from them, then the two stems over the rung ends
  s.reseed(3);
  const bell = (p, k, lean, col) => {
    const a = H + lean, at = (x, y) => go(go(p, a, y * k), a - H, x * k);
    const st = s.part(tube([p, at(3, 9), at(0, 20)], 4, 3), STEM, { w: 1.1 });
    s.part(spline([at(-5, 18), at(-15, 26), at(-18, 44), at(-20, 60), at(-31, 76), at(-19, 73), at(-12, 83), at(-3, 75), at(5, 84), at(13, 74), at(30, 78), at(20, 60), at(18, 44), at(15, 26), at(5, 18)], true, 1.5), col, { w: 1.5, paint: { angle: a, wet: .6 } });
    for (const x of [-10, -3, 5, 11]) s.line(spline([at(x * .6, 22), at(x * 1.1, 45), at(x * 1.4, 70)], false, 2), { w: .7, noBreak: true });
    s.line([at(0, 78), at(1, 92)], { w: 1.1, noBreak: true }); s.dots([at(1, 94)], { r: 3 * k, color: C.ochre, op: 1 });
    s.part(spline([at(-6, 16), at(-15, 34), at(-5, 27), at(0, 38), at(5, 27), at(15, 33), at(6, 16)], true, 1), GREEN, { w: 1.1 });
  };
  const rungT = rungs.map(([p, q], i) => tube([p, lerp3(p, q, .3, [6, 4, -5, 4, 3][i]), lerp3(p, q, .7, [-3, 7, 5, 3, 2][i]), q], 15 - i * 1.4, 15 - i * 1.4));
  const hang = [[[.37, 1.05, .06], [.68, .85, -.08]], [[.27, 1, .1], [.66, 1.04, -.04]], [[.32, 1.1, .05], [.72, .9, -.1]], [[.5, .95, .04]], []];
  rungT.forEach((r, i) => { hang[i].forEach(([t, k, l], j) => bell(along(r.spine, t).p, k, l, (i + j) % 2 ? shade(BLUE, .18) : BLUE)); s.part(r, STEM, { w: 1.5 }); s.hatch(r.spine, 4, { w: .6, gap: 9 }); });
  for (const st of [L, R]) { s.part(st, STEM); for (const o of [-.22, .2]) s.line(st.spine.map((p, i) => { const m = along(st.spine, Math.min(.999, i / st.spine.length)); return go(p, m.a + H, o * (26 - 11 * i / st.spine.length)); }).filter((_, i) => i % 6 === 0), { w: .6 }); }
  // root collars: a few sheathing scales over each join
  for (const [x, y, f] of [[401, 1140, 1], [609, 1140, -1]]) for (const [dx, a, l] of [[-15, UP - .32, 50], [15, UP + .3, 46], [0, UP - .05 * f, 62]]) { const p = [x + dx, y + 30], w = 17; s.part(spline([go(p, 0, -w), go(go(p, a, l * .5), a - H, w * 1.05), go(p, a, l), go(go(p, a, l * .5), a + H, w), go(p, 0, w), [p[0], p[1] + 9]], true, 1.5), mix(C.tan, C.rust, dx ? .3 : .12), { w: 1.4, paint: { angle: a } }); for (const o of [-6, 0, 6]) s.line([[p[0] + o, p[1] + 2], go([p[0] + o * .6, p[1]], a, l * .7)], { w: .6, noBreak: true }); }
  rungs.forEach(([p, q], i) => [p, q].forEach((c, j) => { const k = 20 - i * 1.8, b = blob(c, k, k * .82, { seed: 10 + i * 2 + j }); s.part(b, mix(STEM, C.olive, .45), { w: 1.5 }); s.line(spline([[c[0] - k * .5, c[1] + 2], [c[0], c[1] + k * .35], [c[0] + k * .5, c[1] + 1]], false, 2), { w: .8, noBreak: true }); s.line(spline([[c[0] - k * .5, c[1] - 6], [c[0], c[1] - 2], [c[0] + k * .5, c[1] - 7]], false, 2), { w: .7, noBreak: true }); }));

  // flower
  s.reseed(4);
  const F = [501, 330];
  const STRAP = [[0, .06], [.3, .09], [.65, .13], [.88, .12], [.97, .07], [.93, .02], [1, -.03], [.9, -.1], [.65, -.12], [.3, -.09], [0, -.06]];
  const strap = (x, a, l, c, b) => { const p = [F[0] + x, F[1] - 20], f = s.part(form(STRAP, p, go(p, a, l), { wide: 1.15, bend: b, seed: s.sd() }), c, { w: 1.5, rib: false, paint: { wet: .5 } }); for (const o of [-.045, 0, .045]) s.line(f.mid.map((q, i) => { const m = along(f.mid, Math.min(.99, i / f.mid.length)); return go(q, m.a + H, o * l * (.4 + i / f.mid.length)); }).slice(Math.floor(f.mid.length * .25), Math.floor(f.mid.length * .88)).filter((_, i) => i % 4 === 0), { w: .6, noBreak: true, color: shade(RED, -.5) }); };
  for (let i = 0; i < 9; i++) { const u = (i / 8) * 2 - 1; strap(u * 88, UP + u * .95 + s.rand(-.04, .04), 205 - Math.abs(u) * 18 + s.rand(-14, 12), shade(RED, -.12), u * .08); }
  s.at(s.z + 1); for (let i = 0; i < 24; i++) { const u = (i / 23) * 2 - 1, p = [F[0] + u * 66, F[1] - 15], e = go(p, UP + u * .55, s.rand(150, 205)); s.line(spline([p, go(p, UP + u * .4, 70), e], false, 3), { w: 1.5, noBreak: true, color: '#e0b562' }); s.dots([e, go(e, UP, 1)], { r: 4.6, gap: 1, color: '#e3b050', op: 1 }); }
  for (const i of [0, 7, 1, 6, 2, 5, 3, 4]) { const u = (i / 7) * 2 - 1; strap(u * 104, UP + u * 1.5 + s.rand(-.06, .06), 128 - Math.abs(u) * -26 + s.rand(-10, 10), i % 2 ? RED : shade(RED, .1), u * .2); }
  // scaled bowl
  const bowl = spline([[F[0] - 18, 452], [F[0] - 70, 424], [F[0] - 118, 370], [F[0] - 128, 312], [F[0] - 60, 322], [F[0], 326], [F[0] + 62, 321], [F[0] + 130, 310], [F[0] + 116, 372], [F[0] + 72, 422], [F[0] + 20, 452]], true, 2);
  s.part(bowl, GREEN);
  const half = [122, 118, 98, 66, 34];
  [318, 346, 376, 406, 432].forEach((y, r) => { const n = 7 - r, w = half[r]; for (let j = 0; j < n; j++) { const x = F[0] + (n === 1 ? 0 : (j / (n - 1) * 2 - 1) * w * (1 - .8 / n)), k = Math.min(24, w / n * 1.45), up = 34; const lean = (x - F[0]) * .1;
    s.part(spline([[x - k * .7, y + up * .5], [x - k + lean * .4, y], [x - k * .5 + lean, y - up * .55], [x + lean * 1.3, y - up * .95], [x + k * .55 + lean, y - up * .5], [x + k + lean * .4, y], [x + k * .7, y + up * .5]], true, 1.5), [GREEN, COOL, PALE][(j + r) % 3], { w: 1.3, paint: { angle: UP } }); s.line([[x, y + 8], [x + lean, y - up * .6]], { w: .7, noBreak: true }); } });
  s.part(blob([F[0], 450], 32, 17, { seed: 3 }), mix(STEM, C.olive, .45), { w: 1.6 }); s.line(spline([[478, 452], [501, 459], [524, 451]], false, 2), { w: .8 });
  return s;
};
const lerp3 = (p, q, t, dy) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t) + dy];
