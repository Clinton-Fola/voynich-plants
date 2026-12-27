// Spherewort (invented). A herb that grows a model of the heavens.
//   root     a dark comet: a round star-burst tuber with its rootlets streaming away to one side in a long tail
//   stem     slender, banded, a little swayed, with small rings at the leaf joints
//   leaves   crescent moons on short stalks, alternate, in different phases, spotted with stars
//   flower   an armillary sphere: eight ribbon petals spring from the calyx and meet at the top, with a broad marked hoop round them
//   middle   a small red sun on its own style, rays for stamens
//   buds     a closed sphere, still bound up in its ribbons, and a tiny ringed one
//   colours  indigo, teal, ochre, red, pale stem green
//   strange  you can see through the flower, and everything in it turns round a sun
import { Sheet, C, tube, root, blob, spline, along, offset, lerp, dist, mix, shade } from 'voynich-plants';
const BLUE = '#3d5f86', NIGHT = '#2e4159', GOLD = '#c99a3f', RED = '#b8402b', LEAF = mix(C.teal, C.olive, .25), STEM = mix(C.sap, C.olive, .4), CREAM = '#efe3c4';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], PI = Math.PI;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 86, title: 'Spherewort' });
  const star = (p, r, color = CREAM, n = 6) => { const o = []; for (let i = 0; i < n * 2; i++) o.push(go(p, i * PI / n + .3, i % 2 ? r * .42 : r)); s.paperFill(o, { fill: color }); s.outline([...o, o[0]], { w: .8 }); };

  // ---- a sphere in three dimensions, looked at from a little above
  const sphere = (c, R, { tilt = .3, lean = .2, longs, hoop = 1.13, open = 1, sun = true } = {}) => {
    const A = [Math.sin(lean) * Math.cos(tilt), -Math.cos(lean) * Math.cos(tilt), Math.sin(tilt)], E1 = [Math.cos(lean), Math.sin(lean), 0];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const E2 = cross(E1, A), sum = (...v) => [0, 1, 2].map((i) => v.reduce((t, [k, u]) => t + k * u[i], 0)), P = (v) => [c[0] + v[0] * R, c[1] + v[1] * R];
    if (E2[2] < 0) for (let i = 0; i < 3; i++) E2[i] *= -1;
    const base = P(sum([-1, A])), top = P(sum([1, A]));
    const petal = (ph, W, col) => {
      const r = sum([Math.cos(ph), E1], [Math.sin(ph), E2]), w = sum([-Math.sin(ph), E1], [Math.cos(ph), E2]), L = [], Q = [], M = [], n = 26;
      for (let i = 0; i <= n; i++) {
        const t = i / n * PI, half = W * (.1 + .9 * Math.sin(t) ** .8) * (1 + .05 * Math.sin(i * 1.3 + ph * 5)), m = sum([Math.sin(t), r], [-Math.cos(t), A]);
        M.push(P(m)); L.push(P(sum([1, m], [half, w]))); Q.push(P(sum([1, m], [-half, w])));
      }
      const back = r[2] < -.05;
      s.part({ outline: [...L, ...Q.slice().reverse()], mid: M, angle: along(M, .5).a }, col, { w: 1.6, rib: false, paint: { wet: .4, streak: 1.3, wander: 2 } });
      for (const k of [.45, 0, -.45]) s.line(M.map((m, i) => { const e = k > 0 ? L[i] : Q[i]; return lerp2(m, e, Math.abs(k)); }).slice(2, -2), { w: k ? .6 : .9, noBreak: true, color: shade(col, -.45) });
      if (!back) for (const k of [.78]) for (const side of [L, Q]) s.dots(M.map((m, i) => lerp2(m, side[i], k)).slice(5, -5), { r: 1.1, gap: 9 });
    };
    // a hoop: a band standing round the sphere, half behind and half in front
    const ring = (h, rad, inc, turn, front, col, marks) => {
      const N0 = sum([Math.cos(inc), A], [Math.sin(inc) * Math.cos(turn), E1], [Math.sin(inc) * Math.sin(turn), E2]);
      let U = cross(N0, [0, 0, 1]); const l = Math.hypot(...U); U = U.map((x) => x / l); const V = cross(N0, U), sg = (V[2] > 0) === front ? 1 : -1, a = [], b = [], m = [], n = 40;
      for (let i = 0; i <= n; i++) { const t = i / n * PI, q = sum([rad * Math.cos(t), U], [rad * Math.sin(t) * sg, V]); m.push(P(q)); a.push(P(sum([1, q], [h, N0]))); b.push(P(sum([1, q], [-h, N0]))); }
      s.part({ outline: [...a, ...b.slice().reverse()], mid: m, angle: along(m, .5).a }, col, { w: 1.7, rib: false, paint: { wet: .35, wander: 1.6 } });
      s.line(a.map((p, i) => lerp2(p, b[i], .2)), { w: .7, noBreak: true }); s.line(a.map((p, i) => lerp2(p, b[i], .8)), { w: .7, noBreak: true });
      if (marks) for (let i = 2; i < n - 1; i += 3) { s.line([lerp2(a[i], b[i], .2), lerp2(a[i], b[i], .8)], { w: .9, noBreak: true }); const j = i + 1, k = j + 1; if (front && k <= n) { const w = dist(m[i], m[Math.min(n, i + 3)]); if (w > 26) s.at(s.z + 1), star(lerp2(m[j], m[k], .5), Math.min(11, h * R * .42), (i % 2) ? CREAM : RED, 5); else s.dots([m[j]], { r: 1.6 }); } }
      else for (let i = 1; i < n; i++) s.line([lerp2(a[i], b[i], .2), lerp2(a[i], b[i], .8)], { w: .6, noBreak: true });
      return m;
    };
    const lerp2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
    if (hoop) ring(.075, hoop, .36, .7, false, shade(GOLD, -.22), true);
    longs.filter((x) => Math.sin(x) < -.05).sort((p, q) => Math.sin(p) - Math.sin(q)).forEach((ph, i) => petal(ph, .17 * open, i % 2 ? '#a4583f' : '#b87455'));
    if (sun) {
      const S = P(sum([-.02, A])); s.part(tube([base, [lerp(base[0], S[0], .5) + 5, lerp(base[1], S[1], .5)], S], 9, 6), STEM, { w: 1.3 });
      const n = 16; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + s.rand(-.04, .04), l = R * (i % 2 ? .31 : .37); if (i % 2) { s.line(spline([go(S, a, R * .15), go(S, a + .1, R * .24), go(S, a - .03, l)], false, 2), { w: 1.2, noBreak: true }); s.dots([go(S, a - .03, l)], { r: 3.4, color: RED, op: 1 }); } else s.part(spline([go(S, a - .17, R * .15), go(S, a - .05, R * .26), go(S, a + .06, l), go(S, a + .1, R * .25), go(S, a + .19, R * .15)], false, 2), GOLD, { w: 1.1 }); }
      const b = blob(S, R * .185, R * .18, { seed: 4 }); s.part(b, RED, { w: 1.6, paint: { wet: .6 } });
      s.paint(blob([S[0] - R * .05, S[1] - R * .05], R * .07, R * .06, { seed: 9 }), shade(RED, .3), { wet: .1 });
      for (let i = 0; i < 26; i++) s.dots([go(S, i * 2.4, R * .15 * Math.sqrt(i / 26))], { r: 1.4 });
    }
    longs.filter((x) => Math.sin(x) >= -.05).sort((p, q) => Math.sin(p) - Math.sin(q)).forEach((ph, i) => petal(ph, .13 * open, [BLUE, C.teal, BLUE, mix(BLUE, C.teal, .5)][i % 4]));
    if (hoop) ring(.085, hoop, .36, .7, true, GOLD, true);
    return { base, top };
  };

  const F = [500, 352], R = 232, stem = tube([[465, 1143], [470, 960], [508, 800], [486, 690], [F[0] - R * .19, F[1] + R * .95]], 21, 13);

  // ---- root: the comet
  s.reseed(3);
  const H = [452, 1190];
  for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1, L = s.rand(300, 440) * (1 - .25 * Math.abs(u)), a0 = go(H, .16 + u * 1.15, 44), k = root([a0, [H[0] + L * .42, H[1] + 26 + u * 62 + s.rand(-6, 6)], [H[0] + L * .75, H[1] + 48 + u * 74 + s.rand(-9, 9)], [H[0] + L, H[1] + 20 + u * 100 + s.rand(-10, 10)]], 15 - Math.abs(u) * 5, 1.2);
    s.part(k, i % 3 ? mix(C.tan, GOLD, .3) : mix(C.rust, C.tan, .4), { w: 1.2 }); if (i % 2) s.hatch(k.spine.slice(0, -24), 3.4, { w: .6, gap: 8 }); }
  for (let i = 0; i < 11; i++) { const a = 1.25 + i * .37, l = s.rand(24, 48); s.part(spline([go(H, a - .14, 56), go(H, a, 62 + l), go(H, a + .14, 56)], false, 2), GOLD, { w: 1.2 }); }
  s.part(blob(H, 68, 64, { seed: 6, lumps: 5, lumpAmp: .03 }), NIGHT, { w: 1.9, paint: { wet: .7, angle: .2 } });
  s.at(s.z + 1); for (const [x, y, r] of [[-26, -14, 11], [20, 12, 13], [-8, 34, 8], [32, -26, 7]]) star([H[0] + x, H[1] + y], r);
  s.dots(spline([[H[0] - 48, H[1] + 10], [H[0] - 30, H[1] + 32], [H[0] + 6, H[1] + 52]], false, 2), { r: 1.4, gap: 9, color: CREAM });

  // ---- leaves: crescents hung by the back of the curve
  s.reseed(11);
  const moon = (t, side, L, r, face, fat, col) => {
    const at = along(stem.spine, t), c = go(at.p, side > 0 ? -.5 + face * .2 : PI + .5 - face * .2, L), dir = Math.atan2(at.p[1] - c[1], at.p[0] - c[0]) + face, back = go(c, dir, r * .97);
    const pet = tube([at.p, [lerp(at.p[0], back[0], .5), lerp(at.p[1], back[1], .5) + 14], back], 9, 6);
    const out = [], inn = [], mid = [], sp = 1.95, d = r * fat; // horns at dir +- sp
    const h1 = go(c, dir - sp, r), h2 = go(c, dir + sp, r); 
    for (let i = 0; i <= 22; i++) { const u = i / 22 * 2 - 1, p = go(c, dir + u * sp, r * (1 + s.rand(-.008, .008))); out.push(p); const w = d * (1 - Math.abs(u) ** 2.1); inn.push(go(p, dir + u * sp + PI, w)); mid.push(go(p, dir + u * sp + PI, w * .5)); }
    s.part(pet, STEM, { w: 1.3 });
    s.part({ outline: [...out, ...inn.slice(1, -1).reverse()], mid, angle: dir + PI / 2 }, col, { w: 1.7, rib: false, paint: { wet: .5, streak: 1.3 } });
    for (const k of [.16]) s.line(out.map((p, i) => [lerp(p[0], inn[i][0], k), lerp(p[1], inn[i][1], k)]).slice(2, -2), { w: .8, noBreak: true });
    for (let i = 3; i < 20; i++) { const a = out[i], b = inn[i]; s.line(spline([[lerp(a[0], b[0], .16), lerp(a[1], b[1], .16)], [lerp(a[0], inn[Math.min(22, i + 1)][0], .55), lerp(a[1], inn[Math.min(22, i + 1)][1], .55)], [lerp(a[0], b[0], .9), lerp(a[1], b[1], .9)]], false, 2), { w: .6, noBreak: true }); }
    s.at(s.z + 1); for (const i of [5, 9, 13, 17]) star([mid[i][0] + s.rand(-4, 4), mid[i][1] + s.rand(-4, 4)], d * s.rand(.13, .2), i % 4 === 1 ? CREAM : GOLD, 5);
    // a little star hanging from one horn
    const horn = c[1] - h1[1] > c[1] - h2[1] ? h1 : h2; const hang = [horn[0] + s.rand(-4, 4), horn[1] - 0]; void hang;
  };
  moon(.15, 1, 285, 118, .55, .62, LEAF); moon(.24, -1, 285, 122, -.35, .5, mix(C.sap, C.teal, .4));
  moon(.5, 1, 205, 80, .1, .74, mix(C.sap, C.teal, .3)); moon(.6, -1, 215, 76, -.6, .42, LEAF);

  // ---- a bud still bound up, on its own stalk
  { const at = along(stem.spine, .76), k = tube([at.p, [600, 672], [715, 660], [799, 640]], 9, 6); s.part(k, STEM, { w: 1.3 }); void at; }
  s.part(stem, STEM, { w: 1.8, paint: { dry: 1.6 } });
  for (let t = .05; t < .97; t += .055) { const a = along(stem.spine, t), w = 9.5 - t * 3; s.line(spline([go(a.p, a.a + PI / 2, w), go(a.p, a.a + PI, 4), go(a.p, a.a - PI / 2, w)], false, 2), { w: .8, noBreak: true }); }
  for (const t of [.15, .24, .5, .6, .76]) { const a = along(stem.spine, t), w = 14 - t * 4; s.part(blob(a.p, w, 7, { rotA: a.a + PI / 2, seed: s.sd() }), GOLD, { w: 1.3 }); }

  // ---- flower
  s.reseed(21);
  const f = sphere(F, R, { longs: [-2.6, -2.05, -1.35, -.75, .02, 1.02, 2.1, 3.12] });
  // crown over the join with the root
  for (let i = -2; i <= 2; i++) { const a = -PI / 2 + i * .5, b = [464, 1140]; s.part(spline([go(b, a - 1.3, 9), go(b, a - .25, 24), go(b, a, 46 - Math.abs(i) * 6), go(b, a + .25, 24), go(b, a + 1.3, 9)], false, 2), GOLD, { w: 1.2 }); s.line([go(b, a, 6), go(b, a, 32)], { w: .7 }); }
  s.part(blob([464, 1141], 24, 9, { seed: 12 }), C.tan, { w: 1.3 });
  // calyx and the knot where the petals meet again
  for (let i = -2; i <= 2; i++) { const a = -PI / 2 + .2 + i * .62, b = f.base; s.part(spline([go(b, a - 1.2, 9), go(b, a - .28, 30), go(b, a, 56 - Math.abs(i) * 4), go(b, a + .28, 30), go(b, a + 1.2, 9)], false, 2), i % 2 ? STEM : C.sap, { w: 1.3 }); s.line([go(b, a, 8), go(b, a, 44)], { w: .7 }); }
  s.part(blob([f.base[0] - 1, f.base[1] + 4], 17, 11, { seed: 2, rotA: .2 }), GOLD, { w: 1.4 });
  for (let i = -2; i <= 2; i++) { const a = -PI / 2 + .2 + i * .5; s.line(spline([f.top, go(f.top, a, 22), go(f.top, a + i * .1, 40)], false, 2), { w: 1.2, noBreak: true }); s.dots([go(f.top, a + i * .1, 42)], { r: 3.6, color: RED, op: 1 }); }
  s.part(blob(f.top, 17, 13, { seed: 7 }), GOLD, { w: 1.5 });
  const b = sphere([822, 598], 48, { longs: [.1, .65, 1.2, 1.75, 2.3, 2.95], open: 1.7, sun: false, hoop: 1.2, lean: .5 }); s.part(blob(b.base, 9, 7, { seed: 3 }), GOLD, { w: 1.2 });
  return s;
};
