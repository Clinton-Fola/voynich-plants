#!/usr/bin/env node
// npx voynich-plants plant.mjs   →   plant.svg, plant.png and plant.html (which draws itself)
import fs from 'node:fs'; import path from 'node:path'; import module from 'node:module'; import { pathToFileURL } from 'node:url'; import { parseArgs } from 'node:util';
import { record, player } from '../src/animate.mjs'; import { Sheet } from '../src/brush.mjs'; import { paper } from '../src/page.mjs'; import { png } from './png.mjs';

const HELP = `Draw a plant file.

  npx voynich-plants plant.mjs              makes plant.svg, plant.png and plant.html, which draws itself
  npx voynich-plants plant.mjs --look       makes only plant-look.png, for checking as you go
      --grid                                with --look: numbered grid, to read coordinates from
      --crop x,y,w,h                        with --look: one area, enlarged, as plant-crop-1.png.
                                            Repeat it for several areas: plant-crop-2.png and so on

  --page old | white | none | "#efe3c6"     the page behind the plant (default: old paper)
  --width 1200                              width of the PNG in pixels
  --out folder                              where to save (default: beside the plant file)

A plant file exports a function that is given the pen and returns the sheet:

  import { Sheet, leaf, C } from 'voynich-plants';
  export default (Pen = Sheet) => {
    const s = new Pen({ w: 1000, h: 1400, seed: 4 });
    s.part(leaf([300, 1000], [700, 400], { width: 90 }), C.sap);
    return s;
  };
`;
const stop = (m) => { console.error(m); process.exit(1); };
let a; try { a = parseArgs({ allowPositionals: true, options: { look: { type: 'boolean' }, grid: { type: 'boolean' }, crop: { type: 'string', multiple: true }, page: { type: 'string' }, width: { type: 'string' }, out: { type: 'string' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' } } }); } catch (e) { stop(e.message + '\n\n' + HELP); }
const o = a.values, file = a.positionals[0];
if (o.version) { console.log(JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url))).version); process.exit(0); }
if (o.help || !file) { console.log(HELP); process.exit(o.help ? 0 : 1); }
const full = path.resolve(file); if (!fs.existsSync(full)) stop(`There is no file at ${full}`);
const look = o.look || o.grid || o.crop, name = path.basename(full).replace(/\.[^.]+$/, ''), dir = path.resolve(o.out ?? path.dirname(full)); fs.mkdirSync(dir, { recursive: true });

// a plant file can import 'voynich-plants' without installing anything: it gets this copy
const self = new URL('../src/', import.meta.url).href, where = (s) => s === 'voynich-plants' ? self + 'index.mjs' : s.startsWith('voynich-plants/') ? self + s.slice(15) : null;
if (module.registerHooks) module.registerHooks({ resolve: (s, c, next) => { const url = where(s); return url ? { url, shortCircuit: true } : next(s, c); } });
else module.register('data:text/javascript,' + encodeURIComponent(`const self=${JSON.stringify(self)};export const resolve=(s,c,next)=>s==='voynich-plants'?{url:self+'index.mjs',shortCircuit:true}:s.startsWith('voynich-plants/')?{url:self+s.slice(15),shortCircuit:true}:next(s,c)`));

const mod = await import(pathToFileURL(full).href), make = mod.default;
if (typeof make !== 'function') stop(`${file} needs "export default (Pen = Sheet) => { … return s; }"`);
let bad = 0; const off = new Set();
class Checked extends Sheet { stroke(p, x) { for (const q of p) { if (!(Number.isFinite(q[0]) && Number.isFinite(q[1]))) { bad++; return; } if (q[0] < 0) off.add('left'); if (q[1] < 0) off.add('top'); if (q[0] > this.w) off.add('right'); if (q[1] > this.h) off.add('bottom'); } super.stroke(p, x); } }
const done = make(Checked); if (typeof done?.svg !== 'function') stop(`${file} must return the sheet it drew on`);
if (bad) console.warn(`Warning: ${bad} lines had a point that isn't a number, and were skipped. Look for a wrong name or a missing value in the points.`);
if (off.size) console.warn(`Warning: part of the drawing is cut off at the ${[...off].join(' and ')} edge of the sheet.`);
const { w, h } = done, svg = done.svg();

const page = o.page ?? mod.page ?? 'old', box = { X0: 0, Y0: 0, FW: w, FH: h, seed: done.seed };
const under = page === 'none' ? '' : page === 'old' || typeof page === 'object' ? paper(box, 'page', typeof page === 'object' ? page : {}) : `<rect width="${w}" height="${h}" fill="${page}"/>`;
const placed = (s) => s.replace(/<\/title>/, `</title>${under}`);
const say = (f) => console.log(path.join(dir, f));
const grid = (x, y, cw, ch) => {
  const st = [10, 20, 50, 100, 200, 500].find((n) => cw / n <= 14) ?? 1000, size = cw / 70; let g = '';
  for (let i = Math.ceil(x / st) * st; i <= x + cw; i += st) g += `<path d="M${i} ${y}V${y + ch}"/><text stroke="none" x="${i + size * .2}" y="${y + size}">${i}</text>`;
  for (let j = Math.ceil(y / st) * st; j <= y + ch; j += st) g += `<path d="M${x} ${j}H${x + cw}"/><text stroke="none" x="${x + size * .2}" y="${j - size * .2}">${j}</text>`;
  return `<g stroke="#06c" stroke-opacity=".35" stroke-width="${cw / 1400}" fill="#06c" font-family="sans-serif" font-size="${size}">${g}</g>`;
};
const shot = async (f, [x, y, cw, ch] = [0, 0, w, h]) => {
  if (![x, y, cw, ch].every(Number.isFinite) || cw <= 0 || ch <= 0) stop('--crop needs four numbers: x,y,width,height');
  const W = Math.round(+(o.width ?? (look ? Math.min(1400, 1400 * cw / ch) : w))); if (!(W > 0)) stop('--width needs a number');
  const H = Math.round(W * ch / cw), still = placed(svg).replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${x} ${y} ${cw} ${ch}" width="${W}" height="${H}"`).replace(/<\/svg>\s*$/, (o.grid ? grid(x, y, cw, ch) : '') + '</svg>');
  let ok = false; try { ok = await png(`<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block}</style>${still}`, path.join(dir, f), W, H, { clear: page === 'none' }); } catch (e) { console.warn(`Couldn't make the PNG: ${e.message}`); process.exitCode = 1; return; }
  if (ok) say(f); else { console.warn('No PNG: this needs Chrome, Edge, Brave or Chromium. Install one, or set CHROME_PATH to it.'); process.exitCode = 1; }
};
if (o.crop) for (const [i, c] of o.crop.entries()) await shot(`${name}-crop-${i + 1}.png`, c.split(',').map(Number));
else if (look) await shot(`${name}-look.png`);
else {
  fs.writeFileSync(path.join(dir, name + '.svg'), page === 'old' && !o.page && !mod.page ? svg : placed(svg)); say(name + '.svg');
  const r = record((Pen) => make(Pen), { scale: Math.min(1, 900 / h), time: { start: .1, ink: 3, text: 1.4, paint: 2, washDur: .6 } }), title = (done.title === 'plant' ? name : done.title).replace(/[<&]/g, '');
  const ev = r.ev.map((e) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(4) : Array.isArray(v) ? v.map((n) => +n.toFixed(1)) : v])));
  const bg = page === 'none' || page === 'white' ? '#fff' : page === 'old' ? '#efe3c6' : page.page ?? page;
  fs.writeFileSync(path.join(dir, name + '.html'), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>html{background:${bg}}body{margin:0;height:100vh;display:grid;place-items:center;cursor:pointer}svg{display:block;max-width:100vw;height:auto;max-height:100vh;width:auto;isolation:isolate}</style>
<div id="plant">${placed(r.svg)}</div>
<script type="module">
const ev = ${JSON.stringify(ev)}, duration = ${r.duration.toFixed(3)};
${player.toString().replace(/^export /, '')}
const seek = player(document.querySelector('#plant'), ev); let raf = 0;
const play = () => { cancelAnimationFrame(raf); let t0; const tick = (now) => { t0 ??= now; const t = (now - t0) / 1000; seek(t < duration ? t : Infinity); if (t < duration) raf = requestAnimationFrame(tick); }; seek(0); raf = requestAnimationFrame(tick); };
matchMedia('(prefers-reduced-motion: reduce)').matches ? seek(Infinity) : play();
onclick = play; // click to draw it again
</script></html>
`); say(name + '.html');
  await shot(name + '.png');
}
