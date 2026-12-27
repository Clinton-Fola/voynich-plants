// Tierwell (invented). A plant that stands like a fountain.
//   roots    a swollen stock on three legs, each ending in a clawed foot with root hairs at the toes
//   stem     thick, ribbed, rising through the middle of each leaf
//   leaves   three round dishes held level, the stem through their centres; blue inside, green and ribbed beneath, scalloped lip
//   fruit    strings of round seeds that drip from the lip of one dish into the next, small at the top and fat at the end
//   flower   long red tongues that arch up and fall over like water, round a gold spike
//   strange  the fountain, and the feet
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';
const IN = '#4c83a0', DEEP = '#2f5a80', UNDER = mix(C.sap, C.teal, .35), STEM = mix(C.sap, C.olive, .45), RED = '#bb422c', GOLD = '#cf9a33', FOOT = '#a87443';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 38, title: 'Tierwell' });
  const D = [{ c: [496, 960], rx: 352, ry: 92, r: -.035, deep: 128 }, { c: [514, 690], rx: 262, ry: 70, r: .05, deep: 100 }, { c: [492, 462], rx: 172, ry: 47, r: -.06, deep: 76 }];
  const E = (d, u, k = 1) => { const x = Math.cos(u) * d.rx * k, y = Math.sin(u) * d.ry * k; return [d.c[0] + x * Math.cos(d.r) - y * Math.sin(d.r), d.c[1] + x * Math.sin(d.r) + y * Math.cos(d.r)]; };

  // ---- the feet
  const foot = (path, w0, w1, dir) => {
    const e = path.at(-1);
    for (let i = 0; i < 4; i++) { const p = [e[0] + dir * 14 + (i - 1.5) * 15, e[1] + 8], l = s.rand(58, 84); s.line(spline([p, [p[0] + dir * 8 + s.rand(-8, 8), p[1] + l * .5], [p[0] + dir * 20 + (i - 1.5) * 9 + s.rand(-8, 8), p[1] + l]], false, 2), { w: 1.7, noBreak: true }); }
    const leg = s.part(tube(path, w0, w1), FOOT, { w: 1.7 }); s.hatch(leg.spine, w1 * .3, { w: .7, gap: 7 });
    for (let i = -1; i <= 1; i++) { const h = Math.PI / 2 - dir * .75 + i * .52, b = [e[0] + i * 11, e[1] - 6], t = go(b, h, 66 - Math.abs(i) * 6);
      s.part(form([[0, .24], [.35, .34], [.8, .27], [1, 0], [.8, -.27], [.35, -.32], [0, -.24]], b, t, { seed: s.sd() }), i ? FOOT : shade(FOOT, .08), { w: 1.5, rib: false });
      const cl = go(b, h, 55 - Math.abs(i) * 5); s.part(form([[0, .22], [.4, .2], [1, .12], [.5, -.14], [0, -.22]], cl, go(cl, h + dir * .15, 34), { seed: s.sd() }), '#5a3626', { w: 1.2, rib: false });
      s.line([go(b, h - .3, 32), go(b, h, 36), go(b, h + .28, 32)], { w: .8, noBreak: true }); }
  };
  foot([[500, 1180], [498, 1235], [506, 1290]], 44, 26, .05);
  foot([[478, 1178], [402, 1192], [352, 1230], [336, 1290]], 48, 24, -1);
  foot([[522, 1178], [604, 1194], [662, 1226], [684, 1282]], 48, 24, 1);
  s.reseed(2);
  s.part(tube([[500, 1190], [493, 1120], [498, 1030]], 58, 34), STEM, { w: 1.8 }); for (const x of [-13, -4, 5, 13]) s.line(spline([[498 + x * 1.5, 1170], [494 + x, 1110], [498 + x * .8, 1070]], false, 2), { w: .8 });
  const stock = blob([500, 1184], 70, 46, { seed: 6, lumps: 5, lumpAmp: .06 }); s.part(stock, FOOT, { w: 1.9, paint: { wet: .6 } });
  for (let i = 0; i < 4; i++) { const y = 1160 + i * 15, h = 60 * Math.sqrt(Math.max(.1, 1 - Math.pow((y - 1184) / 44, 2))); s.line(spline([[500 - h, y - 4], [500, y + 6], [500 + h, y - 5]], false, 3), { w: .9 }); }
  s.dots(spline([[448, 1187], [500, 1198], [552, 1186]], false, 3), { r: 1.6, gap: 10 });

  // a dish: ribbed underside, then the blue inside with its veins, then the lip
  const dish = (d, n, seed, w0) => {
    s.reseed(seed);
    const low = [d.c[0], d.c[1] + d.deep], bow = [];
    bow.push(E(d, Math.PI, .985)); for (const [k, y] of [[.86, .5], [.5, .83], [.13, 1]]) bow.push([low[0] - d.rx * k, d.c[1] + d.deep * y]); for (const [k, y] of [[.13, 1], [.52, .84], [.87, .5]]) bow.push([low[0] + d.rx * k, d.c[1] + d.deep * y]); bow.push(E(d, 0, .985)); bow.push(E(d, -.8, .8), E(d, -2.3, .8));
    s.part({ outline: spline(bow, true, 2), angle: 0 }, UNDER, { w: 1.8, rib: false, paint: { wet: .6 } });
    for (let i = 0; i <= 14; i++) { const u = Math.PI * (.03 + .94 * i / 14), a = E(d, u, .98), k = Math.cos(u); s.line(spline([[low[0] + k * d.rx * .12, low[1] - 3], [low[0] + k * d.rx * .72, d.c[1] + d.deep * (.42 + .38 * (1 - Math.abs(k)))], a], false, 2), { w: .9, noBreak: true }); }
    const rim = []; for (let i = 0; i < n; i++) { const u = i / n * Math.PI * 2; rim.push(E(d, u, s.rand(.985, 1.015)), E(d, u + Math.PI / n, s.rand(1.05, 1.085))); }
    const o = spline(rim, true, 2);
    s.part({ outline: o, angle: d.r }, IN, { w: 1.9, rib: false, paint: { wet: .5, inset: 4 } });
    const pool = []; for (let i = 0; i < 24; i++) pool.push(E(d, i / 24 * Math.PI * 2, .5 + (i % 2 ? .035 : -.02))); s.paint(spline(pool, true, 2), DEEP, { angle: 0, wet: .7 });
    s.at(s.z + 1);
    for (let i = 0; i < n; i++) { const u = (i + .5) / n * Math.PI * 2, e = s.rand(.9, .97); s.line(spline([E(d, u, .14), E(d, u + .03, .5), E(d, u, e)], false, 2), { w: .9, noBreak: true });
      for (const sd of [-1, 1]) s.line([E(d, u + .012, .66), E(d, u + sd * 1.9 / n, .86)], { w: .6, noBreak: true }); }
    for (const [k, a, b] of [[.3, .3, 2.8], [.42, 3.5, 5.6], [.4, .6, 1.9]]) { const r = []; for (let i = 0; i <= 14; i++) r.push(E(d, a + (b - a) * i / 14, k)); s.line(r, { w: 1.4, noBreak: true, color: '#cfe0dd' }); }
  };
  // strings of seeds from a lip down to y
  const drip = (d, u, y, big) => {
    const p = E(d, u, 1.03), out = Math.sign(Math.cos(u)), x = p[0] + out * s.rand(4, 12), path = spline([p, [x, p[1] + 14], [x + s.rand(-4, 4), (p[1] + y) / 2], [x + s.rand(-7, 7), y]], false, 2);
    s.at(s.z + 1); s.line(path, { w: 1.3, noBreak: true });
    let t = 16 / (y - p[1]); while (t < 1) { const r = big * (.36 + .64 * t), q = along(path, t).p; s.part(blob(q, r, r * 1.08, { seed: s.sd() }), t > .84 ? RED : t > .5 ? mix(RED, GOLD, .5) : GOLD, { w: 1.2, paint: { inset: .6 } }); if (r > 6) s.line([[q[0] - r * .4, q[1] - r * .35], [q[0] - r * .5, q[1] + r * .2]], { w: 1.1, noBreak: true, color: '#f6e7c8' }); t += (r * 2.1 + 3) / (y - p[1]); }
  };
  const seg = (a, b, w0, w1) => { const m = [(a[0] + b[0]) / 2 + 7, (a[1] + b[1]) / 2]; s.part(blob([a[0], a[1] + 2], w0 * .95, w0 * .4, { seed: 5 }), shade(STEM, -.16), { w: 1.4 }); const t = s.part(tube([a, m, b], w0, w1), STEM, { w: 1.7 }); for (const x of [-.25, .02, .27]) s.line(t.spine.map(([X, Y]) => [X + x * w0, Y]), { w: .7 }); };

  dish(D[0], 22, 11, 34); seg(D[0].c, [514, 786], 32, 27);
  dish(D[1], 18, 12, 27); s.reseed(21);
  for (const [u, y] of [[3.02, 946], [2.5, 975], [2.08, 996], [1.32, 1000], [.86, 985], [.42, 968], [.06, 940]]) drip(D[1], u, y + s.rand(-8, 8), 13);
  seg(D[1].c, [492, 536], 26, 22);
  dish(D[2], 14, 13, 22); s.reseed(22);
  for (const [u, y] of [[3.0, 684], [2.35, 712], [1.85, 724], [1.1, 722], [.62, 708], [.1, 676]]) drip(D[2], u, y + s.rand(-6, 6), 10.5);
  s.reseed(23);
  for (const [u, y] of [[2.98, 1150], [2.5, 1112], [.72, 1104], [.12, 1158]]) drip(D[0], u, y, 14);
  s.reseed(24); seg(D[2].c, [500, 330], 22, 20);

  // ---- the flower: tongues that rise and spill over
  s.reseed(31);
  const F = [500, 326];
  const tongue = (dx, rise, fall, w, col, under) => {
    const e = [F[0] + dx, F[1] - rise + fall], path = spline([F, [F[0] + dx * .28, F[1] - rise * .72], [F[0] + dx * .66, F[1] - rise], [F[0] + dx * .95, F[1] - rise * .72 + fall * .25], e], false, 2), l = [], r = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, q = along(path, Math.min(t, .995)), h = w * (.3 + .7 * Math.sin(Math.PI * Math.min(1, .12 + t * .78))) * (t > .93 ? .55 : 1); l.push(go(q.p, q.a - Math.PI / 2, h)); r.push(go(q.p, q.a + Math.PI / 2, h * s.rand(.92, 1.06))); }
    s.part({ outline: spline([...l, go(e, along(path, .98).a, w * .9), ...r.reverse()], true, 1.5), mid: path, angle: Math.atan2(-rise, dx) }, col, { w: 1.6, rib: false, paint: { wet: .6 } });
    for (const k of [-.45, 0, .45]) { const q = []; for (let i = 1; i <= 10; i++) { const a = along(path, .06 + i * .083); q.push(go(a.p, a.a + Math.PI / 2, k * w * Math.sin(Math.PI * Math.min(1, .12 + i * .078)))); } s.line(q, { w: .75, noBreak: true, color: shade(RED, -.5) }); }
  };
  tongue(-128, 232, 92, 20, shade(RED, -.18)); tongue(122, 246, 84, 20, shade(RED, -.18));
  tongue(-225, 190, 196, 21, RED); tongue(236, 196, 178, 21, RED);
  const spike = tube([F, [497, 230], [503, 106]], 34, 12); s.part(spike, GOLD, { w: 1.6 }); s.part(blob([503, 104], 9, 13, { seed: 2 }), GOLD, { w: 1.4 });
  for (let i = 1; i < 15; i++) { const q = along(spike.spine, i / 15), h = 15 - i * .75; s.line(spline([[q.p[0] - h, q.p[1] - 3], [q.p[0], q.p[1] + 5], [q.p[0] + h, q.p[1] - 4]], false, 2), { w: .9, noBreak: true }); s.dots([[q.p[0] + (i % 2 ? 5 : -4), q.p[1] - 4]], { r: 1.7 }); }
  tongue(-168, 142, 146, 21, mix(RED, GOLD, .16)); tongue(172, 146, 158, 21, mix(RED, GOLD, .12)); tongue(-92, 88, 112, 18, RED); tongue(88, 94, 104, 18, RED);
  for (const [a, l] of [[-2.7, 44], [-.45, 46], [2.5, 38], [.7, 40], [1.6, 34]]) s.part(form([[0, .2], [.4, .32], [1, 0], [.4, -.32], [0, -.2]], [F[0], F[1] + 6], go([F[0], F[1] + 6], a, l), { seed: s.sd() }), UNDER, { w: 1.4 });
  return s;
};
