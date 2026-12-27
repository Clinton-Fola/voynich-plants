// Coilfoot (invented)
//   root     a banded coil like an ammonite; the plant grows out of its open mouth. Fine rootlets under it
//   stem     fleshy and swollen where it leaves the coil, thin at the top, ringed
//   leaves   alternate, each a half moon on a short stalk, smooth above, with long blunt fingers hanging from the lower edge
//   flower   an open fan standing on a scaly cup: long red rays with a blue eye at each tip, a shorter ochre row in front
//   buds     the same fan folded shut
//   strange  the coil
import { Sheet, C, tube, root, form, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, TAU = Math.PI * 2;
const RED = '#b0452f', OCH = '#d3a144', EYE = '#34507e', GR = mix(C.sap, C.teal, .35), GR2 = mix(C.sap, C.olive, .35), STEM = mix(C.sap, C.olive, .5), SH = '#cfae78', BAND = '#8c4f33';
const RAY = [[0, .035], [.3, .045], [.6, .075], [.8, .125], [.93, .115], [1, .02], [.94, -.1], [.8, -.125], [.6, -.07], [.3, -.045], [0, -.035]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 21, title: 'Coilfoot' });

  // ---- the coil
  const c = [430, 1180], R = (f) => 158 * Math.exp(.112 * f), S = (f, k = 0) => go(c, -f, lerp(R(f), R(f - TAU), k));
  for (let [f, L, turn, w] of [[-5.75, 80, -.5, 8], [-5.35, 104, .35, 10], [-5.0, 74, -.3, 8], [-4.75, 78, .2, 9], [-4.4, 66, -.35, 9], [-4.1, 92, .4, 10], [-3.8, 70, -.3, 8], [-3.45, 104, .45, 9], [-4.58, 50, .5, 6], [-3.95, 48, -.6, 6]]) {
    f += Math.PI; const d = -f, b = S(f, .15);
    const m = go(b, d, L * .55 + 10), e = go(m, d + turn, L * .6); s.part(root([b, m, [e[0], Math.min(1378, e[1])]], w, 1), BAND, { w: 1.1 });
  }
  const stem = tube([[522, 1246], [556, 1130], [520, 985], [470, 850], [486, 700], [524, 560], [506, 420]], 72, 17);
  // the stem narrows quickly after the mouth
  const N = stem.spine.length, half = (i) => { const t = i / N; return 9 + 5 * (1 - t) + 23 * Math.exp(-t * 9); };
  const wall = (q) => stem.spine.filter((_, i) => i % 3 === 0).map((p, i) => { const e = along(stem.spine, Math.min(1, i * 3 / N)); return go(p, e.a + q * Math.PI / 2, half(i * 3)); });
  const sL = wall(-1), sR = wall(1);
  const at = (t, q = 0) => { const e = along(stem.spine, t); return go(e.p, e.a + q * Math.PI / 2, half(t * N) * .88); };
  const arms = [tube([at(.6), [390, 610], [272, 590], [206, 510]], 13, 10), tube([at(.7), [610, 660], [730, 640], [836, 580], [846, 522]], 13, 10)];
  for (const a of arms) s.part(a, STEM, { w: 1.4 });
  // ---- half-moon leaves with hanging fingers
  const moon = (p, a, L, q, col, n = 9, stalkOnly) => { // q: 1 grows to the right, -1 to the left
    const M = (x, y) => { const X = x * q * L, Y = y * L; return [p[0] + X * Math.cos(a) - Y * Math.sin(a), p[1] + X * Math.sin(a) + Y * Math.cos(a)]; };
    const arch = (x) => -.34 * Math.sin(Math.PI * Math.pow(x, .85)) + .12 * x, top = [], low = [], ribs = [];
    if (stalkOnly) return s.part(tube([p, M(.05, -.02), M(.16, arch(.16) + .03)], 10, 8), STEM, { w: 1.3 });
    for (let i = 0; i <= 12; i++) { const x = .1 + i / 12 * .9; top.push(M(x, arch(x))); }
    for (let i = 0; i < n; i++) {
      const x = .16 + i / n * .8, w = .8 / n, th = .2 * Math.sin(Math.PI * (x * .9 + .06)), y = arch(x) + th, len = (.13 + .24 * Math.sin(Math.PI * (x * .85 + .08))) * s.rand(.88, 1.12), lean = (x - .45) * .12 + s.rand(-.015, .015);
      low.push(M(x + .006, y), M(x + lean * .6 + .004, y + len * .6), M(x + lean + w * .14, y + len * .96), M(x + lean + w * .45, y + len), M(x + lean + w * .74, y + len * .92), M(x + lean * .6 + w * .84, y + len * .55), M(x + w * .88, y + .012));
      ribs.push([M(x + w * .1, arch(x) + th * .28), M(x + w * .4, y), M(x + lean + w * .44, y + len * .88)]);
    }
    s.part({ outline: spline([M(.1, arch(.1) + .06), ...top, ...low.reverse()], true, 1.6), mid: top, angle: a + (q > 0 ? 1.4 : 1.7) }, col, { w: 1.6, rib: false, paint: { inset: 1, wander: 1.8, wet: .5 } });
    const mid = []; for (let i = 0; i <= 10; i++) { const x = .12 + i / 10 * .82; mid.push(M(x, arch(x) + .055 * Math.sin(Math.PI * x))); }
    s.line(spline(mid, false, 2), { w: 1.4, noBreak: true });
    for (const r of ribs) s.line(spline(r, false, 2), { w: .8, noBreak: true });
    for (let i = 1; i < 26; i++) { const x = .14 + i / 26 * .78, th = .2 * Math.sin(Math.PI * (x * .9 + .06)); s.line([M(x, arch(x) + th * .4), M(x + .012, arch(x) + th * .86)], { w: .45, noBreak: true }); }
  };
  const leaves = [
    [at(.2, 1), .1, 372, 1, GR, 11], [at(.35, -1), .02, 330, -1, GR2, 10],
    [at(.46, 1), -.12, 290, 1, mix(GR, '#d9d3b0', .28), 9], [at(.56, -1), .16, 250, -1, GR, 8],
    [along(arms[1].spine, .45).p, .3, 150, 1, GR2, 6],
  ];
  for (const l of leaves) moon(...l, true);
  s.part({ outline: [...sL, ...sR.slice().reverse()], mid: stem.spine, angle: UP }, STEM, { w: 1.8, rib: false, paint: { angle: UP, wet: .5 } });
  for (let i = 2; i < 40; i++) { const t = Math.pow(i / 40, 1.15), e = along(stem.spine, t), h = half(t * N) * .86; s.line(spline([go(e.p, e.a - 1.57, h), go(e.p, e.a, 4 + h * .2), go(e.p, e.a + 1.57, h * s.rand(.2, .95))], false, 2), { w: .7, noBreak: true }); }

  const outer = []; for (let f = -TAU; f <= .001; f += .08) outer.push(S(f));
  s.part({ outline: spline([...outer, S(0), [c[0] + 118, c[1] + 14], S(0, 1)], true, 2), mid: outer, angle: 0 }, SH, { w: 2, rib: false, paint: { streak: .7, wet: .4 } });
  const seg = (f0, f1) => { const p = []; for (let f = f0; f <= f1 + .001; f += (f1 - f0) / 5) p.push(S(f, .03)); for (let f = f1; f >= f0 - .001; f -= (f1 - f0) / 5) p.push(S(f - .16, .97)); return p; };
  for (let i = 0, f = -.1; f > -14; i++, f -= .24 + .006 * i) if (i % 2 === 0) s.paint(seg(f - .22, f), i % 4 ? BAND : mix(BAND, RED, .5), { angle: -f, wander: 1, inset: .6, wet: .4 });
  s.at(s.z + 1);
  const sp = []; for (let f = -27; f <= -TAU + .01; f += .1) sp.push(S(f)); s.line(sp, { w: 1.9, noBreak: true });
  for (let f = -.12; f > -13; f -= .125) s.line(spline([S(f, .02), S(f - .05, .5), S(f - .17, .96)], false, 2), { w: f < -7 ? .5 : .8, noBreak: true });
  s.line(spline([S(0), [c[0] + 118, c[1] + 14], S(0, 1)], false, 2), { w: 1.8, noBreak: true });

  s.reseed(4);
  for (const l of leaves) moon(...l);
  s.part(tube(stem.spine.slice(-6), 16, 16), STEM, { w: 1 });

  // ---- fans
  const eyeRay = (b, a, L, col, eye, wide = 1) => {
    const f = s.part(form(RAY, b, go(b, a, L), { wide, bend: s.rand(-.025, .025), seed: s.sd() }), col, { w: 1.5, rib: false, paint: { wet: .5, wander: 1.6 } });
    const e = go(b, a, L * .845);
    if (eye) { s.paint(blob(e, L * .085, L * .066 * wide, { rotA: a, seed: s.sd() }), OCH, { angle: a, wander: .8 }); s.paint(blob(go(e, a, 2), L * .054, L * .04 * wide, { rotA: a, seed: s.sd() }), EYE, { angle: a, wander: .8, wet: .7 }); s.outline(blob(e, L * .085, L * .066 * wide, { rotA: a, seed: 3 }), { w: .7 }); }
    for (const o of [-.02, 0, .02]) s.line(spline([go(b, a + o * .8, L * .16), go(b, a + o, L * .45), go(b, a + o * 1.3, L * s.rand(.66, .74))], false, 2), { w: .6, noBreak: true, color: shade(col, -.5) });
  };
  const cup = (b, a, k, n = 3) => {
    const P = (x, y) => go(go(b, a, y * k), a + Math.PI / 2, x * k);
    s.part(spline([P(-7, -22), P(-27, 2), P(-36, 34), P(-30, 58), P(0, 64), P(30, 58), P(36, 34), P(27, 2), P(7, -22)], true, 2), GR2, { w: 1.6, paint: { angle: a } });
    for (let r = n - 1; r >= 0; r--) for (let i = 0; i <= 3 + (r > 0); i++) { const m = 3 + (r > 0), x = (i / m - .5) * (32 + r * 18), y = -12 + r * 20; s.part(form([[0, .3], [.4, .42], [.8, .22], [1, 0], [.8, -.22], [.4, -.42], [0, -.3]], P(x * .85, y), P(x * 1.08, y + 27), { seed: s.sd() }), r % 2 ? GR : GR2, { w: 1.1, rib: false }); s.line([P(x * .9, y + 6), P(x * 1.05, y + 21)], { w: .6, noBreak: true }); }
  };
  const fan = (b, a, L, n, spread, k) => {
    const o = go(b, a, 14 * k), order = []; for (let i = 0; i < n; i++) order.push(i); order.sort((x, y) => Math.abs(y - (n - 1) / 2) - Math.abs(x - (n - 1) / 2));
    for (const i of order) { const u = i / (n - 1) * 2 - 1; eyeRay(go(o, a + Math.PI / 2, u * 20 * k), a + u * spread, L * (1 - .1 * u * u) * s.rand(.96, 1.04), i % 2 ? RED : shade(RED, -.13), true, 1.1); }
    const m = n - 3; for (let i = 0; i < m; i++) { const u = i / (m - 1) * 2 - 1; eyeRay(go(o, a + Math.PI / 2, u * 22 * k), a + u * spread * .9, L * .55 * (1 - .06 * u * u) * s.rand(.93, 1.07), i % 2 ? OCH : shade(OCH, .18), false, 1.5); }
    s.at(s.z + 1); for (let i = 0; i < 17; i++) { const u = i / 16 * 2 - 1, e = go(o, a + u * spread * .8, L * s.rand(.27, .36)); s.line([go(o, a + u * .5, L * .1), e], { w: .8, noBreak: true }); s.dots([e], { r: 3.4, color: EYE, op: 1 }); }
    cup(b, a, k);
  };
  s.reseed(8);
  fan(stem.spine.at(-1), UP - .04, 300, 13, 1.38, 1.15);
  fan(arms[0].spine.at(-1), UP - .5, 158, 9, 1.0, .62);
  // a folded fan
  { const b = arms[1].spine.at(-1), a = UP + .12; for (const u of [-1, 1, -.5, .5, 0]) eyeRay(go(b, a + 1.57, u * 14), a + u * .17, 172 - Math.abs(u) * 18, u % 1 ? shade(RED, -.13) : RED, true, 1.2); cup(b, a, .72); }
  return s;
};
