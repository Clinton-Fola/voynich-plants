// Leek (Allium ampeloprasum, the leek group), in flower.
//   roots     a dense mop of white fibrous roots from a flat plate, almost no bulb
//   shaft     long, thick and white: leaf bases wrapped round each other, going green toward the top
//   leaves    in two opposite rows, so the plant is a flat fan; broad straps folded down the middle like a V, blue-green, some bent over
//   scape     one, solid and round, straight up through the middle
//   head      a full ball of hundreds of small purple and white flowers, six tepals each, stamens standing out; the papery hood has dropped
//   tells it  the white shaft with its criss-cross leaf bases, the flat fan, the ball
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const NEAR = mix(mix(C.teal, C.sap, .4), '#8fa39a', .2), FAR = mix(mix(C.sap, C.olive, .1), '#c9cfae', .32), WHITE = '#f4f0e2', LIGHT = '#fbf6e8', PALE = '#ccd2a0', PURPLE = '#7d4a78', LILAC = '#b48aa6', SCAPE = mix(C.sap, C.olive, .2);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 59, title: 'Leek' });
  const X = 492;

  // ---- roots
  s.reseed(2);
  for (let i = 0; i < 26; i++) { const u = (i * 11 % 26) / 25 * 2 - 1, x = X + u * 40, L = 150 - Math.abs(u) * 52 + s.rand(-20, 20); s.part(root([[x, 1206], [x + u * 38 + s.rand(-8, 8), 1206 + L * .35], [x + u * 70 + s.rand(-20, 20), 1212 + L * .72], [x + u * 104 + s.rand(-22, 22), 1210 + L]], 8, 1.2), mix(WHITE, C.tan, .35), { w: 1, paper: LIGHT }); }

  // ---- scape
  const scape = tube([[494, 800], [500, 620], [490, 440], [497, 230]], 24, 17);
  s.part(scape, SCAPE, { w: 1.9 }); for (const k of [-4, 0, 5]) s.line(spline([0, .3, .6, .95].map((t) => { const a = along(scape.spine, t); return go(a.p, 0, k * (1 - t * .3)); }), false, 3), { w: .6 });

  // ---- one leaf: sheath and blade in one outline, painted white at the foot, then green, with the two halves of the fold in two tones
  const leaf = ({ y, d, pts, W, foot = 1190, w0 = 46, w1, flop }) => {
    const x = X, sp = spline([[x + d * w1 * .15, y], ...pts], false, 3), n = 24, end = flop ? .97 : 1, wid = (t) => t < .16 ? lerp(w1, W, t / .16) : flop ? W * (1 - (t - .16) * .22) : W * Math.pow(Math.max(0, 1 - (t - .16) / .84), .6);
    const at = (t, k) => { const q = along(sp, t); return go(q.p, q.a - d * Math.PI / 2, wid(t) * k); }; // k: 1 upper edge, -1 lower edge
    const tip = sp.at(-1), ta = along(sp, .97).a;
    if (flop) { // the bent-over end, its underside toward us
      const e = [go(tip, ta, -6), ...flop], fs = spline(e, false, 3), F = (t, k) => { const q = along(fs, t); return go(q.p, q.a + UP * d, wid(1) * 1.04 * k * Math.pow(1 - t, .55)); }, ts = [0, .15, .35, .55, .75, .9];
      s.part({ outline: spline([...ts.map((t) => F(t, 1)), fs.at(-1), ...ts.slice().reverse().map((t) => F(t, -1))], true, 2), mid: fs, angle: along(fs, .5).a }, FAR, { w: 1.7, rib: false });
      s.line(spline([.02, .3, .6, .93].map((t) => F(t, 0)), false, 2), { w: 1.3, noBreak: true }); for (const k of [-.6, -.3, .3, .6]) s.line(spline([.06, .3, .55, .78].map((t) => F(t, k)), false, 2), { w: .6, noBreak: true }); }
    const ts = Array.from({ length: n - 1 }, (_, i) => (i + 1) / n * end), hi = ts.map((t) => at(t, 1 + s.rand(-.03, .03))), lo = ts.map((t) => at(t, -1 + s.rand(-.03, .03)));
    const lip = [x - d * w1 * 1.03, y + 58], out = [[x - d * w0, foot], [x - d * lerp(w0, w1, .5), lerp(foot, y, .5)], lip, ...hi, ...(flop ? [go(tip, ta, 1)] : [tip]), ...lo.slice().reverse(), [x + d * w1 * 1.02, y + 40], [x + d * lerp(w0, w1, .5), lerp(foot, y, .5)], [x + d * w0, foot], [x + d * w0 * .6, foot + 17], [x - d * w0 * .6, foot + 17]];
    s.part({ outline: spline(out, true, 2.5), mid: sp, angle: UP }, WHITE, { w: 1.9, rib: false, paper: LIGHT, paint: { streak: .4, wet: .1 } });
    // green comes in at the top of the sheath, then the blade's two halves
    const fingers = (xa, xb, ya, yb, len, m = 5) => { const o = []; for (let i = 0; i <= m; i++) { const k = i / m, X0 = lerp(xa, xb, k), Y0 = lerp(ya, yb, k); o.push([X0, Y0 + s.rand(.7, 1.1) * len]); if (i < m) o.push([X0 + (xb - xa) / m * .5, Y0 + s.rand(.1, .4) * len]); } return o; };
    s.paint([[x - d * w1 * .94, y + 66], [x - d * w1 * .3, y + 24], [x + d * w1 * .5, y + 30], [x + d * w1 * .94, y + 50], ...fingers(x + d * w1 * .92, x - d * w1 * .92, y + 92, y + 112, 74)], PALE, { angle: UP, wander: 1, wet: .1, inset: 1 });
    const keel = ts.map((t) => at(t, -.12));
    s.paint([lerpP(lip, hi[0], .35), ...hi, ...(flop ? [] : [tip]), ...keel.slice().reverse(), ...fingers(x + d * w1 * .1, x - d * w1 * .86, y + 36, y + 72, 34, 4)], FAR, { angle: along(sp, .4).a, inset: 1 });
    s.paint([[x + d * w1 * .1, y + 26], ...keel, ...(flop ? [] : [tip]), ...lo.slice().reverse(), ...fingers(x + d * w1 * .94, x + d * w1 * .12, y + 48, y + 36, 38, 4)], NEAR, { angle: along(sp, .4).a, inset: 1 });
    s.line(spline([[x + d * w1 * .1, y + 30], ...keel.filter((_, i) => i % 4 === 1), at(end * .97, -.08)], false, 3), { w: 1.5, noBreak: true });
    for (const k of [-.78, -.56, -.34, .16, .4, .66]) s.line(spline([.1, .25, .42, .58, .72, flop ? .9 : .84].map((t) => at(t, k)), false, 3), { w: .6, noBreak: true });
    for (const k of [-.72, -.4, -.05, .3, .66]) s.line(spline([[x + k * w0, foot - 10 - s.rand(0, 30)], [x + k * lerp(w0, w1, .5), lerp(foot, y, .5)], [x + k * w1, y + 82 + s.rand(-8, 8)]], false, 3), { w: .6 });
  };
  const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  s.reseed(11);
  leaf({ y: 694, d: -1, w1: 26, W: 20, pts: [[440, 600], [396, 500], [366, 420]] });
  leaf({ y: 724, d: 1, w1: 30, W: 25, pts: [[552, 636], [612, 540], [664, 470], [706, 430], [748, 452], [766, 524], [764, 604]] });
  leaf({ y: 764, d: -1, w1: 34, W: 29, pts: [[424, 676], [336, 586], [262, 520], [206, 480], [156, 502], [132, 574], [138, 662]] });
  leaf({ y: 806, d: 1, w1: 38, W: 31, pts: [[574, 728], [690, 660], [806, 622], [900, 640], [942, 696]] });
  leaf({ y: 850, d: -1, w1: 42, W: 32, pts: [[404, 778], [290, 722], [176, 706], [88, 756], [58, 838]] });
  leaf({ y: 894, d: 1, w1: 45, W: 31, pts: [[580, 826], [684, 784], [790, 784], [868, 846], [898, 940]] });
  leaf({ y: 938, d: -1, w1: 48, w0: 54, W: 28, pts: [[404, 880], [310, 846], [220, 862], [160, 936], [146, 1020]] });

  // ---- the root plate
  s.part(spline([[452, 1203], [492, 1210], [534, 1203], [538, 1214], [516, 1226], [492, 1229], [468, 1226], [448, 1214]], true, 2), mix(C.tan, WHITE, .25), { w: 1.6 });
  s.hatch([[456, 1213], [492, 1218], [530, 1213]], 5, { w: .9, gap: 6 });

  // ---- the head
  s.reseed(24);
  const H = [498, 186], R = 124;
  const flower = (c, a, k, col, side) => { // side: 0 facing us, 1 seen from the side, opening toward a
    if (side) { s.at(s.z + 1); for (const q of [-.34, 0, .34]) { const e = go(c, a + q, 30 * k); s.line([go(c, a, 6), e], { w: .8, noBreak: true }); s.dots([e], { r: 2, color: C.ochre, op: 1 }); }
      s.part(form([[0, .1], [.25, .36], [.62, .42], [1, .5], [.78, .18], [1.1, 0], [.78, -.18], [1, -.5], [.62, -.42], [.25, -.36], [0, -.1]], go(c, a, -9 * k), go(c, a, 15 * k), { seed: s.sd() }), col, { w: 1.1, rib: false }); s.line([go(c, a, -7 * k), go(c, a, 12 * k)], { w: .6, noBreak: true }); return; }
    const o = []; for (let i = 0; i < 6; i++) { const b = a + i * Math.PI / 3; o.push(go(c, b - .34, 14 * k), go(c, b, 21 * k * s.rand(.92, 1.08)), go(c, b + .34, 14 * k), go(c, b + Math.PI / 6, 8 * k)); }
    s.part(spline(o, true, 1.5), col, { w: 1.1 });
    for (let i = 0; i < 6; i++) { const b = a + i * Math.PI / 3; s.line([go(c, b, 3), go(c, b, 15 * k)], { w: .5, noBreak: true }); s.dots([go(c, b + Math.PI / 6, 11 * k)], { r: 1.6, color: C.ochre, op: 1 }); }
    s.dots([c], { r: 2.6 * k, color: mix(C.sap, PURPLE, .3), op: 1 }); };
  for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; s.line([go(H, a, 40), go(H, a + .03, R - 4)], { w: 1, noBreak: true, color: SCAPE }); }
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + s.rand(-.05, .05); flower(go(H, a, R + s.rand(-7, 7)), a, s.rand(1.1, 1.28), i % 4 ? PURPLE : LILAC, 1); }
  for (let i = 67; i >= 0; i--) { const a = i * 2.4, r = (R - 8) * Math.sqrt((i + .4) / 68); flower([H[0] + Math.cos(a) * r, H[1] + Math.sin(a) * r], a + s.rand(-.5, .5), 1 - r / R * .16, i % 7 === 3 ? '#e2d3d3' : i % 3 ? mix(PURPLE, LILAC, s.rand(.1, .5)) : LILAC, 0); }
  return s;
};
