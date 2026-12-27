// Okra (Abelmoschus esculentus).
//   roots   a deep tap root with side roots
//   stem    one stout upright stem, green flushed red, sparsely bristly
//   leaves  alternate, on long stalks; heart-based, cut like a hand into 5 to 7 coarsely toothed lobes
//   flower  single in the leaf axils; five broad overlapping pale yellow petals, dark crimson at the base,
//           a central column covered in anthers with deep red stigmas at its end; 7 to 12 thin bracts under it
//   fruit   five-angled, ribbed, tapering to a beak, held upright close to the stem
//   colours greens, pale yellow, crimson, brown
//   tells   upright ribbed pods, yellow flower with a dark eye, hand-shaped leaves; a cut slice shows the five-rayed wheel
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade, form } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), DEEP = mix(C.sapDeep, C.teal, .3), POD = mix(C.sap, '#c9c27a', .42), STEM = mix(C.sap, C.rust, .3), STALK = mix(C.sap, C.rust, .42), YELLOW = '#efdd93', EYE = '#6d1f2c';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 47, title: 'Okra' });

  // ---- a hand-shaped leaf. c is where the stalk meets the blade, a the way the middle lobe points
  const hand = (c, a, R, color, seven = true) => {
    const spec = seven ? [[-2.15, .5], [-1.42, .78], [-.7, .95], [0, 1.06], [.72, .93], [1.45, .8], [2.2, .47]] : [[-1.75, .55], [-.82, .88], [0, 1.06], [.84, .9], [1.8, .52]];
    const L = spec.map(([d, r]) => ({ a: a + d + s.rand(-.06, .06), r: R * r * s.rand(.94, 1.05) }));
    const pts = [go(c, a + Math.PI, R * .01)], sinus = (i) => { const p = L[i], q = L[i + 1]; return go(c, (p.a + q.a) / 2, Math.min(p.r, q.r) * s.rand(.36, .43)); };
    const S = L.slice(0, -1).map((_, i) => sinus(i));
    S.unshift(go(c, L[0].a - .5, L[0].r * .5)); S.push(go(c, L.at(-1).a + .5, L.at(-1).r * .5));
    const edge = (from, lobe, side, back) => {
      const tip = go(c, lobe.a, lobe.r), m = go(go(c, lobe.a, lobe.r * .68), lobe.a + side * Math.PI / 2, lobe.r * (seven ? .165 : .2)), cv = spline([from, m, tip], false, 2), k = 4, out = [];
      for (let j = 0; j < k; j++) { const p = along(cv, (j + .1) / k), q = along(cv, (j + .72) / k), h = lobe.r * .05 * (1 - j * .16) * s.rand(.7, 1.25); if (j) out.push(p.p); out.push(along(cv, (j + .4) / k).p.map((v, n) => v + (go([0, 0], p.a + side * Math.PI / 2, h * .55))[n]), go(q.p, q.a + side * Math.PI / 2, h)); }
      out.push(tip); const lim = Math.abs(Math.atan2(Math.sin(Math.atan2(from[1] - c[1], from[0] - c[0]) - lobe.a), Math.cos(Math.atan2(from[1] - c[1], from[0] - c[0]) - lobe.a)));
      // keep each lobe on its own side of the gap, so neighbours never cross
      out.forEach((p, n) => { const r = dist(c, p), d = Math.atan2(p[1] - c[1], p[0] - c[0]) - lobe.a, w = Math.atan2(Math.sin(d), Math.cos(d)), far = lim - .035 * Math.min(1, (r / dist(c, from) - 1) * 4); if (r > dist(c, from) && w * side > far) out[n] = go(c, lobe.a + side * far, r); });
      return back ? out.reverse() : out;
    };
    L.forEach((l, i) => { pts.push(S[i], ...edge(S[i], l, -1), ...edge(S[i + 1], l, 1, true).slice(1)); }); pts.push(S.at(-1));
    s.part({ outline: pts, mid: [c, go(c, a, R * .5), go(c, a, R)], angle: a }, color, { w: 1.6, rib: false, paint: { wet: .4 } });
    for (const l of L) {
      const v = spline([c, go(c, l.a + s.rand(-.04, .04), l.r * .5), go(c, l.a, l.r * .93)], false, 2); s.line(v, { w: 1.2, noBreak: true, color: mix('#3a2a1c', C.rust, .3) });
      for (const t of [.42, .56, .7, .82]) for (const sd of [-1, 1]) { const q = along(v, t + sd * .02), len = l.r * .2 * (t < .5 ? .8 : 1.25 - t); s.line(spline([q.p, go(q.p, q.a + sd * .85, len * .55), go(q.p, q.a + sd * .7, len * .9)], false, 1), { w: .65, noBreak: true }); }
    }
    s.part(blob(c, 5, 5, { seed: s.sd() }), STALK, { w: 1 });
  };

  // ---- a pod, standing up. p is the bottom of its stalk
  const pod = (p, a, len, w, bend = .05, color = POD) => {
    const base = go(p, a, 26);
    s.part(tube([go(p, a, -6), go(p, a + .1, 12), go(base, a, 6)], 11, 14), STALK, { w: 1.4 });
    const W = w / len, T = [[0, W * .72], [.08, W * .95], [.2, W], [.45, W * .9], [.7, W * .58], [.88, W * .22], [1, .012], [1, -.012], [.88, -W * .2], [.7, -W * .55], [.45, -W * .88], [.2, -W], [.08, -W * .95], [0, -W * .72]];
    const f = s.part(form(T, base, go(base, a, len), { bend, seed: s.sd(), jit: .006 }), color, { w: 1.8, rib: false, paint: { wet: .6 } });
    const prof = (t) => t < .2 ? .82 + t * .9 : Math.cos((t - .2) / .8 * Math.PI / 2) ** .85, q = (t, k) => go(go(go(base, a, len * t), a + Math.PI / 2, bend * len * Math.sin(Math.PI * t)), a + Math.PI / 2, w * prof(t) * k), TT = [.03, .12, .25, .4, .55, .7, .84, .95];
    s.paint([...TT.map((t) => q(t, .4)), ...TT.slice().reverse().map((t) => q(t, .96))], shade(color, -.22), { angle: a, wander: 1.2 });
    s.paint([...TT.slice(1, 6).map((t) => q(t, -.32)), ...TT.slice(1, 6).reverse().map((t) => q(t, -.02))], shade(color, .3), { angle: a, wander: 1.2 });
    for (const k of [-.42, 0.02, .42]) s.line(spline(TT.map((t) => q(t, k)), false, 2), { w: 1.15 });
    for (let i = 0; i < 22; i++) { const t = s.rand(.08, .7), k = s.rand(-.85, .85), b = q(t, k); s.line([b, go(b, a + s.rand(-.3, .3), 5)], { w: .5, noBreak: true }); }
    const cap = blob(go(base, a, 1), w * .84, 7, { rotA: a + Math.PI / 2, seed: s.sd() }); s.part(cap, STALK, { w: 1.4 });
  };

  // ---- the open flower
  const flower = (c, R, tilt) => {
    for (let i = 0; i < 10; i++) { const a = i * .628 + .3; s.part(form([[0, .035], [.5, .05], [1, 0], [.5, -.05], [0, -.035]], go(c, a, R * .3), go(c, a + .05, R * s.rand(1.1, 1.2)), { bend: s.rand(-.06, .06), seed: s.sd() }), GREEN, { w: 1, rib: false }); }
    const P = [0, 2, 4, 1, 3];
    for (const i of P) {
      const a = tilt + i * Math.PI * .4 + s.rand(-.05, .05), r = R * s.rand(.95, 1.05), wide = .74, rim = [];
      for (let j = 0; j <= 10; j++) { const u = j / 5 - 1; rim.push(go(c, a + u * wide, r * (1 - .13 * u * u + .022 * Math.sin(j * 2.1 + i)))); }
      const o = spline([go(c, a, 2), go(c, a - wide * .88, r * .45), ...rim, go(c, a + wide * .88, r * .45)], true, 2);
      s.part(o, YELLOW, { w: 1.7, paper: '#fbf3d6', paint: { angle: a, wet: .35 } });
      for (let j = 0; j < 9; j++) { const u = (j / 4 - 1) * .8; s.line(spline([go(c, a + u * .55, r * .36), go(c, a + u * .66, r * .6), go(c, a + u * .72, r * s.rand(.76, .9))], false, 2), { w: .6, noBreak: true, color: '#8d6a2c' }); }
      const eye = [go(c, a - .6, r * .04)]; for (let j = 0; j <= 12; j++) { const u = j / 6 - 1; eye.push(go(c, a + u * .62, r * (j % 2 ? .43 : .34) * (1 - .12 * u * u))); } eye.push(go(c, a + .6, r * .04));
      s.paint(spline(eye, true, 1.5), EYE, { angle: a, wet: .5, wander: 1.4 });
    }
    s.at(s.z + 1); const ca = -.5, e = go(c, ca, R * .4), col = s.part(tube([c, go(c, ca + .1, R * .2), e], 15, 11), '#e8d9a4', { w: 1.3 });
    s.at(s.z + 1);
    for (let i = 0; i < 26; i++) { const q = along(col.spine, s.rand(.25, .97)), sd = i % 2 ? 1 : -1, b = go(q.p, q.a + sd * 1.3, s.rand(4, 15)); s.line([q.p, b], { w: .7, noBreak: true }); s.dots([b, go(b, 0, 1), go(b, 1, 1)], { r: 3, gap: .8, color: '#d8a93a', op: 1 }); }
    for (let i = -2; i <= 2; i++) { const b = go(e, ca + i * .5, 15); s.line([e, b], { w: 1, noBreak: true }); s.part(blob(b, 5, 4.4, { n: 16, seed: s.sd() }), '#a3263a', { w: .9 }); }
  };

  // ---- a bud in its bracts
  const bud = (p, a, k, open) => {
    if (open) { s.part(form([[0, .2], [.3, .3], [.65, .24], [1, .03], [.96, -.06], [.6, -.25], [.3, -.29], [0, -.2]], go(p, a, 30 * k), go(p, a + .06, 122 * k), { seed: s.sd() }), YELLOW, { w: 1.5, rib: false, paper: '#fbf3d6' });
      for (const d of [-.16, .02, .16]) s.line(spline([go(go(p, a, 45 * k), a + 1.57, d * 90 * k), go(go(p, a, 85 * k), a + 1.57, (d + .1) * 60 * k), go(p, a + .05, 116 * k)], false, 2), { w: .7, noBreak: true, color: '#8d6a2c' }); }
    s.part(form([[0, .2], [.25, .33], [.6, .27], [1, 0], [.6, -.27], [.25, -.33], [0, -.2]], p, go(p, a, 66 * k), { seed: s.sd() }), POD, { w: 1.5 });
    for (const d of [-.2, .2]) s.line(spline([go(p, a + d * 2, 10 * k), go(p, a + d * 1.4, 34 * k), go(p, a, 60 * k)], false, 2), { w: .7 });
    for (const d of [-.85, .85, -.42, .42, .02]) s.part(form([[0, .06], [.5, .08], [1, 0], [.5, -.08], [0, -.06]], p, go(p, a + d, 50 * k * s.rand(.85, 1.1)), { bend: -d * .16, seed: s.sd() }), GREEN, { w: 1, rib: false });
  };

  // ---- root
  s.reseed(2);
  for (const [p, w] of [[[[505, 1200], [430, 1226], [340, 1232], [262, 1276]], 13], [[[500, 1206], [580, 1236], [650, 1240], [716, 1290]], 13], [[[500, 1240], [452, 1276], [400, 1290], [366, 1342]], 10], [[[504, 1250], [560, 1290], [590, 1346]], 9], [[[498, 1280], [470, 1320], [452, 1372]], 6]]) { const r = s.part(root(p, w, 1), C.tan, { w: 1.3 }); for (const t of [.45, .7]) { const q = along(r.spine, t); s.line(spline([q.p, go(q.p, 1.2, 14), go(q.p, 1.5 + s.rand(-.5, .5), 34)], false, 2), { w: .8 }); } }

  const stem = tube([[500, 1215], [488, 1020], [516, 800], [486, 560], [510, 340], [496, 180]], 34, 12);
  const at = (y) => { let b = stem.spine[0]; for (const p of stem.spine) if (Math.abs(p[1] - y) < Math.abs(b[1] - y)) b = p; return b; };

  // ---- leaves, each on its long stalk
  const L = [ // height on the stem, blade joint, direction, size, colour, seven lobes
    [1070, [300, 1040], Math.PI - .34, 205, DEEP, true], [960, [700, 960], .34, 205, GREEN, true], [830, [318, 760], Math.PI - .05, 200, GREEN, true],
    [700, [690, 650], .1, 190, DEEP, true], [420, [622, 352], -.12, 158, GREEN, false], [545, [352, 535], Math.PI - .38, 158, DEEP, false]];
  s.reseed(5);
  for (const [y, c, a, R, col, seven] of L) { const p = at(y), sd = Math.sign(c[0] - 500); s.part(tube([[p[0], p[1]], [lerp(p[0], c[0], .5), lerp(p[1], c[1], .5) - 14], [c[0] + sd * 4, c[1]]], 12, 7), STALK, { w: 1.5 }); hand(c, a, R, col, seven); }
  // young leaves at the top
  { const p = at(270); s.part(tube([p, [450, 232], [418, 218]], 6, 4), STALK, { w: 1.2 }); }
  s.reseed(8); hand([418, 220], Math.PI + .3, 84, GREEN, false);
  { const p = at(250); s.part(tube([p, [545, 200], [566, 188]], 6, 4), STALK, { w: 1.2 }); } hand([566, 188], -.55, 80, DEEP, false);

  // ---- pods stand in the leaf axils
  s.reseed(13);
  const by = (y, sd, tilt, len, w, col) => pod([at(y)[0] + sd * 13, y], UP + sd * tilt, len, w, sd * .05, col);
  by(1050, -1, .3, 226, 31); by(944, 1, .3, 250, 33); by(812, -1, .3, 190, 28, mix(POD, C.sap, .35)); by(684, 1, .3, 172, 25);

  // ---- stem over the joins
  s.reseed(17);
  { const p = at(402); s.part(tube([p, [520, 372], [548, 330]], 8, 7), STALK, { w: 1.3 }); }
  s.part(tube([at(510), [450, 482], [396, 440]], 10, 9), STALK, { w: 1.4 });
  s.part(stem, STEM, { w: 2, paint: { wet: .5 } });
  s.hatch(stem.spine, 11, { w: .6, gap: 9 });
  for (let d = .03; d < .97; d += .014) for (const [e, sd] of [[stem.left, 1], [stem.right, -1]]) { const q = along(e, d + s.rand(-.005, .005)); s.line([q.p, go(q.p, q.a + sd * 1.45, s.rand(5, 9))], { w: .55, noBreak: true }); }

  // ---- buds at the top, the bud about to open, and the flower
  s.reseed(23);
  bud([498, 186], UP - .8, .85); bud([500, 184], UP + .75, .8); bud([497, 190], UP, 1.2);
  bud([548, 336], UP + .42, 1, true);
  s.reseed(29); flower([350, 390], 128, -1.45);

  // ---- a pod cut across: five seed chambers round a pale middle
  s.reseed(31);
  { const c = [842, 1235], pt = []; for (let i = 0; i < 10; i++) pt.push(go(c, UP + i * Math.PI / 5, i % 2 ? 47 : 60)); s.part(spline(pt, true, 2), POD, { w: 1.8 });
    const inr = []; for (let i = 0; i < 10; i++) inr.push(go(c, UP + i * Math.PI / 5, i % 2 ? 41 : 52)); s.part(spline(inr, true, 2), '#d9d8a4', { w: 1, paper: '#f7f2d8' });
    for (let i = 0; i < 5; i++) { const a = UP + i * Math.PI * .4, o = spline([go(c, a, 11), go(c, a - .36, 26), go(c, a - .25, 40), go(c, a, 46), go(c, a + .25, 40), go(c, a + .36, 26)], true, 1.5); s.part(o, mix(POD, C.olive, .5), { w: 1.1 }); s.part(blob(go(c, a, 31), 8.5, 8, { n: 24, seed: s.sd() }), '#efe6c8', { w: 1.1, paper: '#fbf6e8' }); } }
  for (const [x, y] of [[776, 1306], [806, 1322], [842, 1312], [874, 1326]]) { s.part(blob([x, y], 9, 8, { n: 24, seed: s.sd() }), mix(C.olive, '#5b4a3a', .4), { w: 1.2 }); s.dots([[x - 2, y - 3]], { r: 1.6, color: '#efe6c8' }); }

  // ---- tap root and collar last
  const tap = s.part(root([[500, 1196], [504, 1260], [496, 1320], [506, 1382]], 38, 2), C.tan, { w: 1.7 }); s.hatch(tap.spine.slice(8, -24), 12, { w: .7, gap: 6 });
  s.part(blob([500, 1200], 25, 12, { lumps: 5, lumpAmp: .1, seed: 3 }), mix(C.tan, STEM, .4), { w: 1.6 });
  return s;
};
