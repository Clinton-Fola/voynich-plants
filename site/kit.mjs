import { Sheet } from '../src/brush.mjs';
import { drawIn, begin, end, player, Rec } from '../src/animate.mjs';
import { bellstalk } from '../examples/bellstalk.mjs';
import { plate } from '../examples/foxglove.mjs';
export { Sheet, drawIn, begin, end, player, Rec };
export const VIEW = { bellstalk: [70, 165, 412, 1335], foxglove: [110, 200, 770, 1640], bloom: [150, 172, 258, 214] };
const OF = { bellstalk: 'b', bloom: 'b' };
export const sheet = (id, o = {}) => (OF[id] ? bellstalk : plate)(o);
const ink = (scale) => Math.max(.85, Math.min(2.6, 1.5 / (1.9 * scale)));
export const text = (id, { scale = 1, Cls, view = VIEW[id] } = {}) => sheet(id, { Cls, inkK: ink(scale), q: 1.1 }).svg({ viewBox: view.join(' ') }).replace(/^<svg /, id === 'foxglove' ? '<svg style="clip-path:polygon(0 0,82% 0,82% 22%,100% 22%,100% 100%,0 100%)" ' : '<svg ');
// live drawing
export const draw = (el, id, o = {}) => { const view = o.view ?? VIEW[id], scale = (el.clientHeight || 600) / view[3]; return drawIn(el, (Pen) => text(id, { scale, Cls: Pen, view }), { scale, ...o }); };
// finished drawing, as an image the browser can cache
export const url = (svg) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
export const still = (id, o) => url(text(id, o));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
