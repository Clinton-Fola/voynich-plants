// Bearded iris (Iris x germanica), checked against photographs.
//   root     a thick, knobbly creeping stem lying at the surface, ringed with old leaf scars, with stringy roots below
//   leaves   sword-shaped, grey-green, in a flat fan, each folded round the next at the base; veins run the length
//   stem     stout and upright, with a few short branches that part from it at a narrow angle and turn up again
//   flowers  three to seven on a stem, opening one after another, each out of a papery sheath
//   flower   three broad petals standing up and arching together, three hanging down, darker, each with a yellow beard;
//            over each beard lies a pale arm with a two-pointed crest
//   buds     rolled tight, dark violet, pointed, standing in their sheaths
//   known by the standing and hanging petals, the beard, and the fan of swords
import { Sheet, C, tube, root, spline, along, lerp, mix, shade } from 'voynich-plants';

const FALL = '#59458f', STAND = '#8b7cb9', GREEN = mix(mix(C.sap, C.teal, .45), '#a9b5a0', .28), STEM = mix(C.sap, '#a9b08a', .25), BARK = '#b08d5e', SHEATH = '#a9925f', CREAM = '#f3ead0', BEARD = '#d9962b';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const DOWN = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 63, title: 'Iris' });

  // a petal: a middle line, and how wide it is along each side of it. The edge is ruffled
  const petal = (T, pts, W, color, { V = W, beard = false, ruffle = 1, k = 1, n = 5, under = false } = {}) => {
    const mid = spline(pts.map(T), false, 4), at = (t) => along(mid, t), wide = (A, t) => { const x = Math.min(.9999, t) * (A.length - 1), i = Math.floor(x), f = x - i, g = f * f * (3 - 2 * f); return lerp2(A[i], A[i + 1], g) * k; };
    const f1 = s.rand(0, 6), f2 = s.rand(0, 6), wave = (t, f) => 1 + ruffle * Math.max(0, t - .3) * (.13 * Math.sin(t * 19 + f) + .06 * Math.sin(t * 37 + f * 2));
    const side = (A, q, f, m = 1, to = .97) => { const e = []; for (let t = 0; t <= to; t += .035) { const o = at(t); e.push(go(o.p, o.a + q * DOWN, wide(A, t) * m * (m === 1 ? wave(t, f) : 1))); } return e; };
    const L = side(W, -1, f1), R = side(V, 1, f2), a = at(.6).a, ink = shade(color, -.5);
    s.part({ outline: spline([...L, at(1).p, ...[...R].reverse()], true, 2), mid, angle: a }, color, { w: 1.7, rib: false, paint: { wet: .5, wander: 2.2, streak: 1.2 } });
    s.paint(spline([...side(V, 1, f2, .95, .95), ...side(V, 1, f2, .45, .9).reverse()], true, 2), shade(color, -.22), { angle: a, wander: 2, dry: 2 });
    s.line(mid.slice(3, -6), { w: 1, noBreak: true, color: ink });
    for (let i = 1; i <= n; i++) for (const [A, q] of [[W, -1], [V, 1]]) { const m = i / (n + .7) + s.rand(-.03, .03); s.line(spline(side(A, q, 0, m, s.rand(.72, .95) - (i % 2) * .08).slice(2), false, 3), { w: .6, color: ink }); }
    // creases running in from the ruffled edge
    for (const [e, A, q] of [[L, W, -1], [R, V, 1]]) for (let i = 11; i < e.length - 2; i += 3) { const t = i * .035, o = at(t - .06); s.line([e[i], go(o.p, o.a + q * DOWN, wide(A, t) * s.rand(.62, .78))], { w: .6, noBreak: true, color: ink }); }
    if (beard) {
      s.at(s.z + 1);
      for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const t = .1 + i * .038, o = at(t), b = o.a + q * (.95 - i * .06); s.line([go(o.p, b, k * .04), go(o.p, b, k * (.13 + .012 * i) * s.rand(.85, 1.15))], { w: 1.1, noBreak: true, color: CREAM }); }
      s.at(s.z + 1);
      for (let i = 0; i < 74; i++) { const t = .04 + .42 * i / 74, o = at(t), n = go(o.p, o.a + DOWN, k * s.rand(-.028, .028)), l = k * s.rand(.045, .085) * (1.1 - .5 * i / 74); s.line([n, go(n, o.a + s.rand(-1.15, 1.15), l)], { w: s.rand(1.2, 2.1), noBreak: true, color: i % 3 ? BEARD : i % 2 ? '#efc968' : '#b9762a' }); }
    }
  };
  const lerp2 = (a, b, t) => a + (b - a) * t;
  // the arm over the beard, with its two-pointed crest
  const arm = (T, x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), P = (t, d) => { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; return T([x - Math.sin(a) * d * w, y + Math.cos(a) * d * w]); };
    s.part(spline([P(0, -.35), P(.35, -.85), P(.75, -1.1), P(1.08, -.75), P(.95, 0), P(1.1, .7), P(.75, 1.1), P(.35, .85), P(0, .35)], true, 1.5), mix(shade(STAND, .3), '#d3bede', .5), { w: 1.4, paint: { inset: .8, wander: 1.4 } });
    s.line([P(.05, 0), P(.92, 0)], { w: .9, noBreak: true }); for (const d of [-.5, .5]) s.line(spline([P(.12, d * .5), P(.55, d * 1.1), P(.95, d * 1.1)], false, 2), { w: .55, noBreak: true }); };

  // the flower, from three sides. c is where the petals meet
  const flower = (c, k, view, { tilt = 0, flip = 1, dk = 0 } = {}) => {
    const T = ([x, y]) => { const X = x * flip * k, Y = y * k; return [c[0] + X * Math.cos(tilt) - Y * Math.sin(tilt), c[1] + X * Math.sin(tilt) + Y * Math.cos(tilt)]; };
    const F = shade(FALL, dk), S = shade(STAND, dk), p = (pts, W, col, o = {}) => petal(T, pts, W, col, { k, ...o });
    if (view === 'front') {
      p([[0, 0], [.03, -.5], [-.03, -.95], [.02, -1.24]], [.06, .22, .42, .5, .44, .2], shade(S, -.24), { n: 4 });
      p([[0, .02], [-.32, -.12], [-.66, .04], [-.84, .42], [-.82, .92]], [.05, .11, .2, .3, .33, .17], F, { V: [.05, .1, .2, .3, .3, .15], beard: true });
      p([[0, .02], [.3, -.1], [.62, .02], [.84, .36], [.9, .8]], [.05, .11, .22, .31, .29, .15], F, { V: [.05, .1, .2, .3, .32, .17], beard: true });
      p([[-.02, .02], [-.22, -.32], [-.32, -.74], [-.06, -1.2]], [.06, .16, .27, .33, .3, .16], S, { V: [.05, .13, .27, .36, .33, .14] });
      p([[.03, .02], [.24, -.34], [.33, -.72], [.13, -1.12]], [.05, .15, .3, .37, .3, .13], shade(S, .06), { V: [.06, .15, .27, .34, .29, .15] });
      arm(T, -.02, -.04, -.27, -.16, .1); arm(T, .02, -.04, .26, -.15, .1);
      p([[0, 0], [.02, .26], [.05, .7], [-.03, 1.24]], [.07, .15, .33, .46, .45, .23], shade(F, .05), { V: [.07, .14, .3, .44, .42, .22], beard: true, n: 6 });
      arm(T, 0, -.15, .01, .1, .13);
    } else if (view === 'turned') {
      p([[0, 0], [-.12, .22], [-.27, .58], [-.2, .98]], [.05, .1, .19, .26, .23, .12], mix(shade(F, -.15), STAND, .25), { n: 3 });
      p([[-.04, 0], [-.24, -.46], [-.22, -.9], [-.02, -1.2]], [.05, .2, .36, .42, .34, .16], shade(S, -.24), { n: 4 });
      p([[0, .02], [-.36, -.13], [-.76, -.02], [-1.02, .4], [-1.0, .74]], [.05, .08, .12, .2, .22, .12], F, { V: [.05, .09, .15, .19, .18, .1], beard: true, n: 3 });
      p([[-.04, .02], [-.2, -.3], [-.3, -.66], [-.2, -1.02]], [.05, .13, .22, .28, .26, .13], shade(S, -.06), { V: [.05, .13, .28, .36, .3, .14] });
      p([[.02, .02], [.13, -.38], [.18, -.8], [-.02, -1.24]], [.06, .2, .4, .48, .42, .2], shade(S, .06), { V: [.06, .15, .28, .33, .3, .17], n: 6 });
      p([[0, 0], [.34, -.04], [.6, .3], [.62, .78], [.52, 1.2]], [.06, .13, .28, .39, .39, .2], shade(F, .05), { V: [.06, .13, .28, .42, .41, .22], beard: true, n: 6 });
      arm(T, -.02, -.07, .28, -.09, .12);
    } else {
      p([[0, 0], [-.22, -.5], [-.34, -.92], [-.18, -1.2]], [.05, .16, .3, .36, .3, .15], shade(S, -.2), { n: 3 });
      p([[0, 0], [.24, -.48], [.36, -.88], [.2, -1.14]], [.05, .2, .3, .32, .28, .14], shade(S, -.12), { n: 3 });
      p([[0, 0], [-.28, .02], [-.5, .3], [-.56, .7], [-.44, 1.12]], [.05, .13, .28, .4, .38, .2], F, { V: [.05, .12, .26, .35, .36, .2], beard: true, n: 5 });
      p([[0, 0], [.3, .0], [.56, .25], [.68, .62], [.62, 1.0]], [.05, .13, .24, .36, .36, .19], shade(F, .06), { V: [.05, .13, .26, .37, .36, .2], beard: true, n: 5 });
      arm(T, 0, -.02, -.27, -.03, .1); arm(T, 0, -.02, .28, -.04, .1);
      p([[0, .1], [.03, -.3], [-.03, -.72], [.05, -1.06]], [.07, .16, .36, .45, .4, .2], shade(S, .08), { V: [.07, .18, .34, .42, .38, .2], n: 6 });
    }
  };

  // a bud: petals rolled round each other, coming to a point. open: a rolled petal starting to let go
  const bud = (p, a, L, loose = 0) => {
    const at = (x, y) => go(go(p, a, x * L), a + DOWN, y * L), S = (q) => spline(q.map(([x, y]) => at(x, y)), true, 1.5);
    if (loose) s.part(S([[.1, .02], [.35, .22], [.62, .36], [.86, .34], [.8, .2], [.55, .08]]), shade(STAND, -.1), { w: 1.4, paint: { angle: a } });
    s.part(S([[0, -.1], [.25, -.19], [.6, -.17], [.9, -.06], [1.02, .02], [.88, .09], [.6, .18], [.25, .19], [0, .1]]), FALL, { w: 1.6, paint: { angle: a, wet: .5 } });
    s.part(S([[.05, .06], [.4, -.1], [.75, -.12], [1.0, .01], [.86, .09], [.6, .18], [.25, .19]]), mix(FALL, STAND, .45), { w: 1.3, paint: { angle: a } });
    for (const d of [-.02, .06, .12]) s.line(spline([at(.2, d + .05), at(.55, d), at(.92, d * .3 + .01)], false, 2), { w: .6, noBreak: true });
  };
  // the papery sheath a flower or bud comes out of, green below and brown at its tip
  const sheath = (p, a, L, w) => { const at = (x, y) => go(go(p, a, x * L), a + DOWN, y * w); for (const [q, c] of [[-1, mix(STEM, SHEATH, .4)], [1, mix(STEM, SHEATH, .7)]]) { s.part(spline([at(0, -q * .5), at(.3, -q * .55), at(.66, q * .1), at(1, q * (.8 + s.rand(-.1, .2))), at(.68, q * 1.12), at(.3, q * 1.02), at(0, q * .6)], true, 2), c, { w: 1.4, paint: { angle: a } }); s.paint(spline([at(.62, q * .3), at(1, q * .85), at(.68, q * 1.05)], true, 2), '#8f6b41', { angle: a, dry: 2 }); for (const d of [.2, .55, .85]) s.line(spline([at(.06, q * d * .7), at(.4, q * d), at(.8, q * (.4 + d * .5))], false, 2), { w: .6, noBreak: true }); } };

  // a sword leaf along a curve
  const sword = (pts, w, color, under = 0) => {
    const mid = spline(pts, false, 6), prof = (t) => (.82 + .18 * Math.sin(Math.PI * t)) * Math.min(1, Math.pow((1 - t) * 3.6, .8)), e = (q, k = 1, from = 0, to = .965) => { const r = []; for (let t = from; t <= to; t += .045) { const o = along(mid, t); r.push(go(o.p, o.a + q * DOWN, w * k * prof(t) * (k === 1 ? s.rand(.97, 1.03) : 1))); } return r; };
    s.part({ outline: spline([...e(-1), mid.at(-1), ...e(1).reverse()], true, 3), mid, angle: along(mid, .5).a }, color, { w: 1.8, rib: false, paint: { wander: 2.2 } });
    s.paint(spline([...e(1, .97), ...e(1, .35).reverse()], true, 3), shade(color, -.2), { angle: along(mid, .5).a, wander: 1.6, dry: 2 });
    for (const k of [.12, .36, .6, .82]) for (const q of [-1, 1]) s.line(spline(e(q, k, s.rand(0, .08), .93 - k * .16 + s.rand(-.05, .02)), false, 5), { w: k < .2 ? 1 : .6 });
  };
  const stem = (pts, w0, w1) => { const t = s.part(tube(pts, w0, w1), STEM, { w: 1.7 }); for (const d of [-.2, .22]) s.line(t.spine.map((p, i) => { const o = along(t.spine, i / t.spine.length); return go(p, o.a + DOWN, d * w0); }).slice(8, -8), { w: .6 }); return t; };
  // the leafy bract hugging the stem where a branch parts from it
  const bract = (p, a, L, w, q) => { const at = (x, y) => go(go(p, a, x * L), a + DOWN * q, y * w); s.part(spline([at(-.12, -.7), at(.3, -.5), at(.7, .3), at(1, 1), at(.66, 1.25), at(.3, 1.05), at(-.05, .7)], true, 2), mix(GREEN, SHEATH, .3), { w: 1.5, paint: { angle: a } }); for (const d of [.1, .5]) s.line(spline([at(0, d * .5), at(.4, d), at(.85, .7 + d * .4)], false, 2), { w: .6, noBreak: true }); };

  // ---- roots, then the creeping stem
  s.reseed(1);
  for (let i = 0; i < 28; i++) { const x = 220 + i * 21 + s.rand(-6, 6), l = s.rand(70, 126), d = (x - 500) / 500 * 60 + s.rand(-24, 24), y0 = x > 640 ? 1224 - (x - 640) * .1 : 1240; s.part(root([[x, y0], [x + d * .3 + s.rand(-8, 8), y0 + l * .4], [x + d * .6 + s.rand(-9, 9), y0 + l * .72], [x + d, y0 + l]], s.rand(8, 13), 1.6), '#d2b98e', { w: 1.05 }); }
  // ---- back leaves of both fans
  s.reseed(2);
  sword([[660, 1190], [690, 980], [760, 790], [880, 640]], 27, shade(GREEN, -.12));
  sword([[640, 1190], [630, 960], [640, 740], [610, 560]], 29, shade(GREEN, -.14));
  sword([[424, 1190], [414, 940], [392, 700], [400, 540]], 28, shade(GREEN, -.2));
  sword([[676, 1190], [716, 1010], [812, 860], [930, 760]], 26, shade(GREEN, -.2));
  sword([[396, 1190], [330, 960], [224, 790], [120, 690]], 27, shade(GREEN, -.18));
  sword([[410, 1190], [370, 960], [300, 740], [290, 560]], 30, shade(GREEN, -.12));
  sword([[440, 1190], [470, 960], [520, 760], [530, 600]], 30, shade(GREEN, -.1));

  // ---- the stem behind, with its flower and a bud
  s.reseed(3);
  const Bp = tube([[652, 1190], [676, 980], [700, 760], [724, 580], [748, 440]], 21, 13).spine, b1 = along(Bp, .3);
  { const br = stem([b1.p, [712, 880], [778, 764], [832, 660]], 13, 10); }
  stem([[652, 1190], [676, 980], [700, 760], [724, 580], [748, 440]], 21, 13); bract(go(b1.p, b1.a, -14), b1.a, 100, 15, 1);
  bud([838, 652], -1.15, 124, 1); sheath([823, 682], -1.12, 92, 18);
  sheath([728, 556], -1.4, 96, 21);
  flower([750, 424], 152, 'gap', { tilt: .14, dk: -.07 });

  // ---- the main stem, its branches, then its flowers
  s.reseed(4);
  const Ap = tube([[428, 1190], [440, 960], [424, 720], [428, 500], [436, 330]], 25, 15).spine, a1 = along(Ap, .2), a2 = along(Ap, .44);
  stem([a1.p, [414, 900], [346, 790], [280, 700], [244, 610]], 15, 11);
  stem([a2.p, [444, 726], [482, 640], [514, 556]], 13, 10);
  stem([[428, 1190], [440, 960], [424, 720], [428, 500], [436, 330]], 25, 15);
  bract(go(a1.p, a1.a, -16), a1.a, 118, 17, -1); bract(go(a2.p, a2.a, -14), a2.a, 100, 16, 1);
  bud([516, 552], -1.22, 122); sheath([503, 584], -1.2, 92, 19);
  sheath([277, 694], -2.0, 92, 20);

  // ---- front leaves, wrapped round the foot of the stems
  s.reseed(5);
  sword([[388, 1196], [330, 1030], [220, 880], [92, 800]], 27, GREEN);
  sword([[404, 1196], [366, 1010], [338, 850], [352, 690]], 31, mix(GREEN, C.sap, .25));
  sword([[466, 1196], [510, 1020], [556, 860], [566, 700]], 30, GREEN);
  sword([[678, 1194], [740, 1040], [840, 910], [950, 860]], 26, GREEN);
  sword([[626, 1196], [604, 1040], [612, 900], [650, 780]], 29, mix(GREEN, C.sap, .25));
  sword([[662, 1200], [702, 1080], [748, 980], [760, 860]], 27, mix(GREEN, '#c9cfae', .15));
  sword([[430, 1202], [420, 1070], [444, 960], [482, 850]], 31, mix(GREEN, '#c9cfae', .15));
  sword([[398, 1202], [350, 1110], [262, 1020], [150, 990]], 24, mix(GREEN, C.sap, .2));

  // the creeping stem, over the leaf bases
  s.reseed(8);
  const knob = (pts, col) => { const o = spline(pts, true, 3); s.part(o, col, { w: 1.9, paint: { wet: .5 } }); };
  knob([[560, 1190], [610, 1184], [648, 1166], [690, 1172], [724, 1178], [764, 1150], [812, 1146], [838, 1172], [822, 1208], [776, 1222], [742, 1240], [690, 1238], [630, 1254], [556, 1256]], shade(BARK, -.06));
  knob([[176, 1222], [190, 1180], [236, 1162], [282, 1172], [312, 1196], [350, 1180], [414, 1168], [470, 1180], [506, 1194], [548, 1172], [598, 1180], [616, 1220], [580, 1258], [520, 1264], [470, 1254], [410, 1268], [350, 1258], [300, 1266], [236, 1262]], BARK);
  for (const [x, y, r, b] of [[228, 1224, 30, -7], [262, 1224, 36, -9], [300, 1230, 30, -8], [346, 1222, 32, -9], [386, 1222, 40, -10], [430, 1220, 38, 8], [474, 1220, 32, 9], [520, 1220, 38, 10], [562, 1224, 32, 9], [640, 1216, 30, 9], [676, 1210, 32, 9], [716, 1204, 32, 10], [754, 1202, 28, 9]]) { s.line(spline([[x + b * .2, y - r], [x + b, y], [x, y + r]], false, 2), { w: 1.1 }); s.line(spline([[x + b * .9, y - r * .8], [x + b * 1.6, y], [x + b * .7, y + r * .75]], false, 2), { w: .6 }); s.dots(spline([[x + b * 1.6, y - r * .6], [x + b * 2.3, y], [x + b * 1.5, y + r * .6]], false, 2), { r: 1.3, gap: s.rand(8, 11), op: .8 }); }


  s.reseed(6);
  flower([238, 596], 140, 'turned', { tilt: -.2, flip: -1 });
  s.reseed(7);
  flower([438, 306], 162, 'front', { tilt: .03 });
  return s;
};
