// Garlic (Allium sativum), a hardneck kind (var. ophioscorodon).
//   roots     a tuft of white fibrous roots under a flat base plate
//   bulb      round, papery white streaked with purple; cloves bulge through the skin, some of it torn away
//   leaves    flat straps, grey-green, smooth edge, parallel veins; each one's base wraps the stem, alternating left and right
//   scape     round and solid, curls through a full loop before it straightens
//   head      a cluster of small purple bulbils with a few pink six-parted flowers, in a papery hood with a long beak
//   tells it  the clove-ribbed bulb, the looped scape, the beak
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const GREEN = mix(mix(C.sap, C.teal, .45), '#a9ac98', .22), PALE = mix(GREEN, '#dcdcc0', .4), SCAPE = mix(C.sap, C.olive, .25), SKIN = '#e6dcc6', LIGHT = '#fbf6e8', PLUM = '#7c3f5e', PINK = '#c98a94';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 57, title: 'Garlic' });

  // a strap leaf and the sheath that carries it, in one outline. d is the side it falls to
  const strap = (base, node, w0, w1, d, pts, W, color) => {
    const sp = spline([[node[0] + d * w1 * .1, node[1]], ...pts], false, 3), up = [], lo = [], n = 22;
    for (let i = 0; i <= n; i++) { const t = i / n, at = along(sp, t), w = (t < .12 ? lerp(w1, W, t / .12) : W * Math.pow(1 - (t - .12) / .88, .62)) + (i && i < n ? s.rand(-.8, .8) : 0); up.push(go(at.p, at.a - d * Math.PI / 2, w)); lo.push(go(at.p, at.a + d * Math.PI / 2, w)); }
    const o = [[base[0] - d * w0, base[1]], [lerp(base[0], node[0], .5) - d * lerp(w0, w1, .5), lerp(base[1], node[1], .5)], [node[0] - d * w1 * 1.06, node[1] + 34], ...up.slice(1), ...lo.slice(1).reverse(), [node[0] + d * w1 * 1.02, node[1] + 26], [lerp(base[0], node[0], .5) + d * lerp(w0, w1, .5), lerp(base[1], node[1], .5)], [base[0] + d * w0, base[1]]];
    s.part({ outline: spline(o, true, 2.5), mid: sp, angle: along(sp, .35).a }, color, { w: 1.7, rib: false, paint: { wet: .55 } });
    for (const k of [-.62, -.3, .02, .34, .66]) s.line(spline([.07, .2, .35, .5, .65, .8, .9].slice(0, k * k > .3 ? 6 : 7).map((t) => { const at = along(sp, t); return go(at.p, at.a - d * Math.PI / 2, k * W * Math.pow(1 - t, .62)); }), false, 3), { w: Math.abs(k) < .1 ? 1.1 : .6, noBreak: true });
    for (const k of [-.45, .1, .55]) s.line(spline([[base[0] + k * w0, base[1] - 6], [lerp(base[0], node[0], .5) + k * w0 * .95, lerp(base[1], node[1], .5)], [node[0] + k * w1, node[1] + 40]], false, 3), { w: .6 });
    return sp;
  };

  // ---- roots
  const B = [492, 1118];
  s.reseed(2);
  for (let i = 0; i < 17; i++) { const u = i / 16 * 2 - 1, x = B[0] + u * 40, L = 150 - Math.abs(u) * 40 + s.rand(-22, 18); s.part(root([[x, B[1] + 100], [x + u * 34 + s.rand(-8, 8), B[1] + 100 + L * .4], [x + u * 74 + s.rand(-14, 14), B[1] + 104 + L * .75], [x + u * 96 + s.rand(-18, 18), B[1] + 104 + L]], 7.5, 1), mix(C.tan, SKIN, .45), { w: 1 }); }

  // ---- scape: up, once round, and up again. Open tubes, so the loop has no seam
  s.reseed(5);
  const way = spline([[503, 700], [500, 560], [486, 450], [512, 352], [600, 302], [682, 346], [672, 430], [594, 454], [528, 396], [512, 300], [548, 226]], false, 2);
  const piece = (pts, a, b, lead = []) => { const t = tube(pts, a, b); s.at(s.z + 1); s.paperFill([...t.left, ...t.right.slice().reverse()]); const u = tube([...lead, ...pts], a, b); s.paint([...u.left, ...u.right.slice().reverse()], SCAPE, { wander: .5, inset: .2, shift: [.5, 0], angle: UP }); s.line(t.left, { w: 1.6 }); s.line(t.right, { w: 1.6 }); return t; };
  const cut = Math.round(way.length * .52), pick = (l) => l.filter((_, i) => i % 9 === 0 || i === l.length - 1);
  // ---- the papery hood behind the head, its beak bent over
  const H = [566, 168];
  s.part(spline([[548, 226], [506, 196], [492, 146], [476, 96], [436, 62], [384, 52], [346, 78], [340, 98], [368, 82], [412, 88], [446, 128], [456, 176], [492, 222]], true, 2), SKIN, { w: 1.5, paper: LIGHT, paint: { streak: .5, angle: UP } });
  for (const k of [0, 1, 2]) s.line(spline([[540 - k * 12, 222], [492 - k * 9, 180 + k * 6], [474 - k * 8, 112 + k * 7], [428, 72 + k * 4], [380, 64 + k * 4]], false, 2), { w: .6, noBreak: true, color: PLUM });
  piece(pick(way.slice(0, cut + 6)), 14, 11); { const a = way[cut], b = way[cut + 2], d = Math.atan2(a[1] - b[1], a[0] - b[0]); piece(pick(way.slice(cut)), 11, 10, [go(a, d, 2.6)]); }

  // ---- the head: pink flowers on stalks behind, bulbils in front
  s.reseed(9);
  const flower = (a, l, k) => { const c = go(H, a, l); s.at(s.z + 1); s.line(spline([go(H, a - .1, 30), go(H, a + .05, l * .7), c], false, 2), { w: 1.6, noBreak: true, color: shade(SCAPE, -.2) });
    for (let i = 0; i < 6; i++) { const b = i * Math.PI / 3 + a; s.part(form([[0, .1], [.4, .3], [.8, .2], [1, 0], [.8, -.2], [.4, -.3], [0, -.1]], c, go(c, b, 19 * k * s.rand(.9, 1.1)), { seed: s.sd() }), i % 2 ? PINK : mix(PINK, SKIN, .35), { w: 1 }); }
    for (let i = 0; i < 6; i++) s.dots([go(c, i * 1.047 + a + .5, 8)], { r: 1.7, color: C.ochre }); s.dots([c], { r: 2.6, color: PLUM, op: 1 }); };
  for (const [a, l, k] of [[-2.35, 104, 1], [-1.75, 122, 1.1], [-1.15, 116, .95], [-.6, 122, 1.1], [-.05, 112, 1], [.5, 106, .9]]) flower(a, l, k);
  for (let i = 27; i >= 0; i--) { const a = i * 2.4 + .3, r = 68 * Math.sqrt((i + .3) / 28), c = [H[0] + Math.cos(a) * r, H[1] + Math.sin(a) * r * .92], d = r < 14 ? UP : a;
    s.part(form([[0, .12], [.12, .34], [.38, .46], [.66, .36], [.84, .1], [1, 0], [.84, -.1], [.66, -.36], [.38, -.45], [.12, -.34], [0, -.12]], go(c, d + s.rand(-.35, .35), -15), go(c, d, 21 + s.rand(-3, 4)), { seed: s.sd() }), i % 4 === 1 ? mix(PLUM, SKIN, .62) : i % 3 ? mix(PLUM, PINK, .3) : mix(PINK, SKIN, .25), { w: 1.3, rib: false });
    for (const q of [-.3, .3]) s.line([go(c, d + q, -8), go(c, d + q * .5, 14)], { w: .5, noBreak: true }); }

  // ---- leaves, innermost first; the lower sheaths wrap the upper ones
  s.reseed(14);
  const base = [493, 1035];
  const L = [
    [[501, 610], 15, -1, [[462, 540], [398, 480], [330, 452], [268, 470]], 17],
    [[503, 672], 18, 1, [[560, 590], [650, 535], [752, 520], [838, 566]], 21],
    [[500, 742], 21, -1, [[430, 650], [326, 590], [212, 580], [120, 640], [92, 716]], 24],
    [[499, 812], 24, 1, [[572, 726], [680, 668], [800, 668], [888, 736], [912, 822]], 26],
    [[496, 880], 27, -1, [[420, 800], [320, 752], [222, 760], [150, 836], [124, 932]], 26],
    [[495, 944], 31, 1, [[574, 872], [672, 832], [768, 860], [826, 940], [840, 1022]], 25],
    [[493, 978], 32, -1, [[416, 938], [340, 906], [272, 930], [232, 1000]], 20],
  ];
  L.forEach(([n, w, d, p, W], i) => strap(base, n, 30 + i * 2.6, w, d, p, W, i > 5 ? mix(PALE, C.ochre, .25) : i % 3 === 1 ? PALE : i % 2 ? mix(GREEN, C.sap, .3) : GREEN));

  // ---- the bulb: cloves on the torn side first, then the skin over the rest
  s.reseed(30);
  s.part(spline([[446, 1212], [492, 1200], [540, 1212], [530, 1230], [492, 1236], [456, 1230]], true, 2), mix(C.tan, C.rust, .2), { w: 1.4 });
  // each clove is a fat crescent from the neck to the base plate; the outer pair first, the middle one last
  const WHITE = '#ece3d0', BARE = mix(PINK, SKIN, .42);
  const clove = (top, out, foot, inn, c, bare) => {
    const L = spline([top, ...out, foot], false, 3), R = spline([top, ...inn, foot], false, 3);
    s.part({ outline: spline([top, ...out, foot, ...inn.slice().reverse()], true, 2), mid: L, angle: 1.5 }, c, { w: 2, rib: false, paper: LIGHT, paint: { wet: bare ? .5 : .25, streak: bare ? 1 : .4 } });
    const n = bare ? 4 : 7; for (let i = 1; i <= n; i++) { const k = i / (n + 1), a = s.rand(.1, .22), b = s.rand(.78, .9), q = [a, .35, .5, .65, b].map((t) => { const u = along(L, t).p, v = along(R, t).p; return [lerp(u[0], v[0], k), lerp(u[1], v[1], k)]; }); s.line(spline(q, false, 2), { w: i % 3 ? .7 : 1.1, noBreak: true, color: i % 3 ? PLUM : undefined }); }
  };
  clove([478, 1000], [[424, 1040], [356, 1082], [322, 1140], [344, 1196], [410, 1218]], [474, 1216], [[440, 1070], [418, 1140], [430, 1190]], WHITE);
  clove([512, 1000], [[566, 1036], [636, 1076], [676, 1136], [656, 1194], [590, 1220]], [512, 1216], [[552, 1070], [566, 1140], [548, 1190]], BARE, 1);
  clove([486, 990], [[446, 1040], [400, 1100], [384, 1160], [412, 1214], [462, 1232]], [496, 1222], [[490, 1070], [486, 1140], [492, 1190]], WHITE);
  clove([506, 990], [[552, 1036], [598, 1096], [616, 1158], [588, 1212], [534, 1232]], [496, 1222], [[504, 1070], [514, 1140], [504, 1190]], mix(BARE, PLUM, .14), 1);
  clove([492, 980], [[462, 1050], [438, 1120], [440, 1186], [470, 1232]], [500, 1236], [[520, 1050], [552, 1120], [552, 1190], [528, 1232]], WHITE);
  // the neck: dry papery skin, torn along its lower edge
  s.part(spline([[462, 972], [456, 1000], [430, 1034], [396, 1066], [426, 1062], [436, 1084], [458, 1060], [474, 1092], [490, 1062], [508, 1098], [520, 1060], [544, 1076], [552, 1050], [588, 1054], [554, 1026], [534, 996], [528, 970], [496, 962]], true, 1.5), mix(WHITE, C.tan, .22), { w: 1.6, paper: LIGHT, paint: { streak: .5, angle: UP } });
  for (const [x, X, y] of [[472, 436, 1052], [482, 464, 1056], [494, 490, 1050], [506, 512, 1062], [516, 540, 1050]]) s.line(spline([[x, 976], [lerp(x, X, .3), 1012], [X, y]], false, 2), { w: .7, noBreak: true, color: PLUM });
  return s;
};
