// Oil palm (Elaeis guineensis)
//   roots      no tap root: a dense mop of cord-like roots from the swollen foot of the trunk
//   trunk      single, stout, unbranched, armoured with the stumps of old leaf stalks set in a spiral
//   leaves     a crown of long arching feathers; narrow leaflets set at uneven angles, so the leaf looks ruffled;
//              thick stalks edged with spines near the base; one unopened spear in the middle
//   flowers    male bunches separate: a fist of short, stiff, tan fingers in a leaf joint
//   fruit      heavy tight bunches in the leaf joints: plum-shaped fruits, orange-red below and near black at the tip,
//              with sharp bracts sticking out between them
//   recognise  the shaggy armoured trunk, ruffled feather crown, and the spiny red and black bunches at its neck
import { Sheet, C, tube, root, blob, form, spline, along, offset, lerp, mix, shade } from 'voynich-plants';

const G1 = mix(C.sap, C.olive, .2), G2 = mix(C.sapDeep, C.teal, .4), G3 = mix(C.sap, C.ochre, .28), STALK = mix(C.olive, C.ochre, .4), HUSK = mix(C.tan, C.olive, .3), ROOT = mix(C.tan, C.rust, .25);
const ORANGE = '#cf5526', BLACK = '#33191a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, Q = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1120, h: 1440, seed: 75, title: 'Oil palm' });

  // one feather. Each side is a single comb-shaped outline; the leaflet tips sag
  const frond = (p, a, L, drop, color) => {
    const d = Math.cos(a) >= 0 ? 1 : -1, b = go(p, a, L * .36), c = go(b, a + d * drop * .55, L * .34), e = go(c, a + d * drop * 1.25, L * .34);
    const rib = tube([p, b, c, e], 24, 2.5), sp = rib.spine, n = 25;
    const side = (k, tint) => {
      const o = [], ribs = [];
      for (let i = 0; i < n; i++) {
        const t = .24 + .75 * Math.pow(i / (n - 1), .94), m = along(sp, Math.min(.995, t)), len = L * .27 * Math.pow(Math.sin(Math.PI * (.12 + .8 * (t - .2) / .8)), .6) * s.rand(.86, 1.1), w = L * .0125;
        const g = m.a + k * (1.02 - .55 * t) + s.rand(-.13, .13), down = len * .26, A = go(m.p, m.a, -w), B = go(m.p, m.a, w), M = go(m.p, g, len * .5), T = go(m.p, g, len); T[1] += down; M[1] += down * .22;
        const nx = g + Q * k; // toward the base side
        o.push(A, go(go(A, g, len * .25), nx, w * .2), go(M, nx, w * .75), go([lerp(M[0], T[0], .6), lerp(M[1], T[1], .55)], nx, w * .5), T, go([lerp(M[0], T[0], .6), lerp(M[1], T[1], .55)], nx, -w * .5), go(M, nx, -w * .75), go(go(B, g, len * .25), nx, -w * .2), B);
        ribs.push([m.p, M, [lerp(M[0], T[0], .85), lerp(M[1], T[1], .8)]]);
      }
      s.part({ outline: [...o, ...Array.from({ length: 24 }, (_, i) => along(sp, .99 - i * .0335).p)], mid: sp, angle: a + k }, tint, { w: 1.25, rib: false, paint: { wander: 1.2, inset: .5, wet: .4, streak: .8 } });
      for (const r of ribs) s.line(spline(r, false, 3), { w: .55, noBreak: true });
    };
    side(-d, color); side(d, shade(color, -.1));
    s.at(s.z + 1);
    for (let i = 0; i < 9; i++) for (const k of [-1, 1]) { const m = along(sp, .05 + i * .02 + s.rand(-.004, .004)), q = go(m.p, m.a + k * Q, 10); s.line([q, go(q, m.a + k * 1.0, s.rand(10, 15))], { w: 1.7, noBreak: true }); }
    s.part(rib, STALK, { w: 1.6, paint: { dry: 1.4 } }); s.line(sp.slice(6, -30), { w: .8, noBreak: true });
  };

  const bunch = (c, R, lean, n = 44) => {
    const dir = (i) => { const r = Math.sqrt((i + .5) / n), k = i * 2.4 + lean; return [r, k]; };
    for (let i = 0; i < 24; i++) { const k = i / 24 * Math.PI * 2 + s.rand(-.08, .08), q = go(c, k, R * .8); s.part([go(q, k + Q, 4), go(q, k + s.rand(-.12, .12), R * s.rand(.48, .62)), go(q, k - Q, 4)], HUSK, { w: 1.1 }); }
    const all = Array.from({ length: n }, (_, i) => dir(i)).sort((x, y) => y[0] - x[0]);
    for (const [r, k] of all) {
      const p = go(c, k, R * r * .92), out = r < .25 ? s.rand(0, 6) : k + s.rand(-.15, .15), l = R * (.34 + .12 * r), f = R * .15, sq = .62 + .38 * r;
      const q = (x, y) => go(go(p, out, x * l * sq), out + Q, y * f);
      const body = [q(-.55, 0), q(-.4, .75), q(0, 1.05), q(.4, .85), q(.72, .3), q(.85, 0), q(.72, -.3), q(.4, -.85), q(0, -1.05), q(-.4, -.75)];
      s.part(spline(body, true, 2), mix(ORANGE, C.ochre, s.rand(0, .3)), { w: 1.4, paint: { angle: out } });
      s.paint(spline([q(.12, 1), q(.4, .85), q(.72, .3), q(.85, 0), q(.72, -.3), q(.4, -.85), q(.12, -1), q(.3, 0)], true, 2), BLACK, { angle: out, wet: .4, inset: .6, wander: 1, streak: .5 });
      if (s.rand(0, 1) < .4) { const z = go(p, out + 2.2, f); s.line([z, go(z, out + .25, l * .9)], { w: 1.6, noBreak: true }); }
    }
  };

  // ---- roots
  s.reseed(1);
  for (let i = 0; i < 19; i++) { const u = (i * 7 % 19) / 18 * 2 - 1, x = 552 + u * 104, y = 1212 - Math.abs(u) * 20, l = 178 - Math.abs(u) * 45, sp = u * 130 + s.rand(-22, 22); const r = s.part(root([[x, y], [x + sp * .4 + s.rand(-9, 9), y + l * .3], [x + sp * .8 + s.rand(-14, 14), y + l * .66], [x + sp * 1.25, y + l * s.rand(.9, 1.06)]], 15, 2), i % 3 ? ROOT : mix(ROOT, C.ochre, .3), { w: 1.3 }); for (const t of [.45, .7]) { const m = along(r.spine, t), d = i % 2 ? 1 : -1; s.line(spline([m.p, go(m.p, m.a + d * .9, 14), go(m.p, m.a + d * .5, 30)], false, 2), { w: .9 }); } }

  // ---- the crown, from the back
  const K = [556, 508];
  s.reseed(2);
  s.part(form([[0, .05], [.3, .055], [.7, .035], [1, 0], [.7, -.03], [.3, -.05], [0, -.05]], K, [566, 96], { seed: 4, bend: .02 }), G3, { w: 1.7 });
  const F = [[UP - .2, 440, .5, G2], [UP + .26, 445, .5, G2], [UP - .62, 495, .85, G1], [UP + .66, 500, .8, G1], [-.12, 480, .85, G2], [Math.PI + .16, 475, .85, G2], [Math.PI + .5, 505, .95, G3], [-.5, 505, .95, G3], [.34, 415, .95, G1], [Math.PI - .32, 420, .95, G1]];
  for (const [a, L, dr, col] of F) frond(go(K, a, 14), a, L, dr, col);

  // ---- the trunk, then its armour from the top down, each stump over the one above
  s.reseed(3);
  const wid = (y) => 66 + 30 * Math.pow((y - 500) / 700, 1.6) + (y > 1130 ? (y - 1130) * .22 : 0);
  const cx = (y) => 554 + 9 * Math.sin((y - 500) / 190);
  const ys = [510, 620, 740, 860, 980, 1100, 1170, 1216];
  s.part(spline([...ys.map((y) => [cx(y) - wid(y), y]), [555, 1238], ...ys.map((y) => [cx(y) + wid(y), y]).reverse(), [cx(500), 486]], true, 3), HUSK, { w: 2.2, rib: false });
  let row = 0;
  for (let y = 560; y < 1190; y += 50, row++) {
    const n = 5, order = [0, 4, 1, 3, 2].map((i) => (i + (row % 2 ? .5 : 0)) / n * 2 - .8);
    for (const u of order) {
      if (u > 1.05) continue; const W = wid(y), th = Math.max(-1.35, Math.min(1.35, u * 1.38)), x = cx(y) + Math.sin(th) * W * .98, w = W * .27 * (.45 + .55 * Math.cos(th)) + 5, h = s.rand(58, 70), lean = Math.sin(th) * 20, col = mix(HUSK, [C.rust, C.olive, C.ochre][Math.floor(s.rand(0, 2.99))], s.rand(.1, .35));
      const top = [x + lean, y - h * .55], j = s.rand(-3, 3);
      s.part(spline([[x - w * 1.15, y + h * .4], [x - w * 1.05, y], [top[0] - w * .8, top[1] + 4 + j], [top[0], top[1] - 3], [top[0] + w * .8, top[1] + 4 - j], [x + w * 1.05, y], [x + w * 1.15, y + h * .4], [x, y + h * .56]], true, 2), col, { w: 1.6, rib: false, paint: { angle: UP } });
      s.part(blob([top[0], top[1] + 5], w * .76, 7.5, { seed: s.sd() }), mix(C.tan, '#e8dcba', .45), { w: 1.2 }); // the cut face
      for (let i = -1; i <= 1; i++) s.line(spline([[x + i * w * .55, y + h * .36], [x + i * w * .5, y], [top[0] + i * w * .42, top[1] + 18]], false, 2), { w: .8 });
    }
  }
  { const c = [424, 566]; s.part(tube([[530, 535], [470, 552], c], 24, 18), STALK, { w: 1.5 });
    for (const [a, l] of [[2.0, 104], [-2.35, 98], [2.35, 118], [-2.7, 112], [2.68, 124], [-3.0, 122], [2.98, 128]]) { const f = form([[0, .05], [.2, .1], [.6, .11], [.9, .075], [1, 0], [.9, -.075], [.6, -.11], [.2, -.1], [0, -.05]], c, go(c, a, l), { seed: s.sd(), bend: s.rand(-.06, .06) }); s.part(f, mix(C.ochre, C.tan, .35), { w: 1.4, rib: false }); for (const o of [-.055, 0, .055]) s.dots(f.mid.slice(6, -4).map((p) => go(p, a + Q, o * l)), { r: 1.6, gap: 6 }); } }
  // the live leaf stalks widen and clasp the top of the trunk, the outer ones behind the inner
  for (const i of [9, 8, 5, 4, 7, 6, 3, 2, 1, 0]) { const [an, L] = F[i], o = go(K, an, 14), e = go(o, an, L * .2), b = [K[0] + Math.cos(an) * 46, 566 - Math.abs(Math.cos(an)) * 14], m = go(o, an, L * .06);
    const t = tube([b, [lerp(b[0], m[0], .6), lerp(b[1], m[1], .6)], go(o, an, L * .12), e], 50, 19.5); const cut = (a, k) => a.slice(0, Math.floor(a.length * k)), skin = (k) => [...cut(t.left, k), ...cut(t.right, k).reverse()].filter((_, j) => j % 4 === 0);
    s.at(s.z + 1); s.paperFill(skin(.84)); s.paint(skin(.858), STALK, { angle: an, wander: .6, inset: .5, dry: 1.2, shift: [0, 0] }); s.line(t.left, { w: 1.7 }); s.line(t.right, { w: 1.7 }); for (const k of [-.25, .2]) s.line(offset(t.spine.slice(8, -4), k * 34).filter((_, j) => j % 5 === 0), { w: .7 });
  }
  for (const [x, y] of [[508, 588], [606, 588], [556, 594], [532, 612], [582, 612]]) { s.part(spline([[x - 30, y + 26], [x - 26, y - 6], [x - 16, y - 34], [x, y - 40], [x + 16, y - 34], [x + 26, y - 6], [x + 30, y + 26], [x, y + 36]], true, 2), HUSK, { w: 1.6, paint: { angle: UP } }); s.part(blob([x, y - 32], 17, 7, { seed: s.sd() }), mix(C.tan, '#e8dcba', .45), { w: 1.2 }); for (const d of [-12, 0, 12]) s.line([[x + d * 1.3, y + 24], [x + d, y - 16]], { w: .8 }); }
  // the smooth foot
  for (let i = 0; i < 26; i++) { const u = i / 25 * 2 - 1, y = 1196 + 24 * (1 - u * u); s.line([[cx(y) + u * 104, y - 6], [cx(y) + u * 106, y + s.rand(6, 14)]], { w: .9 }); }

  // ---- what sits in the leaf joints: a male bunch, then the fruit
  s.reseed(4);
  bunch([500, 672], 82, .4); bunch([654, 634], 94, 1.7, 50);

  // ---- a fruit cut through: skin, oily flesh, hard shell, white kernel
  s.reseed(5);
  { const c = [900, 1262]; s.part(blob(c, 52, 40, { rotA: UP + .15, seed: 7 }), ORANGE, { w: 1.9 }); s.part(blob(c, 45, 33, { rotA: UP + .15, seed: 8 }), mix(C.ochre, '#e58a35', .6), { w: .9 }); for (let i = 0; i < 26; i++) { const k = i / 26 * 6.283; s.line([go(c, k, 25), go(c, k, 32)], { w: .7, noBreak: true }); } s.part(blob(c, 25, 20, { rotA: UP + .15, seed: 9 }), BLACK, { w: 1.4 }); s.part(blob(c, 17, 13, { rotA: UP + .15, seed: 10 }), '#ece4cf', { w: 1.1, paper: '#fcf8ec', paint: { wet: .1, streak: .3 } });
    const q = [986, 1296], a = -.5; s.part(form([[0, .12], [.12, .3], [.45, .36], [.8, .2], [1, 0], [.8, -.2], [.45, -.36], [.12, -.3], [0, -.12]], go(q, a, -44), go(q, a, 48), { seed: 3 }), ORANGE, { w: 1.8, rib: false }); s.paint(spline([go(q, a, 46), go(go(q, a, 28), a + Q, 17), go(go(q, a, 8), a + Q, 28), go(q, a, 16), go(go(q, a, 8), a - Q, 28), go(go(q, a, 28), a - Q, 17)], true, 2), BLACK, { angle: a, wander: 1 }); }
  return s;
};
