// A small quill-and-wash engine for drawing plants in the manner of the plant pages of the Voynich manuscript.
// A plant is written as control points (see examples/ on GitHub). This file only turns those
// marks into ink, paper and paint the way a scribe's pen and brush would leave them.

// mulberry32 by Tommy Ettinger (public domain): the same seed always gives the same drawing
export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const noise1 = (seed) => {
  const r = rng(seed * 7919 + 13), v = Array.from({ length: 256 }, () => r() * 2 - 1);
  return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const a = v[i & 255], b = v[(i + 1) & 255]; return a + (b - a) * u; };
};

// ---------- geometry ----------
export const lerp = (a, b, t) => a + (b - a) * t;
export const P = (x, y) => [x, y];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (a) => Math.hypot(a[0], a[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const rot = (p, a, c = [0, 0]) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };

// Catmull-Rom through the points, sampled every ~step units
export function spline(pts, closed = false, step = 2) {
  const n = pts.length, out = [];
  if (n < 2) return pts.slice();
  const get = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const m = Math.max(2, Math.ceil(dist(p1, p2) / step));
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  if (!closed) out.push(pts[n - 1].slice());
  return out;
}
export function arc(poly) { const s = [0]; for (let i = 1; i < poly.length; i++) s.push(s[i - 1] + dist(poly[i], poly[i - 1])); return s; }
export function resample(poly, step = 2, closed = false) {
  const pts = closed ? [...poly, poly[0]] : poly, s = arc(pts), L = s[s.length - 1];
  const n = Math.max(2, Math.round(L / step)), out = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const d = L * i / n;
    while (j < s.length - 2 && s[j + 1] < d) j++;
    const t = (d - s[j]) / Math.max(1e-9, s[j + 1] - s[j]);
    out.push([lerp(pts[j][0], pts[j + 1][0], t), lerp(pts[j][1], pts[j + 1][1], t)]);
  }
  if (closed) out.pop();
  return out;
}
export function normals(poly, closed = false) {
  const n = poly.length;
  return poly.map((p, i) => {
    const a = closed ? poly[(i - 1 + n) % n] : poly[Math.max(0, i - 1)], b = closed ? poly[(i + 1) % n] : poly[Math.min(n - 1, i + 1)];
    const d = sub(b, a), l = len(d) || 1; return [-d[1] / l, d[0] / l];
  });
}
export const area = (poly) => { let s = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
// sample a point along a polyline at fraction t
export function along(poly, t) {
  const s = arc(poly), L = s[s.length - 1], d = L * Math.max(0, Math.min(1, t));
  let j = 0; while (j < s.length - 2 && s[j + 1] < d) j++;
  const k = (d - s[j]) / Math.max(1e-9, s[j + 1] - s[j]);
  const p = [lerp(poly[j][0], poly[j + 1][0], k), lerp(poly[j][1], poly[j + 1][1], k)];
  const tg = sub(poly[j + 1], poly[j]), l = len(tg) || 1;
  return { p, t: [tg[0] / l, tg[1] / l], n: [-tg[1] / l, tg[0] / l], a: Math.atan2(tg[1], tg[0]) };
}
// offset a whole polyline sideways (used for the two walls of a tubular stem)
export function offset(poly, d, closed = false) { const N = normals(poly, closed); return poly.map((p, i) => [p[0] + N[i][0] * (typeof d === 'function' ? d(i / (poly.length - 1)) : d), p[1] + N[i][1] * (typeof d === 'function' ? d(i / (poly.length - 1)) : d)]); }

// hand tremor: slow drift plus a faint fast shiver, perpendicular to the line
export function wobble(poly, amp, seed, closed = false, wl = 34) {
  const a = noise1(seed), b = noise1(seed + 101), N = normals(poly, closed), s = arc(poly);
  return poly.map((p, i) => { const d = amp * (a(s[i] / wl) + .22 * b(s[i] / (wl / 6))); return [p[0] + N[i][0] * d, p[1] + N[i][1] * d]; });
}

// ---------- colour ----------
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => toHex(hex(a).map((v, i) => lerp(v, hex(b)[i], t)));
export const shade = (c, k) => k < 0 ? mix(c, '#1d140c', -k) : mix(c, '#fbf3df', k);

// ---------- svg path out ----------
const f = (v) => (Math.round(v * 10) / 10).toString();
// leave out points that sit within a twelfth of a unit of the line between their neighbours
function thin(p, tol = .085) {
  if (p.length < 4) return p;
  const o = [p[0]]; let a = 0;
  for (let i = 2; i < p.length; i++) {
    const [ax, ay] = p[a], dx = p[i][0] - ax, dy = p[i][1] - ay, L = Math.hypot(dx, dy); let ok = L > 1e-6 && i - a < 24;
    for (let j = a + 1; ok && j < i; j++) { const ex = p[j][0] - ax, ey = p[j][1] - ay, u = ex * dx + ey * dy; if (Math.abs(ex * dy - ey * dx) > tol * L || u < 0 || u > L * L) ok = false; }
    if (!ok) { a = i - 1; o.push(p[a]); }
  }
  o.push(p.at(-1)); return o;
}
export function pathD(poly, closed = true) {
  if (!poly.length) return '';
  const r = thin(poly).map((p) => [Math.round(p[0] * 10), Math.round(p[1] * 10)]);
  let d = `M${f(r[0][0] / 10)} ${f(r[0][1] / 10)}`;
  for (let i = 1; i < r.length; i++) { const dx = r[i][0] - r[i - 1][0], dy = r[i][1] - r[i - 1][1]; if (!dx && !dy) continue; d += `l${f(dx / 10)} ${f(dy / 10)}`; }
  return (d + (closed ? 'z' : '')).replace(/ -/g, '-').replace(/l0\./g, 'l.').replace(/ 0\./g, ' .').replace(/-0\./g, '-.');
}

// a ribbon of varying width around a centreline, with round ends: the shape a quill leaves
export function ribbon(poly, widths, closed = false) {
  const N = normals(poly, closed), L = [], Rr = [];
  poly.forEach((p, i) => { const w = widths[i] / 2; L.push([p[0] + N[i][0] * w, p[1] + N[i][1] * w]); Rr.push([p[0] - N[i][0] * w, p[1] - N[i][1] * w]); });
  if (closed) return { outer: L, inner: Rr };
  const cap = (p, n, w, dir) => { const pts = []; for (let k = 1; k < 5; k++) { const a = Math.PI * k / 5; const c = Math.cos(a), s = Math.sin(a); pts.push([p[0] + (n[0] * c + dir * -n[1] * s) * w, p[1] + (n[1] * c + dir * n[0] * s) * w]); } return pts; };
  const e = poly.length - 1;
  const endCap = cap(poly[e], N[e], widths[e] / 2, 1).map((q) => q);
  const startCap = cap(poly[0], [-N[0][0], -N[0][1]], widths[0] / 2, 1);
  return [...L, ...endCap, ...Rr.reverse(), ...startCap];
}

// ---------- the drawing ----------
export class Sheet {
  constructor({ w, h, seed = 1, ink = 1.9, title = 'plant', inkK = 1, q = 1, paper = '#f3e7cc' }) {
    Object.assign(this, { w, h, seed, inkW: ink, title, inkK: inkK ?? 1, q: q ?? 1 });
    this.r = rng(seed); this.n = 0;
    this.defs = []; this.over = []; this.levels = new Map(); this.at(0);
    this.inks = ['#3f2b1c', '#4d3523', '#5a3f2b', '#6a4d35', '#7a5c40'];
    this.paper = paper;
  }
  // painting order: everything at a higher level is laid over everything below it (paper, ink, then paint)
  at(z) { if (!this.levels.has(z)) this.levels.set(z, { vellum: [], ink: [], wash: [], detail: [] }); const L = this.levels.get(z); Object.assign(this, L); this.z = z; return this; }
  rand(a = 0, b = 1) { return a + (b - a) * this.r(); }
  pick(a) { return a[Math.floor(this.r() * a.length)]; }
  // start the small random differences again from a number, so adding one part doesn't change the others
  reseed(n) { this.r = rng(this.seed * 1009 + n); return this; }
  sd() { return Math.floor(this.r() * 1e6); }
  inkColor() { const r = this.r(); return r < .5 ? this.inks[1] : r < .75 ? this.inks[0] : r < .92 ? this.inks[2] : this.inks[3]; }

  // one pen stroke along a dense polyline: swells, tapers, blots a little where the nib lands
  stroke(poly, o = {}) {
    const w = (o.w ?? this.inkW) * this.inkK, pts = resample(poly, 1.6 * this.q), s = arc(pts), L = s[s.length - 1] || 1;
    if (pts.length < 3) return;
    const nz = noise1(this.sd()), ti = o.taperIn ?? Math.min(9, L * .22), to = o.taperOut ?? Math.min(16, L * .32);
    const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const blot = o.blot ?? this.rand(.15, .45);
    const ws = pts.map((p, i) => {
      const d = s[i], inn = sm(d / ti), out = sm((L - d) / to);
      return Math.max(.25, w * (.3 + .7 * inn) * ((o.floor ?? .22) + (1 - (o.floor ?? .22)) * out) * (1 + (o.vary ?? .38) * nz(d / 26)) * (1 + blot * Math.exp(-d / 3.5)));
    });
    const c = o.color ?? this.inkColor();
    (o.layer ?? this.ink).push(`<path d="${pathD(ribbon(pts, ws))}" fill="${c}"${o.op ? ` opacity="${o.op}"` : ''}/>`);
  }

  // a line the way the scribe draws it: a little tremor, lifted and re-inked now and then
  line(poly, o = {}) {
    let pts = resample(poly, 2 * this.q);
    pts = wobble(pts, o.wob ?? .75, this.sd(), false, o.wl ?? 34);
    const s = arc(pts), L = s[s.length - 1];
    const every = o.breakEvery ?? 210, cuts = [];
    let at = this.rand(.5, 1.3) * every;
    while (at < L - 30 && !o.noBreak) { cuts.push(at); at += this.rand(.6, 1.5) * every; }
    let from = 0, base = pts;
    const segs = [];
    for (const c of [...cuts, L]) {
      const gap = c === L ? 0 : this.rand(-3.5, 2.5);
      const seg = base.filter((_, i) => s[i] >= from && s[i] <= c + Math.max(0, -gap));
      if (seg.length > 2) segs.push(seg);
      from = c + Math.max(0, gap);
    }
    segs.forEach((seg, k) => {
      const nudge = k ? this.rand(-.7, .7) : 0;
      this.stroke(k ? offset(seg, nudge) : seg, o);
    });
  }

  // a closed outline, drawn in two to four overlapping strokes rather than one machine loop
  outline(closed, o = {}) {
    let pts = resample(closed, 2 * this.q, true);
    const n = pts.length, start = Math.floor(this.rand(0, n));
    pts = [...pts.slice(start), ...pts.slice(0, start), pts[start]];
    const L = arc(pts).at(-1), k = Math.max(1, Math.min(4, Math.round(L / (o.every ?? 230)) + (this.r() < .5 ? 1 : 0)));
    const cut = [0]; for (let i = 1; i < k; i++) cut.push(Math.floor(pts.length * (i / k + this.rand(-.06, .06))));
    cut.push(pts.length - 1);
    for (let i = 0; i < k; i++) {
      const a = Math.max(0, cut[i] - (i ? Math.round(this.rand(0, 2.5)) : 0)), b = Math.min(pts.length, cut[i + 1] + 1 + Math.round(this.rand(0, 2)));
      this.line(pts.slice(a, b), { noBreak: true, ...o, wob: o.wob ?? .7 });
    }
  }

  paperFill(closed, o = {}) { this.vellum.push(`<path d="${pathD(spline(closed, true, 3))}" fill="${o.fill ?? this.paper}"/>`); }

  // a wash: laid loosely, wandering inside and over the line, streaked by the brush, pooled at its edge
  paint(closed, color, o = {}) {
    let pts = resample(closed, 2.5 * this.q, true);
    if (area(pts) < 0) pts.reverse();
    const N = normals(pts, true), s = arc([...pts, pts[0]]), nz = noise1(this.sd()), nz2 = noise1(this.sd());
    const inset = o.inset ?? 1.6, wander = o.wander ?? 3.2;
    const [dx, dy] = o.shift ?? [this.rand(-1.6, 1.6), this.rand(-1.2, 1.6)];
    // positive area (clockwise in screen space): left normal points inward
    pts = pts.map((p, i) => { const d = inset + wander * nz(s[i] / 46) + .7 * nz2(s[i] / 8); return [p[0] + N[i][0] * d + dx, p[1] + N[i][1] * d + dy]; });
    const id = `w${this.seed}_${++this.n}`, d = pathD(pts);
    if (o.flat) { (o.layer ?? this.wash).push(`<path d="${d}" fill="${mix(color, shade(color, -.2), this.rand(0, 1))}"/>`); return; }
    const base = o.vary === false ? color : mix(color, this.pick([shade(color, -.12), shade(color, .1), color]), this.rand(0, .6));
    let g = `<path d="${d}" fill="${base}"/>`;
    { const gid = id + 'g', ga = this.rand(0, Math.PI * 2);
      this.defs.push(`<linearGradient id="${gid}" x1="${(.5 - .5 * Math.cos(ga)).toFixed(2)}" y1="${(.5 - .5 * Math.sin(ga)).toFixed(2)}" x2="${(.5 + .5 * Math.cos(ga)).toFixed(2)}" y2="${(.5 + .5 * Math.sin(ga)).toFixed(2)}"><stop offset="0" stop-color="${shade(base, -.35)}" stop-opacity="${(o.wet ?? this.rand(.15, .5)).toFixed(2)}"/><stop offset=".55" stop-color="${base}" stop-opacity="0"/><stop offset="1" stop-color="${shade(base, .25)}" stop-opacity="${this.rand(0, .3).toFixed(2)}"/></linearGradient>`);
      g += `<path d="${d}" fill="url(#${gid})"/>`; }
    // brush streaks, laid along the stroke direction of the brush
    const a = o.angle ?? 0, rp = pts.map((p) => rot(p, -a));
    const xs = rp.map((p) => p[0]), ys = rp.map((p) => p[1]);
    const x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, y0 = Math.min(...ys), y1 = Math.max(...ys);
    let streaks = '';
    const density = o.streak ?? 1;
    for (let y = y0 + this.rand(0, 3); y < y1; y += this.rand(2.4, 6.5) / density) {
      const bow = this.rand(-3, 3), segs = [];
      for (let x = x0; x <= x1; x += 4 * this.q) segs.push(rot([x, y + bow * Math.sin(Math.PI * (x - x0) / (x1 - x0))], a));
      const dark = this.r() < .6, k = this.rand(.1, .34);
      const col = dark ? shade(base, -k) : shade(base, k * 1.2);
      const wv = noise1(this.sd()), wb = this.rand(1.4, 5.2), ww = segs.map((_, i) => Math.max(.2, wb * (.55 + .6 * wv(i * this.q / 2.5))));
      if (this.q > 1.5) streaks += `<path d="${pathD(segs, false)}" fill="none" stroke="${col}" stroke-width="${(wb * .8).toFixed(1)}" stroke-linecap="round" opacity="${this.rand(.35, .75).toFixed(2)}"/>`;
      else streaks += `<path d="${pathD(ribbon(segs, ww))}" fill="${col}" opacity="${this.rand(.35, .75).toFixed(2)}"/>`;
    }
    // where the brush ran dry, paper shows through in thin skips
    const skips = Math.round((o.dry ?? 1) * (y1 - y0) / 26);
    for (let i = 0; i < skips; i++) {
      const y = this.rand(y0, y1), xa = this.rand(x0, x1), l = this.rand(6, 22), sg = [];
      for (let t = 0; t <= 1.001; t += .2) sg.push(rot([xa + l * t, y + this.rand(-.4, .4)], a));
      streaks += `<path d="${pathD(ribbon(sg, sg.map((_, j) => this.rand(.4, 1.3) * Math.sin(Math.PI * (j + .5) / sg.length))))}" fill="${this.paper}" opacity="${this.rand(.35, .7).toFixed(2)}"/>`;
    }
    // the pooled edge where the pigment dried darker
    const pw = pts.map((_, i) => (o.pool ?? 1) * Math.max(.4, 1.6 + 2.2 * nz2(s[i] / 22)));
    const rb = ribbon(pts, pw, true);
    const ring = pathD(rb.outer) + pathD(rb.inner.slice().reverse());
    this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    g += `<g clip-path="url(#${id})">${streaks}<path d="${ring}" fill="${shade(base, -.32)}" fill-rule="evenodd" opacity=".55" filter="url(#soft${this.seed})"/></g>`;
    (o.layer ?? this.wash).push(`<g>${g}</g>`);
  }

  // a finished part in one call: paper, paint, outline, and the middle line of a leaf.
  // shape: what leaf(), form(), tube(), root() or blob() return, or your own list of points.
  // each part goes on a new layer, so it covers the ones drawn before it
  part(shape, color, o = {}) {
    this.at(this.z + 1);
    const pts = Array.isArray(shape) ? shape : shape.outline ?? shape.poly, sp = shape.spine, w = o.w === undefined ? {} : { w: o.w };
    const angle = shape.angle ?? (sp ? Math.atan2(sp.at(-1)[1] - sp[0][1], sp.at(-1)[0] - sp[0][0]) : 0);
    this.paperFill(pts, o.paper ? { fill: o.paper } : {});
    // on small parts the paint keeps closer to the line, or it would miss half the shape
    const k = Math.min(1, Math.sqrt(Math.abs(area(pts))) / 45), close = k < 1 ? { inset: 1.6 * k, wander: 3.2 * k, shift: [this.rand(-1.6, 1.6) * k, this.rand(-1.2, 1.6) * k], dry: k > .4 ? 1 : 0 } : {};
    if (color) this.paint(pts, color, { angle, ...close, ...(sp ? { inset: .5, wander: 1.5 } : {}), ...o.paint });
    if (shape.poly) { this.line(shape.left, w); this.line(shape.right, w); } else this.outline(pts, w);
    if (shape.mid && o.rib !== false) this.line(shape.mid.slice(1, Math.round(shape.mid.length * .92)), { w: (o.w ?? this.inkW) * .7, noBreak: true });
    return shape;
  }

  // a dotted rule inside a leaf, as on the striped fronds
  dots(poly, o = {}) {
    if (typeof poly[0] === 'number') poly = [poly];
    if (poly.length === 1) poly = [poly[0], [poly[0][0] + .4, poly[0][1] + .3]];
    const pts = resample(poly, o.gap ?? 5.5);
    pts.forEach((p, i) => { if (i === 0 || i === pts.length - 1) return; const q = [p[0] + this.rand(-.6, .6), p[1] + this.rand(-.6, .6)];
      this.detail.push(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(this.rand(.7, 1.25) * (o.r ?? 1) * Math.sqrt(this.inkK))}" ry="${f(this.rand(.55, 1) * (o.r ?? 1) * Math.sqrt(this.inkK))}" transform="rotate(${Math.round(this.rand(0, 180))} ${f(q[0])} ${f(q[1])})" fill="${o.color ?? this.inks[3]}" opacity="${o.op ?? .85}"/>`); });
  }

  // fine pen hatching along a root or stalk: short strokes following its run
  hatch(spine, half, o = {}) {
    const S = resample(spine, o.gap ?? 4.2), N = normals(S);
    S.forEach((p, i) => {
      if (this.r() < (o.skip ?? .25)) return;
      const h = typeof half === 'function' ? half(i / (S.length - 1)) : half;
      const side = this.rand(-.85, .85) * h, l = this.rand(5, 13) * (o.len ?? 1);
      const t = [-N[i][1], N[i][0]], q = [p[0] + N[i][0] * side, p[1] + N[i][1] * side];
      const bend = this.rand(-1, 1);
      const seg = [0, .5, 1].map((k) => [q[0] + t[0] * l * (k - .5) + N[i][0] * bend * Math.sin(Math.PI * k), q[1] + t[1] * l * (k - .5) + N[i][1] * bend * Math.sin(Math.PI * k)]);
      this.stroke(spline(seg, false, 1), { w: o.w ?? .95, color: o.color ?? this.inkColor(), blot: .1, vary: .2, layer: this.detail, op: o.op });
    });
  }

  svg(o = {}) {
    const filters = `
<filter id="soft${this.seed}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".7"/></filter>
<filter id="gran${this.seed}" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="3" seed="${this.seed % 97}" result="lo"/>
  <feDisplacementMap in="SourceGraphic" in2="lo" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="2" seed="${(this.seed * 3) % 97}" result="hi"/>
  <feColorMatrix in="hi" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.5 1.2" result="ha"/>
  <feComposite in="d" in2="ha" operator="in" result="g"/>
  <feComponentTransfer in="lo" result="lo2"><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
  <feColorMatrix in="lo" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1.4 0 -.35" result="blotch"/>
  <feFlood flood-color="#2a1d10" flood-opacity=".3"/><feComposite in2="blotch" operator="in"/><feComposite in2="g" operator="in" result="tone"/>
  <feMerge><feMergeNode in="g"/><feMergeNode in="tone"/></feMerge>
</filter>
<filter id="nib${this.seed}" x="-2%" y="-2%" width="104%" height="104%">
  <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="1" seed="${(this.seed * 7) % 97}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="vel${this.seed}" x="-2%" y="-2%" width="104%" height="104%">
  <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${(this.seed * 5) % 97}" result="lo"/>
  <feDisplacementMap in="SourceGraphic" in2="lo" scale="2" xChannelSelector="R" yChannelSelector="G"/>
</filter>`;
    const vb = o.viewBox ?? `0 0 ${this.w} ${this.h}`, [vw, vh] = vb.split(' ').slice(2).map(Number);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${o.viewBox ? vw : this.w}" height="${o.viewBox ? vh : this.h}">
<title>${String(this.title).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>
<defs>${filters}${this.defs.join('')}</defs>
<g${o.transform ? ` transform="${o.transform}"` : ''}>
${[...this.levels.keys()].sort((a, b) => a - b).map((z) => { const L = this.levels.get(z), g = (a, x) => a.length ? `<g${x}>${a.join('')}</g>` : '';
  return `<g>${g(L.vellum, ` filter="url(#vel${this.seed})"`)}${g(L.ink, ` filter="url(#nib${this.seed})"`)}${g(L.wash, ` filter="url(#gran${this.seed})" style="mix-blend-mode:multiply"`)}${g(L.detail, '')}</g>`; }).filter((x) => x !== '<g></g>').join('\n')}
${this.over.join('')}
</g>
</svg>`;
  }
}
