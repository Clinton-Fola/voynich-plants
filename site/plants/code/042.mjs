// Cisternwort (invented)
//   roots      plaited like a rope, coming loose into a tassel at the end
//   stem       one stout stem that passes up through the middle of every basin
//   leaves     rings of leaves grown together into basins, smaller as they go up, their tips free round the rim; each holds water
//              and one long lip pours it into the basin below. Long wavy leaves at the ground
//   flower     a hanging red flower with petals swept back and a yellow trunk that drips into the top basin
//   buds       red, hanging from hooked side stalks
//   strange    it waters itself
import { Sheet, C, tube, root, leaf, form, blob, spline, along, dist, mix, shade } from 'voynich-plants';
const G = mix(C.sap, C.olive, .2), T1 = mix(C.teal, C.sap, .25), PALE = mix(C.sap, '#dcd3a8', .4), STEM = mix(C.sap, C.olive, .4), RED = '#b93d2b', GOLD = '#d19a35', WATER = '#4f82a3', BARK = mix(C.tan, C.rust, .25);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, TAU = Math.PI * 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 42, title: 'Cisternwort' });
  const thin = (pts, w = .7, color) => s.line(spline(pts, false, 2), { w, noBreak: true, wob: .3, ...(color ? { color } : {}) });
  const drop = (p, r) => { s.part(spline([[p[0], p[1] - r * 2], [p[0] + r * .8, p[1] - r * .1], [p[0] + r * .6, p[1] + r * .8], [p[0] - r * .6, p[1] + r * .8], [p[0] - r * .8, p[1] - r * .1]], true, 1), WATER, { w: 1.1, paint: { inset: .3, wander: .6 } }); };

  // ---- plaited root
  s.reseed(2);
  for (let i = 0; i < 13; i++) { const u = (i - 6) / 6, x = 500 + u * 16, l = 80 - Math.abs(u) * 26 + s.rand(-8, 8); s.part(root([[x, 1312], [x + u * 34, 1312 + l * .4], [x + u * 74 + s.rand(-8, 8), 1300 + l]], 8, 1), i % 3 ? BARK : mix(BARK, C.ochre, .4), { w: 1 }); }
  const STRAND = [[0, .06], [.2, .24], [.55, .3], [.85, .2], [1, 0], [.85, -.16], [.5, -.24], [.2, -.2], [0, -.06]];
  for (let i = 0; i < 7; i++) { const y = 1188 + i * 17, m = i % 2 ? 1 : -1, k = 1 - i * .05, a = [500 + m * 43 * k, y - 18], b = [500 - m * 24 * k, y + 32 * k]; const f = s.part(form(STRAND, a, b, { seed: s.sd() }), i % 2 ? BARK : mix(BARK, C.ochre, .35), { w: 1.4, rib: false });
    for (const o of [-6, 0, 6]) thin([[a[0] - m * 12, a[1] + 10 + o], [(a[0] + b[0]) / 2 , (a[1] + b[1]) / 2 + o], [b[0] + m * 12, b[1] - 8 + o * .6]], .6); }
  s.part(blob([500, 1318], 24, 9, { seed: 6 }), C.ochre, { w: 1.3 });

  // ---- wavy ground leaves
  s.reseed(3);
  const wavy = (p, tip, wide, bend, color) => {
    const L = dist(p, tip), a = Math.atan2(tip[1] - p[1], tip[0] - p[0]), pt = (x, y) => { const b = go(p, a, x * L); return go(b, a + Math.PI / 2, y * L + bend * L * Math.sin(Math.PI * x)); }, U = [], D = [];
    for (let i = 1; i < 14; i++) { const x = i / 14, w = wide * Math.sin(Math.PI * Math.pow(x, .8)) ; U.push(pt(x, w * (1 + (i % 2 ? .16 : -.16)) + s.rand(-.004, .004))); D.push(pt(x + .02, -w * (1 + (i % 2 ? -.17 : .15)))); }
    const mid = spline([p, pt(.25, 0), pt(.5, 0), pt(.75, 0), tip], false, 2);
    s.part({ outline: spline([p, ...U, tip, ...D.reverse()], true, 2), mid, angle: a }, color, { w: 1.6 });
    for (let i = 1; i < 9; i++) for (const m of [-1, 1]) { const x = i / 10, w = wide * Math.sin(Math.PI * Math.pow(x + .06, .8)) * .74; thin([pt(x, 0), pt(x + .035, m * w * .6), pt(x + .08, m * w)], .7); }
  };
  wavy([496, 1172], [118, 1214], .13, -.1, T1); wavy([504, 1172], [888, 1196], .125, .1, G);
  wavy([494, 1166], [205, 1300], .13, -.06, G); wavy([506, 1166], [800, 1306], .13, .08, T1);

  // ---- the basins
  const tiers = [{ c: [500, 955], r: 238, d: 1 }, { c: [512, 742], r: 186, d: -1 }, { c: [490, 560], r: 140, d: 1 }, { c: [512, 418], r: 104, d: -1 }];
  const path = tube([[500, 1180], [496, 1060], ...tiers.map((t) => t.c), [486, 320], [462, 220], [478, 126], [540, 92], [588, 120], [592, 160]], 27, 9);
  const idx = (q) => { let b = 0, m = 1e9; path.spine.forEach((p, i) => { const e = dist(p, q); if (e < m) { m = e; b = i; } }); return b; };
  const N = path.spine.length, wAt = (i) => 27 - 18 * i / N;
  const piece = (i, j) => { const sp = path.spine.slice(i, j); s.part(tube(sp.filter((_, k) => k % 10 === 0 || k === sp.length - 1), wAt(i), wAt(j)), STEM, { w: 1.7 }); s.hatch(sp.slice(6, -6), wAt(i) * .28, { w: .6, gap: 9, len: .9 }); };
  const small = (p, tip, o, col) => { const lf = s.part(leaf(p, tip, o), col), L = dist(p, tip), k = o.width / L; for (let i = 1; i < 6; i++) for (const m of [-1, 1]) { const q = along(lf.mid, .14 + i * .125), l = L * k * 1.15 * Math.sin(Math.PI * (.14 + i * .125)); thin([q.p, go(q.p, q.a + m * .85, l * .6), go(q.p, q.a + m * .7, l)], .65); } };
  const side = (pts, w0, w1) => s.part(tube(pts, w0, w1), STEM, { w: 1.4 });
  const bud = (p, a, k) => {
    s.part(spline([go(p, a + 1.57, 5 * k), go(go(p, a, 26 * k), a + 1.57, 19 * k), go(go(p, a, 56 * k), a + 1.57, 14 * k), go(p, a, 88 * k), go(go(p, a, 56 * k), a - 1.57, 15 * k), go(go(p, a, 26 * k), a - 1.57, 18 * k), go(p, a - 1.57, 5 * k)], true, 2), RED, { w: 1.5, paint: { angle: a } });
    for (const u of [-.6, 0, .6]) thin([go(go(p, a, 20 * k), a + 1.57, u * 14 * k), go(go(p, a, 50 * k), a + 1.57, u * 12 * k), go(go(p, a, 80 * k), a + 1.57, u * 2 * k)], .7, shade(RED, -.45));
    for (const u of [-.75, .75, 0]) s.part(leaf(p, go(p, a + u * .7, 36 * k), { width: 7 * k }), G, { w: 1.1, rib: false });
  };
  const RIM = 15;
  const basin = ({ c, r, d }, k) => {
    const [x0, y0] = c, ry = r * .27, E = (th, m = 1) => [x0 + Math.cos(th) * r * m, y0 + Math.sin(th) * ry * m], B = (x, y) => [x0 + x * r, y0 + y * r];
    const col = k % 2 ? T1 : G, col2 = k % 2 ? G : T1;
    const tipLeaf = (i, front) => {
      const th = TAU * (i + .5) / RIM, h = TAU / RIM * .62, sn = Math.sin(th), cs = Math.cos(th), long = s.rand(.9, 1.15), e = E(th);
      const tip = [e[0] + cs * r * .25 * long, e[1] + (front ? .1 + sn * .22 : sn * .2 - .06) * r * long], p1 = E(th - h), p2 = E(th + h), a = Math.atan2(tip[1] - e[1], tip[0] - e[0]);
      const m1 = [(p1[0] + tip[0]) / 2 + (p1[0] - e[0]) * .42, (p1[1] + tip[1]) / 2 + (p1[1] - e[1]) * .4], m2 = [(p2[0] + tip[0]) / 2 + (p2[0] - e[0]) * .42, (p2[1] + tip[1]) / 2 + (p2[1] - e[1]) * .4];
      const inn = E(th, .95);
      s.part({ outline: spline([inn, p1, m1, tip, m2, p2], true, 2), mid: [inn, tip], angle: a }, front ? mix(col2, PALE, i % 2 ? .25 : .5) : col2, { w: 1.4, rib: false });
      thin([inn, [(inn[0] + tip[0]) / 2, (inn[1] + tip[1]) / 2 - 1], [inn[0] + (tip[0] - inn[0]) * .86, inn[1] + (tip[1] - inn[1]) * .86]], .9);
      for (const m of [m1, m2]) thin([[inn[0] + (tip[0] - inn[0]) * .2, inn[1] + (tip[1] - inn[1]) * .2], [(inn[0] * .5 + tip[0] * .5) * .5 + m[0] * .5, (inn[1] * .5 + tip[1] * .5) * .5 + m[1] * .5]], .6);
    };
    for (let i = 0; i < RIM; i++) if (Math.sin(TAU * (i + .5) / RIM) < -.12) tipLeaf(i, false);
    const j = () => s.rand(-.012, .012);
    s.part({ outline: spline([B(-1, 0), B(-.9, .2 + j()), B(-.66, .42 + j()), B(-.32, .57 + j()), B(-.09, .66), B(.09, .66), B(.34, .56 + j()), B(.68, .41 + j()), B(.91, .19 + j()), B(1, 0), B(.6, .1), B(0, .16), B(-.6, .1)], true, 2), mid: [B(0, .1), B(0, .6)], angle: Math.PI / 2 }, col, { w: 1.9, rib: false });
    for (const u of [-.86, -.66, -.44, -.22, 0, .22, .44, .66, .86]) thin([B(u * .1, .64), B(u * .56, .52 - Math.abs(u) * .1), B(u * .94, .3 - Math.abs(u) * .16), B(u * .98, .1)], 1);
    for (const u of [-.75, -.55, -.33, -.11, .11, .33, .55, .75]) for (const v of [.34, .44]) thin([B(u * .9 - .05, v - Math.abs(u) * .2), B(u * .9 + .05, v + .03 - Math.abs(u) * .2)], .5);
    const el = (m, sd) => { const o = []; for (let i = 0; i < 22; i++) o.push(E(TAU * i / 22, m + s.rand(-.008, .008))); return spline(o, true, 3); };
    s.part(el(1), mix(PALE, C.ochre, .2), { w: 1.6, paint: { angle: 0 } });
    const w = el(.87); s.part(w, WATER, { w: 1.3, paint: { angle: 0, wet: .7 } });
    s.paint(blob([x0 - r * .4 * d, y0 + ry * .3], r * .3, ry * .2, { seed: 4 }), shade(WATER, .45), { angle: 0, streak: .5 });
    // rings where the stem comes out of the water
    for (const m of [.16, .27]) { const o = []; for (let i = 0; i <= 16; i++) o.push([x0 + Math.cos(TAU * i / 16) * (r * m + 8), y0 + Math.sin(TAU * i / 16) * (ry * m + 3)]); thin(o, .8, '#24465c'); }
  };
  const front = ({ c, r, d }, k) => {
    const E = (th, m = 1) => [c[0] + Math.cos(th) * r * m, c[1] + Math.sin(th) * r * .27 * m], col2 = k % 2 ? G : T1;
    const order = []; for (let i = 0; i < RIM; i++) { const th = TAU * (i + .5) / RIM; if (Math.sin(th) >= -.12) order.push(i); } order.sort((a, b) => Math.sin(TAU * (a + .5) / RIM) - Math.sin(TAU * (b + .5) / RIM));
    for (const i of order) {
      const th = TAU * (i + .5) / RIM, h = TAU / RIM * .6, sn = Math.sin(th), cs = Math.cos(th), l = s.rand(.9, 1.15), e = E(th), tip = [e[0] + cs * r * .24 * l, e[1] + (.05 + sn * .23) * r * l], p1 = E(th - h), p2 = E(th + h), inn = E(th, .93);
      const w = (p) => [(p[0] + tip[0]) / 2 + (p[0] - e[0]) * .42, (p[1] + tip[1]) / 2 + (p[1] - e[1]) * .4 + r * .012], m1 = w(p1), m2 = w(p2);
      s.part({ outline: spline([inn, p1, m1, tip, m2, p2], true, 2), mid: [inn, tip], angle: Math.atan2(tip[1] - e[1], tip[0] - e[0]) }, mix(col2, PALE, i % 2 ? .2 : .55), { w: 1.4, rib: false });
      const q = (t) => [inn[0] + (tip[0] - inn[0]) * t, inn[1] + (tip[1] - inn[1]) * t]; thin([q(0), q(.45), q(.88)], .9);
      for (const m of [m1, m2]) thin([q(.2), [(q(.5)[0] + m[0]) / 2, (q(.5)[1] + m[1]) / 2]], .6);
    }
  };
  // the long lip and the water it pours into the basin below
  const pour = ({ c, r, d }, below) => {
    const th = d > 0 ? .95 : Math.PI - .95, e = [c[0] + Math.cos(th) * r * .86, c[1] + Math.sin(th) * r * .23], tip = [e[0] + d * r * .3, e[1] + r * .34], x = tip[0] - d * 2, y1 = below.c[1] + below.r * .1;
    const st = [[x - 4, tip[1] - 3], [x - 3, (tip[1] + y1) / 2], [x - 6, y1], [x + 7, y1 + 1], [x + 4, (tip[1] + y1) / 2], [x + 4, tip[1] - 3]];
    s.part(spline(st, true, 2), WATER, { w: 1.2, paint: { angle: UP, inset: .3, wander: .8 } });
    for (const m of [14, 25]) { const o = []; for (let i = 0; i <= 14; i++) o.push([x + Math.cos(TAU * i / 14) * m, y1 + Math.sin(TAU * i / 14) * m * .28]); thin(o, .9, '#24465c'); }
    const n = r * .1, a = Math.atan2(tip[1] - e[1], tip[0] - e[0]);
    s.part({ outline: spline([go(e, a - 1.57, n), go(go(e, a, r * .2), a - 1.57, n * 1.1), go(tip, a - 1.2, n * .5), go(tip, UP + Math.PI, 5), go(go(e, a, r * .2), a + 1.57, n), go(e, a + 1.57, n)], true, 2), mid: [e, tip], angle: a }, G, { w: 1.5, rib: false });
    s.paint(spline([go(e, a - 1.57, n * .5), go(go(e, a, r * .22), a - 1.57, n * .4), go(tip, a, -4), go(go(e, a, r * .22), a + 1.57, n * .4), go(e, a + 1.57, n * .5)], true, 2), WATER, { angle: a });
  };
  s.reseed(8);
  piece(0, idx([tiers[0].c[0], tiers[0].c[1] + tiers[0].r * .55]));
  s.part(blob([500, 1172], 34, 15, { seed: 9 }), BARK, { w: 1.5 }); s.hatch([[474, 1172], [526, 1172]], 8, { w: .7, gap: 6 });
  tiers.forEach((t, k) => {
    basin(t, k);
    const i0 = idx([t.c[0], t.c[1] + 1]), next = tiers[k + 1], i1 = next ? idx([next.c[0], next.c[1] + next.r * .5]) : N - 1;
    // side stalks come off the stem between basins
    if (k === 1) { const p = path.spine[Math.round(i0 + (i1 - i0) * .72)]; const l = side([p, [400, 628], [270, 600], [205, 530], [170, 500], [140, 530]], 9, 5); bud(l.spine.at(-1), 1.75, 1.1); const q = along(l.spine, .45); small(q.p, [270, 505], { width: 24, petiole: .1, bend: .1 }, T1); small(along(l.spine, .6).p, [205, 660], { width: 21, petiole: .1, bend: -.1 }, G); }
    if (k === 2) { const p = path.spine[Math.round(i0 + (i1 - i0) * .72)]; const l = side([p, [600, 500], [720, 462], [780, 400], [826, 384], [846, 420]], 8, 4.5); bud(l.spine.at(-1), 1.4, 1.0); const q = along(l.spine, .5); small(q.p, [700, 372], { width: 21, petiole: .1, bend: -.1 }, G); small(along(l.spine, .62).p, [830, 505], { width: 20, petiole: .1, bend: .1 }, T1); }
    piece(i0, i1); front(t, k);
  });
  s.reseed(10);
  for (let k = 3; k > 0; k--) pour(tiers[k], tiers[k - 1]);
  { // a young pair of leaves on the neck
    const q = path.spine[idx([466, 240])]; small(q, [350, 175], { width: 24, petiole: .06, bend: -.12 }, T1); small(q, [372, 285], { width: 19, petiole: .06, bend: .12 }, G);
  }
  // ---- the hanging flower
  s.reseed(11);
  const F = [592, 172];
  const petal = (a0, L, w, col) => { // leaves the throat downward and sweeps back up
    const d = Math.cos(a0) >= 0 ? 1 : -1, sp = Math.abs(Math.cos(a0)); const pts = [F, [F[0] + d * sp * L * .32, F[1] + L * .3], [F[0] + d * sp * L * .78, F[1] + L * .24 * (1.1 - sp * .4)], [F[0] + d * sp * L * 1.02, F[1] - L * .16], [F[0] + d * sp * L * .92, F[1] - L * .46]];
    const mid = spline(pts, false, 2), U = [], D = []; for (const [t, v] of [[.1, .3], [.24, .7], [.42, 1], [.65, .95], [.85, .55]]) { const q = along(mid, t); U.push(go(q.p, q.a + 1.57, w * v * s.rand(.92, 1.08))); D.push(go(q.p, q.a - 1.57, w * v * s.rand(.92, 1.08))); }
    s.part({ outline: spline([...U, pts[4], ...D.reverse()], true, 2), mid, angle: along(mid, .5).a }, col, { w: 1.7 });
    for (const u of [-.55, .55]) { const o = []; for (const t of [.27, .45, .62, .82]) { const q = along(mid, t); o.push(go(q.p, q.a + 1.57, w * u * Math.sin(Math.PI * (.15 + t * .75)))); } thin(o, .8, shade(RED, -.5)); }
    s.dots(mid.slice(8, Math.round(mid.length * .5)).map(([x, y]) => [x + 5, y + 5]), { r: 1.5, gap: 9, color: shade(RED, -.55) });
  };
  petal(.35, 104, 17, shade(RED, -.15)); petal(Math.PI - .4, 98, 17, shade(RED, -.15));
  petal(.1, 122, 21, RED); petal(Math.PI, 116, 21, RED); 
  const trunk = s.part(tube([[592, 176], [596, 226], [588, 268], [578, 300]], 26, 13), GOLD, { w: 1.7 });
  for (let i = 1; i < 11; i++) { const q = along(trunk.spine, i / 11.5), h = 12 - i * .55; thin([go(q.p, q.a + 1.57, h), go(q.p, q.a, 4), go(q.p, q.a - 1.57, h)], .8); }
  s.part(blob([577, 302], 12, 6, { seed: 3 }), RED, { w: 1.3 });
  petal(1.18, 118, 20, mix(RED, GOLD, .12)); petal(Math.PI - 1.12, 112, 20, mix(RED, GOLD, .12));
  for (const u of [-1.1, -.4, .4, 1.1]) s.part(leaf([592, 154], [592 + u * 26, 190 - Math.abs(u) * 6], { width: 7 }), G, { w: 1.1, rib: false });
  s.part(blob([592, 157], 13, 9, { seed: 5 }), G, { w: 1.3 });
  drop([576, 332], 7); drop([577, 366], 5.5); drop([575, 392], 4.5);
  return s;
};
