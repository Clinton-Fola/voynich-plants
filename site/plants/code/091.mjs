// Honeysuckle, woodbine (Lonicera periclymenum)
//   roots   woody crown with a spray of fibrous roots
//   stem    woody, thin, two stems twining round each other; young shoots flushed purple
//   leaves  opposite pairs, oval, smooth edge, pointed, pale midrib; the topmost pairs stalkless
//   flower  long narrow trumpets in a whorled head at the shoot tip, each split into a broad four-lobed upper lip
//           that rolls back and one narrow strap of a lower lip; five long stamens and a longer style stick out
//   buds    slim clubs, curved, crimson, standing in the middle of the head
//   berries red, glossy, in a tight cluster
//   known by the wheel of two-lipped trumpets, the crimson club buds, the twining stems
import { Sheet, C, tube, root, blob, form, spline, along, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const ROSE = '#b0484a', CREAM = '#f0d48f', GREEN = mix(C.sap, C.olive, .25), TEAL = mix(C.teal, C.sap, .4), PALE = mix(C.sap, '#d5cfa9', .4), WOOD = mix(C.tan, C.rust, .35), SHOOT = mix(C.sap, ROSE, .45), BERRY = '#b8321f';
const OVAL = [[0, .02], [.1, .1], [.28, .26], [.5, .31], [.74, .2], [.9, .07], [1, 0], [.9, -.1], [.72, -.24], [.48, -.3], [.25, -.24], [.08, -.09], [0, -.02]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 91, title: 'Honeysuckle' });

  const oval = (p, a, L, color, { wide = 1, bend = 0, stalk = 14, roll = 0 } = {}) => {
    const b = go(p, a, stalk), t = go(b, a, L);
    if (stalk > 3) s.part(tube([p, go(p, a, stalk + 8)], 5, 4), SHOOT, { w: 1.1 });
    const lf = s.part(form(OVAL, b, t, { wide: wide * .92, bend, seed: s.sd() }), color, { w: 1.6, paint: { wet: .4 } });
    for (let i = 1; i <= 6; i++) for (const side of [-1, 1]) {
      const u = .06 + i / 7.6, at = along(lf.mid, u), l = L * .27 * wide * Math.sin(Math.PI * Math.min(.93, u + .06)), h = at.a + side * .95;
      s.line(spline([at.p, go(at.p, h, l * .55), go(go(at.p, h, l * .55), h - side * .45, l * .5)], false, 2), { w: .7, noBreak: true });
    }
    if (roll) { // an edge turned over, showing the grey underside
      const e = []; for (let i = 0; i <= 6; i++) { const u = .3 + i * .09, at = along(lf.mid, u); e.push(go(at.p, at.a + roll * Math.PI / 2, L * .29 * wide * Math.sin(Math.PI * (u * .85 + .1)))); }
      const inn = e.map((q, i) => go(q, a - roll * Math.PI / 2, 15 * Math.sin(Math.PI * i / 6))).reverse();
      s.part(spline([...e, ...inn.slice(1, -1)], true, 2), PALE, { w: 1.2, rib: false });
    }
  };

  // one open trumpet from p, heading a. up = the side the broad lip is on (+1 or -1)
  const trumpet = (p, a, L, up, turn = .3) => {
    const sp = spline([p, go(p, a, L * .3), go(go(p, a, L * .3), a + turn * .5 * up, L * .3)], false, 2), m = along(sp, .999), T = m.p, h = a + turn * .5 * up;
    const at = (x, y) => go(go(T, h, x * L), h + up * Math.PI / 2, y * L);
    // lower lip: one strap, curling back under
    s.part(spline([at(-.06, -.05), at(.12, -.1), at(.24, -.19), at(.27, -.31), at(.2, -.38), at(.17, -.33), at(.18, -.26), at(.1, -.16), at(-.04, .02)], true, 2), shade(CREAM, .12), { w: 1.3, rib: false, paint: { angle: h - .8 * up } });
    s.line(spline([at(.02, -.05), at(.17, -.15), at(.225, -.27), at(.19, -.35)], false, 2), { w: .6, noBreak: true });
    // upper lip: broad, rolling back, four rounded lobes at the end
    s.part(spline([at(-.06, -.03), at(.1, -.02), at(.25, .06), at(.36, .16), at(.4, .23), at(.36, .27), at(.33, .25), at(.35, .33), at(.29, .37), at(.25, .32), at(.25, .4), at(.18, .43), at(.15, .36), at(.13, .41), at(.06, .39), at(.06, .28), at(.03, .15), at(-.06, .06)], true, 1.5), CREAM, { w: 1.4, rib: false, paint: { angle: h + .7 * up, wet: .4 } });
    for (const [x, y] of [[.3, .2], [.25, .27], [.17, .33], [.09, .32]]) s.line(spline([at(.03, .03), at(x * .6, y * .42), at(x, y)], false, 2), { w: .6, noBreak: true });
    // tube
    const n = sp.length, L1 = [], R1 = []; for (let i = 0; i <= 6; i++) { const q = along(sp, Math.min(.999, i / 6)), w = L * (.022 + .036 * (i / 6) ** 1.6); L1.push(go(q.p, q.a - Math.PI / 2, w)); R1.push(go(q.p, q.a + Math.PI / 2, w)); }
    s.part(spline([...L1, at(.05, 0), ...R1.reverse()], true, 2), ROSE, { w: 1.4, rib: false, paint: { angle: a, wet: .5, dry: 1.4 } });
    s.line(sp.slice(4, Math.floor(n * .85)), { w: .6, noBreak: true });
    // stamens and style
    s.at(s.z + 1);
    for (let i = 0; i < 5; i++) { const y = (i - 2) * .06 + .03, e = at(.42 + s.rand(-.04, .05), y * 1.5 + s.rand(-.01, .01)); s.line(spline([at(.03, 0), at(.22, y * .5), e], false, 2), { w: .9, noBreak: true, wob: .3 }); s.at(s.z + 1); s.part(blob(e, 6.5, 2.8, { rotA: h + up * (.9 + s.rand(-.3, .3)), seed: s.sd() }), C.ochre, { w: 1, rib: false }); }
    const e = at(.58, .0); s.line(spline([at(.03, 0), at(.3, -.03), e], false, 2), { w: 1, noBreak: true, wob: .3 }); s.part(blob(e, 4, 4, { seed: 3 }), GREEN, { w: 1 });
  };
  // club bud
  const club = (p, a, L, turn, color = ROSE) => {
    const sp = spline([p, go(p, a, L * .5), go(go(p, a, L * .5), a + turn, L * .5)], false, 2), l = [], r = [];
    [.02, .022, .028, .045, .062, .05].forEach((w, i) => { const q = along(sp, Math.min(.999, i / 5.2)); l.push(go(q.p, q.a - Math.PI / 2, w * L * 1.1)); r.push(go(q.p, q.a + Math.PI / 2, w * L * 1.1)); });
    s.part(spline([...l, sp.at(-1), ...r.reverse()], true, 2), color, { w: 1.3, rib: false, paint: { angle: a, wet: .5 } });
    s.line(sp.slice(Math.floor(sp.length * .3), -4), { w: .6, noBreak: true });
  };
  const head = (c, dir, L, open, buds) => {
    for (const [d, k, up, t] of open) trumpet(go(c, dir + d, 8), dir + d, L * k, up, t);
    for (const [d, k, t] of buds) club(go(c, dir + d, 4), dir + d, L * k, t);
    for (let i = 0; i < 9; i++) { const d = (i / 8 - .5) * 4.2; s.part(blob(go(c, dir + d, 13 - (i % 2) * 4), 9, 7, { seed: s.sd(), rotA: dir + d }), PALE, { w: 1.1 }); }
    s.part(blob(c, 12, 11, { seed: s.sd() }), GREEN, { w: 1.2 });
  };

  // ---- roots
  s.reseed(4);
  for (const [x, y, b] of [[250, 1300, 20], [320, 1345, -10], [395, 1330, 16], [440, 1372, 0], [505, 1350, -14], [555, 1376, 10], [620, 1338, -16], [690, 1340, 14], [760, 1290, -20]]) {
    const r = s.part(root([[505 + (x - 505) * .12, 1205], [505 + (x - 505) * .45, 1245 + b], [505 + (x - 505) * .8, y - 40 - b], [x, y]], 15, 1.2), C.tan, { w: 1.2 }); s.hatch(r.spine.slice(0, -20), 4, { w: .6, gap: 7 });
    const q = along(r.spine, .6); s.line(spline([q.p, go(q.p, q.a + .7, 26), go(q.p, q.a + .4, 50)], false, 2), { w: 1, noBreak: true });
  }

  // ---- two stems twining, paths worked out first
  const mid = (y) => 505 + 22 * Math.sin((1200 - y) / 260), wave = (y, ph) => [mid(y) + Math.cos((1210 - y) / 74 + ph) * 25 * Math.min(1, (y - 470) / 180), y];
  const ys = []; for (let y = 1205; y >= 560; y -= 24) ys.push(y);
  const A = tube([...ys.map((y) => wave(y, 0)), [522, 450], [508, 318]], 21, 8), B = tube([...ys.map((y) => wave(y, Math.PI)), [590, 545], [690, 560], [775, 525], [800, 470]], 19, 7);

  // side shoots
  const pA = (t) => along(A.spine, t), pB = (t) => along(B.spine, t);
  const left = tube([pB(.6).p, [410, 755], [300, 720], [222, 640], [212, 560]], 11, 6);
  const low = tube([pB(.26).p, [600, 985], [700, 972], [790, 905], [812, 868]], 10, 6);
  const curl = tube([pA(.2).p, [420, 1085], [330, 1110], [262, 1080]], 9, 4);

  // ---- leaves, in opposite pairs
  s.reseed(21);
  const pair = (sp, t, L, o1, o2, c1 = GREEN, c2 = TEAL, x1 = {}, x2 = {}) => { const q = along(sp, t); oval(q.p, q.a + o1, L, c1, { bend: .05, ...x1 }); oval(q.p, q.a - o2, L * .92, c2, { bend: -.05, ...x2 }); };
  pair(A.spine, .3, 165, 1.5, 1.35, TEAL, GREEN, { wide: 1.05 }, { roll: 1 });
  pair(A.spine, .66, 150, 1.25, 1.1, GREEN, PALE, { bend: .1 });
  pair(A.spine, .84, 118, 1.35, 1.35, TEAL, GREEN, { wide: 1.15 });
  pair(left.spine, .4, 128, 1.3, 1.5, GREEN, TEAL, {}, { bend: .09 });
  pair(left.spine, .76, 100, 1.4, 1.3, PALE, GREEN, { wide: 1.15 }, { wide: 1.15 });
  pair(low.spine, .42, 125, 1.25, 1.2, TEAL, GREEN, { roll: 1 });
  pair(low.spine, .8, 96, 1.4, 1.4, GREEN, PALE, { wide: 1.15 }, { wide: 1.1 });
  pair(curl.spine, .5, 112, 1.2, 1.2, GREEN, TEAL);
  pair(curl.spine, .97, 80, .75, .6, PALE, GREEN);
  pair(B.spine, .8, 108, 1.4, 1.2, GREEN, TEAL, { wide: 1.1 });

  // ---- stems over the leaf bases
  for (const t of [curl, low, left]) { s.part(t, SHOOT, { w: 1.4 }); s.hatch(t.spine, 3, { w: .5, gap: 10 }); }
  s.part(A, WOOD, { w: 1.6 }); s.hatch(A.spine, 6, { w: .7, gap: 8, len: 1.2 });
  s.part(B, mix(WOOD, C.olive, .35), { w: 1.6 }); s.hatch(B.spine, 6, { w: .7, gap: 8, len: 1.2 });
  // at every second crossing the first stem comes back over the second
  { let k = 0; for (let n = 0; n < 9; n++) { const y = 1210 - 74 * (Math.PI / 2 + n * Math.PI); if (y < 585) break; if (k++ % 2) continue;
    const i0 = A.spine.findIndex((q) => q[1] < y + 40), i1 = A.spine.findIndex((q) => q[1] < y - 40), l = A.left.slice(i0, i1), r = A.right.slice(i0, i1), o = [...l, ...[...r].reverse()];
    s.at(s.z + 1); s.paperFill(o); s.paint(o, WOOD, { angle: UP, inset: 0, wander: .5, shift: [0, 0], wet: .1 }); s.at(s.z + 1); s.line(l, { w: 1.6, noBreak: true }); s.line(r, { w: 1.6, noBreak: true }); for (const i of [i0, i1 - 1]) { const l = A.left[i], r = A.right[i], m = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2 + 3]; for (const d of [-2.5, 2.5]) s.line(spline([[l[0], l[1] + d], [m[0], m[1] + d], [r[0], r[1] + d]], false, 2), { w: 1.7, noBreak: true }); } s.hatch(A.spine.slice(i0 + 2, i1 - 2), 6, { w: .7, gap: 8, len: 1.2 }); } }
  s.part(blob([505, 1212], 46, 21, { seed: 6, lumps: 6, lumpAmp: .1 }), WOOD, { w: 1.6 }); s.hatch([[470, 1212], [505, 1207], [540, 1213]], 9, { w: .8, gap: 7 });

  // ---- flower heads
  s.reseed(50);
  const end = (t) => ({ p: t.spine.at(-1), a: along(t.spine, .97).a });
  { const e = end(low); // berries
    const cs = [[-26, 6], [26, 4], [-14, -20], [16, -22], [-36, -18], [38, -20], [0, 2], [-24, -42], [2, -46], [28, -44], [4, -24]];
    for (const [x, y] of cs) { const c = [e.p[0] + x, e.p[1] - 14 + y]; s.part(blob(c, 15.5, 15, { seed: s.sd() }), BERRY, { w: 1.4 }); s.paint(blob([c[0] - 4, c[1] - 5], 4, 3.4, { seed: 2 }), shade(BERRY, .55), { inset: 0 }); s.dots([[c[0] + 3, c[1] - 10]], { r: 1.8 }); }
    s.part(blob([e.p[0], e.p[1] + 6], 12, 8, { seed: 3 }), GREEN, { w: 1.2 }); }
  { const e = end(left); head(e.p, UP - .1, 150, [[-1.75, .9, 1, .35], [1.8, .85, -1, .3], [-1.05, 1, 1, .3], [1.15, .98, -1, .3]], [[-.62, .85, -.3], [.66, .85, .3], [-.3, .95, -.2], [.3, .9, .25], [0, 1, .1]]); }
  { const e = end(B); head(e.p, UP + .3, 150, [[-1.7, .85, 1, .3], [1.9, .9, -1, .3], [1.25, 1, -1, .3], [-.95, .9, 1, .25], [.62, 1, -1, .25]], [[-.5, .88, -.25], [-.18, .95, -.2], [.2, .92, .2]]); }
  { const e = end(A); head(e.p, UP, 190, [[-1.95, .9, 1, .35], [2, .88, -1, .35], [-1.42, 1, 1, .3], [1.45, 1.02, -1, .3], [-.92, 1, 1, .3], [.9, 1.02, -1, .3], [-.42, 1.04, 1, .25], [.45, 1, -1, .25]], [[-.2, .8, -.2], [.2, .76, .25], [.02, .86, .1]]); }
  return s;
};
