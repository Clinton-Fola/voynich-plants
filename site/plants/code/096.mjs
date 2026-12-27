// Hourwort. Invented: a plant that keeps time.
//   roots      long thin roots like clock chains, each ending in a ridged weight
//   stem       thick, green, faintly ribbed; two thin side stems rise from it and frame the pod like the posts of a sandglass
//   pod        a pale clear hourglass as tall as three hands; red seed runs from the top bulb to the bottom one
//   leaves     split down the middle: the day side yellow-green and rayed, the night side dark blue, smooth and starred
//   flower     a dial of twelve blue petals round a pale face, with two unequal hands for stamens
//   side shoot a young, green hourglass with nothing fallen yet; and one closed bud
import { Sheet, C, tube, root, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), DAY = mix(C.sap, C.ochre, .62), NIGHT = mix(C.indigo, C.tealDeep, .3), BLUE = mix(C.ultra, C.indigo, .25), RED = '#b83c2b', GLASS = '#dfe0c4';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2, TAU = Math.PI * 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 31, title: 'Hourwort' });

  // ---- roots: chains and weights
  const weight = (p, a, k, col) => {
    const at = (x, y) => go(go(p, a, y * k), a + UP, x * k);
    const o = spline([at(-5, -4), at(-17, 6), at(-22, 26), at(-23, 60), at(-17, 84), at(-6, 95), at(0, 108), at(6, 95), at(17, 84), at(22, 60), at(23, 26), at(17, 6), at(5, -4)], true, 2);
    s.part(o, col, { w: 1.6, paint: { angle: a, wet: .5 } });
    for (const y of [14, 28, 43, 58, 73]) { const w = y < 20 ? 18.5 : y > 70 ? 19 : 21.5; s.line(spline([at(-w, y - 2), at(0, y + 5), at(w, y - 2)], false, 2), { w: 1, noBreak: true }); }
    for (const x of [-10, 2, 12]) s.line(spline([at(x * .7, 18), at(x, 45), at(x * .8, 78)], false, 2), { w: .5, noBreak: true });
  };
  s.reseed(4);
  for (const pts of [[[492, 1102], [400, 1118], [330, 1160], [296, 1230]], [[510, 1102], [610, 1118], [655, 1170], [735, 1190]], [[490, 1100], [452, 1150], [448, 1215], [400, 1290]], [[512, 1100], [560, 1160], [566, 1230], [598, 1318]], [[490, 1100], [380, 1096], [300, 1112], [236, 1122]], [[512, 1100], [640, 1094], [716, 1112], [790, 1108]]]) s.part(root(pts, 9, 1), C.tan, { w: 1 });
  const chains = [[[486, 1090], [430, 1130], [382, 1180], [374, 1226], 1.02], [[504, 1095], [506, 1150], [496, 1200], [500, 1246], 1.12], [[518, 1090], [580, 1122], [640, 1150], [654, 1200], .92]];
  for (const c of chains) {
    const k = c[4], pts = c.slice(0, 4), end = pts[3];
    const r = s.part(tube(pts, 13, 8), C.tan, { w: 1.4 });
    for (let t = .12; t < .95; t += .085) { const q = along(r.spine, t), hw = lerp(6, 4, t); s.line(spline([go(q.p, q.a + UP, hw), go(q.p, q.a, 4), go(q.p, q.a - UP, hw)], false, 1), { w: .8, noBreak: true }); }
    weight(end, along(r.spine, .97).a * .3 + Math.PI / 2 * .7, k, mix(C.rust, C.tan, .35));
  }

  // ---- paths
  const low = tube([[500, 1108], [494, 1040], [506, 960], [500, 856]], 34, 24);
  const top = tube([[502, 440], [510, 400], [498, 330], [500, 230]], 20, 13);

  // ---- a leaf with a day side and a night side
  const dayNight = (base, tip, { bend = .1, wide = .23, flip = 1, rays = 9 } = {}) => {
    const L = dist(base, tip), a = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
    const mid = spline([base, go([lerp(base[0], tip[0], .35), lerp(base[1], tip[1], .35)], a + UP, L * bend), go([lerp(base[0], tip[0], .7), lerp(base[1], tip[1], .7)], a + UP, L * bend * .9), tip], false, 2);
    const w = (t) => t < .12 ? .012 : wide * Math.pow(Math.sin(Math.PI * Math.pow((t - .12) / .88, .75)), .8) + .012;
    const night = [], day = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16 * .97, q = along(mid, t); night.push(go(q.p, q.a - flip * Math.PI / 2, L * w(t) * .92 * (1 + s.rand(-.03, .03)))); }
    day.push(...[0, .06, .12].map((t) => { const q = along(mid, t); return go(q.p, q.a + flip * Math.PI / 2, L * .013); }));
    for (let i = 0; i < rays; i++) {
      const t0 = .15 + i / rays * .8, d = .8 / rays, q = along(mid, t0 + d * .1), r = along(mid, Math.min(.985, t0 + d * .75)), v = along(mid, Math.min(.985, t0 + d));
      const side = flip * Math.PI / 2, W = L * w(t0 + d * .5);
      day.push(go(q.p, q.a + side, W * .74), go(r.p, r.a + side * .94, W * s.rand(1.12, 1.32)), go(v.p, v.a + side, L * w(t0 + d) * .72));
    }
    const nEdge = spline(night, false, 2), outline = [...nEdge, tip, ...day.reverse()];
    s.part({ outline, mid, angle: a }, DAY, { w: 1.7, rib: false, paint: { wet: .4 } });
    s.paint([...nEdge, tip, ...mid.slice().reverse()], NIGHT, { angle: a, wet: .5, inset: .6, wander: 1.4 });
    s.at(s.z + 1); s.line(mid, { w: 1.7, noBreak: true });
    for (let i = 0; i < rays; i++) { const t = .13 + i / rays * .78, q = along(mid, t), W = L * w(t + .06); if (W < L * .04) continue; s.line(spline([q.p, go(q.p, q.a + flip * .8, W * .6), go(q.p, q.a + flip * 1.0, W * .98)], false, 2), { w: .8, noBreak: true }); }
    // stars on the night side: small crosses in paper colour
    for (let i = 0; i < 9; i++) { const t = .24 + i * .075, q = along(mid, t), p = go(q.p, q.a - flip * Math.PI / 2, L * w(t) * (i % 2 ? .62 : .32) + s.rand(-3, 3)), r = s.rand(3.4, 5.6), h = s.rand(0, 1); for (let j = 0; j < 3; j++) s.line([go(p, h + j * TAU / 6, r), go(p, h + j * TAU / 6 + Math.PI, r)], { w: 1.1, noBreak: true, color: '#f0e6c8', wob: .1 }); }
  };

  // ---- a glass: outline through a waist, seed above and below
  const glass = (cx, y0, y1, W, { tilt = 0, sand = .5, col = GLASS, young = false } = {}) => {
    const H = y1 - y0, c = [cx, (y0 + y1) / 2], at = (x, y) => go(go(c, Math.PI / 2 + tilt, y * H), tilt, x * W);
    const prof = [[.1, -.5], [.6, -.47], [.96, -.37], [.98, -.25], [.68, -.13], [.24, -.045], [.12, 0], [.26, .05], [.74, .14], [1.05, .27], [1.0, .39], [.62, .475], [.1, .5]];
    const jig = prof.map(([x]) => x * s.rand(.97, 1.03));
    const o = spline([...prof.map(([, y], i) => at(jig[i], y)), ...prof.map(([, y], i) => at(-prof[i][0] * s.rand(.97, 1.03), y)).reverse()], true, 2);
    s.part(o, col, { w: 2, paper: young ? undefined : '#fbf6e6', paint: { angle: Math.PI / 2 + tilt, wet: young ? .5 : .25, streak: .7 } });
    return { at, o };
  };

  // ---- side shoots behind everything
  s.reseed(9);
  const shootR = tube([[506, 1010], [600, 950], [700, 860], [762, 740], [764, 640]], 13, 8), shootL = tube([[498, 985], [410, 920], [318, 840], [262, 730], [258, 640], [226, 590], [182, 612]], 12, 6);

  const postL = tube([[494, 930], [420, 890], [368, 800], [386, 640], [366, 500], [420, 420], [498, 398]], 12, 8), postR = tube([[504, 930], [590, 896], [640, 790], [622, 645], [640, 505], [586, 424], [506, 396]], 12, 8);

  // ---- leaves
  s.reseed(20);
  dayNight([497, 1046], [104, 1010], { bend: .07, flip: 1, wide: .165, rays: 11 });
  dayNight([503, 1030], [842, 940], { bend: -.03, flip: -1, wide: .19, rays: 8 });
  dayNight(along(shootL.spine, .42).p, [92, 748], { bend: .1, flip: -1, wide: .2, rays: 7 });
  dayNight(along(shootR.spine, .56).p, [946, 716], { bend: -.16, flip: 1, wide: .24, rays: 8 });
  dayNight(along(postL.spine, .76).p, [150, 352], { bend: -.14, flip: 1, wide: .19, rays: 9 });
  dayNight(along(postR.spine, .77).p, [800, 296], { bend: .1, flip: -1, wide: .23, rays: 7 });

  s.part(shootR, GREEN, { w: 1.6 }); s.part(shootL, GREEN, { w: 1.6 });
  // the two posts that frame the great pod, over the leaf stalks
  s.part(postL, GREEN, { w: 1.6 }); s.part(postR, GREEN, { w: 1.6 });

  // ---- young glass, bud
  s.reseed(33);
  { const g = glass(768, 500, 646, 38, { tilt: .06, col: mix(GREEN, GLASS, .5), young: true });
    for (const x of [-.55, 0, .5]) s.line(spline([g.at(x * .5, -.46), g.at(x, -.3), g.at(x * .15, 0), g.at(x, .3), g.at(x * .5, .46)], false, 2), { w: .7, noBreak: true });
    for (let i = 0; i < 9; i++) s.part(blob(g.at(-.5 + (i % 5) * .26 + (i > 4 ? .12 : 0), i > 4 ? -.27 : -.19 - Math.abs((i % 5) - 2) * .03), 4.6, 4.2, { seed: i }), RED, { w: .8 });
    for (const k of [-1, 0, 1]) s.line(spline([g.at(k * .1, -.5), g.at(k * .4, -.58), g.at(k * .9, -.62)], false, 2), { w: 1.2, noBreak: true }); }
  { const p = shootL.spine.at(-1), a = 2.2; for (const [d, l, w, c] of [[-.34, 60, .22, BLUE], [.34, 60, .22, BLUE], [0, 72, .24, shade(BLUE, .12)]]) { const at = (x, y) => go(go(p, a + d, x * l), a + d + UP, y * l); s.part(spline([at(.02, .08), at(.4, w), at(.8, w * .7), at(1.02, 0), at(.8, -w * .7), at(.4, -w), at(.02, -.08)], true, 2), c, { w: 1.4, paint: { angle: a + d } }); s.line([at(.2, 0), at(.85, .02)], { w: .7, noBreak: true }); }
    for (const d of [-.7, 0, .7]) { const at = (x, y) => go(go(p, a + d, x * 30), a + d + UP, y * 30); s.part(spline([at(-.15, .15), at(.4, .28), at(1, 0), at(.4, -.28), at(-.15, -.15)], true, 1.5), GREEN, { w: 1.2 }); } }

  // ---- main stem, then the great glass
  s.part(low, GREEN, { w: 2 });
  for (const f of [-.5, 0, .45]) s.line(low.spine.filter((_, i) => i % 4 === 0).map((p) => [p[0] + f * 22, p[1]]).slice(4, -4), { w: .7 });
  s.part(top, GREEN, { w: 1.9 }); s.line(top.spine.map((p) => [p[0] + 3, p[1]]), { w: .7 });

  s.reseed(41);
  const g = glass(502, 436, 868, 118);
  // seed heap above (a funnel) and below (a mound)
  const heapT = spline([g.at(-.82, -.2), g.at(-.5, -.222), g.at(0, -.19), g.at(.5, -.225), g.at(.84, -.205), g.at(.6, -.115), g.at(.2, -.045), g.at(.08, 0), g.at(-.08, 0), g.at(-.2, -.045), g.at(-.6, -.115)], true, 2);
  const heapB = spline([g.at(-.99, .34), g.at(-.55, .29), g.at(-.12, .2), g.at(.08, .195), g.at(.5, .285), g.at(1.0, .345), g.at(.93, .405), g.at(.6, .462), g.at(0, .485), g.at(-.6, .462), g.at(-.95, .405)], true, 2);
  s.paint(heapT, mix(RED, C.ochre, .35), { inset: 1, wet: .4 }); s.paint(heapB, mix(RED, C.ochre, .35), { inset: 1, wet: .4 });
  s.at(s.z + 1);
  const seed = (x, y, r = 7.5) => { const q = g.at(x, y), b = blob(q, r * s.rand(.9, 1.1), r * .85, { seed: s.sd() }); s.part(b, shade(RED, s.rand(-.12, .16)), { w: 1 }); s.dots([[q[0] - 2, q[1] - 2]], { r: .9, color: '#f3dcc0' }); };
  for (const [y, w] of [[-.205, .66], [-.17, .7], [-.135, .5], [-.1, .32], [-.066, .16]]) { const n = Math.max(1, Math.round(w * 118 * 2 / 16)); for (let i = 0; i < n; i++) seed(n === 1 ? 0 : -w + 2 * w * i / (n - 1) + s.rand(-.02, .02), y + s.rand(-.006, .006)); }
  for (const y of [-.03, .005, .04, .075, .115, .15]) seed(s.rand(-.03, .03), y, 5.2);
  for (const [y, w] of [[.225, .12], [.26, .3], [.295, .5], [.33, .7], [.365, .84], [.4, .82], [.436, .64]]) { const n = Math.round(w * 118 * 2 / 16.5) + 1; for (let i = 0; i < n; i++) seed(-w + 2 * w * i / (n - 1) + s.rand(-.02, .02), y + s.rand(-.006, .006)); }
  // glass lines and collars
  s.at(s.z + 1);
  s.line(spline([g.at(-.62, -.42), g.at(-.82, -.35), g.at(-.83, -.27)], false, 2), { w: 1, noBreak: true }); s.line(spline([g.at(.7, .19), g.at(.86, .26), g.at(.89, .3)], false, 2), { w: 1, noBreak: true });
  for (const x of [-.4, .05, .45]) { s.line(spline([g.at(x * .3, -.48), g.at(x * 1.1, -.4), g.at(x * 1.3, -.26)], false, 2), { w: .6, noBreak: true }); s.line(spline([g.at(x * .3, .06), g.at(x * .9, .13), g.at(x * 1.3, .19)], false, 2), { w: .6, noBreak: true }); }
  const collar = (p, dir, R, n) => { for (let i = 0; i < n; i++) { const u = (i / (n - 1) * 2 - 1), a = dir + u * 1.35, l = R * (1 - .15 * Math.abs(u)) * s.rand(.92, 1.08), at = (x, y) => go(go(p, a, x * l), a + UP, y * l); s.part(spline([at(0, .16), at(.45, .22), at(1, 0), at(.45, -.22), at(0, -.16)], true, 2), i % 2 ? GREEN : mix(GREEN, C.tealDeep, .35), { w: 1.4, paint: { angle: a } }); s.line([at(.1, 0), at(.8, 0)], { w: .7, noBreak: true }); } };
  collar([500, 872], UP, 62, 6); s.part(blob([500, 876], 22, 12, { seed: 3 }), GREEN, { w: 1.6 });
  collar([503, 430], Math.PI / 2, 56, 6); s.part(blob([503, 424], 19, 12, { seed: 5 }), GREEN, { w: 1.6 });
  { const w = g.at(0, 0); for (const y of [-4, 4]) s.line(spline([[w[0] - 15, w[1] + y], [w[0], w[1] + y + 5], [w[0] + 15, w[1] + y]], false, 1), { w: 1.7, noBreak: true }); }

  // ---- crown of the root
  s.part(blob([501, 1098], 38, 19, { seed: 8 }), mix(C.tan, C.olive, .3), { w: 1.8 }); for (const x of [-20, -7, 8, 21]) s.line(spline([[501 + x, 1086], [501 + x * 1.2, 1098], [501 + x, 1110]], false, 1), { w: .8, noBreak: true });

  // ---- the dial
  s.reseed(52);
  const F = [500, 208], R = 158;
  const pt = (a, r) => [F[0] + Math.cos(a) * r, F[1] + Math.sin(a) * r * .95];
  for (const back of [1, 0]) for (let i = back; i < 12; i += 2) {
    const a = UP + i * TAU / 12 + s.rand(-.025, .025), r = R * (back ? .95 : 1.04) * s.rand(.96, 1.04), w = back ? .25 : .24;
    const o = spline([pt(a - .1, 30), pt(a - w, r * .62), pt(a - w * .92, r * .86), pt(a - .05, r * .98), pt(a, r * 1.06), pt(a + .06, r * .97), pt(a + w * .95, r * .85), pt(a + w, r * .6), pt(a + .1, 30)], true, 2);
    s.part(o, back ? shade(BLUE, .22) : BLUE, { w: 1.7, paint: { angle: a, wet: .5 } });
    for (const u of [-.6, -.2, .2, .6]) s.line(spline([pt(a + u * w * .5, r * .45), pt(a + u * w * .8, r * .7), pt(a + u * w * .7, r * s.rand(.82, .92))], false, 2), { w: .7, noBreak: true });
  }
  const face = []; for (let i = 0; i < 48; i++) face.push(pt(i * TAU / 48, 74 + (i % 4 < 2 ? 2.5 : -2)));
  s.part(spline(face, true, 2), mix(C.ochre, '#efe2b4', .5), { w: 1.8, paper: '#fbf3d8' });
  const ring = (r, w) => { const q = []; for (let i = 0; i <= 40; i++) q.push(pt(i * TAU / 40, r)); s.line(q, { w }); }; ring(64, .9); ring(44, .8);
  for (let i = 0; i < 12; i++) { const a = UP + i * TAU / 12; s.line([pt(a, 46), pt(a, 62)], { w: i % 3 ? 1.3 : 3, noBreak: true }); for (const d of [.13, .26, .39]) s.line([pt(a + d, 58), pt(a + d, 63)], { w: .6, noBreak: true }); }
  for (let i = 0; i < 24; i++) s.line([pt(i * TAU / 24, 14), pt(i * TAU / 24 + .05, s.rand(26, 38))], { w: .6, noBreak: true });
  s.at(s.z + 1);
  for (const [a, l, w] of [[UP + .95, 92, 7], [UP - 1.05, 58, 9]]) { const e = pt(a, l); s.part(tube([pt(a + Math.PI, 12), pt(a + .05, l * .5), e], 4, 3), RED, { w: 1.1 }); const at = (x, y) => go(go(e, a, x), a + UP, y); s.part([at(-6, 0), at(-2, w), at(14, 0), at(-2, -w)], RED, { w: 1.3 }); }
  s.part(blob(F, 12, 11, { seed: 6 }), RED, { w: 1.4 }); s.dots([F], { r: 2 });
  return s;
};
