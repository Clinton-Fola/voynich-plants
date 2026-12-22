// Shape vocabulary: leaves, tubes, bulbs, beaded rims. Each returns plain point lists;
// the plant files decide where they go and how they are inked and painted.
import { spline, resample, normals, along, rot, lerp, dist, noise1, offset } from './brush.mjs';

// a leaf from base to tip. width = half-width at its widest; peak = where it is widest (0..1);
// bend = sideways sag of the midrib as a fraction of length; tipCurl = hook at the tip
export function leaf(base, tip, o = {}) {
  const { width = 20, peak = .4, bend = 0, tipCurl = 0, round = .9, petiole = 0, asym = 0, teeth = 0, n = Math.max(26, Math.round(teeth * 7)), toothDepth = 2.2, seed = 1 } = o;
  const L = dist(base, tip), a = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
  const mid = [], left = [], right = [];
  const tn = noise1(seed);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const sag = bend * L * Math.sin(Math.PI * t) + tipCurl * L * Math.pow(t, 4);
    const p = rot([base[0] + L * t, base[1] + sag], a, base);
    mid.push(p);
  }
  const N = normals(mid);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // a profile that rises from a narrow stalk, is widest at `peak`, and closes to a point
    const u = t < petiole ? 0 : (t - petiole) / (1 - petiole);
    const k = u < peak ? Math.sin((u / peak) * Math.PI / 2) : Math.cos(((u - peak) / (1 - peak)) * Math.PI / 2);
    let w = width * Math.pow(Math.max(0, k), round) + (t < petiole ? 1.6 : 0);
    let tl = 0, tr = 0;
    if (teeth && t > .08 && t < .94) { const ph = (t * teeth) % 1; const saw = ph < .7 ? ph / .7 : (1 - ph) / .3; tl = toothDepth * saw * (.7 + .5 * tn(i)); tr = toothDepth * (((t * teeth + .5) % 1) < .7 ? ((t * teeth + .5) % 1) / .7 : (1 - ((t * teeth + .5) % 1)) / .3); }
    left.push([mid[i][0] + N[i][0] * (w * (1 + asym) + tl), mid[i][1] + N[i][1] * (w * (1 + asym) + tl)]);
    right.push([mid[i][0] - N[i][0] * (w * (1 - asym) + tr), mid[i][1] - N[i][1] * (w * (1 - asym) + tr)]);
  }
  const outline = [...left, ...right.reverse().slice(1, -1)];
  return { outline, mid, left, right: right.reverse(), angle: a, L };
}

// a tubular stalk: two walls around a spine, width tapering from w0 to w1
export function tube(spinePts, w0, w1, step = 2) {
  const spine = resample(spline(spinePts, false, 2), step);
  const W = (t) => lerp(w0, w1, t) / 2;
  const l = offset(spine, W), r = offset(spine, (t) => -W(t));
  return { spine, left: l, right: r, poly: [...l, ...r.slice().reverse()] };
}

// a bumpy, pearled edge along a curve, as on the bead-rimmed blooms
export function scallop(poly, r = 3, out = 1) {
  const pts = resample(poly, r * 2), N = normals(pts), res = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = N[i];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6, h = Math.sin(Math.PI * t) * r * out;
      res.push([lerp(a[0], b[0], t) + n[0] * h, lerp(a[1], b[1], t) + n[1] * h]);
    }
  }
  return res;
}

// a lumpy closed blob: centre, radii, and how far each lobe swells
export function blob(c, rx, ry, o = {}) {
  const { lumps = 0, lumpAmp = 0, seed = 3, n = 60, rotA = 0, squash = 0 } = o;
  const nz = noise1(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    let r = 1 + (lumps ? lumpAmp * Math.pow(Math.abs(Math.sin(a * lumps / 2)), .6) : 0) + .03 * nz(i / 4);
    let y = Math.sin(a) * ry * r; const x = Math.cos(a) * rx * r * (1 + squash * Math.sin(a));
    pts.push(rot([c[0] + x, c[1] + y], rotA, c));
  }
  return pts;
}

// a tapering root or rootlet: returns outline and spine (for hatching)
export function root(pts, w0, w1 = .8) {
  const spine = resample(spline(pts, false, 2), 2);
  const W = (t) => lerp(w0, w1, Math.pow(t, .8)) / 2;
  const l = offset(spine, W), r = offset(spine, (t) => -W(t));
  return { spine, outline: [...l, ...r.reverse()], half: W };
}

export const ptAt = (poly, t) => along(poly, t);

// ---------- leaf templates: base at (0,0), tip at (1,0); y is a fraction of the length ----------
// a spoon or paddle: a narrow neck opening into a rounded, slightly lopsided blade
export const PADDLE = [[0, .02], [.14, .045], [.26, .1], [.38, .2], [.52, .29], [.68, .33], [.83, .29], [.95, .18], [1, .04], [.98, -.1], [.9, -.22], [.76, -.29], [.6, -.28], [.44, -.2], [.3, -.11], [.16, -.045], [0, -.02]];
// a long blade with a wavy edge and a drawn-out tip
export const LANCE = [[0, .02], [.1, .06], [.2, .12], [.3, .13], [.4, .155], [.5, .14], [.6, .15], [.7, .12], [.8, .1], [.9, .05], [1, 0], [.9, -.035], [.8, -.07], [.7, -.085], [.6, -.11], [.5, -.1], [.4, -.12], [.3, -.1], [.2, -.1], [.1, -.05], [0, -.02]];
// a narrow star ray with a sharp point
export const RAY = [[0, .025], [.25, .075], [.5, .085], [.75, .06], [1, 0], [.75, -.055], [.5, -.08], [.25, -.07], [0, -.025]];
// a rounded tongue, as in a crown
export const TONGUE = [[0, .1], [.3, .16], [.6, .2], [.85, .17], [1, .05], [.98, -.08], [.85, -.17], [.6, -.2], [.3, -.16], [0, -.1]];
// a clawed leaf: a fleshy body throwing out curled prongs (after the manuscript's hooked leaves)
export const CLAW = [[0, .04], [.1, .08], [.16, .16], [.12, .26], [.04, .36], [-.02, .48], [0, .57], [.05, .5], [.11, .4], [.2, .31], [.3, .32], [.42, .34], [.54, .32], [.62, .37], [.7, .47], [.8, .53], [.87, .5], [.79, .44], [.73, .34], [.71, .24], [.79, .16], [.9, .11], [1.01, .07], [1.09, .07], [1.03, 0], [.94, -.06], [.8, -.12], [.74, -.22], [.78, -.34], [.86, -.45], [.84, -.51], [.74, -.43], [.64, -.31], [.52, -.31], [.4, -.33], [.3, -.31], [.22, -.33], [.12, -.43], [.04, -.53], [.02, -.46], [.08, -.36], [.14, -.24], [.16, -.14], [.08, -.07], [0, -.04]];

export function form(tpl, base, tip, o = {}) {
  const L = dist(base, tip), a = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
  const nz = noise1(o.seed ?? 1), j = o.jit ?? .018, wide = o.wide ?? 1, fl = o.flip ? -1 : 1;
  const pts = tpl.map(([x, y], i) => {
    const jx = j * nz(i * 1.7), jy = j * nz(i * 1.7 + 50);
    const bend = (o.bend ?? 0) * Math.sin(Math.PI * Math.min(1, x)) + (o.curl ?? 0) * Math.pow(x, 3);
    return rot([base[0] + L * (x + jx), base[1] + L * ((y * wide + jy) * fl + bend)], a, base);
  });
  const outline = spline(pts, true, 2);
  const mid = spline([0, .25, .5, .75, .95].map((x) => rot([base[0] + L * x, base[1] + L * ((o.bend ?? 0) * Math.sin(Math.PI * x) + (o.curl ?? 0) * Math.pow(x, 3))], a, base)), false, 2);
  return { outline, mid, angle: a, L };
}
