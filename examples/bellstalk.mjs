// Bellstalk: an imaginary plant, in the manner of the Voynich manuscript. Included to read and learn from.
// Copyright (c) 2026 Clinton. All rights reserved: this file and the plant it draws are NOT under the MIT licence (see ARTWORK.md).
import { Sheet, spline, resample, along, lerp, offset } from '../src/brush.mjs';
import { tube, scallop, blob, root, form, PADDLE } from '../src/shapes.mjs';
import { C } from '../src/palette.mjs';
import { paper, nest } from '../src/page.mjs';

const ext = (o, x, y0) => o.bottom ? [[x + 4, o.bottom], [x - 5, (o.bottom + y0) / 2]] : [];
const nearestY = (spine, y) => spine.reduce((b, p) => Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b, spine[0]);
const fullLeaf = (S, lf, col, o = {}) => {
  S.paperFill(lf.outline);
  S.paint(lf.outline, col, { angle: lf.angle + (o.streakTilt ?? 0), ...o.paint });
  S.outline(lf.outline, o.ink);
  if (o.rib !== false) S.line(lf.mid.slice(2, Math.round(lf.mid.length * (o.ribTo ?? .72))), { w: 1.15, taperOut: 12, noBreak: true });
};

// a tall flowering stalk: big spoon leaves climbing a painted stalk to an indigo bell on a beaded crown
export function bellstalk(o = {}) {
  const S = new (o.Cls ?? Sheet)({ w: 560, h: 1500, seed: 11, title: 'Bellstalk', inkK: o.inkK, q: o.q });
  S.headY = 180;
  const st = tube([...ext(o, 280, 1320), [280, 1320], [272, 1150], [287, 960], [270, 780], [283, 600], [276, 470], [279, 372]], 19, 11);

  // root: a squat bulb, hatched, with rootlets that splay and curl
  if (o.root !== false) {
  const rootlets = [
    [[250, 1372], [222, 1400], [208, 1436], [180, 1462], [160, 1460]],
    [[268, 1384], [258, 1424], [262, 1462], [250, 1490]],
    [[292, 1384], [306, 1420], [330, 1446], [338, 1476]],
    [[312, 1366], [344, 1384], [380, 1388], [404, 1410]],
  ].map((p, i) => root(p, 13 - i, 1.2));
  rootlets.forEach((r) => { S.paperFill(r.outline); S.paint(r.outline, C.tan, { angle: along(r.spine, .5).a, inset: .6, wander: 1.6 }); S.outline(r.outline, { w: 1.7 }); S.hatch(r.spine.slice(0, -10), r.half(0) * .6, { color: '#8a4a2a', w: .8, gap: 6 }); });
  const bulb = blob([282, 1345], 50, 40, { seed: 5, squash: .16 });
  S.paperFill(bulb); S.paint(bulb, C.rust, { angle: -1.2, inset: 2.5 }); S.outline(bulb);
  for (let k = 0; k < 6; k++) { const x = 246 + k * 14; S.hatch([[x, 1316], [x + (k - 2.5) * 5, 1345], [x + (k - 2.5) * 3, 1374]], 3, { color: '#6e321c', w: .85, len: .8, gap: 5, skip: .35 }); }
  }

  // the stalk, green laid down one side, the other left as bare vellum
  S.paperFill(st.poly);
  S.paint([...st.left, ...offset(st.spine, -2).reverse()], C.sap, { angle: -Math.PI / 2, inset: .6, wander: 1.8, dry: 2 });
  S.line(st.left, { breakEvery: 260 }); S.line(st.right, { breakEvery: 240 });

  // spoon leaves, alternate, drooping; the lower ones big and heavy
  S.at(1);
  const leaves = [[1190, 1, 205, 1], [1085, -1, 200, 1.05], [965, 1, 188, .95], [850, -1, 172, 1], [730, 1, 150, .95], [625, -1, 128, .9], [535, 1, 104, .9], [470, -1, 80, .85]];
  leaves.forEach(([y, side, L, wide], i) => {
    const b = nearestY(st.spine, y), base = [b[0] + side * 7, b[1]];
    const ang = -Math.PI / 2 + side * (1.02 - i * .06 + S.rand(-.1, .1));
    const tip = [base[0] + Math.cos(ang) * L, base[1] + Math.sin(ang) * L];
    const lf = form(PADDLE, base, tip, { wide: wide + S.rand(-.08, .08), bend: side * S.rand(.06, .12), curl: side * .08, seed: S.sd(), jit: .025, flip: S.r() < .5 });
    fullLeaf(S, lf, [C.sap, C.teal, C.sap, C.sapDeep][i % 4], { ribTo: .55 });
  });

  // side buds on thin stalks
  const buds = [[[278, 470], [248, 440], [222, 428], [204, 404]], [[279, 500], [310, 474], [338, 462], [356, 438]]];
  buds.forEach((b, i) => {
    const t = tube(b, 7, 5); S.paperFill(t.poly); S.line(t.left, { w: 1.6, noBreak: true }); S.line(t.right, { w: 1.6, noBreak: true });
    const e = b[3], a = Math.atan2(b[3][1] - b[2][1], b[3][0] - b[2][0]);
    const c = [e[0] + Math.cos(a) * 22, e[1] + Math.sin(a) * 22];
    const rim = blob(c, 29, 18, { seed: 42 + i, rotA: a }), pod = blob(c, 23, 12.5, { seed: 40 + i, rotA: a });
    S.paperFill(rim, { fill: '#efe0bd' }); S.paint(rim, C.ochre, { inset: 3, wander: 1.5, angle: a, streak: .6 });
    S.line(scallop(resample(rim, 2, true).concat([rim[0]]), 2.8), { w: 1.2, noBreak: true });
    S.paperFill(pod); S.paint(pod, C.indigo, { angle: a, inset: -.5, wander: 1.8 }); S.outline(pod, { w: 1.8 });
  });

  S.at(2);
  // the bloom: a fan crown behind, an indigo bell with flared, curled lips, stamens with red knobs
  const crownPts = [[196, 318], [178, 268], [196, 224], [232, 196], [279, 184], [326, 196], [362, 224], [380, 268], [362, 318]];
  const crown = spline([...crownPts, [279, 330]], true, 2);
  S.paperFill(crown, { fill: '#efe0bd' }); S.paint(crown, C.ochre, { angle: -1.4, inset: 4, wander: 2.5, streak: .7 });
  S.line(scallop(resample(spline(crownPts, false, 2), 2), 3.4), { w: 1.4, breakEvery: 140 });
  [-.9, -.45, 0, .45, .9].forEach((d) => { const a = -Math.PI / 2 + d; S.line([[279 + Math.cos(a) * 60, 300 + Math.sin(a) * 60], [279 + Math.cos(a) * 98, 300 + Math.sin(a) * 98]], { w: 1, noBreak: true }); });
  [[-0.5, 70], [-0.17, 84], [0.17, 84], [0.5, 70]].forEach(([d, l], i) => {
    const a = -Math.PI / 2 + d, s0 = [279 + d * 26, 250], e = [s0[0] + Math.cos(a) * l * .62, s0[1] + Math.sin(a) * l * .62];
    S.line(spline([s0, [lerp(s0[0], e[0], .5) + d * 7, lerp(s0[1], e[1], .5)], e], false, 1), { w: 1.1, noBreak: true });
    const knob = blob(e, 5.5, 5, { seed: 60 + i, n: 24 }); S.paperFill(knob); S.paint(knob, C.red, { inset: -.4, wander: .6, streak: .4, dry: 0 }); S.outline(knob, { w: 1.3 });
  });
  S.at(3);
  const bell = spline([[254, 362], [226, 330], [184, 296], [160, 270], [170, 262], [196, 270], [226, 282], [236, 248], [252, 220], [279, 208], [306, 220], [322, 248], [332, 282], [362, 270], [388, 262], [398, 270], [374, 296], [332, 330], [304, 362], [279, 372]], true, 2);
  S.paperFill(bell); S.paint(bell, C.indigo, { angle: -1.57, inset: -.8, wander: 3, pool: 1.6, wet: .6 }); S.outline(bell);
  S.line([[262, 356], [256, 310], [264, 262]], { w: 1.1, noBreak: true }); S.line([[296, 356], [302, 310], [294, 262]], { w: 1.1, noBreak: true });
  const sep = [
    form(PADDLE, [272, 376], [206, 352], { wide: 1.1, bend: .1, seed: 71, flip: true }),
    form(PADDLE, [286, 376], [352, 352], { wide: 1.1, bend: -.1, seed: 72 }),
    form(PADDLE, [279, 384], [279, 334], { wide: 1, seed: 73 }),
  ];
  S.at(4);
  sep.forEach((lf) => fullLeaf(S, lf, C.sapDeep, { rib: false }));
  return S;
}

// the plant on its page
export const W = 1160, H = 1640;
const PAGE = { X0: -300, Y0: 0, FW: W, FH: H, seed: 11 };
export function svg({ inkK = 1, q = 1, width = W, height = H, Cls = Sheet } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${PAGE.X0} ${PAGE.Y0} ${W} ${H}" width="${width}" height="${height}"><title>Bellstalk</title>
${paper(PAGE, 'bs')}
${nest(bellstalk({ inkK, q, Cls }), PAGE)}
<text x="${PAGE.X0 + W / 2}" y="${H - 44}" font-size="36" fill="#4d3523" font-family="Gabriela, Georgia, serif" text-anchor="middle">Bellstalk</text>
</svg>`;
}
