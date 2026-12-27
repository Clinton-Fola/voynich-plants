import { Sheet } from '../src/brush.mjs';
import { drawIn, begin, end, player, Rec } from '../src/animate.mjs';
import { bellstalk } from '../examples/bellstalk.mjs';
export { Sheet, drawIn, begin, end, player, Rec };
export const VIEW = { bellstalk: [70, 165, 412, 1335], bloom: [150, 172, 258, 214] };
const ink = (scale) => Math.max(.85, Math.min(2.6, 1.5 / (1.9 * scale)));
export const text = (id, { scale = 1, Cls, view = VIEW[id] } = {}) => bellstalk({ Cls, inkK: ink(scale), q: 1.1 }).svg({ viewBox: view.join(' ') });
// finished drawing, as an image the browser can cache
export const url = (svg) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
