// Chinese hibiscus (Hibiscus rosa-sinensis)
//   roots    woody tap root with spreading side roots
//   stem     a shrub: brown, woody, branching, green toward the tips
//   leaves   alternate, stalked, glossy; egg-shaped, pointed, coarse teeth above a smooth lower third; 3 veins from the base
//   flower   single at the branch tips, very large; 5 broad overlapping petals, ruffled, dark red eye
//   middle   one long column sticking out past the petals, stamens along its outer half, 5 round stigma pads at the end
//   calyx    green, 5-toothed tube, with a ring of 6 to 9 narrow bracts under it
//   buds     pointed, petals rolled in a spiral
//   known by the long column, the five overlapping petals, the toothed glossy leaf
import { Sheet, C, tube, root, blob, spline, along, dist, mix, shade } from 'voynich-plants';

const RED = '#c5452f', EYE = '#7c2027', PINK = '#d98a72', YEL = '#d9a53a', BARK = mix(C.tan, C.rust, .25);
const GREEN = mix(C.sap, C.olive, .2), DEEP = mix(C.sapDeep, C.olive, .15), BLUE = mix(C.teal, C.olive, .25), PALE = mix(C.sap, '#d9d3b9', .4);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 31, title: 'Hibiscus' });

  // egg-shaped leaf on a stalk: smooth near the base, coarse forward-pointing teeth above
  const leaf = (p, a, L, { wide = .33, bend = .1, color = GREEN, teeth = 7, stalk = .2 } = {}) => {
    const k = go(p, a - bend, L * stalk);
    s.part(tube([p, go(p, a - bend * 2.5, L * stalk * .5), k], 5, 4), PALE, { w: 1.2 });
    const tip = go(k, a + bend, L), m = go(go(k, a, L * .5), a - Math.PI / 2, L * bend * .8), mid = spline([k, m, tip], false, 2);
    const half = (t) => L * wide * Math.pow(Math.sin(Math.PI * Math.pow(t, .68)), 1.08);
    const edge = (side) => {
      const w = s.rand(.9, 1.1), pts = [], at = (t, d) => { const q = along(mid, t); return go(q.p, q.a + side * Math.PI / 2, d); };
      for (const t of [.02, .07, .15, .24]) pts.push(at(t, half(t) * w));
      for (let i = 0; i < teeth; i++) { const t0 = .27 + i * .6 / teeth, d = .6 / teeth, f = Math.min(1, .45 + i * .3) * (i > teeth - 2 ? .6 : 1); pts.push(at(t0 + d * .72, half(t0 + d * .6) * w + L * .026 * f * s.rand(.7, 1.2)), at(t0 + d * .86, half(t0 + d) * w - L * .006 * f)); }
      return pts;
    };
    const outline = spline([k, ...edge(1), tip, ...edge(-1).reverse()], true, 1.5);
    s.part({ outline, mid, angle: a }, color, { w: 1.5, paint: { inset: 1, wander: 1.6, wet: .5 } });
    for (const side of [-1, 1]) for (const [t, r] of [[.015, .5], [.2, .55], [.36, .6], [.51, .64], [.64, .6]]) {
      const q = along(mid, t), e = Math.min(.95, t + (t < .1 ? .36 : .17)), z = along(mid, e), end = go(z.p, z.a + side * Math.PI / 2, half(e) * (r + .24)), h = along(mid, (t + e) / 2 - .02), c = go(h.p, h.a + side * Math.PI / 2, half(e) * .5);
      const v = spline([q.p, c, end], false, 2); s.line(v, { w: .8, noBreak: true });
      if (t > .1) { const b = along(v, .55); s.line([b.p, go(b.p, b.a - side * .75, L * .055)], { w: .5, noBreak: true }); }
    }
  };

  // a broad petal, ruffled rim, thin fanning veins. T maps flat flower points onto the tilted flower
  const petal = (c, a, R, wide, T = (p) => p, color = RED, eye = true) => {
    const rim = [], ph = s.rand(0, 6); for (let i = 0; i <= 18; i++) { const u = i / 9 - 1; rim.push(go(c, a + u * wide, R * (1 - .24 * Math.pow(Math.abs(u), 2.6)) * (1 + .03 * Math.sin(i * 1.75 + ph) + s.rand(-.012, .012)))); }
    const o = spline([c, go(c, a - wide * .98, R * .36), ...rim, go(c, a + wide * .98, R * .36)].map(T), true, 2), A = Math.atan2(T(go(c, a, R))[1] - T(c)[1], T(go(c, a, R))[0] - T(c)[0]);
    s.part(o, color, { w: 1.7, paint: { angle: A, streak: 1.1, wet: .5, wander: 2.2 } });
    if (eye) s.paint(spline([go(c, a - wide * .7, R * .06), go(c, a - wide * .62, R * .3), go(c, a - wide * .3, R * .38), go(c, a, R * .42), go(c, a + wide * .3, R * .38), go(c, a + wide * .62, R * .3), go(c, a + wide * .7, R * .06)].map(T), true, 2), EYE, { angle: A, wet: .5, wander: 2 });
    for (let i = 0; i < 9; i++) {
      const u = (i / 4 - 1) * .84, l = s.rand(.74, .88) * (1 - .1 * u * u), j = s.rand(-.03, .03), v = spline([go(c, a + u * wide * .6, R * .16), go(c, a + u * wide * .84 + j, R * .5), go(c, a + u * wide, R * l)].map(T), false, 2);
      s.line(v, { w: .7, noBreak: true, color: shade(color, -.5) });
      if (i % 2) { const b = along(v, .6); s.line([b.p, go(b.p, b.a + (u < 0 ? -.35 : .35), R * .16)], { w: .5, noBreak: true, color: shade(color, -.45) }); }
    }
  };

  // the column: a tube with stamens on its outer half and five stigma pads
  const column = (pts, k = 1) => {
    s.at(s.z + 1);
    const sp = spline(pts, false, 2), st = [];
    for (let i = 0; i < 34; i++) { const t = .42 + i / 34 * .5, q = along(sp, t), sd = i % 2 ? 1 : -1, a = q.a + sd * s.rand(.75, 1.5), e = go(q.p, a, s.rand(17, 30) * k); s.line([q.p, go(q.p, a - sd * .15, 10 * k), e], { w: .8, noBreak: true, color: EYE }); st.push(e); }
    s.paint(blob(sp[0], 13 * k, 13 * k, { seed: 3 }), EYE, { wet: .5 }); s.part(tube(pts, 11 * k, 6 * k), PINK, { w: 1.4 });
    s.at(s.z + 1);
    for (const e of st) s.part(blob(e, 4.6 * k, 3.7 * k, { seed: Math.round(s.rand(1, 99)) }), YEL, { w: .9, paint: { inset: 0, wander: .3, dry: 0 } });
    const q = along(sp, 1);
    for (const u of [-1, 1, -.5, .5, 0]) { const e = go(q.p, q.a + u * .95, (25 + 5 * (1 - Math.abs(u))) * k); s.line([q.p, e], { w: 1.4, noBreak: true, color: EYE }); s.part(blob(e, 6 * k, 5.4 * k, { seed: 4 + u * 2 }), EYE, { w: 1, paint: { inset: 0, wander: .3, dry: 0 } }); }
  };

  // calyx: a five-toothed cup over a ring of narrow bracts. three teeth show from the side
  const calyx = (p, a, k) => {
    const at = (x, y) => go(go(p, a, x * k), a + Math.PI / 2, y * k);
    s.part(spline([at(0, -7), at(14, -17), at(38, -20), at(66, -27), at(50, -10), at(74, 1), at(50, 11), at(65, 27), at(38, 20), at(14, 17), at(0, 7)], true, 1.5), PALE, { w: 1.5, paint: { angle: a } });
    for (const y of [-14, -5, 5, 14]) s.line(spline([at(6, y * .5), at(28, y), at(46, y * 1.15)], false, 2), { w: .6, noBreak: true });
    for (const y of [-34, 33, -19, 20, 1]) s.part(spline([at(-2, y * .1 - 3), at(16, y * .7 - 3), at(34 - Math.abs(y) * .15, y), at(14, y * .6 + 4), at(-2, y * .1 + 3)], true, 1), GREEN, { w: 1.1 });
  };

  // a pointed bud, petals wound round each other
  const bud = (p, a, k, open = 1) => {
    const at = (x, y) => go(go(p, a, x * k), a + Math.PI / 2, y * k), L = 66 + 74 * open;
    s.part(spline([at(30, -14), at(56, -23), ...(open > .6 ? [at(L * .72, -20)] : []), at(L, -3), at(L + 5, 3), ...(open > .6 ? [at(L * .74, 20)] : []), at(56, 21), at(30, 14)], true, 1.5), RED, { w: 1.6, paint: { angle: a, wet: .6 } });
    for (const [x, y] of [[46, 0], [66, .1], [86, .2]]) if (x < L * .8 && open > .6) s.line(spline([at(x, 21), at(x + 14, 9), at(x + 32, -5), at(Math.min(L - 4, x + 52), -11 + x * .05)], false, 2), { w: 1, noBreak: true });
    calyx(p, a, k);
  };

  const twig = (pts, w0, w1, color, marks) => { const t = s.part(tube(pts, w0, w1), color, { w: 1.6 }); if (marks) s.hatch(t.spine, w0 / 2 - 1, { len: 1.4, w: .7 }); return t; };
  const lf = (st, t, da, L, o) => { const q = along(st.spine, t); leaf(q.p, da, L, o); };

  // ---- roots
  for (const [pts, w] of [[[[492, 1180], [420, 1212], [340, 1214], [262, 1262]], 17], [[[508, 1180], [590, 1206], [668, 1204], [752, 1250]], 16], [[[494, 1200], [440, 1258], [390, 1284], [366, 1338]], 13], [[[508, 1200], [560, 1252], [604, 1290], [612, 1346]], 13], [[[430, 1212], [398, 1240], [340, 1262]], 6], [[[612, 1206], [650, 1236], [700, 1290]], 6]]) { const r = s.part(root(pts, w, 1.2), BARK, { w: 1.3 }); if (w > 8) s.hatch(r.spine.slice(0, -40), w / 3, { w: .7, gap: 6 }); }

  // ---- each branch goes on after its own leaves, so it covers where they start
  const F = [548, 318], WOOD = mix(BARK, GREEN, .35);
  // stem and tap root are one piece, so no line crosses where they meet
  const main = tube([[500, 1186], [484, 1040], [510, 880], [494, 700], [524, 520], F], 32, 11), tap = tube([[500, 1186], [507, 1236], [490, 1300], [502, 1372]], 32, 2);
  const lbp = [[494, 960], [420, 880], [330, 800], [276, 690], [262, 628]], rbp = [[508, 860], [590, 780], [690, 725], [768, 655], [806, 570]], lt = tube(lbp, 17, 9), rt = tube(rbp, 16, 8);
  lf(lt, .28, 2.4, 185, { color: BLUE, bend: -.12 }); lf(lt, .6, 2.95, 160, { color: GREEN, bend: .14 }); lf(lt, .7, -.2, 122, { color: DEEP, bend: -.1 }); lf(lt, .87, 2.85, 118, { color: BLUE, wide: .3 });
  const lb = twig(lbp, 17, 9, WOOD, true);
  lf(rt, .3, .85, 190, { color: BLUE, bend: .12 }); lf(rt, .74, -.08, 160, { color: DEEP, bend: .1 });
  const bt = twig([[690, 725], [776, 778], [866, 786]], 9, 6, GREEN), rb = twig(rbp, 16, 8, WOOD, true);
  lf(main, .14, 2.95, 225, { color: GREEN, bend: .14 }); lf(main, .24, .12, 235, { color: DEEP, bend: -.14 });
  lf(main, .6, -.45, 170, { color: GREEN, bend: -.1 }); lf(main, .71, 3.12, 165, { color: PALE, bend: .12, wide: .3 });
  s.part({ outline: [...main.left, ...[...main.right].reverse(), ...tap.left.slice(2), ...[...tap.right].reverse().slice(0, -2)], angle: UP }, BARK, { w: 1.6 });
  s.hatch(main.spine, 14, { len: 1.4, w: .7 }); s.hatch(tap.spine.slice(0, -30), 9, { w: .8, gap: 6 });
  for (const t of [.2, .46]) { const q = along(main.spine, t); s.line(spline([go(q.p, 2.6, 8), go(q.p, UP, 7), go(q.p, .5, 8), go(q.p, 1.57, 6)], true, 1), { w: 1.1 }); }

  // ---- buds
  bud(rb.spine.at(-1), -1.2, .95, 1); bud(bt.spine.at(-1), -.45, .72, .5);

  // ---- the flower seen from the side
  { const p = lb.spine.at(-1), a = UP - .3, c = go(p, a, 30);
    petal(c, a - .42, 212, .4, undefined, mix(RED, EYE, .25), false); petal(c, a + .45, 208, .4, undefined, mix(RED, EYE, .25), false);
    column([go(c, a, 90), go(c, a - .04, 170), go(c, a + .06, 268)], .8);
    s.at(s.z + 1); petal(c, a - .72, 200, .36, undefined, RED, false); petal(c, a + .76, 196, .36, undefined, RED, false); petal(c, a + .04, 172, .42, undefined, RED, false);
    calyx(p, a, 1); }

  // ---- the big flower, tipped to look up and to the right
  { const d = -.75, T = (p) => { const x = p[0] - F[0], y = p[1] - F[1], u = x * Math.cos(d) + y * Math.sin(d), v = -x * Math.sin(d) + y * Math.cos(d), q = u * .84; return [F[0] + q * Math.cos(d) - v * Math.sin(d), F[1] + q * Math.sin(d) + v * Math.cos(d)]; };
    [0, 1, 2, 3, 4].forEach((i) => petal(F, UP - .25 + i * Math.PI * 2 / 5 * 2 + s.rand(-.05, .05), 236 * s.rand(.95, 1.04), .78, T));
    column([F, go(F, d + .22, 90), go(F, d + .1, 170), go(F, d - .08, 246)], 1.15); }
  return s;
};
