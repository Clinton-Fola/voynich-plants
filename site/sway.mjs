// A plant that draws itself in, then bends from the root when the cursor brushes past.
// Nothing is worked out here. site/hero holds two pictures of each plant, inked and painted, and a list of the pen and
// brush marks. The pen uncovers the first picture, the brush uncovers the second, and the sway shifts it row by row.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PAD = innerWidth < 760 ? 12 : 56, ROOT = .9, SIZES = [440, 600, 760], TAU = Math.PI * 2;
const near = (h) => SIZES.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a), at = (f) => new URL('./hero/' + f, import.meta.url).href;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ease = (x) => x * x * (3 - 2 * x), out = (x) => 1 - (1 - x) ** 3;
const line = (p) => { const d = new Path2D(); d.moveTo(p[0], p[1]); let L = 0; for (let i = 2; i < p.length; i += 2) { d.lineTo(p[i], p[i + 1]); L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); } return [d, L]; };

// resolves once two frames in a row arrive on time, so a drawing never starts while the page is still busy
export const calmly = () => new Promise((go) => { let n = 0, was = 0, t0 = 0; const f = (now) => { t0 ||= now; n = was && now - was < 25 ? n + 1 : 0; was = now; n > 1 || now - t0 > 500 ? go() : requestAnimationFrame(f); }; requestAnimationFrame(f); });

// loads a plant, and resolves with the function that draws it
export async function plant(el, id) {
  const [cv, g] = canvas(0, 0); el.append(cv);
  let W, H, k, inked, painted, pen, brush, mix, x = 0, v = 0, raf = 0, last = 0, ready = false;
  const fit = async () => {
    const w = el.clientWidth, h = el.clientHeight, n = near(h); k = Math.min(2, devicePixelRatio || 1); W = Math.round(w * k); H = Math.round(h * k);
    const pic = async (f) => { const i = new Image(), c = canvas(W, H); i.src = at(f); await i.decode(); c[1].drawImage(i, 0, 0, W, H); return c[0]; };
    [painted, inked] = await Promise.all([pic(`${id}-full-${n}.webp`), calm || ready ? inked : pic(`${id}-ink-${n}.webp`)]);
    cv.width = W + PAD * 2 * k; cv.height = H; cv.style.cssText = `left:${-PAD}px;width:${w + PAD * 2}px;height:${h}px`;
  };
  const show = () => {
    g.clearRect(0, 0, cv.width, H); if (!x) return g.drawImage(painted, PAD * k, 0);
    for (let y = 0; y < H; y += 3) { const u = Math.max(0, 1 - y / (H * ROOT)), r = Math.min(3, H - y); g.drawImage(painted, 0, y, W, r, PAD * k + x * k * u ** 1.7, y, W, r); }
  };
  const tick = (now) => {
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    v += (-60 * x - 3.4 * v) * dt; x = Math.max(-40, Math.min(40, x + v * dt));
    if (Math.abs(x) < .08 && Math.abs(v) < .6) x = v = raf = 0; else raf = requestAnimationFrame(tick); show();
  };
  const push = (n) => { v = Math.max(-260, Math.min(260, v + n)); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  // each mark is [start, length, ...]: a pen stroke has a width and its line, a brush mark has the shape it fills and the dabs that fill it
  const play = (M) => new Promise((done) => {
    ready = false; x = v = 0; cancelAnimationFrame(raf); const s = H / M.h; let t = 0, was = 0;
    if (mix?.[0].width !== W || mix[0].height !== H) [pen, brush, mix] = [canvas(W, H), canvas(W, H), canvas(W, H)];
    for (const [, c] of [pen, brush]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(s, 0, 0, s, 0, 0); } pen[1].lineCap = pen[1].lineJoin = 'round';
    M.ink.forEach((m) => { m.p = 0; m.path ??= line(m[3]); }); M.wash.forEach((m) => { m.p = 0; m.path ??= line(m[2]); });
    const lay = (pic, [mask]) => { const [c, q] = mix; q.globalCompositeOperation = 'copy'; q.drawImage(pic, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(mask, 0, 0); g.drawImage(c, PAD * k, 0); };
    const frame = (now) => {
      t += was ? Math.min(34, now - was) : 0; was = now; // after a hiccup, carry on from here and don't skip ahead
      for (const m of M.ink) if (m.p < 1 && t > m[0]) { m.p = Math.min(1, (t - m[0]) / m[1]); const [d, L] = m.path, c = pen[1]; c.lineWidth = m[2]; c.setLineDash(m.p < 1 ? [L * ease(m.p), L + 9] : []); c.stroke(d); }
      for (const m of M.wash) if (m.p < 1 && t > m[0]) {
        m.p = Math.min(1, (t - m[0]) / m[1]); const c = brush[1], dabs = m[3], n = dabs.length / 3; c.save(); c.clip(m.path[0]);
        for (let j = 0; j < n; j++) { const q = n > 1 ? (m.p - j / n * .55) / .45 : m.p; if (q <= 0) continue; const X = dabs[j * 3], Y = dabs[j * 3 + 1], r = dabs[j * 3 + 2] * out(Math.min(1, q)), f = c.createRadialGradient(X, Y, r * .62, X, Y, r); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); c.fillStyle = f; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); }
        c.restore();
      }
      if (t >= M.end) { raf = 0; ready = true; show(); push(70); return done(); }
      g.clearRect(0, 0, cv.width, H); lay(inked, pen); lay(painted, brush);
      const last = (t - M.end + 160) / 160; if (last > 0) { g.globalAlpha = last; g.drawImage(painted, PAD * k, 0); g.globalAlpha = 1; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  });

  const marks = calm ? null : fetch(at(id + '.json')).then((r) => r.ok ? r.json() : null).catch(() => null); await fit(); const M = inked && await marks;
  let size = el.clientHeight, timer; new ResizeObserver(() => { if (el.clientHeight !== size) { size = el.clientHeight; clearTimeout(timer); timer = setTimeout(async () => { cancelAnimationFrame(raf); raf = x = v = 0; ready = false; await fit(); ready = true; show(); }, 150); } }).observe(el);
  if (!M) { ready = true; show(); return () => {}; }
  let px = null;
  addEventListener('pointermove', (e) => {
    const dx = px === null ? 0 : e.clientX - px; px = e.clientX;
    if (!ready || e.pointerType === 'touch') return; const r = el.getBoundingClientRect(), u = 1 - (e.clientY - r.top) / r.height;
    if (e.clientX > r.left - 10 && e.clientX < r.right + 10 && u > .05 && u < 1) push(Math.max(-40, Math.min(40, dx)) * 1.5 * u);
  }, { passive: true });
  el.onclick = () => play(M);
  return () => play(M);
}
