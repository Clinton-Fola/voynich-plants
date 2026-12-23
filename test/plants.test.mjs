import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
import * as V from '../src/index.mjs';
import poppy from '../skills/draw-voynich-plants/examples/poppy.mjs';
import { bellstalk } from '../examples/bellstalk.mjs'; import { plate } from '../examples/foxglove.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const clean = (svg) => { assert.match(svg, /^<svg /); assert.doesNotMatch(svg, /NaN|undefined|Infinity/); };

test('the plants draw, and draw the same way twice', () => {
  for (const make of [poppy, () => bellstalk(), () => plate()]) { const a = make().svg(); clean(a); assert.equal(a, make().svg()); }
});
test('every example plant draws', async () => {
  for (const n of ['hibiscus', 'sunflower', 'prickly-pear', 'tomato', 'lavender', 'strawberry', 'monstera', 'wheelwort']) clean((await import(`../examples/${n}.mjs`)).default().svg());
});
test('each part covers the one before it', () => {
  const s = new V.Sheet({ w: 100, h: 100 }); s.part(V.blob([50, 50], 20, 20), V.C.red); const z = s.z; s.part([[10, 10], [60, 20], [40, 60]], V.C.sap); assert.equal(s.z, z + 1); clean(s.svg());
});
test('a drawing can be recorded and played', () => {
  const r = V.record(poppy); clean(r.svg); assert.ok(r.ev.length > 100); assert.ok(r.duration > 1);
  for (const e of r.ev) assert.ok(Number.isFinite(e.s) && Number.isFinite(e.d) && r.svg.includes(`"ge${e.id}"`), JSON.stringify(e));
});
test('the README example works with the command, from an empty folder', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-')), code = read('README.md').match(/```js\n([\s\S]*?)```/)[1]; fs.writeFileSync(path.join(dir, 'plant.mjs'), code);
  spawnSync(process.execPath, [path.join(root, 'bin/voynich-plants.mjs'), 'plant.mjs'], { cwd: dir, env: { ...process.env } });
  clean(fs.readFileSync(path.join(dir, 'plant.svg'), 'utf8')); assert.match(fs.readFileSync(path.join(dir, 'plant.html'), 'utf8'), /function player/);
  fs.rmSync(dir, { recursive: true });
});
test('mistakes get a clear message', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-')), run = (code) => { fs.writeFileSync(path.join(dir, 'x.mjs'), code); return spawnSync(process.execPath, [path.join(root, 'bin/voynich-plants.mjs'), 'x.mjs'], { cwd: dir, encoding: 'utf8' }); };
  assert.match(run('export const a = 1;').stderr, /needs "export default/); assert.match(run('export default () => 1;').stderr, /must return the sheet/);
  assert.match(spawnSync(process.execPath, [path.join(root, 'bin/voynich-plants.mjs'), 'nope.mjs'], { cwd: dir, encoding: 'utf8' }).stderr, /There is no file/);
  fs.rmSync(dir, { recursive: true });
});
test('the skill is well formed and only mentions functions that exist', () => {
  const skill = read('skills/draw-voynich-plants/SKILL.md'), guide = read('skills/draw-voynich-plants/references/drawing.md'), front = skill.match(/^---\n([\s\S]*?)\n---/)[1];
  assert.match(front, /^name: draw-voynich-plants$/m); assert.ok(front.match(/^description: (.*)$/m)[1].length <= 1024);
  for (const m of guide.matchAll(/import \{ ([^}]+) \} from 'voynich-plants'/g)) for (const n of m[1].split(', ')) assert.ok(n in V, n);
  for (const m of guide.matchAll(/\bs\.(\w+)\(/g)) assert.ok(m[1] in V.Sheet.prototype, m[1]);
  for (const f of ['references/drawing.md', 'examples/poppy.mjs']) { assert.ok(skill.includes(f)); read('skills/draw-voynich-plants/' + f); }
});
test('the skill runs the same version as this package', () => {
  const pins = [...read('skills/draw-voynich-plants/SKILL.md').matchAll(/npx -y voynich-plants(\S*)/g)]; assert.ok(pins.length);
  for (const [, v] of pins) assert.equal(v, '@' + JSON.parse(read('package.json')).version);
});
test('a title can hold any characters', () => {
  assert.match(new V.Sheet({ w: 10, h: 10, title: 'Salt & <Pepper>' }).svg(), /<title>Salt &amp; &lt;Pepper><\/title>/);
});
