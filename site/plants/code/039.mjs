// Cornflower (Centaurea cyanus)
//   roots    a thin pale tap root with fine side roots
//   stem     slim, ribbed, stiff, grey with cottony hairs; branches in the upper half, one flower to a branch
//   leaves   alternate, very narrow, grey-green, smooth-edged; only the lowest have a few thin side lobes
//   flower   no true petals: a ring of 8 to 10 blue trumpets, each cut into pointed lobes, round a tuft of dark violet florets
//   cup      a tight urn of overlapping scales below the flower, each scale edged with a brown fringe
//   buds     the same urn with a blue point coming out of the top
//   known by the ragged blue trumpets, the scaly urn and the thin leaves
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';
const BLUE = '#4169c6', VIOLET = '#41336f', GREY = mix(mix(C.sap, C.olive, .3), '#b9bfa4', .3), STEM = mix(C.sap, '#b5b99a', .4), SCALE = mix(C.sap, C.olive, .35), BROWN = '#6d3f26';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 39, title: 'Cornflower' });

  // ---- root
  for (const p of [[[502, 1206], [548, 1232], [596, 1240], [640, 1272]], [[500, 1222], [452, 1246], [420, 1290]], [[502, 1262], [540, 1290], [556, 1330]], [[498, 1284], [470, 1310], [462, 1346]], [[500, 1200], [440, 1212], [382, 1238]]]) { const r = s.part(root(p, 9, 1), C.tan, { w: 1.1 }); for (const t of [.45, .7]) { const k = along(r.spine, t), d = k.a + (t < .6 ? .8 : -.8); s.line([k.p, go(k.p, d, 14), go(k.p, d + .2, 27)], { w: .8, noBreak: true }); } }
  const tap = s.part(root([[500, 1172], [505, 1240], [495, 1310], [508, 1378]], 25, 1.5), C.tan, { w: 1.5 }); s.hatch(tap.spine.slice(0, Math.floor(tap.spine.length * .6)), 7, { w: .7, gap: 7 });

  // ---- stems worked out first
  const main = tube([[500, 1185], [492, 1010], [512, 800], [498, 590], [506, 330]], 17, 10);
  const from = (t) => along(main.spine, t).p;
  const left = tube([from(.42), [440, 740], [322, 670], [246, 562]], 11, 8), right = tube([from(.52), [580, 660], [690, 620], [764, 532]], 11, 8);
  const low = tube([from(.26), [600, 900], [716, 880], [806, 806]], 10, 7), bud = tube([along(left.spine, .4).p, [296, 800], [196, 822], [134, 772]], 8, 6);

  // ---- a narrow leaf: a ribbon that bends, with lobes on the lowest ones
  const ribbon = (b, a, len, droop, w, col, lobes = 0) => {
    const mid = spline([b, go(b, a, len * .35), [go(b, a, len * .7)[0], go(b, a, len * .7)[1] + droop * .4], [go(b, a, len)[0], go(b, a, len)[1] + droop]], false, 2), l = [], r = [], ribs = [];
    for (let i = 0; i <= 22; i++) { const t = i / 22, q = along(mid, Math.min(.995, t)), h = w * (.45 + .55 * Math.sin(Math.PI * Math.min(1, .1 + t * .9))) * (t > .85 ? (1 - t) / .15 * .8 + .2 : 1); 
      for (const [sd, arr] of [[-1, l], [1, r]]) { arr.push(go(q.p, q.a + sd * Math.PI / 2, h * s.rand(.9, 1.1)));
        const k = sd < 0 ? [6, 10, 14] : [8, 12, 16]; const j = k.indexOf(i); if (j >= 0 && j < lobes) { const d = q.a + sd * .62, L = len * .2 * s.rand(.8, 1.15) * (1 - j * .12), o = go(q.p, q.a + sd * Math.PI / 2, h * .8); arr.push(go(go(o, d, L * .4), d + sd * Math.PI / 2, 5.5), go(o, d, L), go(go(o, d, L * .42), d - sd * Math.PI / 2, 5.5)); ribs.push([q.p, go(o, d, L * .85)]); } } }
    if (lobes) for (const arr of [l, r]) for (let i = arr.length - 1; i > 0; i--) if (dist(arr[i], arr[i - 1]) < 2) arr.splice(i, 1);
    s.part({ outline: spline([...l, ...r.reverse()], true, 1.4), mid, angle: a }, col, { w: 1.4, rib: false, paint: { inset: .8, wander: 1.5 } });
    s.line(mid.slice(0, -6), { w: 1, noBreak: true }); for (const q of ribs) s.line(q, { w: .7, noBreak: true });
    if (w > 9) for (const sd of [-.5, .5]) { const q = []; for (let i = 1; i < 12; i++) { const k = along(mid, i / 14); q.push(go(k.p, k.a + Math.PI / 2, sd * w * .85)); } s.line(q, { w: .5, noBreak: true }); }
  };
  s.reseed(2);
  const G2 = shade(GREY, .1), G3 = mix(GREY, C.teal, .3), G4 = shade(GREY, -.1);
  ribbon([494, 1178], -2.82, 330, 92, 15, G4, 3); ribbon([506, 1178], -.36, 345, 100, 15, GREY, 3);
  ribbon([498, 1165], -2.45, 300, 64, 13, G2, 2); ribbon([503, 1160], -.72, 290, 56, 13, G3, 2);
  for (const [t, a, l, d, w, c] of [[.16, -2.5, 270, 60, 11.5, GREY], [.21, -.62, 235, 52, 11, G2], [.31, -2.42, 240, 52, 10.5, G3], [.42, -.66, 220, 30, 10, G4], [.53, -2.25, 190, 34, 9.5, G2], [.66, -.95, 185, 34, 9, GREY], [.76, -2.2, 150, 26, 8, G3], [.86, -.95, 110, 14, 7, G2]]) ribbon(from(t), a, l, d, w, c);
  for (const [st, t, a, l, d, w, c] of [[left, .62, UP + .5, 130, 10, 7.5, GREY], [left, .8, Math.PI + .5, 120, 34, 7, G2], [right, .5, .95, 120, 10, 8, G3], [right, .78, UP - .55, 92, 0, 6.5, GREY], [low, .4, .95, 100, 10, 7.5, G2], [low, .66, UP - .3, 120, 8, 7.5, G4], [low, .84, .25, 105, 26, 6.5, GREY], [bud, .55, 2.2, 105, 14, 7, G3], [bud, .8, UP + .35, 75, 4, 6, GREY]]) ribbon(along(st.spine, t).p, a, l, d, w, c);

  // ---- stems, ribbed and cottony
  s.reseed(3);
  for (const t of [bud, low, left, right, main]) { s.part(t, STEM, { w: 1.5 }); s.line(t.spine.map(([x, y]) => [x + 1, y]), { w: .6 });
    for (let i = 8; i < t.spine.length - 4; i += 7) { const q = along(t.spine, i / t.spine.length), sd = i % 2 ? 1 : -1, h = t === main ? 6.5 : 4.5; s.line([go(q.p, q.a + sd * 1.57, h), go(q.p, q.a + sd * 1.1, h + s.rand(5, 9))], { w: .55, noBreak: true }); } }
  s.part(spline([[484, 1192], [488, 1164], [495, 1178], [501, 1156], [507, 1178], [515, 1162], [517, 1192], [500, 1202]], true, 1), mix(STEM, C.tan, .5), { w: 1.4 });

  // ---- the scaly urn, base at p, growing in direction a
  const L = (p, a, k) => (x, y) => go(go(p, a, y * k), a + Math.PI / 2, x * k);
  const urn = (p, a, k, bloom) => {
    const at = L(p, a, k);
    s.part(spline([at(-6, -2), at(-25, 12), at(-33, 36), at(-28, 64), at(-19, 86), at(19, 86), at(28, 64), at(33, 36), at(25, 12), at(6, -2)], true, 1.5), SCALE, { w: 1.6, paint: { angle: a } });
    const rows = [[60, 20, [-.62, 0, .62], 34], [43, 27, [-.86, -.3, .3, .86], 34], [25, 30, [-.7, 0, .7], 33], [9, 25, [-.8, -.27, .27, .8], 27], [-3, 13, [-.6, 0, .6], 22]];
    rows.forEach(([y, hw, xs, h], ri) => { for (const u of xs) {
      const x = u * hw, w = 11 * (1 - Math.abs(u) * .25), lean = u * 5 * (ri < 2 ? -.6 : .7), Q = (dx, dy) => at(x + dx + lean * dy / h, y + dy);
      const o = spline([Q(-w * .7, 0), Q(-w, h * .4), Q(-w * .55, h * .78), Q(0, h * 1.05), Q(w * .55, h * .78), Q(w, h * .4), Q(w * .7, 0)], true, 1.2);
      s.part({ outline: o, angle: a }, ri < 2 ? mix(SCALE, '#8a5a78', .4 - ri * .15) : shade(SCALE, s.rand(-.06, .12)), { w: 1.2, rib: false, paint: { inset: .8, wander: 1 } });
      s.paint(spline([Q(-w * .5, h * .74), Q(0, h * 1.02), Q(w * .5, h * .74), Q(0, h * .8)], true, 1), '#b06f36', { angle: a, inset: 0 });
      s.at(s.z + 1); for (const [dx, dy, ex, ey] of [[-.85, .55, -1.25, .66], [-.62, .73, -1, .9], [-.32, .9, -.6, 1.1], [0, 1.02, 0, 1.24], [.32, .9, .6, 1.1], [.62, .73, 1, .9], [.85, .55, 1.25, .66]]) s.line([Q(dx * w, dy * h), Q(ex * w, ey * h)], { w: 1.05, noBreak: true, color: BROWN });
    } });
  };

  // one trumpet: a thin tube that opens into pointed lobes
  const trumpet = (b, a, len, spread, n, col) => {
    const P = (x, y) => go(go(b, a, x), a + Math.PI / 2, y), o = [P(0, -len * .035), P(len * .28, -len * .055)], vein = [], m = P(len * .4, 0);
    for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, d = a + u * spread, half = spread / n, r = len * .6 * (1 - .16 * u * u) * s.rand(.9, 1.1), k = d + s.rand(-.05, .05);
      if (i === 0) o.push(go(m, a - spread * 1.02, len * .17)); o.push(go(m, k - half * .78, r * .72), go(m, k, r), go(m, k + half * .72, r * .7)); if (i < n - 1) o.push(go(m, d + half, r * .52)); else o.push(go(m, a + spread * 1.02, len * .17));
      vein.push([P(len * .16, u * len * .02), go(m, d, r * .3), go(m, k, r * .82)]); }
    o.push(P(len * .28, len * .055), P(0, len * .035));
    s.part({ outline: spline(o, true, 1.2), angle: a }, col, { w: 1.4, rib: false, paint: { inset: .9, wander: 1.6, wet: .5 } });
    for (const v of vein) s.line(spline(v, false, 2), { w: .7, noBreak: true, color: shade(BLUE, -.5) });
  };
  const tuft = (c, a, R, flat, k) => {
    s.at(s.z + 1); const pts = []; for (let i = 0; i < 30; i++) { const r = Math.sqrt((i + .5) / 30), u = i * 2.4, d = flat > .6 ? u : a + Math.cos(u) * r * 1.0, l = flat > .6 ? R * (.25 + .75 * r) : R * s.rand(.75, 1.15); pts.push([d, l]); }
    for (const [d, l] of pts) { const e = go(c, d, l); s.line(spline([go(c, d, 3), go(c, d + .1, l * .5), e], false, 2), { w: 2.6 * k, noBreak: true, color: VIOLET }); for (const q of [-.4, .4]) s.line([go(c, d, l * .8), go(e, d + q, 9 * k)], { w: 1.2 * k, noBreak: true, color: shade(VIOLET, -.2) }); s.dots([go(e, d, 2)], { r: 2.3 * k, op: 1, color: '#c9b7d8' }); }
  };
  const flower = (p, a, k, { flat, lift, n, R }) => {
    const c = go(p, a, 84 * k), off = s.rand(0, .4), fl = [];
    for (let i = 0; i < n; i++) { const u = off + i / n * Math.PI * 2 + s.rand(-.08, .08), x = Math.cos(u), y = Math.sin(u) * flat - lift, l = Math.hypot(x, y), d = Math.atan2(y, x) + a - UP; fl.push([Math.sin(u), d, R * Math.max(.62, Math.min(1.06, l)) * s.rand(.94, 1.06), [Math.cos(u) * 13 * k, Math.sin(u) * 8 * flat * k]]); }
    fl.sort((x, y) => x[0] - y[0]);
    const put = ([z, d, l, o], i) => trumpet([c[0] + o[0], c[1] + o[1]], d, l, .62 * (l / R < .8 ? 1.15 : 1), i % 3 ? 5 : 6, z < 0 ? shade(BLUE, -.12) : i % 2 ? BLUE : shade(BLUE, .08));
    const face = flat > .6;
    if (face) { urn(p, a, k); fl.forEach(put); tuft(c, a, R * .42, flat, k * 1.15); s.at(s.z + 1); s.part(blob(c, 13 * k, 12 * k, { seed: 4 }), VIOLET, { w: 1.2, paint: { inset: .4 } }); s.at(s.z + 1); for (let i = 0; i < 9; i++) s.dots([go(c, i * 2.4, 3.4 * k * Math.sqrt(i))], { r: 1.7, op: 1, color: '#c9b7d8' }); }
    else { fl.filter((q) => q[0] < .1).forEach(put); tuft(c, a, R * .56, flat, k); urn(p, a, k); fl.filter((q) => q[0] >= .1).forEach(put); }
  };
  const end = (t) => [t.spine.at(-1), along(t.spine, .97).a];
  s.reseed(10); { const p = low.spine.at(-1); flower(p, -1.2, .8, { flat: .42, lift: .5, n: 9, R: 126 }); }
  s.reseed(11); flower(left.spine.at(-1), UP - .32, 1, { flat: .4, lift: .42, n: 10, R: 158 });
  s.reseed(12); flower(right.spine.at(-1), UP + .3, .98, { flat: .5, lift: .28, n: 9, R: 152 });
  // the bud, a blue point coming out of the urn
  s.reseed(13); { const p = bud.spine.at(-1), a = UP - .28, k = .8, at = L(p, a, k);
    s.part(spline([at(-17, 74), at(-21, 98), at(-12, 122), at(-3, 138), at(6, 130), at(17, 106), at(17, 74)], true, 1.2), BLUE, { w: 1.4, paint: { angle: a } }); for (const x of [-10, -3, 4, 11]) s.line([at(x, 78), at(x * .8, 104), at(x * .3, 128)], { w: .8, noBreak: true, color: shade(BLUE, -.5) }); urn(p, a, k); }
  s.reseed(14); flower(main.spine.at(-1), UP + .04, 1.12, { flat: .86, lift: .06, n: 11, R: 186 });
  return s;
};
