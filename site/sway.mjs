// A plant that draws itself in, then bends from the root when the cursor brushes past.
// Nothing is worked out here. site/hero holds two pictures of each plant, inked and painted, and a list of the pen and
// brush marks for uncover.mjs. The sway shifts the finished picture row by row.
import { canvas, uncover } from './uncover.mjs';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PAD = innerWidth < 760 ? 12 : 56, ROOT = .9, SIZES = [440, 600, 760];
const near = (h) => SIZES.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a), at = (f) => new URL('./hero/' + f, import.meta.url).href;

// resolves once two frames in a row arrive on time, so a drawing never starts while the page is still busy
export const calmly = () => new Promise((go) => { let n = 0, was = 0, t0 = 0; const f = (now) => { t0 ||= now; n = was && now - was < 25 ? n + 1 : 0; was = now; n > 1 || now - t0 > 500 ? go() : requestAnimationFrame(f); }; requestAnimationFrame(f); });

// loads a plant, and resolves with the function that draws it
export async function plant(el, id) {
  const [cv, g] = canvas(0, 0); el.append(cv);
  let W, H, k, inked, painted, stop = () => {}, x = 0, v = 0, raf = 0, last = 0, ready = false;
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

  const play = (marks) => new Promise((done) => {
    stop(); cancelAnimationFrame(raf); ready = false; raf = x = v = 0;
    stop = uncover(g, { x: PAD * k, W, H, inked, painted, marks, done: () => { ready = true; push(70); done(); } });
  });

  const marks = calm ? null : fetch(at(id + '.json')).then((r) => r.ok ? r.json() : null).catch(() => null); await fit(); const M = inked && await marks;
  let size = el.clientHeight, timer; new ResizeObserver(() => { if (el.clientHeight !== size) { size = el.clientHeight; clearTimeout(timer); timer = setTimeout(async () => { stop(); cancelAnimationFrame(raf); raf = x = v = 0; ready = false; await fit(); ready = true; show(); }, 150); } }).observe(el);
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
