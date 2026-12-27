// Dronewort (invented). A plant built like a bagpipe, that has got up to dance.
//   roots      two fat forked roots like a piper's legs, in long curled toes with rootlets
//   stem       short and stout, swelling into a great striped bag sewn in gores
//   flowers    three jointed pipes rise from the bag, each ending in a flared trumpet with a scalloped rim
//   fruit      one long pod hangs at the side like the chanter, with a row of holes and a red seed in each
//   leaves     pleated fans, folded like cloth, with a zigzag edge
//   tendril    a curling blowpipe on the left with a small bud at its mouth
//   colours    ochre and dull red bag, green leaves, slate blue trumpets
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], P = Math.PI;
const OCH = '#d2a044', RED = '#a8432f', BLUE = '#48648c', DARK = '#26304a', SKIN = '#b98d5c', STEM = mix(C.sap, C.olive, .45), WOOD = '#8f6238', POD = mix(C.sap, C.ochre, .25);
const LG = [mix(C.sap, C.olive, .2), mix(C.sapDeep, C.olive, .15), mix(C.teal, C.sap, .5)];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 70, title: 'Dronewort' });
  // a limb whose half width follows a list of [t, width]
  const limb = (pts, ws) => { const m = spline(pts, false, 2), w = (t) => { for (let i = 1; i < ws.length; i++) if (t <= ws[i][0]) { const k = (t - ws[i - 1][0]) / (ws[i][0] - ws[i - 1][0]); return lerp(ws[i - 1][1], ws[i][1], k * k * (3 - 2 * k)); } return ws.at(-1)[1]; }; const A = [], B = []; for (let i = 0; i <= 26; i++) { const t = i / 26, q = along(m, t); A.push(go(q.p, q.a + P / 2, w(t))); B.push(go(q.p, q.a - P / 2, w(t))); } return { m, w, outline: spline([...A, ...B.reverse()], true, 2), mid: m, angle: along(m, .4).a }; };

  // ---- the legs
  s.reseed(1);
  const leg = (pts, color, side) => {
    const l = limb(pts, [[0, 26], [.18, 37], [.4, 24], [.52, 27], [.7, 17], [.8, 21], [.92, 9], [1, 2]]);
    for (const t of [.7, .74, .78, .82, .87]) { const q = along(l.m, t), a = q.a + side * P / 2 * (q.a > 0 ? 1 : 1); const r = s.part(root([go(q.p, a, l.w(t) * .6), go(q.p, a + .15, l.w(t) + 20), go(q.p, a + s.rand(-.3, .4), l.w(t) + s.rand(32, 46))], 8, 1), color, { w: 1.1 }); const h = along(r.spine, .5); s.line(spline([h.p, go(h.p, h.a + .7, 10), go(h.p, h.a + 1, 22)], false, 2), { w: .8, noBreak: true }); }
    s.part(l, color, { w: 1.9, rib: false, paint: { wet: .6 } });
    for (let i = 1; i < 17; i++) { const t = .06 + i * .043, q = along(l.m, t), w = l.w(t); if (i % 4 === 0) s.line(spline([go(q.p, q.a + P / 2, w * .96), go(q.p, q.a, 7), go(q.p, q.a - P / 2, w * .96)], false, 1), { w: 1.2, noBreak: true }); else for (const d of [-.6, .1, .65]) { const c = go(q.p, q.a + P / 2, w * (d + s.rand(-.15, .15))); s.line([go(c, q.a + P / 2, -6), go(c, q.a + .3, 2), go(c, q.a + P / 2, 6)], { w: .8, noBreak: true }); } }
    const k = along(l.m, .5).p; s.line(spline([go(k, -2.5, 13), go(k, -P / 2, 11), go(k, -.6, 13)], false, 2), { w: 1, noBreak: true });
  };
  leg([[522, 1062], [600, 1120], [634, 1180], [584, 1238], [574, 1288], [640, 1316], [706, 1298], [716, 1262], [694, 1254]], shade(SKIN, -.12), 1);
  leg([[484, 1062], [442, 1128], [446, 1200], [398, 1256], [372, 1300], [304, 1324], [240, 1304], [230, 1268], [252, 1260]], SKIN, -1);

  // ---- a pleated fan leaf
  const fan = (from, a0, stalk, a, R, spread, color, n = 7) => {
    const j = go(go(from, a0, stalk * .55), a, stalk * .45); s.part(tube([from, go(from, a0, stalk * .5), go(j, a, 12)], 10, 7), STEM, { w: 1.3 });
    const rim = []; for (let i = 0; i <= n * 2; i++) { const u = i / n - 1; rim.push(go(j, a + u * spread + s.rand(-.012, .012), R * (1 - .1 * u * u) * (i % 2 ? 1.05 : .92) * s.rand(.98, 1.02))); }
    const o = []; const seg = [j, ...rim, j]; for (let i = 0; i < seg.length - 1; i++) for (let k = 0; k < 5; k++) o.push([lerp(seg[i][0], seg[i + 1][0], k / 5), lerp(seg[i][1], seg[i + 1][1], k / 5)]);
    s.part({ outline: o, mid: [j, go(j, a, R)], angle: a }, color, { w: 1.7, rib: false, paint: { wet: .5 } });
    for (let i = 0; i < n * 2; i += 2) s.paint([go(j, a, 14), ...[.33, .66, 1].map((k) => [lerp(j[0], rim[i][0], k), lerp(j[1], rim[i][1], k)]), rim[i + 1], ...[.66, .33].map((k) => [lerp(j[0], rim[i + 1][0], k), lerp(j[1], rim[i + 1][1], k)])], shade(color, -.22), { angle: a, inset: 1.5, wander: 1 });
    rim.slice(1, -1).forEach((r, i) => s.line([go(j, Math.atan2(r[1] - j[1], r[0] - j[0]), 10), [lerp(j[0], r[0], .55), lerp(j[1], r[1], .55)], [lerp(j[0], r[0], .98), lerp(j[1], r[1], .98)]], { w: i % 2 ? .7 : 1.1, noBreak: true }));
    for (const k of [.8, .87]) s.line(spline(rim.map((r) => [lerp(j[0], r[0], k), lerp(j[1], r[1], k)]), false, 2), { w: .7 });
    s.part(blob(j, 9, 8, { seed: 4 }), STEM, { w: 1.2 });
  };
  s.reseed(2);
  fan([486, 1016], P + .1, 90, P - .12, 235, .6, LG[1], 8); fan([516, 1016], -.05, 60, .22, 160, .55, LG[0], 6);

  // ---- a drone: jointed pipe with rings, then the trumpet
  const drone = (pts, w0, k, color, joints) => {
    const t = tube(pts, w0, w0 * .72), n = joints.length;
    s.part(t, WOOD, { w: 1.7 }); s.hatch(t.spine, w0 * .22, { w: .6, gap: 9 });
    joints.forEach((u, i) => { const q = along(t.spine, u), w = lerp(w0, w0 * .72, u) / 2; const b = tube([go(q.p, q.a, -15), go(q.p, q.a, 15)], w * 2 + 9, w * 2 + 9); s.part(b, i % 2 ? RED : OCH, { w: 1.4 }); for (const d of [-22, 22]) { const c = go(q.p, q.a, d); s.part(tube([go(c, q.a + P / 2, -w - 9), go(c, q.a + P / 2, w + 9)], 11, 11), OCH, { w: 1.3 }); } });
    const e = along(t.spine, 1), a = e.a, f = (x, y) => go(go(e.p, a, x * k), a + P / 2, y * k), r0 = w0 * .4 / k, M = 1.0, RW = .62;
    // rim petals behind, flared cone, throat, rim petals in front
    const rim = (th, m = 1) => f(M + Math.cos(th) * .2 * m, Math.sin(th) * RW * m);
    const lobe = (th) => { const c = rim(th), d = [Math.cos(th) * .2 * 1.9, Math.sin(th) * RW], out = Math.atan2(d[1], d[0]) + a, L = k * (.24 + .1 * Math.abs(Math.cos(th))); const h = rim(th - .3), g = rim(th + .3); s.part(spline([h, go(h, out - .15, L * .75), go(c, out, L * 1.08), go(g, out + .15, L * .75), g, rim(th, .8)], true, 1.5), color, { w: 1.4, paint: { angle: out } }); for (const z of [-.13, 0, .13]) s.line([rim(th + z), go(rim(th + z), out, L * .7)], { w: .7, noBreak: true }); };
    const TH = [...Array(11).keys()].map((i) => i / 11 * 2 * P + .2);
    TH.filter((x) => Math.cos(x) > -.1).forEach(lobe);
    s.part(spline([f(-.06, r0), f(.2, r0 * 1.1), f(.55, .27), f(.84, .46), f(M, RW), f(M + .12, .3), f(M + .16, 0), f(M + .12, -.3), f(M, -RW), f(.84, -.46), f(.55, -.27), f(.2, -r0 * 1.1), f(-.06, -r0)], true, 1.5), color, { w: 1.8, paint: { angle: a, wet: .6 } });
    for (const y of [-.8, -.45, 0, .45, .8]) s.line(spline([f(.05, y * r0), f(.5, y * .24), f(.82, y * .5)], false, 2), { w: .8, noBreak: true });
    const th = []; for (let i = 0; i < 28; i++) th.push(rim(i / 28 * 2 * P, .97)); s.part(spline(th, true, 2), shade(color, .3), { w: 1.4 }); const inner = []; for (let i = 0; i < 24; i++) inner.push(rim(i / 24 * 2 * P, .66)); s.paint(spline(inner, true, 2), DARK, { wet: .5 }); s.outline(spline(inner, true, 2), { w: 1 });
    TH.filter((x) => Math.cos(x) <= -.1).forEach(lobe);
    s.at(s.z + 1); for (const [y, l] of [[-.24, .42], [-.08, .56], [.1, .5], [.25, .4]]) { const p = f(M + .02, y), q = f(M + l, y * 1.5); s.part(tube([p, [(p[0] + q[0]) / 2 + 3, (p[1] + q[1]) / 2], q], 4.5, 3), OCH, { w: 1 }); s.part(blob(q, k * .055, k * .045, { seed: s.sd() }), RED, { w: 1.1 }); }
    for (const d of [-1, 0, 1]) s.part(form([[0, .1], [.4, .2], [1, 0], [.4, -.2], [0, -.1]], f(-.14, d * r0 * .7), f(.3, d * (r0 * 1.7)), { seed: s.sd() }), LG[1], { w: 1.2 });
    return t;
  };
  s.reseed(3);
  const D = { l: [[392, 720], [350, 560], [292, 440], [214, 336]], m: [[476, 720], [482, 520], [470, 380], [482, 236]], r: [[566, 720], [622, 560], [682, 450], [762, 356]] };
  const mid = (pts, t) => along(spline(pts, false, 2), t);
  { const q = mid(D.m, .44); fan(q.p, -.2, 40, -.55, 112, .55, LG[2], 5); } { const q = mid(D.m, .56); fan(q.p, P + .2, 38, P + .55, 104, .55, LG[0], 5); }
  { const q = mid(D.r, .46); fan(q.p, .25, 44, .1, 138, .55, LG[1], 6); } { const q = mid(D.l, .44); fan(q.p, P - .3, 40, P - .06, 118, .5, LG[2], 5); }
  drone(D.l, 32, 104, BLUE, [.34, .72]); drone(D.r, 32, 104, shade(BLUE, .08), [.34, .72]); drone(D.m, 36, 122, shade(BLUE, -.08), [.3, .7]);

  // ---- the blowpipe and the chanter pod, behind the edge of the bag
  s.reseed(4);
  const bp = s.part(tube([[290, 800], [206, 792], [130, 742], [98, 668], [128, 612], [170, 620], [172, 654]], 24, 9), STEM, { w: 1.6 }); for (const t of [.36, .5, .64]) { const q = along(bp.spine, t); s.part(tube([go(q.p, q.a + P / 2, -14), go(q.p, q.a + P / 2, 14)], 9, 9), OCH, { w: 1.2 }); }
  { const e = along(bp.spine, 1); for (const d of [-.5, .5, 0]) s.part(form([[0, .1], [.35, .24], [1, 0], [.35, -.24], [0, -.1]], e.p, go(e.p, e.a + d, 48), { seed: s.sd() }), d ? shade(BLUE, .1) : BLUE, { w: 1.3 }); s.part(blob(e.p, 10, 8, { seed: 3 }), LG[1], { w: 1.2 }); }
  s.part(tube([[660, 800], [736, 802], [782, 838], [794, 888]], 34, 24), STEM, { w: 1.7 });
  { const c = limb([[794, 884], [800, 980], [790, 1080], [798, 1190]], [[0, 17], [.5, 25], [.82, 31], [1, 48]]);
    for (const x of [-40, -20, 0, 20, 40]) s.part(form([[0, .2], [.5, .26], [1, 0], [.5, -.26], [0, -.2]], [797 + x, 1180], [797 + x * 1.35, 1244 - Math.abs(x) * .35], { seed: s.sd() }), x % 40 ? RED : OCH, { w: 1.3 });
    s.part(c, POD, { w: 1.9, rib: false, paint: { wet: .6 } }); for (const d of [-.72, .72]) s.line(spline([.04, .3, .6, .9].map((t) => { const q = along(c.m, t); return go(q.p, q.a + P / 2, d * c.w(t)); }), false, 2), { w: .8 });
    s.at(s.z + 1); for (let i = 0; i < 7; i++) { const t = .12 + i * .118, q = along(c.m, t), r = 9 + i * .7; const h = blob(q.p, r * 1.15, r, { rotA: q.a, seed: s.sd() }); s.paperFill(h, { fill: '#fbf3dd' }); s.outline(h, { w: 1.5 }); const b = blob(q.p, r * .72, r * .66, { seed: i }); s.paint(b, RED, { inset: .4, wander: 1 }); s.outline(b, { w: .9 }); }
    s.part(blob([794, 886], 25, 13, { lumps: 5, seed: 7 }), OCH, { w: 1.5 }); }

  // ---- stem and hips, then the bag
  s.reseed(5);
  s.part(spline([[478, 940], [474, 1000], [446, 1046], [444, 1076], [500, 1092], [560, 1074], [554, 1044], [528, 1000], [524, 940]], true, 2), mix(STEM, SKIN, .55), { w: 1.8, paint: { angle: P / 2 } });
  for (const d of [-14, 0, 14]) s.line(spline([[500 + d, 960], [500 + d, 1010], [500 + d * 1.9, 1064]], false, 2), { w: .9, noBreak: true });
  const T = 672, B = 966, H = (t) => Math.pow(Math.sin(P * Math.min(1, .115 + t * .84)), .72), AX = (t) => 486 + 26 * t - 14 * Math.sin(t * P), bag = (t, u) => [AX(t) + u * H(t) * (u < 0 ? 232 : 214), lerp(T, B, t) + 26 * Math.sin(Math.abs(u) * P / 2) * (.35 - t) - 0];
  const edge = (u) => { const o = []; for (let i = 0; i <= 14; i++) o.push(bag(i / 14, u)); return o; };
  s.part(spline([...edge(1), ...edge(-1).reverse()], true, 2), OCH, { w: 2.2, paint: { angle: P / 2, wet: .5 } });
  const U = [-1, -.8, -.52, -.18, .18, .52, .8, 1];
  for (let i = 0; i < 7; i++) if (i % 2 === 0) s.paint(spline([...edge(U[i] * .992), ...edge(U[i + 1] * .992).reverse()], true, 2), RED, { angle: P / 2, inset: .6, wander: 1.4, wet: .5 });
  for (const u of U.slice(1, -1)) { s.line(spline(edge(u), false, 2), { w: 1.4 }); for (let i = 1; i < 20; i++) { const p = bag(i / 20, u); s.line([[p[0] - 6, p[1] - 2], [p[0] + 6, p[1] + 2]], { w: .9, noBreak: true }); } }
  s.at(s.z + 1);
  for (let i = 0; i < 7; i++) for (let r = 1; r < 7; r++) { const p = bag(r / 7.2 + (i % 2 ? .07 : 0), (U[i] + U[i + 1]) / 2), w = (U[i + 1] - U[i]) * 34 * H(r / 7); const star = [[0, -11], [w, 0], [0, 11], [-w, 0]].map(([x, y]) => [p[0] + x, p[1] + y]); if (i % 2) { s.outline(star.flatMap((q, k) => { const z = star[(k + 1) % 4]; return [0, .5].map((h) => [lerp(q[0], z[0], h), lerp(q[1], z[1], h)]); }), { w: 1 }); s.dots([p], { r: 2.2 }); } else s.dots([p, [p[0], p[1] + .4]], { r: 3, color: '#f0dcae', op: 1 }); }
  // collars where the pipes leave the bag, and where it meets the stem
  for (const [x, y, w] of [[384, 690, 32], [476, 676, 35], [578, 688, 32]]) { s.part(blob([x, y], w, 15, { lumps: 6, seed: x }), LG[1], { w: 1.5 }); s.hatch([[x - w * .6, y], [x, y - 1], [x + w * .6, y]], 7, { w: .8, gap: 6 }); }
  s.part(blob([508, 962], 58, 16, { lumps: 7, seed: 12 }), LG[1], { w: 1.6 }); s.hatch([[466, 963], [508, 961], [550, 963]], 8, { w: .8, gap: 7 });
  s.part(blob([256, 800], 15, 20, { seed: 2 }), LG[1], { w: 1.4 }); s.part(blob([700, 800], 15, 23, { seed: 5 }), LG[1], { w: 1.4 });
  return s;
};
