// Flame lily (Gloriosa superba)
//   roots      a fleshy tuber with two finger-like arms in a V, fine roots at the joint
//   stem       thin, soft, green, climbing; it wanders from leaf to leaf
//   leaves     lance-shaped, stalkless, smooth edged, many lengthwise veins, each tip drawn out into a curling tendril;
//              alternate, some nearly opposite
//   flower     single on a long stalk from the upper leaves, hanging; six narrow tepals with crinkled edges bent right back
//              so they point up like flames, yellow at the base and edge, red above; six stamens spread out flat like
//              spokes with swinging anthers; a green ovary at the bottom; the style turns off sharply to one side
//   buds       green, hanging; the tepals turn yellow, then red
//   fruit      a long green capsule in three parts that splits to show round red seeds
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const RED = '#c23a2a', YEL = '#dcab3c', GREEN = mix(C.sap, C.teal, .3), G2 = mix(C.sap, C.olive, .3), LIME = mix(C.sap, '#d6d08a', .5), STEM = mix(C.sap, C.olive, .25);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1440, seed: 83, title: 'Flame lily' });

  // a leaf whose tip runs on into a tendril
  const leafy = (p, a, L, W, bend, curl, color, turns = 1.5) => {
    const m = [p]; let q = p, r = a; for (let i = 0; i < 10; i++) { q = go(q, r, L / 10); r += bend / 10; m.push(q); }
    const mid = spline(m, false, 3), h = (t) => W * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + .9 * Math.pow(t, .7))), .85), N = 14, A = [], B = [];
    // the tendril: the curve tightens as it goes
    const T = [m[10]]; let x = m[10], b = r; const n = 60; for (let i = 0; i < n; i++) { x = go(x, b, lerp(4.4, 1.3, i / n)); b += curl * lerp(.02, .3, Math.pow(i / n, 1.1)) * turns / 1.5; T.push(x); }
    for (let i = 1; i < N; i++) { const t = i / N, c = along(mid, t); A.push(go(c.p, c.a - H, h(t) * s.rand(.92, 1.06))); B.push(go(c.p, c.a + H, h(t) * s.rand(.92, 1.06))); }
    s.part({ outline: spline([p, ...A, m[10], ...B.slice().reverse()], true, 2.5), mid, angle: along(mid, .5).a }, color, { w: 1.6, rib: false, paint: { wet: .5 } });
    const tend = () => { s.part(tube([along(mid, .9).p, along(mid, .95).p, ...T.filter((_, i) => i % 2 === 0)], 4.4, 1.8), color, { w: 1 }); };
    const dn = bend > 0 ? B : A; s.paint(spline([p, ...dn.map((d, i) => { const c = along(mid, (i + 1) / N).p; return [lerp(c[0], d[0], .92), lerp(c[1], d[1], .92)]; }), m[10], ...[.8, .6, .4, .2].map((t) => along(mid, t).p)], true, 2.5), shade(color, -.2), { angle: along(mid, .5).a, streak: .7 });
    s.line(mid.slice(0, -4), { w: 1.3, noBreak: true });
    for (const k of [-.68, -.36, .34, .67]) s.line(spline([.03, .15, .3, .5, .7, .86, .95].map((t) => { const c = along(mid, t); return go(c.p, c.a + H, h(t) * k); }), false, 3), { w: .6, noBreak: true });
    tend();
  };

  // a tepal along a path, both edges crimped
  const tepal = (pts, W, { red = 1, waves = 8 } = {}) => {
    const mid = spline(pts, false, 3), N = waves * 4, h = (t) => W * (.32 + .75 * Math.sin(Math.PI * Math.pow(t, 1.05) * .93)) * (t > .82 ? Math.pow((1.0001 - t) / .18, .8) : 1), ph = s.rand(0, 6), A = [], B = [], a2 = [], b2 = [];
    for (let i = 1; i < N; i++) { const t = i / N, q = along(mid, t), am = Math.min(1, t * 2.4) * Math.min(1, (1 - t) * 3.2) * W * .27, w1 = Math.sin(i * 1.571 + ph) * am * s.rand(.7, 1.2), w2 = Math.sin(i * 1.571 + ph + 2) * am * s.rand(.7, 1.2);
      A.push(go(q.p, q.a - H, h(t) + w1)); B.push(go(q.p, q.a + H, h(t) + w2)); if (t > .24) { const e = Math.min(1, (t - .24) * 4); a2.push(go(q.p, q.a - H, (h(t) + w1 * .8) * .74 * e)); b2.push(go(q.p, q.a + H, (h(t) + w2 * .8) * .74 * e)); } }
    const an = along(mid, .6).a, base = red < .3 ? mix(YEL, LIME, .6) : YEL;
    s.part({ outline: spline([mid[0], ...A, mid.at(-1), ...B.reverse()], true, 1.5), mid, angle: an }, base, { w: 1.5, rib: false, paint: { wet: .4, wander: 1.4 } });
    if (red > .3) { s.paint(spline([...a2, mid.at(-1), ...b2.reverse()], true, 1.5), mix(RED, C.rust, s.rand(0, .25)), { angle: an, wet: .6, streak: 1.4, wander: 1.4 });
      // red licking down into the yellow
      for (let i = 0; i < 5; i++) { const k = (i - 2) * .22; s.line([.12 + s.rand(0, .06), .22, .34].map((t) => go(along(mid, t).p, along(mid, t).a + H, h(t) * k)), { w: 1.1, noBreak: true, color: RED }); } }
    s.line(mid.slice(2, -5), { w: 1, noBreak: true });
    for (const k of [-.45, .45]) s.line(spline([.12, .3, .5, .7, .86].map((t) => { const q = along(mid, t); return go(q.p, q.a + H, h(t) * k); }), false, 3), { w: .6, noBreak: true, color: shade(red > .3 ? RED : base, -.5) });
  };

  // the flower hangs from p. Tepals are given as [side, height, lean out]; front ones last
  const flower = (p, k, tilt, style, tepals, red = 1) => {
    const at = (x, y) => { const c = Math.cos(tilt), n = Math.sin(tilt); return [p[0] + (x * c - y * n) * k, p[1] + (x * n + y * c) * k]; };
    const o = [6, 10];
    const filament = (a, L) => { const e = [Math.cos(a) * L, 16 + Math.sin(a) * L * .42], m = [Math.cos(a) * L * .5, 24 + Math.sin(a) * L * .3]; s.part(tube([at(0, 12), at(...m), at(...e)], 4.4, 2.2), mix(LIME, YEL, .5), { w: 1 });
      const b = Math.atan2(at(...e)[1] - at(...m)[1], at(...e)[0] - at(...m)[0]) + H + s.rand(-.35, .35), c = at(...e); s.part(tube([go(c, b, -19 * k), go(c, b + .1, 0), go(c, b, 19 * k)], 8.5 * k, 6 * k), mix(C.ochre, YEL, .4), { w: 1.2 }); s.line([go(c, b, -15 * k), go(c, b, 15 * k)], { w: .7, noBreak: true }); };
    for (const [x, y, out, lean] of tepals) tepal([at(x * .1, 6), at(x * .5, 22), at(x * out, -6), at(x * (out + .12) + lean * .3, -y * .5), at(x * out + lean, -y)], 20.5 * k, { red });
    s.at(s.z + 1); for (const [a, L] of [[3.2, 134], [-.06, 136], [2.72, 116], [.5, 112], [2.1, 92], [1.12, 100]]) filament(a, L);
    // the style leaves the ovary at a right angle
    const d = style; s.part(tube([at(0, 50), at(d * 26, 57), at(d * 74, 60), at(d * 108, 54)], 4.4, 2.6), LIME, { w: 1 });
    for (const u of [-.5, 0, .5]) s.line(spline([at(d * 107, 54), at(d * 116, 54 + u * 8), at(d * 126, 54 + u * 24)], false, 2), { w: 1.4, noBreak: true });
    s.part(spline([at(-7, 4), at(-15, 20), at(-15, 38), at(-6, 56), at(6, 56), at(15, 38), at(15, 20), at(7, 4)], true, 1.5), G2, { w: 1.6, paint: { angle: H + tilt } });
    for (const x of [-5, 5]) s.line(spline([at(x * .5, 8), at(x * 1.1, 28), at(x * .6, 52)], false, 1.5), { w: .9, noBreak: true });
    s.part(blob(at(0, 5), 10 * k, 6 * k, { seed: 3 }), STEM, { w: 1.2 });
  };

  // ---- tuber
  s.reseed(3);
  for (const r of [[[488, 1212], [440, 1216], [404, 1204], [362, 1216]], [[494, 1222], [470, 1262], [484, 1300], [468, 1340]], [[506, 1226], [520, 1274], [508, 1312], [524, 1362]], [[514, 1212], [566, 1214], [604, 1200], [652, 1212]], [[500, 1226], [496, 1280], [500, 1330], [492, 1384]]]) s.part(root(r, 6, 1), C.tan, { w: 1 });
  for (const [pts, W, c] of [[[[506, 1206], [580, 1256], [650, 1288], [738, 1292]], 27, mix(C.tan, C.rust, .15)], [[[500, 1200], [440, 1262], [360, 1318], [262, 1346]], 31, mix(C.tan, C.ochre, .25)]]) {
    const mid = spline(pts, false, 3), h = (t) => W * (t < .12 ? .62 + t * 3.2 : 1) * (t > .72 ? Math.pow(Math.max(0, (1.004 - t) / .284), .55) : 1) * (1 + .05 * Math.sin(t * 17)), A = [], B = [];
    for (let i = 0; i <= 22; i++) { const t = i / 22, q = along(mid, t); A.push(go(q.p, q.a - H, h(t))); B.push(go(q.p, q.a + H, h(t))); }
    s.part({ outline: spline([...A, ...B.reverse()], true, 2), mid, angle: along(mid, .5).a }, c, { w: 1.9, rib: false, paint: { wet: .6 } });
    for (let i = 1; i < 17; i++) { const t = i / 18, q = along(mid, t), g = h(t), d = i % 2 ? 1 : -1; s.line(spline([go(q.p, q.a + d * H, g * .9), go(go(q.p, q.a, 4), q.a + d * H, g * .5), go(q.p, q.a + d * H, g * s.rand(-.2, .3))], false, 2), { w: .7, noBreak: true }); }
    s.hatch(mid.slice(10, -14), W * .7, { w: .6, gap: 10 });
  }
  // ---- stem path, and the flower stalks that leave it
  const main = tube([[501, 1204], [486, 1090], [522, 960], [480, 820], [520, 680], [486, 540], [508, 420], [494, 330]], 15, 8), at = (t) => along(main.spine, t);
  const stalk = (pts, w = 7) => s.part(tube(pts, w + 1.5, w - 1), STEM, { w: 1.4 });
  s.reseed(7);
  // leaves behind
  for (const [t, a, L, W, b, c, col, tn] of [[.13, -.35, 236, 31, .5, 1, G2], [.2, -2.75, 246, 33, -.55, -1, GREEN], [.35, -.12, 166, 30, -.3, -1, GREEN], [.42, -2.6, 206, 30, -.5, 1, G2], [.72, -.35, 104, 19, 1.0, 1, G2, 1.9]]) leafy(at(t).p, a, L, W, b, c, col, tn);
  s.reseed(8);
  const PR = at(.66).p, PL = at(.58).p, PT = at(.86).p;
  stalk([PR, [580, 520], [660, 420], [728, 372], [764, 408]]);
  stalk([PL, [420, 590], [330, 500], [262, 470], [232, 510]]);
  stalk([PT, [476, 300], [440, 216], [398, 190], [374, 222]], 6);
  const PC = at(.48).p; stalk([PC, [600, 720], [690, 700], [752, 716], [772, 760]], 6);

  // ---- capsule, split open on the seeds
  s.reseed(13);
  { const c = [776, 836], o = (l) => l.map(([x, y]) => [c[0] + x, c[1] + y]);
    s.part(spline(o([[-8, -76], [-36, -40], [-42, 10], [-28, 60], [-10, 84], [-2, 40], [0, -30]]), true, 2), G2, { w: 1.7, paint: { angle: H } });
    s.part(spline(o([[8, -76], [36, -40], [44, 8], [32, 58], [14, 84], [4, 40], [2, -30]]), true, 2), GREEN, { w: 1.7, paint: { angle: H } });
    s.part(spline(o([[0, -58], [-17, -16], [-19, 26], [-6, 72], [6, 72], [21, 26], [18, -16]]), true, 2), '#e6d9ac', { w: 1.4 });
    for (const [x, y, r] of [[-1, -30, 7.5], [-8, -12, 8.5], [9, -8, 8.5], [-9, 8, 9], [8, 12, 9], [-8, 28, 8.5], [9, 32, 8.5], [0, 49, 8]]) { const b = o([[x, y]])[0]; s.part(blob(b, r, r, { seed: Math.round(y + 70) }), RED, { w: 1.2 }); s.dots([go(b, -2.2, r * .4)], { r: 1.4, color: '#f0c9a8' }); }
    for (const x of [-30, 31]) s.line(spline(o([[x * .45, -60], [x, -22], [x * 1.02, 24], [x * .6, 66]]), false, 2), { w: .7, noBreak: true });
    s.part(blob([775, 764], 17, 9, { seed: 5 }), STEM, { w: 1.4 }); }

  // ---- top bud and young flower
  s.reseed(17);
  const bud = (p, a, L, W, col) => { const m = [p, go(p, a, L)], T = (u, v) => go(go(p, a, u * L), a + H, v * W); s.part({ outline: spline([T(0, -.35), T(.22, -.95), T(.5, -1), T(.8, -.5), T(1, 0), T(.8, .5), T(.5, .98), T(.22, .92), T(0, .35)], true, 2), mid: m, angle: a }, col, { w: 1.6, rib: false }); for (const v of [-.4, .25]) s.line(spline([T(.03, v * .6), T(.4, v * 1.3), T(.93, v * .2)], false, 2), { w: .8, noBreak: true }); s.line(spline([T(.1, -.7), T(.4, -.75), T(.75, -.45)], false, 2), { w: .6, noBreak: true }); };
  const TOP = main.spine.at(-1);
  stalk([TOP, [510, 258], [548, 196], [584, 192], [596, 222]], 5); bud([597, 218], H + .12, 78, 17, mix(LIME, YEL, .25));
  stalk([TOP, [486, 280], [500, 226], [488, 196]], 4); bud([488, 200], -H - .3, 40, 9, G2);

  s.part(blob([500, 1210], 25, 21, { seed: 9, lumps: 5, lumpAmp: .06 }), mix(C.tan, C.rust, .3), { w: 1.7 }); s.line(spline([[484, 1212], [500, 1220], [516, 1211]], false, 2), { w: .8 });
  // ---- main stem over the leaf feet and stalk ends
  s.reseed(19);
  s.part(main, STEM, { w: 1.7 }); s.line(main.spine.slice(8, -8).map((p) => [p[0] + 2.5, p[1]]), { w: .6 });
  s.reseed(23);
  // leaves in front, clasping the stem
  for (const [t, a, L, W, b, c, col, tn] of [[.07, -2.95, 200, 28, -.5, -1, G2], [.275, -.15, 196, 30, .55, 1, GREEN], [.49, -2.95, 170, 27, -.6, -1, GREEN], [.575, -.5, 150, 24, .7, 1, GREEN], [.76, -2.7, 92, 17, -1.0, -1, GREEN], [.93, -.5, 66, 13, 1.5, 1, G2, 3], [.97, -2.3, 84, 13, -.6, -1, GREEN]]) leafy(at(t).p, a, L, W, b, c, col, tn);

  // ---- flowers
  s.reseed(29);
  flower([374, 222], .62, .04, -1, [[-20, 140, 1, 4], [30, 134, 1, 0], [-84, 96, 1, -30], [82, 102, 1, 26], [-50, 124, 1, -14], [54, 118, 1, 14]], .1);
  s.reseed(31);
  flower([764, 408], 1.12, .05, 1, [[-20, 236, 1, 8], [30, 226, 1, 14], [-92, 192, 1, -18], [94, 186, 1, 24], [-52, 208, 1, -12], [58, 196, 1, 10]]);
  s.reseed(37);
  flower([232, 510], 1.08, -.05, -1, [[-22, 224, 1, -14], [32, 232, 1, -4], [-90, 176, 1, -30], [90, 200, 1, 6], [-54, 204, 1, -16], [56, 184, 1, 16]]);
  return s;
};
