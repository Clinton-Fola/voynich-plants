// Duskwing (made up)
//   root      a silk-bound cocoon, held in the ground by its own threads
//   stem      soft and furry, swelling into a ringed, moth-like body at every joint
//   leaves    in fours: two forewings and two hindwings, so each joint is a moth clinging to the stem. Bands, eyespots
//   flower    one night-blue trumpet with a fringed mouth, two feathered antennae and a long coiled tongue
//   buds      chrysalises, hanging from hooked stalks
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const GREEN = mix(C.sap, C.olive, .25), TEAL = mix(C.teal, C.sap, .3), OCH = '#c99a45', RUST = '#a9502f', DARK = '#33242a', SILK = '#dccba0', BLUE = mix(C.indigo, C.ultra, .45), FUR = mix('#8b6a42', C.olive, .25);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1440, seed: 32, title: 'Duskwing' });
  const stem = tube([[500, 1120], [488, 960], [508, 760], [494, 560], [506, 400], [500, 300]], 24, 13);

  // ---- silk anchors, then the cocoon
  s.reseed(1);
  for (const [a, l, w] of [[2.75, 250, 7], [2.35, 210, 6], [2.0, 190, 5], [.35, 260, 7], [.75, 215, 6], [1.12, 190, 5], [3.05, 180, 5], [.08, 190, 5]]) {
    const b = go([500, 1215], a, 60), e = go([500, 1205], a, l), m = go(b, a + s.rand(-.35, .35), l * .4);
    const rt = s.part(root([b, m, e], w * 1.7, 1), SILK, { w: 1.1 });
    for (const [q, k] of [[.6, -.7], [.72, .6], [.84, -.5]]) { const c = along(rt.spine, q); s.line(spline([c.p, go(c.p, c.a + k, 18), go(c.p, c.a + k * 1.5, 42)], false, 3), { w: .8, noBreak: true }); }
  }
  const coc = (y, u) => [500 + 6 * Math.sin(y * 3) + u * 84 * Math.pow(Math.sin(Math.PI * (.08 + .84 * y)), .72), 1092 + y * 262];
  const side = (u) => Array.from({ length: 12 }, (_, i) => coc(i / 11, u));
  s.part(spline([...side(-1), ...side(1).reverse()], true, 3), SILK, { w: 1.9, paint: { angle: .2, wet: .5 } });
  // crossing bands of thread, with the dark pupa showing through a slit
  for (let i = 0; i < 15; i++) { const y = .05 + i * .062, d = i % 2 ? .05 : -.04; s.line(spline([-1, -.5, 0, .5, 1].map((u) => { const p = coc(Math.min(.99, Math.max(.01, y + u * d)), u * .97); return [p[0], p[1] + (1 - u * u) * 13]; }), false, 4), { w: i % 3 ? .8 : 1.3, noBreak: true }); }
  const slit = spline([[494, 1150], [472, 1195], [470, 1250], [492, 1296], [516, 1250], [517, 1195]], true, 3);
  s.part(slit, '#7b4328', { w: 1.6, paint: { angle: UP } });
  for (let i = 0; i < 6; i++) s.line(spline([[475 + (i === 0 ? 8 : 0), 1182 + i * 18], [494, 1190 + i * 18], [514 - (i === 0 ? 6 : 0), 1181 + i * 18]], false, 3), { w: 1, noBreak: true });
  for (const x of [484, 503]) s.line(spline([[494, 1154], [x, 1170], [x + (x < 494 ? -4 : 5), 1184]], false, 3), { w: .9, noBreak: true });

  // ---- wings. Shapes lie along x from the body; y+ is the trailing side
  const FORE = [[0, -.05], [.22, -.17], [.5, -.25], [.78, -.25], [1, -.16], [.985, -.03], [.93, .06], [.94, .16], [.86, .23], [.85, .33], [.7, .34], [.45, .22], [.2, .13], [0, .06]];
  const HIND = [[0, -.08], [.25, -.24], [.55, -.33], [.83, -.24], [.88, -.1], [.98, 0], [.92, .1], [.96, .2], [.84, .26], [.98, .5], [.86, .52], [.66, .36], [.4, .27], [.15, .14], [0, .07]];
  const wing = (T, b, a, L, side, base, band, eye, { edgeFrom, edgeTo, eyeAt, eyeR, kink = 0 }) => {
    const jit = T.map(() => s.rand(-.012, .012));
    const at = (x, y) => go(go(b, a + side * kink * x, x * L), a + side * (kink * x + Math.PI / 2), y * L);
    const raw = T.map(([x, y], i) => [x + jit[i], y - jit[i]]), out = spline(raw.map(([x, y]) => at(x, y)), true, 3);
    s.part(out, base, { w: 1.7, paint: { angle: a, wet: .5 } });
    const rim = spline(raw.slice(edgeFrom, edgeTo + 1), false, .03), sc = (k) => (k < .8 ? rim.slice(1, Math.round(rim.length * .84)) : rim).map(([x, y]) => at(x * k, y * k));
    const area = (k1, k2) => [...sc(k1), ...sc(k2).reverse()];
    s.paint(area(.985, .9), band, { angle: a + 1.57, wander: 1, inset: .4 });
    s.paint(area(.72, .63), mix(band, base, .25), { angle: a + 1.57, wander: 1, inset: .4 });
    for (const k of [.9, .72, .63]) s.line(sc(k), { w: .9, noBreak: true });
    for (let i = 0; i < 8; i++) { const [x, y] = rim[Math.round((i + .5) / 8 * (rim.length - 1))]; s.line(spline([at(.06, y * .06), at(x * .45, y * .38), at(x * .97, y * .97)], false, 4), { w: .7, noBreak: true }); }
    // cell line near the body
    s.line(spline([at(.3, T[1][1] * .8), at(.38, 0), at(.32, .1)], false, 3), { w: .8, noBreak: true });
    const e = at(...eyeAt), R = eyeR * L; s.at(s.z + 1);
    s.part(blob(e, R, R * .9, { seed: s.sd(), rotA: a }), eye, { w: 1.4 });
    s.part(blob(e, R * .62, R * .56, { seed: s.sd(), rotA: a }), DARK, { w: .8 });
    s.part(blob(go(e, UP - .4, R * .2), R * .2, R * .17, { seed: s.sd() }), '#e9dcb8', { w: .5 });
  };
  const moth = (t, L, tilt, base, hind, band, eye) => {
    const c = along(stem.spine, t), up = c.a;
    for (const sd of [-1, 1]) wing(HIND, go(c.p, up + Math.PI, L * .07), up + sd * (1.98 + tilt * sd + s.rand(-.05, .05)), L * .72 * s.rand(.95, 1.05), sd, hind, band, base, { edgeFrom: 3, edgeTo: 9, eyeAt: [.62, .02], eyeR: .1, kink: .1 });
    for (const sd of [-1, 1]) wing(FORE, go(c.p, up, L * .05), up + sd * (1.2 + tilt * sd + s.rand(-.05, .05)), L * s.rand(.95, 1.05), sd, base, band, eye, { edgeFrom: 4, edgeTo: 10, eyeAt: [.52, -.03], eyeR: .085, kink: .12 });
  };

  // ---- hanging chrysalis buds, behind everything
  const bud = (t, pts, k) => {
    const o = along(stem.spine, t).p, st = tube([o, ...pts.map(([x, y]) => [o[0] + x, o[1] + y])], 8, 4); s.part(st, FUR, { w: 1.3 });
    const p = st.spine.at(-1), at = (x, y) => [p[0] + x * k, p[1] + y * k];
    s.part(spline([at(-4, -3), at(-17, 12), at(-23, 38), at(-15, 74), at(1, 104), at(13, 74), at(21, 38), at(18, 12), at(5, -3)], true, 3), mix(BLUE, C.teal, .35), { w: 1.5, paint: { angle: UP } });
    for (let i = 0; i < 5; i++) { const w = 17 - i * 2.8; s.line(spline([at(-w, 44 + i * 11), at(0, 50 + i * 11), at(w, 43 + i * 11)], false, 3), { w: .9, noBreak: true }); }
    s.line(spline([at(-3, 0), at(-10, 22), at(-3, 46)], false, 3), { w: 1, noBreak: true }); s.line(spline([at(4, 0), at(12, 20), at(5, 46)], false, 3), { w: 1, noBreak: true });
    s.part(spline([at(-8, -6), at(-15, 8), at(-7, 14), at(0, 7), at(8, 15), at(16, 7), at(8, -6)], true, 2), GREEN, { w: 1.2 });
  };

  s.part(stem, FUR, { w: 1.7, paint: { dry: 1.6 } });
  s.reseed(3); moth(.19, 372, .03, GREEN, OCH, RUST, OCH);
  s.reseed(4); moth(.48, 302, -.05, OCH, TEAL, mix(DARK, RUST, .5), '#d9b872');
  s.reseed(5); moth(.74, 226, .05, TEAL, mix(RUST, OCH, .3), DARK, OCH);

  s.reseed(2);
  bud(.9, [[-60, -40], [-140, -52], [-182, -4]], .9); bud(.94, [[60, -28], [150, -46], [196, 0]], 1);
  { const k = Math.floor(stem.spine.length * .73); s.part(tube(stem.spine.slice(k).filter((_, i, a) => i % 14 === 0 || i === a.length - 1), 16, 13), FUR, { w: 1.7, paint: { dry: 1.6 } }); }

  // ---- furry stem and the three bodies on top of the wing joints
  s.reseed(6);
  const body = (t, L, col) => {
    const c = along(stem.spine, t), a = c.a, at = (x, y) => go(go(c.p, a, y * L), a + Math.PI / 2, x * L);
    s.part(spline([at(0, .2), at(-.05, .17), at(-.075, .08), at(-.055, 0), at(-.062, -.1), at(-.045, -.22), at(0, -.32), at(.047, -.22), at(.06, -.1), at(.055, 0), at(.075, .08), at(.05, .17)], true, 3), col, { w: 1.7, paint: { angle: a } });
    for (let i = 0; i < 7; i++) { const y = -.01 - i * .038, w = .055 - Math.max(0, i - 3) * .008; s.line(spline([at(-w, y + .008), at(0, y - .012), at(w, y + .008)], false, 3), { w: 1.1, noBreak: true }); }
    for (let i = 0; i < 26; i++) { const x = s.rand(-.055, .055), y = s.rand(.03, .14); s.line([at(x, y), at(x * 1.15, y + .03)], { w: .7, noBreak: true }); }
    for (const x of [-1, 1]) s.dots([at(x * .032, .165)], { r: L * .011, color: DARK, op: 1 });
  };
  body(.19, 372, mix(FUR, OCH, .3)); body(.48, 302, mix(FUR, RUST, .35)); body(.74, 226, FUR);
  for (let t = .02; t < .97; t += .008) for (const sd of [-1, 1]) { if ([[.19, .13], [.48, .1], [.74, .08]].some(([c, r]) => Math.abs(t - c) < r)) continue; const c = along(stem.spine, t), q = go(c.p, c.a + sd * 1.57, 10 - t * 4); s.line([q, go(q, c.a + sd * s.rand(.8, 1.3), s.rand(6, 11))], { w: .7, noBreak: true }); }
  // the neck of the cocoon grips the stem
  s.part(spline([[470, 1112], [476, 1088], [488, 1096], [499, 1080], [511, 1096], [525, 1087], [530, 1112], [500, 1126]], true, 3), SILK, { w: 1.5 });
  for (let i = -3; i <= 3; i++) s.line([[500 + i * 7, 1098], [500 + i * 8, 1119]], { w: .8, noBreak: true });

  // ---- the flower
  s.reseed(7);
  const P = stem.spine.at(-1);
  const plume = (sd) => {
    const path = spline([go(P, UP + sd * .5, 26), [P[0] + sd * 74, P[1] - 90], [P[0] + sd * 175, P[1] - 172], [P[0] + sd * 290, P[1] - 160 + sd * 12], [P[0] + sd * 330, P[1] - 86 + sd * 14], [P[0] + sd * 288, P[1] - 50 + sd * 10]], false, 3), n = 44;
    for (let i = 3; i < n; i++) { const c = along(path, i / n), l = 44 * Math.sin(Math.PI * (.12 + .8 * i / n)) * s.rand(.9, 1.08); for (const q of [-1, 1]) { const e = go(go(c.p, c.a + q * .95, l * .6), c.a + q * .6, l * .45); s.line(spline([c.p, go(c.p, c.a + q * 1.05, l * .5), e], false, 3), { w: 1.7, noBreak: true, color: i % 2 ? RUST : '#7d4a2b' }); } }
    s.at(s.z + 1); s.part(tube(path.filter((_, i) => i % 16 === 0), 7, 2.5), OCH, { w: 1 });
  };
  plume(-1); plume(1);
  // trumpet, opening upward toward us
  const f = (x, y) => [P[0] + x, P[1] - y], lip = (k, dy = 0) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.283, r = i % 4 === 0 ? 1.13 : i % 4 === 2 ? .94 : 1.04; return f(Math.cos(a) * 88 * k * r, 142 + dy + Math.sin(a) * 40 * k * r); });
  s.part(spline([f(-9, 0), f(-20, 34), f(-34, 72), f(-62, 112), f(-86, 142), f(0, 170), f(86, 142), f(60, 112), f(33, 72), f(19, 34), f(9, 0)], true, 3), BLUE, { w: 1.8, paint: { angle: UP } });
  for (let i = -4; i <= 4; i++) s.line(spline([f(i * 2.5, 12), f(i * 6.8, 64), f(i * 18, 118)], false, 3), { w: .8, noBreak: true });
  s.part(spline(lip(1), true, 2), mix(BLUE, '#8fa5b5', .35), { w: 1.7 });
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; s.line([f(Math.cos(a) * 52, 142 + Math.sin(a) * 22), f(Math.cos(a) * 82, 142 + Math.sin(a) * 36)], { w: .7, noBreak: true }); }
  s.part(blob(f(0, 142), 46, 18, { seed: 5 }), DARK, { w: 1.3 });
  s.at(s.z + 1);
  for (const [x, h] of [[-26, 44], [-12, 60], [16, 58], [30, 42]]) { s.line(spline([f(x * .5, 142), f(x * .8, 142 + h * .5), f(x, 142 + h)], false, 3), { w: 1.5, noBreak: true, color: '#8c6a2c' }); s.at(s.z + 1); s.part(blob(f(x, 146 + h), 6.5, 9, { seed: x + 40 }), OCH, { w: 1 }); }
  // the tongue: out over the lip, down, and curled up tight at the end
  const c0 = f(62, 6), curl = []; for (let i = 0; i <= 46; i++) { const u = i / 46, r = 34 * (1 - u * .86); curl.push([c0[0] + 12 + Math.cos(-1.2 + u * 13.5) * r, c0[1] + Math.sin(-1.2 + u * 13.5) * r]); }
  s.part(tube([f(4, 138), f(34, 122), f(64, 92), f(80, 58), ...curl.filter((_, i) => i % 3 === 0)], 8, 3.5), RUST, { w: 1.2 });
  s.part(blob(f(1, 139), 11, 6, { seed: 3 }), DARK, { w: .7 });
  // furry sepals at the neck
  for (const x of [-1, 1, 0]) s.part(spline([f(x * 8 - 7, -8), f(x * 20 - 8, 14), f(x * 30, 46), f(x * 18 + 8, 14), f(x * 8 + 7, -8)], true, 3), GREEN, { w: 1.3 });
  return s;
};
