// Chandlerwort (invented). A plant that grew into a branched candlestick.
//   roots      a mound of brown wax that has run and set; every run ends in a root
//   stem       turned like a table leg, with red collars; arms leave it one at a time and turn up at the end
//   leaves     draped over the arms, their lower edge melting into long drips
//   flowers    a pale candle bud stands in a blue cup, and opens at the top into a flame of red and ochre petals;
//              no two are burnt to the same height, one is unlit, one is a stub with a curl of smoke for a tendril
//   strange    the whole plant is lit
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const STEM = mix(C.olive, C.sapDeep, .3), WAX = '#ecdcab', RED = '#c23b24', OCH = '#dc9a30', BLUE = mix(C.ultra, C.indigo, .3), GREEN = mix(C.sap, C.olive, .15), TEAL = mix(C.teal, C.sap, .25), BROWN = mix(C.rust, C.tan, .45);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], P = Math.PI, UP = -P / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1050, h: 1430, seed: 78, title: 'Chandlerwort' });

  // a hanging edge of drips from x1 back to x0 along top(x); lens gives each run's length
  const drips = (xs, top, lens, bulge = 1) => { // xs runs right to left, one more than lens
    const o = [];
    for (let i = 0; i < lens.length; i++) { const a = xs[i], b = xs[i + 1], w = a - b, m = (a + b) / 2 + s.rand(-2, 2), y = Math.max(top(a), top(b)), L = lens[i], n = Math.min(w * .3, 9) * bulge;
      o.push([a - w * .03, top(a) + 5], [m + n * 1.05, y + L * .32], [m + n * .85, y + L * .68], [m + n * 1.25, y + L * .9], [m, y + L + 4], [m - n * 1.25, y + L * .9], [m - n * .85, y + L * .68], [m - n * 1.05, y + L * .32]); }
    const e = xs.at(-1); o.push([e, top(e) + 5]); return o;
  };

  // ---- roots, then the wax mound
  s.reseed(2);
  const rx = [742, 700, 650, 606, 566, 520, 478, 432, 388, 342, 300], rl = [40, 74, 92, 66, 104, 84, 110, 70, 90, 44];
  const topY = (x) => 1214 + 26 * Math.cos((x - 520) / 230 * P / 2) - 10;
  for (let i = 0; i < rl.length; i++) { const x = (rx[i] + rx[i + 1]) / 2, y = topY(x) + rl[i] - 6, d = (x - 520) / 220; for (const k of i % 2 ? [-.25, .3] : [.05]) { const e = [x + d * 120 + k * 90, Math.min(1392, y + s.rand(60, 105) - Math.abs(d) * 14)]; const r = s.part(root([[x, y - 8], [lerp(x, e[0], .35), lerp(y, e[1], .5)], e], 10, 1.5), BROWN, { w: 1.1 }); for (const u of [.45, .7]) { const q = along(r.spine, u), z = s.rand(0, 1) < .5 ? -1 : 1; s.line([q.p, go(q.p, q.a + z * .8, 12), go(q.p, q.a + z * .5, s.rand(20, 34))], { w: .8, noBreak: true }); } } }
  const mound = spline([[512, 1104], [482, 1134], [410, 1160], [338, 1182], [302, 1206], ...drips(rx, topY, rl).reverse(), [738, 1204], [706, 1180], [640, 1160], [572, 1134], [540, 1104]], true, 2);

  // ---- stem and arms (paths first, arms go behind the stem)
  const stem = tube([[526, 1130], [516, 940], [532, 720], [518, 540], [524, 420]], 34, 20);
  const armDefs = [ // where on the stem, bend points, candle foot, bud height, state, tilt
    [.10, [[400, 1075], [230, 1045], [140, 940], [122, 826]], 62, 'lit', -.05],
    [.2, [[650, 1032], [800, 1000], [900, 900], [922, 768]], 118, 'lit', .05],
    [.38, [[430, 900], [330, 858], [282, 760], [272, 640]], 150, 'lit', -.03],
    [.5, [[620, 812], [716, 776], [776, 690], [786, 590]], 26, 'out', .03],
    [.68, [[470, 690], [418, 640], [398, 560], [392, 476]], 96, 'bud', -.04],
    [.76, [[572, 640], [628, 590], [652, 500], [656, 420]], 104, 'lit', .04],
  ];
  const arms = armDefs.map(([t, pts]) => { const at = along(stem.spine, t).p; return tube([at, [lerp(at[0], pts[0][0], .5), pts[0][1] - 6], ...pts], 20, 12); });
  s.reseed(4);
  for (const a of arms) { s.part(a, STEM, { w: 1.7 }); s.hatch(a.spine, 6, { w: .6, gap: 10 }); for (const u of [.86]) { const q = along(a.spine, u); s.part(blob(q.p, 12, 9, { seed: 3, rotA: q.a + P / 2 }), RED, { w: 1.3 }); } }

  // ---- candle: cup, bud with runs of wax, flame of petals
  const candle = (foot, H, state, tilt, k, seed) => {
    s.reseed(seed);
    const at = (x, y) => { const X = x * k, Y = -y * k; return [foot[0] + X * Math.cos(tilt) - Y * Math.sin(tilt), foot[1] + X * Math.sin(tilt) + Y * Math.cos(tilt)]; };
    const J = (r) => s.rand(-r, r);
    if (state === 'lit') {
      const y = H + 12, pet = (cx, lean, w, h, col, ln = 5) => {
        const o = spline([at(cx - 5, y), at(cx - w * .8 + lean * .1, y + h * .16), at(cx - w + lean * .15 + J(2), y + h * .36), at(cx - w * .55 + lean * .3, y + h * .62), at(cx - w * .1 + lean * .75, y + h * .84), at(cx + lean, y + h), at(cx + w * .3 + lean * .7, y + h * .78), at(cx + w * .85 + lean * .35 + J(2), y + h * .5), at(cx + w * .95 + lean * .1, y + h * .28), at(cx + w * .6, y + h * .1), at(cx + 5, y)], true, 2);
        s.part(o, col, { w: 1.7, paint: { angle: UP + tilt, wet: .7, streak: 1.3 } });
        for (let i = 0; i < ln; i++) { const u = (i / (ln - 1) * 2 - 1) * .62; s.line(spline([at(cx + u * w * .5, y + h * .1), at(cx + u * w * 1.05 + lean * .15, y + h * .36), at(cx + u * w * .55 + lean * .5, y + h * (.72 - Math.abs(u) * .1))], false, 2), { w: .6, noBreak: true }); }
      };
      pet(-12, -40, 19, 92, shade(RED, -.12)); pet(12, 40, 19, 86, shade(RED, -.1)); pet(2, 10, 30, 152, RED, 7);
      pet(-13, -22, 17, 96, mix(RED, OCH, .3)); pet(14, 26, 16, 102, mix(RED, OCH, .25)); pet(0, 4, 19, 92, OCH); pet(1, -3, 10, 50, '#efd486', 3);
      for (const x of [-14, -5, 5, 14]) { s.at(s.z + 1); s.line(spline([at(x * .3, y + 2), at(x * .9, y + 30), at(x * 1.5, y + 54 - Math.abs(x) * .6)], false, 1), { w: 1.7, noBreak: true, color: '#2c3560' }); s.part(blob(at(x * 1.5, y + 56 - Math.abs(x) * .6), 4.2, 5.5, { seed: x + 20 }), BLUE, { w: .9 }); }
    }
    if (state === 'bud') { s.part(tube([at(0, H), at(3, H + 22), at(-2, H + 40), at(4, H + 54)], 5, 3), '#4a3226', { w: 1.1 }); s.part(blob(at(4, H + 58), 7, 9, { seed: 4 }), RED, { w: 1.2 }); }
    if (state === 'out') { s.part(tube([at(0, H), at(-2, H + 12), at(3, H + 24)], 5, 3), '#3d2a20', { w: 1.1 }); const sm = []; for (let i = 0; i <= 40; i++) { const u = i / 40; sm.push(at(3 + Math.sin(u * 8.5) * (6 + u * 24), H + 24 + u * 150)); } const e = sm.at(-1); for (let i = 1; i < 26; i++) { const u = i / 26, a = -1.1 - u * 8; sm.push([e[0] - 15 * k + 0 + Math.cos(a) * 18 * (1 - u) + 10 * k, e[1] - 6 + Math.sin(a) * 18 * (1 - u) + 6]); } s.part(tube(sm.slice(0, 41), 4.5, 2.2), GREEN, { w: 1.1 }); }
    // the bud itself
    const w = 25, runs = drips([w, w * .45, -w * .1, -w * .55, -w], () => 0, [s.rand(.3, .6), s.rand(.55, .85), s.rand(.25, .5), s.rand(.45, .7)].map((q) => Math.max(14, q * Math.max(H, 40))), .9);
    s.part(spline([at(-w + 2, 0), at(-w, H * .5), at(-w + 1, H - 3), at(-w * .4, H + 5), at(w * .4, H + 6), at(w - 1, H - 2), at(w, H * .5), at(w - 2, 0), at(0, -6)], true, 2), WAX, { w: 1.8, paper: '#fbf4dd', paint: { angle: UP + tilt, wet: .6, streak: .6 } });
    if (H > 40) { const o = spline([at(-w - 3, H - 4), at(-w * .6, H + 9), at(0, H + 13), at(w * .6, H + 9), at(w + 3, H - 4), ...runs.map(([x, y]) => at(x * 1.08, H - 2 - y))], true, 1.5); s.part(o, mix(WAX, OCH, .28), { w: 1.4, paper: '#fbf4dd', paint: { angle: UP + tilt, wander: 1.4 } }); }
    else s.part(spline([at(-w - 3, H - 6), at(-10, H + 8), at(14, H + 6), at(w + 5, H - 5), at(w - 2, H - 20), at(8, H - 12), at(-8, H - 24), at(-w, H - 16)], true, 1.5), mix(WAX, OCH, .28), { w: 1.4, paper: '#fbf4dd' });
    // the cup: blue pointed sepals under a rim
    for (const [x, l] of [[-36, 30], [36, 32], [-19, 40], [20, 38], [0, 44]]) { s.part(spline([at(x * .25, -36), at(x * .9 - 11, -14), at(x * 1.25 - 5, l * .2), at(x * 1.3, l * .55), at(x * 1.25 + 5, l * .2), at(x * .9 + 11, -14)], true, 1.5), mix(BLUE, C.teal, s.rand(0, .3)), { w: 1.4, paint: { angle: UP } }); s.line([at(x * .4, -26), at(x * 1.22, l * .35)], { w: .6, noBreak: true }); s.line([at(x * .4 - 4, -20), at(x * 1.15 - 4, l * .1)], { w: .5, noBreak: true }); }
    s.part(blob(at(0, -36), 13 * k, 10 * k, { seed: 8 }), RED, { w: 1.3 });
  };
  armDefs.forEach(([, , H, st, tilt], i) => { const e = arms[i].spine.at(-1); candle([e[0], e[1] - 30], H, st, tilt, 1.12, 100 + i); });

  // ---- leaves draped over the arms, melting
  const drape = (arm, t0, t1, lens, col, seed) => {
    s.reseed(seed);
    const pts = []; for (let i = 0; i <= 10; i++) pts.push(along(arm.spine, lerp(t0, t1, i / 10)).p); if (pts[0][0] > pts[10][0]) pts.reverse();
    const yAt = (x) => { for (let i = 0; i < 10; i++) if (x <= pts[i + 1][0]) { const u = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0] || 1); return lerp(pts[i][1], pts[i + 1][1], Math.max(0, u)); } return pts[10][1]; };
    const x0 = pts[0][0], x1 = pts[10][0], n = lens.length, xs = []; for (let i = 0; i <= n; i++) xs.push(lerp(x1, x0, (i + (i && i < n ? s.rand(-.12, .12) : 0)) / n));
    const low = (x) => yAt(x) + 34 * Math.sin(P * (x - x0) / (x1 - x0));
    const o = spline([...pts.map((p, i) => [p[0], p[1] - 10 - 15 * Math.sin(P * i / 10)]), ...drips(xs, low, lens)], true, 1.5);
    s.part(o, col, { w: 1.8, paint: { angle: P / 2, wet: .7, streak: 1.2 } });
    s.line(spline(pts.slice(1, 10).map((p) => [p[0], p[1] - 3]), false, 2), { w: 1.2, noBreak: true });
    for (let i = 0; i < n; i++) { const m = (xs[i] + xs[i + 1]) / 2, y = yAt(m); s.line(spline([[m + (m - (x0 + x1) / 2) * -.12, y - 2], [m, y + 30], [m, low(m) + lens[i] * .72]], false, 2), { w: .8, noBreak: true }); for (const k of [-1, 1]) s.line([[m + k * 3, y + 10], [m + k * 8, y + 26]], { w: .5, noBreak: true }); s.line(spline([[m - 4, low(m) + lens[i] * .86], [m - 5, low(m) + lens[i] * .93], [m - 1, low(m) + lens[i] * .97]], false, 1), { w: .7, noBreak: true }); }
  };
  const tie = (arm, t, w, k) => { const q = along(arm.spine, t); s.part(blob(q.p, w, w * .62, { seed: k, rotA: q.a + P / 2 }), OCH, { w: 1.3 }); };
  drape(arms[0], .3, .74, [38, 84, 60, 104, 72, 40], GREEN, 201);
  drape(arms[1], .28, .72, [36, 70, 112, 62, 90, 44], TEAL, 202);
  drape(arms[2], .26, .7, [30, 74, 52, 88, 34], TEAL, 203);
  drape(arms[3], .26, .7, [34, 58, 96, 48, 30], GREEN, 204);
  drape(arms[4], .12, .55, [26, 60, 34], mix(GREEN, '#d9d3b9', .25), 205);
  drape(arms[5], .12, .55, [30, 52, 26], GREEN, 206);

  [[0, .3], [1, .28], [2, .26], [3, .26]].forEach(([i, u], k) => tie(arms[i], u - .008, 19, 5 + k)); [[0, .74], [1, .72], [2, .7], [3, .7]].forEach(([i, u], k) => tie(arms[i], u + .004, 12, 15 + k));
  // ---- mound and stem over the arm ends
  s.reseed(300);
  s.part(mound, BROWN, { w: 2.1, paint: { angle: P / 2, wet: .9, streak: 1.4 } });
  for (let i = 0; i < rl.length; i++) { const x = (rx[i] + rx[i + 1]) / 2; s.line(spline([[lerp(526, x, .3), 1120 + Math.abs(i - 4.5) * 5], [lerp(526, x, .8), 1178 + Math.abs(i - 4.5) * 3], [x + 3, topY(x) + rl[i] * .7]], false, 2), { w: .8, noBreak: true }); }
  s.part(stem, STEM, { w: 2, paint: { wet: .7 } }); s.hatch(stem.spine, 10, { w: .7, gap: 8 });
  for (const [t, w] of [[.015, 36], [.1, 26], [.2, 27], [.29, 20], [.38, 25], [.5, 24], [.6, 18], [.68, 21], [.76, 20], [.88, 16]]) { const q = along(stem.spine, t); const b = blob(q.p, w, w * .46, { seed: Math.round(w + t * 90), rotA: q.a + P / 2 }); s.part(b, t === .29 || t === .6 || t === .88 ? OCH : RED, { w: 1.6 }); for (const o of [-.5, 0, .5]) s.line(spline([[q.p[0] + o * w * .9, q.p[1] - w * .34], [q.p[0] + o * w * 1.25, q.p[1]], [q.p[0] + o * w * .9, q.p[1] + w * .34]], false, 1), { w: .6, noBreak: true }); }
  const top = stem.spine.at(-1); candle([top[0], top[1] - 28], 66, 'lit', 0, 1.3, 110);
  return s;
};
