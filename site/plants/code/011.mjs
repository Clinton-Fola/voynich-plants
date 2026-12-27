// Common columbine (Aquilegia vulgaris)
//   roots    a stout dark upright rootstock with thick side roots
//   stem     thin, upright, a little downy, branching in the upper half, with small three-part bracts at the forks
//   leaves   mostly from the base on long stalks: three groups of three leaflets, each a blunt fan cut into three round lobes; bluish green
//   flower   nods. five pointed sepals spread like wings; between them five petals, each a blunt cup running back into a hooked spur; yellow stamens bunched at the mouth
//   fruit    five upright pods joined at the base, each with a thin beak
//   colours  blue violet, paler at the petal rims
//   recognise by  the ring of hooked spurs above a nodding flower, and the fan leaflets in threes
import { Sheet, C, tube, root, form, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const VIO = '#5b5a9c', PET = '#7a70ad', RIM = '#b9b3d0', GR = mix(C.teal, C.sap, .45), GR2 = mix(C.teal, '#c9cdb0', .4), STEM = mix(C.sap, C.olive, .4), GOLD = '#d2a23a';
const SEPAL = [[0, .05], [.15, .1], [.38, .23], [.6, .24], [.82, .12], [1, 0], [.84, -.11], [.6, -.22], [.36, -.23], [.15, -.11], [0, -.05]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 11, title: 'Columbine' });

  // a leaflet: a fan with three blunt lobes, each nicked again
  const fan = (b, a, L, col) => {
    const pts = [b], k = [s.rand(.92, 1.08), s.rand(.94, 1.06), s.rand(.92, 1.08)];
    for (let i = 0; i <= 44; i++) {
      const u = i / 22 - 1, v = Math.abs(u), lobe = u < -.36 ? 0 : u > .36 ? 2 : 1;
      let r = (1 - .2 * v * v) * k[lobe];
      r *= 1 - .38 * Math.exp(-(((v - .36) / .075) ** 2)) - .13 * Math.exp(-(((v - .72) / .045) ** 2)) - .1 * Math.exp(-(((v - .03) / .04) ** 2));
      if (v > .93) r *= 1 - (v - .93) * 3.5;
      pts.push(go(b, a + u * 1.12, L * r));
    }
    const outline = spline(pts, true, 1.6);
    s.part({ outline, mid: [b, go(b, a, L * .8)], angle: a }, col, { w: 1.4, rib: false, paint: { angle: a, inset: 1, wander: 1.8 } });
    for (const u of [-.55, 0, .55]) {
      const e = go(b, a + u * 1.12, L * .82), m = go(b, a + u * .8, L * .42);
      s.line(spline([b, m, e], false, 2), { w: .8, noBreak: true });
      for (const q of [-1, 1]) s.line(spline([m, go(m, a + u * 1.12 + q * .42, L * .2), go(m, a + u * 1.12 + q * .3, L * .37)], false, 2), { w: .5, noBreak: true });
    }
  };
  // three leaflets on short stalks
  const three = (p, a, L, col) => {
    const ends = [-1, 1, 0].map((q) => { const an = a + q * 1.12 + s.rand(-.08, .08); return [an, go(p, an, L * (q ? .22 : .42)), q]; });
    for (const [, e] of ends) s.part(tube([p, lerp2(p, e, .5), e], 4, 3), STEM, { w: 1 });
    for (const [an, e, q] of ends) fan(e, an, L * (q ? .86 : 1) * s.rand(.94, 1.06), col);
  };
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  // a whole leaf: three groups of three
  const bigLeaf = (pts, a, L, col, sub = [.62, .62, .74]) => {
    const st = tube(pts, 9, 5), p = st.spine.at(-1);
    const arms = [[-1, sub[0]], [1, sub[1]], [0, sub[2]]].map(([q, k]) => { const an = a + q * 1.15, e = go(p, an, L * k); return [an, tube([p, go(go(p, an, L * k * .5), an + 1.5, q * -5), e], 5, 4), e]; });
    for (const [, t] of arms) s.part(t, STEM, { w: 1.1 });
    s.part(st, STEM, { w: 1.4 });
    for (const [an, , e] of arms) three(e, an, L * .56, col);
  };

  // nodding flower from the side. c is where the stalk meets it, a the way the mouth points
  const nod = (c, a, k, ped) => {
    const P = (x, y) => go(go(c, a, y * k), a - Math.PI / 2, x * k);
    const sep = (b, t, wide, bend, col = VIO) => { const f = s.part(form(SEPAL, P(...b), P(...t), { wide, bend, seed: s.sd() }), col, { w: 1.5, rib: false, paint: { wet: .5, streak: 1.2 } }); for (const o of [-.09, -.04, .02, .07]) s.line(spline([.12, .45, .85].map((t2) => { const q = along(f.mid, t2); return go(q.p, q.a + 1.57, o * f.L * Math.sin(Math.PI * (t2 * .85 + .1))); }), false, 2), { w: .6, noBreak: true, color: shade(VIO, -.45) }); };
    // a petal with its spur: x is its place across the flower, hook the way the spur tip turns
    const petal = (x, w, hook, len, spur, col) => {
      const top = -spur, lean = x * .42;
      const pts = [[x - w * .3 + lean * .1, 0], [x + lean * .55 - 6, top * .55], [x + lean * .7 - 4, top * .85], [x + lean * .6 + hook * 5, top * 1.03], [x + lean * .3 + hook * 14, top * 1.02], [x + lean * .3 + hook * 17, top * .88], [x + lean * .4 + hook * 11, top * .85]];
      const L = [[x - w * .5, len * .62], [x - w * .47, len * .3], [x - w * .32, 0], [x + lean * .5 - 6.5, top * .5]], R = [[x + lean * .5 + 6.5, top * .5], [x + w * .32, 0], [x + w * .47, len * .3], [x + w * .5, len * .62]];
      const cx = x + lean * .55, h = hook, tipOut = [[cx - h * 5, top * .82], [cx - h * 2, top * 1.0], [cx + h * 8, top * 1.08], [cx + h * 18, top * 1.0], [cx + h * 20, top * .86], [cx + h * 14, top * .8], [cx + h * 11, top * .9], [cx + h * 6, top * .84]];
      const cap = h > 0 ? tipOut : tipOut.slice().reverse();
      const rim = [[x + w * .4, len * .9], [x + w * .12, len * 1.0], [x - w * .15, len * .98], [x - w * .42, len * .88]];
      const outline = spline([...L, ...cap, ...R, ...rim].map((q) => P(...q)), true, 1.6);
      s.part({ outline, mid: [P(x, len), P(x, top)], angle: a }, col, { w: 1.5, rib: false, paint: { angle: a, wet: .5, wander: 1.8, inset: .8 } });
      s.paint(spline([[x + w * .46, len * .64], ...rim, [x - w * .46, len * .64], [x, len * .72]].map((q) => P(...q)), true, 1.6), RIM, { angle: a + 1.57, wander: 1.2, streak: .6 });
      for (const o of [-.28, 0, .28]) s.line(spline([P(x + o * w * 1.05, len * .84), P(x + o * w * .8, len * .3), P(cx * .6 + x * .4 + o * 10, top * .4)], false, 2), { w: .6, noBreak: true, color: shade(VIO, -.45) });
    };
    sep([-26, 2], [-104, -34], .9, .08); sep([26, 2], [108, -28], .95, -.08);
    petal(2, 40, 1, 66, 72, shade(PET, -.12));
    s.part(tube(ped, 6, 7), STEM, { w: 1.3 });
    // stamens hang out of the mouth
    s.at(s.z + 1);
    for (let i = 0; i < 22; i++) { const u = (i / 21) * 2 - 1, x = u * 27 + s.rand(-2, 2), y = 112 - u * u * 18 - s.rand(0, 17); s.line(spline([P(x * .4, 40), P(x * .8, y * .75), P(x, y)], false, 2), { w: .8, noBreak: true, color: '#7b6a34' }); s.dots([P(x, y), P(x, y + 2.2), P(x, y + 4.4)], { r: 2.7, gap: 1, color: GOLD, op: 1 }); }
    petal(-55, 42, 1, 70, 70, shade(PET, -.06)); petal(55, 42, -1, 68, 74, shade(PET, -.06));
    sep([-42, 4], [-138, 46], 1, -.1); sep([42, 4], [136, 54], 1, .1);
    petal(-27, 52, 1, 84, 86, PET); petal(28, 52, -1, 82, 80, PET);
    sep([0, -6], [3, 70], .95, .03, shade(VIO, .06));
  };

  // the flower looking at us: five sepals, five cups between them, spurs showing behind
  const face = (c, R, tilt, turn) => {
    const Q = (ang, r) => { const x = Math.cos(ang) * r, y = Math.sin(ang) * r * tilt; return [c[0] + x * Math.cos(turn) - y * Math.sin(turn), c[1] + x * Math.sin(turn) + y * Math.cos(turn)]; };
    for (let i = 0; i < 5; i++) { const an = UP + i * 1.2566 + .06, e = Q(an, R * s.rand(.95, 1.05)), f = s.part(form(SEPAL, Q(an, R * .12), e, { wide: 1.15, bend: s.rand(-.05, .05), seed: s.sd() }), VIO, { w: 1.6, rib: false, paint: { wet: .5, streak: 1.2 } });
      for (const o of [-.1, -.05, 0, .05, .1]) s.line(spline([.3, .6, .92].map((t) => { const q = along(f.mid, t); return go(q.p, q.a + 1.57, o * f.L * (1.25 - t)); }), false, 2), { w: .6, noBreak: true, color: shade(VIO, -.45) }); }
    for (let i = 0; i < 5; i++) { const an = UP + (i + .5) * 1.2566 + .06, pts = [];
      for (const [da, r] of [[-.1, .12], [-.42, .3], [-.47, .5], [-.33, .64], [-.12, .67], [.1, .66], [.33, .64], [.47, .5], [.42, .3], [.1, .12]]) pts.push(Q(an + da, R * r * s.rand(.98, 1.03)));
      s.part(spline(pts, true, 1.6), RIM, { w: 1.5, paint: { angle: an, wet: .3 } });
      s.paint(spline([[-.1, .12], [-.36, .3], [-.3, .46], [0, .52], [.3, .46], [.36, .3], [.1, .12]].map(([d, r]) => Q(an + d, R * r)), true, 1.6), PET, { angle: an, wet: .6 });
      s.paint(spline([[-.16, .2], [-.2, .32], [0, .38], [.2, .32], [.16, .2]].map(([d, r]) => Q(an + d, R * r)), true, 1.6), shade(VIO, -.45), { angle: an, wet: .7 });
      for (const d of [-.3, -.1, .1, .3]) s.line([Q(an + d * .9, R * .44), Q(an + d, R * .6)], { w: .6, noBreak: true, color: shade(VIO, -.45) }); }
    s.at(s.z + 1);
    for (let i = 0; i < 34; i++) { const r = R * .29 * Math.sqrt((i + 1) / 34), an = i * 2.4, e = Q(an, r); s.line([Q(an, r * .2), e], { w: .7, noBreak: true, color: '#7b6a34' }); }
    s.at(s.z + 1);
    for (let i = 0; i < 34; i++) { const e = Q(i * 2.4, R * .29 * Math.sqrt((i + 1) / 34)); s.dots([e, go(e, i, 1.6)], { r: 3, gap: 1, color: i % 4 ? GOLD : shade(GOLD, -.3), op: 1 }); }
  };

  const bud = (p, a, k) => {
    const P = (x, y) => go(go(p, a, y * k), a - Math.PI / 2, x * k);
    for (const [x, h] of [[-13, 1], [13, -1], [0, 1]]) s.part(tube([P(x * .8, 12), P(x * 1.25, -14), P(x * 1.1 + h * 3, -25), P(x + h * 9, -23)], 9 * k, 5 * k), PET, { w: 1.2 });
    const o = spline([P(-14, 0), P(-21, 22), P(-15, 48), P(0, 72), P(15, 48), P(21, 22), P(14, 0), P(0, -4)], true, 1.6);
    s.part(o, mix(VIO, C.sap, .3), { w: 1.5, paint: { angle: a } });
    for (const x of [-8, 7]) s.line(spline([P(x * .6, 0), P(x * 1.3, 25), P(x * .3, 66)], false, 2), { w: 1, noBreak: true });
  };
  const pods = (p, a, k) => {
    for (const [d, L] of [[-.5, 78], [.5, 80], [-.25, 90], [.27, 88], [0, 94]]) { const an = a + d, P = (x, y) => go(go(p, an + d * -.25 * y / 90, y * k), an + 1.57, x * k);
      s.part(spline([P(-5, 0), P(-11, 22), P(-10, L * .55), P(-3, L * .78), P(-1 + d * 8, L * 1.16), P(2 + d * 8, L * 1.15), P(4, L * .78), P(10, L * .55), P(11, 22), P(5, 0)], true, 1.6), mix(STEM, C.ochre, .3 + Math.abs(d) * .3), { w: 1.4, paint: { angle: an } });
      for (let i = 0; i < 6; i++) { const y = 14 + i * L * .095; s.line([P(-7, y), P(0, y - 4), P(7, y)], { w: .5, noBreak: true }); } }
    s.part(blob(p, 10 * k, 6 * k, { seed: 4 }), STEM, { w: 1.2 });
  };

  // ---- roots
  const BR = '#7a5236';
  for (const p of [[[488, 1215], [430, 1238], [372, 1240], [318, 1282]], [[510, 1210], [570, 1225], [622, 1262], [690, 1268]], [[492, 1260], [450, 1290], [430, 1345]], [[508, 1250], [556, 1290], [574, 1346]], [[500, 1225], [420, 1270], [370, 1330]]]) { const r = s.part(root(p, 15, 1.2), BR, { w: 1.2 }); s.hatch(r.spine.slice(0, -20), 4, { w: .6, gap: 7 }); }
  const tap = s.part(root([[500, 1196], [496, 1236], [506, 1290], [496, 1368]], 62, 2), BR, { w: 1.6 }); s.hatch(tap.spine.slice(0, -26), 13, { w: .7, gap: 6 });

  // ---- stems
  s.reseed(3);
  const main = tube([[500, 1180], [492, 1000], [508, 820], [496, 640], [506, 470]], 15, 8);
  const at = (t) => along(main.spine, t).p;
  const pA = [at(.76), [452, 520], [378, 330], [318, 210], [262, 196], [252, 262]], pB = [at(.99), [530, 330], [590, 150], [660, 92], [716, 110], [722, 168]], pC = [at(.62), [570, 640], [668, 560], [742, 520]];
  const pD = [at(.98), [480, 390], [462, 240], [480, 150], [508, 138], [516, 162]], pE = [at(.52), [430, 730], [330, 650], [292, 560]];
  for (const [p, w0, w1] of [[pD, 6, 4], [pE, 8, 6], [pC, 8, 6], [pA, 8, 6], [pB, 8, 6]]) s.part(tube(p, w0, w1), STEM, { w: 1.3 });
  s.part(main, STEM, { w: 1.6 });
  for (let i = 1; i < 90; i++) for (const q of [-1, 1]) if (i % 3) { const e = along(main.spine, i / 92); s.line([go(e.p, e.a + q * 1.57, 6), go(e.p, e.a + q * 1.4, 6 + s.rand(3, 6))], { w: .5, noBreak: true }); }

  // ---- leaves
  s.reseed(5);
  bigLeaf([[490, 1184], [420, 1130], [340, 1090], [250, 1076]], Math.PI + .02, 140, GR2, [.6, .72, .7]);
  bigLeaf([[510, 1184], [590, 1100], [670, 1030], [752, 968]], -.05, 152, GR, [.8, .6, .66]);
  bigLeaf([[494, 1182], [446, 1060], [404, 930], [330, 840]], -2.5, 118, GR, [.62, .8, .8]);
  bigLeaf([[506, 1182], [552, 1080], [574, 960], [622, 872]], -1.1, 84, GR2, [.7, .9, .8]);
  // the crown: old leaf bases sheathing the foot of the stems
  for (const [x, dx, h, w] of [[476, -20, 62, 17], [526, 20, 56, 17], [488, -8, 78, 18], [513, 9, 70, 18], [500, 0, 52, 19]]) {
    const b = [x, 1216], f = s.part(form([[0, .2], [.3, .27], [.65, .17], [1, 0], [.65, -.18], [.3, -.26], [0, -.2]], b, [x + dx, 1216 - h], { seed: s.sd(), wide: w / h * 2.1 }), mix(BR, C.sap, .2 + s.rand(0, .2)), { w: 1.2, rib: false });
    for (const o of [-.3, 0, .3]) s.line([[x + o * w, 1212], [x + dx * .8 + o * w * .6, 1216 - h * .7]], { w: .6, noBreak: true });
  }
  for (const [t, a, L] of [[.52, -.35, 78], [.62, Math.PI + .2, 66], [.76, -.5, 60], [.98, Math.PI + .3, 46], [.98, -.1, 44]]) three(at(t), a, L, t > .7 ? GR2 : GR);

  // ---- flowers
  s.reseed(9);
  pods(pE.at(-1), UP - .12, 1.05);
  bud([516, 160], 1.45, .95);
  nod([252, 262], 1.68, 1.12, [[318, 210], [290, 186], [262, 196], [252, 262]]);
  nod([722, 168], 1.42, 1.22, [[660, 92], [696, 84], [716, 110], [722, 168]]);
  face([778, 528], 138, .9, .2);
  return s;
};
