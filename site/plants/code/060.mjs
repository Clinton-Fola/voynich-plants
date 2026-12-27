// Chartleaf (invented).
//   root      a flat fan like a river delta, brown, with blue channels splitting through it and rootlets at the rim
//   stalk     one, thick, short, carrying the water down
//   leaves    one enormous blade that reads as a map: headlands and bays for an edge, rivers for veins, lakes where they meet,
//             rows of small humped hills between; the young leaves come up rolled like scrolls
//   flowers   red water lilies floating on the lakes
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, lp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const LAND = mix(mix(C.sap, C.olive, .1), '#cfd29a', .26), PALE = mix(C.sap, '#d8d6a8', .5), WATER = mix(C.indigo, C.ultra, .5), STEM = mix(C.sap, C.olive, .45), RED = '#bd3f2c', EARTH = mix(C.tan, C.rust, .3);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 60, title: 'Chartleaf' });

  // ---- the delta
  s.reseed(2);
  const A = [482, 1096], ray = (u, r) => go(A, Math.PI / 2 - u, r);
  for (let i = 0; i < 19; i++) { const u = lerp(-1.02, 1.02, i / 18), p = ray(u, 226), l = s.rand(40, 74); s.part(root([p, go(p, Math.PI / 2 - u * .9 + s.rand(-.3, .3), l * .5), go(p, Math.PI / 2 - u * .7 + s.rand(-.35, .35), l)], 9, 1.2), EARTH, { w: 1.1 }); }
  const rim = []; for (let i = 0; i <= 12; i++) rim.push(ray(lerp(-1.1, 1.1, i / 12), 238 + (i % 2 ? 12 : -8) + s.rand(-4, 4)));
  s.part({ outline: spline([[456, 1090], ray(-.95, 90), ...rim, ray(.95, 90), [508, 1090]], true, 2), mid: [A, ray(0, 200)], angle: Math.PI / 2 }, EARTH, { w: 2, rib: false });
  const chan = (pts, w0, w1) => { const t = tube(pts, w0, w1); return t; };
  const delta = [chan([ray(0, -10), ray(.02, 40), ray(.05, 90), ray(-.03, 150), ray(.04, 222)], 27, 2),
    chan([ray(.03, 60), ray(-.3, 104), ray(-.52, 160), ray(-.55, 220)], 17, 2), chan([ray(.03, 74), ray(.34, 116), ray(.5, 168), ray(.6, 222)], 17, 2),
    chan([ray(-.28, 100), ray(-.62, 134), ray(-.84, 176), ray(-.9, 224)], 10, 2), chan([ray(.33, 113), ray(.66, 140), ray(.84, 180), ray(.95, 222)], 10, 2),
    chan([ray(0, 128), ray(-.16, 164), ray(-.27, 224)], 10, 2), chan([ray(.02, 136), ray(.18, 172), ray(.3, 226)], 10, 2)];
  const poly = (t) => [...t.left, ...t.right.slice().reverse()];
  // a set of channels that run into each other: every bank first, then the water over the crossings
  const water = (list) => { s.at(s.z + 1); for (const t of list) { s.line(t.left, { w: 1.4 }); s.line(t.right, { w: 1.4 }); } s.at(s.z + 1); for (const t of list) s.paperFill(poly(t)); s.at(s.z + 1); for (const t of list) s.paint(poly(t), WATER, { angle: along(t.spine, .5).a, wander: .8, inset: .6 }); };
  water(delta);
  for (const [u, r] of [[-.7, 188], [-.4, 200], [.42, 200], [.73, 190], [-.14, 210], [.17, 212], [-.24, 140], [.24, 142], [-.88, 126], [.9, 124], [-1, 178], [1.02, 176]]) for (let k = 0; k < 3; k++) { const p = go(ray(u, r), k * 2.1, 8); s.line(spline([go(p, Math.PI, 6), go(p, UP, 4), go(p, 0, 6)], false, 1), { w: .9, noBreak: true }); }

  // ---- stalk and the rolled young leaves
  s.reseed(8);
  const scroll = (st, c, a, L, r) => { const t = s.part(tube(st, 15, 9), STEM, { w: 1.6 }); s.hatch(t.spine, 4, { w: .6, gap: 8 });
    const at = (x, y) => go(go(c, a, x), a + Math.PI / 2, y);
    // loose edge hanging under the roll, then the roll, then the spiral at its open end
    s.part(spline([at(-L * .8, r * .4), at(-L * .84, r * 1.7), at(-L * .4, r * 2.05), at(0, r * 1.8), at(L * .45, r * 2.15), at(L * .9, r * 1.6), at(L * .92, r * .3)], true, 2), PALE, { w: 1.6, paint: { angle: a } });
    for (const x of [-.55, -.2, .15, .5]) s.line(spline([at(L * x, r * .9), at(L * x + 5, r * 1.4), at(L * x + 3, r * 1.75)], false, 1), { w: 1.6, noBreak: true, color: WATER });
    s.part({ outline: spline([at(-L, -r * .5), at(-L * .9, -r), at(0, -r * 1.06), at(L * .92, -r), at(L * 1.02, 0), at(L * .92, r), at(0, r * 1.03), at(-L * .9, r), at(-L, r * .5)], true, 2), mid: [at(-L, 0), at(L, 0)], angle: a }, LAND, { w: 1.8, rib: false });
    for (const y of [-.55, -.15, .3, .65]) s.line(spline([at(-L * .82, r * y), at(0, r * y * 1.05), at(L * .74, r * y)], false, 2), { w: .7 });
    s.part(blob(at(L * .92, 0), r * .5, r * .98, { rotA: a, seed: s.sd() }), PALE, { w: 1.5 });
    const sp = []; for (let i = 0; i <= 22; i++) { const k = i / 22, b = i * .62; sp.push(at(L * .92 + Math.cos(b) * r * .4 * (1 - k), Math.sin(b) * r * .82 * (1 - k))); } s.line(spline(sp, false, 1), { w: 1.2, noBreak: true }); };
  scroll([[468, 1090], [424, 1036], [364, 1020], [312, 1046], [284, 1080]], [206, 1066], Math.PI + .2, 92, 25);
  scroll([[498, 1090], [552, 1034], [622, 1018], [676, 1032], [708, 1060]], [782, 1076], .24, 84, 23);

  // ---- the great leaf: river paths first, since the coast is built round them
  s.reseed(15);
  const M = spline([[492, 948], [462, 760], [512, 560], [500, 360], [548, 190], [574, 92]], false, 2);
  const rivers = [[.05, -1, 1.62, 330, .45], [.135, 1, 1.45, 340, .4], [.24, -1, 1.25, 370, .3], [.355, 1, 1.12, 360, .35], [.465, -1, 1.06, 330, .3], [.575, 1, .98, 270, .3], [.68, -1, .92, 220, .25], [.78, 1, .82, 160, .2]].map(([t, side, a, L, b]) => {
    const p = along(M, t), aa = p.a + side * a, pts = [p.p]; for (let i = 1; i <= 4; i++) pts.push(go(pts[i - 1], aa - side * b * (i - 1) / 2 + s.rand(-.14, .14), L / 4)); return { side, L, p: p.p, sp: spline(pts, false, 2), end: pts[4] }; });
  const edge = (side) => { const rs = rivers.filter((r) => r.side === side), out = []; rs.forEach((r, i) => { const w = r.L * .23, f = (t, k) => { const q = along(r.sp, t); return go(q.p, q.a - side * Math.PI / 2 * -Math.sign(k), Math.abs(k) * w); };
      const tip = go(r.end, along(r.sp, .97).a, r.L * .09), lobe = [f(.72, .98), f(.86, .92), f(.98, .52), tip, f(.98, -.5), f(.86, -.88), f(.7, -.92)];
      if (i) out.push(lp(lp(out.at(-1), lobe[0], .5), lp(rs[i - 1].p, r.p, .5), .2)); out.push(...lobe); }); return out; };
  const top = M.at(-1), coast0 = spline([[492, 962], ...edge(-1), go(top, 2.7, 62), go(top, UP - .3, 24), go(top, UP + .3, 30), go(top, .5, 56), ...edge(1).reverse()], true, 2);
  // small coves and points along the coast
  const rough = coast0.filter((_, i) => i % 7 === 0).map((p, i) => [p[0] + Math.sin(i * 1.9) * 3.4 + s.rand(-2.4, 2.4), p[1] + Math.cos(i * 1.4) * 3.4 + s.rand(-2.4, 2.4)]);

  // where two headlands run into each other, cut the overlap out so the coast never crosses itself
  const hit = (a, b, c, d) => { const o = (p, q, z) => (q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const coast = rough.slice(); for (let i = 0; i < coast.length - 3; i++) for (let j = Math.min(coast.length - 2, i + 70); j > i + 1; j--) if (hit(coast[i], coast[i + 1], coast[j], coast[j + 1])) { coast.splice(i + 1, j - i, lp(coast[i], coast[j + 1], .5)); break; }

  const stalk = tube([[482, 1112], [474, 1040], [490, 980], [490, 900]], 52, 40);
  s.part(stalk, STEM, { w: 2 }); s.hatch(stalk.spine.slice(0, 90), 17, { w: .7, gap: 7 });
  s.part({ outline: spline(coast, true, 2), mid: M, angle: UP }, LAND, { w: 2.1, rib: false, paint: { wet: .6 } });
  // the shallows: short strokes set in from the coast, and a line following it
  const cen = [500, 540], dense = spline(coast, true, 2), inn = (i, d) => { const p = dense[(i + dense.length) % dense.length], a = dense[(i - 4 + dense.length) % dense.length], b = dense[(i + 4) % dense.length], t = Math.atan2(b[1] - a[1], b[0] - a[0]), l = go(p, t + UP, d), r = go(p, t - UP, d); return inwards > 0 ? r : l; };
  let area = 0; dense.forEach((p, i) => { const q = dense[(i + 1) % dense.length]; area += p[0] * q[1] - q[0] * p[1]; }); const inwards = area > 0 ? 1 : -1;
  for (let i = 0; i < dense.length; i += 6) s.line([inn(i, 3), inn(i, s.rand(9, 15))], { w: .7, noBreak: true });

  // hills, kept off the water and inside the coast
  const all = [M, ...rivers.map((r) => r.sp)], near = (p, l) => Math.min(...l.filter((_, i) => i % 4 === 0).map((q) => Math.hypot(q[0] - p[0], q[1] - p[1])));
  const inside = (p) => { let c = false; for (let i = 0, j = dense.length - 1; i < dense.length; j = i++) { const a = dense[i], b = dense[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  s.reseed(19); let row = 0;
  for (let y = 100; y < 960; y += 25, row++) for (let x = 60 + (row % 2) * 21; x < 960; x += 42) { const p = [x + s.rand(-5, 5), y + s.rand(-4, 4)]; if (!inside(p) || near(p, dense) < 30 || Math.min(...all.map((l) => near(p, l))) < 27 || rivers.some((q) => Math.hypot(q.p[0] - p[0], (q.p[1] - p[1]) * 1.2) < 62)) continue;
    const w = s.rand(11, 15), h = s.rand(10, 15), hump = spline([[p[0] - w, p[1] + 5], [p[0] - w * .6, p[1] - h * .5], [p[0], p[1] - h], [p[0] + w * .6, p[1] - h * .5], [p[0] + w, p[1] + 5]], false, 1.5);
    s.paint([...hump, [p[0], p[1] + 2]], (row + Math.round(x / 42)) % 3 ? STEM : C.teal, { angle: UP, wander: .8, inset: .5 }); s.line(hump, { w: 1.1, noBreak: true }); for (const k of [.15, .45]) s.line([[p[0] + w * k, p[1] - h * (.85 - k * .5)], [p[0] + w * (k + .12), p[1] + 1]], { w: .5, noBreak: true }); }

  // rivers: brooks, side rivers and the main one
  s.reseed(23);
  const flow = rivers.map((r) => tube(r.sp.filter((_, i) => i % 12 === 0), 17, 3)), brooks = [];
  for (const r of rivers) for (const [t, q] of [[.4, 1], [.58, -1], [.74, 1]]) { const p = along(r.sp, t), a = p.a + q * .8, l = r.L * .2 * (1.25 - t * .5); brooks.push(tube([p.p, go(p.p, a, l * .5), go(p.p, a - q * .35, l)], 6.5, 2)); }
  water([...brooks, ...flow, tube([[482, 1112], [473, 1070], [476, 1025], [488, 980], ...M.filter((_, i) => i % 16 === 0)], 27, 5)]);
  // lakes at the meetings, lilies on most of them
  const lily = (c, R, tilt) => { const n = 9; for (const [ring, k, col] of [[0, 1, mix(RED, C.rust, .4)], [1, .74, RED], [2, .46, mix(RED, C.ochre, .35)]]) for (let i = 0; i < n - ring; i++) { const a = (i + ring * .5) / (n - ring) * Math.PI * 2 + tilt, e = [c[0] + Math.cos(a) * R * k, c[1] + Math.sin(a) * R * k * .82]; const f = s.part(form([[0, .1], [.35, .24], [.7, .22], [1, 0], [.7, -.22], [.35, -.24], [0, -.1]], c, e, { seed: s.sd() }), col, { w: 1.3, rib: false }); s.line([lp(c, e, .35), lp(c, e, .85)], { w: .6, noBreak: true }); }
    s.part(blob(c, R * .17, R * .15, { seed: s.sd() }), C.ochre, { w: 1.1 }); for (let i = 0; i < 9; i++) s.dots([go(c, i * .7, R * .23)], { r: 1.8, color: '#e3b04c', op: 1 }); };
  rivers.forEach((r, i) => { const R = [34, 36, 38, 40, 36, 34, 29, 24][i], c = go(r.p, along(r.sp, .05).a, 5); s.part(blob(c, R * 1.25, R * .82, { lumps: 5, lumpAmp: .07, seed: s.sd() }), WATER, { w: 1.6 });
    for (const [x, y] of [[-.85, .1], [.6, .42], [-.3, .58], [.72, -.25]]) s.line(spline([[c[0] + R * x, c[1] + R * y], [c[0] + R * (x + .15), c[1] + R * y - 3], [c[0] + R * (x + .32), c[1] + R * y]], false, 1), { w: 1, noBreak: true, color: '#dfe3dc' }); });
  rivers.forEach((r, i) => { const c = go(r.p, along(r.sp, .05).a, 5); lily([c[0] + s.rand(-4, 4), c[1] - 3], [42, 45, 56, 50, 47, 41, 36, 28][i], s.rand(0, .6)); });
  // ---- bracts where the stalks meet
  for (const [x, h, r] of [[-34, 44, -.55], [36, 42, .55], [-14, 54, -.2], [16, 50, .22], [1, 34, 0]]) s.part(form([[0, .2], [.3, .32], [.7, .2], [1, 0], [.7, -.2], [.3, -.32], [0, -.2]], [482 + x, 1118], go([482 + x, 1118], UP + r, h), { seed: s.sd() }), mix(STEM, C.ochre, .25), { w: 1.5 });
  return s;
};
