// Handwriting in the same pen as the drawing: single-line letters inked stroke by stroke, so they draw in
// with everything else; and callouts, a leader from a note to the part it names.
import { spline, lerp, dist } from '../brush.mjs';
import ELFIN from './elfin.mjs';

export const INK = '#4d3523', RED = '#a8432c';

const adv = (F, ch, k) => (F.glyphs[ch] ?? F.glyphs['?'] ?? [500])[0] * k;
const widthOf = (F, s, k, track) => [...s].reduce((a, ch) => a + adv(F, ch, k) + track, 0);

// lay words into lines no wider than w; returns [{ words, width }]
export function wrap(text, w, { font = ELFIN, size = 22, track = 0 } = {}) {
  const F = font, k = size / 1000, sp = adv(F, ' ', k) * .9, lines = [];
  for (const para of String(text).split('\n')) {
    let cur = [], cw = 0;
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const ww = widthOf(F, word, k, track * size);
      if (cur.length && cw + sp + ww > w) { lines.push({ words: cur, width: cw }); cur = []; cw = 0; }
      cw += (cur.length ? sp : 0) + ww; cur.push(word);
    }
    lines.push({ words: cur, width: cw });
  }
  return lines;
}

// write text at (x, y = top of the first line) in a column w wide. o: font, size (cap ≈ .7 size), lead,
// align (left|center|right), color, w (pen width), slant, track. Returns the box used.
export function write(S, text, x, y, w, o = {}) {
  const F = o.font ?? ELFIN, size = o.size ?? 22, k = size / 1000, lead = o.lead ?? size * 1.32, track = o.track ?? 0;
  const sp = adv(F, ' ', k) * .9, lines = wrap(text, w, { font: F, size, track });
  const pen = { w: o.w ?? Math.max(.9, size / 18), noBreak: true, wob: o.wob ?? .22, wl: 14, taperIn: 1.2, taperOut: 2, blot: .2, color: o.color, layer: o.layer };
  lines.forEach((ln, li) => {
    let cx = x + (o.align === 'center' ? (w - ln.width) / 2 : o.align === 'right' ? w - ln.width : 0);
    const base = y + size * .78 + li * lead + (S.rand ? S.rand(-.4, .4) : 0);
    ln.words.forEach((word, wi) => {
      for (const ch of word) {
        const g = F.glyphs[ch] ?? F.glyphs['?'];
        if (g) for (const st of g[1]) {
          const pts = []; for (let i = 0; i < st.length; i += 2) pts.push([cx + st[i] * k + (o.slant ?? 0) * -st[i + 1] * k, base + st[i + 1] * k]);
          const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), ext = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
          if (ext < size * .09) S.dots([[(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2], [(Math.max(...xs) + Math.min(...xs)) / 2 + .4, (Math.max(...ys) + Math.min(...ys)) / 2 + .3]], [pts[0], [pts[0][0] + .4, pts[0][1] + .3]], { r: pen.w * .95, gap: 1, color: o.color ?? INK, op: 1 });
          else S.line(pts.length > 2 ? spline(pts, false, 1) : pts, pen);
        }
        cx += (g ? g[0] : 500) * k + track * size;
      }
      if (wi < ln.words.length - 1) cx += sp;
    });
  });
  return { x, y, w, h: lines.length * lead, lines: lines.length };
}

// a leader from a note to the thing it names: a loose curve, a small dot where it lands
export function callout(S, from, to, o = {}) {
  const d = dist(from, to), bow = (o.bow ?? .12) * d * (o.side ?? 1);
  const mx = lerp(from[0], to[0], .5), my = lerp(from[1], to[1], .5), nx = -(to[1] - from[1]) / d, ny = (to[0] - from[0]) / d;
  S.line(spline([from, [mx + nx * bow, my + ny * bow], to], false, 1), { w: o.w ?? .8, noBreak: true, wob: .5, taperIn: 2, taperOut: 3, color: o.color });
  if (o.dot !== false) S.dots([to, [to[0] + .4, to[1] + .3]], { r: o.r ?? 2.2, gap: 1, color: o.color ?? INK, op: .95 });
}

// a figure number in red: "fig. 2"
export const fig = (S, n, x, y, o = {}) => write(S, `fig. ${n}`, x, y, 200, { size: o.size ?? 24, color: RED, ...o });
