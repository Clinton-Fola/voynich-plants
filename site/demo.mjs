// The shape demo in the docs: pick a shape, drag its points or its sliders, and the drawing and the code follow.
import { Sheet, $, $$ } from './kit.mjs';
import { leaf, tube, root, blob, form, scallop, PADDLE } from '../src/shapes.mjs';
import { C } from '../src/palette.mjs';
const P = (p) => `[${p.map(Math.round).join(', ')}]`, list = (ps) => `[${ps.map(P).join(', ')}]`, n = (v) => String(+(+v).toFixed(2)).replace(/^(-?)0\./, '$1.');
// pts: points you can drag. set: [name, label, min, max, step, value]
const SHAPES = {
  leaf: { c: 'sap', pts: [[70, 250], [250, 70]], set: [['width', 'Width', 8, 70, 1, 44], ['teeth', 'Teeth', 0, 20, 1, 9], ['toothDepth', 'Tooth depth', 1, 14, 1, 6], ['bend', 'Bend', -.25, .25, .01, .08]],
    make: (p, v) => leaf(...p, v), code: (p, v) => `leaf(${P(p[0])}, ${P(p[1])}, { width: ${v.width}, teeth: ${v.teeth}, toothDepth: ${v.toothDepth}, bend: ${n(v.bend)} })` },
  form: { c: 'teal', pts: [[70, 250], [250, 70]], set: [['wide', 'Width', .4, 1.7, .05, 1], ['bend', 'Bend', -.3, .3, .01, .08], ['curl', 'Curl', -.3, .3, .01, 0]],
    make: (p, v) => form(PADDLE, ...p, v), code: (p, v) => `form(PADDLE, ${P(p[0])}, ${P(p[1])}, { wide: ${n(v.wide)}, bend: ${n(v.bend)}, curl: ${n(v.curl)} })` },
  tube: { c: 'sapDeep', pts: [[130, 290], [180, 160], [160, 30]], set: [['a', 'Width at the start', 3, 50, 1, 24], ['b', 'Width at the end', 3, 50, 1, 12]],
    make: (p, v) => tube(p, v.a, v.b), code: (p, v) => `tube(${list(p)}, ${v.a}, ${v.b})` },
  root: { c: 'tan', pts: [[120, 40], [190, 150], [150, 285]], set: [['a', 'Width at the start', 4, 60, 1, 34], ['b', 'Width at the end', 1, 20, 1, 2]],
    make: (p, v) => root(p, v.a, v.b), code: (p, v) => `root(${list(p)}, ${v.a}, ${v.b})` },
  blob: { c: 'indigo', pts: [[160, 160]], set: [['rx', 'Width', 20, 130, 1, 92], ['ry', 'Height', 20, 130, 1, 84], ['lumps', 'Lumps', 0, 12, 1, 6], ['lumpAmp', 'Lump size', 0, .6, .01, .25]],
    make: (p, v) => blob(p[0], v.rx, v.ry, v), code: (p, v) => `blob(${P(p[0])}, ${v.rx}, ${v.ry}, { lumps: ${v.lumps}, lumpAmp: ${n(v.lumpAmp)} })` },
  scallop: { c: 'ochre', pts: [[160, 160]], set: [['r', 'Bump width', 3, 24, 1, 8], ['out', 'Bump height', -1, 2, .1, 1]],
    make: (p, v) => { const o = blob(p[0], 96, 90); return scallop([...o, o[0]], v.r, v.out); }, code: (p, v) => `scallop(blob(${P(p[0])}, 96, 90), ${v.r}, ${n(v.out)})` },
};
for (const s of Object.values(SHAPES)) s.v = Object.fromEntries(s.set.map(([k, , , , , v]) => [k, v]));
const draw = (s, w = 320) => { const S = new Sheet({ w: 320, h: 320, seed: 4 }); S.part(s.make(s.pts, s.v), C[s.c]); return S.svg({ viewBox: `0 0 ${w} ${w}` }); };
const art = $('.demo .art'), dots = $('.demo .dots'), sliders = $('.demo .sliders'), code = $('.demo-code code'), picks = $('.shapes');
let now, raf = 0;
const paint = () => { raf = 0; art.innerHTML = draw(now); code.textContent = `s.part(${now.code(now.pts, now.v)}, C.${now.c});`; $$('button', dots).forEach((b, i) => { b.style.left = `${now.pts[i][0] / 3.2}%`; b.style.top = `${now.pts[i][1] / 3.2}%`; }); };
const later = () => { raf ||= requestAnimationFrame(paint); };
const clamp = (x) => Math.max(8, Math.min(312, x));
const open = (id) => {
  now = SHAPES[id]; $$('button', picks).forEach((b) => { b.ariaPressed = b.dataset.id === id; });
  dots.innerHTML = now.pts.map((_, i) => `<button type="button" aria-label="Point ${i + 1}. Drag, or use the arrow keys"></button>`).join('');
  sliders.innerHTML = now.set.map(([k, label, min, max, step]) => `<label><span>${label}</span><output>${n(now.v[k])}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${now.v[k]}"></label>`).join('');
  $$('input', sliders).forEach((i) => { const fill = () => i.style.setProperty('--p', `${(i.value - i.min) / (i.max - i.min) * 100}%`); fill(); i.oninput = () => { now.v[i.dataset.k] = +i.value; i.previousElementSibling.textContent = n(i.value); fill(); later(); }; });
  $$('button', dots).forEach((b, i) => {
    b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); e.preventDefault(); b.focus({ focusVisible: false }); const r = dots.getBoundingClientRect(); b.onpointermove = (m) => { now.pts[i] = [clamp((m.clientX - r.left) / r.width * 320), clamp((m.clientY - r.top) / r.height * 320)]; later(); }; };
    b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; };
    b.onkeydown = (e) => { const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (d) { e.preventDefault(); now.pts[i] = [clamp(now.pts[i][0] + d[0]), clamp(now.pts[i][1] + d[1])]; later(); } };
  });
  paint();
};
for (const [id, s] of Object.entries(SHAPES)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.innerHTML = `<img alt=""><code>${id}</code>`; b.firstChild.src = URL.createObjectURL(new Blob([draw(s)], { type: 'image/svg+xml' })); b.onclick = () => open(id); picks.append(b); }
open('leaf');
