// Wild strawberry (Fragaria vesca).
//   roots      short, thick, scaly rootstock with many thin fibrous roots
//   stem       no upright stem: leaf and flower stalks rise from one crown, soft, hairy, often reddish
//   runners    long reddish threads along the ground that root and make a small new plant
//   leaves     three leaflets on a long stalk, coarsely saw-toothed, straight side veins running into the teeth
//   flower     five rounded white petals, yellow middle with about 20 stamens, five pointed sepals between the petals
//   fruit      small red cones hanging on arched stalks, seeds on the outside, sepals turned back
//   colours    dull greens, warm red, cream white, ochre, tan roots
//   recognise  three toothed leaflets, seeded red hanging fruit, runner with a baby plant
import { Sheet, C, tube, root, blob, spline, along, mix, shade } from 'voynich-plants';

const G = mix(C.sap, C.olive, .2), G2 = mix(C.teal, C.sap, .45), G3 = mix(C.sap, '#d9d3b9', .28), STALK = mix(C.olive, C.rust, .25), RUN = mix(C.rust, C.olive, .25), RED = '#b9392b';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1300, seed: 21, title: 'Strawberry' });

  const hairs = (spine, half, n, len = 8) => {
    for (let i = 1; i < n; i++) for (const side of [-1, 1]) {
      const at = along(spine, i / n + s.rand(-.01, .01)), a = at.a + side * (Math.PI / 2 + s.rand(-.3, .3)), b = go(at.p, a, half);
      s.line([b, go(b, a, len * s.rand(.7, 1.1))], { w: .6, noBreak: true, wob: .1 });
    }
  };
  const stalk = (pts, w0, w1, color = STALK, hairy = true) => {
    const t = s.part(tube(pts, w0, w1), color, { w: 1.3 });
    if (hairy) hairs(t.spine, (w0 + w1) / 4, 24);
    return t;
  };

  // one leaflet: broad egg shape with big forward-pointing teeth, a vein into each tooth
  const leaflet = (base, a, L, W, color) => {
    const at = (x, y) => go(go(base, a, x * L), a + Math.PI / 2, y * W);
    const half = (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, .9)), .7) * (1 - .08 * t);
    const N = 8, ribs = [];
    const edge = (side) => {
      const pts = [at(.08, side * .14)];
      for (let i = 0; i < N; i++) {
        const t = .2 + i * .095, k = s.rand(.92, 1.08), tipT = Math.min(t + .075, .97), h = half(tipT) * k;
        pts.push(at(t, side * half(t) * .84), at(t + .045, side * half(t + .045) * .98 * k), at(tipT, side * h * 1.04));
        if (i > 0 && i < 7) ribs.push([at(t - .13, 0), at(t - .04, side * h * .5), at(tipT - .008, side * h * .96)]);
      }
      return pts;
    };
    const outline = [base, ...edge(1), at(1.07, 0), ...edge(-1).reverse()];
    const mid = [base, at(.5, s.rand(-.04, .04)), at(1, 0)];
    s.part({ outline, mid, angle: a }, color, { w: 1.3, rib: false, paint: { inset: .8, wander: 1.6 } });
    s.line(spline([base, mid[1], at(.96, 0)], false, 2), { w: 1.1, noBreak: true });
    for (const r of ribs) s.line(spline(r, false, 2), { w: .7, noBreak: true });
  };

  // a leaf of three leaflets on a long stalk
  const trefoil = (pts, a, L, color) => {
    const t = stalk(pts, 9, 6);
    const p = t.spine.at(-1);
    for (const d of [-1.2, 0, 1.2]) s.part(tube([p, go(p, a + d, 24)], 6, 4), STALK, { w: .9 });
    leaflet(go(p, a - 1.2, 20), a - 1.42 + s.rand(-.08, .08), L * .88, L * .34, shade(color, -.08));
    leaflet(go(p, a + 1.2, 20), a + 1.38 + s.rand(-.08, .08), L * .84, L * .35, color);
    leaflet(go(p, a, 20), a + s.rand(-.08, .08), L, L * .39, color);
    s.part(blob(p, 8, 7, { seed: s.sd() }), STALK, { w: 1 });
  };

  const flower = (c, R, squash, tilt) => {
    const P = (a, r) => { const x = Math.cos(a) * r, y = Math.sin(a) * r * squash; return [c[0] + x * Math.cos(tilt) - y * Math.sin(tilt), c[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
    // sepals show between the petals
    for (let i = 0; i < 5; i++) { const a = UP + (i + .5) * Math.PI * .4; s.part(spline([P(a - .35, R * .25), P(a - .16, R * .8), P(a, R * 1.08), P(a + .16, R * .8), P(a + .35, R * .25)], true, 2), G, { w: 1.1 }); }
    for (const i of [0, 1, 4, 2, 3]) {
      const a = UP + i * Math.PI * .4 + s.rand(-.06, .06), k = s.rand(.93, 1.05);
      const o = spline([P(a, R * .08), P(a - .48, R * .5 * k), P(a - .5, R * .82 * k), P(a - .25, R * 1.02 * k), P(a, R * .97 * k), P(a + .25, R * 1.02 * k), P(a + .5, R * .82 * k), P(a + .48, R * .5 * k)], true, 2);
      s.part(o, '#ece5d0', { w: 1.3, paper: '#fbf6e8', paint: { wet: .15, streak: .25, angle: a } });
      for (let j = -2; j <= 2; j++) s.line([P(a + j * .08, R * .34), P(a + j * .15, R * s.rand(.6, .78))], { w: .5, noBreak: true, color: '#8d7f66' });
    }
    s.at(s.z + 1);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2 + s.rand(-.08, .08), e = P(a, R * s.rand(.34, .46)); s.line([P(a, R * .16), e], { w: .7, noBreak: true }); s.dots([e], { r: 3, color: '#a8741f', op: 1 }); }
    const m = blob(c, R * .2, R * .2 * squash, { seed: s.sd() }); s.part(m, C.ochre, { w: 1.2 });
    for (let i = 0; i < 16; i++) s.dots([P(i * 2.4, R * .17 * Math.sqrt(i / 16))], { r: 1.3, color: '#4a3515' });
  };

  // a hanging fruit: cone with sunken seeds, sepals turned back over the stalk
  const berry = (p, a, L, W, color) => {
    const at = (x, y) => go(go(p, a, x * L), a + Math.PI / 2, y * W);
    s.part(spline([at(0, 0), at(.03, .6), at(.18, .98), at(.45, .92), at(.75, .62), at(.95, .28), at(1.02, 0), at(.95, -.26), at(.74, -.64), at(.44, -.95), at(.17, -.96), at(.03, -.58)], true, 2), color, { w: 1.6, paint: { angle: a, wet: .5 } });
    s.paint(spline([at(.2, -.7), at(.35, -.78), at(.55, -.6), at(.45, -.45), at(.25, -.5)], true, 2), shade(color, .3), { angle: a, wet: .1 });
    [[.16, 3], [.32, 4], [.48, 4], [.64, 3], [.78, 2], [.9, 1]].forEach(([x, n], row) => {
      for (let i = 0; i < n; i++) {
        const y = n === 1 ? 0 : (i / (n - 1) - .5) * 1.5 * (1 - x * .45) + (row % 2 ? .08 : -.05), q = at(x + s.rand(-.02, .02), y);
        s.line(spline([go(q, a - 2.2, 6), go(q, a, 4), go(q, a + 2.2, 6)], false, 1), { w: .8, noBreak: true, color: '#4a140f' });
        s.dots([q], { r: 2.7, color: '#d9b45a', op: 1 });
      }
    });
    for (let i = 0; i < 7; i++) {
      const b = a + (i / 6 - .5) * 4.6 + s.rand(-.1, .1), l = W * s.rand(.75, 1.05);
      s.part(spline([go(p, b - 1.3, 9), go(p, b - .25, l * .6), go(p, b, l), go(p, b + .25, l * .6), go(p, b + 1.3, 9)], true, 2), i % 2 ? G : G2, { w: 1.1 });
    }
    s.part(blob(p, 9, 8, { seed: s.sd() }), G, { w: 1 });
  };

  const crown = [500, 1010];

  // ---- roots
  s.reseed(1);
  for (let i = 0; i < 17; i++) {
    const u = i / 16 - .5, x = 500 + u * 370 + s.rand(-14, 14), y = 1240 - Math.abs(u) * 140 + s.rand(-25, 20), p0 = [500 + u * 34, 1055 + s.rand(-8, 25)];
    const r = s.part(root([p0, [p0[0] + u * 130 + s.rand(-18, 18), (p0[1] + y) / 2 - 8], [x + s.rand(-20, 20), y]], s.rand(6, 9), .8), C.tan, { w: .9 });
    for (const t of [.35, .55, .75]) { const at = along(r.spine, t + s.rand(-.06, .06)), side = s.rand(0, 1) < .5 ? -1 : 1, q = go(at.p, at.a + side * .9, s.rand(16, 36)); s.line([at.p, q, go(q, at.a + side * .4, s.rand(8, 18))], { w: .7 }); }
  }

  // ---- runner with a young plant
  s.reseed(2);
  const run = stalk([[515, 1025], [640, 970], [760, 1000], [870, 1070], [940, 1062]], 8, 5, RUN, false);
  for (const dx of [-28, -14, 0, 13, 26]) s.line(spline([[940, 1066], [940 + dx * .8, 1100], [940 + dx * 1.5 + s.rand(-8, 8), 1135 + s.rand(-18, 24)]], false, 2), { w: 1 });
  stalk([[940, 1062], [925, 1000], [895, 955]], 5, 4);
  stalk([[942, 1062], [975, 990], [1000, 940]], 5, 4);
  const baby = (p, a, L) => { leaflet(p, a - 1.05, L * .82, L * .3, G3); leaflet(p, a + 1.05, L * .82, L * .3, G3); leaflet(p, a, L, L * .36, G3); };
  baby([895, 955], UP - .5, 68); baby([1000, 940], UP + .3, 62);
  s.part(blob([940, 1062], 14, 11, { seed: 3 }), STALK, { w: 1.2 });
  stalk([[942, 1060], [990, 1085], [1040, 1076]], 5, 2, RUN, false);

  // ---- back leaves
  s.reseed(3);
  trefoil([crown, [470, 820], [490, 660], [505, 535]], UP - .08, 180, G2);
  trefoil([crown, [395, 860], [290, 690], [255, 540]], UP - .5, 180, G);
  trefoil([crown, [590, 850], [720, 670], [810, 590]], UP + .65, 175, G3);

  // ---- flower stalks
  s.reseed(4);
  const fs = stalk([crown, [545, 760], [640, 420], [700, 250]], 10, 7);
  const f1 = along(fs.spine, .72).p, f2 = along(fs.spine, .86).p;
  stalk([f1, [f1[0] + 70, f1[1] - 70], [f1[0] + 190, f1[1] - 60]], 6, 4);
  stalk([f2, [f2[0] - 90, f2[1] - 60], [f2[0] - 130, f2[1] - 90]], 6, 4);
  flower([700, 232], 92, .82, .12);
  flower([f2[0] - 134, f2[1] - 100], 70, .66, -.4);
  // a bud: white ball sitting in a cup of pointed sepals
  { const p = [f1[0] + 190, f1[1] - 60];
    s.part(blob([p[0] + 26, p[1] - 1], 23, 21, { seed: 4, lumpAmp: .05 }), '#ece5d0', { w: 1.3, paper: '#fbf6e8' });
    s.line(spline([[p[0] + 22, p[1] - 17], [p[0] + 38, p[1] - 6], [p[0] + 36, p[1] + 14]], false, 2), { w: .8, noBreak: true });
    for (const [a, l] of [[-.9, 40], [.9, 40], [0, 27]]) s.part([go(p, a - 1.57, 7), go(p, a - .28, l * .65), go(p, a, l), go(p, a + .28, l * .65), go(p, a + 1.57, 7)], a ? G : G2, { w: 1 });
    s.part(blob(p, 7, 7, { seed: 6 }), G, { w: 1 });
  }

  // ---- front leaves, low and spreading
  s.reseed(5);
  trefoil([crown, [380, 920], [280, 860], [225, 835]], Math.PI + .25, 165, G);
  trefoil([crown, [500, 930], [430, 850], [400, 790]], UP - .25, 140, G3);

  // ---- fruit stalks and berries, in front
  s.reseed(6);
  const b1 = stalk([[505, 1010], [600, 800], [700, 700], [760, 715], [775, 770]], 9, 6);
  const p1 = along(b1.spine, .66).p;
  const b2 = stalk([p1, [p1[0] - 40, p1[1] - 45], [p1[0] - 80, p1[1] - 20], [p1[0] - 82, p1[1] + 30]], 6, 5);
  berry(b1.spine.at(-1), Math.PI / 2 - .08, 128, 50, RED);
  berry(b2.spine.at(-1), Math.PI / 2 + .16, 96, 39, shade(RED, .1));
  const b3 = stalk([[490, 1015], [400, 960], [340, 955], [318, 995]], 7, 5);
  berry(b3.spine.at(-1), Math.PI / 2 + .12, 78, 33, mix(RED, C.ochre, .35));

  // ---- crown: old scaly leaf bases over the joins
  s.reseed(7);
  s.part(blob([502, 1044], 48, 30, { seed: 9, lumps: 7, lumpAmp: .12 }), mix(C.tan, C.rust, .4), { w: 1.6 });
  for (let i = 0; i < 11; i++) { const x = 466 + i * 7.2 + s.rand(-3, 3), y = 1030 + s.rand(-6, 8), l = s.rand(24, 46);
    s.part(spline([[x - 9, y + 20], [x - 5, y - l * .4], [x + (i - 5) * 3, y - l], [x + 6, y - l * .35], [x + 9, y + 20]], true, 2), i % 2 ? mix(C.tan, C.rust, .55) : C.tan, { w: 1 }); }
  s.hatch([[462, 1055], [502, 1064], [542, 1052]], 12, { w: .8, gap: 6 });
  return s;
};
