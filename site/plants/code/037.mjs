// Sea holly (Eryngium maritimum)
//   roots    one long, thick, red-brown tap root, ringed across, sometimes forked
//   stem     pale, almost white, stiff, hairless; forks again and again
//   leaves   at the base on long pale stalks, broad and lobed with stiff spines, waxy blue-green, white veins and a white edge;
//            on the stem stalkless, smaller, gathered in a collar at each fork
//   flower   an egg-shaped head of many tiny powder-blue flowers with spines between, on a ruff of broad spiny bracts
//   young    heads are green before they turn blue
//   colours  grey-green, silver blue, violet blue, red-brown root
//   known by the spiny blue ruff under a thistle-like head, and holly leaves edged and veined in white
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const LEAF = mix(C.teal, '#8fa9a3', .42), LEAF2 = mix(C.teal, '#a7b7a0', .55), STEM = mix('#dfe0c8', C.teal, .22), BRACT = '#7199c4', BRACT2 = '#8badc6', HEAD = '#4d579c', WHITE = '#f4eedb', ROOT = '#a4583a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 37, title: 'Sea holly' });

  // a spiny blade: sharp points joined by hollow curves. tips = [[along, across], ...] up one side, tip, down the other
  const spiny = (base, a, len, tips, col, { hollow = .4, w = 1.5, inset = 3.4, vein = 1.7 } = {}) => {
    const X = (x, y) => { const q = go(base, a, x * len); return go(q, a + Math.PI / 2, y * len); };
    const jit = tips.map(([x, y]) => [x * s.rand(.95, 1.05), y * s.rand(.9, 1.1)]), pts = [[0, -.035], ...jit, [0, .035]], out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c = [.42, 0], first = i === 0 || i === pts.length - 2, h = first ? -.12 : hollow, k = [m[0] + (c[0] - m[0]) * h * (first ? 1 : 1), m[1] + (c[1] - m[1]) * h];
      for (let j = 0; j < 8; j++) { const t = j / 8, u = 1 - t; out.push(X(u * u * p[0] + 2 * u * t * k[0] + t * t * q[0], u * u * p[1] + 2 * u * t * k[1] + t * t * q[1])); }
    }
    out.push(X(...pts.at(-1)));
    s.part({ outline: out, angle: a }, col, { w, rib: false, paint: { inset, wander: 1.4, wet: .45 } });
    s.at(s.z + 1);
    const top = jit.reduce((b, q) => q[0] > b[0] ? q : b), n = jit.length;
    s.line(spline([X(0, 0), X(top[0] * .5, top[1] * .5 + s.rand(-.012, .012)), X(top[0] * .95, top[1] * .95)], false, 2), { w: vein * 1.3, noBreak: true, color: WHITE });
    jit.forEach((q) => { if (q === top) return; const o = [Math.max(.03, q[0] * .42 - .02), 0]; s.line(spline([X(...o), X(o[0] + (q[0] - o[0]) * .5, q[1] * .42), X(q[0] * .96, q[1] * .92)], false, 2), { w: vein, noBreak: true, color: WHITE });
      const e = [o[0] + (q[0] - o[0]) * .5, q[1] * .42]; s.line([X(...e), X(e[0] + .13, e[1] * 1.05)], { w: vein * .6, noBreak: true, color: WHITE }); });
    // the hard point at the end of each spine
    jit.forEach((q) => { const p = X(.4 + (q[0] - .4) * .97, q[1] * .97), r = X(q[0] + (q[0] - .4) * .09, q[1] * 1.1); s.line([p, r], { w: w * .9, noBreak: true }); });
  };
  const BASAL = [[.16, -.3], [.36, -.5], [.55, -.42], [.74, -.47], [.86, -.24], [1, .02], [.87, .25], [.72, .46], [.53, .4], [.34, .52], [.14, .28]];
  const BASAL2 = [[.12, -.36], [.4, -.44], [.6, -.5], [.8, -.28], [1, 0], [.84, .26], [.62, .5], [.42, .4], [.15, .38]];
  const COLLAR = [[.3, -.27], [.58, -.33], [.78, -.16], [1, 0], [.8, .19], [.55, .33], [.28, .25]];
  const RUFF = [[.44, -.25], [.68, -.23], [1, 0], [.7, .24], [.42, .24]];

  // ---- root
  for (const p of [[[552, 1130], [600, 1160], [650, 1166], [690, 1200]], [[545, 1190], [500, 1214], [470, 1260]], [[556, 1240], [596, 1270], [612, 1310]]]) s.part(root(p, 13, 1.5), ROOT, { w: 1.2 });
  const tap = s.part(root([[550, 1035], [556, 1120], [544, 1220], [560, 1300], [536, 1382]], 54, 7), ROOT, { w: 1.8, paint: { wet: .5 } });
  for (let t = .06; t < .93; t += .042) { const k = along(tap.spine, t), h = (27 - 22 * t) * s.rand(.45, .85), o = s.rand(-6, 6) * (1 - t); s.line(spline([go(go(k.p, k.a + 1.57, o - h), k.a, -3), go(k.p, k.a, 3), go(go(k.p, k.a + 1.57, o + h * .7), k.a, -3)], false, 2), { w: .9, noBreak: true }); }

  // ---- stems worked out first, drawn after the leaves behind them
  const main = tube([[550, 1050], [542, 920], [560, 790], [548, 665]], 27, 19);
  const top = main.spine.at(-1), L0 = along(main.spine, .52).p, R0 = along(main.spine, .4).p;
  const stems = [
    [[L0, [440, 800], [320, 762], [174, 676]], 13, 9], [[R0, [690, 850], [800, 760], [912, 668]], 13, 9],
    [[top, [470, 580], [366, 520], [292, 398]], 14, 9], [[top, [640, 570], [730, 500], [800, 372]], 14, 9], [[top, [566, 540], [544, 400], [556, 236]], 15, 10],
  ];

  // ---- leaves at the base, on long pale stalks
  s.reseed(3);
  const basal = (a, stalk, len, T, col, drop = 0) => { const b = [550 + Math.cos(a) * 12, 1048], e = [b[0] + Math.cos(a) * stalk, b[1] + Math.sin(a) * stalk + drop], h = Math.atan2(e[1] - b[1], e[0] - b[0]) + s.rand(-.12, .12);
    const st = tube([b, [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2 - Math.abs(Math.cos(a)) * 16], go(e, h, 5)], 14, 8); s.part(st, STEM, { w: 1.4 }); s.line(st.spine, { w: .6 }); spiny(e, h, len, T, col); };
  basal(-2.52, 170, 205, BASAL2, LEAF2); basal(-.6, 165, 200, BASAL, LEAF2);
  basal(-3.02, 190, 235, BASAL, LEAF); basal(-.1, 185, 240, BASAL2, LEAF);
  basal(2.72, 150, 215, BASAL2, mix(LEAF, C.olive, .25)); basal(.42, 160, 212, BASAL, mix(LEAF, C.olive, .2));

  // ---- the stems
  s.reseed(4);
  const drawn = stems.map(([p, a, b]) => { const t = s.part(tube(p, a, b), STEM, { w: 1.6 }); s.line(t.spine.map(([x, y]) => [x + 2, y + 1]), { w: .6 }); return t; });
  s.part(main, STEM, { w: 1.8 }); for (const d of [-5, 1, 6]) s.line(main.spine.slice(4, -4).map(([x, y]) => [x + d, y]), { w: .6 });

  // ---- collars where the stems fork
  s.reseed(5);
  for (const [a, l] of [[UP - .42, 92], [UP + .5, 96], [Math.PI + .02, 150], [.06, 156], [Math.PI - .62, 128], [.72, 134]]) spiny(top, a, l, COLLAR, mix(LEAF, BRACT, .3), { w: 1.4, inset: 2.6, vein: 1.3 });
  for (const [i, t, a, l] of [[0, .52, UP - .1, 88], [0, .52, 2.0, 96], [1, .55, UP + .1, 92], [1, .55, 1.1, 98], [2, .55, 3.0, 88], [2, .55, .1, 80], [3, .52, .2, 92], [3, .52, 3.3, 80], [4, .45, 3.35, 92], [4, .45, -.25, 90]]) spiny(along(drawn[i].spine, t).p, a, l, COLLAR, i % 2 ? LEAF : mix(LEAF, BRACT, .4), { w: 1.3, inset: 2.2, vein: 1.1 });

  // ---- the crown over the stalk ends
  s.reseed(6);
  s.part(blob([550, 1050], 40, 21, { seed: 3, lumps: 7, lumpAmp: .1 }), mix(ROOT, STEM, .35), { w: 1.6 });
  for (let i = 0; i < 9; i++) s.line([[522 + i * 7, 1042 + s.rand(-4, 2)], [523 + i * 6.8, 1060 + s.rand(-4, 3)]], { w: .8, noBreak: true });

  // ---- flower heads
  const head = (c, tilt, k, flat, n, colB, colH, young) => {
    const off = s.rand(0, .5), ring = [];
    for (let i = 0; i < n; i++) { const u = off + i / n * Math.PI * 2, x = Math.cos(u), y = Math.sin(u) * flat, a = Math.atan2(y, x) + tilt - UP, l = Math.hypot(x, y); ring.push([Math.sin(u), a, l * 148 * k * s.rand(.93, 1.08), i]); }
    ring.sort((p, q) => p[0] - q[0]);
    for (const [, a, l, i] of ring) spiny(c, a, Math.max(l, 74 * k), RUFF, i % 2 ? colB : mix(colB, LEAF, .28), { w: 1.4, inset: 2.6, vein: 1.4, hollow: .36 });
    const o = go(c, tilt, 24 * k), A = 47 * k, B = 39 * k, E = (u, r) => { const p = [Math.cos(u) * A * r, Math.sin(u) * B * r], ct = Math.cos(tilt), st = Math.sin(tilt); return [o[0] + p[0] * ct - p[1] * st, o[1] + p[0] * st + p[1] * ct]; };
    s.at(s.z + 1);
    for (let i = 0; i < 40; i++) { const u = i / 40 * Math.PI * 2; s.line([E(u, .9), E(u + .03, s.rand(1.17, 1.34))], { w: 1.3, noBreak: true, color: i % 3 ? shade(colH, -.3) : undefined }); }
    const oval = []; for (let i = 0; i < 30; i++) oval.push(E(i / 30 * Math.PI * 2, i % 2 ? 1.05 : .97)); s.part(spline(oval, true, 1), colH, { w: 1.4, paint: { wet: .7, inset: .5 } });
    s.at(s.z + 1);
    for (let i = 0; i < 52; i++) { const u = i * 2.4, r = .93 * Math.sqrt((i + .4) / 52), p = E(u, r), d = Math.atan2(p[1] - o[1], p[0] - o[0]), l = 6.4 * k;
      s.outline(blob(p, 4.7 * k, 4.2 * k, { seed: i + 3 }), { w: .9 });
      s.dots([go(p, d, 1)], { r: 2.5 * k, op: 1, color: shade(young ? '#c9cf9a' : '#9fa9dc', s.rand(-.08, .12)) }); if (i % 3 === 0) s.line([p, go(p, d, l * 1.7)], { w: .9, noBreak: true, color: WHITE }); }
  };
  s.reseed(8); head(drawn[0].spine.at(-1), UP - .5, .84, .82, 7, BRACT, HEAD);
  s.reseed(9); head(drawn[1].spine.at(-1), UP + .55, .8, .78, 7, mix(LEAF2, BRACT, .2), '#7d8f5c', true);
  s.reseed(10); head(drawn[2].spine.at(-1), UP - .3, .98, .9, 8, BRACT2, mix(HEAD, '#5d74ae', .3));
  s.reseed(11); head(drawn[3].spine.at(-1), UP + .35, .96, .72, 7, BRACT, HEAD);
  s.reseed(12); head(drawn[4].spine.at(-1), UP + .05, 1.14, .92, 8, BRACT, HEAD);
  return s;
};
