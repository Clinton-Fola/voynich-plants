// Snailcrook (invented).
//   roots   a squat striped bulb with a skirt of thin roots and two small daughter bulbs
//   strange the single stem winds itself into a great spiral, like a snail shell or a bishop's crook, and never unrolls
//   stem    jointed like a horsetail, each joint in a toothed collar; green at the ground, turning russet toward the middle
//   leaves  low, round, scalloped, on long stalks, with a dark band; on the stem only small blades at the joints
//   flower  blue bells hang off the outer edge, largest where the spiral begins, then buds; one ochre star in the very centre
//   colour  greens, russet, dull blue, ochre, tan
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade, form } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .35), COOL = mix(C.teal, C.sap, .35), RUSSET = '#a4552f', BLUE = '#40639c', GOLD = '#c99a3a', SKIN = mix(C.tan, '#b56a4a', .35);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], TAU = Math.PI * 2, UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1080, h: 1400, seed: 48, title: 'Snailcrook' });
  const O = [560, 500];

  // the path: up from the bulb, then round and in, two turns and a half
  const pts = [[530, 1200], [476, 1050], [372, 900], [292, 740]];
  for (let i = 0; i <= 46; i++) { const u = i / 46, th = Math.PI - .28 + u * TAU * 2.42, r = lerp(300, 62, u ** .92) * (1 + .018 * Math.sin(i * 1.3)); pts.push([O[0] + Math.cos(th) * r, O[1] + Math.sin(th) * r * .97]); }
  for (const [d, r] of [[.5, 54], [1.05, 40], [1.6, 22], [2.1, 4]]) { const th = Math.PI - .28 + TAU * 2.42 + d; pts.push([O[0] + Math.cos(th) * r, O[1] + Math.sin(th) * r]); } // and in to the star
  const path = spline(pts, false, 2), W = (t) => lerp(25, 6.5, t ** .8);
  const N = 42, joint = (i) => (i / N) ** .93; // joints get closer toward the middle

  // ---- a round scalloped leaf; c is where the stalk meets it
  const round = (c, a, R, color, squash) => {
    const P = (d, r) => { const x = Math.cos(d) * r * R, y = Math.sin(d) * r * R * squash; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
    const rad = (d) => (.8 + .24 * Math.cos(d)) * (1 - .35 * Math.exp(-(((Math.PI - Math.abs(d)) / .3) ** 2)));
    const n = 13, out = [P(Math.PI, .06)], k = s.rand(0, 5), rs = [];
    for (let i = 0; i < n; i++) rs.push(s.rand(.95, 1.06));
    for (let i = 0; i < n; i++) for (const [f, h] of [[.06, .93], [.3, 1.03], [.55, 1.07], [.8, 1.02]]) { const d = lerp(-2.78, 2.78, (i + f) / n); out.push(P(d, rad(d) * h * rs[i])); }
    const o = spline(out, true, 2);
    s.part({ outline: o, mid: [c, P(0, 1)], angle: a }, color, { w: 1.7, rib: false, paint: { wet: .5 } });
    const band = []; for (let i = 0; i <= 26; i++) { const d = lerp(-2.5, 2.5, i / 26); band.push(P(d, rad(d) * (.66 + (i % 2) * .05))); } for (let i = 26; i >= 0; i--) { const d = lerp(-2.5, 2.5, i / 26); band.push(P(d, rad(d) * (.45 + (i % 2) * .03))); }
    s.paint(spline(band, true, 2), shade(mix(color, RUSSET, .3), -.25), { angle: a, wet: .3 });
    for (let i = 0; i < 9; i++) { const d = lerp(-2.45, 2.45, i / 8) + s.rand(-.05, .05), q = P(d + .03, rad(d) * .5), L = rad(d); s.line(spline([c, q, P(d, L * .85)], false, 2), { w: 1, noBreak: true }); for (const e of [-1, 1]) s.line(spline([P(d + .02, L * .56), P(d + e * .09, L * .74), P(d + e * .17, L * .88)], false, 2), { w: .65, noBreak: true }); }
    s.part(blob(c, 6, 6, { seed: s.sd() }), GREEN, { w: 1.1 });
  };

  // ---- a bell. p is on the stem's outer edge, a is the way it leaves the stem, b the way the bell faces
  const bell = (p, a, b, k) => {
    const h = go(go(p, a, 24 * k), b, 10 * k), at = (x, y) => go(go(h, b, y * k), b + Math.PI / 2, x * k);
    s.part(tube([go(p, a, -9), go(p, a, 16 * k), h, at(0, 6)], 6.5, 5), GREEN, { w: 1.2 });
    s.at(s.z + 1);
    // the inside of the mouth, then the outer wall with its points
    s.part(spline([at(-47, 88), at(-24, 76), at(0, 73), at(24, 76), at(47, 88), at(24, 99), at(0, 102), at(-24, 99)], true, 2), shade(BLUE, .5), { w: 1.2, paper: '#f3ecd6' });
    for (const [x, y] of [[-14, 112], [0, 120], [13, 110]]) { s.line([at(x * .4, 80), at(x * .8, 98), at(x, y)], { w: 1, noBreak: true }); s.part(blob(at(x, y), 5.2 * k, 4.4 * k, { n: 18, seed: s.sd() }), GOLD, { w: 1 }); }
    const w = [at(-9, 2), at(-26, 16), at(-31, 42), at(-36, 70), at(-54, 93), at(-37, 90), at(-28, 85), at(-17, 104), at(-6, 86), at(6, 85), at(19, 103), at(29, 84), at(38, 90), at(55, 91), at(37, 70), at(32, 42), at(26, 16), at(9, 2)];
    s.part(spline(w, true, 1.6), BLUE, { w: 1.7, paint: { angle: b, wet: .6 } });
    s.paint(spline([at(-20, 20), at(-25, 45), at(-28, 70), at(-15, 72), at(-13, 45), at(-10, 22)], true, 2), shade(BLUE, .32), { angle: b });
    for (const x of [-22, -8, 7, 21]) s.line(spline([at(x * .7, 16), at(x * 1.05, 46), at(x * 1.25, 80 + (Math.abs(x) < 10 ? 0 : 12))], false, 2), { w: .7, noBreak: true });
    for (const x of [-17, 17, 0]) s.part(form([[0, .2], [.4, .26], [1, 0], [.4, -.26], [0, -.2]], at(x * .4, -4), at(x * 1.35, 30 - Math.abs(x) * .2), { seed: s.sd() }), GREEN, { w: 1.1, rib: false });
  };
  const bud = (p, a, b, k) => { const h = go(p, a, 15 * k); s.part(tube([go(p, a, -7), h, go(h, b, 6 * k)], 5, 4), GREEN, { w: 1.1 }); s.part(form([[0, .2], [.35, .3], [.7, .27], [1, .04], [.7, -.25], [.35, -.3], [0, -.2]], h, go(h, b, 54 * k), { seed: s.sd() }), mix(BLUE, GREEN, .2), { w: 1.4, rib: false }); for (const d of [-.1, .1]) s.line([go(go(h, b, 16 * k), b + 1.57, d * 60 * k), go(h, b, 48 * k)], { w: .6, noBreak: true }); s.part(form([[0, .26], [.5, .3], [1, 0], [.5, -.3], [0, -.26]], go(h, b, -3), go(h, b, 24 * k), { seed: s.sd() }), GREEN, { w: 1.1, rib: false }); };

  // ---- roots, then the round leaves behind
  s.reseed(3);
  for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, b = [528 + u * 66, 1284 - Math.abs(u) * 14], e = [528 + u * 215 + s.rand(-18, 18), 1360 - Math.abs(u) ** 2 * 32 + s.rand(-10, 14)]; s.part(root([b, [lerp(b[0], e[0], .35) + s.rand(-6, 6), lerp(b[1], e[1], .6)], [lerp(b[0], e[0], .7), lerp(b[1], e[1], .75) + s.rand(-6, 10)], e], 6.5, .8), C.tan, { w: 1 }); }
  s.reseed(6);
  for (const [c, a, R, col, q] of [[[250, 1052], Math.PI + .1, 135, COOL, .9], [[780, 1010], -.3, 142, GREEN, .92], [[330, 1190], Math.PI - .25, 118, GREEN, .82], [[748, 1184], .22, 138, COOL, .85]]) {
    s.part(tube([[525 + (c[0] > 525 ? 10 : -10), 1196], [lerp(525, c[0], .45), lerp(1190, c[1], .72) - 12], c], 11, 7), mix(GREEN, RUSSET, .25), { w: 1.4 }); round(c, a, R, col, q);
  }

  // ---- what grows at the joints, before the stem covers the cut ends
  s.reseed(12);
  const edge = (t) => { const q = along(path, t); return { p: go(q.p, q.a - Math.PI / 2, W(t) * .8), out: q.a - Math.PI / 2, a: q.a }; };
  const droop = (a, k) => a + (Math.cos(a) < 0 ? -1 : 1) * k; // turn a bell toward the ground
  const blade = (e, L, col) => s.part(form([[0, .1], [.3, .16], [.65, .12], [1, 0], [.65, -.09], [.3, -.12], [0, -.1]], go(e.p, e.out, -4), go(e.p, e.out + .55, L), { bend: s.rand(-.12, -.05), seed: s.sd() }), col, { w: 1.2 });
  let big = 0;
  for (let i = 3; i < N - 4; i++) {
    const t = joint(i), e = edge(t), col = mix(GREEN, RUSSET, Math.max(0, t * 1.1 - .3));
    if (t < .2) { blade(e, 92 - i * 4, i % 2 ? GREEN : COOL); continue; }
    const k = Math.cos(e.out) < 0 ? [.5, .28, .62, .4][big % 4] : [.35, .7, .45, .6][big % 4];
    if (t < .47) { if (i % 2) blade(e, 40, col); else { bell(e.p, e.out, droop(e.out, k), 1.34 - big * .07); big++; } }
    else if (t < .565) { bud(e.p, e.out, droop(e.out, .4), lerp(1.25, .62, (t - .47) / .1)); }
    else blade(e, lerp(38, 22, t), col);
  }

  // ---- the jointed stem, from the middle outward so each collar sits over the next piece
  s.reseed(15);
  for (let i = N - 1; i >= 0; i--) {
    const t0 = joint(i), t1 = Math.min(1, joint(i + 1) + .004), l = [], r = [], n = 12, col = mix(GREEN, RUSSET, Math.min(1, Math.max(0, t0 * 1.15 - .2)));
    for (let j = 0; j <= n; j++) { const t = lerp(t0, t1, j / n), q = along(path, t), w = W(t) * (1 + .13 * (j / n) ** 5 - .05 * Math.sin(Math.PI * j / n)); l.push(go(q.p, q.a + Math.PI / 2, w)); r.push(go(q.p, q.a - Math.PI / 2, w)); }
    const e = along(path, t1), w = W(t1) * 1.13, teeth = []; for (let k = 0; k <= 6; k++) teeth.push(go(go(e.p, e.a + Math.PI / 2, w * (1 - k / 3)), e.a, k % 2 ? 9 * W(t1) / 22 + 2 : 0));
    const mida = along(path, (t0 + t1) / 2).a;
    s.part([...l, ...teeth, ...r.reverse()], col, { w: 1.5, paint: { angle: mida, wet: .5, wander: 1.4 } });
    for (const k of [-.5, 0, .5]) { const v = []; for (let j = 1; j <= 8; j++) { const t = lerp(t0, t1, j / 9), q = along(path, t); v.push(go(q.p, q.a + Math.PI / 2, W(t) * k)); } s.line(v, { w: .6, noBreak: true }); }
    s.paint([-.95, -.55].flatMap((k, m) => { const v = []; for (let j = 0; j <= 6; j++) { const t = lerp(t0, t1, (m ? 6 - j : j) / 6.5), q = along(path, t); v.push(go(q.p, q.a + Math.PI / 2, W(t) * -k)); } return v; }), shade(col, -.25), { angle: mida, wander: .8 });
  }

  // ---- the star at the centre
  s.reseed(19);
  const F = [O[0] - 2, O[1] + 2];
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2 + s.rand(-.07, .07); const f = s.part(form([[0, .1], [.35, .24], [.7, .2], [1, 0], [.7, -.2], [.35, -.23], [0, -.1]], go(F, a, 6), go(F, a, s.rand(48, 55)), { seed: s.sd() }), i % 2 ? GOLD : shade(GOLD, .22), { w: 1.4 }); }
  s.part(blob(F, 14, 13, { seed: 4 }), RUSSET, { w: 1.4 }); s.at(s.z + 1); for (let i = 0; i < 12; i++) s.dots([go(F, i * 2.4, 10 * Math.sqrt(i / 12))], { r: 1.6, color: '#f0dfae', op: 1 });

  // ---- the bulbs
  s.reseed(22);
  const bulb = (c, k, lean2) => {
    const at = (x, y) => [c[0] + x * k + y * lean2 * k, c[1] + y * k];
    s.part(spline([at(-37, -84), at(-34, -62), at(-72, -32), at(-90, 8), at(-68, 46), at(-20, 60), at(24, 60), at(72, 42), at(88, 4), at(68, -34), at(36, -62), at(39, -84), at(18, -74), at(0, -84), at(-18, -73)], true, 2), SKIN, { w: 1.9 * Math.max(.75, k), paint: { angle: Math.PI / 2, wet: .7 } });
    for (const x of [-72, -48, -24, 0, 25, 50, 73]) s.line(spline([at(x * .2, -72), at(x * .72, -36), at(x, 6), at(x * .72, 38), at(x * .3, 56)], false, 2), { w: .8 * Math.max(.8, k) });
    for (const x of [-60, -12, 38]) s.paint(spline([at(x * .25, -60), at(x * .75, -34), at(x, 6), at(x * .7, 38), at((x + 16) * .72, 38), at(x + 16, 6), at((x + 14) * .75, -34)], true, 2), shade(RUSSET, -.12), { angle: Math.PI / 2, wander: 1.2 });
  };
  bulb([432, 1282], .36, .3); bulb([636, 1284], .32, -.35); bulb([528, 1250], 1, 0);
  return s;
};
