// White water lily (Nymphaea alba)
//   roots      a thick creeping rhizome lying in the mud, knobbly with old leaf scars, thin pale roots below
//   stem       no upright stem. Every leaf and flower has its own long, smooth, soft stalk from the rhizome's growing end
//   leaves     nearly round floating pads, smooth edge, one deep narrow slit to the stalk, veins raying out and forking; red-brown under
//   flower     one per stalk, on the water. 4 sepals, green outside and white inside, about 20 pointed white petals in rings,
//              many flat yellow stamens, a yellow rayed stigma disc
//   buds       pointed, green, rising underwater; young leaves rolled from both sides
//   fruit      a round green berry that ripens underwater on a coiling stalk
//   recognise  slit round pads, many-ringed white star with a gold middle, long underwater stalks
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), DEEP = mix(C.sapDeep, C.teal, .3), PALE = mix(C.sap, '#d9d3b9', .4), STALK = mix(C.olive, C.rust, .28), UNDER = mix(C.rust, '#8a3b34', .4), WHITE = '#f7f2e3', GOLD = '#d9a227', MUD = mix(C.tan, C.rust, .25);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], TAU = Math.PI * 2;
const PETAL = [[0, .05], [.18, .11], [.42, .19], [.66, .2], [.87, .105], [1.02, 0], [.88, -.095], [.64, -.19], [.4, -.18], [.18, -.1], [0, -.05]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 21, title: 'Water lily' });

  // a floating pad seen slantwise. notch: the direction its slit points
  const pad = (c, rx, ry, turn, notch, color, curl) => {
    const map = (a, r) => { const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; return [c[0] + x * Math.cos(turn) - y * Math.sin(turn), c[1] + x * Math.sin(turn) + y * Math.cos(turn)]; };
    const seed = s.rand(0, 9), wave = (a) => 1 + .022 * Math.sin(a * 5 + seed) + .016 * Math.sin(a * 9 + seed * 2), pts = [map(notch, .03)];
    pts.push(map(notch + .07, .45), map(notch + .1, .8), map(notch + .2, .985));
    for (let i = 1; i < 26; i++) { const a = notch + .2 + (TAU - .42) * i / 26; pts.push(map(a, wave(a))); }
    pts.push(map(notch - .22, 1.0), map(notch - .15, .8), map(notch - .06, .42));
    s.part(spline(pts, true, 3), color, { w: 1.9, paint: { angle: turn + .2, streak: 1.3, wet: .45 } });
    const n = 15;
    for (let i = 0; i < n; i++) {
      const a = notch + .34 + (TAU - .68) * i / (n - 1) + s.rand(-.04, .04), k = s.rand(.5, .62), sw = s.rand(-.05, .05);
      s.line(spline([map(a, .05), map(a + sw, .3), map(a, k)], false, 2), { w: 1, noBreak: true });
      for (const d of [-1, 1]) s.line(spline([map(a, k), map(a + d * .05, k + .16), map(a + d * .1, s.rand(.88, .94))], false, 2), { w: .7, noBreak: true });
      if (i % 2) s.line(spline([map(a + .02, .34), map(a + .13, .5), map(a + .19, .7)], false, 2), { w: .5, noBreak: true });
    }
    if (curl != null) { // the rim folded over, showing the red underside
      const out = [], inn = []; for (let i = 0; i <= 8; i++) { const a = curl - .5 + i / 8, u = Math.sin(Math.PI * i / 8); out.push(map(a, wave(a) * (.985 + .035 * u))); inn.push(map(a, wave(a) * .985 - .24 * u)); }
      const rim = spline([...out, ...inn.reverse().slice(1, -1)], true, 2);
      s.part(rim, UNDER, { w: 1.4, paint: { angle: turn } });
      for (let i = 1; i < 8; i++) { const a = curl - .5 + i / 8; s.line([map(a, .99), map(a - .01, 1 - .2 * Math.sin(Math.PI * i / 8))], { w: .5, noBreak: true }); }
    }
    s.dots([map(notch + Math.PI, .03)], { r: 3 });
  };
  const petal = (b, t, k = 1, back = false) => {
    const a = Math.atan2(t[1] - b[1], t[0] - b[0]), L = Math.hypot(t[0] - b[0], t[1] - b[1]);
    const f = s.part(form(PETAL, b, t, { wide: k, bend: s.rand(-.05, .05), seed: s.sd() }), back ? GREEN : WHITE, { w: 1.5, rib: false, paper: '#fdf9ee', paint: back ? { angle: a } : { angle: a, wet: .05, streak: .2 } });
    const m = f.mid;
    for (const [u, r] of [[-.5, .66], [-.22, .8], [.05, .86], [.28, .78], [.52, .62]]) {
      const q = [.22, .45, r].map((d) => { const p = along(m, d); return go(p.p, p.a + Math.PI / 2, u * L * .17 * k * Math.sin(Math.PI * (.12 + d * .78))); });
      s.line(spline(q, false, 2), { w: .55, noBreak: true, color: back ? undefined : '#6f6455' });
    }
    return f;
  };

  // ---- rhizome path first; everything grows from its right end
  const rhiz = tube([[190, 1262], [330, 1236], [470, 1252], [610, 1222], [690, 1180]], 66, 52), G = [676, 1186];
  s.reseed(3);
  for (let i = 0; i < 17; i++) { const at = along(rhiz.spine, .05 + i * .054), d = s.rand(60, 118), x = at.p[0] + s.rand(-30, 30); s.part(root([[at.p[0], at.p[1] + 18], [lerp(at.p[0], x, .4) + s.rand(-9, 9), at.p[1] + 18 + d * .5], [x + s.rand(-16, 16), Math.min(1368, at.p[1] + 18 + d)]], 7, 1), mix(C.tan, '#e8d9b4', .4), { w: 1 }); }

  // ---- stalks, back to front
  s.reseed(4);
  const st = (pts, w = 11, col = STALK) => { const t = s.part(tube([[G[0] + s.rand(-22, 22), G[1] + s.rand(-8, 10)], ...pts], w + 3, w), col, { w: 1.4 }); for (const o of [-.22, .2]) s.line(t.spine.filter((_, i) => i % 6 === 0).map((p) => [p[0] + o * w, p[1]]), { w: .5 }); return t; };
  st([[800, 1000], [900, 760], [862, 480], [850, 300]]);
  st([[560, 1010], [330, 800], [262, 560], [250, 330]]);
  st([[850, 1080], [960, 900], [925, 690]]);
  st([[520, 1080], [280, 960], [190, 820], [200, 700]]);
  const fl = st([[640, 1000], [600, 760], [575, 560], [560, 380]], 14, mix(STALK, C.sap, .4));

  // ---- pads
  s.reseed(5);
  pad([838, 262], 208, 122, -.1, 2.3, DEEP, -.5);
  pad([246, 300], 200, 124, .08, .75, GREEN);
  pad([914, 672], 158, 104, .1, 2.9, PALE, .9);
  pad([204, 690], 166, 106, -.12, -.2, DEEP, 2.4);

  // ---- a rolled young leaf, a bud and a sinking fruit
  s.reseed(6);
  { const t = st([[730, 1040], [742, 940], [738, 868]], 9), p = t.spine.at(-1);
    for (const side of [-1, 1]) { const o = spline([[p[0], p[1] + 10], [p[0] + side * 30, p[1] - 26], [p[0] + side * 34, p[1] - 80], [p[0] + side * 9, p[1] - 158], [p[0] - side * 1, p[1] - 90]], true, 2); s.part(o, side < 0 ? UNDER : mix(UNDER, C.olive, .45), { w: 1.5, paint: { angle: -1.57 } }); for (const k of [.35, .62]) s.line(spline([[p[0] + side * 4, p[1]], [p[0] + side * 34 * k, p[1] - 50], [p[0] + side * 24 * k, p[1] - 108], [p[0] + side * 7, p[1] - 140]], false, 2), { w: .6 }); } }
  { const t = st([[560, 1060], [488, 905], [452, 796]], 11, mix(STALK, C.sap, .4)), p = t.spine.at(-1), a = -1.85;
    const B = (x, y) => go(go(p, a, y), a + Math.PI / 2, x);
    s.part(spline([B(-8, -4), B(-40, 30), B(-42, 78), B(-20, 128), B(0, 156), B(22, 126), B(42, 76), B(38, 28), B(8, -4)], true, 2), WHITE, { w: 1.5, paper: '#fdf9ee', paint: { wet: .1, streak: .3 } });
    s.part(spline([B(-7, -5), B(-42, 28), B(-46, 78), B(-23, 126), B(-6, 146), B(-16, 80)], true, 2), GREEN, { w: 1.4, paint: { angle: a } });
    s.part(spline([B(7, -5), B(40, 26), B(46, 76), B(25, 122), B(12, 138), B(18, 76)], true, 2), PALE, { w: 1.4, paint: { angle: a } });
    s.part(spline([B(-9, -6), B(-24, 34), B(-20, 88), B(0, 136), B(20, 88), B(24, 34), B(9, -6)], true, 2), GREEN, { w: 1.5, paint: { angle: a } });
    for (const x of [-12, -4, 5, 13]) s.line(spline([B(x * .4, 4), B(x, 50), B(x * .4, 116)], false, 2), { w: .6 }); }
  { const t = st([[770, 1130], [820, 1186], [884, 1206], [928, 1160], [890, 1112], [842, 1148], [872, 1200], [932, 1206], [962, 1240]], 9, mix(STALK, C.sap, .3)), p = t.spine.at(-1), c = [p[0] + 14, p[1] + 38];
    s.part(blob(c, 45, 42, { seed: 4 }), PALE, { w: 1.6 });
    for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const x = c[0] + (i + (r % 2) * .5) * 15, y = c[1] - 14 + r * 13; if (Math.hypot(x - c[0], y - c[1]) < 34) s.line([[x - 6, y], [x, y + 5], [x + 6, y]], { w: .8, noBreak: true }); }
    for (const d of [-.9, -.3, .3, .9]) s.part(form(PETAL, p, go(p, 1.25 + d, 40), { wide: 1.4 }), GREEN, { w: 1.1, rib: false }); }

  // ---- rhizome over the stalk ends
  s.reseed(7);
  s.part(rhiz, MUD, { w: 2, paint: { wet: .6 } }); s.hatch(rhiz.spine, 24, { len: 1.3, gap: 9, w: .7 });
  for (let i = 0; i < 9; i++) { const at = along(rhiz.spine, .08 + i * .098), q = go(at.p, at.a + Math.PI / 2, i % 2 ? 9 : -10), b = blob(q, 15, 10, { rotA: at.a + .5, seed: i }); s.part(b, mix(MUD, '#e3cfa0', .45), { w: 1.2 }); s.dots([[q[0] - 5, q[1]], [q[0], q[1] + 1], [q[0] + 5, q[1]]], { r: 1.6, gap: 4 }); }
  s.part(blob([190, 1262], 20, 32, { seed: 9 }), mix(MUD, '#e3cfa0', .5), { w: 1.6 }); s.outline(blob([190, 1262], 11, 20, { seed: 2 }), { w: .8 });
  for (const [x, y, dx] of [[648, 1200, -26], [706, 1194, 24], [676, 1206, 2], [662, 1212, -12], [692, 1210, 14]]) s.part(spline([[x - 17, y + 10], [x + dx * .5 - 8, y - 26], [x + dx, y - 50], [x + dx * .5 + 10, y - 24], [x + 17, y + 10]], true, 2), mix(UNDER, C.tan, .4), { w: 1.3 });

  // ---- the flower: rings of petals from the outside in, tipped toward us
  s.reseed(11);
  const F = [548, 352], K = .74;
  const ring = (n, R, off, lift, wide, back) => {
    const L = []; for (let i = 0; i < n; i++) L.push(off + i / n * TAU + s.rand(-.07, .07));
    L.sort((a, b) => Math.sin(a) - Math.sin(b));
    for (const a of L) { const r = R * s.rand(.94, 1.06); petal([F[0] + Math.cos(a) * 16, F[1] + Math.sin(a) * 12 - lift * .25], [F[0] + Math.cos(a) * r, F[1] + Math.sin(a) * r * K - lift], wide, back); }
  };
  ring(4, 232, .5, 4, 1.12, true); ring(8, 226, .1, 16, 1.12); ring(7, 190, .4, 34, 1.1); ring(6, 148, .15, 46, 1.12);
  // stamens and the stigma disc
  const M = [F[0], F[1] - 22];
  for (const [n, r, h] of [[24, 74, 0], [20, 56, 3], [15, 40, 6]]) { const A = Array.from({ length: n }, (_, i) => i / n * TAU + s.rand(-.06, .06)).sort((a, b) => Math.sin(a) - Math.sin(b)); s.at(s.z + 1);
    for (const a of A) { const R = r * s.rand(.9, 1.1), b = [M[0] + Math.cos(a) * 14, M[1] + Math.sin(a) * 10], t = [M[0] + Math.cos(a) * R, M[1] + Math.sin(a) * R * K - h]; s.part(form([[0, .1], [.5, .11], [1, .05], [1, -.05], [.5, -.11], [0, -.1]], b, t, { bend: s.rand(-.1, .1) }), h > 4 ? mix(GOLD, C.rust, .2) : GOLD, { w: .9, rib: false }); } }
  s.part(blob([M[0], M[1] - 6], 25, 18, { seed: 5 }), mix(GOLD, '#f0dc90', .4), { w: 1.4 });
  for (let i = 0; i < 14; i++) s.line([[M[0] + Math.cos(i * .449) * 5, M[1] - 6 + Math.sin(i * .449) * 4], [M[0] + Math.cos(i * .449) * 21, M[1] - 6 + Math.sin(i * .449) * 15]], { w: .8, noBreak: true });
  return s;
};
