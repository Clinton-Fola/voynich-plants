// Windingstair (invented)
//   roots    a ringed crimson beet with a long tail and a few side threads
//   stem     one upright crimson stalk, ridged
//   leaves   a single leaf: one unbroken ribbon that winds round the stem from the ground to the flower, narrow turns below,
//            wider above; green outside, rust inside, its lower edge cut in steps; short red stalks hold it off the stem
//   fruit    one dark blue bead on a thread at every turn
//   flower   a gold cone of overlapping scales, a tuft of threads at the tip, a skirt of blue straps hanging under it
//   colours  green, rust, crimson, ochre, indigo
//   strange  the leaf never ends: it is a stair
import { Sheet, C, tube, root, blob, spline, along, offset, mix, shade } from 'voynich-plants';

const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const GREEN = mix(C.sap, C.teal, .22), INSIDE = mix(C.rust, C.ochre, .3), BEET = '#97364a', STALK = '#a8433f', GOLD = mix(C.ochre, '#d9a63a', .5), BLUE = mix(C.indigo, C.ultra, .35);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 64, title: 'Windingstair' });

  // ---- the beet
  s.reseed(2);
  for (const q of [[[434, 1246], [380, 1262], [338, 1300]], [[450, 1276], [410, 1310], [394, 1352]], [[560, 1262], [612, 1270], [660, 1310]], [[546, 1284], [584, 1322], [590, 1356]]]) s.part(root(q, 9, 1), mix(BEET, C.tan, .5), { w: 1.1 });
  s.part(spline([[474, 1140], [440, 1152], [408, 1186], [404, 1226], [432, 1264], [474, 1290], [490, 1330], [486, 1372], [500, 1376], [510, 1332], [530, 1290], [572, 1262], [598, 1224], [592, 1182], [560, 1152], [526, 1140]], true, 2), BEET, { w: 1.9, paint: { angle: .05, streak: 1.5, wet: .55 } });
  for (const [y, w, d] of [[1172, 78, 9], [1196, 92, 12], [1222, 90, 13], [1246, 70, 12], [1268, 44, 9], [1296, 18, 4], [1322, 12, 3]]) s.line(spline([[500 - w, y - 4], [500 - w * .4, y + d], [500 + w * .4, y + d - 2], [500 + w * .97, y - 5]], false, 2), { w: .8 });

  // ---- the stem's path, then the ribbon's path round it
  const stem = tube([[500, 1156], [492, 980], [508, 780], [498, 580], [506, 392]], 27, 17);
  const H = 8, axis = (y) => { let b = stem.spine[0]; for (const p of stem.spine) if (Math.abs(p[1] - y) < Math.abs(b[1] - y)) b = p; return b[0]; };
  const R = (h) => (150 + 40 * h - 1.6 * h * h) * Math.min(1, h * 1.05) , W = (h) => (50 + 2.2 * h) * Math.min(1, .35 + h * .7);
  // h counts half turns; odd ones pass in front
  const at0 = (h, v) => { const th = Math.PI * (1 + h), y = 1128 - 88 * h + 1.6 * h * h - (h > 7.4 ? 90 * (h - 7.4) ** 2 : 0), r = R(h) * (h > 7 ? 1 - (h - 7) * .05 : 1); return [axis(y) + Math.cos(th) * r, y + Math.sin(th) * r * .012 + v * W(h) * (h > 7.3 ? Math.max(.02, 1 - ((h - 7.3) / .7) ** 1.7) : 1)]; };
  const band = (k0) => {
    const first = k0 === 0, K = k0, at = (h, v) => at0(first ? .5 + h * .5 : h, v); let k = K;
    const front = k % 2 === 1, up = [], lo = [], n = 26, steps = first ? 3 : 5 + Math.floor(k * .8);
    for (let i = 0; i <= n; i++) up.push(at(k + i / n, -.5 + s.rand(-.02, .02)));
    for (let j = 0; j < steps; j++) { const a = k + j / steps, b = k + (j + 1) / steps, m = a + (b - a) * .5; lo.push(at(a + .004, .36), at(m, .44), at(b - (b - a) * .16, .62), at(b - (b - a) * .02, .52)); }
    const U = spline(up, false, 2), o = [...U, ...spline(lo, false, 1.2).reverse()], color = front ? mix(GREEN, k > 4 ? C.olive : C.sapDeep, .18) : INSIDE;
    const mid = []; for (let i = 0; i <= n; i++) mid.push(at(k + i / n, -.04));
    s.part({ outline: o, mid, angle: Math.atan2(mid[n][1] - mid[0][1], mid[n][0] - mid[0][0]) }, color, { w: 1.7, rib: false, paint: { streak: 1.5, wander: 2 } });
    const run = (v, w) => { const q = []; for (let i = 1; i < n; i++) q.push(at(k + i / n, v)); s.line(spline(q, false, 3), { w }); };
    run(-.12, front ? 1.4 : 1); if (front) { run(-.32, .6); run(.1, .6); } else run(-.3, .5);
    for (let j = 0; j < steps; j++) { const b = k + (j + .92) / steps, a = k + (j + .35) / steps; s.line(spline([at(a, -.12), at((a + b) / 2, .16), at(b, .5)], false, 1.5), { w: .9, noBreak: true }); s.line(spline([at(a, -.12), at(a + .4 / steps, -.3), at(a + .62 / steps, -.44)], false, 1.5), { w: .6, noBreak: true }); }
  };

  // ---- behind the stem: short stalks that hold the ribbon, then the inner side of each turn
  s.reseed(10);
  for (const h of [1, 2, 3, 4, 5, 6, 7]) { const e = at0(h + (h % 2 ? -.3 : .3), .3), y = e[1] + 52, x = axis(y); s.part(tube([[x, y + 14], [x + (e[0] - x) * .5, y - 8], [x + (e[0] - x) * .88, e[1] + 22], e], 9, 5), STALK, { w: 1.2 }); }
  s.reseed(6); for (let k = 0; k < H; k += 2) band(k);

  // ---- beads, hung from each turn
  s.reseed(9);
  const bead = (h, l) => { const p = at0(h, .3), e = [p[0] + s.rand(-5, 5), p[1] + l]; s.part(tube([p, [p[0] + 3, p[1] + l * .5], e], 3.4, 3), STALK, { w: .9 }); const c = [e[0], e[1] + 13]; s.part(blob(c, 13, 14.5, { seed: s.sd() }), BLUE, { w: 1.4, paint: { wet: .6 } }); s.paint(blob([c[0] - 4, c[1] - 4], 3.6, 5, { seed: 2 }), shade(BLUE, .5), {}); s.dots([[c[0], c[1] + 12]], { r: 2 }); };
  for (const h of [1, 2, 3, 4, 5, 6, 7]) bead(h, 66 - h * 3);

  // ---- the stem, over the ends of the stalks
  s.part(stem, STALK, { w: 1.8, paint: { streak: 1.4 } }); for (const f of [-6, -1, 4]) s.line(offset(stem.spine, f).slice(10, -10), { w: .6 });

  // ---- in front of the stem: the outer side
  s.reseed(14); for (let k = 1; k < H; k += 2) band(k);
  // crown of the beet: a few leaf-base scales
  for (const [x, w, h] of [[474, 17, 40], [528, 17, 36], [500, 20, 30]]) { s.part(spline([[x - w, 1160], [x - w * .8, 1160 - h * .6], [x, 1160 - h], [x + w * .8, 1160 - h * .55], [x + w, 1160], [x, 1172]], true, 2), mix(BEET, STALK, .5), { w: 1.4, paint: { angle: Math.PI / 2 } }); s.line([[x, 1164], [x + 1, 1166 - h * .7]], { w: .7 }); }

  // ---- the flower: skirt, cone, tuft
  s.reseed(20);
  const F = [506, 384];
  for (const [a, l, w] of [[2.72, 150, 11], [.42, 156, 11], [2.42, 142, 12], [.74, 138, 12], [2.08, 122, 12], [1.08, 124, 12], [1.58, 104, 12]]) {
    const sx = Math.cos(a), m = spline([[F[0] + sx * 26, F[1] - 14], [F[0] + sx * 80, F[1] - 26 + 34 * Math.sin(a)], [F[0] + sx * 112, F[1] + l * .45 * (Math.sin(a) + .3)], [F[0] + sx * 104, F[1] + l * (.35 + .5 * Math.sin(a))]], false, 2), S = (d) => [0, .2, .45, .7, .9].map((t, i) => { const q = along(m, t); return go(q.p, q.a + d * Math.PI / 2, w * [.7, .95, 1.1, 1, .6][i] * s.rand(.93, 1.07)); });
    s.part({ outline: spline([...S(-1), m.at(-1), ...S(1).reverse()], true, 2), mid: m, angle: along(m, .6).a }, mix(BLUE, '#8a93b8', s.rand(.05, .3)), { w: 1.4, rib: false });
    s.line(m.slice(4, -5), { w: .9 }); for (const f of [-w * .45, w * .45]) s.line(offset(m, f).slice(10, -12), { w: .5 });
  }
  // tuft
  for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (i - 7) * .15 + s.rand(-.04, .04), l = s.rand(62, 92), b = [506, 132], e = go(b, a + (i - 7) * .035, l); s.line(spline([b, go(b, a * .5 - Math.PI / 4, l * .5), e], false, 2), { w: 1.2, noBreak: true, color: STALK }); s.dots([e], { r: 4.4, color: STALK, op: 1 }); }
  // scales, from the tip down, each row over the one above
  const rows = 11, cw = (t) => 78 * Math.sin(Math.PI * (.1 + .74 * t)) ** .8;
  s.part(spline([[506, 112], [540, 150], [572, 220], [578, 300], [548, 372], [506, 388], [464, 372], [434, 300], [440, 220], [472, 150]], true, 2), shade(GOLD, -.35), { w: 1.4 });
  for (let r = 0; r < rows; r++) { const t = r / (rows - 1), y = 146 + t * 214, w = cw(t), n = r < 2 ? 2 + r : 5 - (r % 2); for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : (i / (n - 1) * 2 - 1), x = 506 + Math.sin(u * 1.2) / Math.sin(1.2) * w * (n === 5 || r < 2 ? .92 : .72), sw = (w / 2.5 + 5) * (1 - .3 * u * u), h = 40 + s.rand(-3, 3), lean = u * 7, yy = y - 9 * (1 - u * u) + 9;
    s.part(spline([[x - sw * .55, yy + 17], [x - sw, yy - 1], [x - sw * .62 + lean * .5, yy - h * .42], [x + lean, yy - h * .68], [x + sw * .62 + lean * .5, yy - h * .42], [x + sw, yy - 1], [x + sw * .55, yy + 17]], true, 1.5), mix(GOLD, C.rust, s.rand(.0, .22)), { w: 1.3, paint: { angle: -Math.PI / 2, wander: 1.2 } });
    s.line([[x, yy + 12], [x + lean * .8, yy - h * .42]], { w: .7, noBreak: true }); s.line([[x - sw * .4, yy + 6], [x - sw * .34 + lean * .5, yy - h * .22]], { w: .5, noBreak: true }); s.line([[x + sw * .4, yy + 6], [x + sw * .34 + lean * .5, yy - h * .22]], { w: .5, noBreak: true });
  } }
  s.part(spline([[468, 372], [484, 364], [506, 368], [528, 364], [544, 372], [530, 392], [506, 402], [482, 392]], true, 2), STALK, { w: 1.5 }); for (const x of [488, 506, 524]) s.line([[x, 374], [x + (506 - x) * .2, 393]], { w: .7 });
  return s;
};
