// The draw-in. Rec is a Sheet that remembers every mark: ink is revealed along its own centre line, paper fades in,
// and washes spread as soft circles, big ones in dabs row by row. drawIn() at the foot does it all in one call.
import { Sheet, resample, pathD, area, rng } from './brush.mjs';

let EV = null, VIEW = 1, RUN = 0, ID = '';
// every recording gets its own id prefix, so several drawings can share a page
export const begin = (view = 1) => { EV = []; VIEW = view; ID = `r${++RUN}_`; };
export const end = () => { const e = EV; EV = null; return e; };
const box = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
const wrap = (arr, n, fn) => { for (let i = n; i < arr.length; i++) arr[i] = fn(arr[i], i - n); };
const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };

export class Rec extends Sheet {
  constructor(o) { super(o); if (EV) this.defs.push(bloom(ID)); }
  stroke(poly, o = {}) {
    const arr = o.layer ?? this.ink, n = arr.length;
    super.stroke(poly, o);
    if (!EV || arr.length === n) return;
    const pts = resample(poly, 1.6 * this.q), w = (o.w ?? this.inkW) * this.inkK;
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const id = EV.length;
    this.defs.push(`<mask id="gm${ID}${id}" maskUnits="userSpaceOnUse" x="-9000" y="-9000" width="20000" height="20000"><path id="gd${ID}${id}" d="${pathD(pts, false)}" fill="none" stroke="#fff" stroke-width="${(w * 2.6 + 3).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"/></mask>`);
    wrap(arr, n, (s) => `<g id="ge${ID}${id}" style="display:none">${s}</g>`);
    EV.push({ k: 0, id: ID + id, L: L * VIEW, tag: this.tag ?? 'p' });
  }
  paperFill(closed, o = {}) {
    const n = this.vellum.length;
    super.paperFill(closed, o);
    if (!EV) return;
    const id = EV.length;
    wrap(this.vellum, n, (s) => s.replace('<path ', `<path id="ge${ID}${id}" opacity="0" `));
    EV.push({ k: 1, id: ID + id, tag: this.tag ?? 'p' });
  }
  paint(closed, color, o = {}) {
    const arr = o.layer ?? this.wash, n = arr.length;
    super.paint(closed, color, o);
    if (!EV || arr.length === n) return;
    const id = EV.length, b = box(closed), a = o.angle ?? 0, bw = b[2] - b[0], bh = b[3] - b[1], v = VIEW;
    let dabs; const rr = rng(id * 7 + 3);
    if (bw * bh * v * v < 200 * 200) {
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, R = Math.hypot(bw, bh) / 2 + 4;
      dabs = [[cx - Math.cos(a) * R * .55, cy - Math.sin(a) * R * .55, R * 1.75]];
    } else {
      const Rc = Math.max(60 / v, Math.sqrt(bw * bh / 30)), gap = Rc * 1.15, pts = resample(closed, 6, true);
      const near = (p) => inside(p, pts) || pts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Rc * .9);
      dabs = []; let row = 0;
      for (let y = b[1] + Rc * .4; y < b[3] + Rc * .5; y += gap, row++) {
        const xs = []; for (let x = b[0] + Rc * .3; x < b[2] + Rc * .5; x += gap) xs.push(x);
        if (row % 2) xs.reverse();
        for (const x of xs) { const p = [x + (rr() - .5) * Rc * .3, y + (rr() - .5) * Rc * .3]; if (near(p)) dabs.push([p[0], p[1], Rc * 1.55]); }
      }
      if (!dabs.length) dabs = [[(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.hypot(bw, bh)]];
    }
    this.defs.push(`<mask id="gm${ID}${id}" maskUnits="userSpaceOnUse" x="-9000" y="-9000" width="20000" height="20000">${dabs.map(([x, y], j) => `<circle id="gd${ID}${id}_${j}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="0" fill="url(#${ID}bloom)"/>`).join('')}</mask>`);
    wrap(arr, n, (s) => `<g id="ge${ID}${id}" style="display:none">${s}</g>`);
    EV.push({ k: 2, id: ID + id, R: dabs.map((d) => d[2]), area: Math.abs(area(closed)) * v * v, tag: this.tag ?? 'p' });
  }
  dots(poly, o = {}) {
    const n = this.detail.length;
    super.dots(poly, o);
    if (!EV) return;
    const base = EV.length;
    wrap(this.detail, n, (s, j) => s.replace('<ellipse ', `<ellipse id="ge${ID}${base + j}" `).replace(/opacity="([\d.]+)"\/>$/, 'data-o="$1" opacity="0"/>'));
    for (let j = n; j < this.detail.length; j++) EV.push({ k: 3, id: ID + EV.length, tag: this.tag ?? 'p' });
  }
}
const bloom = (id) => `<radialGradient id="${id}bloom"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;

// the timeline (seconds): one pen draws the plant, then writes the text while the brush lays the washes
export const TIME = { start: .35, ink: 5.6, text: 2.4, paintLead: .5, paint: 3.4, washDur: .85 };
export function schedule(ev, time = {}) {
  const T = { ...TIME, ...time };
  const run = (list, t0, dur) => {
    let t = 0;
    for (const e of list) { e.d = e.k === 3 ? .02 : .06 + e.L / 420; e.s = t; t += e.d * (e.k === 3 ? 1 : .62); }
    const endT = Math.max(...list.map((e) => e.s + e.d), .001), k = dur / endT;
    for (const e of list) { e.s = t0 + e.s * k; e.d *= k; }
  };
  const pen = (tag) => ev.filter((e) => (e.k === 0 || e.k === 3) && e.tag === tag);
  const pInk = pen('p'), tInk = pen('t');
  if (pInk.length) run(pInk, T.start, T.ink);
  const textAt = T.start + T.ink + .1;
  if (tInk.length) run(tInk, textAt, T.text);
  // vellum settles in once the outline that follows it has closed
  // (one with no outline after it comes in when the pen next draws, not at the very start)
  let close = null, next = null;
  for (let i = ev.length - 1; i >= 0; i--) {
    const e = ev[i];
    if (e.k === 0) { close = Math.max(close ?? 0, e.s + e.d); next = e.s; }
    if (e.k === 1) { e.s = (close ?? next ?? T.start) - .1; e.d = .45; close = null; }
  }
  const wash = ev.filter((e) => e.k === 2), p0 = T.start + T.ink - T.paintLead;
  const wts = wash.map((e) => .35 + Math.sqrt(e.area) / 60), tot = wts.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  wash.forEach((e, i) => { e.s = p0 + (acc / tot) * (T.paint - T.washDur); e.d = T.washDur * (.7 + .3 * Math.min(1, Math.sqrt(e.area) / 90)); acc += wts[i]; });
  return Math.max(p0 + T.paint, tInk.length ? textAt + T.text : 0);
}

// a player for one recorded drawing living in `root`
export function player(root, ev) {
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), out = (x) => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
  const el = ev.map((e) => root.querySelector('#ge' + e.id));
  const dr = ev.map((e) => e.k === 0 ? root.querySelector('#gd' + e.id) : e.k === 2 ? e.R.map((_, j) => root.querySelector(`#gd${e.id}_${j}`)) : null);
  const dotO = ev.map((e, i) => e.k === 3 ? el[i]?.getAttribute('data-o') ?? '.85' : null);
  const st = ev.map(() => -1);
  return (t) => {
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i], p = (t - e.s) / e.d, q = p <= 0 ? 0 : p >= 1 ? 1 : p;
      if (q === st[i] && (q === 0 || q === 1)) continue;
      const x = el[i]; if (!x) continue;
      if (e.k === 0 || e.k === 2) {
        if (q === 0) { x.style.display = 'none'; }
        else if (q === 1) { x.style.display = ''; x.removeAttribute('mask'); }
        else {
          if (st[i] <= 0 || st[i] === 1) { x.style.display = ''; x.setAttribute('mask', `url(#gm${e.id})`); }
          if (e.k === 0) dr[i].setAttribute('stroke-dashoffset', (1 - ease(q)).toFixed(4));
          else { const n = dr[i].length; dr[i].forEach((c, j) => c.setAttribute('r', (e.R[j] * out(n > 1 ? (q - j / n * .55) / .45 : q)).toFixed(1))); }
        }
      } else x.setAttribute('opacity', e.k === 3 ? (q > 0 ? dotO[i] : 0) : out(q).toFixed(3));
      st[i] = q;
    }
  };
}

// make(Pen) builds the drawing with the Pen it is given, and returns the sheet (or its SVG text)
export function record(make, { time, scale = 1 } = {}) {
  begin(scale);
  let svg, ev; try { const made = make(Rec); svg = typeof made === 'string' ? made : made.svg(); } finally { ev = end(); }
  return { svg, ev, duration: schedule(ev, time) + .05 };
}

// Draw into an element:
//   drawIn(el, (Pen) => { const s = new Pen({ w: 300, h: 300 }); s.line([[20, 20], [280, 280]]); return s; });
// time: { ink, text, paint } in seconds. scale: screen pixels per drawing unit. Returns { play, seek, duration }.
export function drawIn(el, make, { time, scale = 1, still = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
  const { svg, ev, duration } = record(make, { time, scale });
  el.innerHTML = svg;
  const seek = player(el, ev); let raf = 0;
  const play = () => {
    cancelAnimationFrame(raf); let t0 = null;
    const tick = (now) => { if (!el.isConnected) return; t0 ??= now; const t = (now - t0) / 1000; seek(t < duration ? t : Infinity); if (t < duration) raf = requestAnimationFrame(tick); };
    seek(0); raf = requestAnimationFrame(tick);
  };
  if (still) seek(Infinity); else play();
  return { play, seek: (t) => { cancelAnimationFrame(raf); seek(t); }, duration };
}
