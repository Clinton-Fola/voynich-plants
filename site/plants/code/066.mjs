// Tarrywort (invented).
//   roots      a tortoise: its high plated shell is the tuber, its feet and tail run out into rootlets
//   stem       three stout stems, ringed, from a collar at the top of the shell
//   leaves     each one a single plate of shell: six blunt corners, growth rings inside one another, ribs to the corners
//   flower     held between two halves of a shell; frilled blue petals and a gold tongue peer out sideways
//   buds       the two halves shut tight, a little blue showing
//   colours    ochre and brown shell, dull green, deep blue, a little red
//   strange    the plant is slow: it sits on a tortoise
import { Sheet, C, tube, root, blob, form, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], P = Math.PI;
const frame = (p, a, L, flip = 1) => (x, y) => [p[0] + L * (Math.cos(a) * x - Math.sin(a) * y * flip), p[1] + L * (Math.sin(a) * x + Math.cos(a) * y * flip)];
const SKIN = mix(C.olive, C.tan, .45), SHELL = '#a9732f', PLATE = '#c99a45', STEM = mix(C.sap, C.olive, .4), BLUE = '#3a5a8c', GOLD = '#d8a637', RED = '#ab4230';
const LG = [mix(C.sap, C.olive, .2), mix(C.sapDeep, C.olive, .15), mix(C.teal, C.sap, .5)];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 66, title: 'Tarrywort' });
  const rootlets = (p, a, n, len, spread) => { for (let i = 0; i < n; i++) { const b = a + ((i + .5) / n - .5) * spread, l = len * s.rand(.75, 1.1); const r = s.part(root([p, go(p, b, l * .4), go(go(p, b, l * .4), b + s.rand(-.5, .5), l * .6)], 9, 1), SKIN, { w: 1.1 }); const q = along(r.spine, .5); s.line(spline([q.p, go(q.p, q.a + .7, 12), go(q.p, q.a + .9, 26)], false, 2), { w: .8, noBreak: true }); } };
  const scales = (f, list) => { for (const [x, y, k] of list) s.line(spline([f(x - k, y), f(x, y + k * 1.1), f(x + k, y)], false, 1), { w: .8, noBreak: true }); };

  // ---- the tortoise: tail, far legs, near legs, neck and head, then the shell over them
  s.reseed(1);
  const tail = s.part(root([[706, 1190], [766, 1206], [826, 1190], [872, 1212], [916, 1196]], 28, 1.5), SKIN, { w: 1.5 }); s.hatch(tail.spine, 7, { w: .7, gap: 7 }); for (const t of [.45, .62, .78]) { const q = along(tail.spine, t); s.line(spline([q.p, go(q.p, q.a + .8, 16), go(q.p, q.a + 1, 34)], false, 2), { w: .9, noBreak: true }); }
  const leg = (x, y, dx, h, w, color) => {
    rootlets([x + dx, y + h - 6], P / 2 + dx * .006, 5, 88, 1.7);
    s.part(spline([[x - w * .5, y], [x + dx * .5 - w * .52, y + h * .5], [x + dx - w * .62, y + h * .92], [x + dx - w * .3, y + h * 1.04], [x + dx + w * .3, y + h * 1.04], [x + dx + w * .62, y + h * .9], [x + dx * .5 + w * .5, y + h * .5], [x + w * .55, y]], true, 2), color, { w: 1.8, paint: { angle: P / 2 } });
    for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) { const cy = y + h * (.42 + r * .14), cx = x + dx * (.42 + r * .14) + c * w * .3 + (r % 2 ? w * .12 : 0); s.line(spline([[cx - 7, cy], [cx, cy + 8], [cx + 7, cy]], false, 1), { w: .9, noBreak: true }); }
    for (const c of [-.36, 0, .36]) s.part(blob([x + dx + c * w, y + h * 1.0], 8, 9, { seed: 3 }), '#e3cf9f', { w: 1.1 });
  };
  leg(425, 1160, -14, 76, 62, shade(SKIN, -.2)); leg(610, 1160, 14, 76, 62, shade(SKIN, -.2));
  leg(338, 1140, -36, 104, 78, SKIN); leg(684, 1140, 26, 104, 78, SKIN);
  const neck = spline([[330, 1080], [262, 1044], [214, 1000], [196, 962], [158, 948], [118, 958], [92, 984], [88, 1008], [106, 1020], [140, 1024], [168, 1040], [204, 1092], [262, 1140], [330, 1160]], true, 2);
  s.part(neck, SKIN, { w: 1.9, paint: { angle: .6, wet: .6 } });
  for (const [a, b, c] of [[[222, 1008], [204, 1030], [184, 1054]], [[246, 1030], [226, 1056], [206, 1086]], [[274, 1050], [254, 1082], [238, 1116]], [[302, 1066], [284, 1104], [272, 1138]]]) s.line(spline([a, b, c], false, 2), { w: 1.1, noBreak: true });
  s.line(spline([[90, 1002], [112, 1000], [140, 1002], [152, 994]], false, 2), { w: 1.5, noBreak: true });
  s.part(blob([136, 974], 11, 10, { seed: 2 }), '#efdfb4', { w: 1.4, paper: '#fbf5e2' }); s.dots([[134, 975]], { r: 4.4, op: 1 }); s.line(spline([[120, 966], [136, 957], [152, 966]], false, 2), { w: 1.3, noBreak: true }); s.dots([[97, 985]], { r: 1.7, op: 1 });
  scales((x, y) => [x, y], [[176, 976, 6], [188, 1000, 6], [170, 1012, 6], [208, 1070, 6], [234, 1096, 6], [240, 1062, 6], [266, 1110, 6], [272, 1076, 6]]);

  // shell: a dome, a rim of small plates, big plates with rings
  const C0 = [512, 1158], RX = 222, RY = 196, dome = (u, k) => [C0[0] + Math.cos(P + u * P) * RX * k, C0[1] + Math.sin(P + u * P) * RY * k * (1 + .05 * Math.sin(u * 9))];
  const arc = []; for (let i = 0; i <= 24; i++) arc.push(dome(i / 24, 1)); 
  s.part(spline([...arc, [706, 1184], [512, 1196], [318, 1184]], true, 2), SHELL, { w: 2.2, paint: { angle: 0, wet: .6 } });
  const plate = (pts, color) => {
    const c = pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length], [0, 0]), sc = (k, j = 0) => spline(pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], f = (t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; return [f(.12), f(.5), f(.88)]; }).map((p) => [c[0] + (p[0] - c[0]) * k + s.rand(-j, j), c[1] + (p[1] - c[1]) * k + s.rand(-j, j)]), true, 2);
    s.part(sc(.93), color, { w: 1.6, paint: { wet: .5 } }); s.outline(sc(.74, 1), { w: .8 }); s.outline(sc(.56, 1), { w: .8 }); s.paint(sc(.4, 1), shade(SHELL, -.38), { wet: .4, wander: 1.4 }); s.outline(sc(.4, 1), { w: 1 });
    for (const p of pts) s.line([[lerp(c[0], p[0], .44), lerp(c[1], p[1], .44)], [lerp(c[0], p[0], .86), lerp(c[1], p[1], .86)]], { w: .7, noBreak: true });
  };
  const D = (u, k) => dome(u, k);
  plate([D(.30, .97), D(.42, .98), D(.58, .98), D(.70, .97), D(.64, .66), D(.5, .6), D(.36, .66)], PLATE);
  plate([D(.075, .96), D(.17, .97), D(.29, .97), D(.35, .65), D(.2, .52), D(.07, .6)], shade(PLATE, -.1)); plate([D(.925, .96), D(.83, .97), D(.71, .97), D(.65, .65), D(.8, .52), D(.93, .6)], shade(PLATE, -.08));
  plate([D(.22, .51), D(.355, .63), D(.49, .58), [512, 1136], [400, 1140]], mix(PLATE, RED, .16)); plate([D(.78, .51), D(.645, .63), D(.51, .58), [520, 1136], [630, 1140]], mix(PLATE, RED, .12));
  for (let i = 0; i < 11; i++) { const x0 = 302 + i * 38.4, y = 1160 + 16 * Math.sin((i + .5) / 11 * P); s.part(spline([[x0 + 1, y - 18], [x0 + 19, y - 20], [x0 + 38, y - 18], [x0 + 38, y + 14], [x0 + 19, y + 25], [x0 + 1, y + 14]], true, 2), i % 2 ? PLATE : mix(PLATE, SHELL, .6), { w: 1.4 }); s.line([[x0 + 11, y - 9], [x0 + 19, y + 12]], { w: .8, noBreak: true }); s.line([[x0 + 27, y - 9], [x0 + 19, y + 12]], { w: .8, noBreak: true }); }

  // ---- stems
  const J = [512, 974];
  const ST = { m: tube([J, [500, 820], [522, 640], [500, 470], [506, 330]], 30, 15), l: tube([[500, 980], [440, 850], [372, 720], [318, 590], [262, 490]], 21, 10), r: tube([[524, 980], [596, 870], [650, 730], [716, 610], [738, 500]], 21, 10) };

  // ---- a leaf that is one plate of shell
  const HEX = [[0, 0], [.16, .27], [.5, .4], [.84, .3], [1, 0], [.86, -.3], [.5, -.4], [.16, -.26]];
  const plateLeaf = (from, a, stalk, a1, L, color, wide = 1) => {
    const j = go(go(from, a, stalk * .6), (a + a1) / 2, stalk * .4); s.part(tube([from, go(from, a, stalk * .55), j, go(j, a1, L * .09)], 10, 8), STEM, { w: 1.3 });
    const f = frame(j, a1, L), v = HEX.map(([x, y]) => [x + s.rand(-.025, .025) * (x > 0), y * wide * s.rand(.93, 1.07)]), c = [.5, 0], ring = (k) => spline(v.flatMap((p, i) => { const q = v[(i + 1) % v.length]; return [.14, .5, .86].map((t) => { const x = lerp(p[0], q[0], t), y = lerp(p[1], q[1], t), m = t === .5 ? .985 : 1; return f(c[0] + (x - c[0]) * k * m, y * k * m); }); }), true, 2);
    s.part({ outline: ring(1), mid: [f(0, 0), f(1, 0)], angle: a1 }, color, { w: 1.8, rib: false, paint: { wet: .6 } });
    s.paint(ring(.62), shade(color, -.16), { angle: a1, wander: 2 });
    for (const k of [.84, .68, .52]) s.outline(ring(k), { w: .8 });
    s.at(s.z + 1); s.paperFill(ring(.34)); s.paint(ring(.34), GOLD, { angle: a1, wet: .5, inset: .8, wander: 1.4 }); s.outline(ring(.34), { w: 1.2 }); 
    v.forEach((p) => s.line([f(c[0] + (p[0] - c[0]) * .36, p[1] * .36), f(c[0] + (p[0] - c[0]) * .92, p[1] * .92)], { w: .8, noBreak: true }));
    for (let i = 0; i < 9; i++) s.dots([f(.5 + .1 * Math.sqrt(i / 9) * Math.cos(i * 2.4), .08 * Math.sqrt(i / 9) * Math.sin(i * 2.4))], { r: 1.4 });
  };
  s.reseed(2);
  const at = (k, t) => along(ST[k].spine, t).p;
  plateLeaf(at('l', .22), P + .1, 60, P - .2, 215, LG[1], 1); plateLeaf(at('r', .2), -.2, 60, .22, 215, LG[0], 1.02);
  plateLeaf(at('l', .58), P + .2, 46, P + .1, 180, LG[2], 1); plateLeaf(at('r', .56), -.1, 46, .02, 176, LG[1], 1);
  plateLeaf(at('m', .3), P + .75, 34, P + 1.25, 128, LG[0], .95); plateLeaf(at('m', .36), -.8, 36, -1.2, 128, LG[2], .95);
  plateLeaf(at('m', .7), P + .5, 30, P + .75, 118, LG[1], .95); plateLeaf(at('m', .76), -.5, 30, -.55, 112, LG[0], 1);
  const twigs = [['r', .76, .15, -.75, 74], ['l', .74, -.1, -1, 66]].map(([k, t, a, a1, sz]) => { const p = at(k, t), e = go(go(p, a, 34), a1, 30); s.part(tube([p, go(p, a, 32), e], 8, 6), STEM, { w: 1.3 }); return [e, a1, sz]; });
  s.reseed(3);
  for (const k of ['l', 'r', 'm']) { s.part(ST[k], STEM, { w: 1.8 }); const n = k === 'm' ? 15 : 12; for (let i = 1; i < n; i++) { const q = along(ST[k].spine, i / n), w = lerp(k === 'm' ? 15 : 10, k === 'm' ? 7 : 5, i / n); s.line(spline([go(q.p, q.a + P / 2, w), go(q.p, q.a, 5), go(q.p, q.a - P / 2, w)], false, 1), { w: 1, noBreak: true }); } }
  s.part(blob([512, 978], 46, 17, { lumps: 6, seed: 8 }), mix(SHELL, C.olive, .4), { w: 1.7 }); s.hatch([[482, 980], [512, 977], [542, 980]], 8, { w: .8, gap: 7 });

  // ---- the flower between its two half shells. a: the way it looks, k: size, gape: how far it opens
  const half = (f, side, gape, color, k) => {
    const h = (x, y) => { const g = side * gape, r = frame([0, 0], g, 1)(x, side * y); return f(r[0], r[1]); };
    const o = spline([h(-.04, .02), h(.02, .2), h(.2, .4), h(.48, .5), h(.78, .4), h(.98, .16), h(1.03, 0), h(.7, .04), h(.3, .04)], true, 2);
    s.part(o, color, { w: 1.8, paint: { wet: .6 } });
    for (const [x0, x1] of [[.2, .16], [.42, .4], [.66, .7], [.86, .94]]) s.line(spline([h(x0, .05), h((x0 + x1) / 2, .24), h(x1, .47 * Math.sin(P * Math.min(.93, .12 + x1 * .8)) + .02)], false, 2), { w: 1.1, noBreak: true });
    for (const [x, y] of [[.31, .24], [.55, .26], [.78, .19]]) { s.part(blob(h(x, y), .075 * k, .06 * k, { lumps: 5, seed: s.sd() }), shade(SHELL, -.3), { w: 1 }); s.outline(blob(h(x, y), .1 * k, .085 * k, { seed: s.sd() }), { w: .6 }); }
  };
  const flower = (p, a, k, gape = .55, n = 7) => {
    const f = frame(p, a, k), base = f(.12, 0);
    half(f, -1, gape, shade(PLATE, -.05), k);
    const FR = [[0, .04], [.3, .1], [.62, .2], [.84, .26], [.93, .18], [1, .1], [.95, .02], [1.02, -.08], [.93, -.16], [.85, -.25], [.6, -.19], [.3, -.09], [0, -.04]];
    const order = [...Array(n).keys()].sort((x, y) => Math.abs(y - (n - 1) / 2) - Math.abs(x - (n - 1) / 2));
    for (const i of order) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, b = a + u * gape * .86, L = k * s.rand(1.02, 1.16); const pf = form(FR, base, go(base, b, L), { bend: u * .1, seed: s.sd() }); s.part(pf, i % 2 ? BLUE : shade(BLUE, .22), { w: 1.5, rib: true }); const m = pf.mid; for (const d of [-.22, .22]) s.line(spline([along(m, .35).p, go(along(m, .6).p, b + P / 2 * Math.sign(d), L * .07), go(along(m, .86).p, b + P / 2 * Math.sign(d), L * .11)], false, 2), { w: .7, noBreak: true }); }
    s.part(tube([base, f(.55, .02), f(.95, -.05), f(1.2, .03), f(1.34, -.03)], k * .085, k * .05), GOLD, { w: 1.4 }); s.part(blob(f(1.36, -.03), k * .045, k * .045, { seed: 9 }), RED, { w: 1 }); for (let i = 0; i < 6; i++) { const u = i * 2.4, q = f(1.36, -.03); s.part(blob(go(q, u, k * .05), k * .032, k * .032, { seed: i }), RED, { w: 1 }); }
    half(f, 1, gape, PLATE, k);
    s.part(blob(f(0, 0), k * .13, k * .1, { lumps: 5, seed: 6 }), STEM, { w: 1.5 });
  };
  const bud = (p, a, k) => { const f = frame(p, a, k); for (const b of [-.12, .1]) s.part(form([[0, .05], [.5, .13], [.9, .12], [1, 0], [.88, -.12], [.5, -.12], [0, -.05]], f(.2, 0), go(f(.2, 0), a + b, k * .98), { seed: s.sd() }), BLUE, { w: 1.2 }); half(f, -1, .07, shade(PLATE, -.05), k); half(f, 1, .07, PLATE, k); s.part(blob(p, k * .13, k * .11, { lumps: 5, seed: 6 }), STEM, { w: 1.3 }); };
  s.reseed(4);
  flower(at('m', 1), -P / 2 + .1, 190, .62, 7);
  flower(at('l', 1), -P / 2 - .62, 128, .5, 5);
  flower(at('r', 1), -P / 2 + .5, 124, .3, 3);
  for (const [e, a1, sz] of twigs) bud(e, a1, sz);
  return s;
};
