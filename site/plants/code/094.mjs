// Choirwort (invented)
//   roots   a bronze bell, cracked, with a clapper root and rootlets hanging from its mouth
//   stem    one straight stalk that divides into seven, standing in two rows like a choir
//   leaves  open books: green covers outside, a pale inner face ruled with red lines and black square notes; young ones shut
//   flower  a blue three-pointed bonnet round an open mouth: red lips, a row of cream stamens for teeth, a tongue; a pleated ruff below
//   song    from each mouth in the back row a thread runs up, strung with square black seeds
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const BLUE = '#43668f', RED = '#b23c30', DARK = '#3a1c22', PINK = '#cf8272', PAGE = '#ecdfb8', BRONZE = '#b98a3e', GREEN = mix(C.sap, C.olive, .25), TEAL = mix(C.teal, C.sap, .35), STEM = mix(C.sap, C.olive, .45), INK = '#2b211c';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 94, title: 'Choirwort' });
  const frame = (p, tilt, k) => (x, y) => go(go(p, tilt, x * k), tilt + Math.PI / 2, y * k); // y down, then turned by tilt

  // an open book of a leaf. p = the foot of its spine, where the stalk joins
  const book = (p, tilt, k, color, seed) => {
    s.reseed(seed); const f = frame(p, tilt, k), lift = [s.rand(.9, 1.15), s.rand(.9, 1.15)];
    // the green cover behind, pointed like a leaf at the outer corners
    s.part(spline([f(0, 12), f(40, -4), f(92, 4), f(142, 10), f(136, -40), f(140, -92), f(156, -140), f(96, -146), f(44, -150), f(12, -142), f(0, -128), f(-12, -142), f(-46, -152), f(-98, -148), f(-154, -138), f(-141, -90), f(-137, -40), f(-144, 12), f(-92, 6), f(-40, -4)], true, 2), color, { w: 1.8, rib: false, paint: { angle: tilt + .5, wet: .5 } });
    for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { s.line([f(e * 128, -8 - i * 21), f(e * 137, -10 - i * 23)], { w: .7, noBreak: true }); }
    for (const e of [-1, 1]) {
      const L = lift[e > 0 ? 1 : 0], top = (u) => -128 - 20 * L * Math.sin(Math.PI * Math.min(1, u * 1.15)) + 6 * u, bot = (u) => 2 - 17 * L * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 2 * u, W = 127;
      const at = (u, v) => f(e * u * W, lerp(top(u), bot(u), v)), us = [0, .15, .35, .55, .78, 1];
      const page = [...us.map((u) => at(u, 0)), at(1.015, .5), ...[...us].reverse().map((u) => at(u, 1))];
      const o = []; const t = spline(us.map((u) => at(u, 0)), false, 2), b = spline([...us].reverse().map((u) => at(u, 1)), false, 2); o.push(...t, at(1.02, .5), ...b);
      s.part(o, PAGE, { w: 1.5, rib: false, paper: '#fbf4de', paint: { angle: tilt, wet: .35, streak: .6 } });
      for (const d of [.035, .065]) s.line(spline(us.slice(1).map((u) => at(u, 1 - d)), false, 2), { w: .6, noBreak: true }); // page edges
      // four staves of red lines, and the notes on them
      for (let r = 0; r < 3; r++) { const v0 = .12 + r * .285;
        for (let q = 0; q < 4; q++) s.line(spline([.1, .3, .5, .7, .92].map((u) => at(u, v0 + q * .046)), false, 2), { w: .8, noBreak: true, color: RED, wob: .3 });
        s.at(s.z + 1);
        let u = .17; while (u < .88) { const q = Math.floor(s.rand(0, 7)) / 2, [x, y] = at(u, v0 + q * .046), g = frame([x, y], tilt, k); const m = [g(-3.6, -3.4), g(3.6, -3.6), g(3.8, 3.4), g(-3.4, 3.6)]; s.paint(m, INK, { inset: 0, wander: .3, wet: 0, streak: 0, dry: 0 }); s.outline(m, { w: 1.2 }); if (s.rand(0, 1) < .3) s.line([g(3.6, 0), g(3.6, 15)], { w: 1, noBreak: true }); u += s.rand(.09, .17); }
      }
      if (e < 0) { const c = at(.86, .16); const g = frame(c, tilt, k); s.at(s.z + 1); s.part([g(-11, -11), g(11, -11), g(11, 11), g(-11, 11)], BLUE, { w: 1 }); s.at(s.z + 1); s.line(spline([g(-6, 6), g(-5, -5), g(3, -6), g(5, 0), g(-1, 1)], false, 1), { w: 1.4, noBreak: true, color: '#efe0b0' }); }
    }
    s.line([f(0, 4), f(0, -60), f(0, -127)], { w: 1.6, noBreak: true });
    s.part(spline([f(-3, -70), f(-6, 0), f(-9, 40), f(-3, 34), f(3, 41), f(5, 0), f(3, -70)], true, 2), RED, { w: 1.1, rib: false }); // a ribbon marker
  };
  // a young leaf, still shut
  const shut = (p, a, k, color) => { const f = frame(p, a - UP, k); s.part(spline([f(0, 4), f(24, -4), f(30, -50), f(25, -98), f(4, -112), f(-13, -100), f(-15, -50), f(-12, -4)], true, 2), color, { w: 1.6, rib: false }); s.line(spline([f(-4, -2), f(-6, -50), f(-3, -102)], false, 2), { w: 1, noBreak: true }); for (const y of [-24, -72]) s.line(spline([f(-13, y), f(8, y + 3), f(28, y)], false, 2), { w: 2, noBreak: true }); s.part(blob(f(29, -48), 6 * k, 8 * k, { seed: 4 }), BRONZE, { w: 1.1 }); };

  // a singer. p = top of its stalk; open and wide shape the mouth
  const singer = (p, tilt, k, open, wide, seed) => {
    s.reseed(seed); const f = frame(p, tilt, k), c = f(0, -72), j = () => s.rand(-4, 4);
    // lappets of the bonnet behind, then the bonnet with three points
    for (const e of [-1, 1]) { const l = s.rand(.9, 1.1); s.part(spline([f(e * 40, -52), f(e * 66, -42), f(e * 82 * l, -14), f(e * 92 * l, 4), f(e * 66, 2), f(e * 46, -18)], true, 2), shade(BLUE, .18), { w: 1.4, rib: false }); s.line(spline([f(e * 48, -40), f(e * 64, -22), f(e * 80, -3)], false, 2), { w: .7, noBreak: true }); }
    s.part(spline([f(-20, -10), f(-50, -30), f(-62, -66), f(-60 + j(), -104), f(-74 + j(), -146 + j()), f(-40, -128), f(-22, -138), f(j(), -178 + j()), f(20, -138), f(42, -127), f(76 + j(), -144 + j()), f(60 + j(), -102), f(62, -64), f(50, -29), f(20, -10)], true, 2), BLUE, { w: 1.8, rib: false, paint: { angle: tilt + UP, wet: .55 } });
    for (const [x0, y0, x1, y1] of [[-50, -100, -66, -136], [-36, -112, -44, -124], [-12, -122, -8, -150], [0, -122, 0, -166], [12, -122, 8, -150], [36, -112, 45, -123], [50, -100, 68, -134]]) s.line(spline([f(x0 * .9, y0 + 6), f((x0 + x1) / 2, (y0 + y1) / 2), f(x1, y1)], false, 2), { w: .8, noBreak: true });
    // pale throat round the lips
    s.part(blob(c, 46 * k, 50 * k, { rotA: tilt, seed: s.sd() }), '#e6cfa0', { w: 1.3, paper: '#fbf1d8' });
    for (let i = 0; i < 22; i++) { const u = i / 22 * Math.PI * 2; s.line([f(Math.cos(u) * 45, -72 + Math.sin(u) * 49), f(Math.cos(u) * 39, -72 + Math.sin(u) * 42)], { w: .7, noBreak: true }); }
    // lips: a bowed upper and a full lower, then the dark of the mouth
    const w = 30 * wide, h = 30 * open, m = (x, y) => f(x, -72 + y);
    s.part(spline([m(-w - 5, 2), m(-w * .6, -h * .75 - 7), m(-w * .22, -h - 11), m(0, -h - 5), m(w * .22, -h - 11), m(w * .6, -h * .75 - 7), m(w + 5, 1), m(w * .7, h * .75 + 8), m(0, h + 13), m(-w * .7, h * .75 + 8)], true, 2), RED, { w: 1.5, paint: { wet: .5 } });
    const hole = spline([m(-w + 5, 1), m(-w * .55, -h * .72), m(0, -h + 2), m(w * .55, -h * .72), m(w - 5, 0), m(w * .55, h * .7), m(0, h), m(-w * .55, h * .7)], true, 2);
    s.part(hole, DARK, { w: 1.4 });
    for (const x of [-.5, 0, .5]) s.line([m(x * w * 1.1, h + 9 - Math.abs(x) * 9), m(x * w * 1.05, h + 4 - Math.abs(x) * 9)], { w: .7, noBreak: true });
    s.part(spline([m(-w * .48, h * .62), m(-w * .3, h * .22), m(0, h * .32), m(w * .3, h * .2), m(w * .48, h * .6), m(0, h * .95)], true, 2), PINK, { w: 1.1 }); s.line([m(0, h * .4), m(0, h * .8)], { w: .7, noBreak: true });
    for (let i = -2; i <= 2; i++) { const x = i * w * .22, y = -h * (1 - .055 * i * i) + 2.5, z = w * .1; s.part(spline([m(x - z, y), m(x + z, y), m(x + z * .9, y + 8), m(x, y + 10), m(x - z * .9, y + 8)], true, 1), '#efe3bf', { w: .9, paper: '#fffaf0' }); }
    // the pleated ruff
    const R = []; const n = 9; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, x = u * 54; R.push(f(x, -8 + 10 * (1 - u * u) + (i % 2 ? 11 : 0)), ); }
    const topE = []; for (let i = 0; i <= 6; i++) { const u = 1 - i / 3; topE.push(f(u * 40, -26 + 9 * (1 - u * u))); }
    s.part(spline([...R, ...topE], true, 1.5), '#e9dfc0', { w: 1.5, paper: '#fffaf0', rib: false, paint: { wet: .4, streak: .5 } });
    for (let i = 1; i < n; i++) { const u = i / n * 2 - 1; s.line([f(u * 40, -24 + 9 * (1 - u * u)), f(u * 54, -9 + 10 * (1 - u * u) + (i % 2 ? 9 : 0))], { w: .9, noBreak: true }); }
    s.part(blob(f(0, 8), 12 * k, 9 * k, { seed: 3 }), GREEN, { w: 1.2 });
    return m(0, h * .1);
  };
  const song = (from, pts, seed) => { s.reseed(seed); const l = spline([from, ...pts], false, 2); s.at(s.z + 1); s.line(l, { w: 1.7, noBreak: true, color: '#7a3b2c', wob: .3 });
    for (let u = .34; u <= 1; u += .165) { const q = along(l, Math.min(.998, u)), z = 7.5, a = q.a, up = s.rand(0, 1) < .5; s.at(s.z + 1); const c = q.p, m = [go(go(c, a, -z), a + 1.57, -z), go(go(c, a, z), a + 1.57, -z), go(go(c, a, z), a + 1.57, z), go(go(c, a, -z), a + 1.57, z)]; s.part(m, INK, { w: 1.6, paint: { wet: 0 } }); if (up) s.line([m[2], go(m[2], a + 1.57, 14)], { w: 1.4, noBreak: true }); } };

  // ---- rootlets, clapper, bell
  s.reseed(3);
  for (const [x0, x1, x2, y] of [[420, 380, 300, 1352], [440, 410, 385, 1374], [470, 452, 440, 1362], [535, 556, 562, 1372], [560, 594, 625, 1366], [585, 640, 712, 1346]]) s.part(root([[x0, 1282], [x1, 1318], [(x1 + x2) / 2 + 8, 1338], [x2, y]], 11, 1), C.tan, { w: 1.2 });
  s.part(root([[500, 1280], [498, 1315], [502, 1345]], 14, 8), C.tan, { w: 1.3 }); s.part(blob([502, 1351], 20, 19, { seed: 7 }), mix(C.tan, C.rust, .4), { w: 1.5 }); s.hatch([[488, 1351], [516, 1351]], 9, { w: .7, gap: 6 });
  { const b = [[462, 1122], [446, 1140], [436, 1180], [424, 1228], [398, 1268], [372, 1290], [420, 1305], [500, 1311], [582, 1304], [630, 1288], [602, 1266], [578, 1226], [566, 1180], [556, 1140], [540, 1122], [500, 1114]];
    s.part(spline(b, true, 2), BRONZE, { w: 2, paint: { angle: UP, wet: .6, streak: 1.3 } });
    const half = (y) => y < 1180 ? lerp(54, 65, (y - 1140) / 40) : y < 1228 ? lerp(65, 77, (y - 1180) / 48) : lerp(77, 103, (y - 1228) / 40);
    for (const y of [1150, 1158, 1214, 1222, 1258]) s.line(spline([[500 - half(y), y], [500, y + 10], [501 + half(y), y]], false, 3), { w: 1.2, noBreak: true });
    s.line(spline([[384, 1284], [430, 1291], [500, 1296], [572, 1291], [618, 1283]], false, 3), { w: 1.1, noBreak: true });
    for (let i = -3; i <= 3; i++) { const c = [500 + i * 17, 1190 - Math.abs(i) * 1.5]; s.outline([[c[0], c[1] - 11], [c[0] + 7, c[1]], [c[0], c[1] + 11], [c[0] - 7, c[1]]], { w: 1 }); s.dots([c], { r: 1.6 }); }
    s.line([[560, 1300], [548, 1274], [556, 1256], [543, 1238]], { w: 1.8, noBreak: true }); s.hatch([[420, 1240], [580, 1240]], 7, { w: .5, gap: 9 }); }

  // ---- stalks, worked out first
  const main = tube([[500, 1130], [494, 1000], [506, 880], [500, 770]], 28, 22);
  const seats = [ // x, y of the top of the stalk, tilt, size, mouth open, mouth wide
    [170, 420, -.26, .84, 1.05, .8], [372, 338, -.1, .84, .6, 1.05], [610, 300, .07, .84, 1.15, .72], [836, 470, .26, .84, .8, .95],
    [282, 620, -.16, 1, .75, 1.1], [500, 545, .02, 1.06, 1.12, .92], [712, 648, .17, .96, .98, .78]];
  const stalkTo = ([x, y, t], i) => { const d = x - 500; return tube([[500 + d * .02, 800], [500 + d * .3, 770 - (i > 3 ? 20 : 40)], [500 + d * .82, y + (i > 3 ? 90 : 170)], go([x, y], t + Math.PI / 2, 4)], 14, 9); };

  // ---- the back row, sung threads, then the front row
  const st = seats.map(stalkTo);
  for (const i of [0, 3, 1, 2]) { s.part(st[i], STEM, { w: 1.5 }); s.hatch(st[i].spine, 3, { w: .6, gap: 11 }); }
  const mouths = {}; for (const i of [0, 3, 1, 2]) { const [x, y, t, k, o, w] = seats[i]; mouths[i] = singer([x, y], t, k, o, w, 20 + i); }
  for (const i of [4, 6, 5]) { s.part(st[i], STEM, { w: 1.6 }); s.hatch(st[i].spine, 4, { w: .6, gap: 11 }); }
  for (const i of [4, 6, 5]) { const [x, y, t, k, o, w] = seats[i]; mouths[i] = singer([x, y], t, k, o, w, 20 + i); }

  // ---- books
  const sp = (u) => along(main.spine, u).p;
  const hold = (u, p, bow) => { const a = sp(u); s.part(tube([a, [lerp(a[0], p[0], .55), lerp(a[1], p[1], .5) + bow], p], 13, 8), STEM, { w: 1.5 }); };
  hold(.75, [205, 838], 34); book([205, 838], -.26, .88, TEAL, 41);
  hold(.68, [806, 884], 34); book([806, 884], .2, .94, GREEN, 42);
  hold(.24, [262, 1096], 26); book([262, 1096], -.12, 1.12, GREEN, 43);
  hold(.22, [738, 1112], 22); book([738, 1112], .1, .98, TEAL, 44);
  hold(.55, [430, 925], 12); shut([430, 925], UP - .3, .62, TEAL); hold(.62, [566, 902], 12); shut([566, 902], UP + .26, .7, GREEN);
  s.part(main, STEM, { w: 1.8 }); s.hatch(main.spine, 9, { w: .7, gap: 8 });
  s.part(blob([500, 785], 24, 17, { seed: 5, lumps: 5, lumpAmp: .08 }), STEM, { w: 1.5 }); s.hatch([[484, 785], [516, 785]], 8, { w: .6, gap: 6 });
  s.part(tube([[474, 1128], [478, 1100], [500, 1090], [524, 1100], [527, 1128]], 11, 11), BRONZE, { w: 1.5 });

  s.part(blob([500, 1128], 27, 9, { seed: 6 }), BRONZE, { w: 1.4 });

  // ---- song
  song(mouths[0], [[110, 300], [62, 215], [105, 140], [70, 60]], 61); song(mouths[1], [[338, 180], [285, 140], [312, 72], [225, 66]], 62);
  song(mouths[2], [[650, 150], [600, 90], [665, 50], [745, 62]], 63); song(mouths[3], [[915, 340], [890, 245], [948, 175], [915, 95]], 64);
  return s;
};
