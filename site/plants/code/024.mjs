// Fountwort, an invented plant that grows as a fountain
//   root       a bundle of upright pipes, like an organ, each banded and open at the lower end, with a few hairs of root
//   stem       one stout column, red-brown, swollen into a ringed knob under every basin
//   leaves     joined into three basins with scalloped lips, largest at the bottom, each holding a blue pool; long toothed leaves at the foot
//   flower     a jet at the top: arching strands that end in blue drop-shaped bells round one upright gold-lipped trumpet
//   strange    more drop flowers spill on threads over each lip and hang down into the basin below
import { Sheet, C, tube, root, blob, form, leaf, spline, along, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), DEEP = mix(C.sapDeep, C.teal, .35), PALE = mix(C.sap, '#dcd3ae', .5), RED = mix(C.rust, C.red, .3), PIPE = mix(C.tan, C.ochre, .3), PIPE2 = mix(C.rust, C.tan, .45), BLUE = mix(C.indigo, C.ultra, .5), SKY = mix(C.ultra, '#dfe0d2', .42), GOLD = '#d29a2c', THREAD = '#4c5a2e';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], TAU = Math.PI * 2, H = Math.PI / 2;
// a drop: a thin neck that swells into a bell with a three-pointed mouth
const DROP = [[0, .035], [.2, .07], [.45, .2], [.7, .33], [.88, .33], [1.02, .3], [.93, .14], [1.05, 0], [.93, -.14], [1.01, -.31], [.87, -.34], [.68, -.32], [.44, -.19], [.2, -.06], [0, -.035]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1520, seed: 24, title: 'Fountwort' });
  const X = 550;
  const drop = (p, a, L, big = false, col = BLUE) => { const f = s.part(form(DROP, p, go(p, a, L), { bend: s.rand(-.06, .06), seed: s.sd(), wide: s.rand(.92, 1.1) }), col, { w: big ? 1.6 : 1.25, rib: false, paint: { angle: a, wet: .7, wander: big ? 2 : 1 } });
    for (const v of big ? [-.5, -.18, .16, .5] : [-.3, .3]) { const q = [.2, .55, .88].map((d) => { const m = along(f.mid, d); return go(m.p, m.a + H, v * L * .5 * d * .9); }); s.line(spline(q, false, 2), { w: .6, noBreak: true, color: '#17203a' }); }
    const c = go(p, a, L * .12); s.part(blob(c, L * .13, L * .085, { rotA: a, seed: s.sd() }), GREEN, { w: 1 }); };

  // ---- long toothed leaves at the foot
  s.reseed(3);
  const foot = [X, 1172], fl = (tip, w, bend, col) => { const l = s.part(leaf([foot[0] + (tip[0] > X ? 22 : -22), foot[1] + s.rand(-6, 14)], tip, { width: w, peak: .55, bend, teeth: 13, toothDepth: .16 }), col, { w: 1.8, paint: { wet: .6 } }); const L = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]);
    for (let i = 1; i < 12; i++) for (const sd of [-1, 1]) { const at = along(l.mid, .06 + i * .073), r = w * Math.sin(Math.PI * Math.pow(.06 + i * .073, .85)) * .8, a = at.a + sd * .95; s.line(spline([at.p, go(at.p, a, r * .6), go(go(at.p, a, r * .6), a - sd * .35, r * .5)], false, 2), { w: .7, noBreak: true }); } };
  fl([150, 1392], 42, -.2, GREEN); fl([930, 1420], 38, .22, DEEP); fl([84, 1246], 45, -.17, DEEP); fl([1022, 1290], 42, .16, GREEN);

  // ---- the organ-pipe root
  s.reseed(2);
  const G = 1196, pipes = [[-128, 118, 34, 1], [122, 134, 34, 0], [-92, 186, 38, 0], [88, 200, 38, 1], [-48, 238, 42, 1], [46, 226, 42, 0], [0, 270, 46, 1]];
  for (const [dx, len, w] of pipes) for (let i = 0; i < 3; i++) { const p = [X + dx * 1.12 + (i - 1) * w * .28, G + len - 6]; s.part(root([p, [p[0] + (i - 1) * 9 + s.rand(-6, 6), p[1] + 22], [p[0] + (i - 1) * 16 + s.rand(-10, 10), Math.min(1502, p[1] + s.rand(36, 58))]], 5, 1), PIPE2, { w: .9 }); }
  for (const [dx, len, w, k] of pipes) {
    const top = [X + dx * .46, G - 6], bot = [X + dx * 1.12, G + len], t = tube([top, [lerp(top[0], bot[0], .5) + s.rand(-3, 3), lerp(top[1], bot[1], .5)], bot], w * .82, w), a = Math.atan2(bot[1] - top[1], bot[0] - top[0]);
    s.part(t, k ? PIPE : PIPE2, { w: 1.8, paint: { angle: a, wet: .7 } });
    for (const o of [-.24, .1]) s.line(t.spine.slice(8, -8).map((p) => [p[0] + o * w, p[1]]), { w: .6 });
    for (const d of [.42, .8]) { const m = along(t.spine, d).p, b = 8, W = w * .56; s.part(spline([[m[0] - W, m[1] - b], [m[0], m[1] - b + 5], [m[0] + W, m[1] - b], [m[0] + W, m[1] + b], [m[0], m[1] + b + 5], [m[0] - W, m[1] + b]], true, 1.5), k ? RED : GOLD, { w: 1.3 }); }
    { const m = along(t.spine, .62).p; s.part(spline([[m[0] - w * .2, m[1] + 9], [m[0] - w * .17, m[1] - 5], [m[0], m[1] - 13], [m[0] + w * .17, m[1] - 5], [m[0] + w * .2, m[1] + 9]], true, 1.5), '#3d2a22', { w: 1.2 }); }
    s.part(blob(bot, w * .55, 10, { seed: w }), mix(PIPE, '#efdfb8', .5), { w: 1.5 }); s.part(blob(bot, w * .34, 5.5, { seed: w + 1 }), '#3d2a22', { w: 1 });
  }

  // ---- column pieces, basins, and the threads that spill from them
  const column = (y0, y1, w0, w1) => { const t = s.part(tube([[X, y0], [X + s.rand(-5, 5), lerp(y0, y1, .5)], [X, y1]], w0, w1), RED, { w: 2, paint: { angle: H, wet: .7 } }); for (const o of [-.28, -.05, .22]) s.line(t.spine.slice(4, -4).map((p) => [p[0] + o * w1, p[1]]), { w: .7 }); return t; };
  const knob = (y, r) => { for (const [dy, k, c] of [[r * .62, .82, GOLD], [-r * .62, .82, GOLD], [0, 1.12, RED]]) { s.part(blob([X, y + dy], r * k, r * .42, { seed: s.sd() }), c, { w: 1.6, paint: { angle: 0, wet: .5 } }); for (const u of [-.6, -.3, 0, .3, .6]) s.line([[X + u * r * k, y + dy - r * .2], [X + u * r * k * 1.05, y + dy + r * .22]], { w: .6, noBreak: true }); } };
  const basin = (y, rx, ry, depth, n, col) => {
    const lobes = 2 * n, W = (a) => 1 + .05 * Math.abs(Math.sin(a * n / 2)) , m = (a, r) => [X + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r], sc = (k) => spline(Array.from({ length: lobes * 3 }, (_, i) => { const a = i / (lobes * 3) * TAU; return m(a, k * (.95 + .1 * Math.abs(Math.sin(a * n / 2)))); }), true, 2);
    const prof = [[-1, 0], [-.93, .4], [-.68, .76], [-.34, .95], [-.09, 1.04], [.09, 1.04], [.36, .94], [.7, .74], [.94, .38], [1, 0]].map(([x, d]) => [X + x * rx, y + d * depth]);
    s.part(spline([...prof, m(-.8, .6), m(-H, .5), m(-2.3, .6)], true, 3), col, { w: 2.1, paint: { angle: .1, wet: .7, streak: 1.3 } });
    for (let i = 1; i < n + 2; i++) { const u = i / (n + 2) * 2 - 1, a = Math.acos(u), t = m(a, 1.0); s.line(spline([[X + u * rx * .08, y + depth], [X + u * rx * .62, y + depth * .84], [lerp(X + u * rx * .62, t[0], .75), lerp(y + depth * .84, t[1], .5)], t], false, 2), { w: 1, noBreak: true }); if (i < n + 1) { const v = u + 1 / (n + 2), b = m(Math.acos(v), 1); s.line(spline([[X + v * rx * .7, y + depth * .7], [X + v * rx * .96, lerp(y + depth * .7, b[1], .7)]], false, 2), { w: .6, noBreak: true }); } }
    s.part(sc(1.02), mix(RED, GOLD, .25), { w: 2, paint: { angle: 0 } });
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; s.line([m(a, .91), m(a, .985)], { w: .7, noBreak: true }); }
    s.part(spline(Array.from({ length: 30 }, (_, i) => m(i / 30 * TAU, .89 + s.rand(-.008, .008))), true, 3), PALE, { w: 1.6, paint: { angle: 0, wet: .6 } });
    for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; s.line([m(a, .68), m(a + .03, i % 2 ? .8 : .85)], { w: .65, noBreak: true }); }
    s.part(spline(Array.from({ length: 26 }, (_, i) => m(i / 26 * TAU, .64 + .025 * Math.sin(i * 1.9))), true, 3), SKY, { w: 1.5, paint: { angle: 0, wet: .8, streak: 1.5 } });
    for (const [k, a0, a1] of [[.52, .3, 1.5], [.52, 2.0, 3.0], [.4, .7, 2.3], [.5, 3.6, 4.4], [.5, 5.0, 5.9]]) s.line(spline([0, .25, .5, .75, 1].map((d) => m(lerp(a0, a1, d), k)), false, 2), { w: .7, color: '#1d2b52', noBreak: true });
    return m;
  };
  const spill = (m, y, angles, lens, out) => { angles.forEach((a, i) => { const p = m(a, .97), L = lens[i % lens.length] * s.rand(.92, 1.08), c = Math.cos(a), pts = spline([p, [p[0] + c * out * .5, p[1] - 9], [p[0] + c * out, p[1] + L * .3], [p[0] + c * out * 1.15, p[1] + L]], false, 2);
      s.at(s.z + 1); s.line(pts, { w: 1.7, noBreak: true, color: THREAD });
      for (const d of [.46, .72]) { const at = along(pts, d), sd = (i + (d > .5)) % 2 ? 1 : -1; drop(at.p, H - sd * .75, 25 + d * 8, false, i % 3 ? BLUE : SKY); }
      drop(pts.at(-1), H - c * .12, 40, false, BLUE); }); };

  s.reseed(4); column(1206, 1080, 58, 50);
  // small husks where column, pipes and leaves meet
  for (const d of [-52, 52, -28, 28, 0]) s.part(form([[0, .26], [.35, .32], [.75, .2], [1, 0], [.75, -.2], [.35, -.32], [0, -.26]], [X + d, 1222], [X + d * 1.35, 1150 + Math.abs(d) * .2], { seed: s.sd() }), d % 8 ? GREEN : DEEP, { w: 1.6 });
  knob(1118, 44);
  const b1 = basin(968, 330, 92, 134, 11, GREEN);
  s.reseed(5); column(984, 800, 44, 38); knob(824, 35);
  const b2 = basin(706, 232, 66, 104, 9, DEEP);
  s.reseed(6); column(718, 566, 34, 29); knob(584, 27);
  const b3 = basin(492, 150, 44, 78, 7, GREEN);
  // threads: from the bottom basin, then the middle one, then the top one, so the nearer ones fall in front
  s.reseed(7); spill(b1, 968, [3.05, 2.66, 2.25, .92, .5, .09], [150, 170, 138], 30);
  s.reseed(8); spill(b2, 706, [3.08, 2.62, 2.12, 1.05, .56, .05], [168, 190, 200, 178], 26);
  s.reseed(9); spill(b3, 492, [3.0, 2.45, .72, .12], [130, 150], 20);

  // ---- the jet
  s.reseed(10);
  const st = s.part(tube([[X, 500], [X - 3, 440], [X, 384]], 25, 19), RED, { w: 1.8 }); s.line(st.spine.slice(4, -4).map((p) => [p[0] - 4, p[1]]), { w: .7 });
  const J = [X, 372];
  for (const [dx, h, fall, L] of [[-284, 162, 86, 64], [262, 128, 20, 60], [-202, 206, -76, 58], [206, 216, -20, 62], [-120, 262, -150, 54], [132, 246, -112, 57]]) {
    const t = tube([J, [J[0] + dx * .22, J[1] - h * .66], [J[0] + dx * .62, J[1] - h], [J[0] + dx * .93, J[1] - h * .62], [J[0] + dx, J[1] + fall * .5 - 20]], 8, 3.5); s.part(t, GREEN, { w: 1.4 });
    for (const d of [.42, .58, .74]) for (const sd of [-1, 1]) { const at = along(t.spine, d); if (sd < 0 && d > .6) continue; s.part(form([[0, .1], [.5, .2], [1, 0], [.5, -.2], [0, -.1]], at.p, go(at.p, at.a + sd * .9, 22), { seed: s.sd() }), DEEP, { w: 1, rib: false }); }
    drop(t.spine.at(-1), H - Math.sign(dx) * .1, L, true); }
  // ripples where each column stands in its pool
  for (const [y, r] of [[984, 30], [718, 24], [500, 19]]) { s.at(s.z + 1); for (const k of [1, 1.5]) s.line(spline([[X - r * k, y - 3], [X - r * k * .6, y + r * .2 * k], [X, y + r * .3 * k], [X + r * k * .6, y + r * .2 * k], [X + r * k, y - 3]], false, 2), { w: k > 1 ? .8 : 2, noBreak: true, color: k > 1 ? '#1d2b52' : undefined }); }
  // the upright trumpet
  const P = (x, y) => [J[0] + x, J[1] - y];
  s.part(spline([P(-9, -6), P(-15, 50), P(-26, 118), P(-54, 176), P(-74, 206), P(74, 206), P(54, 174), P(27, 116), P(15, 50), P(9, -6)], true, 2), BLUE, { w: 2, paint: { angle: H, wet: .7 } });
  for (const u of [-.8, -.48, -.16, .18, .5, .82]) s.line(spline([P(u * 9, 40), P(u * 24, 112), P(u * 50, 170), P(u * 70, 194)], false, 2), { w: .75, noBreak: true, color: '#17203a' });
  const mouth = (k, sx, amp) => spline(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, r = k * (1 + (i % 4 < 2 ? amp : -amp)); return P(Math.cos(a) * 92 * sx * r, 212 + Math.sin(a) * 31 * r); }), true, 2);
  s.part(mouth(1.03, 1, .07), GOLD, { w: 2 }); s.part(mouth(.78, 1, .02), '#26243f', { w: 1.6, paint: { wet: .2 } });
  s.at(s.z + 1);
  for (const [x, h] of [[-44, 262], [-23, 284], [0, 300], [24, 280], [45, 264]]) { const e = P(x, h); s.line(spline([P(x * .5, 206), P(x * .8, lerp(206, h, .5)), e], false, 2), { w: 2, noBreak: true, color: '#8a5a1e' }); s.part(blob(e, 7, 9, { seed: h }), h > 290 ? RED : GOLD, { w: 1.2 }); }
  for (const d of [-.5, .5, 0]) s.part(form([[0, .2], [.4, .28], [1, 0], [.4, -.28], [0, -.2]], P(0, -14), go(P(0, -14), -H + d, 62), { seed: s.sd() }), d ? DEEP : GREEN, { w: 1.5 });
  return s;
};
