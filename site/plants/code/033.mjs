// Wild teasel (Dipsacus fullonum)
//   root      stout tap root with side roots
//   stem      tall, stiff, ridged, prickly all the way up, branching in opposite pairs near the top
//   leaves    long and lance-shaped, in opposite pairs whose bases join round the stem in a cup that holds rain;
//             a pale midrib with a row of prickles. Old wrinkled, scalloped leaves at the base
//   flower    an egg-shaped, spiny head. Small lilac four-lobed flowers open first in a belt round the middle,
//             then in two belts that move apart, up and down
//   bracts    long, narrow, prickly and uneven, from under the head, curving up past it
//   recognised by the spiny egg in its cage of bracts, the belt of flowers and the water cups
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade, leaf, dist } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const GREEN = mix(C.sap, C.olive, .3), BLUEG = mix(GREEN, C.teal, .4), PALE = mix(GREEN, '#d8cf9f', .5), STEM = mix(C.sap, '#b89a62', .45), LILAC = '#9a78a8', BROWN = '#8b6038', HEAD = mix(C.olive, '#c4a566', .4);

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1500, seed: 33, title: 'Teasel' });
  const X = tube([[500, 1270], [492, 1060], [506, 840], [498, 620], [504, 428]], 27, 14);
  const N1 = along(X.spine, .27).p, N2 = along(X.spine, .59).p;

  // ---- root
  s.reseed(1);
  for (const [p, w] of [[[[486, 1290], [430, 1320], [380, 1318], [330, 1350]], 12], [[[500, 1306], [570, 1340], [622, 1336], [668, 1372]], 12], [[[496, 1350], [462, 1382], [440, 1430]], 9], [[[506, 1370], [540, 1400], [556, 1444]], 8], [[[500, 1284], [580, 1290], [640, 1278]], 8]]) { const r = s.part(root(p, w, 1), BROWN, { w: 1.2 }); for (const q of [.5, .72]) { const c = along(r.spine, q); s.line(spline([c.p, go(c.p, c.a + .7, 14), go(c.p, c.a + 1, 32)], false, 3), { w: .7, noBreak: true }); } }
  const tap = s.part(root([[500, 1262], [494, 1330], [508, 1400], [498, 1476]], 46, 2), BROWN, { w: 1.7 }); s.hatch(tap.spine.slice(0, -30), 13, { w: .7, gap: 7 });

  const prickles = (spine, half, step, len, k = 1) => { const L = spine.reduce((a, p, i) => i ? a + dist(p, spine[i - 1]) : 0, 0); for (let d = step; d < L - step; d += step * s.rand(.75, 1.3)) { const c = along(spine, d / L); for (const sd of [-1, 1]) { if (s.rand(0, 1) > .8) continue; const e = go(c.p, c.a + sd * 1.57, half(d / L) - .5), l = len * s.rand(.7, 1.25); s.part([go(e, c.a, 2.6 * k), go(e, c.a + sd * 1.75, l), go(e, c.a, -2.6 * k)], PALE, { w: .8, rib: false }); } if (s.rand(0, 1) > .45) { const o = s.rand(-.6, .6) * half(d / L), b = go(c.p, c.a + 1.57, o); s.line([b, go(b, c.a + 1.6, len * .45 * Math.sign(o))], { w: 1.2, noBreak: true }); } } };
  const stalk = (T, w0, w1, len) => { prickles(T.spine, (t) => lerp(w0, w1, t) / 2, 15, len); s.part(T, STEM, { w: 1.6 }); for (const k of [-.24, .05, .28]) s.line(T.spine.filter((_, i) => i % 12 === 0).map((p, i, a) => { const o = a[Math.max(0, i - 1)], q = a[Math.min(a.length - 1, i + 1)]; return go(p, Math.atan2(q[1] - o[1], q[0] - o[0]) + 1.57, k * lerp(w0, w1, i / a.length)); }), { w: .6 }); s.at(s.z + 1); };

  // ---- old leaves at the base, wrinkled and scalloped
  s.reseed(2);
  const basal = (tip, bend, col, w) => { const l = leaf([500, 1262], tip, { width: w, peak: .62, bend, petiole: .08, teeth: 12, toothDepth: 7 }); s.part(l, col, { w: 1.5 }); const L = dist(l.mid[0], l.mid.at(-1));
    for (let i = 1; i <= 10; i++) for (const sd of [-1, 1]) { const t = .1 + i * .075, c = along(l.mid, t), r = w * .72 * Math.sin(Math.PI * Math.pow(t, 1.25)); s.line(spline([c.p, go(c.p, c.a + sd * .9, r * .6), go(c.p, c.a + sd * .7, r * 1.1)], false, 3), { w: .7, noBreak: true }); }
    for (let i = 0; i < 12; i++) { const c = along(l.mid, .16 + i * .06); s.line([go(c.p, c.a, 0), go(c.p, c.a - 1.9, 7)], { w: 1.1, noBreak: true }); } };
  basal([205, 1130], .14, BLUEG, 46); basal([790, 1140], -.13, GREEN, 44); basal([150, 1262], .1, mix(GREEN, BROWN, .3), 44); basal([860, 1275], -.12, mix(PALE, BROWN, .2), 42);

  // ---- a pair of leaves joined into a cup
  const cupBack = (c, W) => { s.part(blob([c[0], c[1] - W * .42], W * .94, W * .3, { seed: 5, lumpAmp: .02 }), shade(GREEN, -.25), { w: 1.3 }); s.part(blob([c[0], c[1] - W * .34], W * .74, W * .19, { seed: 6, lumpAmp: .02 }), '#8fb0b4', { w: .9 }); };
  const cupFront = (c, W, L, R, col) => {
    const mids = [L, R].map(([tip, sag], i) => { const sd = i ? 1 : -1; return spline([[c[0] + sd * 3, c[1] + W * .5], [c[0] + sd * W * .95, c[1] - W * .2], [lerp(c[0], tip[0], .56), lerp(c[1], tip[1], .5) - sag], tip], false, 3); });
    const edge = (m, sd, w, up) => { const pts = []; for (let i = 0; i <= 26; i++) { const t = .2 + .8 * i / 26, q = along(m, t), h = w * Math.pow(Math.sin(Math.PI * Math.min(1, .42 + .58 * (t - .2) / .8)), .85) * (1 + (i % 2 ? .05 : -.04)) + Math.sin(i * .9 + up) * w * .05; pts.push(i === 26 ? q.p : go(q.p, q.a + up * sd * -1.57, h)); } return pts; };
    const w = W * .62, [mL, mR] = mids;
    const outline = [...edge(mL, 1, w, -1).reverse(), ...spline([edge(mL, 1, w, -1)[0], [c[0] - W * .55, c[1] - W * .36], [c[0], c[1] - W * .2], [c[0] + W * .55, c[1] - W * .36], edge(mR, 1, w, 1)[0]], false, 3).slice(1, -1), ...edge(mR, 1, w, 1), ...edge(mR, 1, w, -1).reverse().slice(1), ...spline([edge(mR, 1, w, -1)[0], [c[0] + W * .5, c[1] + W * .5], [c[0], c[1] + W * .66], [c[0] - W * .5, c[1] + W * .5], edge(mL, 1, w, 1)[0]], false, 3).slice(1, -1), ...edge(mL, 1, w, 1)];
    s.part({ outline, mid: mL, angle: 0 }, col, { w: 1.6, rib: false, paint: { wet: .5 } });
    for (const m of mids) for (let i = 0; i < 13; i++) for (const sd of [-1, 1]) { const t = .2 + i * .058, q = along(m, t), h = w * .8 * Math.sin(Math.PI * (.42 + .58 * (t - .2) / .8)); s.line(spline([q.p, go(q.p, q.a + sd * .95, h * .65), go(q.p, q.a + sd * .72, h * 1.15)], false, 3), { w: .7, noBreak: true }); }
    for (let i = -3; i <= 3; i++) s.line(spline([[c[0] + i * W * .05, c[1] + W * .58], [c[0] + i * W * .14, c[1] + W * .2], [c[0] + i * W * .2, c[1] - W * .14 - Math.abs(i) * 2]], false, 3), { w: .7, noBreak: true });
    s.at(s.z + 1);
    for (const m of mids) { for (let i = 0; i < 24; i++) { const q = along(m, .08 + i * .036), sd = i % 2 ? 1 : -1; s.part([go(q.p, q.a, 3), go(q.p, q.a + sd * 1.8, s.rand(10, 14) * (1 - i * .018)), go(q.p, q.a, -3)], PALE, { w: .7, rib: false }); } s.part(tube(m.filter((_, i) => i % 14 === 0), 9, 2), PALE, { w: 1 }); }
  };

  // ---- the head
  const head = (P, a, k, bands, tint, br) => {
    const H = 250 * k, W = 76 * k, at = (x, y) => go(go(P, a, y * H), a + Math.PI / 2, x * W), prof = (y) => Math.pow(Math.sin(Math.PI * Math.min(1, .1 + .87 * y)), .62) * (1 - .13 * y);
    const bract = ([ang, len, curl], front) => { // long, stiff, curving up
      const b = at(Math.sin(ang) * .3, .008), pts = spline([b, go(b, a + ang * .95, len * .28 * k), go(go(b, a + ang * .95, len * .28 * k), a + ang * .45, len * .36 * k), go(go(go(b, a + ang * .95, len * .28 * k), a + ang * .45, len * .36 * k), a + ang * curl, len * .38 * k)], false, 3);
      for (let i = 1; i < 11; i++) { const q = along(pts, i / 12); for (const sd of [-1, 1]) s.line([q.p, go(q.p, q.a + sd * 1.1, 10 * k + 2)], { w: 1, noBreak: true }); }
      s.at(s.z + 1); s.part(tube(pts.filter((_, i) => i % 9 === 0 || i === pts.length - 1), 11 * k + 1, 1.2), front ? PALE : GREEN, { w: 1.2 }); };
    for (const b of br.filter((_, i) => i % 2 === 0)) bract(b, false);
    // spines that stand out past the edge
    s.at(s.z + 1);
    for (let i = 0; i < 25; i++) for (const sd of [-1, 1]) { const y = .05 + i * .037, x = prof(y) * sd * .94, e = at(x, y), d = a + sd * (1.15 - y * .95); s.line(spline([e, go(e, d, 13 * k), go(e, d - sd * .28, 27 * k)], false, 3), { w: 1.3, noBreak: true }); }
    for (let i = -5; i <= 5; i++) { const e = at(i * .1, .96), d = a + i * .11; s.line([e, go(e, d, s.rand(32, 46) * k)], { w: 1.3, noBreak: true }); }
    const L = [], R = []; for (let i = 0; i <= 14; i++) { const y = i / 14; L.push(at(-prof(y), y)); R.push(at(prof(y), y)); }
    s.part(spline([...L, ...R.reverse()], true, 4), tint, { w: 1.6, paint: { angle: a, wet: .5 } });
    s.at(s.z + 1);
    // rows of scales, each ending in a spine, and the flowers between them
    const rows = 19;
    for (let r = rows; r >= 0; r--) { const y = .035 + r * .049, w = prof(y), n = 4;
      const fl = bands.some(([lo, hi]) => y >= lo && y <= hi); if (fl) s.at(s.z + 1);
      for (let j = -n; j <= n; j++) { const th = (j + (r % 2 ? .5 : 0)) / (n + .6) * 1.45; if (Math.abs(th) > 1.4) continue; const x = Math.sin(th) * w * .97, c = at(x, y), d = a + Math.sin(th) * (.75 - y * .5), z = (6 + 5 * Math.cos(th)) * k;
        if (fl) { const e = go(c, d, 8 * k), rr = 9.5 * k * (.62 + .38 * Math.cos(th)), o = s.rand(0, 1.5), pts = []; for (let q = 0; q < 16; q++) pts.push(go(e, o + q / 16 * 6.283, rr * (q % 4 === 0 ? .52 : q % 4 === 2 ? 1.16 : 1.02))); s.part(spline(pts, true, 1.6), mix(LILAC, '#c9a4c4', s.rand(0, .5)), { w: .9, paint: { wander: .6, inset: .4 } }); s.dots([e], { r: 1.6, color: '#4b2d50' }); }
        else { s.line(spline([go(c, d - 1.57, z * .8), go(go(c, d, z * .9), d - 1.57, z * .45), go(c, d, z * 2.6)], false, 2), { w: .9, noBreak: true }); s.line(spline([go(c, d + 1.57, z * .8), go(go(c, d, z * .9), d + 1.57, z * .45), go(c, d, z * 2.6)], false, 2), { w: .9, noBreak: true }); } } }
    s.at(s.z + 1);
    for (const b of br.filter((_, i) => i % 2)) bract(b, true);
    s.at(s.z + 1); s.part(blob(at(0, 0), 27 * k + 3, 11 * k + 2, { seed: 4, rotA: a + 1.57 }), GREEN, { w: 1.3 });
    for (let i = -2; i <= 2; i++) s.line([at(i * .07, -.03), at(i * .11, .03)], { w: .7, noBreak: true });
  };

  // ---- side branches behind, then the main stem from the bottom up
  s.reseed(3);
  const BL = tube([N2, [420, 690], [330, 640], [250, 560], [222, 474]], 15, 10), BR = tube([N2, [596, 672], [712, 622], [800, 530], [818, 432]], 15, 10);
  s.reseed(4); cupBack(N1, 88);
  s.part(tube([[500, 1270], [492, 1060], [506, 840], [498, 620], [504, 428]], 27, 14), STEM); 
  s.reseed(5); cupBack(N2, 62);
  s.reseed(6); stalk(BL, 15, 10, 9); stalk(BR, 15, 10, 9);
  s.reseed(7); stalk(X, 27, 14, 13);
  s.reseed(8); cupFront(N1, 84, [[88, 1010], 120], [[925, 985], 135], GREEN);
  s.reseed(9); cupFront(N2, 58, [[180, 800], 92], [[838, 762], 84], BLUEG);
  // small bract-like leaves on the branches
  for (const [B, t, q] of [[BL, .56, [-1, 1]], [BR, .55, [-1, 1]]]) { const c = along(B.spine, t); for (const sd of q) { const l = leaf(c.p, go(c.p, c.a + sd * 1.15, 92), { width: 10, peak: .3, bend: -sd * .12, petiole: .01 }); s.part(l, sd > 0 ? GREEN : BLUEG, { w: 1.2 }); } s.part(blob(c.p, 11, 8, { seed: 3, rotA: c.a + 1.57 }), GREEN, { w: 1.1 }); }

  // ---- heads: young and green, in full belt, and older with two belts
  s.reseed(10); head(BL.spine.at(-1), UP - .1, .68, [], mix(GREEN, HEAD, .45), [[-1.5, 210, .05], [-1.75, 110, .5], [1.45, 230, .02], [1.7, 105, .5], [-1.1, 180, .2], [-.6, 60, .5], [1.05, 165, .25], [.7, 66, .5]]);
  s.reseed(11); head(BR.spine.at(-1), UP + .1, .76, [[.22, .3], [.64, .74]], mix(HEAD, BROWN, .2), [[-1.5, 235, .02], [-1.75, 112, .5], [1.5, 215, .05], [1.65, 110, .55], [-1.05, 180, .2], [-.65, 60, .5], [1.1, 190, .2], [.6, 58, .5]]);
  s.reseed(12); head(X.spine.at(-1), UP + .01, 1.08, [[.42, .6]], HEAD, [[-1.5, 300, .0], [-1.8, 135, .5], [1.52, 262, .02], [1.75, 130, .55], [-1.12, 215, .2], [-.7, 66, .6], [1.08, 235, .2], [.62, 72, .5], [1.75, 200, .1], [.05, 48, .5]]);

  // crown
  s.reseed(13); s.part(blob([500, 1268], 36, 17, { seed: 6, lumps: 6, lumpAmp: .08 }), mix(BROWN, GREEN, .2), { w: 1.5 }); for (let i = -3; i <= 3; i++) s.line([[500 + i * 9, 1257 + Math.abs(i)], [500 + i * 8, 1279 - Math.abs(i)]], { w: .8, noBreak: true });
  return s;
};
