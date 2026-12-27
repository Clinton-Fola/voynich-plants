// Galleywort (invented)
//   roots    one thick tap root that ends in two upturned barbs, like an anchor, with thread roots off the barbs
//   stem     pale rust, twisted like rope, one main stalk with a side stalk to each younger flower
//   leaves   oars: a long bare stalk and a narrow blunt blade at the end, in uneven pairs, all pulling the same way
//   flower   a blue keeled petal shaped like a ship's hull, curled up at both ends, a row of pale pores along its side;
//            a line of red-headed stamens stands in it like a crew, and one striped cream petal rises behind them like a sail
//   buds     the hull still small and the sail rolled tight round the pistil
//   colours  grey-blue, cream with rust-red stripes, teal, pale rust
//   strange  the whole flower is a ship
import { Sheet, C, tube, root, blob, spline, along, offset, mix, shade } from 'voynich-plants';

const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const HULL = mix(C.indigo, C.ultra, .5), RED = '#b5432f', ROPE = mix(C.tan, C.rust, .4), CREAM = '#f6ecd0', OAR = mix(C.teal, C.sap, .3), OARD = mix(C.tealDeep, C.sapDeep, .4), GREEN = mix(C.sap, C.olive, .3);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 41, title: 'Galleywort' });

  // ---- the anchor root
  s.reseed(2);
  for (const [x, y, dx, dy] of [[322, 1236, -66, 34], [340, 1262, -58, 62], [380, 1294, -34, 66], [430, 1322, -22, 52], [574, 1318, 24, 56], [622, 1292, 40, 62], [664, 1256, 62, 52], [678, 1232, 70, 22], [502, 1338, 6, 46]]) s.part(root([[x, y], [x + dx * .5 + s.rand(-8, 8), y + dy * .4], [x + dx, y + dy]], 6, 1), C.tan, { w: 1 });
  const anchor = spline([[482, 1150], [480, 1230], [474, 1276], [440, 1288], [392, 1268], [352, 1226], [338, 1196], [366, 1202], [322, 1132], [286, 1210], [312, 1200], [326, 1246], [368, 1302], [432, 1336], [502, 1348], [572, 1334], [634, 1296], [676, 1238], [688, 1196], [714, 1206], [676, 1126], [634, 1200], [662, 1192], [648, 1224], [608, 1264], [558, 1286], [524, 1274], [518, 1230], [518, 1150]], true, 2);
  s.part(anchor, mix(C.tan, C.rust, .25), { w: 1.9, paint: { angle: .2, streak: 1.4, wet: .5 } });
  for (const q of [[[492, 1170], [492, 1250], [486, 1300], [420, 1308], [356, 1256], [330, 1190]], [[508, 1170], [508, 1260], [520, 1302], [580, 1306], [644, 1250], [670, 1186]], [[500, 1190], [500, 1330]], [[470, 1322], [400, 1296], [352, 1246]], [[546, 1322], [610, 1290], [650, 1246]]]) s.line(spline(q, false, 2), { w: .8 });
  s.hatch(spline([[352, 1262], [420, 1314], [502, 1330], [584, 1312], [650, 1252]], false, 2), 8, { w: .6, gap: 9, len: .9 });

  // ---- rope stem: a tube with slanting strands
  const rope = (pts, w0, w1) => {
    const t = s.part(tube(pts, w0, w1), ROPE, { w: 1.6 }), n = t.spine.length, step = Math.max(5, Math.round(w0 * .42));
    for (let i = 2; i < n - step; i += step) { const f = i / n, w = (w0 + (w1 - w0) * f) * .46, a = along(t.spine, f), b = along(t.spine, Math.min(1, (i + step * 1.5) / n)); s.line(spline([go(a.p, a.a - Math.PI / 2, w), go(along(t.spine, (i + step * .7) / n).p, a.a, 0), go(b.p, b.a + Math.PI / 2, w)], false, 1.2), { w: .9, noBreak: true }); }
    return t;
  };

  // ---- an oar leaf
  const oar = (p, a, stalk, len, w, bend, color, under) => {
    const mid = spline([p, go(p, a, stalk * .55), go(p, a + bend * .4, stalk), go(p, a + bend, stalk + len * .5), go(p, a + bend * 1.6, stalk + len)], false, 2);
    const L0 = stalk / (stalk + len), h = (u) => u < .16 ? 5 + (w * .8 - 5) * (u / .16) ** .8 : w * (.8 + .2 * Math.sin((u - .16) / .84 * Math.PI * .75)) * (u > .93 ? Math.sqrt(Math.max(0, 1 - ((u - .93) / .085) ** 2)) : 1);
    s.part(tube(mid.slice(0, Math.floor(mid.length * (L0 + .1))), 10, 7), mix(color, ROPE, .45), { w: 1.3 });
    const edge = (d) => { const q = []; for (let i = 0; i <= 15; i++) { const u = i / 15, at = along(mid, L0 + (1 - L0) * u); q.push(go(at.p, at.a + d * Math.PI / 2, h(u) * s.rand(.94, 1.05) * (d > 0 ? 1 : .9))); } return q; };
    const A = edge(-1), B = edge(1);
    s.part({ outline: spline([...A, ...B.slice().reverse()], true, 2), mid, angle: a + bend }, color, { w: 1.7, rib: false, paint: { streak: 1.4 } });
    const m = []; for (let i = 0; i <= 12; i++) m.push(along(mid, L0 + (1 - L0) * i / 12 * .97).p);
    if (under) { const e = B.slice(3, 15), c = m.slice(2, 12); s.paint([...spline(e, false, 2), ...spline(c, false, 2).reverse()], shade(color, .38), { angle: a + bend, wander: 1 }); }
    s.line(m, { w: 1.5 });
    for (let i = 1; i < 11; i++) for (const d of [-1, 1]) { const u = i / 12.6 + (d > 0 ? .01 : .035), at = along(mid, L0 + (1 - L0) * u), r = h(u) * .84, e = go(go(at.p, at.a, r * .75), at.a + d * Math.PI / 2, r); s.line(spline([at.p, go(at.p, at.a + d * .85, r * .6), e], false, 1.5), { w: .7, noBreak: true }); }
  };

  // ---- the ship. p: where the stalk meets the keel, k: size, tilt, f: 1 or -1 (which way it sails), sail: 1 set, 0 rolled
  const ship = (p, k, tilt, f, sail) => {
    const at = (x, y) => { const X = x * f * k, Y = y * k; return [p[0] + X * Math.cos(tilt) - Y * Math.sin(tilt), p[1] + X * Math.sin(tilt) + Y * Math.cos(tilt)]; };
    const sp = (q, st = 2) => spline(q.map((v) => at(...v)), false, st), sh = (q) => spline(q.map((v) => at(...v)), true, 2), ang = tilt;
    // far rim of the hull
    s.part(sh([[-196, -118], [-120, -112], [0, -106], [120, -112], [204, -126], [120, -78], [0, -70], [-120, -78]]), shade(HULL, -.3), { w: 1.4, paint: { angle: ang } });
    if (sail) {
      s.part(sh([[16, -84], [40, -106], [92, -132], [136, -168], [148, -222], [138, -290], [104, -356], [52, -398], [14, -404], [-40, -396], [-96, -362], [-122, -300], [-130, -226], [-116, -170], [-72, -132], [-26, -106], [-8, -84]]), CREAM, { w: 1.9, paper: '#fdf8ea', paint: { angle: ang - Math.PI / 2, wet: .15, streak: .4 } });
      const stripes = [[[-94, -346], [-116, -290], [-112, -182], [-88, -156], [-96, -240], [-76, -364]], [[-50, -376], [-68, -260], [-50, -136], [-24, -116], [-38, -260], [-24, -384]], [[36, -388], [50, -260], [28, -110], [52, -124], [80, -260], [60, -376]], [[96, -346], [112, -250], [90, -144], [118, -164], [138, -230], [120, -304]]];
      for (const q of stripes) s.paint(sh(q), RED, { angle: ang - Math.PI / 2, wet: .45, wander: 2.6 });
      for (const q of [[[-6, -104], [-20, -260], [-6, -388]], [[-70, -146], [-96, -250], [-74, -352]], [[70, -134], [94, -250], [78, -352]], [[14, -104], [32, -260], [26, -384]], [[-104, -174], [-124, -250], [-104, -330]], [[106, -154], [136, -236], [118, -316]], [[-36, -124], [-52, -250], [-36, -376]]]) s.line(sp(q), { w: .7, noBreak: true });
      // the pistil, a mast with a forked tip
      s.part(tube([at(4, -84), at(2, -260), at(10, -416)], 9 * k, 5 * k), GREEN, { w: 1.3 });
      for (const q of [[[10, -412], [-8, -430], [-30, -432]], [[10, -412], [14, -440], [8, -458]], [[10, -412], [30, -426], [50, -424]]]) s.part(tube(q.map((v) => at(...v)), 6 * k, 3 * k), RED, { w: 1.1 });
    } else {
      s.part(sh([[-14, -90], [-22, -170], [-16, -250], [4, -312], [20, -250], [22, -170], [14, -90]]), CREAM, { w: 1.6, paper: '#fdf8ea', paint: { angle: ang - Math.PI / 2, wet: .15 } });
      for (const y of [-120, -160, -200, -240]) s.paint(sh([[-20, y], [20, y - 26], [18, y - 42], [-19, y - 17]]), RED, { angle: ang, wander: 1 });
      for (const y of [-106, -146, -186, -226]) s.line(sp([[-20, y], [0, y - 9], [20, y - 26]]), { w: .8 });
      s.dots([at(4, -316)], { r: 4 * k, color: RED, op: 1 });
    }
    // the crew
    const crew = sail ? [-150, -118, -86, -54, 48, 80, 112, 146] : [-110, -66, 64, 108];
    for (const x of crew) { const l = s.rand(150, 178) + (sail ? 0 : -14), b = x + s.rand(6, 18); s.part(tube([at(x, -84), at(x + 3, -l * .7), at(b, -l)], 5 * k, 3.4 * k), GREEN, { w: .9 }); s.part(blob(at(b + 2, -l - 6), 12 * k, 8 * k, { seed: s.sd(), rotA: ang - .5 * f }), RED, { w: 1.2 }); }
    // the near side of the hull, both ends curling up and over
    s.part(sh([[0, 2], [-70, -8], [-140, -38], [-196, -88], [-232, -150], [-250, -204], [-238, -238], [-210, -242], [-196, -220], [-208, -204], [-222, -212], [-226, -192], [-206, -140], [-184, -112], [-120, -86], [0, -76], [120, -86], [190, -120], [222, -166], [226, -196], [246, -206], [256, -186], [246, -140], [206, -84], [140, -34], [70, -8]]), HULL, { w: 2, paint: { angle: ang, streak: 1.5, wet: .5 } });
    for (const q of [[[-198, -112], [-120, -66], [0, -56], [122, -66], [212, -116]], [[-190, -94], [-116, -44], [0, -34], [118, -44], [204, -98]], [[-150, -52], [-80, -20], [0, -14], [82, -20], [150, -50]]]) s.line(sp(q), { w: 1 });
    s.line(sp([[-214, -140], [-236, -196], [-226, -226], [-208, -228]]), { w: .8 });
    s.at(s.z + 1);
    for (let i = 0; i < 9; i++) { const x = -136 + i * 34, y = -49 - 15 * (x / 136) ** 2; s.part(blob(at(x, y), 6.4 * k, 6 * k, { seed: s.sd() }), C.ochre, { w: 1 }); }
    // sepals gripping the keel
    for (const [x, y, w] of [[-58, -26, 13], [58, -28, 13], [0, -30, 15]]) { const n = Math.hypot(x, y) , ux = x / n, uy = y / n; s.part(sh([[-ux * 0 - uy * 8, ux * 8 + 10], [x * .5 - uy * w, y * .5 + ux * w], [x, y], [x * .5 + uy * w, y * .5 - ux * w], [uy * 8, -ux * 8 + 10]]), GREEN, { w: 1.3 }); s.line(sp([[0, 6], [x * .8, y * .8]]), { w: .7 }); }
  };

  // ---- side flowers behind, then the oars, then the main stem and its flower
  const main = [[500, 1176], [478, 1000], [506, 800], [494, 640], [510, 492]], M = tube(main, 30, 18).spine;
  s.reseed(7);
  const right = rope([along(M, .72).p, [600, 668], [716, 660], [792, 604]], 13, 9); ship(right.spine.at(-1), .4, .1, 1, 0);
  s.reseed(8);
  const left = rope([along(M, .64).p, [404, 720], [286, 716], [204, 660]], 13, 9); ship(left.spine.at(-1), .42, -.12, -1, 0);

  s.reseed(12);
  const O = [[.17, 2.94, 168, 186, 31, -.1, OARD, 0], [.2, .1, 182, 192, 30, .12, OAR, 1], [.32, 3.0, 184, 200, 34, -.15, OAR, 1], [.36, .0, 164, 210, 33, .16, OARD, 0], [.485, 3.13, 156, 184, 30, -.17, OARD, 0], [.53, -.13, 170, 178, 29, .19, OAR, 0]];
  for (const [t, a, st, l, w, b, c, u] of O) oar(along(M, t).p, a, st, l, w, b, c, u);
  s.reseed(4); rope(main, 30, 18);
  s.part(spline([[474, 1186], [470, 1164], [482, 1150], [500, 1144], [520, 1152], [528, 1166], [524, 1188], [500, 1194]], true, 2), mix(C.rust, C.tan, .3), { w: 1.6 }); for (const x of [484, 498, 512]) s.line([[x, 1156], [x + 1, 1182]], { w: .7 });
  s.reseed(5); ship([510, 498], 1.0, -.04, 1, 1);
  return s;
};
