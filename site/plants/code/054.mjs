// Cisternwort, a made-up plant.
//   roots      a round jar of a bulb, ringed, with two roots looping out and back like handles, and a beard of thin roots below
//   stem       one upright stem that passes through the middle of every leaf, ringed and slightly swollen above each
//   leaves     three round dishes, large to small, each full of rainwater, with a wavy rim and a lip that spills into the next one down;
//              a few strap leaves at the neck of the bulb; a young dish still rolled up at the top
//   flower     coral, petals swept back, a long yellow snout; each hangs from an arched stalk and dips its snout in the water, as if drinking (the strange part)
//   recognise  the stacked dishes of blue water, the drinking flowers, the jar with handles
import { Sheet, C, tube, form, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.teal, C.sap, .4), INSIDE = mix(C.sap, '#d3cc96', .42), STRAP = mix(C.sap, C.olive, .35), STEM = mix(C.olive, C.rust, .28), WATER = mix(C.ultra, C.teal, .22), CORAL = '#c65a41', SNOUT = '#dba541', JAR = mix(C.rust, C.tan, .55);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, TAU = Math.PI * 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 54, title: 'Cisternwort' });

  const drop = (p, r) => { s.part(spline([[p[0], p[1] - r * 2.1], [p[0] - r * .55, p[1] - r * .7], [p[0] - r * .9, p[1] + r * .15], [p[0] - r * .5, p[1] + r * .85], [p[0] + r * .4, p[1] + r * .9], [p[0] + r * .92, p[1] + r * .2], [p[0] + r * .5, p[1] - r * .75]], true, 1), WATER, { w: 1.2, paint: { inset: .4, wander: .8 } }); };

  // a dish of water: the bowl from outside, then the inside of the rim, then the water
  const dish = (c, rx, tilt, side, color) => {
    const R = (x, y) => [c[0] + x * Math.cos(tilt) - y * Math.sin(tilt), c[1] + x * Math.sin(tilt) + y * Math.cos(tilt)], ry = rx * .25, n = 34, ph = s.rand(0, 6), lip = side > 0 ? .2 : Math.PI - .2, rim = [], rs = [];
    for (let i = 0; i < n; i++) { const t = i / n * TAU, d = Math.abs(Math.atan2(Math.sin(t - lip), Math.cos(t - lip))), k = 1 + .03 * Math.sin(t * 8 + ph) + s.rand(-.008, .008) + (d < .22 ? .1 * (1 - d / .22) : 0); rs.push(k); rim.push(R(Math.cos(t) * rx * k, Math.sin(t) * ry * k + (d < .22 ? rx * .03 : 0) + rx * .014 * Math.sin(t * 8 + ph + 1))); }
    const front = rim.slice(0, n / 2 + 1), back = rim.slice(n / 2 + 1);
    const under = [[-.86, .2], [-.58, .36], [-.3, .47], [-.1, .55], [-.045, .64], [.045, .64], [.1, .55], [.31, .46], [.6, .35], [.87, .2]].map(([x, y]) => R(x * rx, y * rx * .82));
    s.part(spline([rim[n / 2], ...under, rim[0], ...[...back].reverse()], true, 2), color, { w: 1.9, paint: { angle: tilt, wet: .7, streak: 1.4 } });
    // ribs on the outside, forking near the rim
    for (let i = 2; i < 11; i++) { const t = Math.PI * i / 12, f = [Math.cos(t) * rx, Math.sin(t) * ry], x = Math.cos(t), b = R(x * rx * .05, rx * .46), e = R(f[0] * .97, f[1] + 5), m = R(x * rx * .52, rx * (.4 - x * x * .1)); const v = spline([b, m, e], false, 2); s.line(v, { w: 1, noBreak: true }); const at = along(v, .62); for (const d of [-1, 1]) s.line(spline([at.p, go(at.p, at.a + d * .35, rx * .07), R(Math.cos(t - d * .09) * rx * .97, Math.sin(t - d * .09) * ry + 6)], false, 2), { w: .55, noBreak: true }); }
    s.part(spline(rim, true, 2), INSIDE, { w: 1.8, paint: { angle: tilt, wet: .3 } });
    for (let i = 0; i < n; i++) if (i % 2) { const t = i / n * TAU; s.line([R(Math.cos(t) * rx * .86, Math.sin(t) * ry * .84 + 4), R(Math.cos(t) * rx * .95, Math.sin(t) * ry * .95 + 1)], { w: .6, noBreak: true }); }
    const wat = rim.map((_, i) => { const t = i / n * TAU, d = Math.abs(Math.atan2(Math.sin(t - lip), Math.cos(t - lip))); return R(Math.cos(t) * rx * (.87 + (d < .2 ? .14 * (1 - d / .2) : 0)), Math.sin(t) * ry * .83 + 4); });
    s.part(spline(wat, true, 2), WATER, { w: 1.3, paint: { angle: tilt, wet: .8, streak: 1.7 } });
    s.at(s.z + 1);
    for (const [k, a, b] of [[.72, .5, 1.3], [.74, 1.75, 2.75], [.55, 3.5, 4.4], [.7, 5, 5.9], [.5, 2.2, 2.9]]) { const q = []; for (let i = 0; i <= 8; i++) { const t = lerp(a, b, i / 8); q.push(R(Math.cos(t) * rx * k, Math.sin(t) * ry * k + 4)); } s.line(spline(q, false, 2), { w: .9, noBreak: true, color: '#e6e2cb' }); }
    return { c: R(0, 4), lip: R(Math.cos(lip) * rx * 1.09, Math.sin(lip) * ry * 1.09 + rx * .035), at: R, rx, ry };
  };
  const ripple = (p, w) => { s.at(s.z + 1); for (const k of [1, 1.65]) { const q = []; for (let i = 0; i <= 14; i++) { const t = lerp(-.35, Math.PI + .35, i / 14); q.push([p[0] + Math.cos(t) * w * k, p[1] + Math.sin(t) * w * k * .3]); } s.line(spline(q, false, 2), { w: 1.1, noBreak: true, color: '#efe9d0' }); } };

  // a flower with its snout in the water at p
  const drinker = (from, p, k, lift) => {
    const d = Math.sign(p[0] - from[0]), a = Math.PI / 2 + d * -.16, neck = go(p, a, -92 * k), st = s.part(tube([from, [lerp(from[0], neck[0], .45), Math.min(from[1], neck[1]) - lift], [neck[0] - d * 4, neck[1] - lift * .55], go(neck, a, 6)], 8, 6.5), STEM, { w: 1.4 });
    for (const t of [.3, .55]) { const at = along(st.spine, t); s.line([go(at.p, at.a + 1.57, 4), go(at.p, at.a - 1.57, 4)], { w: .8, noBreak: true }); }
    { const j = along(st.spine, .02); s.part(blob(j.p, 7.5, 9.5, { rotA: j.a, seed: s.sd() }), STEM, { w: 1.3 }); }
    const at = (x, y) => go(go(neck, a, y * k), a - 1.57, x * k), PET = [[0, .1], [.25, .2], [.6, .23], [.85, .12], [1, 0], [.84, -.13], [.58, -.21], [.25, -.17], [0, -.1]];
    const pet = (q, l, b, col) => { const f = s.part(form(PET, at(0, 34), go(at(0, 34), a + Math.PI + q, l * k), { bend: b, seed: s.sd() }), col, { w: 1.4, rib: false, paint: { wet: .6 } }); s.line(f.mid.slice(4, -8), { w: .8, noBreak: true }); for (const e of [-1, 1]) { const u = [.3, .5, .72].map((v) => { const m = along(f.mid, v); return go(m.p, m.a + e * 1.57, l * k * .085); }); s.line(spline(u, false, 2), { w: .55, noBreak: true }); } };
    pet(-.42, 78, .1, shade(CORAL, .2)); pet(.46, 76, -.1, shade(CORAL, .2));
    s.part(spline([at(-11, 24), at(-12, 42), at(-7, 66), at(-3.5, 94), at(3.5, 94), at(7, 66), at(12, 42), at(11, 24)], true, 1.5), SNOUT, { w: 1.4, paint: { angle: a } });
    for (const x of [-4, 0, 4]) s.line([at(x * 1.5, 44), at(x, 62), at(x * .4, 88)], { w: .7, noBreak: true });
    pet(-1.12, 72, .2, CORAL); pet(1.1, 74, -.2, CORAL); pet(.03, 66, .06, CORAL);
    s.part(blob(at(0, 35), 15 * k, 10 * k, { rotA: a + 1.57, seed: s.sd() }), mix(CORAL, C.rust, .7), { w: 1.3 });
    ripple(go(p, a, -2), 13 * k);
  };

  // ---- the jar: fine roots, handles, then the bulb
  s.reseed(5);
  for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1, x = 500 + u * 76, l = s.rand(60, 92) * (1 - Math.abs(u) * .25); s.part(tube([[x * .8 + 100, 1270], [x, 1306 - Math.abs(u) * 12], [x + u * 22 + s.rand(-8, 8), 1306 + l * .45], [x + u * 34 + s.rand(-14, 14), 1300 + l]], 7, 1.2), JAR, { w: 1 }); }
  for (const d of [-1, 1]) { const h = s.part(tube([[500 + d * 70, 1160], [500 + d * 140, 1136 + d * 5], [500 + d * 214, 1152], [500 + d * 238, 1212 + d * 8], [500 + d * 190, 1264], [500 + d * 126, 1272 - d * 4], [500 + d * 70, 1246]], 24, 15), JAR, { w: 1.6 }); s.hatch(h.spine, 6, { w: .7, gap: 8 }); }
  const J = [[462, 1064], [456, 1096], [418, 1122], [382, 1168], [380, 1220], [414, 1266], [462, 1292], [500, 1298], [540, 1291], [588, 1264], [618, 1218], [614, 1166], [580, 1120], [546, 1096], [538, 1064]];
  s.part(spline(J, true, 2), JAR, { w: 2, paint: { angle: .1, wet: .7, streak: 1.4 } });
  for (const [y, w, b] of [[1112, 54, 9], [1140, 88, 13], [1172, 108, 16], [1206, 112, 18], [1240, 96, 16], [1268, 64, 12]]) s.line(spline([[500 - w, y], [500 - w * .5, y + b * .8], [500, y + b], [500 + w * .5, y + b * .8], [500 + w, y]], false, 2), { w: 1 });
  for (const [y, w] of [[1160, 84], [1195, 98], [1230, 90]]) for (let i = 0; i < 12; i++) { const u = i / 11 * 2 - 1; s.line([[500 + u * w, y + 13 - u * u * 11], [500 + u * w + s.rand(-1, 1), y + 21 - u * u * 11]], { w: .7, noBreak: true }); }
  s.paint(spline([[414, 1152], [398, 1190], [404, 1222], [418, 1206], [420, 1178], [432, 1152]], true, 2), shade(JAR, .4), { wet: 0, angle: UP });

  // ---- strap leaves round the neck
  s.reseed(8);
  const SX = [[0, .1], [.3, .085], [.65, .09], [.88, .05], [1, 0], [.88, -.05], [.65, -.075], [.3, -.075], [0, -.1]];
  for (const [b, t, k, c] of [[[478, 1092], [98, 1170], .3, STRAP], [[524, 1092], [916, 1146], -.26, GREEN]]) { const f = s.part(form(SX, b, t, { bend: -k, wide: .8, seed: s.sd() }), c, { w: 1.6, rib: false }); s.line(f.mid.slice(3, -6), { w: 1 }); const L = Math.hypot(t[0] - b[0], t[1] - b[1]); for (const e of [-.036, -.018, .02, .038]) { const q = []; for (let i = 1; i < 9; i++) { const m = along(f.mid, i / 10); q.push(go(m.p, m.a + 1.57, e * L * (i > 7 ? .5 : 1))); } s.line(spline(q, false, 2), { w: .6 }); } }

  // ---- upward: a piece of stem, a dish, then the next piece out of its water
  s.reseed(13);
  const spine = [[500, 1090], [496, 960], [506, 700], [494, 470], [502, 270]], tiers = [[[497, 896], 326, .03, 1, GREEN], [[506, 634], 256, -.05, -1, mix(GREEN, C.sap, .5)], [[495, 412], 186, .05, 1, mix(GREEN, C.tealDeep, .25)]];
  const piece = (p, q, w0, w1) => { const t = s.part(tube([p, [lerp(p[0], q[0], .5) + 5, lerp(p[1], q[1], .5)], q], w0, w1), STEM, { w: 1.7 }); for (const u of [.2, .4, .6, .8]) { const a = along(t.spine, u), w = lerp(w0, w1, u) * .56; s.line(spline([go(a.p, a.a + 1.57, w), go(a.p, a.a + Math.PI, 3), go(a.p, a.a - 1.57, w)], false, 2), { w: 1, noBreak: true }); } s.hatch(t.spine, w0 * .3, { w: .6, gap: 9 }); return t; };
  const D = []; let from = [498, 1104], w = 32;
  for (const [i, [c, rx, tilt, side, col]] of tiers.entries()) { const t = piece(from, [c[0], c[1] + rx * .4], w, w - 4); if (i) D[i - 1].stem = t; const d = dish(c, rx, tilt, side, col); D.push(d); from = d.c; w -= 6; }
  { const t = piece(from, [502, 292], w, w - 5); D[2].stem = t; }
  D.forEach((d, i) => ripple([d.c[0], d.c[1] - 1], 18 - i * 2.6));

  // a collar of dry scales where the stem leaves the jar
  for (const [x, an, l] of [[472, -2.0, 40], [530, -1.1, 40], [488, -1.72, 46], [514, -1.4, 44]]) { const f = s.part(form([[0, .28], [.4, .36], [.8, .16], [1, 0], [.8, -.18], [.4, -.36], [0, -.28]], [x, 1106], go([x, 1106], an, l), { seed: s.sd() }), mix(JAR, C.ochre, .35), { w: 1.3, rib: false }); s.line(f.mid.slice(2, -5), { w: .6 }); }

  // ---- the young dish, still rolled up
  { const o = [[494, 304], [470, 262], [452, 200], [440, 128], [462, 104], [500, 92], [548, 98], [580, 76], [572, 128], [552, 196], [526, 262], [510, 304]]; s.part(spline(o, true, 2), GREEN, { w: 1.8, paint: { angle: UP, wet: .6 } });
    s.part(spline([[440, 128], [462, 104], [500, 92], [548, 98], [580, 76], [566, 116], [528, 136], [480, 142]], true, 2), INSIDE, { w: 1.6 });
    s.part(spline([[472, 126], [500, 112], [540, 110], [556, 108], [532, 126], [496, 134]], true, 2), WATER, { w: 1.1 });
    for (const q of [[[500, 292], [476, 220], [458, 146]], [[501, 292], [492, 220], [484, 150]], [[503, 292], [514, 220], [526, 146]], [[505, 290], [534, 206], [562, 126]]]) s.line(spline(q, false, 2), { w: .9, noBreak: true });
    s.line(spline([[528, 138], [518, 190], [496, 236], [484, 270]], false, 2), { w: 1.5 }); s.part(blob([502, 304], 14, 9), STEM, { w: 1.4 }); }

  // ---- water spilling from each lip
  s.reseed(19);
  for (const [i, n] of [[0, 3], [1, 3], [2, 3]]) { const l = D[i].lip, sd = [1, -1, 1][i]; for (let j = 0; j < n; j++) drop([l[0] + sd * (2 + j * 2), l[1] + 26 + j * (30 + j * 9)], 9 - j * 1.3); }

  // ---- the drinking flowers
  s.reseed(31);
  const S = (i, y) => [along(D[i].stem.spine, y).p[0], along(D[i].stem.spine, y).p[1]];
  drinker(S(2, .62), D[2].at(-98, 12), .86, 34); drinker(S(2, .4), D[2].at(88, 24), .78, 20);
  drinker(S(1, .42), D[1].at(132, 20), .98, 26); drinker(S(1, .3), D[1].at(-112, 32), .9, 16);
  drinker(S(0, .42), D[0].at(-176, 20), 1.12, 26); drinker(S(0, .3), D[0].at(150, 40), 1.05, 18);
  return s;
};
