// Radish (Raphanus sativus), pulled up in flower.
//   roots      a round, swollen red root, paler toward the bottom, ending in a thin white tail with fine side roots
//   stem       one upright, branching flower stem from the middle of the leaves, with stiff scattered hairs
//   leaves     a ring at the top of the root: one big rounded end lobe and pairs of smaller lobes shrinking down the stalk, toothed,
//              rough with short hairs, pink midrib. The few leaves on the stem are small and hardly lobed
//   flower     four petals in a cross, narrow at the base and broad at the end, pale pink-violet; four sepals, six stamens
//   buds       clustered at the top of each branch, above the open flowers
//   fruit      fat spongy pods with a long pointed beak, lower on the branches
//   recognise  the red root with its white tail, the lobed leaves, the four-petalled flowers and beaked pods
import { Sheet, C, tube, root, form, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .15), BLUEG = mix(C.sap, C.teal, .45), PALE = mix(C.sap, '#c9c78c', .35), STEM = mix(C.sap, C.olive, .3), RED = '#b5303f', PINK = '#c98ba6', RIB = '#b3566a', WHITE = '#ece2cf';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 55, title: 'Radish' });

  // a lobed leaf along a curve: n pairs of small lobes, then the big rounded end
  const lobed = (pts, { n = 4, wide = .2, color = GREEN } = {}) => {
    const mid = spline(pts, false, 2); let L = 0; for (let i = 1; i < mid.length; i++) L += Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]);
    const T0 = .2, T1 = .62, step = (T1 - T0) / n, veins = [], W = L * wide;
    const off = (t, d, w, f = 0) => { const at = along(mid, Math.min(.999, t)); return go(go(at.p, at.a + d * 1.57, w), at.a, f); };
    const side = (d) => { const o = [off(.01, d, 8), off(T0 - .05, d, 6)];
      for (let i = 0; i < n; i++) { const g = (i + 1) / n, w = W * (.2 + .42 * g) * s.rand(.88, 1.1), t = T0 + step * (i + .32) + d * .008, h = step * L;
        o.push(off(t - step * .28, d, 6), off(t - step * .2, d, w * .6, 0), off(t, d, w * .97, 0), off(t + step * .16, d, w, h * .06), off(t + step * .3, d, w * .7, h * .06), off(t + step * .4, d, 7 + 5 * g)); veins.push([along(mid, t - step * .12).p, off(t + step * .06, d, w * .82)]); }
      const E = [[.64, .66], [.655, .86], [.69, .84], [.71, .98], [.745, .94], [.77, 1.02], [.81, .92], [.835, .94], [.87, .77], [.9, .74], [.93, .52], [.965, .4]];
      for (const [t, w] of E) o.push(off(t + s.rand(-.004, .004), d, W * w * s.rand(.96, 1.04)));
      for (const [a, b, w] of [[.64, .7, .8], [.7, .78, .82], [.78, .86, .68], [.86, .93, .42]]) veins.push([along(mid, a).p, off(b, d, W * w)]);
      return o; };
    const o = spline([...side(1), mid.at(-1), ...side(-1).reverse()], true, 2);
    s.part({ outline: o, mid, angle: along(mid, .6).a }, color, { w: 1.6, rib: false, paint: { streak: 1.3, wet: .45 } });
    const rib = tube(mid.filter((_, i) => i % 12 === 0).slice(0, Math.floor(mid.length / 12 * .72)), 13, 4); s.paint([...rib.left, ...[...rib.right].reverse()], RIB, { angle: along(mid, .3).a, wet: .2 }); s.at(s.z + 1);
    s.line(rib.left, { w: 1, noBreak: true }); s.line(rib.right, { w: 1, noBreak: true }); s.line(mid.slice(Math.floor(mid.length * .48), -5), { w: 1.2, noBreak: true });
    for (const [a, b] of veins) { const h = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = spline([a, go(go(a, h, l * .5), along(mid, .7).a + Math.PI, l * .06), b], false, 2); s.line(v, { w: .9, noBreak: true }); if (l > W * .4) for (const t of [.45, .7]) for (const d of [-1, 1]) { const q = along(v, t); s.line(spline([q.p, go(q.p, q.a + d * .8, l * .1), go(q.p, q.a + d * .55, l * .2)], false, 2), { w: .5, noBreak: true }); } }
    for (let i = 0; i < 44; i++) { const t = s.rand(.68, .92), d = i % 2 ? 1 : -1, q = off(t, d, W * s.rand(.1, .7) * Math.min(1, (1 - t) * 5)), h = along(mid, t).a + d * .4; s.line([q, go(q, h, 5)], { w: .5, noBreak: true, wob: 0 }); }
  };

  const hairs = (t, w0, w1, gap = 17) => { const n = Math.floor(t.spine.length * 2 / gap); for (let i = 1; i < n; i++) { const u = (i + s.rand(-.4, .4)) / n, d = s.rand(0, 1) < .5 ? -1 : 1, at = along(t.spine, u), h = lerp(w0, w1, u) / 2; s.line([go(at.p, at.a + d * 1.57, h), go(at.p, at.a + d * s.rand(1.3, 1.9), h + 7)], { w: .6, noBreak: true, wob: .1 }); } };

  const PETAL = [[0, .04], [.28, .05], [.45, .13], [.66, .29], [.87, .33], [.99, .19], [.96, .01], [1, -.17], [.88, -.32], [.65, -.28], [.45, -.13], [.28, -.05], [0, -.04]];
  const petal = (c, a, l, col = PINK) => { const f = s.part(form(PETAL, c, go(c, a, l), { seed: s.sd(), wide: s.rand(.94, 1.1) }), col, { w: 1.4, rib: false, paint: { wet: .4 } }); s.line(f.mid.slice(2, -7), { w: .7, noBreak: true, color: shade(PINK, -.5) });
    for (const k of [-.3, -.17, .17, .3]) s.line(spline([go(c, a, l * .38), go(c, a + k * .6, l * .6), go(c, a + k * .92, l * .86)], false, 2), { w: .5, noBreak: true, color: shade(PINK, -.5) }); };
  // open flower facing us
  const open = (c, r, turn) => {
    for (let i = 0; i < 4; i++) { const a = turn + Math.PI / 4 + i * Math.PI / 2; s.part(form([[0, .1], [.6, .12], [1, 0], [.6, -.12], [0, -.1]], c, go(c, a, r * .55), { seed: s.sd() }), GREEN, { w: 1.1, rib: false }); }
    for (const i of [0, 2, 1, 3]) petal(c, turn + i * Math.PI / 2 + s.rand(-.1, .1), r * s.rand(.94, 1.07), i % 2 ? PINK : shade(PINK, .14));
    s.at(s.z + 1); for (let i = 0; i < 6; i++) { const a = turn + .5 + i * 1.047, e = go(c, a, r * (i % 3 ? .3 : .22)); s.line([c, e], { w: .9, noBreak: true }); s.part(blob(e, 4.2, 2.8, { rotA: a }), C.ochre, { w: .9 }); } s.part(blob(c, 4.5, 4.5), GREEN, { w: 1 }); };
  // flower from the side: a narrow calyx, petals opening flat above it
  const sideOn = (p, a, r) => { const at = (x, y) => go(go(p, a, y * r), a + 1.57, x * r), m = at(0, .5);
    petal(m, a - .35, r * .78, shade(PINK, .16)); petal(m, a + .4, r * .76, shade(PINK, .16)); for (const d of [-.14, .02, .16]) { const e = go(m, a + d, r * .52); s.line([m, e], { w: .9, noBreak: true }); s.part(blob(e, 4, 2.8, { rotA: a }), C.ochre, { w: .9 }); }
    petal(m, a - 1.1, r * .92); petal(m, a + 1.12, r * .9);
    s.part(spline([at(-.04, -.02), at(-.13, .14), at(-.12, .4), at(-.15, .58), at(-.03, .5), at(.04, .6), at(.1, .5), at(.16, .57), at(.12, .38), at(.13, .14), at(.04, -.02)], true, 1.5), mix(GREEN, RIB, .25), { w: 1.4, paint: { angle: a } }); for (const x of [-.05, .05]) s.line([at(x * .7, .06), at(x, .28), at(x * 1.1, .46)], { w: .6, noBreak: true }); };
  const bud = (p, a, l) => { s.part(form([[0, .12], [.3, .25], [.75, .24], [1, .05], [1, -.06], [.75, -.24], [.3, -.24], [0, -.12]], p, go(p, a, l), { seed: s.sd() }), mix(GREEN, PINK, .18), { w: 1.3, rib: false }); s.line([go(p, a, l * .15), go(p, a + .03, l * .85)], { w: .7, noBreak: true }); s.line([go(p, a + .35, l * .3), go(p, a + .12, l * .85)], { w: .5, noBreak: true }); };
  // fat pod with two or three swellings and a long beak
  const pod = (p, a, l, bend) => { const f = s.part(form([[0, .035], [.05, .1], [.17, .17], [.31, .1], [.44, .165], [.57, .09], [.66, .035], [.85, .02], [1, 0], [.85, -.02], [.66, -.035], [.57, -.09], [.44, -.16], [.31, -.1], [.17, -.165], [.05, -.09], [0, -.035]], p, go(p, a, l), { bend, seed: s.sd() }), mix(mix(C.sap, '#d8cf8e', .5), RIB, s.rand(.02, .2)), { w: 1.4, rib: false }); for (const e of [-1, 1]) { const q = []; for (const [t, w] of [[.05, .02], [.2, .06], [.33, .045], [.45, .06], [.6, .03]]) { const m = along(f.mid, t); q.push(go(m.p, m.a + e * 1.57, w * l)); } s.line(spline(q, false, 2), { w: .6 }); } s.line(f.mid.slice(Math.floor(f.mid.length * .58), -6), { w: .7 }); for (const u of [.31, .58]) { const m = along(f.mid, u), w = l * (u < .5 ? .09 : .07); s.line(spline([go(m.p, m.a + 1.57, w), go(m.p, m.a, l * .025), go(m.p, m.a - 1.57, w)], false, 2), { w: 1, noBreak: true }); } };

  // ---- root: side roots, then globe and tail in one outline, then the pale lower part
  s.reseed(3);
  for (const [y, d, l] of [[1206, -1, 70], [1222, 1, 90], [1246, -1, 96], [1268, 1, 70], [1294, -1, 58], [1312, 1, 44]]) { const x = 502 + d * 4; s.part(tube([[x - d * 3, y], [x + d * l * .4, y + 8], [x + d * l * .75, y + 30], [x + d * l, y + 38 + s.rand(-6, 14)]], 4.5, 1), WHITE, { w: .9 }); }
  const Cc = [500, 1052], globe = [[470, 930], [430, 944], [382, 984], [362, 1040], [372, 1100], [412, 1152], [460, 1184], [484, 1212], [492, 1256], [492, 1310], [503, 1380], [508, 1310], [512, 1256], [522, 1210], [548, 1180], [596, 1146], [632, 1092], [638, 1032], [614, 976], [568, 940], [530, 930]], G = spline(globe, true, 2);
  s.part(G, RED, { w: 2, paint: { angle: .1, wet: .8, streak: 1.4 } });
  s.paint(spline([[420, 984], [392, 1022], [388, 1070], [404, 1086], [410, 1044], [434, 1002]], true, 2), shade(RED, .5), { angle: UP, wet: 0 });
  s.at(s.z + 1);
  const low = [[402, 1141], [440, 1122], [470, 1136], [500, 1118], [534, 1136], [566, 1120], [606, 1136], [550, 1177], [520, 1210], [511, 1256], [507, 1310], [503, 1374], [494, 1310], [494, 1256], [486, 1212], [462, 1182], [416, 1153]]; s.paperFill(spline(low, true, 2), { fill: '#f3e8d4' }); s.paint(spline(low, true, 2), mix(WHITE, PINK, .3), { angle: UP, wet: .3, streak: .6 });
  s.at(s.z + 1); s.outline(G, { w: 1.8 });
  for (let i = 0; i < 26; i++) { const x = 408 + i * 7.4 + s.rand(-3, 3), y = 1150 - Math.abs(x - 505) * .12; s.line([[x, y - s.rand(34, 62)], [lerp(x, 500, .06), y - 20], [lerp(x, 500, .13), y + s.rand(-8, 10)]], { w: .8, noBreak: true, color: shade(RED, -.15) }); }
  s.at(s.z + 1);
  for (const [y, w] of [[968, 88], [992, 112], [1078, 122]]) for (const d of [-1, 1]) s.line(spline([[500 + d * w, y - 2], [500 + d * w * .72, y + 9], [500 + d * w * .42, y + 13]], false, 2), { w: .8 });
  for (const [x, y] of [[470, 1010], [548, 1030], [580, 1070], [500, 1062], [452, 1070]]) s.line([[x - 9, y], [x, y + 2], [x + 9, y]], { w: .8, noBreak: true });
  for (let y = 1212; y < 1350; y += 13) s.line([[497, y], [502, y + 1.5], [507, y]], { w: .6, noBreak: true });

  // ---- leaves at the back
  s.reseed(12);
  lobed([[488, 938], [400, 800], [300, 650], [232, 470]], { color: BLUEG, wide: .2 });
  lobed([[512, 938], [604, 810], [712, 690], [806, 530]], { color: PALE, wide: .2 });

  // ---- the flower stem and its branches
  const main = tube([[500, 944], [494, 780], [508, 600], [498, 420], [506, 250], [500, 130]], 21, 6), M = (t) => along(main.spine, t);
  const lb = tube([M(.42).p, [450, 520], [390, 400], [362, 270], [356, 200]], 11, 5), rb = tube([M(.5).p, [560, 470], [636, 360], [668, 240], [664, 160]], 11, 5);
  s.reseed(20);
  const raceme = (st, list) => { for (const [t, d, l, kind, sz] of list) { const at = along(st.spine, t), a = at.a + d * (kind === 'pod' ? 1.05 : .85), e = go(go(at.p, a, l), UP, l * .18), k = tube([at.p, go(at.p, a, l * .5), e], 4.5, 4); s.part(k, STEM, { w: 1.1 }); kindDraw.push([kind, e, a, sz, d]); } };
  const kindDraw = [];
  raceme(main, [[.53, -1, 30, 'pod', 112], [.6, 1, 30, 'pod', 112], [.66, -1, 30, 'pod', 100], [.8, 1, 44, 'open', 52], [.85, -1, 44, 'side', 58], [.92, 1, 30, 'side', 50]]);
  raceme(lb, [[.3, -1, 32, 'pod', 118], [.44, -1, 32, 'pod', 104], [.64, -1, 44, 'open', 54], [.74, 1, 38, 'side', 52], [.84, -1, 34, 'side', 50]]);
  raceme(rb, [[.26, 1, 32, 'pod', 116], [.4, 1, 32, 'pod', 104], [.62, 1, 46, 'open', 56], [.7, -1, 36, 'side', 50], [.82, 1, 34, 'side', 52]]);
  for (const st of [lb, rb]) { s.part(st, STEM, { w: 1.5 }); hairs(st, 11, 5); }
  // small, hardly lobed leaves where the branches start
  const SM = [[0, .03], [.15, .05], [.3, .14], [.38, .1], [.5, .19], [.58, .15], [.72, .15], [.8, .1], [1, 0], [.82, -.11], [.7, -.14], [.6, -.13], [.48, -.18], [.38, -.11], [.28, -.13], [.15, -.05], [0, -.03]];
  for (const [t, e, b, c] of [[.42, [330, 628], .12, GREEN], [.5, [664, 556], -.12, BLUEG]]) { const p = M(t).p, f = s.part(form(SM, p, e, { bend: b, seed: s.sd() }), c, { w: 1.4, rib: false }), L = Math.hypot(e[0] - p[0], e[1] - p[1]); s.line(f.mid.slice(2, -4), { w: 1.1, noBreak: true }); for (const u of [.28, .44, .6, .74]) for (const d of [-1, 1]) { const at = along(f.mid, u); s.line([at.p, go(at.p, at.a + d * .75, L * .1)], { w: .6, noBreak: true }); } }
  s.part(main, STEM, { w: 1.8 }); hairs(main, 21, 6, 13); s.line(main.spine.slice(10, -120).map((p) => [p[0] + 3, p[1]]), { w: .7 });
  for (const [k, e, a, z, d] of kindDraw) if (k === 'pod') pod(e, lerp(a, UP, .3), z, d * -.1);
  // buds at the tips
  for (const st of [lb, rb, main]) { const p = st.spine.at(-1), a = along(st.spine, .97).a; for (const [d, l, z] of [[-.95, 22, 19], [.95, 24, 19], [-.45, 26, 22], [.5, 25, 21], [0, 24, 24]]) { const e = go(p, a + d, l); s.part(tube([go(p, a, -5), go(p, a + d * .7, l * .5), e], 3.6, 3.4), STEM, { w: 1 }); bud(e, a + d * .7, z); } }
  for (const [k, e, a, z] of kindDraw) if (k === 'side') sideOn(e, lerp(a, UP, .3), z); else if (k === 'open') open(e, z, s.rand(.2, 1.2));

  // ---- leaves in front, then short stalk bases closing the crown
  s.reseed(27);
  lobed([[474, 944], [370, 900], [220, 850], [70, 868]], { color: GREEN, wide: .19 });
  lobed([[526, 944], [630, 912], [780, 880], [934, 922]], { color: BLUEG, wide: .18 });
  for (const [x, a, l, c] of [[478, -2.3, 46, RIB], [524, -.85, 48, RIB], [490, -1.85, 54, PALE], [512, -1.3, 52, PALE]]) { const b = [x, 950], f = s.part(form([[0, .24], [.4, .3], [.8, .18], [1, 0], [.8, -.18], [.4, -.3], [0, -.24]], b, go(b, a, l), { seed: s.sd() }), c, { w: 1.4, rib: false }); s.line(f.mid.slice(3, -6), { w: .7 }); }
  return s;
};
