// Turnkey (made up)
//   root      a heart-shaped padlock with a keyhole, ringed with rivets, small roots creeping from its edges
//   stem      the lock's shackle; smooth stalks rise from the top of the arch, one of them bowing over
//   leaves    cut square along both edges, like the bit of a key, each to its own pattern
//   flower    a round window: four lobes in a ring, small pointed petals between, a keyhole in the middle
//   fruit     keys. They hang from the bowed stalk, green at the end and gold when ripe
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, T = Math.PI * 2;
const GREEN = mix(C.sap, C.olive, .25), BLUEG = mix(C.teal, C.sap, .35), LIGHT = mix(GREEN, '#d3c78f', .4), GOLD = '#cf9d38', RUST = '#a94f30', IRON = '#8f6f50', BLUE = mix(C.indigo, C.ultra, .5), DARK = '#2c2023', STEM = mix(C.sap, C.olive, .5);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1080, h: 1420, seed: 34, title: 'Turnkey' });
  const main = tube([[468, 990], [520, 860], [500, 680], [512, 480], [590, 300], [730, 212], [870, 240], [948, 340]], 24, 7);
  const left = tube([[436, 992], [372, 870], [300, 730], [262, 580], [268, 430]], 17, 11);
  const right = tube([along(main.spine, .2).p, [600, 800], [690, 770], [760, 705]], 13, 9);

  // ---- roots, then the lock
  s.reseed(1);
  const O = [452, 1200];
  for (const [p, w] of [[[[380, 1180], [300, 1190], [240, 1170], [170, 1196]], 14], [[[390, 1240], [320, 1276], [262, 1270], [214, 1312]], 14], [[[430, 1290], [390, 1336], [392, 1376]], 11], [[[520, 1180], [610, 1196], [680, 1174], [748, 1204]], 14], [[[510, 1240], [590, 1280], [650, 1282], [694, 1326]], 14], [[[474, 1290], [520, 1330], [516, 1376]], 11], [[[452, 1290], [448, 1350], [456, 1400]], 13]]) {
    const r = s.part(root(p, w, 1), IRON, { w: 1.3 });
    for (const [q, k] of [[.5, .8], [.68, -.8], [.82, .7]]) { const c = along(r.spine, q); s.line(spline([c.p, go(c.p, c.a + k, 15), go(c.p, c.a + k * 1.4, 36)], false, 3), { w: .8, noBreak: true }); }
  }
  // stalks rise from the back of the shackle
  const stalkLines = (st, w0, w1) => { for (const k of [-.2, .22]) s.line(st.spine.filter((_, i) => i % 12 === 0).map((p, i, a) => { const o = a[Math.max(0, i - 1)], q = a[Math.min(a.length - 1, i + 1)]; return go(p, Math.atan2(q[1] - o[1], q[0] - o[0]) + 1.57, k * lerp(w0, w1, i / a.length)); }), { w: .6 }); };
  const heart = (k) => spline([[0, -84], [38, -112], [92, -104], [122, -58], [112, 6], [66, 70], [0, 118], [-66, 72], [-114, 6], [-120, -58], [-90, -106], [-38, -112]].map(([x, y]) => [O[0] + x * k, O[1] + y * k]), true, 3);
  const shackle = tube([[392, 1130], [388, 1064], [410, 1012], [454, 990], [498, 1012], [518, 1064], [514, 1130]], 30, 30);

  // ---- a key. a is the way it hangs
  const key = (p, a, L, col, sd = 1) => {
    const at = (x, y) => go(go(p, a, y * L), a - Math.PI / 2, x * L * sd), R = .115, c = [0, .15];
    const quat = (r, d, n = 40) => Array.from({ length: n }, (_, i) => { const th = i / n * T + T / 8, f = d + (r - d) * Math.pow(Math.abs(Math.cos(2 * (th - 0))), .55); return at(c[0] + Math.cos(th) * f, c[1] + Math.sin(th) * f); });
    // shank and bit in one outline
    s.part([at(-.021, .25), at(-.019, .97), at(-.012, 1), at(.012, 1), at(.02, .965), at(.075, .965), at(.075, .925), at(.13, .925), at(.13, .965), at(.175, .96), at(.175, .895), at(.11, .893), at(.11, .868), at(.175, .866), at(.175, .8), at(.13, .798), at(.13, .83), at(.075, .83), at(.075, .795), at(.02, .795), at(.021, .25)], col, { w: 1.6, paint: { angle: a, inset: .8, wander: 1.4 } });
    s.line([at(-.006, .33), at(-.004, .93)], { w: .7, noBreak: true }); s.line([at(.045, .815), at(.045, .945)], { w: .7, noBreak: true }); for (const y of [.8, .96]) s.line([at(-.018, y), at(.02, y)], { w: .7, noBreak: true });
    s.part(spline(quat(R * 1.32, R * .98), true, 1.5), col, { w: 1.7, paint: { angle: a } });
    s.at(s.z + 1); for (const th of [0, 1, 2, 3]) { const q = th * T / 4, h = at(c[0] + Math.cos(q) * R * .72, c[1] + Math.sin(q) * R * .72), hole = blob(h, L * .04, L * .036, { seed: s.sd() }); s.paperFill(hole); s.outline(hole, { w: 1.2 }); }
    s.dots([at(...c)], { r: 2.4, op: 1 });
    for (const [y, w, h] of [[.285, .043, .014], [.325, .033, .011]]) s.part(spline([at(-w, y - h), at(0, y - h * 1.3), at(w, y - h), at(w * 1.1, y + h), at(0, y + h * 1.3), at(-w * 1.1, y + h)], true, 2), shade(col, -.12), { w: 1.2 });
    s.part(spline([at(-.028, -.012), at(-.05, .03), at(-.018, .022), at(0, .05), at(.018, .022), at(.05, .03), at(.028, -.012)], true, 2), GREEN, { w: 1.2 });
  };
  const hang = (t, dx, dy, a, L, col, sd) => { const o = along(main.spine, t).p, e = [o[0] + dx, o[1] + dy]; s.part(tube([o, [o[0] + dx * .35, o[1] + dy * .5], e], 7, 5), STEM, { w: 1.2 }); key(e, a, L, col, sd); };
  s.reseed(2);
  hang(.615, 22, 56, 1.6, 252, GOLD, -1);
  hang(.712, 4, 44, 1.53, 306, mix(GOLD, RUST, .3), -1);
  hang(.818, 6, 48, 1.6, 292, GOLD, 1);
  hang(.908, 2, 40, 1.5, 232, mix(GOLD, LIGHT, .55), -1);
  hang(1, 3, 7, 1.42, 185, LIGHT, 1);

  // ---- leaves with square-cut edges
  const ward = (o, a, L, bend, cutsA, cutsB, col, W = .17) => {
    const mid = spline([o, go(o, a, L * .35), go(go(o, a, L * .35), a + bend * .6, L * .33), go(go(go(o, a, L * .35), a + bend * .6, L * .33), a + bend * 1.2, L * .32)], false, 3), P = (t, d) => { const q = along(mid, t); return go(q.p, q.a + Math.PI / 2, d); };
    const nerves = [], side = (cuts, sd) => { const n = cuts.length, st = .62 / n, pts = [P(0, 3 * sd), P(.17, 4 * sd)], e = (t) => L * W * (.72 + .5 * Math.sin(Math.PI * t));
      cuts.forEach((c, i) => { const t = .2 + i * st, w = e(t) * c * s.rand(.94, 1.06); pts.push(P(t + s.rand(0, .008), w * sd), P(t + st * .5, w * 1.03 * sd), P(t + st * s.rand(.95, .99), w * sd)); nerves.push([P(t + st * .1, 0), P(t + st * .45, w * .5 * sd), P(t + st * .55, w * .9 * sd)]); });
      const w = e(.84) * .95; pts.push(P(.835, w * sd), P(.9, w * .97 * sd), P(.955, w * .66 * sd)); nerves.push([P(.85, 0), P(.885, w * .4 * sd), P(.9, w * .8 * sd)]); return pts; };
    const outline = [...side(cutsA, 1), P(1, 0), ...side(cutsB, -1).reverse()];
    s.part({ outline, mid, angle: along(mid, .5).a }, col, { w: 1.6, rib: false, paint: { inset: 1, wander: 1.6 } });
    for (const n of nerves) s.line(spline(n, false, 3), { w: .8, noBreak: true });
    s.part(tube(mid.slice(0, Math.floor(mid.length * .95)).filter((_, i) => i % 14 === 0), 8, 1.6), LIGHT, { w: .9 });
  };
  s.reseed(3);
  const A = (st, t) => along(st.spine, t).p;
  ward(A(left, .28), Math.PI - .02, 255, -.35, [1, .4, .85, .3, 1], [.5, 1, .3, 1], BLUEG);
  ward(A(left, .5), -.62, 175, .3, [.9, .35, 1, .45], [1, .4, .9], GREEN);
  ward(A(left, .64), Math.PI + .28, 190, -.4, [1, .35, 1, .5], [.4, 1, .4, .9], GREEN);
  ward(A(main, .1), .3, 330, .2, [1, .35, .75, 1, .4], [.4, 1, .35, .9, .5], GREEN, .15);
  ward(A(main, .385), Math.PI + .4, 185, -.3, [.5, 1, .4, 1], [1, .35, .85, .4], LIGHT);
  ward(A(right, .5), .42, 235, -.25, [1, .4, 1, .4], [.4, 1, .5], BLUEG);

  // the bud, still shut, off the main stalk
  s.reseed(6);
  { const o = A(right, .42), st = s.part(tube([o, [o[0] + 12, o[1] - 36], [o[0] + 4, o[1] - 76]], 8, 6), STEM, { w: 1.3 }), p = st.spine.at(-1), at = (x, y) => [p[0] + x, p[1] - y];
    for (const sd of [-1, 1]) s.part(spline([at(0, 6), at(sd * 26, 14), at(sd * 32, 42), at(sd * 12, 66), at(0, 50)], true, 3), BLUE, { w: 1.4 });
    s.part(spline([at(0, 4), at(18, 18), at(17, 48), at(0, 76), at(-17, 48), at(-18, 18)], true, 3), mix(BLUE, '#a9bcc0', .3), { w: 1.4 }); for (const x of [-7, 0, 7]) s.line([at(x * .6, 18), at(x, 54)], { w: .7, noBreak: true });
    s.part(spline([at(-6, -4), at(-24, 10), at(-16, 26), at(-8, 14), at(0, 30), at(8, 14), at(17, 26), at(24, 10), at(6, -4)], true, 2), RUST, { w: 1.2 }); }

  // ---- stalks over their joins
  s.reseed(4);
  s.part(right, STEM, { w: 1.5 }); stalkLines(right, 13, 9);
  s.part(left, STEM, { w: 1.6 }); stalkLines(left, 17, 11);
  s.part(main, STEM, { w: 1.8 }); stalkLines(main, 24, 8);
  s.part(shackle, '#8d7b5c', { w: 1.9 }); { const sp = shackle.spine; s.line(sp.filter((_, i) => i % 10 === 0).map((p, i, a) => { const o = a[Math.max(0, i - 1)], q = a[Math.min(a.length - 1, i + 1)]; return go(p, Math.atan2(q[1] - o[1], q[0] - o[0]) + 1.57, 6); }), { w: .8 }); s.hatch(sp, 13, { w: .7, gap: 9 }); }

  s.part(heart(1), IRON, { w: 2.1, paint: { angle: .4, wet: .6 } });
  s.at(s.z + 1);
  s.line(heart(.84).concat([heart(.84)[0]]), { w: 1.2 });
  { const h = heart(.92), n = 22; for (let i = 0; i < n; i++) s.dots([h[Math.floor(i / n * h.length)]], { r: 3, op: 1 }); }
  // plate and keyhole, scrolls either side
  s.part(spline([[0, -66], [30, -52], [36, -16], [26, 24], [0, 64], [-26, 24], [-36, -16], [-30, -52]].map(([x, y]) => [O[0] + x, O[1] + y]), true, 3), GOLD, { w: 1.6 });
  { const c = [O[0], O[1] - 22], ring = []; for (let i = 0; i <= 16; i++) { const th = 2.05 + i / 16 * (T - .96); ring.push(go(c, th, 15)); } s.part([...ring, [c[0] + 13, c[1] + 48], [c[0] - 13, c[1] + 48]], DARK, { w: 1.3 }); }
  for (const sd of [-1, 1]) { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, r = 24 * (1 - u * .82); pts.push([O[0] + sd * (72 + Math.cos(2.6 + u * 9) * r), O[1] - 38 + Math.sin(2.6 + u * 9) * r]); } s.line(spline([[O[0] + sd * 30, O[1] + 56], [O[0] + sd * 50, O[1] + 12], ...pts], false, 3), { w: 2.2, noBreak: true, color: DARK }); }

  // ---- the window flowers
  const win = (F, R, rot, sq, tilt, seedN) => {
    s.reseed(seedN);
    const at = (th, r) => { const x = Math.cos(th + rot) * r * R, y = Math.sin(th + rot) * r * R * sq; return go(go(F, tilt, x), tilt + Math.PI / 2, y); };
    for (let i = 0; i < 4; i++) { const th = (i + .5) * T / 4; s.part([...spline([at(th - .5, .55), at(th - .27, .86), at(th + s.rand(-.03, .03), 1.24)], false, 3), ...spline([at(th + .03, 1.17), at(th + .27, .86), at(th + .5, .55)], false, 3)], RUST, { w: 1.5 }); s.line([at(th, .6), at(th, 1.1)], { w: .8, noBreak: true }); for (const k of [-1, 1]) s.line([at(th + k * .12, .82), at(th + k * .02, 1.0)], { w: .6, noBreak: true }); }
    for (let i = 0; i < 4; i++) { const th = i * T / 4, lobe = (k, w = 1) => Array.from({ length: 30 }, (_, j) => { const u = j / 30 * T, x = .56 + Math.cos(u) * .46 * k, y = Math.sin(u) * .43 * k * w; return at(th + Math.atan2(y, x), Math.hypot(x, y)); });
      s.part(spline(lobe(1.02 + s.rand(-.03, .03)), true, 2), BLUE, { w: 1.8, paint: { angle: th + rot + tilt } });
      s.part(spline(lobe(.72), true, 2), mix(BLUE, '#a9bcc0', .55), { w: 1.2, paint: { angle: th + rot + tilt } });
      for (let j = -4; j <= 4; j++) s.line([at(th + j * .07, .46), at(th + j * .1, .84 - Math.abs(j) * .035)], { w: .6, noBreak: true });
      for (let j = 0; j < 9; j++) { const u = -1.5 + j * .375, x = .56 + Math.cos(u) * .4, y = Math.sin(u) * .37; s.dots([at(th + Math.atan2(y, x), Math.hypot(x, y))], { r: R * .017, color: '#e8dcb6', op: 1 }); }
      const cusp = [[.3, 0], [.4, .13], [.52, .06], [.66, 0], [.52, -.06], [.4, -.13]].map(([x, y]) => at(th + Math.atan2(y, x), Math.hypot(x, y))); s.part(spline(cusp, true, 2), GOLD, { w: 1.1 }); }
    const disc = (r) => Array.from({ length: 26 }, (_, i) => at(i / 26 * T, r));
    s.part(spline(disc(.29), true, 2), GOLD, { w: 1.5 }); for (let i = 0; i < 16; i++) s.line([at(i / 16 * T, .21), at(i / 16 * T, .275)], { w: .8, noBreak: true });
    s.part(spline(disc(.19), true, 2), mix(GOLD, '#efe2b8', .5), { w: 1 });
    const kh = [], cc = go(F, UP, R * .045); for (let i = 0; i <= 12; i++) kh.push(go(cc, 2.05 + i / 12 * (T - .96), R * .065)); s.part([...kh, [cc[0] + R * .05, cc[1] + R * .18], [cc[0] - R * .05, cc[1] + R * .18]], DARK, { w: .8 });
  };
  const LT = left.spine.at(-1);
  win([LT[0] + 2, LT[1] - 128], 148, UP + .06, 1, 0, 5);
  const RT = right.spine.at(-1);
  win([RT[0] + 40, RT[1] - 38], 92, UP + .3, .86, -.5, 7);
  return s;
};
