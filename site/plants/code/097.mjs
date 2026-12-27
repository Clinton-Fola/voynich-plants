// Ginkgo (Ginkgo biloba), checked against photographs and a botanical description. A young female tree as autumn starts.
//   roots    strong and spreading
//   trunk    upright, grey-brown, bark split into long ridges
//   branches long, rather straight, rising at an angle, set with short stubby spurs ringed by old leaf scars
//   leaves   in bunches of three to six at the end of every spur, and singly near the branch ends; hundreds on even a young tree
//   leaf     a fan on a long thin stalk, wavy along the outer edge, often split down the middle; veins only fork, they never cross
//   seeds    round, orange-yellow and dusty, in ones and twos on long stalks
//   colours  green going to deep saffron yellow
//   known by the split fan leaf, and by how thickly the bunches clothe each branch
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const GOLD = '#e8ad22', LIME = '#b0ad38', GREEN = mix(C.sap, C.olive, .3), BARK = '#8a7256', TWIG = '#8f7450', SEED = '#d08a3a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const DOWN = Math.PI / 2;
const near = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 97, title: 'Ginkgo' });

  // one leaf: a bending stalk, then the fan. h is half the opening angle: a small h is a fan seen partly edge-on
  const fan = ({ p, a, stalk, R, h, droop, split, color, fold, back }) => {
    const pts = [p]; let q = p, d = a; const turn = near(a, DOWN) * droop; for (let i = 1; i <= 4; i++) { d = a + turn * (i / 4) ** 1.4; q = go(q, d, stalk / 4); pts.push(q); }
    s.part(tube(pts, 3.6, 3), shade(color, -.08), { w: .95, paint: { inset: .3, wander: .5 } });
    const k = s.rand(0, 6), rim = [], n = 14, cut = s.rand(-.12, .12);
    for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, gap = split * Math.max(0, 1 - Math.abs(u - cut) / .16), r = R * (1 - .1 * u * u + .035 * Math.sin(i * 1.9 + k) + s.rand(-.012, .012)) * (1 - gap); rim.push(go(q, d + u * h, r)); }
    const L = go(q, d - h * .8, R * .42), M = go(q, d + h * .8, R * .42), b0 = go(q, d - DOWN, 1.8), b1 = go(q, d + DOWN, 1.8), out = spline([b0, L, ...rim, M, b1], true, 4);
    s.part({ outline: out, mid: [q, go(q, d, R)], angle: d }, color, { w: 1.35, rib: false, paint: { inset: .9, wander: 1.4, wet: .45 } });
    if (fold) { const half = fold > 0 ? [b1, M, ...rim.slice(n / 2 + 1).reverse()] : [b0, L, ...rim.slice(0, n / 2)]; s.paint(spline([q, ...half, go(q, d, R * .5)], true, 2.5), shade(color, -.24), { angle: d, wander: 1, inset: 1.5, dry: 1.5 }); }
    const m = h > .6 ? back ? 3 : 4 : 2, ink = shade(color, -.6);
    for (let i = -m; i <= m; i++) { const u = (i + s.rand(-.15, .15)) / (m + .55), v = go(q, d + u * h * .92, R * s.rand(.42, .52)), e = R * (1 - split * Math.max(0, 1 - Math.abs(u - cut) / .2)); s.line([go(q, d, 2), v, go(q, d + (u - .045) * h, e * .88)], { w: .6, noBreak: true, color: ink }); if (h > .6 && !back) s.line([v, go(q, d + (u + .085) * h, e * .82)], { w: .5, noBreak: true, color: ink }); }
  };
  // greener low down and near the trunk, more golden high up and outside
  const tint = (p, back) => { const g = Math.min(1, Math.max(0, .16 + (980 - p[1]) / 900 * .75 + Math.abs(p[0] - 500) / 430 * .35 + s.rand(-.28, .28))); const c = g < .5 ? mix(GREEN, LIME, g * 2) : mix(LIME, GOLD, g * 2 - 1); return shade(c, (back ? -.2 : .03) + s.rand(-.05, .05)); };
  const leafAt = (p, a, back, k = 1) => { const x = s.rand(0, 1); return { p, a, stalk: s.rand(26, 50) * k, R: s.rand(42, 62) * k, h: x < .2 ? s.rand(.28, .5) : s.rand(.72, 1.12), droop: s.rand(.12, .62), split: x < .2 ? 0 : x < .75 ? s.rand(.25, .6) : s.rand(.05, .15), back, color: tint(p, back), fold: x < .45 ? (s.rand(-1, 1) > 0 ? 1 : -1) : 0 }; };

  // ---- roots
  s.reseed(1);
  for (const [pts, w] of [[[[400, 1268], [360, 1300], [330, 1346]], 13], [[[620, 1268], [664, 1302], [684, 1350]], 13], [[[470, 1290], [452, 1322], [446, 1362]], 9], [[[536, 1296], [548, 1326], [546, 1360]], 9]])
    { const r = s.part(root(pts, w, 2), shade(BARK, -.08), { w: 1.4 }); s.hatch(r.spine.slice(8, -24), w * .28, { w: .65, gap: 7 }); }

  // ---- the trunk and branches are worked out first, so that the bunches can sit behind and in front of them
  const trunkPts = [[500, 1246], [508, 1050], [490, 850], [512, 630], [498, 430], [512, 250], [522, 150]];
  const T = tube(trunkPts, 50, 7), wAt = (t) => 50 - 43 * t;
  const BR = [
    [.27, [[430, 880], [300, 838], [150, 850]], 19], [.24, [[596, 914], [716, 872], [806, 882]], 17],
    [.4, [[420, 762], [290, 706], [122, 690]], 18], [.38, [[592, 776], [730, 700], [890, 676]], 20],
    [.53, [[424, 618], [304, 548], [168, 520]], 16], [.54, [[596, 606], [716, 536], [856, 500]], 16],
    [.67, [[430, 468], [336, 386], [232, 350]], 13], [.7, [[584, 430], [668, 366], [752, 324]], 13],
    [.82, [[446, 322], [388, 236], [336, 182]], 10], [.8, [[566, 330], [644, 238], [716, 196]], 11],
  ].map(([t, pts, w]) => { const o = along(T.spine, t), first = go(o.p, o.a + near(o.a, Math.atan2(pts[0][1] - o.p[1], pts[0][0] - o.p[0])) * .7, 42); return { t: tube([o.p, first, ...pts], w, 4), w }; });
  // side twigs, so the crown fills between the main branches
  s.reseed(2);
  const TW = []; BR.slice(0, 8).forEach(({ t, w }, i) => { for (const [u, q] of [[.42, 1], [.62, -1]]) { const o = along(t.spine, u), side = (i % 2 ? 1 : -1) * q, l = s.rand(84, 116), h = o.a + side * .55; TW.push({ t: tube([o.p, go(o.p, h - side * .2, l * .45), go(go(o.p, h - side * .2, l * .45), h + side * .1, l * .55)], w * .42, 3.5), w: w * .42 }); } });

  // ---- spurs along every branch, each with its bunch of leaves
  const spurs = [], back = [], front = [];
  const bunch = (o, side, k = 1) => {
    const a = o.a + side * s.rand(.9, 1.3), l = s.rand(11, 20) * k, e = go(o.p, a, l); spurs.push([o.p, e, a]);
    const up = a + near(a, -DOWN) * .15, n = Math.round(s.rand(2.6, 5.2));
    for (let j = 0; j < n; j++) { const v = (j / (n - 1) * 2 - 1) * 1.15 + s.rand(-.15, .15), b = j % 2 === 0 || s.rand(0, 1) < .25; (b ? back : front).push(leafAt(e, up + v, b, k * (b ? .95 : 1))); }
  };
  s.reseed(3);
  BR.forEach(({ t }) => { const L = t.spine.reduce((x, p, i, A) => i ? x + Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) : 0, 0), n = Math.round(L / 50); for (let i = 1; i <= n; i++) { const u = .06 + .91 * i / n; if (u < .985) bunch(along(t.spine, Math.min(.98, u + s.rand(-.015, .015))), i % 2 ? 1 : -1, 1.02 - .14 * u); } const o = along(t.spine, .995); for (const v of [-.6, 0, .55]) (v ? back : front).push(leafAt(o.p, o.a + v + s.rand(-.12, .12), !!v, .9)); });
  TW.forEach(({ t }) => { for (const [u, q] of [[.62, 1], [.9, -1]]) bunch(along(t.spine, u), q, .92); const o = along(t.spine, .99); front.push(leafAt(o.p, o.a, false, .9)); });
  for (const [u, q] of [[.5, 1], [.62, -1], [.76, 1], [.8, -1], [.88, 1], [.92, -1], [.96, 1], [.985, -1]]) bunch(along(T.spine, u), q, .92);
  { const o = along(T.spine, .995); for (const v of [-.9, -.3, .3, .9]) front.push(leafAt(o.p, o.a + v, false)); }

  // ---- the leaves behind
  s.reseed(4); for (const f of back) fan(f);

  // ---- wood: spurs, twigs, branches, trunk
  s.reseed(5);
  for (const [p, e, a] of spurs) { s.part(tube([p, e], 9, 8), TWIG, { w: 1.1, paint: { inset: .4, wander: .6 } }); for (const t of [.45, .7, .95]) { const c = [lerp(p[0], e[0], t), lerp(p[1], e[1], t)]; s.line([go(c, a - DOWN, 4.4), go(c, a, 1.4), go(c, a + DOWN, 4.4)], { w: .7, noBreak: true }); } }
  for (const { t } of TW) s.part(t, TWIG, { w: 1.2 });
  for (const { t, w } of BR) { s.part(t, mix(BARK, TWIG, .5), { w: 1.5 }); s.hatch(t.spine.slice(4, -10), w * .3, { w: .6, gap: 9 }); }
  // trunk, widening into the roots, with its long bark ridges
  { const R = T.left.filter((p) => p[1] < 1160), L = T.right.filter((p) => p[1] < 1160); s.part({ outline: spline([...[...L.filter((_, i) => i % 14 === 0)].reverse(), [470, 1196], [452, 1232], [404, 1256], [326, 1272], [248, 1322], [338, 1294], [420, 1284], [456, 1282], [440, 1312], [400, 1338], [378, 1376], [418, 1350], [464, 1320], [486, 1290], [486, 1322], [480, 1350], [500, 1382], [510, 1348], [518, 1318], [522, 1288], [548, 1320], [594, 1344], [628, 1376], [608, 1332], [572, 1306], [552, 1280], [590, 1282], [680, 1290], [766, 1314], [678, 1266], [594, 1250], [554, 1228], [534, 1194], ...R.filter((_, i) => i % 14 === 0)], true, 3), mid: T.spine, angle: -DOWN }, BARK, { w: 1.9, rib: false });
    for (const c of [[[470, 1236], [420, 1262], [330, 1282]], [[482, 1262], [456, 1306], [410, 1340]], [[504, 1262], [500, 1310], [499, 1356]], [[520, 1262], [556, 1308], [602, 1346]], [[532, 1236], [590, 1264], [690, 1280]], [[478, 1220], [440, 1254], [380, 1268]], [[528, 1222], [566, 1252], [640, 1266]]]) s.line(spline(c, false, 3), { w: 1 });
    for (const x of [-.34, -.2, -.06, .1, .24, .37]) { let u = -.0 + s.rand(0, .02); while (u < .72) { const len = s.rand(.05, .13), v = []; for (let j = 0; j <= 5; j++) { const z = along(T.spine, Math.min(.95, u + len * j / 5)), wd = wAt(u + len * j / 5) * 1; v.push(go(z.p, z.a + DOWN, wd * (x + s.rand(-.035, .035)))); } s.line(spline(v, false, 3), { w: s.rand(.7, 1.4), noBreak: true }); u += len + s.rand(.008, .03); } } }

  // ---- seeds hanging in ones and twos
  s.reseed(6);
  const seeds = (i, u, two) => { const o = along(BR[i].t.spine, u); for (const k of two ? [-1, 1] : [1]) { const l = s.rand(44, 60), h = o.a + near(o.a, DOWN) * .45, m = go(o.p, h + k * .22, l * .5), e = go(m, DOWN + k * -.12, l * .55); s.part(tube([o.p, m, e], 4, 3.4), LIME, { w: 1, paint: { inset: .3, wander: .5 } }); const c = go(e, DOWN, 13); s.part(blob(c, 14.5, 16, { seed: s.sd() }), SEED, { w: 1.4, paint: { wet: .6 } }); s.paint(blob([c[0] - 4, c[1] - 5], 5, 6, { seed: 3 }), shade(SEED, .4), { inset: 0, wander: .6 }); s.line([[c[0] - 2, c[1] + 13], [c[0] + 3, c[1] + 12]], { w: 1.4, noBreak: true }); } };

  // ---- the leaves in front, with the seeds among them
  s.reseed(7); front.forEach((f, i) => { fan(f); });
  s.reseed(8); for (const [i, u, two] of [[0, .55, 1], [1, .7, 1], [2, .74, 0], [3, .5, 1], [4, .5, 1], [5, .72, 0], [6, .6, 0]]) seeds(i, u, two);
  // two leaves already down
  s.reseed(9);
  fan({ p: [236, 1236], a: -.35, stalk: 48, R: 56, h: 1.0, droop: .1, split: .45, color: GOLD, fold: 0 });
  fan({ p: [838, 1226], a: Math.PI + .3, stalk: 40, R: 54, h: .8, droop: .1, split: .35, color: shade(GOLD, -.06), fold: 1 });
  return s;
};
