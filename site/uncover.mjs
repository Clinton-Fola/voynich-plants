// Draws a plant without working anything out: a pen uncovers its inked picture, then a brush uncovers the painted one.
// Each mark is [start, length, ...] in milliseconds: a pen stroke has a width and its line, a brush mark has the shape it
// fills and the dabs that fill it. g is where to draw, x how far in, W and H the size of both pictures.
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ease = (x) => x * x * (3 - 2 * x), out = (x) => 1 - (1 - x) ** 3, TAU = Math.PI * 2;
const line = (p) => { const d = new Path2D(); d.moveTo(p[0], p[1]); let L = 0; for (let i = 2; i < p.length; i += 2) { d.lineTo(p[i], p[i + 1]); L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); } return [d, L]; };

// starts drawing, calls done() at the end, and returns a function that stops it early
export function uncover(g, { x = 0, W, H, inked, painted, marks: M, done }) {
  const s = H / M.h, pen = canvas(W, H), brush = canvas(W, H), [mix, q] = canvas(W, H); let t = 0, was = 0, raf = 0;
  for (const [, c] of [pen, brush]) c.scale(s, s); pen[1].lineCap = pen[1].lineJoin = 'round';
  M.ink.forEach((m) => { m.p = 0; m.path ??= line(m[3]); }); M.wash.forEach((m) => { m.p = 0; m.path ??= line(m[2]); });
  const lay = (pic, [mask]) => { q.globalCompositeOperation = 'copy'; q.drawImage(pic, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(mask, 0, 0); g.drawImage(mix, x, 0); };
  const frame = (now) => {
    t += was ? Math.min(34, now - was) : 0; was = now; // after a hiccup, carry on from here and don't skip ahead
    for (const m of M.ink) if (m.p < 1 && t > m[0]) { m.p = Math.min(1, (t - m[0]) / m[1]); const [d, L] = m.path, c = pen[1]; c.lineWidth = m[2]; c.setLineDash(m.p < 1 ? [L * ease(m.p), L + 9] : []); c.stroke(d); }
    for (const m of M.wash) if (m.p < 1 && t > m[0]) {
      m.p = Math.min(1, (t - m[0]) / m[1]); const c = brush[1], dabs = m[3], n = dabs.length / 3; c.save(); c.clip(m.path[0]);
      for (let j = 0; j < n; j++) { const u = n > 1 ? (m.p - j / n * .55) / .45 : m.p; if (u <= 0) continue; const X = dabs[j * 3], Y = dabs[j * 3 + 1], r = dabs[j * 3 + 2] * out(Math.min(1, u)), f = c.createRadialGradient(X, Y, r * .62, X, Y, r); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); c.fillStyle = f; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); }
      c.restore();
    }
    g.clearRect(0, 0, g.canvas.width, H);
    if (t >= M.end) { g.drawImage(painted, x, 0); return done(); }
    lay(inked, pen); lay(painted, brush);
    const last = (t - M.end + 160) / 160; if (last > 0) { g.globalAlpha = last; g.drawImage(painted, x, 0); g.globalAlpha = 1; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
}
