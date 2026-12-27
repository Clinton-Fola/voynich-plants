// The plants page: a few plants at a time, a filter, and the facts about the one you open.
import { feel } from './feel.mjs';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 640px)');
const ALL = await (await fetch('site/plants/plants.json')).json(), slug = (p) => p.name.toLowerCase().replace(/[^a-z]+/g, '-');
const stage = $('#stage'), icon = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const LEFT = icon('m15 18-6-6 6-6'), RIGHT = icon('m9 18 6-6-6-6');
let kind = 'all', page = 0, open = null, run = 0;
const list = () => ALL.filter((p) => kind === 'all' || p.real === (kind === 'real'));
const SIZE = 8;
const img = (p, s = '') => `site/plants/img/${p.id}${s}.webp`;

const cards = (ps) => `<ul class="cards">${ps.map((p, i) => `<li style="--i:${i}"><button type="button" class="card" data-id="${p.id}"><span><img src="${img(p, '-s')}" alt="" width="${p.box[2]}" height="${p.box[3]}"></span><b>${p.name}</b></button></li>`).join('')}</ul>`;
const pager = (n) => { const s = SIZE, t = list().length; return `<div class="pager"><button type="button" class="quiet" data-icon data-page="-1" aria-label="Previous plants"${page ? '' : ' disabled'}>${LEFT}</button><span>${page * s + 1}${n > 1 ? `–${page * s + n}` : ''} of ${t}</span><button type="button" class="quiet" data-icon data-page="1" aria-label="More plants"${(page + 1) * s < t ? '' : ' disabled'}>${RIGHT}</button></div>`; };
const pic = (p) => `<div class="pic"><img src="${img(p)}" alt="${p.name}, drawn in pen and paint" style="view-transition-name:plant"></div>`;
const info = (p) => { const l = list(), i = l.indexOf(p); return `<h2 tabindex="-1">${p.name}</h2><p class="kind">${p.real ? `<i>${p.latin}</i>` : 'Fictional'}</p><ul class="facts">${p.facts.map((f) => `<li>${f}</li>`).join('')}</ul>${p.place ? `<p class="place"><b>Where it grows</b>${p.place}</p>` : ''}<div class="do"><button type="button" class="btn" data-draw>Redraw</button><div class="step"><button type="button" class="quiet" data-icon data-step="-1" aria-label="Previous plant"${i > 0 ? '' : ' disabled'}>${LEFT}</button><button type="button" class="quiet" data-icon data-step="1" aria-label="Next plant"${i < l.length - 1 ? '' : ' disabled'}>${RIGHT}</button></div></div>`; };

function render(fresh) {
  run++; const l = list(), s = SIZE; page = Math.max(0, Math.min(page, Math.ceil(l.length / s) - 1)); const ps = l.slice(page * s, page * s + s);
  stage.classList.toggle('in', !!fresh);
  if (open) stage.innerHTML = `<button type="button" class="quiet back" data-close>${LEFT}All plants</button><div class="one">${pic(open)}<section class="info" aria-label="About this plant">${info(open)}</section></div>`;
  else stage.innerHTML = cards(ps) + pager(ps.length);
  $$('.seg button').forEach((b, i) => { b.ariaPressed = b.dataset.kind === kind; if (b.dataset.kind === kind) $('.seg i').style.transform = `translateX(${i * 100}%)`; });
}
// the plant you click grows into the big picture, and shrinks back when you close it
const morph = (fn, from) => { if (calm || !document.startViewTransition) return fn(); if (from) from.style.viewTransitionName = 'plant'; return document.startViewTransition(fn).updateCallbackDone; };
const link = () => history.replaceState(null, '', open ? '#' + slug(open) : location.pathname + location.search);
async function show(p, from) {
  const l = list(); page = Math.floor(l.indexOf(p) / SIZE);
  const pre = new Image(); pre.src = img(p); await Promise.race([pre.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
  await morph(() => { open = p; render(); link(); }, from); $('.info h2').focus({ preventScroll: true });
  if (from || phone.matches) { const y = $('.head').getBoundingClientRect().top; if (y < 0) scrollTo({ top: scrollY + y - 24, behavior: 'instant' }); }
}
async function close() { const id = open?.id; if (!id) return; await morph(shut); $(`.card[data-id="${id}"]`)?.focus({ preventScroll: true }); setTimeout(() => $$('.card img').forEach((i) => { i.style.viewTransitionName = ''; }), 500); }
const shut = () => { const was = open; open = null; render(); const i = $(`.card[data-id="${was.id}"] img`); if (i) i.style.viewTransitionName = 'plant'; link(); };

// draws the plant from its own code, then puts the finished picture back
async function draw() {
  const me = ++run, p = open, box = $('.pic'), b = $('[data-draw]'); b.disabled = true; $('.pic .d')?.remove();
  try {
    const [{ record, player }, { default: make }] = await Promise.all([import('../src/animate.mjs'), import(`./plants/code/${p.id}.mjs`)]); if (me !== run) return;
    const { svg, ev, duration } = record((Pen) => make(Pen).svg({ viewBox: p.box.join(' ') }), { scale: box.clientHeight / p.box[3], time: { start: .1, ink: 3.6, paint: 2.8, paintLead: .8, washDur: .6 } });
    const el = document.createElement('div'); el.className = 'd'; el.innerHTML = svg.replace(/ filter="url\(#\w+\)"/g, ''); box.append(el); box.dataset.drawing = ''; const seek = player(el, ev); seek(0);
    let t = 0, last = performance.now();
    const tick = (now) => { if (me !== run || !el.isConnected) return; t += Math.min(.05, (now - last) / 1000); last = now; seek(t < duration ? t : Infinity); if (t < duration) return requestAnimationFrame(tick); delete box.dataset.drawing; setTimeout(() => el.remove(), 260); b.disabled = false; };
    requestAnimationFrame(tick);
  } catch (e) { console.error(e); delete box.dataset.drawing; b.disabled = false; }
}
const turn = (n) => { const s = SIZE, m = Math.ceil(list().length / s); if (page + n < 0 || page + n >= m) return; page += n; render(1); feel('tick'); $(`[data-page="${n}"]`)?.focus({ preventScroll: true }); };
const step = (n) => { const l = list(), p = l[l.indexOf(open) + n]; if (p) { feel('tick'); show(p); } };
stage.onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.id) { feel('tap'); show(ALL.find((p) => p.id === d.id), $('img', b)); } else if (d.page) turn(+d.page); else if (d.step) step(+d.step); else if ('draw' in d) draw(); else if ('close' in d) { feel('tap'); close(); } };
$('.seg').onclick = (e) => { const k = e.target.closest('button')?.dataset.kind; if (!k) return; feel('tap'); kind = k; page = 0; open = null; render(1); link(); };
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Escape') close(); const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) open ? step(n) : turn(n); });
const hash = () => { const p = ALL.find((x) => '#' + slug(x) === location.hash); if (p) { if (!list().includes(p)) kind = 'all'; open = p; page = Math.floor(list().indexOf(p) / SIZE); } else open = null; render(1); };
addEventListener('hashchange', hash);

hash();
