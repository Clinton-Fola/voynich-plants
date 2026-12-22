// How it works: a leaf, a flower and a whole plant, each in five steps with one ruler to scrub through them.
import { Rec, begin, end, player, text, VIEW, $, $$ } from './kit.mjs';
import { leaf } from '../src/shapes.mjs';
import { C } from '../src/palette.mjs';
import { feel } from './feel.mjs';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = 5, PER = 12;

const nothing = ['stroke', 'paperFill', 'paint', 'dots'];
// Bellstalk, with every mark tagged by the step it belongs to
class Plant extends Rec { constructor(o) { super(o); this.c = 0; } paperFill(...a) { this.c++; const c = this.c; this.tag = this.z >= 2 ? 4 : c <= 5 ? 0 : c === 6 ? 1 : c <= 14 ? 2 : 3; super.paperFill(...a); } }
class Bloom extends Rec {
  constructor(o) { super(o); this.c = this.d = 0; for (const f of nothing) { const g = this[f]; this[f] = (...a) => { if (this.z >= 2) { this.tag = this.z === 4 ? 4 : this.z === 3 ? 3 : this.tag ?? 0; g.apply(this, a); } }; } }
  line(...a) { if (this.z === 2) this.tag = ++this.c > 6 ? 2 : 1; super.line(...a); }
}
const EX = [
  { size: [320, 320], sec: [.5, .35, .6, .8, .4], steps: [['Pick where the leaf starts and ends.', 'leaf([60, 270], [260, 50], { width: 52, teeth: 9 })'], ['Fill it with the paper colour.', 'paperFill(leaf.outline)'], ['Paint it green.', 'paint(leaf.outline, C.sap)'], ['Draw the outline.', 'outline(leaf.outline)'], ['Draw the line down the middle.', 'line(leaf.mid)']],
    make() {
      const l = leaf([60, 270], [260, 50], { width: 52, teeth: 9 }), S = new Rec({ w: 320, h: 320, seed: 4 });
      S.over.push('<g class="pts" fill="#fff" stroke="#b4452f" stroke-width="1.5"><path d="M64 266 256 54" stroke-dasharray=".1 6" stroke-linecap="round"/><circle cx="60" cy="270" r="4.500"/><circle cx="260" cy="50" r="4.500"/></g>');
      S.tag = 1; S.paperFill(l.outline); S.tag = 2; S.paint(l.outline, C.sap, { angle: l.angle }); S.tag = 3; S.outline(l.outline); S.tag = 4; S.line(l.mid); return S.svg();
    } },
  { size: VIEW.bloom.slice(2), sec: [.6, .7, .7, .9, .8], steps: [['Paint the yellow part at the back.', 'paint(crown, C.ochre)'], ['Draw the bumpy edge around it.', 'line(scallop(crown))'], ['Draw the stamens.', 'line(stamen)'], ['Paint the blue petals on top.', 'paint(petals, C.indigo)'], ['Add three small leaves underneath.', 'form(PADDLE, start, end)']], make: (k) => text('bloom', { scale: k, Cls: Bloom }) },
  { size: VIEW.bellstalk.slice(2), sec: [.8, .6, 1.2, .6, 1], steps: [['Start with the roots.', 'root(points, 13)'], ['Draw the stem.', 'tube(points, 19, 11)'], ['Add the leaves.', 'form(PADDLE, start, end)'], ['Add the two buds.', 'blob(centre, 23, 12)'], ['Finish with the flower.', 'paint(petals, C.indigo)']], make: (k) => text('bellstalk', { scale: k, Cls: Plant }) },
];
$('ol').insertAdjacentHTML('beforeend', EX[0].steps.map(() => '<li><button type="button"><span></span><code></code></button></li>').join(''));
const ruler = $('.ruler'), hand = $('.hand'), slide = $('.ruler input'), go = $('.scrub>button'), host = $('#leaf'), rows = $$('li'), tabs = $$('.tabs button');
ruler.insertAdjacentHTML('afterbegin', Array.from({ length: N * PER + 1 }, (_, i) => `<i style="left:${i / (N * PER) * 100}%"${i % PER ? '' : ' class="m"'}></i>`).join('')); const ticks = $$('.ruler i');

// every step takes one unit of the ruler, however many marks it needs
const load = (ex) => {
  if (ex.seek) return; const el = ex.el = document.createElement('div'); el.className = 'd'; el.style.aspectRatio = ex.size.join('/'); if (ex.size[0] >= ex.size[1]) el.dataset.wide = ''; host.append(el);
  const k = Math.min(host.clientHeight / ex.size[1], host.clientWidth / ex.size[0]); begin(k); let ev; try { el.innerHTML = ex.make(k); } finally { ev = end(); }
  for (let s = 0; s < N; s++) {
    const list = ev.filter((e) => e.tag === s), cost = (e) => e.k === 0 ? e.L + 16 : e.k === 2 ? Math.sqrt(e.area) * 1.6 : e.k === 1 ? 6 : 2, all = list.reduce((n, e) => n + cost(e), 0) || 1; let t = s;
    for (const e of list) { const d = .94 * cost(e) / all; e.s = t; e.d = Math.max(d, .04); if (e.s + e.d > s + .98) e.s = s + .98 - e.d; t += d; }
  }
  ex.seek = player(el, ev); ex.pts = $('.pts', el);
};
let ex = EX[0], x = 0, raf = 0, step = -1, mark = -1;
const show = (n) => {
  x = Math.max(0, Math.min(N, n)); ex.seek(x); if (ex.pts) ex.pts.style.opacity = x < 1.05 ? 1 : 0; slide.value = x * 100; hand.style.transform = `translateX(${x / N * ruler.clientWidth}px)`;
  const s = Math.min(N - 1, Math.floor(x + 1e-6)), k = Math.floor(x * PER + 1e-6); if (s !== step) { step = s; rows.forEach((r, i) => r.classList.toggle('on', i === s)); $('.glow').style.transform = `translateY(${s * 100}%)`; slide.setAttribute('aria-valuetext', ex.steps[s][0]); }
  if (k !== mark) { mark = k; ticks.forEach((t, i) => t.classList.toggle('u', i <= k)); return true; }
};
const stop = () => { cancelAnimationFrame(raf); raf = 0; go.dataset.play = false; go.ariaLabel = 'Play'; };
const play = (to = N) => { stop(); if (calm) return show(to); if (x >= to) show(0); go.dataset.play = true; go.ariaLabel = 'Pause'; let t0 = performance.now(); const tick = (t) => { const d = Math.max(0, Math.min(.05, (t - t0) / 1000)); t0 = t; show(Math.min(to, x + d / ex.sec[Math.min(N - 1, Math.floor(x))])); if (x < to) raf = requestAnimationFrame(tick); else stop(); }; raf = requestAnimationFrame(tick); };
const open = (i) => {
  stop(); ex = EX[i]; load(ex); EX.forEach((e) => { if (e.el) e.el.hidden = e !== ex; }); tabs.forEach((t, j) => { t.ariaPressed = i === j; }); $('.tabs .pill').style.transform = `translateX(${i * 100}%)`;
  rows.forEach((r, j) => { $('span', r).textContent = ex.steps[j][0]; $('code', r).textContent = ex.steps[j][1]; }); step = mark = -1; show(0);
};
open(0);
tabs.forEach((t, i) => { t.onclick = () => { feel('tap'); open(i); play(); }; });
go.onclick = () => { feel('tap'); raf ? stop() : play(); };
slide.oninput = () => { const v = slide.value / 100; stop(); if (show(v)) feel('tick'); };
rows.forEach((r, i) => { r.firstChild.onclick = () => { feel('tap'); stop(); show(i); play(i === N - 1 ? N : i + .999); }; });
new ResizeObserver(() => show(x)).observe(ruler);
new IntersectionObserver((es, io) => { if (es.at(-1).isIntersecting) { io.disconnect(); if (!x && !raf) play(); } }, { threshold: .6 }).observe(host);
