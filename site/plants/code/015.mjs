// Garden tulip (Tulipa x gesneriana), a "broken" flamed one
//   roots    a pointed bulb in a thin brown papery skin that splits and peels, two small offsets beside it, a fringe of plain white roots under the base
//   stem     smooth, round, upright, one flower each
//   leaves   few, broad and lance-shaped, clasping the stem low down, blue-green with a bloom, wavy edged, veins all lengthwise
//   flower   a cup of six tepals in two rings of three; open in the sun it shows a dark blotch ringed yellow,
//            six stamens with big dark anthers and a stout three-lobed pistil
//   bud      a closed green egg, colouring from the tip
//   colours  crimson flames on cream
//   recognise by  the egg-shaped cup on a bare stem, the wavy broad leaves, the bulb
import { Sheet, C, tube, root, form, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, TAU = Math.PI * 2;
const RED = '#a8322e', CREAM = '#ecd9a6', DARK = '#2b2030', GR = mix(C.teal, '#a9b79c', .34), GR2 = mix(C.sap, '#a9b79c', .3), UNDER = mix(C.sap, '#dcdcc0', .58), STEM = mix(C.sap, '#a9b79c', .2), SKIN = '#96582f';
// half widths of a tepal along its length
const HW = [[0, .1], [.1, .23], [.25, .32], [.45, .36], [.65, .33], [.82, .22], [.94, .09], [1, 0]];
const hw = (t) => { for (let i = 1; i < HW.length; i++) if (t <= HW[i][0]) return lerp(HW[i - 1][1], HW[i][1], (t - HW[i - 1][0]) / (HW[i][0] - HW[i - 1][0])); return 0; };
const TEP = [...HW, ...HW.slice(0, -1).reverse().map(([x, y]) => [x, -y])];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 15, title: 'Tulip' });

  // a tepal with flames running up the middle and licking in from the rim
  const tepal = (b, tip, wide, bend, o = {}) => {
    const f = s.part(form(TEP, b, tip, { wide, bend, curl: o.curl ?? 0, jit: .012, seed: s.sd() }), o.ground ?? CREAM, { w: 1.7, rib: false, paper: '#f8edcf', paint: { wet: .3, streak: .7, wander: 2 } });
    const at = (t, u) => { const e = along(f.mid, Math.min(1, t / .95)); return go(e.p, e.a + 1.57, u * hw(t) * wide * f.L); }, d = o.density ?? 1, col = o.red ?? RED;
    // each lick runs up to a point, then drops back before the next one starts
    const licks = (q, base, pts) => { const r = [base]; for (const [t0, u0, t1, u1] of pts) { const j = s.rand(-.03, .03); r.push([t0, u0], [lerp(t0, t1, .55), lerp(u0, u1, .75) + j], [t1 + j, u1 + j]); } return r.map(([t, u]) => at(t, q * u)); };
    const side = [[.16, .24, .4, .46], [.3, .22, .56, .4], [.44, .17, .7, .36], [.58, .12, .82, .24], [.72, .07, .93, .1]];
    s.paint([at(.03, 0), ...licks(1, [.08, .3], side), at(.97, 0), ...licks(-1, [.08, .3], side).reverse()], col, { angle: f.angle, wet: .7, wander: 1.2 });
    for (const q of [-1, 1]) { const rim = [[.2, .74], [.32, .82], [.45, .86], [.6, .86], [.74, .84], [.86, .76], [.97, .5]].map(([t, u]) => at(t, q * u)); s.paint([...rim, at(.88, q * .56), ...[[.8, .68, .66, .4], [.66, .7, .5, .46], [.52, .72, .34, .52], [.38, .73, .24, .6]].flatMap(([t0, u0, t1, u1]) => [at(t0, q * u0), at(lerp(t0, t1, .5), q * lerp(u0, u1, .4)), at(t1 + s.rand(-.03, .03), q * u1), at(lerp(t0, t1, .55), q * lerp(u0, u1, .1))])], col, { angle: f.angle, wet: .7, wander: 1, inset: .6 }); }
    for (let i = 0; i < 16 * d; i++) { const q = i % 2 ? 1 : -1, t = s.rand(.24, .8), u = s.rand(.3, .85) * q, l = s.rand(.12, .22); s.line(spline([at(t, u), at(t + l * .5, u * 1.02), at(Math.min(.95, t + l), u * .94)], false, 2), { w: s.rand(1.4, 3.2), noBreak: true, color: i % 3 ? col : shade(col, .2) }); }
    s.at(s.z + 1);
    for (const u of [-.62, -.3, 0, .32, .64]) s.line(spline([.07, .35, .65, .93 - Math.abs(u) * .14].map((t) => at(t, u)), false, 2), { w: u ? .6 : 1, noBreak: true, color: '#5a1f1d' });
    return at;
  };

  // a broad leaf with a wavy edge; fold turns part of one edge over to show the pale underside
  const broad = (pts, W, col, o = {}) => {
    const mid = spline(pts, false, 2), n = 40, L = [], R = [], ph = s.rand(0, 6), w = (t) => W * Math.pow(Math.sin(Math.PI * Math.pow(lerp(.12, 1, t), .8)), .85);
    const E = (t, u) => { const e = along(mid, t); return go(e.p, e.a + 1.57, u * w(t) + (Math.abs(u) > .5 ? Math.sign(u) * 6 * Math.sin(t * 17 + ph * Math.sign(u)) * Math.sin(Math.PI * t) : 0)); };
    for (let i = 0; i <= n; i++) { L.push(E(i / n, -1)); R.push(E(i / n, 1)); }
    s.part({ outline: spline([...L.filter((_, i) => i % 2 === 0), ...R.filter((_, i) => i % 2 === 0).reverse().slice(1)], true, 2), mid, angle: along(mid, .5).a }, col, { w: 1.8, rib: false, paint: { wet: .6, streak: 1.4 } });
    for (const u of [-.78, -.56, -.36, -.17, 0, .18, .37, .57, .79]) { const p = []; for (let i = 0; i <= 10; i++) p.push(E(lerp(.02, .97 - Math.abs(u) * .1, i / 10), u * .95 * (Math.abs(u) > .5 ? 1 : 1))); s.line(spline(p, false, 3), { w: u ? .65 : 1.2, wob: .4 }); }
    if (o.fold) { const [q, a, b] = o.fold, p = [], r = []; for (let i = 0; i <= 12; i++) { const t = lerp(a, b, i / 12), k = Math.sin(Math.PI * i / 12); p.push(go(E(t, q), 0, 0)); r.push(E(t, q * (1 - .62 * k))); }
      s.part({ outline: spline([...p, ...r.reverse().slice(1, -1)], true, 2), mid, angle: along(mid, (a + b) / 2).a }, UNDER, { w: 1.5, rib: false });
      for (const k2 of [.25, .5, .75]) { const l = []; for (let i = 1; i <= 9; i++) { const t = lerp(a, b, i / 10); l.push(E(t, q * (1 - .62 * k2 * Math.sin(Math.PI * i / 10)))); } s.line(spline(l, false, 2), { w: .6, noBreak: true }); } }
  };

  // ---- roots and bulbs
  const fringe = (x, y, w, n, len) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, l = len * (1 - .3 * u * u) * s.rand(.72, 1.05); s.part(root([[x + u * w, y - 8], [x + u * w * 1.5 + s.rand(-7, 7), y + l * .45], [x + u * w * 2.1 + s.rand(-12, 12), y + l]], 6.5, 1.6), '#cdb27e', { w: 1 }); } };
  const bulb = (x, y, r, h, lean, peel) => { // y is the base
    const P = (u, v) => [x + u * r + lean * v * v * h, y - v * h], o = spline([P(-.25, -.02), P(-.72, .07), P(-1, .3), P(-.9, .56), P(-.5, .8), P(-.22, 1), P(-.14, 1.16), P(.12, 1.18), P(.24, 1), P(.54, .78), P(.94, .54), P(1, .28), P(.7, .06), P(.25, -.02)], true, 2);
    s.part(o, SKIN, { w: 1.8, paint: { angle: UP, wet: .7, streak: 1.6 } });
    const g = (u) => [P(u * .3, .02), P(u * .85, .16), P(u * .97, .36), P(u * .8, .62), P(u * .4, .86), P(u * .16, 1.08)];
    for (const u of [-.8, -.58, -.36, -.12, .14, .38, .6, .82]) s.line(spline(g(u), false, 2), { w: .75 });
    if (peel) { // the skin split open, with the white bulb under it
      s.part(spline([P(.12, .84), P(.34, .6), P(.5, .34), P(.36, .1), P(.1, .24), P(.02, .5)], true, 2), '#e8dbb4', { w: 1.4, paper: '#f8f0da', paint: { angle: UP, wet: .3 } });
      for (const u of [.16, .28]) s.line(spline([P(u, .7), P(u + .07, .42), P(u + .02, .2)], false, 2), { w: .5, noBreak: true });
      s.part(spline([P(.12, .84), P(.02, .5), P(.1, .24), P(-.12, .3), P(-.2, .5), P(-.08, .68)], true, 2), shade(SKIN, .25), { w: 1.3, paint: { angle: UP } });
    }
  };
  s.reseed(4);
  fringe(372, 1284, 22, 7, 76); fringe(606, 1290, 20, 7, 70); fringe(490, 1306, 42, 13, 78);
  

  // ---- stems
  const main = tube([[490, 1180], [496, 960], [486, 700], [498, 448]], 24, 17), left = tube([[368, 1208], [350, 1040], [270, 820], [206, 620], [196, 530]], 15, 12), right = tube([[616, 1216], [640, 1040], [716, 890], [788, 750], [802, 620]], 16, 12);
  s.reseed(6);
  // back leaves, then the stems, then the leaves that clasp them
  broad([[356, 1232], [292, 1130], [180, 1010], [70, 960]], 46, GR2, { fold: [1, .4, .8] });
  broad([[630, 1234], [712, 1150], [820, 1080], [925, 1100]], 44, GR2, {});
  broad([[500, 1190], [560, 1000], [612, 800], [588, 640]], 52, GR2, {});
  for (const t of [left, right, main]) { s.part(t, STEM, { w: 1.7, paint: { wet: .5 } }); for (const o of [-2.5, 3]) s.line(t.spine.filter((_, i) => i % 30 === 0).map((p) => [p[0] + o, p[1]]), { w: .5 }); }
  broad([[368, 1220], [352, 1110], [290, 970], [262, 800]], 36, GR, {});
  broad([[620, 1222], [664, 1090], [772, 930], [872, 850]], 42, GR, { fold: [-1, .35, .78] });
  broad([[486, 1200], [440, 1030], [392, 800], [330, 610]], 66, GR, { fold: [1, .42, .84] });
  broad([[496, 1204], [540, 1080], [596, 980], [668, 780]], 0.01 + 56, mix(GR, GR2, .3), { fold: [1, .3, .66] });
  s.part(form([[0, .3], [.4, .34], [.8, .16], [1, 0], [.8, -.18], [.4, -.36], [0, -.3]], [490, 1218], [488, 1118], { seed: 3, wide: .8 }), UNDER, { w: 1.5, rib: false }); for (const o of [-12, 0, 12]) s.line([[490 + o, 1200], [488 + o * .5, 1138]], { w: .6, noBreak: true });
  s.reseed(4); bulb(372, 1290, 46, 100, -.04, false); bulb(608, 1296, 44, 98, .05, false); bulb(490, 1312, 84, 138, 0, true);

  // ---- the bud
  s.reseed(9);
  { const b = left.spine.at(-1), a = UP - .06, k = 168, G2 = mix(GR2, CREAM, .35);
    const bt = (off, w, bend, col) => { const f = s.part(form(TEP, go(b, a + 1.57, off * .3), go(b, a + off * .003, k * (off ? .95 : 1)), { wide: w, bend, seed: s.sd() }), col, { w: 1.6, rib: false }); const tip = f.outline.filter((p) => dist(p, b) > k * .6); s.paint(tip, RED, { angle: a, wet: .5, wander: 2 }); for (let i = 0; i < 18; i++) { const u = (i / 17 - .5) * 1.7, e = along(f.mid, s.rand(.6, .74)), p = go(e.p, e.a + 1.57, u * .95 * hw(.66) * w * f.L); s.line([p, go(p, a + Math.PI, s.rand(12, 62))], { w: 2.8, noBreak: true, color: RED }); } s.at(s.z + 1); for (const u of [-.55, 0, .55]) s.line(spline([.05, .4, .7, .92].map((t) => { const e = along(f.mid, t); return go(e.p, e.a + 1.57, u * hw(t) * w * f.L); }), false, 2), { w: u ? .6 : 1, noBreak: true }); };
    bt(-22, .72, -.05, G2); bt(22, .72, .05, G2); bt(0, .78, .015, mix(GR2, CREAM, .22)); }

  // ---- the open flower, looking up at the sun and a little toward us
  { const c = [802, 562], sq = .8, Q = (a, r) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * sq];
    for (const [off, L, w] of [[.52, 176, 1.12], [-.52, 164, 1.22]]) for (let i = 0; i < 3; i++) { const a = UP + off + i * TAU / 3, l = L * s.rand(.96, 1.04), at = tepal(c, Q(a, l), w, s.rand(-.03, .03), { density: .8 });
      s.paint(spline([at(.03, -.9), at(.2, -.8), at(.33, -.4), at(.36, 0), at(.33, .4), at(.2, .8), at(.03, .9)], true, 2), '#d8a63c', { angle: a, wander: 1.5 });
      s.paint(spline([at(.03, -.9), at(.16, -.72), at(.26, -.34), at(.29, 0), at(.26, .34), at(.16, .72), at(.03, .9)], true, 2), DARK, { angle: a, wet: .5, wander: 1.5 }); }
    s.at(s.z + 1);
    for (let i = 0; i < 6; i++) { const a = UP + .3 + i * TAU / 6, p = Q(a, 26), e = Q(a, 60); s.line([Q(a, 8), p], { w: 3.4, noBreak: true, color: '#d8c79a' }); s.part(blob([lerp(p[0], e[0], .5), lerp(p[1], e[1], .5)], 21, 7.5, { rotA: Math.atan2(e[1] - p[1], e[0] - p[0]), seed: s.sd() }), '#5a4152', { w: 1.3 }); s.line([lerpP(p, e, .1), lerpP(p, e, .9)], { w: .8, noBreak: true, color: '#d9b04a' }); }
    for (let i = 0; i < 3; i++) s.part(blob(go(c, UP + i * TAU / 3, 9), 11, 8, { rotA: UP + i * TAU / 3, seed: s.sd() }), UNDER, { w: 1.3 });
    s.dots([c], { r: 2.4 }); }
  function lerpP(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }

  // ---- the cup
  s.reseed(16);
  { const b = [498, 452], H = 330, back = { red: shade(RED, -.18), ground: shade(CREAM, -.1), density: .5 };
    tepal([478, 440], [418, 452 - H * .97], .82, .02, back); tepal([518, 440], [584, 452 - H * .95], .82, -.02, back); tepal([498, 440], [502, 452 - H * 1.02], .8, 0, back);
    tepal([486, 452], [372, 452 - H * .9], .84, -.13, { curl: -.02 }); tepal([510, 452], [628, 452 - H * .92], .84, .13, { curl: .02 });
    tepal([498, 456], [492, 452 - H * .93], .92, .02, { density: 1.3 });
    s.part(blob(b, 15, 8, { seed: 5 }), STEM, { w: 1.4 }); }
  return s;
};
