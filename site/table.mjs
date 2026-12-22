// The drawing table: drag to shape a part, let go and the pen draws it.
import { Sheet, drawIn, url, $, $$ } from './kit.mjs';
import { spline, resample, pathD } from '../src/brush.mjs';
import { tube, leaf, form, blob, scallop, root, PADDLE } from '../src/shapes.mjs';
import { C } from '../src/palette.mjs';
import { feel } from './feel.mjs';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, paper = $('#paper'), ghost = $('#ghost');

// each part, drawn from a at the start of the drag to b at the end, or along the whole path p
const PART = {
  leaf(S, { a, b, k }) { const l = form(PADDLE, a, b, { bend: .08, seed: S.seed }); S.paperFill(l.outline); S.paint(l.outline, k, { angle: l.angle }); S.outline(l.outline); S.line(l.mid.slice(2, Math.round(l.mid.length * .6)), { w: 1.2, noBreak: true }); },
  toothed(S, { a, b, k, L }) { const l = leaf(a, b, { width: Math.min(60, L * .2), bend: .07, teeth: 9, petiole: .12, toothDepth: Math.min(5, L * .03) }); S.paperFill(l.outline); S.paint(l.outline, k, { angle: l.angle }); S.outline(l.outline); S.line(l.mid); },
  stem(S, { a, b, k, p }) { const t = tube(p, 15, 8); S.paperFill(t.poly); S.paint(t.poly, k, { inset: .5, wander: 1.5, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) }); S.line(t.left); S.line(t.right); },
  flower(S, { a, k, L }) {
    const R = Math.max(16, L), rim = k === C.ochre ? C.rust : C.ochre, o = blob(a, R, R * .92, { seed: S.seed }); S.paperFill(o); S.paint(o, rim, { inset: 3, streak: .6 }); S.line(scallop(resample(o, 2, true).concat([o[0]]), Math.max(2.5, R * .07)), { w: 1.4 });
    S.at(1); const q = blob(a, R * .62, R * .6, { seed: S.seed + 1, lumps: 6, lumpAmp: .25 }); S.paperFill(q); S.paint(q, k, { inset: 0 }); S.outline(q);
    S.at(2); const m = blob(a, R * .17, R * .16, { seed: S.seed }); S.paperFill(m); S.paint(m, rim, { inset: 0, wander: .7 }); S.outline(m);
  },
  root(S, { k, p }) { const q = root(p, 16, 1.4); S.paperFill(q.outline); S.paint(q.outline, k, { inset: .6, wander: 1.4 }); S.outline(q.outline, { w: 1.7 }); S.hatch(q.spine.slice(0, -10), 5, { w: .8, gap: 6 }); },
  pen(S, { p }) { S.line(spline(p, false, 2), { w: 2.4 }); },
};
const TAP = { leaf: [54, -78], toothed: [54, -78], stem: [6, -130], flower: [36, 0], root: [26, 74] };
const TOOLS = [['leaf', 'Leaf'], ['toothed', 'Toothed'], ['stem', 'Stem'], ['flower', 'Flower'], ['root', 'Root'], ['pen', 'Pen']];
const PAINTS = [['sap', 'Green'], ['teal', 'Teal'], ['indigo', 'Blue'], ['red', 'Red'], ['ochre', 'Ochre'], ['tan', 'Tan']];

// a sheet that only remembers shapes, cheap enough to redraw on every move
class Ghost extends Sheet {
  constructor(o) { super(o); this.out = ''; }
  paperFill() {} hatch() {}
  paint(c, k) { this.out += `<path d="${pathD(c)}" fill="${k}" fill-opacity=".45"/>`; }
  line(c) { this.out += `<path d="${pathD(c, false)}"/>`; }
  outline(c) { this.out += `<path d="${pathD(c)}"/>`; }
}
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const thin = (p, gap = 26) => { const o = [p[0]], e = p.at(-1); for (const q of p) if (dist(q, o.at(-1)) > gap) o.push(q); if (o.length > 1 && dist(e, o.at(-1)) < 8) o.pop(); o.push(e); return o; };
const make = (Pen, m) => { const S = new Pen({ w: m.w, h: m.h, seed: m.seed }), a = m.p[0], b = m.p.at(-1); PART[m.t](S, { a, b, k: m.k, p: m.p, L: dist(a, b) }); return S; };

let marks = [], tool = 'leaf', paint = 'sap', seed = 50, started = false;
const [undo, clear, save] = $$('.acts button');
const count = () => { undo.disabled = clear.disabled = save.disabled = !marks.length; };
const add = (t, p, k = C[paint]) => {
  const m = { t, p: thin(p, t === 'pen' ? 7 : 26), k, seed: ++seed, w: paper.clientWidth, h: paper.clientHeight }, e = document.createElement('div');
  e.className = 'mark d'; e.style.cssText = `width:${m.w}px;height:${m.h}px;left:calc(50% - ${m.w / 2}px)`; paper.insertBefore(e, ghost);
  m.d = drawIn(e, (Pen) => make(Pen, m).svg(), { time: { start: 0, ink: .2, paint: .24, paintLead: .14, washDur: .22 } }); setTimeout(() => m.d.seek(9), 320); m.e = e; marks.push(m); count();
};
const lift = (m, i = 0) => { if (calm) return m.e.remove(); m.e.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.985)' }], { duration: 160, delay: i * 25, easing: 'ease-in', fill: 'forwards' }).onfinish = () => m.e.remove(); };

// ---- toolbar
const tools = $('.tools'), pots = $('.pots'), pill = $('.pill');
const icon = (t, k, w = 80, h = 60) => { const S = new Sheet({ w, h, seed: 7 }); if (t === 'pot') S.paint(blob([w / 2, h / 2], 24, 23, { seed: 4, n: 40 }), k, { inset: 0, wander: 2.4 }); else { const p = t === 'flower' ? [[40, 30], [66, 30]] : t === 'pen' ? [[10, 44], [28, 18], [48, 42], [70, 16]] : [[10, 52], [38, 34], [70, 8]]; PART[t](S, { a: p[0], b: p.at(-1), k, p, L: t === 'flower' ? 26 : 62 }); } return url(S.svg()); };
const button = (host, html, props) => host.appendChild(Object.assign(document.createElement('button'), { type: 'button', innerHTML: html }, props));
for (const [t, name] of TOOLS) button(tools, `<img alt="">${name}`, { onclick: () => pick(t) }).dataset.t = t;
for (const [k, name] of PAINTS) button(pots, `<img alt="" src="${icon('pot', C[k], 56, 56)}">`, { ariaLabel: name, onclick: () => dip(k) }).dataset.k = k;
const pick = (t, quiet) => { if (!quiet) feel('tap'); tool = t; $$('.tools button').forEach((b, i) => { b.ariaPressed = b.dataset.t === t; if (b.dataset.t === t) pill.style.transform = `translateX(${i * 100}%)`; }); };
// the browser's own cursor, tinted with the paint, so it can't lag or drift
const point = (c) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="5.5" fill="${c}" stroke="#fff" stroke-width="1.5"/><circle cx="10" cy="10" r="6.75" fill="none" stroke="#000" stroke-opacity=".25"/></svg>`)}") 10 10, crosshair`;
const dip = (k, quiet) => { if (!quiet) feel('tap'); paint = k; paper.style.cursor = point(C[k]); $$('.pots button').forEach((b) => { b.ariaPressed = b.dataset.k === k; }); $$('.tools button').forEach((b) => { const i = b.firstChild; if (i.src) URL.revokeObjectURL(i.src); i.src = icon(b.dataset.t, C[k]); }); };
pick(tool, 1); dip(paint, 1); count();
undo.onclick = () => { const m = marks.pop(); if (m) { feel('tap'); lift(m); count(); } };
clear.onclick = () => { feel('snap'); marks.reverse().forEach(lift); marks = []; count(); };
save.onclick = async () => {
  feel('snap'); const w = paper.clientWidth, h = paper.clientHeight, src = url(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${marks.map((m) => make(Sheet, m).svg().replace('<svg ', `<svg x="${(w - m.w) / 2}" y="${h - m.h}" `)).join('')}</svg>`);
  const img = new Image(); img.src = src; await img.decode(); const c = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0); URL.revokeObjectURL(src);
  c.toBlob((b) => { const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: 'my-voynich-plant.png' }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); });
};

// ---- drawing
let P = null, run = 0, raf = 0;
const at = (e) => { const r = paper.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const preview = () => { raf = 0; if (!P || run < 12) return; const m = { t: tool, p: thin(P, tool === 'pen' ? 7 : 26), k: C[paint], seed: seed + 1, w: paper.clientWidth, h: paper.clientHeight }; ghost.getAnimations().forEach((a) => a.cancel()); ghost.innerHTML = make(Ghost, m).out; };
const drop = () => { P = null; cancelAnimationFrame(raf); raf = 0; };
const fade = () => { if (calm) return ghost.replaceChildren(); ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in' }).onfinish = () => { if (!P) ghost.replaceChildren(); }; };
const tapped = (a) => { const [x, y] = TAP[tool] ?? []; if (x === undefined) return; const s = seed % 2 && tool !== 'flower' ? -1 : 1; add(tool, tool === 'stem' || tool === 'root' ? [a, [a[0] + x * s * .2, a[1] + y / 2], [a[0] + x * s, a[1] + y]] : [a, [a[0] + x * s, a[1] + y]]); return 1; };
paper.onpointerdown = (e) => { if (e.button) return; started = true; P = [at(e)]; run = 0; paper.setPointerCapture(e.pointerId); feel('tick'); };
paper.onpointermove = (e) => { if (!P) return; const q = at(e); const d = dist(q, P.at(-1)), n = Math.floor(run / 28); run += d; P.push(q); if (Math.floor(run / 28) > n) feel('tick'); raf ||= requestAnimationFrame(preview); };
paper.onpointerup = () => { if (!P) return; const p = P, far = run >= 12; drop(); if (far) { add(tool, p); fade(); } else if (!tapped(p[0])) return; feel(tool === 'flower' ? 'pop' : 'snap'); $('#hint').dataset.off = ''; };
paper.onpointercancel = () => { drop(); ghost.replaceChildren(); };
paper.onkeydown = (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); started = true; tapped([paper.clientWidth * (.2 + Math.random() * .6), paper.clientHeight * (.35 + Math.random() * .45)]) && feel('snap'); };
addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'z' && marks.length) { e.preventDefault(); undo.click(); } });

// ---- a first plant, so the paper isn't empty
new IntersectionObserver((es, io) => { if (!es.at(-1).isIntersecting) return; io.disconnect(); if (started) return;
  const X = paper.clientWidth / 2, h = paper.clientHeight, B = h * .87, H = h * .62, u = Math.min(1, paper.clientWidth / 420);
  [['root', [[X - 4, B - 6], [X - 34, B + 20], [X - 78, B + 30]], C.tan], ['root', [[X + 4, B - 6], [X + 30, B + 24], [X + 70, B + 27]], C.tan], ['stem', [[X, B], [X - 12, B - H * .35], [X + 10, B - H * .7], [X, B - H]], C.sap], ['leaf', [[X - 8, B - H * .24], [X - 165 * u, B - H * .44]], C.sap], ['leaf', [[X, B - H * .36], [X + 160 * u, B - H * .55]], C.teal], ['leaf', [[X + 4, B - H * .56], [X - 115 * u, B - H * .76]], C.sapDeep], ['flower', [[X, B - H], [X + 54, B - H]], C.indigo]]
    .forEach(([t, p, k], i) => calm ? add(t, p, k) : setTimeout(() => started || add(t, p, k), 60 + i * 90));
}, { threshold: .4 }).observe(paper);
