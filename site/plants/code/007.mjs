// Bleeding heart (Lamprocapnos spectabilis).
//   roots      a short brittle rhizome with fleshy, pale brown roots
//   stem       several, soft, green flushed pink, arching over at the top
//   leaves     alternate, twice divided in threes; leaflets wedge-shaped at the base, cut into lobes and coarse teeth, greyer below
//   flower     flat heart hanging from a thin stalk: two rose-pink pouched outer petals whose tips curl out and up,
//              two white inner petals hanging out between them like a drop, marked with red-purple and yellow
//   group      up to 20 along one side of an arching raceme, biggest nearest the plant, buds at the tip; narrow bracts
//   known by   the row of hearts on a bowed stem; the white drop; the soft divided leaves
import { Sheet, C, tube, root, blob, spline, along, mix, shade } from 'voynich-plants';
const PINK = '#c4506a', GREEN = mix(C.sap, C.olive, .15), GREY = mix(C.teal, '#c9cdb2', .32), LIGHT = mix(C.sap, '#d5cf9f', .32), STEM = '#96985a', THREAD = '#b8697a', WHITE = '#efe6d3';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2, UP = -H;
// leaflets, lying on their side: wedge base, cut into lobes
const MID = [[0, .03], [.16, .06], [.34, .17], [.5, .33], [.6, .44], [.72, .43], [.7, .33], [.8, .32], [.76, .22], [.66, .13], [.8, .17], [.9, .13], [1.02, .02], [.93, -.09], [.84, -.17], [.68, -.12], [.74, -.22], [.83, -.33], [.7, -.36], [.62, -.45], [.5, -.35], [.34, -.17], [.16, -.06], [0, -.03]];
const SIDE = [[0, .03], [.16, .07], [.32, .22], [.46, .4], [.6, .43], [.62, .33], [.74, .33], [.7, .2], [.62, .12], [.78, .15], [.9, .1], [1.02, -.02], [.9, -.12], [.76, -.2], [.6, -.24], [.4, -.2], [.18, -.08], [0, -.03]];
const MIDV = [[.34, .63, .36], [.52, .72, .27], [.32, .64, -.37], [.5, .74, -.29], [.68, .86, .1], [.7, .88, -.1]], SIDEV = [[.28, .54, .35], [.46, .68, .27], [.62, .82, .09], [.36, .58, -.17], [.56, .78, -.13]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 23, title: 'Bleeding heart' });

  const leaflet = (base, a, len, kind, flip, color) => {
    const bend = s.rand(-.07, .07), T = kind ? SIDE : MID, V = kind ? SIDEV : MIDV;
    const m = (u, v) => go(go(base, a, u * len), a + H, (v * flip + bend * Math.sin(Math.PI * u)) * len), j = () => s.rand(-.014, .014);
    const mid = spline([m(0, 0), m(.35, 0), m(.7, 0), m(.93, 0)], false, 2);
    s.part({ outline: spline(T.map(([u, v]) => m(u + j(), v * 1.02 + j())), true, 1.5), mid, angle: a }, color, { w: 1.3, paint: { inset: .8, wander: 1.6 } });
    for (const [t, u, v] of V) s.line(spline([m(t * .82, 0), m((t * .8 + u) / 2 + .02, v * .42), m(u, v * .86)], false, 2), { w: .7, noBreak: true });
  };
  // a whole leaf: stalk, three branches, three leaflets on each
  const wholeLeaf = (pts, size, color, spread = 1) => {
    const st = tube(pts, 7, 4), end = st.spine.at(-1), a0 = along(st.spine, .98).a;
    for (const [da, l, k] of [[-1.05 * spread, .5, .82], [1.0 * spread, .52, .8], [s.rand(-.08, .08), .72, 1]]) {
      const a = a0 + da, L = size * l, br = tube([end, go(go(end, a, L * .5), a + H, L * .05 * (da < 0 ? 1 : -1)), go(end, a, L)], 4, 2.6), e = br.spine.at(-1);
      leaflet(e, a - 1.0, size * .52 * k * s.rand(.92, 1.08), 1, -1, color); leaflet(e, a + 1.02, size * .52 * k * s.rand(.92, 1.08), 1, 1, color);
      leaflet(e, a + s.rand(-.1, .1), size * .66 * k, 0, 1, s.rand(0, 1) > .6 ? shade(color, .1) : color);
      s.part(br, STEM, { w: 1.1 });
    }
    s.part(st, STEM, { w: 1.4 });
  };

  // roots
  s.reseed(1);
  for (const p of [[[455, 1205], [400, 1222], [340, 1216], [270, 1250]], [[470, 1218], [430, 1256], [370, 1278], [330, 1326]], [[500, 1222], [488, 1270], [450, 1310], [446, 1362]], [[530, 1222], [546, 1272], [530, 1318], [552, 1366]], [[560, 1216], [606, 1250], [640, 1300], [690, 1322]], [[580, 1204], [650, 1212], [700, 1240], [772, 1236]]]) { const r = s.part(root(p, 20, 2), mix(C.tan, '#d9b58a', .25), { w: 1.4 }); s.hatch(r.spine.slice(4, -20), 4, { w: .6, gap: 9 }); }

  const main = tube([[528, 1180], [506, 960], [488, 700], [520, 430], [630, 235], [800, 150], [965, 185], [1035, 285]], 17, 3.5);
  const left = tube([[486, 1180], [448, 990], [392, 780], [296, 590], [176, 545], [84, 610]], 13, 3);

  // leaves: back to front
  s.reseed(2);
  wholeLeaf([[560, 1185], [650, 1090], [752, 1040]], 225, GREY);
  wholeLeaf([along(main.spine, .17).p, [590, 810], [690, 735]], 205, GREEN);
  wholeLeaf([[470, 1190], [390, 1130], [318, 1112]], 205, GREEN);
  wholeLeaf([along(left.spine, .27).p, [340, 880], [262, 838]], 160, LIGHT, .95);
  wholeLeaf([along(main.spine, .33).p, [424, 570], [404, 455]], 180, GREY, .95);
  for (const st of [left, main]) { s.part(st, STEM, { w: 1.6 }); s.line(st.spine.filter((_, i) => i % 8 === 0 && i < st.spine.length * .5).map(p => [p[0] + 2.5, p[1]]), { w: .9, color: '#a04a55' }); }

  // flowers
  const heart = (p, len, k, lean, open, col) => { // p on the stem, len of thread
    const a = H + lean, c = go(p, H + lean * .4, len);
    const at = (x, y) => go(go(c, a, y * k), a - H, x * k);
    s.part(tube([p, [p[0] + (c[0] - p[0]) * .3 + 3, p[1] + len * .5], at(0, 4)], 3.8, 3), THREAD, { w: 1 });
    { const b = go(p, H + .7, 24 * k + 5); s.part(spline([p, [p[0] + 6, p[1] + 6], b, [p[0] - 1, p[1] + 10]], true, 1), LIGHT, { w: .9 }); }
    if (open) { // the white drop
      s.part(spline([at(-5, 70), at(-7, 100), at(-14, 118), at(-13, 136), at(-3, 151), at(4, 151), at(14, 135), at(14, 118), at(7, 100), at(5, 70)], true, 1.5), WHITE, { w: 1.4, paper: '#fbf6e8', paint: { angle: a, wet: .1, streak: .3 } });
      s.paint(spline([at(-6, 134), at(-4, 148), at(4, 148), at(7, 134), at(0, 138)], true, 1), '#8d3350', { angle: a, wander: .5 });
      s.paint(spline([at(-5, 104), at(-6, 116), at(0, 120), at(6, 116), at(5, 104)], true, 1), '#d6b257', { angle: a, wander: .5 });
      s.line(spline([at(0, 100), at(1, 124), at(0, 150)], false, 2), { w: .9, noBreak: true });
    } else s.part(spline([at(-5, 70), at(-6, 90), at(0, 103), at(6, 90), at(5, 70)], true, 1), WHITE, { w: 1.1, paper: '#fbf6e8', paint: { wet: .1, streak: .3 } });
    for (const f of [-1, 1]) {
      const w = s.rand(.95, 1.06), q = (x, y) => at(x * f * w, y);
      const o = open ? [q(-1, 5), q(12, -6), q(32, -9), q(52, 4), q(60, 27), q(51, 52), q(33, 74), q(20, 90), q(22, 101), q(36, 102), q(47, 90), q(47, 107), q(33, 119), q(15, 116), q(5, 101), q(1, 80), q(-1, 40)]
        : [q(-1, 5), q(12, -5), q(32, -6), q(49, 8), q(53, 30), q(42, 54), q(22, 76), q(8, 94), q(-1, 84), q(-1, 40)];
      s.part(spline(o, true, 1.5), f < 0 ? col : shade(col, .07), { w: 1.6, paint: { angle: a, wet: .55, wander: 1.8 } });
      s.paint(spline([q(30, 6), q(44, 14), q(47, 32), q(38, 46), q(32, 28)], true, 1.5), shade(col, .32), { angle: a, wander: 1.5 });
      for (const x of k > .55 ? [.25, .5, .76] : [.5]) s.line(spline([q(x * 26, 4), q(x * 56, 26), q(x * 40, 56), q(7 + x * 6, 84)], false, 2), { w: .7, noBreak: true, color: shade(col, -.5) });
    }
    s.part(blob(at(0, 1), 5.5 * k + 1, 4.5 * k + 1, { seed: s.sd() }), STEM, { w: 1 });
  };
  s.reseed(3);
  const row = (st, list) => { for (const [t, len, k, lean, open, c] of [...list].reverse()) heart(along(st.spine, t).p, len, k, lean, open, c); };
  const P2 = shade(PINK, .08), P3 = mix(PINK, '#b03a50', .5);
  row(main, [[.615, 56, 1.06, .03, 1, P3], [.695, 56, .98, .05, 1, PINK], [.762, 62, .88, -.03, 1, P2], [.82, 42, .76, .04, 1, P3], [.872, 50, .64, -.05, 1, PINK], [.92, 30, .52, .05, 0, P2], [.96, 24, .4, -.04, 0, P3], [.992, 12, .3, 0, 0, PINK]]);
  row(left, [[.585, 34, .84, .04, 1, P3], [.72, 42, .76, -.05, 1, PINK], [.81, 34, .64, .05, 1, P2], [.89, 32, .5, -.03, 0, PINK], [.95, 20, .38, .04, 0, P3], [.99, 10, .27, 0, 0, P2]]);

  // rhizome over the stem bases
  s.reseed(4);
  const rz = spline([[440, 1200], [452, 1176], [482, 1180], [496, 1162], [522, 1176], [548, 1160], [570, 1178], [598, 1172], [628, 1186], [622, 1206], [594, 1212], [576, 1232], [540, 1226], [512, 1240], [474, 1226], [450, 1224]], true, 2);
  s.part(rz, mix(C.tan, C.rust, .3)); for (const x of [466, 484, 503, 522, 541, 560, 579, 598]) s.line(spline([[x - 4, 1190 + s.rand(-3, 3)], [x + 3, 1204], [x - 2, 1217 + s.rand(-5, 4)]], false, 2), { w: .9 }); s.hatch([[458, 1206], [610, 1202]], 13, { w: .6, gap: 7 });
  for (const [x, y] of [[482, 1184], [548, 1166]]) s.part(spline([[x - 11, y + 14], [x - 9, y - 6], [x + 3, y - 26], [x + 11, y - 4], [x + 10, y + 14]], true, 1.5), mix(PINK, C.tan, .5), { w: 1.2 });
  return s;
};
