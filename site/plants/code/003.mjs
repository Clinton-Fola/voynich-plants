// Common bluebell (Hyacinthoides non-scripta), checked against photographs and a botanical description.
//   root     a white, thin-skinned bulb with a tuft of fleshy roots
//   stem     one smooth stalk per flower head, green below and violet above; the top bows right over
//   leaves   3 to 6 narrow straps, all from the bulb, keeled, arching, ending in a hooded point
//   flowers  5 to 12 in a head and sometimes many more, crowded, all falling to one side; the oldest are the lowest on the stalk
//   flower   a narrow straight bell of six parts, tips rolled hard back on themselves, cream anthers inside
//   bracts   a pair of thin violet ones at the base of every flower stalk
//   known by the bowed head, the narrow tube and the rolled tips
import { Sheet, C, tube, root, blob, spline, along, offset, mix, shade } from 'voynich-plants';

const BLUE = '#5268bd', VIOLET = '#7266b8', STEMV = '#5d5a7c', CREAM = '#efe3b4', GREEN = mix(C.sap, C.olive, .25);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const DOWN = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 31, title: 'Bluebell' });

  // a strap leaf along a curve: narrow at the bulb, widest past the middle, drawn in to a point
  const strap = (pts, w, color, under = false) => {
    const mid = spline(pts, false, 6), n = mid.length - 1, L = [], R = [];
    for (let i = 0; i <= n; i += 5) { const t = i / n, at = along(mid, t), k = w * (.5 + .5 * Math.sin(Math.PI * Math.min(1, t * .8 + .1))) * Math.min(1, Math.pow((1 - t) * 5, .7)) * s.rand(.96, 1.04); L.push(go(at.p, at.a - DOWN, k)); R.push(go(at.p, at.a + DOWN, k)); }
    s.part({ outline: spline([...L, mid[n], ...R.reverse()], true, 3), mid, angle: along(mid, .4).a }, color, { w: 1.7, rib: false, paint: { wander: 2 } });
    s.line(mid.slice(0, -4), { w: 1.2, noBreak: true });
    for (const k of [-.62, -.32, .3, .6]) { const v = []; for (let t = .03; t < .9 - Math.abs(k) * .12; t += .05) { const at = along(mid, t); v.push(go(at.p, at.a + DOWN, k * w * (.5 + .5 * Math.sin(Math.PI * Math.min(1, t * .8 + .1))) * Math.min(1, Math.pow((1 - t) * 5, .7)))); } s.line(spline(v, false, 4), { w: .6, noBreak: false }); }
  };

  // one bell hanging from p in direction a. view: 'side', 'back' (turned away) or 'open' (tipped up so you see in)
  const bell = (p, a, L, view, color, turn = 0) => {
    const at = (x, y) => go(go(p, a, x * L), a + DOWN, y * L), S = (pts, st = 1.5) => spline(pts.map(([x, y]) => at(x, y)), true, st);
    const dark = shade(color, -.2), pale = shade(color, .22), ink = shade(color, -.55), pw = { inset: .6, wander: 1.2 };
    // a free tip: a strip that runs down the tube, swings out and rolls back up on itself
    const curl = (q, k, c) => {
      const pts = [[.5, .1], [.74, .125], [.9, .2], [.955, .32], [.9, .43 + k * .05], [.78, .46 + k * .06], [.7, .4 + k * .05], [.72, .34 + k * .04]].map(([x, y]) => at(x, y * q));
      const r = s.part(tube(pts, L * .17, L * .022), c, { w: 1.25, paint: pw });
      s.line(r.spine.slice(Math.floor(r.spine.length * .3), -4), { w: .55, noBreak: true, color: ink });
    };
    const body = () => {
      s.part(S([[-.01, -.03], [.03, -.1], [.14, -.155], [.4, -.16], [.68, -.165], [.86, -.18], [.93, -.12], [.89, -.07], [.96, .0], [.89, .07], [.93, .13], [.86, .18], [.68, .165], [.4, .16], [.14, .155], [.03, .1], [-.01, .03]], 1.5), color, { w: 1.5, paint: { angle: a, wander: 1.4, wet: .55 } });
      s.paint(S([[.08, .05], [.14, .135], [.45, .14], [.8, .155], [.8, .08], [.45, .06]]), dark, { angle: a, wander: 1.2, streak: .6 });
      for (const y of [-.07 + turn * .05, .075 + turn * .05]) s.line(spline([at(.04, y * .7), at(.4, y * 1.25), at(.88, y)], false, 2), { w: 1, noBreak: true, color: ink });
      for (const y of [-.12, .005 + turn * .06, .12]) s.line(spline([at(.12, y), at(.45, y * 1.06), at(.78, y * 1.08)], false, 2), { w: .55, noBreak: true, color: ink });
    };
    if (view === 'open') {
      body();
      // tipped up toward us: a six-pointed star, three parts behind and three in front, each tip bending away
      const c = [.88, 0], tip = (u, l, k) => {
        const X = (r, d) => [c[0] + Math.cos(u) * r * .7 - Math.sin(u) * d * .8, c[1] + Math.sin(u) * r + Math.cos(u) * d];
        s.part(S([X(.02, -.07), X(.16, -.115), X(l * .72, -.09), X(l, .03 * k), X(l * .74, .1), X(.16, .115), X(.02, .07)], 1), shade(color, .1 + .14 * Math.cos(u)), { w: 1.25, paint: pw });
        s.line([at(...X(.08, 0)), at(...X(l * .55, .01)), at(...X(l * .9, .02 * k))], { w: .7, noBreak: true, color: ink });
        s.line([at(...X(l * .6, -.06)), at(...X(l * .85, -.02))], { w: .5, noBreak: true, color: ink });
      };
      for (const i of [3, 5, 1, 2, 4, 0]) tip(i * Math.PI / 3 + turn * .5, .4 + s.rand(-.04, .05), s.rand(-1, 1));
      const m = Array.from({ length: 10 }, (_, i) => [c[0] + Math.cos(i * .628) * .06, Math.sin(i * .628) * .085]);
      s.at(s.z + 1); s.paint(S(m, 1), shade(color, -.6), { inset: 0, wander: .6 });
      s.at(s.z + 1);
      for (let i = 0; i < 6; i++) { const u = i * 1.047 + .5 + turn, q = at(c[0] + Math.cos(u) * .075, Math.sin(u) * .1), h = a + DOWN - u; s.dots([q, go(q, h, 1.2), go(q, h, 2.4), go(q, h, 3.6)], { r: 1.7, gap: 1, color: CREAM, op: 1 }); }
      return;
    }
    if (view === 'side') {
      s.part(S([[.8, -.16], [.95, -.11], [.98, 0], [.95, .11], [.8, .16]]), shade(color, -.38), { w: 1.1, paint: pw });
      for (const y of [-.055, .06]) s.dots([at(.95, y), at(.98, y)], { r: 1.8, gap: 1, color: CREAM, op: 1 });
      curl(-1, turn * -1, color); curl(1, turn, dark); body();
      // the near tip, folded up over the tube
      const y = turn * .06, z = turn * .05; s.part(S([[.95, y - .085], [.985, y], [.95, y + .085], [.84, y + .085 + z], [.74, y + .04 + z], [.68, y + z * 1.6], [.75, y - .045 + z], [.85, y - .09 + z * .5]], 1), pale, { w: 1.2, paint: pw });
      s.line([at(.94, y), at(.84, y + z * .6), at(.74, y + z)], { w: .6, noBreak: true, color: ink });
    } else {
      curl(-1, -.5, dark); curl(1, -.3, dark); body();
      for (const y of [-.075, .08]) s.part(S([[.9, y - .06], [.965, y], [.9, y + .06], [.8, y + .055], [.71, y * 1.15], [.8, y - .055]], 1), shade(color, .14), { w: 1.15, paint: pw });
    }
  };
  // a closed bud
  const bud = (p, a, L, color) => { const at = (x, y) => go(go(p, a, x * L), a + DOWN, y * L); s.part(spline([at(0, -.05), at(.2, -.19), at(.65, -.2), at(.95, -.07), at(1, 0), at(.95, .07), at(.65, .2), at(.2, .19), at(0, .05)], true, 1.5), color, { w: 1.4, paint: { angle: a, wander: 1.2 } }); for (const y of [-.07, .08]) s.line(spline([at(.08, y * .6), at(.5, y * 1.3), at(.93, y * .4)], false, 2), { w: .7, noBreak: true, color: shade(color, -.5) }); };

  // a flower on its stalk: the stalk sets off along the stem, then bends over under the weight
  const hang = (spine, t, side, len, lean, L, view, color, turn) => {
    const o = along(spine, t); let d = DOWN + lean - (o.a + side * .4); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const pts = [o.p]; let q = o.p; for (let i = 1; i <= 8; i++) { const u = i / 8; q = go(q, o.a + side * .4 + d * u * u * (3 - 2 * u), len / 8); pts.push(q); }
    const br = (k, l, c) => { const h = o.a + side * k, b = go(o.p, h, l * .5), e = go(b, h + side * .25, l * .5), w = l * .07; s.part(spline([o.p, go(b, h - DOWN, w), e, go(b, h + DOWN, w)], true, 1.5), c, { w: 1.1, paint: { inset: .4, wander: .8 } }); };
    br(-.15, L * .62, shade(color, -.12));
    s.part(tube(pts, 5.5, 4.5), STEMV, { w: 1.1, paint: { inset: .4, wander: .8 } });
    br(.75, L * .42, shade(color, .12));
    (view === 'bud' ? bud : bell)(q, DOWN + lean, L, ...(view === 'bud' ? [color] : [view, color, turn]));
  };

  // ---- roots and bulb
  for (const [x, y, dx] of [[440, 1262, -92], [452, 1272, -58], [464, 1276, -30], [476, 1278, -4], [486, 1278, 22], [498, 1274, 50], [510, 1266, 84], [470, 1276, -72], [494, 1276, 66]])
    s.part(root([[x, y], [x + dx * .45, y + 34], [x + dx * .8 + s.rand(-8, 8), y + 58], [x + dx * 1.15, y + s.rand(76, 104)]], 8, 1.5), '#cdb994', { w: 1.1 });

  // ---- back leaves
  strap([[462, 1150], [420, 980], [330, 800], [190, 690], [92, 740]], 21, shade(GREEN, -.14));
  strap([[484, 1150], [520, 960], [600, 790], [700, 690], [790, 650]], 20, shade(GREEN, -.1));
  strap([[474, 1150], [456, 1000], [388, 880], [262, 830], [170, 860]], 18, mix(GREEN, C.teal, .3));
  strap([[492, 1150], [540, 1020], [640, 870], [780, 790], [880, 830]], 19, mix(GREEN, C.teal, .3));

  // ---- the lesser stalk, bowing left
  const B = tube([[466, 1160], [446, 960], [418, 760], [372, 610], [304, 540], [236, 556], [204, 622]], 13, 5);
  const back2 = [[.6, 1, 40, .12, 92, 'back'], [.72, 1, 40, .1, 90, 'side', .5], [.82, -1, 36, .16, 84, 'back'], [.93, -1, 26, .1, 66, 'bud']];
  const front2 = [[.655, -1, 44, .2, 96, 'side', -.4], [.755, -1, 42, .06, 92, 'open', .4], [.845, 1, 34, -.12, 84, 'side', -.6], [.9, -1, 30, .28, 74, 'side', .4], [.875, 1, 34, .3, 80, 'open', -.3], [.96, 1, 20, -.16, 58, 'bud'], [.995, -1, 10, .1, 46, 'bud']];
  // ---- a young stalk behind, still opening
  const Y = tube([[490, 1160], [520, 980], [556, 820], [590, 690], [640, 630], [694, 650], [712, 712]], 12, 4);
  const back3 = [[.66, -1, 38, .1, 84, 'back'], [.76, 1, 34, .1, 82, 'side', .4], [.86, 1, 28, .14, 74, 'back'], [.93, 1, 20, .1, 58, 'bud']];
  const front3 = [[.7, 1, 40, -.12, 90, 'side', -.4], [.8, -1, 34, .05, 84, 'open', .2], [.88, -1, 28, -.1, 72, 'side', .4], [.95, -1, 20, -.05, 56, 'bud'], [.99, 1, 12, .1, 46, 'bud']];
  // ---- the main stalk, bowing right
  const A = tube([[478, 1160], [488, 930], [476, 680], [472, 400], [516, 230], [622, 148], [728, 200], [778, 334], [786, 452]], 17, 6);
  const back1 = [[.51, 1, 56, .1, 122, 'back'], [.6, -1, 54, .3, 124, 'open', .3], [.545, -1, 58, .14, 126, 'side', .5], [.625, 1, 56, -.1, 124, 'back'], [.685, 1, 52, .06, 122, 'side', -.5], [.745, 1, 50, -.14, 118, 'back'], [.8, -1, 46, -.32, 112, 'side', .4], [.86, 1, 42, .2, 106, 'back'], [.915, -1, 36, -.24, 98, 'back'], [.955, 1, 30, .22, 86, 'side', .3]];
  const front1 = [[.575, 1, 60, -.16, 130, 'open', -.3], [.655, -1, 56, .1, 128, 'side', .3], [.715, 1, 54, .02, 126, 'open', .5], [.775, -1, 50, -.06, 120, 'side', -.5], [.83, 1, 46, .14, 114, 'side', .5], [.885, -1, 42, -.2, 108, 'open', -.4], [.93, 1, 36, .12, 98, 'side', -.3], [.965, -1, 28, -.1, 84, 'side', .4], [.985, 1, 20, .14, 68, 'bud'], [.998, -1, 12, -.05, 56, 'bud']];
  const head = (st, list, dk) => list.forEach(([t, side, len, lean, L, view, turn = 0], i) => hang(st.spine, t, side, len, -lean * 1.7 + s.rand(-.05, .05), L, view, shade(mix(BLUE, VIOLET, s.rand(0, .9)), dk + s.rand(-.05, .05)), turn));
  s.reseed(41); head(B, back2, -.16);
  s.part(B, mix(GREEN, C.olive, .25), { w: 1.6 });
  s.reseed(42); head(B, front2, .06);
  s.reseed(47); head(Y, back3, -.2); s.part(Y, mix(GREEN, C.olive, .25), { w: 1.5 }); s.reseed(48); head(Y, front3, 0);
  s.reseed(43); head(A, back1, -.18);
  s.part(A, mix(GREEN, C.olive, .25), { w: 1.7 });
  s.line(A.spine.slice(8, -60), { w: .6 });
  s.reseed(44); head(A, front1, .06);

  // ---- front leaves
  s.reseed(45);
  strap([[452, 1165], [380, 1050], [270, 960], [150, 950], [80, 1030]], 23, GREEN);
  strap([[498, 1165], [566, 1030], [690, 920], [830, 910], [916, 1010]], 24, mix(GREEN, '#d9d3b9', .14));
  strap([[472, 1172], [470, 1040], [420, 900], [336, 830]], 20, mix(GREEN, '#d9d3b9', .1));
  strap([[486, 1172], [530, 1060], [600, 980], [640, 860]], 20, shade(GREEN, -.05));

  // ---- the bulb over the leaf bases
  s.reseed(46);
  // two young bulbs budding off the side, which carry the outer leaves
  for (const [x, y, k, q] of [[404, 1236, 1, 1], [560, 1240, .9, -1]]) {
    const b = (dx, dy) => [x + dx * k * q, y + dy * k];
    s.part(spline([b(38, -86), b(10, -46), b(-26, -22), b(-36, 12), b(-18, 40), b(8, 46), b(34, 36), b(44, 0), b(56, -70)], true, 2), '#d9c49a', { w: 1.6, paper: '#f8f0dc', paint: { angle: DOWN } });
    for (const u of [-.55, -.1, .35]) s.line(spline([b(24 + u * 14, -50), b(4 + u * 44, 0), b(4 + u * 22, 38)], false, 3), { w: .7 });
  }
  s.part(spline([[462, 1132], [448, 1165], [418, 1198], [412, 1240], [440, 1276], [480, 1288], [520, 1276], [546, 1238], [540, 1196], [508, 1164], [498, 1132], [482, 1140]], true, 2), '#e3d3ac', { w: 1.8, paper: '#f8f0dc', paint: { angle: DOWN } });
  s.paint(spline([[500, 1170], [532, 1200], [536, 1240], [508, 1274], [516, 1230], [510, 1196]], true, 2), '#b58f62', { angle: DOWN });
  for (const k of [-.72, -.4, -.1, .22, .52, .8]) s.line(spline([[480 + k * 18, 1150], [479 + k * 60, 1210], [480 + k * 48, 1256], [480 + k * 16, 1283]], false, 3), { w: .8 });
  return s;
};
