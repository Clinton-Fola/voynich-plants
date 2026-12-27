// Chinese wisteria (Wisteria sinensis)
//   roots   thick, woody, spreading and gnarled
//   stem    a grey-brown twisted trunk, with a second stem wound round it; long branches held out flat
//   leaves  alternate, feathered: 9 to 13 oblong, pointed leaflets with smooth wavy edges, one at the end; young ones bronze
//   flower  pea flowers in long hanging clusters: a round pale lilac banner with a yellow patch, darker violet wings and keel
//   buds    at the bottom tip of each cluster, small and dark
//   fruit   flat, velvety, brown pods, wider toward the end, pinched between the seeds
//   known by the hanging violet clusters tapering to a point, the feathered leaves, the twisting trunk
import { Sheet, C, tube, root, blob, form, spline, along, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, DOWN = Math.PI / 2;
const LILAC = '#a797c6', VIOLET = '#6b5096', DEEP = '#513a78', YEL = '#e2cd7c', BARK = '#8d7558', GREEN = mix(C.sap, C.olive, .3), FRESH = mix(C.sap, C.ochre, .22), BRONZE = mix(C.olive, C.rust, .4);
const LEAFLET = [[0, .02], [.08, .11], [.25, .19], [.48, .2], [.7, .15], [.86, .06], [1, 0], [.87, -.05], [.7, -.14], [.46, -.2], [.24, -.18], [.08, -.1], [0, -.02]];
const POD = [[0, .015], [.12, .02], [.26, .05], [.4, .1], [.5, .09], [.62, .125], [.72, .11], [.84, .135], [.95, .08], [1, .0], [.95, -.06], [.82, -.1], [.6, -.08], [.4, -.06], [.2, -.03], [0, -.015]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1150, h: 1400, seed: 93, title: 'Wisteria' });

  const feather = (p, a, L, droop, pairs, color) => {
    const st = tube([p, go(p, a, L * .4), go(go(p, a, L * .4), a + droop * .6, L * .33), go(go(go(p, a, L * .4), a + droop * .6, L * .33), a + droop, L * .27)], 5, 2.2);
    const lf = (q, h, l) => { const b = go(q, h, 5), f = s.part(form(LEAFLET, b, go(b, h, l), { wide: s.rand(.95, 1.25), bend: s.rand(-.09, .09), seed: s.sd() }), mix(color, GREEN, s.rand(0, .35)), { w: 1.25, paint: { wet: .4 } }); s.line([q, b], { w: 1.8, noBreak: true });
      for (const u of [.24, .42, .6]) for (const e of [-1, 1]) { const m = along(f.mid, u); s.line([m.p, go(m.p, m.a + e * .8, l * .1), go(m.p, m.a + e * .65, l * .18)], { w: .5, noBreak: true }); } };
    lf(st.spine.at(-1), along(st.spine, .97).a, L * .3);
    for (let i = pairs - 1; i >= 0; i--) { const u = .26 + i * (.66 / (pairs - .4)), q = along(st.spine, u), l = L * (.33 - .02 * Math.abs(i - 1.5)); for (const e of [-1, 1]) lf(q.p, q.a + e * (1.15 - i * .05) + s.rand(-.1, .1), l * s.rand(.92, 1.08)); }
    s.part(st, mix(color, C.rust, .25), { w: 1.1 });
  };

  // one pea flower. a = the way it leans out from the cluster, k = size
  const pea = (p, a, k, front) => {
    const f = (x, y) => go(go(p, a, x * k), a + DOWN, y * k), sg = Math.cos(a) >= 0 ? 1 : -1, g = (x, y) => f(x, y * sg);
    if (front) { // facing us: banner spread, wings folded below
      const h = (x, y) => [p[0] + x * k, p[1] + y * k];
      s.part(spline([h(0, 8), h(-15, 6), h(-20, -5), h(-14, -17), h(-3, -19), h(0, -16), h(4, -19), h(15, -16), h(20, -4), h(14, 7)], true, 2), LILAC, { w: 1.2, paint: { wet: .5 } });
      s.paint(spline([h(-6, 4), h(-7, -4), h(0, -9), h(7, -4), h(6, 4)], true, 2), YEL, { inset: 0, wander: .8 });
      for (const x of [-12, -6, 6, 12]) s.line([h(x * .4, 0), h(x * .8, -8), h(x, -13)], { w: .5, noBreak: true });
      s.part(spline([h(-1, 0), h(-10, 6), h(-11, 15), h(-4, 21), h(1, 14)], true, 2), VIOLET, { w: 1.1 }); s.part(spline([h(0, 0), h(9, 5), h(11, 14), h(5, 21), h(-1, 13)], true, 2), VIOLET, { w: 1.1 });
      s.line([h(4, 5), h(6, 11), h(5, 17)], { w: .5, noBreak: true });
    } else { // from the side: banner thrown back and up, wings and keel pushed forward
      s.part(spline([g(0, 2), g(1, -10), g(8, -23), g(19, -25), g(24, -16), g(20, -6), g(10, 1)], true, 2), LILAC, { w: 1.2, paint: { wet: .5 } });
      s.paint(spline([g(6, -2), g(7, -10), g(13, -13), g(15, -6)], true, 2), YEL, { inset: 0, wander: .8 });
      s.line([g(8, -8), g(13, -15), g(17, -20)], { w: .5, noBreak: true });
      s.part(spline([g(3, 0), g(14, -6), g(27, -3), g(32, 5), g(25, 10), g(12, 7)], true, 2), VIOLET, { w: 1.1 }); s.line([g(10, 1), g(19, 1), g(27, 4)], { w: .5, noBreak: true });
      s.part(blob(f(1, 0), 5 * k, 5 * k, { seed: s.sd() }), mix(DEEP, C.rust, .3), { w: 1 });
    }
  };
  // a hanging cluster: flowers all round the stalk, widest near the top, running down to a point of buds
  const cluster = (p, L, lean, W, seed) => {
    s.reseed(seed);
    const ax = spline([p, [p[0] + lean * .7, p[1] + L * .3], [p[0] + lean * .3, p[1] + L * .65], [p[0] + lean, p[1] + L]], false, 2), n = Math.round(L / 6.6), parts = [];
    for (let i = 0; i < n; i++) { const u = .09 + .9 * (i / (n - 1)) ** .92, q = along(ax, Math.min(.998, u)).p, w = W * Math.min(1, .55 + u * 2.4) * (u < .3 ? 1 : 1 - ((u - .3) / .7) ** 1.25 * .93), sn = Math.sin(i * 2.4 + seed); parts.push({ u, q, w, x: sn, k: W / 58 * (1.12 - .55 * u) * s.rand(.92, 1.1) }); }
    s.at(s.z + 1); s.line(ax, { w: 3, noBreak: true, color: mix(C.olive, DEEP, .3) });
    for (const front of [false, true]) for (const r of [...parts].reverse()) {
      const e = Math.sign(r.x), side = Math.abs(r.x) > .55; if (r.u > .74) {
        if (front) continue; const z = Math.max(3.2, 12 * (1.35 - r.u) * W / 50), a = e > 0 ? .75 : Math.PI - .75, c = [r.q[0] + r.x * r.w, r.q[1] + 5]; s.at(s.z + 1); s.line([[r.q[0], r.q[1] - 4], c], { w: 1.2, noBreak: true, color: DEEP }); s.part(blob(go(c, a, z * .6), z, z * .56, { rotA: a, seed: s.sd() }), r.u > .87 ? DEEP : mix(VIOLET, LILAC, s.rand(0, .5)), { w: 1.1 }); continue; }
      if (side === front) continue;
      const a = (e > 0 ? .25 : Math.PI - .25) + s.rand(-.25, .25), b = side ? [r.q[0] + e * r.w * .62, r.q[1] + s.rand(-3, 5)] : [r.q[0] + r.x * r.w * .85, r.q[1] + 5];
      if (side) { s.at(s.z + 1); s.line([[r.q[0], r.q[1] - 6], b], { w: 1.4, noBreak: true, color: DEEP }); }
      pea(b, a, r.k, !side);
    }
  };
  const pod = (p, L, a) => { const b = go(p, a, 26); s.part(tube([p, go(p, a - .2, 14), b], 5, 4), BARK, { w: 1.1 }); const o = s.part(form(POD, b, go(b, a, L), { seed: s.sd(), wide: 1.15 }), mix(C.tan, C.olive, .35), { w: 1.6, rib: false }); s.line(along(o.mid, .1).p && o.mid.slice(2, -4), { w: .5, noBreak: true }); for (const u of [.44, .64, .84]) { const q = along(o.mid, u).p; s.outline(blob(q, L * .05, L * .055, { seed: s.sd() }), { w: .9 }); } };

  // ---- roots
  s.reseed(2);
  const feet = [[[[566, 1165], [650, 1205], [780, 1225], [960, 1285]], 46], [[[572, 1170], [640, 1262], [735, 1290], [800, 1352]], 36], [[[562, 1170], [552, 1262], [575, 1312], [556, 1372]], 36], [[[556, 1170], [482, 1262], [390, 1290], [336, 1360]], 38], [[[566, 1165], [470, 1200], [330, 1222], [190, 1292]], 46]].map(([p, w]) => tube(p, w, 2));
  for (const f of feet) if (f !== feet[2]) for (const [u, e] of [[.55, 1], [.75, -1]]) { const q = along(f.spine, u); s.part(root([q.p, go(q.p, q.a + e * .8, 34), go(q.p, q.a + e * .5, s.rand(60, 95))], 10, 1), BARK, { w: 1.1 }); }

  // ---- trunk and branches, worked out first
  const TP = [[565, 1215], [540, 1090], [585, 950], [548, 810], [572, 700], [566, 630]], trunk = tube(TP, 78, 52);
  const left = tube([[550, 700], [528, 545], [430, 430], [290, 378], [165, 402]], 36, 9), right = tube([[582, 700], [612, 520], [720, 405], [860, 350], [990, 378]], 36, 9), mid = tube([[566, 690], [578, 500], [545, 350], [590, 238]], 26, 7);
  const on = (t, u) => along(t.spine, u).p;

  // ---- leaves behind the branches, then clusters, then branches
  s.reseed(11);
  feather(on(left, .97), Math.PI + .75, 135, -.9, 5, FRESH);
  feather(on(left, .66), UP - .45, 215, -.55, 5, GREEN); feather(on(left, .44), UP - .1, 185, -.5, 5, FRESH);
  feather(on(right, .97), -.95, 145, 1, 5, FRESH);
  feather(on(right, .7), UP + .35, 210, .6, 5, GREEN); feather(on(right, .48), UP + .05, 170, .4, 5, BRONZE);
  feather(on(mid, .95), UP - .75, 165, -.6, 5, GREEN); feather(on(mid, .99), UP + .25, 180, .5, 6, FRESH);
  feather(on(trunk, .5), -.35, 150, .7, 5, GREEN);

  s.reseed(31);
  cluster(on(left, .9), 350, -16, 56, 5); cluster(on(right, .9), 395, 18, 58, 18);
  cluster(on(left, .58), 480, 22, 66, 27); cluster(on(right, .6), 425, -16, 64, 42);
  pod(on(left, .3), 135, DOWN + .02); pod(on(right, .3), 125, DOWN - .03);

  s.reseed(41);
  const bark = (t, w0, k = 1) => { s.part(t, BARK, { w: 1.8, paint: { streak: 1.4 } }); s.hatch(t.spine, w0 * .33, { w: .8, gap: 7, len: 1.6 }); };
  // trunk, branches and roots share one outline, so no joins show: up the left side, round each limb, and back
  const sides = (l) => { const m = l.spine[4], n = l.spine[8], h = Math.atan2(n[1] - m[1], n[0] - m[0]), q = l.left[4], c = Math.cos(h) * (q[1] - m[1]) - Math.sin(h) * (q[0] - m[0]); return c < 0 ? [l.left, l.right] : [l.right, l.left]; };
  const round = (l, a, b) => { const [x, y] = sides(l), k = (v, f) => v.slice(Math.floor(v.length * f)); return [...k(x, a), ...k(y, b).reverse()]; };
  const [TL, TR] = sides(trunk), cut = (v, y0, y1) => v.filter((q) => q[1] < y0 && q[1] > y1);
  const tree = [...cut(TL, 1165, 690), ...round(left, .2, .26), ...round(mid, .29, .29), ...round(right, .26, .2), ...cut(TR, 1165, 690).reverse(), ...round(feet[0], .15, .27), ...round(feet[1], .35, .42), ...round(feet[2], .36, .36), ...round(feet[3], .42, .35), ...round(feet[4], .27, .15)];
  s.part(tree, BARK, { w: 2, paint: { angle: UP, streak: 1.5, wander: 1.5, wet: .15 } });
  for (const l of [left, right, mid]) s.hatch(l.spine.slice(Math.floor(l.spine.length * .2)), l === mid ? 7 : 9, { w: .8, gap: 7, len: 1.6 });
  for (const f of feet) s.hatch(f.spine.slice(Math.floor(f.spine.length * .2), -30), 9, { w: .8, gap: 6, len: 1.5 });
  for (const k of [-.62, -.25, .15, .55]) { const g = []; for (let i = 0; i <= 14; i++) { const q = along(trunk.spine, .02 + i * .067); g.push([q.p[0] + k * (37 - i * .8) + s.rand(-2, 2), q.p[1]]); }
    const up = k < 0 ? along(left.spine, .3 + (k < -.4 ? 0 : .04)).p : along(right.spine, k > .4 ? .3 : .34).p; s.line(spline([[566 + k * 88, 1240 - Math.abs(k) * 14], ...g, up], false, 3), { w: 1, noBreak: true }); }
  s.hatch(trunk.spine, 26, { w: .8, gap: 5, len: 1.8 });

  // the second stem, wound round the trunk. Only what the trunk doesn't hide is drawn: each turn crosses the front and slips behind the edge
  const DARK = mix(BARK, C.olive, .5), halfAt = (y) => { const m = trunk.spine.reduce((a, b) => Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a), k = trunk.spine.indexOf(m); return [Math.min(trunk.left[k][0], trunk.right[k][0]), Math.max(trunk.left[k][0], trunk.right[k][0])]; };
  for (const [y0, y1, dir, w] of [[1135, 985, 1, 27], [905, 770, 1, 24]]) {
    const A = [], B = [], C2 = []; const wv = []; for (let i = 0; i <= 44; i++) { const f = -.95 + (Math.PI + 1.9) * i / 44, y = y0 + (y1 - y0) * f / Math.PI, [a, b] = halfAt(y), c = (a + b) / 2, h = (b - a) / 2 + 7; wv.push([c - dir * Math.cos(f) * h, y]); }
    const tb = tube(wv, w, w - 3); const [l, rr] = [tb.left, tb.right], n = l.length;
    for (let i = 0; i < n; i++) { const f = -.95 + (Math.PI + 1.9) * i / (n - 1); let p = [...l[i]], q = [...rr[i]]; const past = f < 0 ? -f : f - Math.PI, back = past > 0, m = Math.min(1, past / .55), e = m * m * (3 - 2 * m);
      if (back) { const [a, b] = halfAt((p[1] + q[1]) / 2), leftSide = f < 0 ? dir > 0 : dir < 0; if (leftSide) { p[0] += (Math.min(p[0], a) - p[0]) * e; q[0] += (Math.min(q[0], a) - q[0]) * e; if (p[0] === q[0]) continue; } else { p[0] += (Math.max(p[0], b) - p[0]) * e; q[0] += (Math.max(q[0], b) - q[0]) * e; if (p[0] === q[0]) continue; } }
      A.push(p); B.push(q); C2.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); }
    s.part([...A, ...B.reverse()], DARK, { w: 1.7, paint: { angle: UP + .6 } }); s.hatch(C2.slice(8, -8), 9, { w: .7, gap: 6, len: 1.4 });
  }
  return s;
};
