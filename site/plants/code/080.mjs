// Yearcreeper (invented). A plant that walks through its own year.
//   roots      a fat banded rootstock lying across the page like a caterpillar, arched as if walking on jointed rootlets
//   stem       one shoot from the top of each joint; every shoot is one stage further on than the one in front of it
//   leaves     fiddle-shaped, pinched in the middle, red veins, rows of pale spots
//   flower     nine striped notched petals in rose and plum round a dark eye
//   stages     (from the head back) scaly tip, seedling, leaves, bud, opening, open, fading, pod, seeds, bare stump
//   strange    the head has two curling feelers and a scar like an eye
import { Sheet, C, tube, root, form, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const GREEN = mix(C.sap, C.olive, .2), TEAL = mix(C.teal, C.sap, .3), PALE = mix(C.sap, '#d9d3a0', .4), ROSE = '#c4506a', PLUM = '#6e2747', OCH = '#d89c34', DRY = '#b08a55', VEIN = '#8c2f2a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], P = Math.PI, UP = -P / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1560, h: 1120, seed: 80, title: 'Yearcreeper' });
  const path = spline([[130, 838], [250, 800], [400, 752], [560, 762], [720, 806], [880, 800], [1040, 752], [1190, 752], [1330, 780], [1428, 716]], false, 3);
  const N = 10, node = (i) => along(path, .012 + i / (N - 1) * .976);
  const R = [58, 65, 68, 71, 74, 74, 71, 68, 65, 58];

  // ---- rootlet legs, the far ones first
  const leg = (i, k, far) => {
    const q = node(i), swing = Math.sin(i * 1.9 + (far ? 2.2 : 0)) * 26, b = [q.p[0] + k * R[i] * .4, q.p[1] + R[i] * .45], knee = [b[0] + k * 30 + swing * .5, b[1] + 74 + s.rand(-8, 8)], foot = [b[0] + k * 6 + swing * 1.5, 1010 - (far ? 26 : 0) + s.rand(-10, 10)], c = mix(C.tan, C.rust, far ? .55 : .15);
    for (const [dx, dy] of [[-44, 24], [-14, 38], [20, 36], [46, 18]]) s.line(spline([foot, [foot[0] + dx * .5, foot[1] + dy * .35], [foot[0] + dx, foot[1] + dy]], false, 2), { w: 1.4, noBreak: true });
    const lo = s.part(root([[knee[0], knee[1] - 6], [lerp(knee[0], foot[0], .4) + k * 5, lerp(knee[1], foot[1], .5)], foot], 17, 4), c, { w: 1.4 }); s.hatch(lo.spine, 4, { w: .6, gap: 7 });
    for (const t of [.35, .55, .75]) { const e = along(lo.spine, t), z = s.rand(0, 1) < .5 ? -1 : 1; s.line([e.p, go(e.p, e.a + z * .8, 12), go(e.p, e.a + z * .5, s.rand(18, 28))], { w: .8, noBreak: true }); }
    const up = s.part(tube([b, [lerp(b[0], knee[0], .6), lerp(b[1], knee[1], .4)], knee], 23, 16), c, { w: 1.5 }); s.hatch(up.spine, 7, { w: .6, gap: 7 });
    s.part(blob(knee, 11, 10, { seed: i + 3 }), shade(c, -.1), { w: 1.3 });
  };
  s.reseed(2); for (let i = 0; i < 9; i++) leg(i, i % 2 ? 1 : -1, true);
  s.reseed(3); for (let i = 0; i < 9; i++) leg(i, i % 2 ? -1 : 1, false);

  // ---- the leaf
  const FID = [[0, .025], [.1, .12], [.2, .175], [.31, .15], [.4, .1], [.5, .135], [.64, .235], [.78, .225], [.92, .1], [1, 0], [.93, -.1], [.79, -.21], [.65, -.225], [.51, -.14], [.41, -.1], [.3, -.145], [.2, -.165], [.1, -.11], [0, -.025]];
  const fid = (b, a, L, col, bend = .1, spots = true) => {
    const lf = form(FID, b, go(b, a, L), { bend: bend * .5, seed: s.sd(), wide: s.rand(.92, 1.12) }); s.part(lf, col, { w: 1.6, rib: false, paint: { wet: .6 } });
    s.line(lf.mid.slice(0, -4), { w: 1.4, noBreak: true, color: VEIN });
    const wid = (t) => t < .4 ? .13 * Math.sin(P * Math.min(1, t / .42)) + .03 : .2 * Math.sin(P * (t - .38) / .64) + .03;
    for (const t of [.12, .2, .28, .46, .55, .64, .73, .82]) for (const k of [-1, 1]) { const m = along(lf.mid, t), w = wid(t) * L * .78; s.line(spline([m.p, go(m.p, m.a + k * .95, w * .6), go(m.p, m.a + k * .8, w * .92)], false, 2), { w: .8, noBreak: true, color: VEIN }); }
    if (spots && L > 80) { s.at(s.z + 1); for (const t of [.2, .54, .64, .74]) for (const k of [-1, 1]) { const m = along(lf.mid, t + .035); s.dots([go(m.p, m.a + k * P / 2, wid(t) * L * .52)], { r: L * .016, color: '#efe3b4', op: 1 }); } }
    return lf;
  };
  const stem = (i, pts, w0, w1, col = GREEN) => { const q = node(i), b = [q.p[0], q.p[1] - R[i] * .55]; const t = tube([b, [b[0], b[1] - (i === 8 ? 40 : 58)], ...pts], w0, w1); return { t, col, draw() { s.part(t, col, { w: 1.6 }); s.hatch(t.spine, w0 * .25, { w: .6, gap: 10 }); }, at: (u) => along(t.spine, u) }; };

  // ---- the flower: nine petals. open 0..1, squash and tilt turn it
  const PET = [[0, .05], [.18, .13], [.45, .23], [.72, .27], [.92, .2], [1, .1], [.93, .015], [1, -.09], [.93, -.2], [.72, -.26], [.45, -.22], [.18, -.12], [0, -.05]];
  const petal = (b, a, L, col, bend = 0, wide = 1) => { const f = form(PET, b, go(b, a, L), { bend, wide, seed: s.sd() }); s.part(f, col, { w: 1.6, rib: false, paint: { wet: .7 } }); for (const o of [-.13, -.065, 0, .065, .13]) s.line(spline([.16, .4, .62, .82].map((t) => { const m = along(f.mid, t); return go(m.p, m.a + P / 2, o * L * wide * (.5 + t * .55)); }), false, 2), { w: o ? .9 : 1.3, noBreak: true, color: PLUM }); };
  const face = (c, r, turn) => {
    for (const set of [[0, 2, 4, 6, 8], [1, 3, 5, 7]]) for (const i of set) { const a = turn + i / 9 * P * 2 + s.rand(-.05, .05); petal(go(c, a, r * .12), a, r * s.rand(.84, .98), i % 2 ? mix(ROSE, '#e6b9a8', .25) : ROSE, s.rand(-.07, .07), 1.12); }
    s.part(blob(c, r * .27, r * .26, { seed: 7, lumps: 9, lumpAmp: .06 }), PLUM, { w: 1.6 }); s.at(s.z + 1);
    for (let i = 0; i < 20; i++) { const a = i / 20 * P * 2 + s.rand(-.08, .08), l = r * s.rand(.33, .43), e = go(c, a, l); s.line([go(c, a, r * .16), e], { w: 1.1, noBreak: true, color: '#e8c56a' }); s.dots([e, go(e, a, 1.2)], { r: 3.6, gap: 1, color: OCH, op: 1 }); }
    s.part(blob(c, r * .11, r * .11, { seed: 9 }), OCH, { w: 1.2 });
  };
  const sepals = (p, a, L, col = TEAL, spread = [-.75, -.3, .3, .75, 0]) => { for (const o of spread) { const f = form([[0, .1], [.4, .17], [.8, .08], [1, 0], [.8, -.08], [.4, -.17], [0, -.1]], p, go(p, a + o, L * s.rand(.9, 1.08)), { bend: o * .15, seed: s.sd() }); s.part(f, col, { w: 1.4 }); } s.part(blob(p, L * .24, L * .2, { seed: 5, rotA: a }), col, { w: 1.4 }); };

  // ---- shoots, back ones first
  // 1: seed head, plumes on long threads
  s.reseed(11);
  { const S = stem(1, [[214, 640], [176, 570], [172, 496]], 13, 8, DRY); fid(S.at(.3).p, .35 + P * .02, 92, mix(DRY, C.rust, .3), .3, false); fid(S.at(.42).p, 2.75, 84, DRY, -.35, false); S.draw(); const c = S.t.spine.at(-1);
    for (let i = 0; i < 15; i++) { const a = UP + (i / 14 * 2 - 1) * 1.45, L = s.rand(94, 150), b = go(c, a, 24), e = go(c, a - .06, L); s.line(spline([b, go(c, a + .05, L * .6), e], false, 2), { w: 1, noBreak: true }); for (let j = -3; j <= 3; j++) s.line(spline([e, go(e, a + j * .3, 13), go(e, a + j * .36, 27 - Math.abs(j) * 1.6)], false, 2), { w: .7, noBreak: true }); s.part(blob(go(c, a, L * .56), 7, 3.6, { seed: i, rotA: a }), '#6b3a26', { w: 1 }); }
    for (let i = 0; i < 6; i++) { const a = UP + (i / 5 * 2 - 1) * 1.5; s.part(form([[0, .12], [.5, .2], [1, 0], [.5, -.2], [0, -.12]], go(c, a, 4), go(c, a, 44), { bend: (i - 2.5) * .09, seed: i + 2 }), DRY, { w: 1.3 }); }
    s.part(blob(c, 17, 14, { seed: 4 }), DRY, { w: 1.5 }); }
  // 2: ribbed pod with a crown
  s.reseed(12);
  { const S = stem(2, [[388, 620], [346, 490], [344, 368]], 15, 10, mix(GREEN, C.olive, .4)); fid(S.at(.22).p, -.35, 135, PALE, .3); fid(S.at(.36).p, -2.85, 122, mix(PALE, DRY, .5), -.3); fid(S.at(.6).p, -.6, 92, GREEN, .25); S.draw(); const c = S.t.spine.at(-1), q = (x, y) => [c[0] + x, c[1] - y];
    for (const [x, l] of [[-30, -.55], [30, .55], [-15, -.28], [15, .28], [0, 0]]) s.part(form([[0, .2], [.6, .16], [1, 0], [.6, -.16], [0, -.2]], q(x * .7, 106), go(q(x * .7, 106), UP + l, 42), { seed: x + 40 }), OCH, { w: 1.3 });
    s.part(spline([q(-10, -4), q(-44, 18), q(-54, 56), q(-38, 94), q(-26, 112), q(26, 112), q(38, 94), q(54, 56), q(44, 18), q(10, -4)], true, 2), mix(C.olive, OCH, .35), { w: 2, paint: { angle: UP, wet: .8 } });
    for (const x of [-.75, -.4, 0, .4, .75]) s.line(spline([q(x * 14, 0), q(x * 50, 40), q(x * 52, 66), q(x * 26, 108)], false, 2), { w: 1.2, noBreak: true }); for (const x of [-.57, -.2, .2, .57]) for (const y of [28, 42, 56, 70, 84]) s.dots([q(x * 52 * Math.sin(P * (.2 + y / 160)), y)], { r: 2.8, color: PLUM, op: 1 });
    sepals(q(0, -2), UP, 40, DRY, [-1.9, 1.9, -1.3, 1.3]); }
  // 6: bud
  s.reseed(16);
  { const S = stem(6, [[1064, 610], [1108, 520], [1112, 436]], 15, 9); fid(S.at(.2).p, -.15, 128, TEAL, .3); fid(S.at(.34).p, -2.7, 120, GREEN, -.25); fid(S.at(.6).p, -.75, 86, PALE, .2); S.draw(); const c = S.t.spine.at(-1);
    for (const o of [-.16, .16, 0]) petal(go(c, UP, 20), UP + o, 92, mix(ROSE, PLUM, .25), o * .6, .75); sepals(c, UP, 74); }
  // 7: a tuft of leaves
  s.reseed(17);
  { const q = node(7), b = [q.p[0], q.p[1] - 40]; for (const [a, L, c, bd] of [[-2.0, 205, GREEN, -.12], [-1.2, 215, TEAL, .12], [-2.6, 150, PALE, -.3], [-.62, 132, GREEN, .3], [-1.62, 180, PALE, .05]]) fid(b, a, L, c, bd); }
  // 8: seedling
  s.reseed(18);
  { const S = stem(8, [[1300, 640], [1304, 588]], 10, 7, PALE); S.draw(); const c = S.t.spine.at(-1); for (const [a, L, col] of [[-2.75, 58, GREEN], [-.35, 60, TEAL]]) { const f = form([[0, .08], [.35, .3], [.75, .36], [1, .1], [1, -.1], [.75, -.34], [.35, -.28], [0, -.08]], c, go(c, a, L), { bend: a < -1.5 ? -.2 : .2, seed: s.sd() }); s.part(f, col, { w: 1.5 }); } fid(c, UP - .1, 46, PALE, .05, false); s.part(blob(c, 7, 6, { seed: 3 }), PALE, { w: 1.2 }); }
  // 3: fading flower
  s.reseed(13);
  { const S = stem(3, [[556, 620], [528, 460], [540, 330], [522, 262], [486, 254]], 17, 10); fid(S.at(.16).p, -.3, 150, GREEN, .3); fid(S.at(.3).p, -2.8, 128, PALE, -.3); fid(S.at(.44).p, -.5, 105, mix(PALE, DRY, .4), .3); S.draw(); const c = go(S.t.spine.at(-1), P, 4), D = P / 2 + .2;
    for (const [o, L, col] of [[-.9, 78, mix(ROSE, DRY, .6)], [.9, 88, mix(ROSE, DRY, .5)], [-.5, 118, mix(ROSE, DRY, .35)], [.42, 112, mix(ROSE, DRY, .65)], [-.05, 124, mix(ROSE, DRY, .45)]]) petal(go(c, D + o, 14), D + o, L, col, o * -.35, .72);
    s.part(blob(go(c, D, 24), 24, 20, { seed: 8, rotA: D }), PLUM, { w: 1.4 }); for (let i = -3; i <= 3; i++) { const e = go(go(c, D, 30), D + i * .28, 36); s.line([go(c, D, 28), e], { w: 1, noBreak: true, color: '#e8c56a' }); s.dots([e], { r: 3, color: DRY, op: 1 }); }
    sepals(c, D, 46, mix(TEAL, DRY, .35), [-1.7, 1.7, -1.05, 1.05]); }
  // 5: opening flower, side on
  s.reseed(15);
  { const S = stem(5, [[890, 640], [922, 500], [930, 390]], 17, 11); fid(S.at(.18).p, -2.85, 118, TEAL, -.3); fid(S.at(.32).p, -.3, 122, GREEN, .3); fid(S.at(.55).p, -.55, 98, PALE, .25); S.draw(); const c = S.t.spine.at(-1), A = UP + .18;
    for (const [o, L] of [[-.62, 122], [.62, 124], [-.28, 136], [.3, 138], [0, 142]]) petal(go(c, A, 16), A + o, L, mix(ROSE, PLUM, .3), o * .3, .9);
    s.at(s.z + 1); for (let i = -4; i <= 4; i++) { const e = go(go(c, A, 20), A + i * .12, 94 - Math.abs(i) * 3); s.line([go(c, A, 30), e], { w: 1.1, noBreak: true, color: '#e8c56a' }); s.dots([e], { r: 3.6, color: OCH, op: 1 }); }
    for (const [o, L] of [[-.8, 104], [.82, 106], [-.36, 92], [.4, 94]]) petal(go(c, A, 10), A + o, L, ROSE, o * .5, 1.05); sepals(c, A, 52, TEAL, [-1.2, 1.2, -.6, .6, 0]); }
  // 4: the open flower
  s.reseed(14);
  { const S = stem(4, [[716, 620], [738, 440], [724, 250]], 20, 13); fid(S.at(.13).p, -2.75, 158, TEAL, -.3); fid(S.at(.22).p, -.4, 150, GREEN, .3); fid(S.at(.36).p, -2.5, 140, GREEN, -.22); fid(S.at(.47).p, -.7, 118, TEAL, .2); S.draw(); const c = S.t.spine.at(-1); for (const a of [.4, 1.2, 1.95, 2.75]) s.part(form([[0, .1], [.5, .16], [1, 0], [.5, -.16], [0, -.1]], c, go(c, a, 128), { seed: s.sd() }), TEAL, { w: 1.4 }); face(c, 142, UP + .1); }

  // ---- the rootstock, tail to head
  s.reseed(40);
  const body = (i) => {
    const q = node(i), r = R[i], a = q.a, at = (x, y) => go(go(q.p, a, x), a + P / 2, y), u = i / 9, col = mix(mix(DRY, C.rust, .25), mix(C.olive, C.sap, .55), Math.pow(u, .8));
    const pts = []; for (let k = 0; k < 14; k++) { const t = k / 14 * P * 2, c = Math.cos(t), sn = Math.sin(t); pts.push(at(r * 1.2 * Math.sign(c) * Math.pow(Math.abs(c), .8) + s.rand(-2, 2), r * .82 * Math.sign(sn) * Math.pow(Math.abs(sn), .85) + s.rand(-2, 2))); }
    s.part(spline(pts, true, 2), col, { w: 2, paint: { angle: a + P / 2, wet: .8, streak: 1.3 } });
    // a band round each joint
    const band = [at(-r * .5, -r * .74), at(-r * .34, -r * .3), at(-r * .3, r * .1), at(-r * .42, r * .72), at(-r * .12, r * .8), at(r * .02, r * .1), at(-r * .02, -r * .35), at(-r * .16, -r * .8)];
    s.paint(spline(band, true, 2), i === 9 ? ROSE : mix(OCH, C.rust, i % 2 ? .55 : .1), { angle: a + P / 2, wet: .5, wander: 1.4 });
    for (const x of [-.36, -.08]) s.line(spline([at(r * (x - .08), -r * .76), at(r * (x + .1), -r * .3), at(r * (x + .13), r * .15), at(r * (x), r * .78)], false, 2), { w: 1.3 });
    for (const x of [.3, .5, .72]) s.line(spline([at(r * x, -r * (.7 - x * .25)), at(r * (x + .13), 0), at(r * x, r * (.72 - x * .25))], false, 2), { w: .7, noBreak: true });
    s.at(s.z + 1); for (const y of [-.42, -.14, .16, .42]) s.dots([at(r * .17, y * r)], { r: 4.4, color: i === 9 ? OCH : PLUM, op: 1 });
    for (let k = 0; k < 9; k++) { const t = -2.5 + k * .24, b = at(r * 1.12 * Math.cos(t), r * .8 * Math.sin(t)); s.line([b, go(b, a + t, 7), go(b, a + t + .2, 13)], { w: .7, noBreak: true }); }
  };
  // feelers go behind the head
  const hq = node(9);
  for (const [a, k, L] of [[-1.0, 1, 1], [-1.72, 1, .85]]) { const b = go(hq.p, a, 34), pts = [b, go(b, a, 40 * L), go(b, a + k * .1, 84 * L)], c = go(pts[2], a + k * P / 2, 22 * L); for (let j = 1; j <= 9; j++) pts.push(go(c, a - k * P / 2 + k * j * .8, 22 * L * (1 - j * .08))); s.part(tube(pts, 8, 2.5), PALE, { w: 1.3 }); }
  // scaly growing tip in front of the head
  { const link = s.part(tube(path.filter((_, i) => i % 24 === 0).concat([path.at(-1)]), 84, 84), mix(DRY, C.olive, .55), { w: 1.8 }); s.hatch(link.spine, 34, { w: .8, gap: 5 }); }
  for (let i = 0; i < 10; i++) {
    if (i === 9) { const a = hq.a + .1; for (const [o, L, c] of [[-.55, 88, ROSE], [.5, 84, mix(ROSE, OCH, .3)], [0, 108, mix(ROSE, PLUM, .3)]]) { const b = go(hq.p, a + o, 18), f = form([[0, .28], [.45, .34], [.8, .16], [1, 0], [.8, -.16], [.45, -.34], [0, -.28]], b, go(b, a + o * .55, L), { bend: -.1, seed: s.sd() }); s.part(f, c, { w: 1.6 }); } }
    body(i);
    const q = node(i), top = [q.p[0], q.p[1] - R[i] * .72];
    if (i > 0 && i < 9) { // collar of little scales where the shoot leaves the joint
      for (const [dx, h, d] of [[-17, 30, -9], [17, 30, 9], [0, 25, 1]]) s.part(spline([[top[0] + dx - 14, top[1] + 9], [top[0] + dx - 9 + d * .5, top[1] - h * .5], [top[0] + dx + d, top[1] - h], [top[0] + dx + 10 + d * .5, top[1] - h * .45], [top[0] + dx + 14, top[1] + 9], [top[0] + dx, top[1] + 15]], true, 1.5), mix(DRY, GREEN, i / 9), { w: 1.4, paint: { angle: UP } });
    }
  }
  // the bare stump at the tail
  s.reseed(60);
  { const q = node(0), b = [q.p[0], q.p[1] - 26]; const t = s.part(tube([b, [b[0] - 6, b[1] - 34], [b[0] - 2, b[1] - 64]], 26, 21), DRY, { w: 1.6 }); s.hatch(t.spine, 7, { w: .7, gap: 6 }); const e = t.spine.at(-1); s.part(blob(e, 13, 6, { seed: 3 }), '#e3cf9f', { w: 1.4 }); s.line(blob(e, 6, 2.6, { seed: 4 }), { w: .8, noBreak: true }); }
  // the scar like an eye
  { const e = go(go(hq.p, hq.a, 20), hq.a - P / 2, 13); s.part(blob(e, 11, 10, { seed: 6 }), '#efe3b4', { w: 1.5 }); s.part(blob(go(e, hq.a, 2), 5, 5.5, { seed: 7 }), '#2c1b1d', { w: 1 }); }
  return s;
};
