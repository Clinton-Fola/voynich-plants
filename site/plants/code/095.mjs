// Ivy (Hedera helix)
//   roots   fibrous and woody at the foot, and fringes of short clinging rootlets all along the climbing stems
//   stem    woody, brown, wandering, about to grip; young ends purple-green
//   leaves  one at a time, on long stalks. On climbing stems: five-lobed, heart-shaped at the base, leathery dark green
//           with pale veins fanning from the stalk. On the flowering shoot at the top: plain, pointed ovals with no lobes
//   flower  round umbels, like small globes; each flower has five short yellow-green petals, five stamens and a domed disc
//   fruit   the same globes in purple-black berries, each with a flat round cap
//   known by the lobed leaves with pale veins, the rootlets, the globes of flowers
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const DEEP = mix(C.sapDeep, C.tealDeep, .4), GREEN = mix(C.sap, C.tealDeep, .3), FRESH = mix(C.sap, C.ochre, .15), WOOD = mix(C.tan, C.rust, .3), YOUNG = mix(C.olive, '#6d3f4c', .4), LIME = '#b9b552', DISC = '#a5933c', BERRY = '#352c42', VEIN = '#dcdcae';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 95, title: 'Ivy' });

  const placed = (c, a, L, pts) => pts.map(([x, y]) => go(go(c, a, x * L), a + Math.PI / 2, y * L));
  const pale = (pts, w) => { s.line(pts, { w: w + 1.1, noBreak: true, wob: .3 }); };
  const petiole = (from, c, bow) => { const h = Math.atan2(c[1] - from[1], c[0] - from[0]), m = go([(from[0] + c[0]) / 2, (from[1] + c[1]) / 2], h + Math.PI / 2, bow); s.part(tube([from, m, c], 6, 3.6), YOUNG, { w: 1.2 }); };

  // the climbing leaf. c = where the stalk joins, a = the way the middle lobe points
  const lobed = (c, a, L, color, light = false) => {
    const j = (v) => v * s.rand(.92, 1.08), side = (e) => { const S = j(.52), sx = j(.36), bx = j(-.2), B = j(.36); return { pts: [[-.1, .07 * e], [bx, .2 * e], [bx + .02, (B - .03) * e], [bx + .05, B * e], [.05, .355 * e], [.13, .37 * e], [sx - .06, (S - .03) * e], [sx, S * e], [sx + .03, (S - .05) * e], [.4, .3 * e], [.47, .225 * e], [.6, .21 * e], [.78, .115 * e]], tips: [[sx, S * e], [bx + .05, B * e]] }; };
    const A = side(1), B = side(-1), tip = [1, j(.03) - .03];
    const o = placed(c, a, L, [[0, 0], ...A.pts, [.96, .02], tip, [.96, -.02], ...B.pts.reverse()]);
    const lf = s.part({ outline: spline(o, true, 2), mid: [c, go(c, a, L)], angle: a }, color, { w: 1.7, rib: false, paint: { wet: .6, streak: 1.2 } });
    // pale veins, on top of the paint
    s.at(s.z + 1); const col = light ? shade(color, -.4) : VEIN, P = (x, y) => placed(c, a, L, [[x, y]])[0];
    const main = spline([c, P(.45, .012), P(.93, tip[1] * .9)], false, 2); s.line(main, { w: 2, noBreak: true, color: col, wob: .3 });
    for (const [x, y] of [...A.tips, ...B.tips]) s.line(spline([c, P(x * .5, y * .42), P(x * .9, y * .9)], false, 2), { w: 1.6, noBreak: true, color: col, wob: .3 });
    for (const [u, r] of [[.28, .16], [.44, .13], [.6, .11], [.75, .06]]) for (const e of [-1, 1]) s.line(spline([P(u, .01), P(u + r * .5, e * r * .55), P(u + r * 1.05, e * r)], false, 2), { w: 1, noBreak: true, color: col, wob: .2 });
    for (const [x, y] of [A.tips[0], B.tips[0]]) for (const [u, dx, dy] of [[.45, .13, .02], [.62, .1, .01], [.55, -.02, .1]]) s.line([P(x * u, y * u), P(x * u + dx, y * u + dy * Math.sign(y))], { w: .9, noBreak: true, color: col, wob: .2 });
  };
  // the leaf of the flowering shoot: no lobes
  const plain = (c, a, L, color) => {
    const w = s.rand(.27, .32), v = s.rand(.26, .31), o = placed(c, a, L, [[0, 0], [.02, w * .55], [.16, w * .95], [.34, w], [.55, w * .78], [.78, w * .33], [1, 0], [.78, -v * .36], [.56, -v * .8], [.34, -v], [.15, -v * .92], [.02, -v * .5]]);
    s.part({ outline: spline(o, true, 2), mid: [c, go(c, a, L)], angle: a }, color, { w: 1.6, rib: false, paint: { wet: .5 } }); s.at(s.z + 1);
    const P = (x, y) => placed(c, a, L, [[x, y]])[0]; s.line([c, P(.5, .01), P(.93, 0)], { w: 1.8, noBreak: true, color: VEIN, wob: .3 });
    for (const [x0, x1, y] of [[.01, .3, .2], [.16, .5, .18], [.36, .68, .13], [.55, .8, .07]]) for (const e of [-1, 1]) s.line(spline([P(x0, 0), P((x0 + x1) / 2 - .03, e * y * .65), P(x1, e * y)], false, 2), { w: 1, noBreak: true, color: VEIN, wob: .2 });
  };
  const leafAt = (st, u, e, len, L, turn, color, kind = lobed, light) => { const q = along(st.spine, u), h = q.a + e * turn, c = go(q.p, h, len * (kind === lobed && len > 20 ? 1.4 : 1.15)); petiole(q.p, c, -e * 6); kind(c, h + e * s.rand(-.12, .3), L, color, light); };

  const heads = (c, R, n) => { const v = []; for (let i = 0; i < n; i++) { const z = 1 - 1.4 * (i + .5) / n, r = Math.sqrt(1 - z * z), a = i * 2.4 + s.rand(-.1, .1); v.push([c[0] + Math.cos(a) * r * R, c[1] + Math.sin(a) * r * R, z, Math.atan2(Math.sin(a), Math.cos(a))]); } return v.sort((p, q) => p[2] - q[2]); };
  const umbel = (p, a, R, n, fruit) => {
    const c = go(p, a, R * .95); s.part(tube([p, go(p, a + .06, R * .5), c], 6, 5), YOUNG, { w: 1.2 });
    const v = heads(c, R, n); s.at(s.z + 1); for (const [x, y] of v) s.line([c, [lerp(c[0], x, .5) + s.rand(-1, 1), lerp(c[1], y, .5)], [x, y]], { w: 1.7, noBreak: true, color: mix(C.olive, INKY, .3) });
    s.part(blob(c, 7, 6, { seed: 3 }), YOUNG, { w: 1 });
    for (const [x, y, z, h] of v) {
      const o = [x, y];
      if (fruit) { const r = R * .235; s.part(blob(o, r, r * .96, { seed: s.sd() }), BERRY, { w: 1.4 }); const k = go(o, h, r * .42 * (1 - Math.max(0, z))); s.at(s.z + 1); s.outline(blob(k, r * .46, r * .36, { rotA: h + Math.PI / 2, seed: s.sd() }), { w: 1.1 }); s.line(spline([go(o, 3.7, r * .72), go(o, 4.1, r * .76), go(o, 4.5, r * .72)], false, 1), { w: 2.2, noBreak: true, color: '#9b8fa8' }); s.part(blob(k, 2.4, 2.4, { seed: 2 }), '#857a94', { w: .9 }); continue; }
      const r = R * .27, t = s.rand(0, 1.2); for (let i = 0; i < 5; i++) { const g = t + i * 1.2566; s.part(spline([go(o, g - .75, r * .4), go(o, g - .3, r * .82), go(o, g, r * 1.02), go(o, g + .3, r * .82), go(o, g + .75, r * .4)], true, 1.5), LIME, { w: 1, rib: false }); }
      s.at(s.z + 1); for (let i = 0; i < 5; i++) { const g = t + .63 + i * 1.2566; s.line([go(o, g, r * .3), go(o, g, r * .98)], { w: 1, noBreak: true }); s.dots([go(o, g, r * 1.02)], { r: 2.5, color: '#8a5a22', op: 1 }); }
      s.part(blob(o, r * .42, r * .4, { seed: s.sd() }), DISC, { w: 1.1 }); s.dots([o], { r: 1.4 });
    }
  };
  const INKY = '#2b211c';

  // short clinging rootlets, in brushes along one side of a stem
  const cling = (st, u0, u1, side, hw) => { for (let u = u0; u < u1; u += .0085) { const q = along(st.spine, u), h = q.a + side * (Math.PI / 2 + s.rand(-.35, .35)), b = go(q.p, q.a + side * Math.PI / 2, hw), l = s.rand(10, 21); s.line(spline([b, go(b, h, l * .55), go(b, h + s.rand(-.4, .4), l)], false, 1), { w: 1.2, noBreak: true, color: '#6b4a30' }); } };

  // ---- roots
  s.reseed(2);
  for (const [x, y, b] of [[200, 1318, 16], [286, 1348, -12], [372, 1366, 12], [448, 1352, -8], [508, 1376, 12], [590, 1356, -12], [672, 1340, 14], [752, 1306, -14]]) { const r = s.part(root([[470 + (x - 470) * .1, 1218], [470 + (x - 470) * .45, 1256 + b], [470 + (x - 470) * .8, y - 34 - b], [x, y]], 17, 1.3), C.tan, { w: 1.3 }); s.hatch(r.spine.slice(0, -20), 4, { w: .6, gap: 7 }); for (const u of [.5, .72]) { const q = along(r.spine, u), e = s.rand(0, 1) < .5 ? 1 : -1; s.line(spline([q.p, go(q.p, q.a + e * .8, 20), go(q.p, q.a + e * .4, 42)], false, 2), { w: 1, noBreak: true }); } }

  // ---- stems
  const M = tube([[470, 1222], [436, 1080], [530, 920], [446, 740], [540, 560], [488, 400], [530, 262]], 27, 8);
  const at = (t, u) => along(t.spine, u).p;
  const Lf = tube([at(M, .17), [340, 1010], [215, 905], [205, 760], [262, 640]], 17, 5), Rt = tube([at(M, .38), [650, 850], [780, 790], [822, 660], [772, 520]], 17, 5), G = tube([at(M, .05), [620, 1165], [770, 1190], [905, 1120]], 15, 5);
  const T1 = tube([at(M, .87), [420, 330], [372, 250]], 8, 6), T2 = tube([at(M, .82), [630, 415], [728, 345]], 8, 6);

  s.reseed(7); s.at(s.z + 1);
  cling(M, .1, .3, -1, 11); cling(M, .36, .56, 1, 10); cling(M, .6, .74, -1, 8); cling(Lf, .3, .62, -1, 6); cling(Rt, .3, .6, 1, 6); cling(G, .3, .75, 1, 6);

  // ---- leaves
  s.reseed(13);
  leafAt(G, .97, -.3, 14, 74, .5, FRESH, lobed, true); leafAt(G, .72, -1, 40, 108, 1.2, GREEN); leafAt(G, .42, -1, 36, 118, 1.25, DEEP); 
  leafAt(Lf, .97, 1, 14, 66, .1, FRESH, lobed, true); leafAt(Lf, .82, -1, 34, 84, 1.2, FRESH); leafAt(Lf, .72, 1, 22, 80, .85, GREEN); leafAt(Lf, .56, -1, 30, 116, 1.1, DEEP); leafAt(Lf, .36, 1, 40, 120, 1.2, GREEN); leafAt(Lf, .3, -1, 46, 128, 1.35, DEEP);
  leafAt(Rt, .97, -1, 14, 66, .1, FRESH, lobed, true); leafAt(Rt, .84, 1, 34, 86, 1.2, FRESH); leafAt(Rt, .72, -1, 36, 98, 1.25, GREEN); leafAt(Rt, .56, 1, 34, 116, 1.05, DEEP); leafAt(Rt, .4, -1, 40, 116, 1.15, GREEN); leafAt(Rt, .3, 1, 44, 122, 1.2, DEEP);
  leafAt(M, .13, 1, 40, 108, 1.2, DEEP); leafAt(M, .3, 1, 34, 112, 1.1, GREEN);
  leafAt(M, .5, -1, 36, 112, 1.25, DEEP); leafAt(M, .58, 1, 40, 120, 1.15, GREEN); leafAt(M, .68, -1, 36, 104, 1.15, GREEN);
  leafAt(M, .76, 1, 30, 112, 1.2, GREEN, plain); leafAt(M, .8, -1, 28, 108, 1.35, DEEP, plain); leafAt(T2, .5, 1, 22, 98, 1.1, DEEP, plain); leafAt(T1, .5, -1, 22, 98, 1.1, GREEN, plain); leafAt(M, .93, 1, 20, 84, .95, FRESH, plain); leafAt(M, .93, -1, 18, 78, 1, GREEN, plain);

  for (const [t, c, h] of [[G, YOUNG, 4], [Lf, YOUNG, 5], [Rt, YOUNG, 5], [T1, YOUNG, 2], [T2, YOUNG, 2], [M, WOOD, 8]]) { s.part(t, c, { w: 1.6 }); s.hatch(t.spine, h, { w: .7, gap: 8, len: 1.3 }); }
  s.part(blob([469, 1222], 38, 19, { seed: 6, lumps: 6, lumpAmp: .1 }), WOOD, { w: 1.6 }); s.hatch([[442, 1222], [496, 1222]], 8, { w: .8, gap: 7 });

  // ---- flowers and berries
  s.reseed(40);
  const end = (t) => [t.spine.at(-1), along(t.spine, .97).a];
  umbel(...end(T1), 70, 25, true); umbel(...end(T2), 68, 22); umbel(...end(M), 84, 27);
  return s;
};
