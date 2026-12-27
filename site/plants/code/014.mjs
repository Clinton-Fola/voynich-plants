// Talonwick (invented)
//   root     a bird's foot: scaly shank, four toes and dark claws, closed round a stone; hair roots leave the claw tips
//   stem     one stem, scaly at the foot, green above a ruff of feathery bracts, arching over and curling in at the end
//   leaves   three round dished plates, each pierced through the middle by the stem, ribbed like an umbrella, rim scalloped
//   flowers  pale blue six-pointed stars with a red eye, on short stalks standing on the plates, one more at the end of the curl
//   fruit    woven cages hung from the arch on threads, red seeds rattling inside; the oldest has broken and is dropping them
import { Sheet, C, tube, root, form, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, TAU = Math.PI * 2;
const SK = '#c99a45', CLAW = '#3a2c2a', GR = mix(C.sap, C.olive, .25), GR2 = mix(C.teal, C.sap, .35), PALE = mix(C.sap, '#d8d3ac', .45), SEED = '#b53a2a', BLUE = '#7f9dbb', STONE = '#9a958a', CAGE = '#a8863f';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 31, title: 'Talonwick' });
  const stem = tube([[392, 1130], [384, 980], [350, 800], [318, 600], [342, 390], [452, 210], [620, 130], [780, 160], [872, 270], [862, 372], [788, 398], [752, 348], [782, 312]], 34, 7);
  const S = (t) => along(stem.spine, t);

  // ---- the stone and the foot
  const toe = (pts, w, claw, n) => {
    const t = tube(pts, w, w * .72), sp = t.spine, N = sp.length, L = [], R = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24, e = along(sp, u), h = lerp(w, w * .7, u) / 2 * (1 + .13 * Math.sin(u * n * TAU / 1 * .5) ** 2); L.push(go(e.p, e.a - 1.57, h)); R.push(go(e.p, e.a + 1.57, h)); }
    const end = along(sp, 1), o = spline([...L, go(end.p, end.a, w * .22), ...R.reverse()], true, 2);
    // the claw first, so the toe covers its root
    const ce = end.p, ca = Math.atan2(claw[1] - ce[1], claw[0] - ce[0]), l = dist(ce, claw);
    for (const q of [-.5, 0, .45]) s.part(root([claw, go(claw, ca + q + 1.2 * .3, 16), go(go(claw, ca + q, 24), 1.5, s.rand(8, 22))], 3, .8), CLAW, { w: .8 });
    s.part(form([[0, .3], [.3, .28], [.7, .16], [1, 0], [.72, -.06], [.35, -.2], [0, -.3]], go(ce, ca, -4), claw, { wide: w * .8 / l * 1.25, bend: pts[0][0] > claw[0] ? -.12 : .12, seed: s.sd() }), CLAW, { w: 1.5, rib: false, paint: { streak: 1.6 } });
    s.part({ outline: o, mid: sp, angle: end.a }, SK, { w: 1.7, rib: false, paint: { wet: .5 } });
    const m = Math.round(N / 7); for (let i = 1; i < m; i++) { const e = along(sp, i / m), h = lerp(w, w * .7, i / m) / 2; s.line(spline([go(e.p, e.a - 1.57, h * .92), go(e.p, e.a, 5), go(e.p, e.a + 1.57, h * .92)], false, 2), { w: .9, noBreak: true }); }
  };
  toe([[402, 1128], [500, 1104], [576, 1126], [606, 1180]], 34, [596, 1246], 3);
  const st = blob([402, 1236], 178, 92, { seed: 9, lumps: 5, lumpAmp: .05 });
  s.part(st, STONE, { w: 1.9, paint: { angle: .1, wet: .7 } });
  for (const p of [[[256, 1210], [300, 1236], [290, 1280]], [[470, 1300], [500, 1262], [556, 1250]], [[430, 1316], [450, 1290]], [[320, 1306], [340, 1282], [330, 1262]]]) s.line(spline(p, false, 2), { w: 1 });
  for (let i = 0; i < 70; i++) { const a = i * 2.4, r = Math.sqrt(i / 70) * .9; s.dots([[402 + Math.cos(a) * 176 * r, 1236 + Math.sin(a) * 88 * r]], { r: s.rand(.8, 2.4), color: '#57524c', op: .7 }); }
  toe([[386, 1126], [306, 1130], [244, 1176], [222, 1250]], 38, [246, 1322], 3);
  toe([[402, 1126], [486, 1152], [530, 1204], [532, 1268]], 38, [502, 1330], 3);
  toe([[394, 1120], [384, 1180], [368, 1236], [360, 1274]], 40, [378, 1342], 4);

  // ---- the stem, green, and the shank over it
  s.part(stem, GR, { w: 1.8, paint: { wet: .5 } });
  for (const o of [-.28, .05, .3]) { const pts = []; for (let i = 0; i <= 34; i++) { const t = .12 + i / 34 * .8, e = S(t); pts.push(go(e.p, e.a + 1.57, o * lerp(34, 7, t))); } s.line(spline(pts, false, 3), { w: .6 }); }
  const cut = Math.round(stem.spine.length * .083), sh = tube(stem.spine.slice(0, cut).filter((_, i) => i % 12 === 0), 46, 37);
  s.part(sh, SK, { w: 1.8, paint: { wet: .5 } });
  for (let i = 0; i < 12; i++) { const e = along(sh.spine, i / 12 + .04), h = 20 - i * .35; s.line(spline([go(e.p, e.a - 1.57, h), go(e.p, e.a, -7), go(e.p, e.a + 1.57, h)], false, 2), { w: 1, noBreak: true }); }
  s.part(blob([394, 1134], 38, 24, { seed: 3 }), SK, { w: 1.6 });
  for (const [x, y] of [[374, 1130], [390, 1140], [408, 1136], [396, 1124], [418, 1126], [382, 1120]]) s.line(spline([[x - 7, y - 3], [x, y + 5], [x + 7, y - 3]], false, 1), { w: .8, noBreak: true });
  // the ruff
  const rf = S(.083);
  for (const [d, l] of [[-1.25, 66], [1.25, 70], [-.8, 84], [.85, 80], [-.38, 74], [.42, 78], [0, 70]]) { const b = go(rf.p, rf.a + 1.57, d * 12), a = rf.a + Math.PI + d * -.62, f = s.part(form([[0, .1], [.3, .22], [.6, .2], [.8, .12], [1, 0], [.8, -.13], [.6, -.2], [.3, -.2], [0, -.1]], go(b, a, -8), go(b, a, l), { bend: d * .1, seed: s.sd() }), d % .5 ? GR2 : PALE, { w: 1.3 }); for (let i = 1; i < 8; i++) for (const q of [-1, 1]) { const e = along(f.mid, i / 8.5); s.line([e.p, go(e.p, e.a + q * .7, l * .17 * Math.sin(i / 8.5 * 2.9))], { w: .55, noBreak: true }); } }

  // ---- the plates
  const star = (c, R, turn, sq = 1) => { for (const k of [0, 1]) for (let i = 0; i < 3; i++) { const a = turn + (i * 2 + k) * TAU / 6, e = [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R * sq]; const f = s.part(form([[0, .1], [.3, .2], [.55, .22], [.8, .12], [1, 0], [.8, -.12], [.55, -.21], [.3, -.2], [0, -.1]], c, e, { wide: 1.15, bend: s.rand(-.05, .05), seed: s.sd() }), k ? BLUE : shade(BLUE, .18), { w: 1.3, paint: { wet: .5 } }); for (const o of [-.06, .06]) s.line([.3, .55, .8].map((t) => { const q = along(f.mid, t); return go(q.p, q.a + 1.57, o * f.L * (1.2 - t)); }), { w: .5, noBreak: true }); }
    s.part(blob(c, R * .19, R * .17, { seed: s.sd() }), SEED, { w: 1.2 }); s.at(s.z + 1); for (let i = 0; i < 9; i++) s.dots([go(c, i * .7, R * .3)], { r: 2, color: '#d9b04a', op: 1 }); };
  const plate = (t, rx, ry, col, stalks) => {
    const e = S(t), c = e.p, tilt = s.rand(-.07, .07) + .04, n = 13, P = (a, r) => { const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r + (1 - r) * ry * .28; return [c[0] + x * Math.cos(tilt) - y * Math.sin(tilt), c[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
    const rim = []; for (let i = 0; i < n * 8; i++) { const a = i / (n * 8) * TAU; rim.push(P(a, 1 + .055 * Math.abs(Math.sin(a * n / 2)) + s.rand(-.004, .004))); }
    s.part(spline(rim, true, 2), col, { w: 1.8, paint: { angle: tilt, wet: .6, streak: .8 } });
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU - Math.PI / n, b = i / n * TAU; void a; s.line(spline([P(b, .1), P(b + .05, .5), P(b, .96)], false, 2), { w: 1.1, noBreak: true }); const h = b + Math.PI / n; for (const q of [-1, 1]) s.line(spline([P(b + .04, .42), P(b + q * .13 + .02, .66), P(b + q * .17, .9)], false, 2), { w: .6, noBreak: true }); s.line(spline([P(b, .72), P(h, .68), P(b + TAU / n, .72)], false, 2), { w: .5, noBreak: true }); s.line(spline([P(b, .36), P(h, .33), P(b + TAU / n, .36)], false, 2), { w: .5, noBreak: true }); }
    s.part(blob(P(0, 0), lerp(34, 7, t) * .82, lerp(34, 7, t) * .42, { seed: s.sd() }), PALE, { w: 1.4 });
    const ends = stalks.map(([dx, h, r]) => { const b = P(dx > 0 ? -.3 : Math.PI + .3, .3), e2 = [b[0] + dx, b[1] - h]; s.part(tube([b, [b[0] + dx * .2, b[1] - h * .55], e2], 6, 4), GR, { w: 1.2 }); return [e2, r]; });
    // the stem comes up again out of the middle
    const i0 = Math.max(0, stem.spine.findIndex((p) => p[1] <= P(0, 0)[1] + 1)), i1 = t > .3 ? stem.spine.length : i0 + 90, w = (i) => lerp(34, 7, i / stem.spine.length);
    s.part(tube(stem.spine.slice(i0, i1).filter((_, i) => i % 8 === 0), w(i0), w(i1)), GR, { w: 1.7, paint: { wet: .5 } });
    for (const o of [-.28, .05, .3]) s.line(stem.spine.slice(i0, i1).filter((_, i) => i % 20 === 0).map((p, j) => { const q = i0 + j * 20; return go(p, along(stem.spine, q / stem.spine.length).a + 1.57, o * w(q)); }), { w: .6 });
    for (const [q, r] of ends) star(q, r, s.rand(0, 1), .85);
  };
  s.reseed(6);
  plate(.155, 252, 82, GR2, [[-84, 86, 40], [128, 104, 44]]);
  plate(.25, 200, 66, mix(GR, PALE, .2), [[-84, 84, 38]]);
  plate(.335, 148, 50, GR2, [[-52, 78, 34]]);

  // ---- the cages
  const cage = (t, drop, rx, ry, o = {}) => {
    const e = S(t), top = [e.p[0] + (o.dx ?? 0), e.p[1] + drop], c = [top[0], top[1] + ry], rot = o.lean ?? 0;
    const prof = (v) => Math.pow(Math.sin(Math.PI * Math.pow((v + 1) / 2, .85)), .72), P = (lam, v) => { const x = Math.sin(lam) * rx * prof(v), y = v * ry; return [top[0] + x * Math.cos(rot) - (y + ry) * Math.sin(rot), top[1] + x * Math.sin(rot) + (y + ry) * Math.cos(rot)]; };
    s.part(tube([e.p, [lerp(e.p[0], top[0], .4) + 5, lerp(e.p[1], top[1], .55)], top], 4.5, 5), GR, { w: 1.1 });
    const open = o.open, sil = []; for (let i = 0; i <= 20; i++) sil.push(P(-1.57, -1 + i / 10)); for (let i = 20; i >= 0; i--) sil.push(P(1.57, -1 + i / 10));
    const cutv = .42, silo = open ? [...sil.filter((_, i) => i <= 14), P(-.7, .3), P(-.2, .5), P(.3, .24), P(.8, .46), ...sil.slice(27)] : sil;
    s.part(spline(silo, true, 2), '#8d7350', { w: 1.4, paint: { angle: UP, wet: .7, streak: .6 }, rib: false });
    // seeds, heaped at the bottom
    const n = o.n ?? 15; for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), a = i * 2.4 + t * 9, q = P(Math.asin(Math.cos(a) * r * .84), (open ? -.12 : .2) + Math.sin(a) * r * (open ? .4 : .62)), k = rx * .165; s.part(blob(q, k, k * .9, { seed: s.sd() }), i % 3 ? SEED : shade(SEED, .14), { w: 1.1, paint: { wet: .6 } }); s.line([[q[0] - k * .4, q[1] - k * .3], [q[0] - k * .1, q[1] - k * .5]], { w: .8, noBreak: true, color: '#f0d9b0' }); }
    // the weave: slanting bars both ways, dark first, then the colour on top
    const bars = []; for (let i = -4; i <= 4; i++) for (const d of [-1, 1]) { const pts = []; for (let j = 0; j <= 16; j++) { const v = -.97 + j / 16 * 1.94, lam = i * .72 + d * v * 1.05; if (Math.abs(lam) <= 1.57 && !(open && v > cutv + .1 * Math.sin(i * 5 + d))) pts.push(P(lam, v)); } if (pts.length > 2) bars.push(spline(pts, false, 2)); }
    bars.push(spline(silo.slice(0, open ? 15 : 21), false, 2), spline(open ? silo.slice(-14) : silo.slice(21), false, 2));
    s.at(s.z + 1); for (const b of bars) s.line(b, { w: 6.4, noBreak: true, wob: .4 });
    s.at(s.z + 1); for (const b of bars) s.line(b, { w: 3.7, noBreak: true, wob: .4, color: CAGE });
    // cap and tail
    for (const q of [-1, 1, -.45, .45, 0]) s.part(form([[0, .16], [.4, .26], [1, 0], [.4, -.26], [0, -.16]], go(top, rot - 1.57, 6), go(top, rot + 1.57 + q * 1.15, ry * .42), { wide: 1.1, bend: -q * .12, seed: s.sd() }), q % 1 ? GR2 : GR, { w: 1.2 });
    if (!open) { const b = P(0, 1); s.part(blob(b, 7, 6, { seed: 4 }), GR, { w: 1.2 }); for (const q of [-1, -.35, .3, 1]) s.line(spline([[b[0], b[1] + 5], [b[0] + q * 7, b[1] + 22], [b[0] + q * 15 + 3, b[1] + s.rand(36, 48)]], false, 2), { w: 1.2, noBreak: true, color: SEED }); }
    return P;
  };
  s.reseed(14);
  cage(.545, 84, 42, 62, { n: 11, lean: .04 });
  cage(.632, 150, 66, 92, { n: 17, lean: -.03 });
  cage(.885, 84, 40, 56, { n: 9, lean: -.05 });
  const P = cage(.69, 440, 82, 116, { n: 18, open: true, lean: -.05 });
  // seeds on their way down
  for (const [x, y, r] of [[.05, 1.0, 13], [-.42, 1.28, 12], [.4, 1.42, 13], [.02, 1.75, 12], [-.6, 1.95, 11], [.5, 2.12, 12], [.08, 2.45, 12]]) { const q = P(x, 0), c = [q[0], q[1] + y * 116]; s.part(blob(c, r, r * .9, { seed: s.sd() }), SEED, { w: 1.2, paint: { wet: .6 } }); s.line([[c[0] - 5, c[1] - 3], [c[0] - 1, c[1] - 6]], { w: .8, noBreak: true, color: '#f0d9b0' }); s.line(spline([[c[0] - 2, c[1] - r - 5], [c[0] + 3, c[1] - r - 12], [c[0] - 1, c[1] - r - 21]], false, 1), { w: .7, noBreak: true }); }
  star(stem.spine.at(-1), 62, .3);
  return s;
};
