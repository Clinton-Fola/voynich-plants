// Foxglove: a full plate, drawn by hand in code. Included to read and learn from.
// Copyright (c) 2026 Clinton. All rights reserved: this file and the plate it draws are NOT under the MIT licence (see ARTWORK.md).
import { Sheet, spline, resample, along, rot, lerp, mix, shade, offset, dist } from '../src/brush.mjs';
import { leaf, tube, blob, root, form, RAY, LANCE } from '../src/shapes.mjs';
import { C } from '../src/palette.mjs';
import { write, callout, fig, RED } from '../src/hand/hand.mjs';
import { paper, nest } from '../src/page.mjs';

export const W = 1400, H = 1980, ID = 'foxglove', COMMON = 'Foxglove', LATIN = 'Digitalis purpurea';
// where the parts landed, filled in by plate(), read by notes() for the leaders
export const PT = {};
const FOX = '#a9587c', FOXD = shade(FOX, -.22), FOXL = mix(FOX, '#f3e7cc', .45);
const THROAT = '#f2e4cb', SPOT = '#5b2242', HALO = '#f8f0de';
const LEAF = mix(C.sapDeep, C.olive, .18), LEAF2 = mix(C.sap, '#8f9a7c', .35), UNDER = mix(C.sap, '#d9d3b9', .5), STEM = mix(C.sap, C.olive, .3);
const SEP = mix(C.sapDeep, C.olive, .3), CAPS = mix(C.olive, C.rust, .35);

// ---------- leaves ----------
// soft, wrinkled, round-toothed; a pale double midrib, veins arching to the tip, a loose net between
function foxLeaf(S, base, tip, o = {}) {
  const L = dist(base, tip), n = 72;
  const lf = leaf(base, tip, { width: L * (o.wide ?? .2), peak: o.peak ?? .42, bend: o.bend ?? 0, n, petiole: o.petiole ?? .14, teeth: o.teeth ?? Math.round(L / 22), toothDepth: o.tooth ?? Math.max(1.6, L / 120), round: .78, seed: S.sd(), tipCurl: o.curl ?? 0 });
  S.paperFill(lf.outline);
  S.paint(lf.outline, o.col ?? LEAF, { angle: lf.angle + S.rand(-.15, .15), inset: 1.2, wander: L > 150 ? 2.8 : 1.6, streak: .9, wet: S.rand(.35, .65) });
  if (o.under) S.paint([...(o.under > 0 ? lf.left : lf.right), ...lf.mid.slice().reverse()], UNDER, { angle: lf.angle, inset: .8, wander: 1.6, streak: .7, dry: 1.4 });
  S.outline(lf.outline, { w: L > 150 ? 1.7 : 1.4 });
  const m = lf.mid, end = Math.round(m.length * .9);
  S.line(m.slice(1, end), { w: L > 150 ? 1.35 : 1.1, taperOut: 22, noBreak: true });
  if (L > 120) S.line(offset(m, L / 140).slice(1, Math.round(m.length * .6)), { w: .75, taperOut: 20, noBreak: true });
  const nv = o.veins ?? Math.max(3, Math.round(L / 42)), side = (s, j) => (s > 0 ? lf.left : lf.right)[Math.min(n, j)];
  const veins = [];
  for (let k = 0; k < nv; k++) {
    const t = .14 + k * (.74 / nv), i = Math.round(t * n), j = i + Math.round(n * .16);
    for (const s of [-1, 1]) {
      const a = m[i], e = lerp2(m[Math.min(n, j)], side(s, j), .82), c = lerp2(a, side(s, i + 3), .55);
      const v = spline([a, c, e], false, 1); veins.push({ v, s, k });
      S.line(v, { w: L > 150 ? .9 : .7, noBreak: true, taperOut: 10 });
    }
  }
  // the net: short cross-links between neighbouring veins, what makes the leaf look quilted
  if (L > 140) for (const s of [-1, 1]) {
    const vs = veins.filter((x) => x.s === s);
    for (let k = 0; k < vs.length - 1; k++) for (const u of [.35, .7]) {
      const a = along(vs[k].v, u).p, b = along(vs[k + 1].v, u * .8).p;
      S.line([a, [lerp(a[0], b[0], .5) + S.rand(-2, 2), lerp(a[1], b[1], .5) + S.rand(-2, 2)], b], { w: .5, noBreak: true, wob: .5 });
    }
  }
  return lf;
}
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---------- flowers ----------
// a hanging bell in profile. p: where it meets its pedicel; ang: from there to the mouth; L: length.
// The lower lip juts out beneath the mouth; inside it, the cream floor freckled with ringed spots.
function bell(S, p, ang, L, o = {}) {
  const sd = Math.cos(ang) >= 0 ? 1 : -1, open = o.open ?? 1;
  const at = ([x, y]) => rot([p[0] + x * L, p[1] + y * L * sd], ang, p);
  const lip = .1 + .22 * open;
  const body = [[0, -.08], [.16, -.11], [.36, -.15], [.56, -.2], [.74, -.25], [.86, -.29], [.94, -.32], [.985, -.3], [.975, -.24],
    [1.0, -.12 + (1 - open) * .1], [1.04, .02], [1.07 + lip * .2, .14], [1.08 + lip * .5, .24], [1.06 + lip * .6, .31], [.98 + lip * .3, .33], [.86, .3], [.66, .24], [.46, .18], [.26, .13], [.08, .09], [0, .08]].map(at);
  const col = o.col ?? FOX;
  // sepals first, so the bell sits over them
  S.at(o.z);
  for (const d of [-.55, -.15, .3, .7]) { const a = ang + Math.PI + d * sd, s = lerp2(p, at([.06, 0]), 1), lf = form(RAY, s, [s[0] + Math.cos(a) * L * .3, s[1] + Math.sin(a) * L * .3], { wide: 2.1, seed: S.sd() }); S.paperFill(lf.outline); S.paint(lf.outline, SEP, { angle: a, inset: .3 }); S.outline(lf.outline, { w: 1.05 }); }
  S.at(o.z + 1);
  const bd = spline(body, true, 2);
  S.paperFill(bd); S.paint(bd, col, { angle: ang, inset: .6, wander: 1.8, streak: 1.3, wet: .55, pool: 1.3 });
  // the light catching the upper back of the tube
  S.paint([at([.12, -.08]), at([.5, -.15]), at([.82, -.24]), at([.8, -.17]), at([.48, -.08]), at([.14, -.02])], FOXL, { angle: ang, inset: 0, wander: .8, streak: .6, dry: 1.5 });
  S.outline(bd, { w: L > 80 ? 1.45 : 1.2 });
  S.line([.1, .3, .5, .7, .88].map((x) => at([x, .02 + x * .02])), { w: .7, noBreak: true, wob: .4 });
  if (open > .5) {
    const inner = spline([[.975, -.22], [.99, -.06], [1.03, .1], [1.07 + lip * .4, .25], [1.02 + lip * .4, .29], [.96, .2], [.93, .04], [.94, -.15]].map(at), true, 2);
    S.paperFill(inner, { fill: THROAT }); S.paint(inner, mix(FOX, THROAT, .75), { angle: ang, inset: 1.2, wander: .8, streak: .4, dry: 1 }); S.outline(inner, { w: .9 });
    for (const [x, y] of [[.97, -.02], [.99, .08], [1.02, .16], [1.0, .23], [.97, .13], [1.04 + lip * .3, .22], [.95, .05]]) {
      const q = at([x, y]), r = L / 60;
      S.dots([q, [q[0] + .4, q[1] + .3]], { r: r * 1.9, gap: 1, color: HALO, op: 1 });
      S.dots([q, [q[0] + .4, q[1] + .3]], { r: r * 1.05, gap: 1, color: SPOT, op: .95 });
    }
    // fine hairs on the lip
    for (let k = 0; k < 4; k++) { const b = at([1.0 + lip * .5 - k * .03, .27 + k * .01]); S.line([b, [b[0] + Math.cos(ang + .4 * sd) * L * .05, b[1] + Math.sin(ang + .4 * sd) * L * .05]], { w: .5, noBreak: true }); }
  }
  return at;
}
// a closed bud: green at the base, flushing rose toward the tip as it fattens
function bud(S, p, ang, L, ripe, z) {
  S.at(z);
  const c = [p[0] + Math.cos(ang) * L * .52, p[1] + Math.sin(ang) * L * .52], b = blob(c, L * .5, L * (.2 + .08 * ripe), { seed: S.sd(), n: 36, rotA: ang, squash: .1 });
  S.paperFill(b); S.paint(b, ripe > .4 ? mix(SEP, FOX, ripe) : SEP, { angle: ang, inset: .4, wander: .9 });
  if (ripe > .3) S.paint(blob([c[0] + Math.cos(ang) * L * .16, c[1] + Math.sin(ang) * L * .16], L * .3, L * .14, { seed: S.sd(), n: 28, rotA: ang }), FOX, { angle: ang, inset: .2, wander: .6 });
  S.outline(b, { w: 1.1 });
  for (const d of [-.5, .5]) { const a = ang + Math.PI + d, lf = form(RAY, p, [p[0] + Math.cos(a) * L * .28, p[1] + Math.sin(a) * L * .28], { wide: 2, seed: S.sd() }); S.paperFill(lf.outline); S.paint(lf.outline, SEP, { angle: a, inset: .2 }); S.outline(lf.outline, { w: .95 }); }
}
// a ripening capsule where a flower fell: a pointed egg in its cup of sepals, the style still on its tip
function capsule(S, p, ang, L, z, split = 0) {
  S.at(z);
  const c = [p[0] + Math.cos(ang) * L * .5, p[1] + Math.sin(ang) * L * .5];
  for (const d of [-1.15, -.6, .6, 1.15]) { const a = ang + d, lf = form(RAY, p, [p[0] + Math.cos(a) * L * .5, p[1] + Math.sin(a) * L * .5], { wide: 2.2, seed: S.sd() }); S.paperFill(lf.outline); S.paint(lf.outline, SEP, { angle: a, inset: .3 }); S.outline(lf.outline, { w: 1 }); }
  S.at(z + 1);
  const egg = form([[0, .2], [.3, .36], [.6, .3], [.85, .14], [1, 0], [.85, -.14], [.6, -.3], [.3, -.36], [0, -.2]], [p[0] + Math.cos(ang) * L * .05, p[1] + Math.sin(ang) * L * .05], [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L], { wide: 1, seed: S.sd() });
  S.paperFill(egg.outline); S.paint(egg.outline, split ? CAPS : mix(SEP, C.ochre, .25), { angle: ang, inset: .6, wander: 1.2 }); S.outline(egg.outline, { w: 1.25 });
  S.line(egg.mid.slice(4, -2), { w: .75, noBreak: true });
  if (split) { const at2 = (x, y) => rot([p[0] + x * L, p[1] + y * L], ang, p), gap = spline([at2(1, 0), at2(.8, .07), at2(.62, .02), at2(.8, -.06)], true, 1); S.paperFill(gap, { fill: '#5a3a22' }); S.outline(gap, { w: 1 }); for (let k = 0; k < 6; k++) { const q = at2(.68 + k * .045, (k % 2 - .5) * .05); S.dots([q, [q[0] + .4, q[1] + .3]], { r: 1.7, gap: 1, color: '#c59a68', op: .9 }); } }
  const t = [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L];
  S.line([t, [t[0] + Math.cos(ang + .2) * L * .25, t[1] + Math.sin(ang + .2) * L * .25]], { w: .9, noBreak: true });
}

// ---------- the plate ----------
export function plate({ inkK = 1, q = 1, Cls = Sheet, setup } = {}) {
  const S = new Cls({ w: W, h: H, seed: 707, title: 'Foxglove', inkK, q });
  setup?.(S, 'p');
  const X = 500, Y = 1700;

  // roots: a crown of fibrous roots, fine and many, hatched
  S.at(0);
  for (let i = 0; i < 13; i++) {
    const u = i / 12 - .5, a = Math.PI / 2 + u * 2.1 + S.rand(-.12, .12), l = S.rand(85, 140) * (1 - Math.abs(u) * .45);
    const s = [X + u * 30, Y + 6], pts = [s]; let pp = s, aa = a;
    for (let k = 1; k <= 5; k++) { aa += S.rand(-.3, .3); pp = [pp[0] + Math.cos(aa) * l / 5, pp[1] + Math.sin(aa) * l / 5]; pts.push(pp); }
    const r = root(pts, S.rand(5, 8.5), .6); S.paperFill(r.outline); S.paint(r.outline, C.tan, { angle: a, inset: .4, wander: .8 }); S.outline(r.outline, { w: 1.15 });
    if (i % 2) S.hatch(r.spine.slice(0, -20), r.half(0) * .5, { color: '#8a4a2a', w: .6, gap: 7, len: .6 });
    for (let k = 0; k < 3; k++) { const A = along(r.spine, .3 + k * .22), b = A.a + (k % 2 ? .9 : -.9); S.line([A.p, [A.p[0] + Math.cos(b) * 22, A.p[1] + Math.sin(b) * 22 + 6]], { w: .55, noBreak: true }); }
  }
  const crown = blob([X, Y], 34, 15, { seed: 9 }); S.paperFill(crown); S.paint(crown, mix(C.tan, C.rust, .4), { inset: .5, wander: 1 }); S.outline(crown, { w: 1.4 });

  // the stem: downy, a little purple at the foot, nodding at the tip
  const spinePts = [[X, Y - 6], [X - 6, 1500], [X + 6, 1250], [X - 2, 1000], [X + 10, 760], [X + 30, 520], [X + 66, 330], [X + 112, 230]];
  const st = tube(spinePts, 17, 3);
  S.at(2);
  S.paperFill(st.poly);
  S.paint([...st.left, ...offset(st.spine, -1.5).reverse()], STEM, { angle: -Math.PI / 2, inset: .4, wander: 1.4, dry: 2 });
  S.paint([...st.left.slice(0, 60), ...offset(st.spine, 2).slice(0, 60).reverse()], mix(FOX, STEM, .5), { angle: -Math.PI / 2, inset: .2, wander: 1, dry: 1.5 });
  S.line(st.left, { breakEvery: 260, w: 1.5 }); S.line(st.right, { breakEvery: 240, w: 1.5 });
  S.hatch(st.spine.slice(10, Math.round(st.spine.length * .6)), 9, { color: '#5a3f2b', w: .5, gap: 9, len: .45, skip: .45 });
  const sp = st.spine, at = (t) => along(sp, t);

  // the first-year leaves, now a rosette at the foot: big, quilted, some lifting to show their pale undersides
  const ros = [[-176, 330, 0, .18], [-4, 345, 0, .19], [-160, 380, 1, .2], [-22, 370, -1, .2], [-142, 300, 0, .21], [-40, 310, 0, .2], [-122, 235, 1, .22], [-60, 245, 0, .21], [-96, 190, 0, .22]];
  ros.forEach(([deg, L, under, wide], i) => {
    S.at(10 + i);
    const a = deg * Math.PI / 180, b = [X + Math.cos(a) * 12, Y - 8 + Math.sin(a) * 6], droop = Math.abs(Math.cos(a)) * .09 * (deg < -90 ? -1 : 1);
    if (i === 4) PT.leaf = [b[0] + Math.cos(a) * L * .55, b[1] + Math.sin(a) * L * .55 + 16];
    foxLeaf(S, b, [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L * (Math.abs(Math.cos(a)) > .8 ? 1.6 : .95) + Math.abs(Math.cos(a)) * 40], { wide, bend: droop, under, col: i % 3 === 1 ? LEAF2 : LEAF, petiole: .2 });
  });

  // stem leaves, alternate, stalkless, shrinking upward
  [[.12, 1, 230], [.2, -1, 205], [.28, 1, 175], [.35, -1, 145], [.42, 1, 115], [.48, -1, 85], [.53, 1, 60]].forEach(([t, s, L], i) => {
    S.at(30 + i);
    const A = at(t), a = A.a + s * (1.05 - i * .05);
    foxLeaf(S, [A.p[0] + A.n[0] * s * 4, A.p[1] + A.n[1] * s * 4], [A.p[0] + Math.cos(a) * L, A.p[1] + Math.sin(a) * L], { wide: .19, bend: s * .07, petiole: .05, col: i % 2 ? LEAF2 : LEAF, under: i === 1 ? -1 : 0 });
  });

  // the spike: flowers on one side, open below, buds tightening toward the nodding tip; the first to open have set seed
  const N = 24;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), t = .5 + .48 * Math.pow(u, .85), A = at(t), z = 60 + i * 4;
    const right = i % 5 !== 3, s = right ? 1 : -1;
    const base = [A.p[0] + A.n[0] * -s * 3, A.p[1] + A.n[1] * -s * 3];
    const kind = i < 2 ? 'caps' : i < 14 ? 'open' : i < 18 ? 'half' : 'bud';
    const L = kind === 'caps' ? 52 : kind === 'open' ? 130 - (i - 2) * 3.4 : kind === 'half' ? 72 - (i - 14) * 7 : 42 - (i - 18) * 4.6;
    const out = kind === 'bud' ? 14 + 10 * (1 - u) : 22 + 10 * (1 - u);
    // the pedicel: out from the stem, then bending down under the weight
    const dir = A.a + Math.PI / 2 * -s, e = [base[0] + Math.cos(dir) * out * -1, base[1] + Math.sin(dir) * out * -1];
    const pd = [base, [lerp(base[0], e[0], .6), lerp(base[1], e[1], .6) - 5], e];
    S.at(z - 1);
    S.line(spline(pd, false, 1), { w: 1.1, noBreak: true });
    if (i < 16 && i % 2 === 0) { const ba = A.a + (right ? -1 : 1) * .5, bl = L * .2 + 8; const bf = form(LANCE, base, [base[0] + Math.cos(ba) * bl, base[1] + Math.sin(ba) * bl], { wide: 1.6, seed: S.sd() }); S.paperFill(bf.outline); S.paint(bf.outline, SEP, { angle: ba, inset: .2, wander: .6 }); S.outline(bf.outline, { w: .95 }); }
    const hang = right ? (kind === 'open' ? 1.05 : .95) + S.rand(-.1, .1) : Math.PI - (1.0 + S.rand(-.1, .1));
    if (kind === 'caps') capsule(S, e, right ? 1.25 : Math.PI - 1.25, L, z);
    else if (kind === 'bud') bud(S, e, hang - (right ? .2 : -.2), L, Math.max(0, 1 - (i - 18) / 5), z);
    else { const f = bell(S, e, hang, L, { open: kind === 'open' ? 1 : .2, z, col: kind === 'half' ? mix(FOX, SEP, .25) : i % 3 ? FOX : shade(FOX, -.06) }); if (i === 8) PT.spots = f([1.0, .16]); if (i === 9) PT.side = f([.55, .05]); }
    if (i === 0) PT.caps = [e[0] + Math.cos(1.25) * L * .5, e[1] + Math.sin(1.25) * L * .5];
  }
  PT.stem = at(.3).p;
  // the very tip: a thread of the smallest buds
  S.at(200);
  const tip = at(1); for (let k = 0; k < 3; k++) { const c = [tip.p[0] + 6 + k * 5, tip.p[1] + 4 + k * 7]; const b = blob(c, 4, 3, { seed: k + 3, n: 18 }); S.paperFill(b); S.paint(b, SEP, { inset: 0, wander: .4 }); S.outline(b, { w: .8, every: 1000 }); }

  // ---------- studies ----------
  // 1. the flower face on: a shallow upper lip, the long lower lip running toward us, freckled;
  //    the throat a shadowed tunnel with the four stamens pressed to its roof
  S.at(300);
  const F = [1140, 660], fk = 1.1, fp = (x, y) => [F[0] + x * fk, F[1] + y * fk];
  const rim = spline([[-104, -6], [-100, -40], [-80, -70], [-50, -84], [-22, -80], [0, -88], [22, -80], [50, -84], [80, -70], [100, -40], [104, -6], [112, 30], [100, 62], [86, 70], [80, 98], [58, 124], [26, 140], [0, 144], [-26, 140], [-58, 124], [-80, 98], [-86, 70], [-100, 62], [-112, 30]].map(([x, y]) => fp(x, y)), true, 2);
  S.paperFill(rim); S.paint(rim, FOX, { angle: -1.3, inset: .8, wander: 2.6, streak: 1.1, pool: 1.4 }); S.outline(rim, { w: 1.6 });
  S.line([[-30, -88], [-14, -66]].map(([x, y]) => fp(x, y)), { w: .8, noBreak: true }); S.line([[30, -88], [14, -66]].map(([x, y]) => fp(x, y)), { w: .8, noBreak: true });
  S.at(301);
  const floor = spline([[-76, -2], [-40, 8], [0, 12], [40, 8], [76, -2], [80, 40], [62, 84], [30, 110], [0, 116], [-30, 110], [-62, 84], [-80, 40]].map(([x, y]) => fp(x, y)), true, 2);
  S.paperFill(floor, { fill: '#f6ecdc' }); S.paint(floor, mix(FOX, '#f6ecdc', .72), { angle: 1.57, inset: 1.2, wander: 3, streak: .3, wet: .25, dry: .5 }); S.paint(spline([[-56, 20], [0, 30], [56, 20], [50, 70], [0, 96], [-50, 70]].map(([x, y]) => fp(x, y)), true, 2), mix(FOX, '#f6ecdc', .86), { inset: 4, wander: 4, wet: .05 });
  const tunnel = blob(fp(0, -26), 70 * fk, 50 * fk, { seed: 33, n: 60, squash: -.12 });
  S.paperFill(tunnel); S.paint(tunnel, mix(FOXD, '#3a2030', .3), { angle: 1.57, inset: 1.5, wander: 3, wet: .8, pool: 1.2 });
  { const tp = resample(tunnel, 2, true), lo = tp.reduce((m, q, i) => (q[1] > tp[m][1] ? i : m), 0), rr = [...tp.slice(lo), ...tp.slice(0, lo)]; S.line(rr.filter((q) => q[1] < F[1] - 18 * fk), { w: 1.1, noBreak: true }); }
  S.paint(blob(fp(0, -12), 40 * fk, 22 * fk, { seed: 34, n: 40 }), mix(FOX, THROAT, .55), { angle: 1.57, inset: 2, wander: 2.4, wet: .1 });
  S.at(302);
  for (let k = 0; k < 4; k++) { const x0 = -27 + k * 18, dy = k === 1 || k === 2 ? -9 : 0, a = fp(x0 * .8, -66), b = fp(x0 * .95, -50 + dy / 2), c = fp(x0 * 1.1, -30 + dy); S.line(spline([a, b, c], false, 1), { w: .9, noBreak: true, color: '#efe0bd' }); const an = blob(c, 6.5, 4.2, { seed: 40 + k, n: 20 }); S.paperFill(an); S.paint(an, C.ochre, { inset: 0, wander: .5 }); S.outline(an, { w: .9, every: 1000 }); }
  for (let k = 0; k < 34; k++) { const u = (k * .5698 + .1) % 1, v = (k * .7549 + .3) % 1; const x = (u - .5) * 120 * (1 - v * .45), y = 18 + v * 84; const q = fp(x, y); const sz = 3.6 - v * 1.4; S.dots([q, [q[0] + .4, q[1] + .3]], { r: sz * 1.9, gap: 1, color: HALO, op: 1 }); S.dots([q, [q[0] + .4, q[1] + .3]], { r: sz, gap: 1, color: SPOT, op: .95 }); }
  for (let k = 0; k < 26; k++) { const t = k / 25, x = (t - .5) * 150, y = 116 + 20 * Math.cos((t - .5) * Math.PI) - 2, a = Math.PI / 2 + (t - .5) * 1.6, q = fp(x, y); S.line([q, [q[0] + Math.cos(a) * 10, q[1] + Math.sin(a) * 10]], { w: .5, noBreak: true }); }

  PT.face = fp(30, 60);

  // 2. a capsule split open, and its seeds: tiny, many, one drawn large
  const K = [1090, 1080];
  PT.capsule = [K[0] + 30, K[1] + 10]; PT.seeds = [K[0] + 120, K[1] + 92];
  // the ripe capsule, splitting from the top into two valves; the seeds show in the gap
  { const B = [K[0], K[1] + 80], U = 150;
    S.at(320);
    for (const d of [-1.2, -.55, .55, 1.2]) { const a = -Math.PI / 2 + d, lf = form(RAY, B, [B[0] + Math.cos(a) * U * .42, B[1] + Math.sin(a) * U * .42], { wide: 2.2, seed: S.sd() }); S.paperFill(lf.outline); S.paint(lf.outline, SEP, { angle: a, inset: .3 }); S.outline(lf.outline, { w: 1 }); }
    S.line(spline([[B[0], B[1] + 4], [B[0] + 4, B[1] + 30], [B[0] + 12, B[1] + 50]], false, 1), { w: 1.2, noBreak: true });
    S.at(321);
    const gap = spline([[0, -14], [-14, -70], [-26, -126], [-24, -146], [0, -128], [24, -146], [26, -126], [14, -70]].map(([x, y]) => [B[0] + x, B[1] + y]), true, 2);
    S.paperFill(gap, { fill: '#4a2f1c' }); S.paint(gap, '#3a2416', { inset: .5, wander: .8 });
    for (let k = 0; k < 26; k++) { const u = (k * .5698 + .1) % 1, v = (k * .7549 + .3) % 1, y = -30 - v * 100, x = (u - .5) * (8 + v * 30); S.dots([[B[0] + x, B[1] + y], [B[0] + x + .4, B[1] + y + .3]], { r: 2.1, gap: 1, color: k % 3 ? '#a9784a' : '#c59a68', op: .95 }); }
    S.at(322);
    for (const sd of [-1, 1]) {
      const v = spline([[0, 0], [30, -8], [50, -48], [46, -100], [28, -140], [6, -156], [3, -110], [2, -50]].map(([x, y]) => rot([B[0] + x * sd, B[1] + y], sd * .17, B)), true, 2);
      S.paperFill(v); S.paint(v, CAPS, { angle: -Math.PI / 2, inset: .6, wander: 1.2, streak: .6 }); S.outline(v, { w: 1.25 });
      S.line(spline([[4, -6], [26, -40], [30, -90], [16, -136]].map(([x, y]) => rot([B[0] + x * sd, B[1] + y], sd * .17, B)), false, 1), { w: .6, noBreak: true });
      const tp = rot([B[0] + 6 * sd, B[1] - 156], sd * .17, B); S.line([tp, [tp[0] + sd * 5, tp[1] - 18]], { w: .9, noBreak: true });
    }
  }
  S.at(324);
  for (let k = 0; k < 90; k++) { const u = (k * .618) % 1, v = (k * .754) % 1, x = K[0] + 120 + (u - .5) * 90 * (1 - v * .7), y = K[1] + 96 - v * 22; S.dots([[x, y], [x + .5, y + .3]], { r: 1.8, gap: 1, color: k % 3 ? '#6b4a2c' : '#8a5f38', op: .9 }); }
  { const c = [1275, 1010], sd = blob(c, 26, 16, { seed: 77, n: 40, rotA: .4 }); S.paperFill(sd); S.paint(sd, mix(C.rust, C.tan, .4), { angle: .4, inset: .5, wander: 1 }); S.outline(sd, { w: 1.2 });
    for (let k = -2; k <= 2; k++) S.line([rot([c[0] + k * 8, c[1] - 13], .4, c), rot([c[0] + k * 8 + 3, c[1] + 13], .4, c)], { w: .55, noBreak: true });
    for (let k = -1; k <= 1; k++) S.line([rot([c[0] - 22, c[1] + k * 7], .4, c), rot([c[0] + 22, c[1] + k * 7 + 2], .4, c)], { w: .55, noBreak: true });
    for (let k = 0; k < 7; k++) S.dots([[1232 + k * 4.5, 1148 - k * 16], [1232.5 + k * 4.5, 1148.3 - k * 16]], { r: .9, gap: 1, op: .7 }); }

  // 3. the first year: only a rosette, seen from above
  const R0 = [1130, 1500];
  PT.rosette = [R0[0] + 70, R0[1] + 20];
  for (let i = 0; i < 11; i++) {
    S.at(340 + (i % 2) * 20 + i);
    const a = i / 11 * Math.PI * 2 + .3, L = (i % 2 ? 130 : 155) - (i % 3) * 8;
    foxLeaf(S, [R0[0] + Math.cos(a) * 6, R0[1] + Math.sin(a) * 4], [R0[0] + Math.cos(a) * L, R0[1] + Math.sin(a) * L * .62], { wide: .26, petiole: .18, veins: 4, col: i % 3 ? LEAF : LEAF2, teeth: 7, tooth: 1.4 });
  }
  S.at(400); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 1, lf = foxLeaf(S, R0, [R0[0] + Math.cos(a) * 40, R0[1] + Math.sin(a) * 28], { wide: .3, veins: 2, col: LEAF2, petiole: .1, teeth: 4 }); }

  section(S);
  PT.ok = true;
  return S;
}

// 4. the flower cut lengthwise, lying on its side: the cut wall of the tube in rose, the pale inside
//    with its spotted floor, four stamens arching up under the roof, the ovary at the base and its style
function section(S) {
  const P0 = [930, 262], L = 300, at = ([x, y]) => [P0[0] + x * L, P0[1] + y * L];
  S.at(500);
  S.line(spline([at([-.32, .1]), at([-.16, .06]), at([0, 0])], false, 1), { w: 1.3, noBreak: true });
  for (const [a, l] of [[Math.PI - .45, .28], [Math.PI + .5, .3], [Math.PI - 1.0, .2], [Math.PI + 1.05, .22]]) { const s0 = at([.03, 0]), lf = form(RAY, s0, [s0[0] + Math.cos(a) * L * l, s0[1] + Math.sin(a) * L * l], { wide: 2.2, seed: S.sd() }); S.paperFill(lf.outline); S.paint(lf.outline, SEP, { angle: a, inset: .3 }); S.outline(lf.outline, { w: 1.05 }); }
  S.at(501);
  const lip = .32, body = spline([[0, -.08], [.16, -.11], [.36, -.15], [.56, -.2], [.74, -.25], [.86, -.29], [.94, -.32], [.985, -.3], [.975, -.24],
    [1.0, -.12], [1.04, .02], [1.07 + lip * .2, .14], [1.08 + lip * .5, .24], [1.06 + lip * .6, .31], [.98 + lip * .3, .33], [.86, .3], [.66, .24], [.46, .18], [.26, .13], [.08, .09], [0, .08]].map(at), true, 2);
  S.paperFill(body); S.paint(body, FOX, { angle: 0, inset: .4, wander: 1.4, streak: 1.1, pool: 1.3 }); S.outline(body, { w: 1.5 });
  S.at(502);
  const cav = spline([[.07, -.035], [.2, -.06], [.36, -.105], [.56, -.152], [.74, -.2], [.86, -.24], [.935, -.262], [.95, -.2], [.985, -.1], [1.03, .03], [1.1, .15], [1.19, .24], [1.2, .28], [1.08, .285], [.86, .255], [.66, .195], [.46, .135], [.26, .085], [.1, .05], [.06, .01]].map(at), true, 2);
  S.paperFill(cav, { fill: '#f6ecdc' }); S.paint(cav, mix(FOX, THROAT, .7), { angle: 0, inset: 2.5, wander: 3, streak: .4, wet: .2, dry: .6 }); S.outline(cav, { w: .9 });
  S.paint(spline([[.08, -.03], [.3, -.08], [.5, -.12], [.5, -.06], [.3, -.02], [.1, .02]].map(at), true, 2), mix(FOX, THROAT, .45), { inset: 1, wander: 1.6, dry: 1.2 });
  // the spotted floor and the hairs on the lip
  for (let k = 0; k < 16; k++) { const u = (k * .5698 + .2) % 1, v = (k * .7549 + .4) % 1, x = .58 + u * .56, y = .12 + v * .11 * (x - .3) + (x - .58) * .14; const q = at([x, Math.min(y, .265)]), r = 2.6 + u * 1.2; S.dots([q, [q[0] + .4, q[1] + .3]], { r: r * 1.8, gap: 1, color: HALO, op: 1 }); S.dots([q, [q[0] + .4, q[1] + .3]], { r, gap: 1, color: SPOT, op: .95 }); }
  for (let k = 0; k < 12; k++) { const x = .92 + k * .022, b = at([x, .27 + (x - .92) * .05]); S.line([b, [b[0] + 3, b[1] - 9]], { w: .5, noBreak: true }); }
  S.at(503);
  // ovary and style
  const ov = blob(at([.12, .0]), L * .065, L * .045, { seed: 81, n: 36 }); S.paperFill(ov); S.paint(ov, mix(SEP, C.ochre, .2), { inset: .3, wander: .8 }); S.outline(ov, { w: 1.2 });
  const sty = spline([at([.18, -.01]), at([.4, -.06]), at([.62, -.1]), at([.8, -.15])], false, 1); S.line(sty, { w: 1.1, noBreak: true });
  const se = at([.8, -.15]); S.line([se, [se[0] + 9, se[1] - 5]], { w: .9, noBreak: true }); S.line([se, [se[0] + 9, se[1] + 4]], { w: .9, noBreak: true });
  // four stamens from low in the tube, arching up to anthers pressed under the roof
  [[.2, .5, -.105], [.23, .55, -.12], [.24, .68, -.155], [.27, .73, -.175]].forEach(([x0, x1, y1], k) => {
    const f = spline([at([x0, .075]), at([(x0 + x1) / 2, .0 - k * .012]), at([x1, y1 + .02])], false, 1); S.line(f, { w: .9, noBreak: true, color: '#6a4c34' });
    const an = blob(at([x1, y1]), 10, 5.5, { seed: 90 + k, n: 22, rotA: -.35 }); S.paperFill(an); S.paint(an, C.ochre, { inset: 0, wander: .5 }); S.outline(an, { w: 1, every: 1000 });
    S.line([at([x1 - .025, y1 + .002]), at([x1 + .025, y1 - .006])], { w: .5, noBreak: true });
  });
  Object.assign(PT, { secOvary: at([.12, .03]), secStyle: at([.45, -.07]), secStamen: at([.73, -.175]), secSpots: at([.95, .2]), secCalyx: at([-.1, -.1]), secLip: at([1.15, .28]) });
}

// ---------- the notes ----------
const NOTE = { size: 26, lead: 34 }, SMALL = { size: 24, lead: 31 };
export function notes({ inkK = 1, q = 1, Cls = Sheet, setup } = {}) {
  if (!PT.ok) plate({ q: 2 });
  const S = new Cls({ w: W, h: H, seed: 708, title: 'Foxglove notes', inkK, q });
  setup?.(S, 't');
  // the head note
  write(S, 'Acid soils: open woods, clearings, heath edges. Early summer. A biennial: only leaves the first year, a flowering spike the second, then it dies. Its seeds need light, so it is quick to come back to cleared or burnt ground.', 60, 70, 420, NOTE);
  // the plant
  write(S, 'In the wild, the flowers hang from one side of the spike only.', 60, 470, 300, SMALL); callout(S, [300, 530], PT.side, { side: -1 });
  write(S, 'The inside of the tube is heavily spotted. Bees climb right in for the nectar.', 60, 640, 290, SMALL); callout(S, [275, 735], PT.spots, { side: 1 });
  write(S, 'The first flowers have already gone to seed.', 60, 850, 280, SMALL); callout(S, [255, 885], PT.caps, { side: -1, bow: .06 });
  write(S, 'Stem 1 to 2 m, from the second year.', 60, 990, 270, SMALL); callout(S, [262, 1030], PT.stem, { side: 1, bow: .05 });
  write(S, 'Leaves 10 to 35 cm, woolly with grey-white hairs.', 60, 1270, 260, SMALL); callout(S, [180, 1335], PT.leaf, { side: -1 });
  write(S, 'Leaves, flowers and seeds are poisonous. They hold digitoxin, a heart drug.', 60, 1110, 270, { ...SMALL, color: RED });
  // fig. 1, the section
  fig(S, 1, 905, 400); write(S, 'The flower cut lengthwise.', 980, 400, 360, SMALL);
  write(S, 'style', 965, 96, 120, SMALL); callout(S, [995, 132], PT.secStyle, { side: 1, bow: .1 });
  write(S, 'stamens', 1090, 96, 140, SMALL); callout(S, [1130, 132], PT.secStamen, { side: -1, bow: .08 });
  write(S, 'spots', 1245, 96, 120, SMALL); callout(S, [1268, 132], PT.secSpots, { side: 1, bow: .1 });
  write(S, 'ovary', 790, 330, 120, SMALL); callout(S, [858, 340], PT.secOvary, { side: 1, bow: .15 });
  write(S, 'calyx', 790, 150, 120, SMALL); callout(S, [850, 180], PT.secCalyx, { side: -1, bow: .1 });
  // fig. 2 to 4
  fig(S, 2, 985, 832); write(S, 'Face on. The spotted floor of the tube.', 1060, 832, 290, SMALL);
  fig(S, 3, 985, 1210); write(S, 'The capsule splits. Seeds tiny and many, carried off by wind.', 1060, 1210, 300, SMALL);
  fig(S, 4, 985, 1630); write(S, 'The first year: leaves only, a tight rosette on the ground.', 1060, 1630, 290, SMALL);
  return S;
}

const PL = { X0: 0, Y0: 0, FW: W, FH: H, seed: 707 };
export const paperSVG = () => paper(PL, 'fx');
export const titleSVG = () => `<g fill="#4d3523" font-family="Gabriela, Georgia, serif" text-anchor="middle"><text x="${W / 2}" y="${H - 52}" font-size="44">${LATIN}</text><text x="${W / 2}" y="${H - 22}" font-size="21" fill="#7a5c40" letter-spacing="3">foxglove</text></g>`;

export function svg({ inkK = 1, q = 1, width = W, height = H, font, Cls = Sheet, setup = (S, tag) => { S.tag = tag; } } = {}) {
  const S = plate({ inkK, q, Cls, setup }), T = notes({ inkK, q, Cls, setup });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${width}" height="${height}">${font ? `<style>@font-face{font-family:Gabriela;src:url(data:font/woff2;base64,${font}) format("woff2")}</style>` : ''}<title>${COMMON}</title>
${paperSVG()}
${nest(S, PL)}
${nest(T, PL)}
${titleSVG()}
</svg>`;
}
