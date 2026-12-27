// Skepwort (invented).
//   root      the foot of the stem swells into a coiled straw beehive with a dark doorway; six jointed, bristled roots stand under it
//   stem      one stout stem from the top of the hive, ringed; two thin side stems
//   leaves    in pairs, a long one over a short one like a bee's wings, blue-green, netted with cells
//   flower    one, very large, facing us: a slab of honeycomb, some cells full, some capped, some with a blue seed, ringed with banded petals
//   buds      banded, furry and pointed, hanging
import { Sheet, C, tube, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const STEM = mix(C.sap, C.olive, .4), WING = mix(C.teal, '#b9c4ae', .3), WING2 = mix(C.sap, '#c9cba6', .25), HONEY = '#cf8f2a', STRAW = mix(C.ochre, C.tan, .45), DARK = '#38241c', BROWN = mix(C.rust, DARK, .35), BLUE = C.indigo;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 58, title: 'Skepwort' });

  // ---- roots: thigh, shin and foot, thinner at each joint
  s.reseed(2);
  const leg = (pts, w) => {
    for (let i = pts.length - 2; i >= 0; i--) { const a = pts[i], b = pts[i + 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]), W = w * [1, .78, .5, .34][i], m = [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5)];
      s.part(spline([go(a, an + UP, W * .55), go(m, an + UP, W), go(b, an + UP, W * .5), go(b, an, W * .3), go(b, an - UP, W * .5), go(m, an - UP, W * .75), go(a, an - UP, W * .55), go(a, an + Math.PI, W * .3)], true, 2), i % 2 ? C.tan : BROWN, { w: 1.5, rib: false });
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 9; d < L - 6; d += 9) for (const q of [-1, 1]) { const p = go([lerp(a[0], b[0], d / L), lerp(a[1], b[1], d / L)], an + q * UP, W * .75 * -1); s.line([p, go(p, an - q * UP * .7, s.rand(7, 12))], { w: .7, noBreak: true }); } }
    const e = pts.at(-1), an = Math.atan2(e[1] - pts.at(-2)[1], e[0] - pts.at(-2)[0]); for (const q of [-.6, .6]) s.line(spline([e, go(e, an + q, 9), go(e, an + q * .3, 18)], false, 1), { w: 1.8, noBreak: true });
  };
  leg([[380, 1200], [290, 1190], [214, 1262], [166, 1336]], 15); leg([[622, 1200], [716, 1182], [800, 1244], [842, 1330]], 15);
  leg([[410, 1212], [340, 1240], [296, 1316], [268, 1364]], 14); leg([[592, 1212], [668, 1244], [716, 1312], [738, 1368]], 14);
  leg([[455, 1218], [424, 1270], [400, 1330], [392, 1374]], 13); leg([[548, 1218], [584, 1272], [600, 1326], [622, 1370]], 13);

  // ---- stems
  s.reseed(6);
  const main = tube([[500, 960], [486, 850], [508, 720], [494, 590], [512, 440], [520, 330]], 34, 22);
  const side = [tube([[478, 965], [410, 860], [300, 790], [180, 780], [128, 836]], 14, 6), tube([[524, 965], [600, 880], [716, 830], [836, 836], [880, 900]], 14, 6)];
  for (const t of side) { s.part(t, STEM, { w: 1.5 }); s.hatch(t.spine, 4, { w: .6, gap: 9 }); }

  // a furry banded bud hanging from p
  const bud = (p, a, k) => { const at = (x, y) => go(go(p, a, y * k), a + UP, x * k), o = spline([at(-8, 0), at(-32, 22), at(-39, 58), at(-28, 98), at(-9, 126), at(0, 144), at(9, 126), at(28, 98), at(39, 58), at(32, 22), at(8, 0)], true, 2);
    s.part(o, HONEY, { w: 1.7, paint: { angle: a } }); const hw = (y) => 39 * Math.sin(Math.PI * Math.min(.97, (y + 16) / 158)) ** .75;
    for (const y of [36, 66, 95, 119]) { const w = hw(y) * .97, w2 = hw(y + 13) * .97; s.paint(spline([at(-w, y), at(0, y + 8), at(w, y), at(w2, y + 13), at(0, y + 22), at(-w2, y + 13)], true, 1.5), DARK, { angle: a + UP, wander: 1.2 }); }
    for (const y of [22, 50, 80, 108]) for (let i = -4; i <= 4; i++) { const w = hw(y) * i / 4.6; s.line([at(w, y), at(w * 1.04, y + 9)], { w: .7, noBreak: true }); }
    for (let y = 16; y < 126; y += 8) for (const q of [-1, 1]) s.line([at(q * hw(y), y), at(q * (hw(y) + 7), y + 7)], { w: .7, noBreak: true });
    s.part(spline([at(-6, -8), at(-26, 6), at(-36, 34), at(-20, 26), at(-10, 44), at(0, 26), at(11, 42), at(20, 24), at(36, 32), at(26, 6), at(6, -8)], true, 1.5), STEM, { w: 1.4, rib: false }); };
  bud(side[0].spine.at(-1), Math.PI / 2 + .12, 1.02); bud(side[1].spine.at(-1), Math.PI / 2 - .1, 1.1);

  // ---- wing leaves. (u along, v across) → the sheet, bent by b
  const wing = (p, a, L, f, b, color) => {
    const at = (u, v) => { const q = go(p, a + b * u, L * u); return go(q, a + b * u * 2 + f * UP, L * v); };
    const top = (u) => .13 * Math.sin(Math.PI * Math.min(1, u * .62 + .06)) + .02, bot = (u) => -.27 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, 1.25) * .93)), .8) - .012;
    const us = [0, .08, .2, .35, .5, .65, .8, .92], o = [...us.map((u) => at(u, top(u))), at(.99, .02), at(1, -.06), ...us.slice(1).reverse().map((u) => at(u, bot(u))), at(0, -.015)];
    s.part({ outline: spline(o, true, 2.5), mid: [p, at(.5, 0), at(1, 0)], angle: a + b }, color, { w: 1.8, rib: false, paint: { wet: .5 } });
    // long veins, then the cross veins that make the cells
    const rows = [(u) => top(u) * .55, (u) => bot(u) * .12, (u) => bot(u) * .42, (u) => bot(u) * .72], s0 = [0, 0, .06, .16], s1 = [.93, .95, .9, .82];
    rows.forEach((r, i) => s.line(spline([0, .2, .4, .6, .8, 1].map((t) => { const u = lerp(s0[i], s1[i], t); return at(u, r(u) + s.rand(-.004, .004)); }), false, 2), { w: i < 2 ? 1.5 : 1, noBreak: true }));
    const edge = [top, ...rows, bot];
    for (let i = 0; i < 5; i++) for (let u = .2 + (i % 2) * .05 + (i > 3 ? .1 : 0); u < (i > 3 ? .84 : .9); u += .115 + s.rand(-.012, .012)) s.line([at(u, edge[i](u)), at(u + .022, edge[i + 1](u + .022))], { w: .8, noBreak: true });
    s.paint(spline([at(.62, top(.62)), at(.72, top(.72)), at(.72, top(.72) * .5), at(.6, top(.6) * .6)], true, 1.5), BROWN, { angle: a });
  };
  s.reseed(12);
  const pair = (t, d, a, L, b, c) => { const p = along(main.spine, t).p; wing(p, d < 0 ? Math.PI - a - .5 : a - .52 + 1.04, L * .66, d, -d * b * .5, c === WING ? WING2 : WING); wing(p, d < 0 ? Math.PI - a : a, L, d, d * b, c); };
  pair(.2, -1, -.35, 330, .1, WING); pair(.25, 1, -.32, 350, .12, WING);
  pair(.5, -1, -.42, 370, .12, WING); pair(.55, 1, -.5, 350, .1, WING);
  s.part(main, STEM, { w: 2 }); s.hatch(main.spine, 10, { w: .7, gap: 8 });
  for (const t of [.2, .25, .5, .55]) { const q = along(main.spine, t); s.part(blob(q.p, 22, 11, { seed: s.sd() }), mix(STEM, C.ochre, .3), { w: 1.4 }); }

  // ---- the hive: coils of straw from the bottom up, each lapped by the one above
  s.reseed(20);
  const rows = 9, yb = 1206, half = (t) => 168 * Math.pow(1 - Math.pow(t, 2.3), .5) + 14;
  for (let i = 0; i < rows; i++) { const t = i / rows, t1 = (i + 1) / rows, y = yb - t * 262, w = half(t * .98) , w1 = half(t1 * .98), h = 17;
    const o = spline([[500 - w, y - 8], [500 - w - 5, y + 6], [500 - w + 10, y + h], [500 - w * .4, y + h + 9], [500, y + h + 11], [500 + w * .4, y + h + 9], [500 + w - 10, y + h], [500 + w + 5, y + 6], [500 + w, y - 8], [500 + w1 * .8, y - 24], [500, y - 28], [500 - w1 * .8, y - 24]], true, 2);
    s.part({ outline: o, mid: [[500 - w, y], [500 + w, y]], angle: 0 }, i % 2 ? STRAW : mix(STRAW, C.ochre, .5), { w: 1.7, rib: false });
    for (let x = -w + 9; x < w - 4; x += 15) { const k = x / w, dy = 9 * (1 - k * k); s.line(spline([[500 + x - 4, y - 17 + dy], [500 + x + 3, y + dy], [500 + x + 7, y + 12 + dy]], false, 1), { w: 1, noBreak: true }); } }
  // doorway with a braided rim
  const D = [494, 1158], arch = (k) => spline([[D[0] - 40 * k, D[1] + 36], [D[0] - 40 * k, D[1] - 8 * k], [D[0] - 24 * k, D[1] - 38 * k], [D[0], D[1] - 48 * k], [D[0] + 24 * k, D[1] - 38 * k], [D[0] + 40 * k, D[1] - 8 * k], [D[0] + 40 * k, D[1] + 36]], true, 2);
  s.part(arch(1.3), mix(C.tan, C.rust, .35), { w: 1.6 }); s.at(s.z + 1); s.part(arch(.92), DARK, { w: 1.4, paper: '#a5835f' });
  for (let i = 0; i <= 12; i++) { const a = Math.PI + Math.PI * i / 12, c = [D[0], D[1] - 8]; s.line([[c[0] + Math.cos(a) * 38, c[1] + Math.sin(a) * 38], [c[0] + Math.cos(a + .12) * 51, c[1] + Math.sin(a + .12) * 52]], { w: 1.1, noBreak: true }); }
  // collar of small bracts where the stem leaves the hive
  for (const [x, h, r] of [[-30, 34, -.5], [32, 36, .5], [-13, 46, -.2], [15, 44, .2], [0, 38, 0]]) { const b = [500 + x, 958]; s.part(form([[0, .2], [.3, .3], [.7, .2], [1, 0], [.7, -.2], [.3, -.3], [0, -.2]], b, go(b, UP + r, h), { seed: s.sd() }), STEM, { w: 1.3 }); }

  // ---- the flower
  s.reseed(33);
  const F = [522, 292], n = 14;
  const petal = (a, R, wd) => { const at = (u, v) => go(go(F, a, R * u), a + UP, R * v), hw = (u) => wd * Math.sin(Math.PI * Math.pow(u, 1.5) * .9 + .1) ** .8, us = [.3, .45, .6, .75, .88], o = spline([...us.map((u) => at(u, hw(u))), at(.97, hw(.88) * .5), at(1.03, 0), at(.97, -hw(.88) * .5), ...us.slice().reverse().map((u) => at(u, -hw(u)))], true, 2);
    s.part({ outline: o, mid: [at(.3, 0), at(1, 0)], angle: a }, HONEY, { w: 1.7, rib: false });
    for (const [u, w] of [[.58, .075], [.75, .07], [.9, .05]]) s.paint(spline([at(u, hw(u) * .97), at(u + .02, 0), at(u, -hw(u) * .97), at(u + w, -hw(Math.min(.93, u + w)) * .92), at(u + w + .02, 0), at(u + w, hw(Math.min(.93, u + w)) * .92)], true, 1.5), DARK, { angle: a + UP, wander: 1.4 });
    for (const v of [-.5, 0, .5]) s.line(spline([at(.42, hw(.42) * v), at(.7, hw(.7) * v * .9), at(.95, hw(.88) * v * .6)], false, 2), { w: .7, noBreak: true }); };
  for (let i = 0; i < n; i++) petal(i / n * Math.PI * 2 + s.rand(-.05, .05) + .22, s.rand(224, 240), .17);
  for (let i = 0; i < n; i++) petal((i + .5) / n * Math.PI * 2 + s.rand(-.05, .05) + .22, s.rand(192, 206), .165);
  // comb: a wax slab, then its cells
  const r = 20, cells = []; for (let q = -3; q <= 3; q++) for (let k = Math.max(-3, -q - 3); k <= Math.min(3, -q + 3); k++) cells.push([F[0] + r * 1.732 * (q + k / 2) , F[1] + r * 1.5 * k, Math.max(Math.abs(q), Math.abs(k), Math.abs(q + k))]);
  const slab = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; slab.push(go(F, a, 121 + 5 * Math.cos(6 * a) + s.rand(-3, 3))); }
  s.part(spline(slab, true, 2), mix(C.ochre, '#e6cf97', .45), { w: 2 });
  cells.forEach(([x, y, ring], i) => { const h = (k) => Array.from({ length: 6 }, (_, j) => go([x + s.rand(-.8, .8), y + s.rand(-.8, .8)], UP + j * Math.PI / 3, r * k * s.rand(.96, 1.04))), kind = ring === 3 ? (i % 5 ? 2 : 0) : ring === 0 ? 1 : (i * 7 + ring) % 4;
    const c = [HONEY, DARK, '#e3cd98', BROWN][kind], o = h(.86); s.part([...o, o[0]], c, { w: 1.3, rib: false, paint: { inset: .4, wander: .7, angle: i } });
    if (kind === 1 || kind === 3) { s.at(s.z + 1); s.part(blob([x, y + 1], 8, 8.5, { seed: s.sd() }), mix(BLUE, C.ultra, .5), { w: 1 }); }
    else if (kind === 2) s.dots([[x - 4, y - 2], [x + 4, y + 3]], { r: 1.2, gap: 4 });
    else s.line(spline([[x - 7, y - 3], [x - 3, y - 8], [x + 3, y - 9]], false, 1), { w: 1.2, noBreak: true, color: '#f5e2ae' }); });
  return s;
};
