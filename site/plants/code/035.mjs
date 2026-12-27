// Globe thistle (Echinops ritro)
//   root      a thick tap root
//   stem      stiff, grooved, grey-white with felt, branching near the top, one head to a branch
//   leaves    alternate, cut deep into spiny-toothed lobes; dark green above, white felt beneath; biggest at the base
//   flower    a perfect steel-blue globe of many small star flowers with narrow lobes; they open from the top down
//   buds      a grey-blue ball of spikes before it opens
//   recognised by the blue globes on pale stems and the jagged, white-backed leaves
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, T = Math.PI * 2;
const GREEN = mix(C.sap, C.olive, .2), DEEP = mix(C.sapDeep, C.teal, .3), WHITE = '#d9d6c0', STEM = '#b5b395', BLUE = mix(C.ultra, '#7d9ccb', .55), STEEL = '#8496a4', BROWN = '#83583a', NIGHT = '#2f3558';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1420, seed: 35, title: 'Globe thistle' });
  const main = tube([[486, 1130], [470, 960], [500, 760], [488, 560], [520, 345]], 27, 13);
  const J1 = along(main.spine, .5).p, J2 = along(main.spine, .66).p;
  const right = tube([J1, [580, 660], [690, 590], [752, 480]], 15, 11), left = tube([J2, [420, 530], [310, 500], [236, 412]], 13, 9);

  // ---- root
  s.reseed(1);
  for (const [p, w] of [[[[486, 1160], [420, 1190], [366, 1184], [306, 1218]], 14], [[[486, 1180], [560, 1210], [622, 1204], [690, 1242]], 14], [[[490, 1240], [440, 1276], [420, 1326]], 11], [[[490, 1262], [546, 1300], [562, 1350]], 10]]) { const r = s.part(root(p, w, 1), BROWN, { w: 1.2 }); for (const [q, k] of [[.5, .8], [.7, -.8], [.84, .7]]) { const c = along(r.spine, q); s.line(spline([c.p, go(c.p, c.a + k, 14), go(c.p, c.a + k * 1.4, 34)], false, 3), { w: .7, noBreak: true }); } }
  const tap = s.part(root([[488, 1126], [482, 1200], [500, 1290], [486, 1394]], 56, 2), BROWN, { w: 1.8 }); s.hatch(tap.spine.slice(0, -40), 16, { w: .7, gap: 6 });
  for (let i = 0; i < 7; i++) { const c = along(tap.spine, .07 + i * .09), h = 24 * (1 - i * .09); s.line(spline([go(c.p, c.a + 1.57, h), go(c.p, c.a, 5), go(c.p, c.a - 1.57, h * s.rand(.2, .8))], false, 3), { w: .8, noBreak: true }); }

  // ---- a leaf: deep lobes, each with several spine-tipped teeth
  const jag = (pts, { n = 5, wide = .3, color = GREEN, under = false, stalk = .12 } = {}) => {
    const mid = spline(pts, false, 3), L = pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0), tips = [], ribs = [];
    const P = (t, d) => { const q = along(mid, Math.min(1, t)); return go(q.p, q.a + Math.PI / 2, d); };
    const side = (sd) => { const out = [P(0, 5 * sd), P(stalk * .7, 5 * sd)], st = (.86 - stalk) / n;
      for (let i = 0; i < n; i++) { const t = stalk + i * st, u = (i + .7) / n, w = L * wide * Math.pow(Math.sin(Math.PI * (.2 + .66 * u)), .9) * s.rand(.86, 1.1), slant = (.55 + .35 * u) * w / L, neck = L * .022;
        const R = (f, d) => P(t + st * f + slant * d, sd * (neck + (w - neck) * d));
        const teeth = [R(-.04, .42), R(.1, .74), R(.34, 1), R(.55, .64), R(.66, .33)], from = P(t + st * .02, sd * neck), to = P(t + st * .98, sd * neck), c = along(mid, t + st * .4).p;
        let prev = from; out.push(from);
        for (const q of teeth) { const m = [lerp(lerp(prev[0], q[0], .5), c[0], .17), lerp(lerp(prev[1], q[1], .5), c[1], .17)]; out.push(...spline([prev, m, q], false, 4).slice(1)); prev = q; tips.push([q, Math.atan2(q[1] - c[1], q[0] - c[0]) * 1]); }
        out.push(to); const a = R(.34, .9); ribs.push([P(t + st * .3, 0), R(.36, .45), a], [R(.35, .4), R(.2, .52), R(.12, .66)], [R(.38, .5), R(.48, .54), R(.53, .58)]); }
      const e1 = P(.9, sd * L * .035), e2 = P(.945, sd * L * .038); out.push(e1, e2); tips.push([e2, along(mid, .94).a + sd * .8]); return out; };
    const outline = [...side(1), mid.at(-1), ...side(-1).reverse()];
    tips.push([mid.at(-1), along(mid, .99).a]);
    s.at(s.z + 1); for (const [q, a] of tips) s.line([go(q, a, -2), go(q, a, s.rand(9, 14))], { w: 1.3, noBreak: true });
    s.part({ outline, mid, angle: along(mid, .5).a }, color, { w: 1.5, rib: false, paint: { inset: .8, wander: 1.5, ...(under ? { wet: .15 } : {}) }, ...(under ? { paper: '#f4efdf' } : {}) });
    for (const r of ribs) s.line(spline(r, false, 3), { w: under ? .9 : .7, noBreak: true });
    s.part(tube(mid.slice(0, Math.floor(mid.length * .96)).filter((_, i) => i % 14 === 0), L * .022 + 3, 1.6), under ? mix(GREEN, WHITE, .45) : WHITE, { w: .9 });
  };
  const at = (st, t) => along(st.spine, t).p, K = [486, 1118];
  s.reseed(2);
  jag([K, [340, 960], [120, 880]], { n: 6, wide: .25, color: DEEP });
  jag([K, [650, 985], [905, 945]], { n: 6, wide: .24, color: GREEN });
  jag([K, [330, 1062], [92, 1092]], { n: 5, wide: .23, color: WHITE, under: true });
  jag([K, [660, 1085], [868, 1148]], { n: 5, wide: .24, color: DEEP });
  s.reseed(3);
  jag([at(main, .3), [360, 830], [190, 716]], { n: 5, wide: .25, color: GREEN, stalk: .06 });
  jag([at(main, .37), [640, 800], [840, 770]], { n: 5, wide: .23, color: WHITE, under: true, stalk: .06 });
  jag([at(main, .52), [390, 640], [265, 600]], { n: 4, wide: .24, color: DEEP, stalk: .06 });
  jag([at(main, .73), [574, 500], [640, 452]], { n: 3, wide: .24, color: GREEN, stalk: .05 });
  jag([at(right, .58), [775, 630], [880, 640]], { n: 4, wide: .24, color: GREEN, stalk: .05 });
  jag([at(left, .55), [290, 452], [316, 392]], { n: 3, wide: .24, color: DEEP, stalk: .05 });

  // ---- pale felted stems
  s.reseed(4);
  const stalk = (st, w0, w1) => { s.part(st, STEM, { w: 1.7, paper: '#f4efdf', paint: { wet: .4 } }); const q = st.spine.filter((_, i) => i % 12 === 0); for (const k of [-.27, 0, .26]) s.line(q.map((p, i) => { const o = q[Math.max(0, i - 1)], r = q[Math.min(q.length - 1, i + 1)]; return go(p, Math.atan2(r[1] - o[1], r[0] - o[0]) + 1.57, k * lerp(w0, w1, i / q.length)); }), { w: .7 });
    for (let t = .03; t < .97; t += .02) for (const sd of [-1, 1]) { const c = along(st.spine, t), b = go(c.p, c.a + sd * 1.57, lerp(w0, w1, t) / 2); s.line([b, go(b, c.a + sd * s.rand(1, 1.6), s.rand(3, 6))], { w: .5, noBreak: true }); } };
  stalk(left, 13, 9); stalk(right, 15, 11); stalk(main, 27, 13);
  s.part(blob([486, 1124], 40, 20, { seed: 5, lumps: 7, lumpAmp: .08 }), mix(BROWN, '#a88a60', .35), { w: 1.6 }); for (let i = -4; i <= 4; i++) s.line([[486 + i * 8, 1111 + Math.abs(i)], [486 + i * 7, 1137 - Math.abs(i) * 2]], { w: .8, noBreak: true });

  // ---- a globe. open is how far down from the top the flowers are out (0 to 1)
  const globe = (P, a, R, n, open, seed) => {
    s.reseed(seed);
    const c = go(P, a, R * .93), F = R * .178;
    // little collar of bristles where the stem goes in
    for (let i = -6; i <= 6; i++) s.line([go(P, a, 6), go(go(P, a, 6), a + Math.PI + i * .22, 15)], { w: .8, noBreak: true });
    s.at(s.z + 1);
    for (let i = 0; i < 64; i++) { const th = i / 64 * T + s.rand(-.03, .03), q = go(c, th, R * .84); s.line([q, go(q, th, R * s.rand(.17, .25))], { w: 1.4, noBreak: true, color: i % 2 ? '#4c5868' : '#5f6d74' }); }
    s.part(blob(c, R * .9, R * .89, { seed, lumpAmp: .015 }), mix(STEEL, NIGHT, open > .9 ? .5 : .12), { w: 1.6, paint: { wet: .7 } });
    s.at(s.z + 1);
    for (let i = n; i >= 0; i--) {
      const r = R * .95 * Math.pow(i / n, .56), th = i * 2.39996, p = go(c, th, r), up = (Math.cos(th - a) * r / R + 1) / 2, k = r / R, sq = Math.sqrt(Math.max(.16, 1 - k * k * .86));
      if (1 - up < open) { // a star with five narrow lobes that bend back, turned away toward the rim
        const o = s.rand(0, 1.2), pts = [], put = (u, d) => { const x = Math.cos(u) * d * sq, y = Math.sin(u) * d; return go(go(p, th, x), th + Math.PI / 2, y); };
        for (let j = 0; j < 5; j++) { const u = o + j / 5 * T, l = F * s.rand(1.12, 1.36); pts.push(put(u - .3, l * .5), put(u - .17, l * .85), put(u + .04, l * 1.02), put(u + .2, l * .8), put(u + .3, l * .48), put(u + T / 10, F * .26)); }
        s.part(spline(pts, true, 1.8), mix(BLUE, i % 3 ? '#a3b6d6' : NIGHT, s.rand(0, .38)), { w: 1, paint: { wander: .7, inset: .5 } });
        const e = go(p, th, F * (.25 + k * .75)); s.line([p, e], { w: 2.6, noBreak: true, color: NIGHT }); s.dots([go(e, th, 1.5)], { r: 1.6, color: '#d9cfe0', op: 1 });
      } else { // still shut: a pointed, scaly bud
        const l = F * (1.0 + k * .7), w = F * .36, q = go(p, th, -l * .35);
        s.part(spline([go(q, th + Math.PI / 2, w * .7), go(go(q, th, l * .5), th + Math.PI / 2, w), go(q, th, l * 1.25), go(go(q, th, l * .5), th - Math.PI / 2, w), go(q, th - Math.PI / 2, w * .7)], true, 2), mix(STEEL, i % 2 ? '#a9b3a0' : BLUE, s.rand(.1, .4)), { w: 1 });
        s.line([go(q, th, l * .2), go(q, th, l * 1.5)], { w: .7, noBreak: true });
      }
    }
  };
  globe(left.spine.at(-1), UP - .3, 78, 62, 0, 6);
  globe(right.spine.at(-1), UP + .18, 106, 72, .52, 7);
  globe(main.spine.at(-1), UP + .04, 138, 80, 1.1, 8);
  return s;
};
