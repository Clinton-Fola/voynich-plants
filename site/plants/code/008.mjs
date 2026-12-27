// Scalebane (invented).
//   roots      a stack of three flat tubers, each smaller than the one above, like a set of brass weights, with thin rootlets
//   stem       one thick upright stem with a stripe winding round it; at the top it throws out a single crossbeam, tipped to the left
//   leaves     long spears with a rippled edge and ochre blotches between the veins; four big at the base, two small and upright higher up
//   pans       from each end of the beam three threads hold a cupped leaf. The low one is heaped with seeds, the high one grows a red flower
//   flower     a blue three-tongued bloom standing on the middle of the beam like the pointer of a balance
//   colours    green, blue, brick red, ochre, tan
//   known by   the weighing scales; the uneven beam; the stack of weights
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const GREEN = mix(C.sap, C.olive, .2), COOL = mix(C.teal, C.sap, .3), PALE = mix(C.sap, '#d9d3b9', .42), STEM = mix(C.olive, C.sap, .45), BLUE = mix(C.indigo, C.ultra, .45), RED = '#b9442f', GOLD = mix(C.ochre, '#d9a441', .4);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2, UP = -H;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 88, title: 'Scalebane' });
  // ---- the weights
  s.reseed(1);
  for (const p of [[[470, 1210], [380, 1212], [330, 1200], [268, 1226]], [[480, 1222], [396, 1246], [370, 1240], [316, 1284]], [[510, 1272], [430, 1290], [410, 1330]], [[630, 1212], [722, 1206], [770, 1230], [836, 1218]], [[620, 1218], [700, 1246], [736, 1250], [776, 1292]], [[592, 1274], [668, 1290], [682, 1328]], [[550, 1325], [557, 1352], [545, 1388]]]) s.part(root(p, 9, 1), C.tan, { w: 1.1 });
  const weight = (y, rx, ry, col, seed) => { // a flattened tuber, ridged like a small gourd
    const x = 550 + (seed % 3 - 1) * 4;
    s.part(blob([x, y], rx, ry, { lumps: 7, lumpAmp: .035, squash: .06, seed }), col, { w: 1.7, paint: { angle: 0 } });
    for (let i = 1; i < 10; i++) { const u = i / 5 - 1 + s.rand(-.03, .03), yy = ry * Math.sqrt(1 - u * u) * .84; s.line(spline([[x + u * rx * .72, y - yy], [x + u * rx * 1.0, y], [x + u * rx * .74, y + yy]], false, 2), { w: .8 }); }
    s.hatch([[x - rx * .8, y + ry * .3], [x, y + ry * .42], [x + rx * .8, y + ry * .3]], ry * .4, { w: .6, gap: 8 });
  };
  weight(1315, 46, 21, mix(C.tan, C.rust, .4), 5); weight(1270, 78, 27, C.tan, 7); weight(1213, 118, 36, mix(C.tan, C.rust, .2), 12);

  // ---- leaves
  const spear = (pts, half, color, waves = 6) => {
    const mid = spline(pts, false, 2), L = mid.reduce((n, p, i) => i ? n + Math.hypot(p[0] - mid[i - 1][0], p[1] - mid[i - 1][1]) : 0, 0), ph = [s.rand(0, 3), s.rand(3, 6)];
    const wd = (t, k) => half * (t < .14 ? .1 + t * 1.1 : Math.pow(Math.sin(Math.PI * Math.pow((t - .08) / .92, .72)), .8)) * (1 + (t > .15 ? .13 : 0) * Math.sin(t * waves * 6.28 + ph[k]));
    const edge = (sd, k) => { const o = []; for (let i = 0; i <= 26; i++) { const t = i / 27, m = along(mid, t); o.push(go(m.p, m.a + sd * H, wd(t, k) + 1.5)); } return o; };
    const outline = spline([...edge(1, 0), mid.at(-1), ...edge(-1, 1).reverse()], true, 1.5);
    s.part({ outline, mid, angle: along(mid, .5).a }, color, { w: 1.6 });
    const n = 8; for (let i = 0; i < n; i++) for (const sd of [1, -1]) {
      const t = .2 + i * .68 / n, m = along(mid, t), w = wd(t + .05, sd > 0 ? 0 : 1) * .86, d = m.a + sd * .95, l = w / Math.sin(.95);
      s.line(spline([m.p, go(m.p, d + sd * .1, l * .5), go(go(m.p, d, l * .96), m.a, 5)], false, 2), { w: .8, noBreak: true });
      if (i < n - 1) { const m2 = along(mid, t + .055), c = go(m2.p, m2.a + sd * 1.0, wd(t + .08, sd > 0 ? 0 : 1) * .62), r = half * .105 * s.rand(.8, 1.25); const b = blob(c, r * 1.7, r, { rotA: m2.a + sd * .85, seed: s.sd() }); s.paint(b, GOLD, { wander: .8, dry: .4, wet: .3 }); s.outline(b, { w: .8 }); }
    }
  };
  const stem = tube([[552, 1190], [540, 980], [562, 760], [545, 560], [552, 372]], 38, 24);
  s.reseed(2);
  spear([[540, 1165], [430, 1010], [330, 925], [212, 905]], 56, COOL); spear([[560, 1165], [650, 1000], [760, 890], [900, 850]], 58, PALE);
  spear([[535, 1175], [400, 1120], [250, 1075], [78, 1130]], 62, GREEN, 7); spear([[565, 1175], [700, 1110], [850, 1050], [1030, 1092]], 64, COOL, 7);
  spear([along(stem.spine, .44).p, [490, 730], [420, 650], [410, 560]], 34, PALE, 5); spear([along(stem.spine, .5).p, [622, 690], [690, 610], [684, 512]], 33, GREEN, 5);

  // ---- the beam, with curled ends
  const LE = [196, 452], RE = [900, 316];
  const beam = tube([[205, 392], [172, 388], [156, 420], [186, 452], [270, 442], [400, 398], [550, 382], [700, 362], [830, 318], [912, 316], [942, 282], [920, 254], [892, 264]], 17, 15);

  // ---- a pan and its threads
  const pan = (from, c, rx, color, fill) => {
    const [x, y] = c, ry = rx * .17, rim = (a) => [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
    const threads = (as) => { for (const a of as) { const e = rim(a); s.part(tube([from, [lerp(from[0], e[0], .5) + (e[0] - x) * .05, lerp(from[1], e[1], .5)], e], 3.6, 3), mix(C.rust, C.ochre, .3), { w: .9 }); } };
    threads([-H + .25]);
    const lip = []; for (let i = 0; i < 24; i++) lip.push(rim(i / 24 * Math.PI * 2)); s.part(spline(lip, true, 2), shade(color, .3), { w: 1.4 });
    fill();
    const d = rx * .62, front = []; for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI, p = rim(a); front.push([p[0], p[1] + (i % 2 ? 5 : -3)]); }
    s.part(spline([...front, [x + rx * .86, y + d * .42], [x + rx * .5, y + d * .84], [x + rx * .13, y + d * 1.02], [x + 3, y + d * 1.32], [x - rx * .1, y + d * 1.03], [x - rx * .52, y + d * .82], [x - rx * .87, y + d * .4]], true, 1.5), color, { w: 1.7, paint: { angle: H } });
    for (let i = 1; i < 8; i++) { const u = i / 4 - 1; s.line(spline([[x + u * 6, y + d * 1.06], [x + u * rx * .62, y + d * .66], [x + u * rx * .93, y + ry * Math.sqrt(1 - u * u * .85) + 9]], false, 2), { w: .8, noBreak: true }); }
    for (let i = 0; i < 7; i++) { const u = (i + .5) / 3.5 - 1; s.line(spline([[x + u * rx * .66, y + d * .6], [x + (u + .06) * rx * .72, y + d * .46], [x + (u + .1) * rx * .8, y + d * .44]], false, 2), { w: .6, noBreak: true }); }
    threads([Math.PI - .12, .12]);
    for (const a of [Math.PI - .12, .12]) s.part(blob(rim(a), 6.5, 5.5, { seed: s.sd() }), GOLD, { w: 1.1 });
  };
  s.reseed(3);
  pan(LE, [190, 750], 138, GREEN, () => {
    for (const [n, y] of [[7, 742], [7, 728], [6, 706], [5, 684], [3, 663], [2, 645]]) for (let i = 0; i < n; i++) {
      const c = [190 + (i - (n - 1) / 2) * 32 + s.rand(-4, 4), y + s.rand(-4, 4)], r = s.rand(17, 20), b = blob(c, r, r * .9, { seed: s.sd(), rotA: s.rand(0, 3) });
      s.part(b, mix(RED, '#5b2c24', s.rand(.05, .6)), { w: 1.4 }); s.dots([[c[0] + 4, c[1] + 3]], { r: 3.6, color: '#e9c98a', op: 1 }); s.line(spline([go(c, 2.4, r * .65), go(c, 3.4, r * .72), go(c, 4.2, r * .62)], false, 1), { w: .8, noBreak: true });
    }
  });
  pan(RE, [902, 596], 128, COOL, () => {
    const st = tube([[902, 640], [896, 556], [906, 512]], 8, 6);
    for (const [a, l] of [[UP - .95, 82], [UP + 1.0, 78]]) { const b = [901, 590], e = go(b, a, l), m = go(go(b, a, l * .5), a + H, 0), k = 15; s.part({ outline: spline([b, go(m, a - H, k), e, go(m, a + H, k)], true, 1.5), mid: [b, m, e], angle: a }, PALE, { w: 1.3 }); }
    s.part(st, STEM, { w: 1.3 });
    const c = [906, 492]; for (const [a, l, w] of [[UP - 1.25, 60, .3], [UP + 1.3, 60, .3], [UP - .62, 68, .32], [UP + .66, 66, .32], [UP, 72, .33]]) {
      const base = go(c, H, 14); s.part(spline([base, go(base, a - w * 1.15, l * .55), go(base, a - w * .75, l * .95), go(base, a - .05, l * .9), go(base, a + w * .7, l * .98), go(base, a + w * 1.1, l * .56)], true, 1.5), a === UP ? shade(RED, .12) : RED, { w: 1.4, rib: false, paint: { angle: a } });
      for (const o of [-.15, 0, .15]) s.line([go(base, a + o, l * .3), go(base, a + o * 1.1, l * .74)], { w: .6, noBreak: true }); }
    s.part(spline([[892, 506], [890, 490], [899, 496], [906, 484], [913, 496], [922, 489], [919, 506], [906, 515]], true, 1), GREEN, { w: 1.2 });
  });

  // ---- the blue pointer
  s.reseed(4);
  const F = [552, 322];
  const lines = (list, col) => { for (const l of list) s.line(spline(l, false, 2), { w: .8, noBreak: true, color: shade(col, -.5) }); };
  for (const f of [-1, 1]) { const q = (x, y) => [F[0] + x * f * (f < 0 ? 1.05 : .97), F[1] + y + (f > 0 ? 5 : 0)];
    s.part(spline([q(-6, 6), q(14, -52), q(50, -104), q(98, -122), q(140, -96), q(150, -48), q(130, -14), q(108, -12), q(112, -34), q(104, -58), q(82, -58), q(56, -28), q(30, 8)], true, 2), f < 0 ? BLUE : shade(BLUE, .12), { w: 1.8, rib: false, paint: { wet: .5 } });
    lines([[q(12, -8), q(32, -56), q(66, -92), q(104, -98), q(130, -66), q(126, -30)], [q(18, -4), q(42, -48), q(76, -76), q(106, -78), q(118, -54)], [q(8, -14), q(26, -62), q(56, -98), q(86, -110)]], BLUE); }
  const mid = [[552, 330], [522, 270], [500, 206], [512, 150], [536, 112], [556, 62], [572, 112], [596, 152], [606, 208], [584, 270]];
  s.part(spline(mid, true, 2), shade(BLUE, .06), { w: 1.8, paint: { angle: UP, wet: .5 } });
  s.paint(spline([[552, 318], [533, 262], [536, 206], [554, 150], [571, 206], [574, 262]], true, 2), GOLD, { angle: UP, wander: 2 });
  lines([[[553, 310], [551, 200], [556, 92]], [[545, 300], [520, 224], [528, 160], [546, 118]], [[561, 300], [588, 224], [580, 160], [564, 116]], [[541, 288], [511, 216], [518, 170]], [[566, 290], [597, 216], [589, 172]]], BLUE);
  for (let i = 0; i < 6; i++) s.dots([[553 + (i % 2 ? 7 : -7), 292 - i * 19]], { r: 3, color: RED, op: 1 });
  s.part(tube([[552, 385], [552, 330]], 26, 30), STEM);
  s.part(blob([552, 330], 38, 15, { seed: 9 }), GOLD, { w: 1.6 }); s.line(spline([[522, 330], [552, 337], [582, 329]], false, 2), { w: .9 });

  // ---- stem, beam and the knot where they meet
  s.part(stem, STEM); for (let i = 0; i < 15; i++) { const t = .04 + i * .061, a = along(stem.spine, t), b = along(stem.spine, t + .034), w = 19 - t * 7; s.paint(spline([go(a.p, 0, -w + 1), go(b.p, 0, w - 1), go(b.p, 0, w - 1).map((v, k) => v + (k ? 11 : 0)), go(a.p, 0, -w + 1).map((v, k) => v + (k ? 11 : 0))], true, 2), C.rust, { wander: .8, inset: .5 }); s.line([go(a.p, 0, -w), go(b.p, 0, w)], { w: .9, noBreak: true }); }
  s.part(beam, STEM); s.hatch(beam.spine, 5, { w: .7, gap: 9 });
  const knot = blob([552, 380], 40, 30, { seed: 4 }); s.part(knot, mix(STEM, C.ochre, .35)); for (const r of [.68, .38]) s.line(spline(blob([552, 381], 40 * r, 30 * r, { seed: 6 }), true, 2), { w: .9 });
  for (const [x, y, a] of [[204, 391, .15], [893, 265, 2.75]]) { const c = go([x, y], a, 13); s.part(blob(c, 19, 13, { rotA: a, seed: s.sd() }), RED, { w: 1.4 }); s.line(spline([go(c, a, -13), go(c, a - H, 4), go(c, a, 15)], false, 2), { w: .8, noBreak: true }); s.part(blob([x, y], 6, 10, { rotA: a, seed: 3 }), GREEN, { w: 1.1 }); }
  for (const e of [LE, RE]) s.part(blob([e[0], e[1] + 2], 12, 11, { seed: s.sd() }), GOLD, { w: 1.3 });
  // sheaths at the base
  for (const [x, a, l] of [[528, UP - .4, 56], [578, UP + .42, 54], [552, UP + .04, 72]]) { const b = [x, 1194]; s.part(spline([go(b, Math.PI, 20), go(go(b, a, l * .5), a - H, 20), go(b, a, l), go(go(b, a, l * .5), a + H, 20), go(b, 0, 20), [x, 1202]], true, 1.5), mix(C.tan, C.olive, x === 552 ? .25 : .5), { w: 1.4, paint: { angle: a } }); for (const o of [-7, 0, 7]) s.line([[x + o, 1192], go([x + o * .5, 1194], a, l * .7)], { w: .6, noBreak: true }); }
  return s;
};
