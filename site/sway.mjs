// A plant that draws itself in, then bends from the root when the cursor brushes past.
// Once drawn it becomes a picture cut into thin rows, each shifted a little more than the row below.
import { draw, still } from './kit.mjs';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PAD = innerWidth < 760 ? 12 : 56, ROOT = .9;
export function plant(el, id) {
  let pic, x = 0, v = 0, raf = 0, last = 0, timer; const cv = document.createElement('canvas'), g = cv.getContext('2d');
  const hand = draw(el, id, { time: { start: .05, ink: 1.2, paint: .9, paintLead: .6, washDur: .4 } }); el.append(cv); el.dataset.loose = false;
  if (calm) return;
  const load = async () => {
    const w = el.clientWidth, h = el.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!h) return;
    const img = new Image(), src = still(id, { scale: h / 1500 }); img.src = src; await img.decode(); URL.revokeObjectURL(src);
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    cv.width = c.width + PAD * 2 * k; cv.height = c.height; cv.style.cssText = `left:${-PAD}px;width:${w + PAD * 2}px;height:${h}px`; pic = { c, k }; paint();
  };
  const paint = () => {
    if (!pic) return; const { c, k } = pic, H = c.height, row = 3; g.clearRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < H; y += row) { const u = Math.max(0, 1 - y / (H * ROOT)), r = Math.min(row, H - y); g.drawImage(c, 0, y, c.width, r, PAD * k + x * k * u ** 1.7, y, c.width, r); }
  };
  const tick = (now) => {
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    v += (-60 * x - 3.4 * v) * dt; x = Math.max(-40, Math.min(40, x + v * dt)); paint();
    if (Math.abs(x) < .08 && Math.abs(v) < .6) { x = v = 0; paint(); raf = 0; } else raf = requestAnimationFrame(tick);
  };
  const push = (n) => { v = Math.max(-260, Math.min(260, v + n)); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const settle = () => { clearTimeout(timer); timer = setTimeout(async () => { await load(); if (pic) { el.dataset.loose = true; push(70); } }, hand.duration * 1000 + 60); };
  settle(); let px = null;
  addEventListener('pointermove', (e) => {
    const dx = px === null ? 0 : e.clientX - px; px = e.clientX;
    if (el.dataset.loose !== 'true' || e.pointerType === 'touch') return; const r = el.getBoundingClientRect(), u = 1 - (e.clientY - r.top) / r.height;
    if (e.clientX > r.left - 10 && e.clientX < r.right + 10 && u > .05 && u < 1) push(Math.max(-40, Math.min(40, dx)) * 1.5 * u);
  }, { passive: true });
  el.onclick = () => { cancelAnimationFrame(raf); raf = x = v = 0; el.dataset.loose = false; hand.play(); settle(); };
  let size = el.clientHeight, tm; new ResizeObserver(() => { if (el.clientHeight !== size) { size = el.clientHeight; clearTimeout(tm); tm = setTimeout(() => pic && load(), 150); } }).observe(el);
}
