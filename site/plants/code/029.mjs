// Round-leaved sundew (Drosera rotundifolia)
//   roots    few, thin, dark and shallow
//   leaves   a flat rosette. Each has a long, narrow, hairy stalk and a round blade like a spoon
//   blade    covered on the upper side with red hairs, each ending in a drop of glue; the longest stand around the rim and
//            bend inward over a caught insect. New leaves are curled tight in the middle
//   stalk    one or two slender, bare, reddish flower stalks from the middle, curled over at the tip like a crozier
//   flower   all on one side of the stalk, opening one after another from the bottom; 5 white petals, 5 sepals, 5 stamens, 3 styles
//   colours  yellow-green, deep red, white
//   tells    round leaves with beaded red hairs, the coiled one-sided flower stalk
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], Q = Math.PI / 2, D = Math.PI / 180;
const GREEN = mix(C.sap, '#b9a94c', .35), RED = '#ad2f2b', HAIR = '#8f2a28', DROP = '#cf4a35', STEM = mix(C.sap, C.rust, .5), SEPAL = mix(C.sap, C.olive, .3);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 29, title: 'Round-leaved sundew' });

  // drops of glue on hair tips: dark bead, bright bead, a glint
  const drops = (pts, r) => { for (const p of pts) { const k = r * s.rand(.85, 1.15); s.dots([p], { r: k, color: '#7c1f22', op: 1 }); s.dots([go(p, -2.2, k * .14)], { r: k * .78, color: DROP, op: 1 }); s.dots([go(p, -2.3, k * .4)], { r: k * .27, color: '#fdf3dc', op: 1 }); } };

  const leaf = (base, deg, L, R, bend, { squash = .86, tint = .2, prey = false } = {}) => {
    const a = deg * D, st = tube([base, go(go(base, a, L * .5), a + Q, L * bend), go(base, a, L + 8)], 13, 11), e = along(st.spine, .97), k = e.a, c = go(go(base, a, L), k, R * squash * .93);
    const P = (t, r) => { const x = Math.cos(t) * r * squash, y = Math.sin(t) * r; return go(go(c, k, x), k + Q, y); };
    // hairs on the leaf stalk
    for (const side of [st.left, st.right]) for (let i = 6; i < side.length - 4; i += 5) { const q = along(side, i / side.length), sd = side === st.left ? -1 : 1, d0 = go(q.p, q.a + sd * Q, 4), sgn = Math.hypot(d0[0] - along(st.spine, i / side.length).p[0], d0[1] - along(st.spine, i / side.length).p[1]) > 6 ? 1 : -1; s.line([q.p, go(q.p, q.a + sd * sgn * (Q + s.rand(-.3, .3)), s.rand(7, 12))], { w: .7, noBreak: true, color: HAIR }); }
    s.part(st, mix(GREEN, C.rust, .3), { w: 1.5, paint: { angle: k } });
    // the rim hairs, longest away from the stalk, under the blade
    s.at(s.z + 1); const tips = [], n = 27;
    for (let i = 0; i < n; i++) { const t = -Math.PI + .3 + i / (n - 1) * (2 * Math.PI - .6) + s.rand(-.05, .05), l = R * (.36 + .26 * (Math.cos(t) + 1) / 2) * s.rand(.86, 1.12), w = t + s.rand(-.07, .07), m = P(t, R * .9), tip = go(P(w, R), Math.atan2(P(w, R * 2)[1] - P(w, R)[1], P(w, R * 2)[0] - P(w, R)[0]), prey ? l * .55 : l);
      s.line(spline([m, go(lerpP(m, tip, .55), k + t + Q, s.rand(-3, 3)), tip], false, 2), { w: 1.7, noBreak: true, color: HAIR, wob: .3 }); tips.push(tip); }
    s.at(s.z + 1); drops(tips, 5.2);
    const o = []; for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * Math.PI, q = Math.abs(t - Math.PI) < .3 ? 1.05 : 1; o.push(P(t, R * q * s.rand(.97, 1.03))); }
    s.part(spline(o, true, 2), mix(GREEN, C.rust, tint), { w: 1.8, paint: { angle: k, wet: .5 } });
    s.paint(spline(o.map((_, i) => P(i / 16 * 2 * Math.PI, R * .66)), true, 2), mix(RED, C.ochre, .25), { angle: k + Q, wet: .5, dry: 2, streak: 1.2 });
    s.at(s.z + 1);
    // the short hairs on the face lean outward from the middle
    const face = []; for (let i = 1; i < 30; i++) { const t = i * 2.4, r = R * .9 * Math.sqrt(i / 30), b = P(t, r), tip = P(t + s.rand(-.06, .06), r + R * (.07 + .13 * i / 30)); if (prey && Math.hypot(b[0] - c[0], b[1] - c[1]) < R * .42) continue; s.line([b, tip], { w: 1.3, noBreak: true, color: '#6d1c1f' }); face.push(tip); }
    s.at(s.z + 1); drops(face, 3.7);
    if (prey) {
      // a midge, and the rim hairs folding over it
      const body = [[-15, 0], [0, -5], [17, 1], [0, 6]].map(([x, y]) => [c[0] + x, c[1] + y]); s.at(s.z + 1);
      for (const [x, y] of [[-20, -20], [2, -25], [20, -18], [-18, 20], [4, 25], [22, 17]]) s.line([c, [c[0] + x * .6, c[1] + y * .75], [c[0] + x, c[1] + y]], { w: 1.2, noBreak: true });
      for (const w of [-.5, .5]) s.part(spline([c, go(go(c, Math.PI + w, 17), Math.PI + w - Q, 6), go(c, Math.PI + w, 32), go(go(c, Math.PI + w, 17), Math.PI + w + Q, 6)], true, 1), '#d8d3bb', { w: 1 });
      s.part(spline(body, true, 1), '#2d2a31', { w: 1.3 }); s.part(blob([c[0] + 20, c[1] + 1], 6, 6, { seed: 3 }), '#2d2a31', { w: 1.1 });
      s.at(s.z + 1); const over = []; for (const t of [-2.2, -1.5, -.8, -.2, .5, 1.2, 1.9, 2.5]) { const tip = P(t + .12, R * .34); s.line(spline([P(t, R * .97), P(t - .1, R * .72), tip], false, 2), { w: 1.7, noBreak: true, color: HAIR }); over.push(tip); } s.at(s.z + 1); drops(over, 5);
    }
  };
  const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  // a new leaf, still rolled up
  const curl = (base, pts, r) => { const st = tube([base, ...pts], 11, 9), e = st.spine.at(-1), a = along(st.spine, .97).a, sd = pts[pts.length - 1][0] < base[0] ? 1 : -1, c = go(e, a + sd * Q, r * .7); s.part(st, mix(GREEN, C.rust, .3), { w: 1.4 }); for (let i = 2; i < 12; i++) { const q = along(st.spine, i / 13); for (const k of [-1, 1]) s.line([go(q.p, q.a + k * Q, 5), go(q.p, q.a + k * Q, 12)], { w: .7, noBreak: true, color: HAIR }); }
    const tips = []; s.at(s.z + 1); for (let i = 0; i < 10; i++) { const t = a + sd * (-.2 + i * .5), q = go(c, t, r * 1.45); s.line([go(c, t, r * .7), q], { w: 1.3, noBreak: true, color: HAIR }); tips.push(q); }
    s.part(blob(c, r, r * .92, { seed: s.sd() }), mix(GREEN, RED, .4), { w: 1.6 }); const sp = []; for (let i = 0; i <= 16; i++) sp.push(go(c, a - sd * 1.2 + sd * i * .55, r * (.86 - i * .048))); s.line(spline(sp, false, 1.5), { w: 1.3, noBreak: true }); s.at(s.z + 1); drops(tips, 3.6); };

  const flower = (c, R, face, sq) => { // face: the direction it looks
    const T = (a, l) => { const x = Math.cos(a) * l * sq, y = Math.sin(a) * l; return go(go(c, face, x), face + Q, y); };
    for (let i = 0; i < 5; i++) { const a = (i + .5) * 72 * D + .3; s.part(spline([T(a - .5, R * .2), T(a - .2, R * .5), T(a, R * .66), T(a + .2, R * .5), T(a + .5, R * .2)], true, 1.5), SEPAL, { w: 1.1 }); }
    for (const i of [0, 2, 4, 1, 3]) { const a = i * 72 * D + .3 + s.rand(-.05, .05), r = R * s.rand(.94, 1.06); s.part(spline([[.08, -.6], [.4, -.5], [.72, -.54], [.95, -.31], [1.02, 0], [.95, .32], [.72, .55], [.4, .5], [.08, .6]].map(([l, u]) => T(a + u, r * l)), true, 1.5), '#f3eedd', { w: 1.5, paper: '#fdf9ec', paint: { wet: .1, streak: .3, angle: a + face } });
      for (const u of [-.24, 0, .24]) s.line(spline([T(a + u * .7, r * .25), T(a + u, r * s.rand(.68, .84))], false, 2), { w: .65, noBreak: true, color: '#8d8a68' }); }
    s.at(s.z + 1); for (let i = 0; i < 5; i++) { const a = (i + .5) * 72 * D + .3, e = T(a, R * .42); s.line([T(a, R * .08), e], { w: 1.1, noBreak: true }); s.dots([e], { r: 3.8, color: '#c79327', op: 1 }); }
    s.part(blob(c, R * .15, R * .15, { seed: s.sd() }), SEPAL, { w: 1.2 }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .9, m = T(a, R * .2); s.line([c, m, T(a - .25, R * .32)], { w: .9, noBreak: true }); s.line([m, T(a + .25, R * .32)], { w: .9, noBreak: true }); }
  };
  // a bud or a closed, finished flower: an egg in five sepals
  const bud = (p, a, L, white) => { const P = (x, y) => go(go(p, a, x * L), a + Q, y * L); if (white) s.part(spline([P(.5, -.2), P(.95, -.2), P(1.22, 0), P(.95, .2), P(.5, .2)], true, 1.5), '#f3eedd', { w: 1.2, paper: '#fdf9ec' });
    s.part(spline([P(0, -.08), P(.18, -.36), P(.6, -.36), P(1, -.07), P(1, .07), P(.6, .36), P(.18, .36), P(0, .08)], true, 1.5), mix(SEPAL, C.rust, s.rand(.05, .3)), { w: 1.4, paint: { angle: a } }); s.line(spline([P(.08, 0), P(.5, -.09), P(.95, 0)], false, 1.5), { w: .8, noBreak: true }); s.line(spline([P(.14, .16), P(.5, .14), P(.9, .06)], false, 1.5), { w: .8, noBreak: true }); };

  const O = [500, 1010];
  // ---- roots
  s.reseed(2);
  for (const p of [[[488, 1020], [448, 1110], [440, 1210], [396, 1316]], [[494, 1030], [470, 1130], [476, 1240], [440, 1352]], [[502, 1030], [512, 1150], [500, 1260], [520, 1372]], [[508, 1030], [540, 1130], [530, 1250], [566, 1362]], [[512, 1020], [566, 1110], [566, 1220], [612, 1310]]]) { const r = s.part(root(p, 11, 1.5), '#5d4634', { w: 1.2 });
    for (let i = 2; i < 8; i++) { const q = along(r.spine, i / 9), k = q.a + (i % 2 ? 1 : -1) * s.rand(.7, 1); s.line(spline([q.p, go(q.p, k, 14), go(go(q.p, k, 14), k - .4, s.rand(10, 22))], false, 2), { w: .9, noBreak: true, color: '#5d4634' }); } }

  // ---- flower stalks
  const scape = (pts, w, sd, items) => { const t = tube(pts, w, w * .38); for (const [f, kind, size, l, tw = 0] of items) { const q = along(t.spine, f), a = q.a + sd * Q + tw, m = go(q.p, a, l); s.part(tube([q.p, go(go(q.p, a, l * .5), q.a, 3), m], 5, 4), STEM, { w: 1.1 }); if (kind === 'f') flower(go(m, a, size * .1), size, a, .8); else bud(go(m, a, -2), a, size, kind === 'w'); }
    s.part(t, STEM, { w: 1.5 }); s.line(t.spine.filter((_, i) => i % 10 === 4).map((p) => [p[0] + 1, p[1]]), { w: .6 }); };
  s.reseed(6);
  scape([[494, 1000], [462, 830], [404, 660], [344, 548], [276, 512], [226, 548], [238, 604], [282, 606], [286, 572]], 11, 1, [[.5, 'b', 32, 11], [.55, 'b', 34, 11], [.6, 'b', 35, 11], [.655, 'w', 36, 12], [.735, 'f', 58, 30, .1], [.83, 'w', 32, 11], [.875, 'b', 27, 9], [.915, 'b', 23, 7], [.95, 'b', 19, 5], [.985, 'b', 16, 2, -1.3]]);
  scape([[504, 1000], [496, 780], [514, 540], [536, 350], [592, 232], [676, 194], [744, 240], [738, 312], [684, 322], [672, 278]], 14, -1, [[.385, 'b', 36, 12], [.43, 'b', 39, 12], [.475, 'b', 41, 12], [.52, 'b', 41, 12], [.61, 'f', 68, 54, -.3], [.7, 'f', 72, 46, -.1], [.79, 'f', 62, 42, .1], [.855, 'w', 36, 12], [.89, 'b', 32, 10], [.92, 'b', 27, 8], [.95, 'b', 22, 6], [.97, 'b', 18, 4], [.99, 'b', 16, 2, 1.3]]);

  // ---- the rosette
  s.reseed(14);
  leaf(O, -149, 300, 60, .05, { tint: .1 }); leaf(O, -37, 238, 58, -.05, { tint: .25 });
  leaf(O, -122, 180, 50, -.05, { tint: .3 }); leaf(O, -63, 262, 62, .06, { tint: .1 });
  leaf(O, -175, 222, 66, -.06, { tint: .25 }); leaf(O, -8, 285, 72, .06, { tint: .15, prey: true });
  leaf(O, 158, 292, 68, .06, { tint: .12 }); leaf(O, 24, 214, 58, -.07, { tint: .3 });
  leaf(O, 127, 178, 56, -.06, { tint: .3 }); leaf(O, 49, 262, 66, .06, { tint: .15 });
  curl([494, 1016], [[470, 976], [456, 930]], 17); curl([508, 1016], [[534, 980], [556, 944]], 19); curl([500, 1022], [[500, 1000], [512, 966]], 14);
  // chaffy scales cover the crown
  for (const [x, a, l] of [[478, -2.2, 34], [522, -.95, 36], [492, -1.8, 38], [508, -1.3, 36]]) s.part(spline([[x - 7, 1034], go(go([x, 1034], a, l * .5), a - Q, 10), go([x, 1034], a, l), go(go([x, 1034], a, l * .5), a + Q, 10), [x + 7, 1034]], true, 1.5), mix(C.tan, GREEN, .3), { w: 1.3 });
  return s;
};
