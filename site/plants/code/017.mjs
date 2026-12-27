// Crocus, a spring crocus of the Crocus vernus kind, striped like the garden ones.
//   root     a squat corm in a coat of netted brown fibres, thin white roots below, a small new corm at its side
//   stem     none above ground: papery white sheaths wrap the base of everything
//   leaves   all from the base, very narrow, like grass, dark green with a white stripe down the middle
//   flower   a goblet on a long pale tube; six tepals in two rings of three; three stamens; an orange, frilled three-branched style
//   buds     a slim pointed torpedo, rolled
//   colours  lilac with violet feathered veins, darker at the base; yellow anthers; orange style
//   known by the goblet on its pale tube, the white-striped leaves, the orange style
import { Sheet, C, tube, root, form, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';

const LILAC = '#ab8fd0', DEEP = '#5c3d80', VEIN = '#46285f', INSIDE = '#c0a9dc', TUBE = '#d9cbd6', GREEN = mix(C.tealDeep, C.sapDeep, .5), ORANGE = '#d9691f', YEL = '#dba63a';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const UP = -Math.PI / 2;
const TEPAL = [[0, .05], [.15, .09], [.38, .19], [.62, .262], [.82, .235], [.94, .13], [1, .01], [.95, -.12], [.83, -.225], [.62, -.255], [.38, -.18], [.15, -.085], [0, -.05]];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 17, title: 'Crocus' });

  // one tepal with feathered veins running up from the base
  const tepal = (base, a, L, { wide = 1, bend = 0, color = LILAC, veins = 5, dark = .4 } = {}) => {
    const t = s.part(form(TEPAL, base, go(base, a, L), { wide, bend, seed: s.sd() }), color, { w: 1.7, rib: false, paint: { angle: a, wet: .45, wander: 2.2 } });
    const m = t.mid, W = L * wide, K = [[0, .03], [.15, .068], [.38, .16], [.62, .222], [.82, .19], [.94, .09], [1, 0]], prof = (u) => { const i = Math.max(1, K.findIndex((k) => k[0] >= u)), [a0, b0] = K[i - 1], [a1, b1] = K[i]; return lerp(b0, b1, (u - a0) / (a1 - a0)); };
    const P = (u, v) => { const at = along(m, u); return go(at.p, at.a + Math.PI / 2, v * W * prof(u)); };
    s.paint(spline([P(.01, -.5), P(.16, -.75), P(dark * .7, -.55), P(dark, 0), P(dark * .7, .55), P(.16, .75), P(.01, .5)], true, 2), DEEP, { angle: a, wet: .5, wander: 2.4 });
    s.at(s.z + 1);
    s.line(spline([P(.02, 0), P(.5, .02), P(.93, 0)], false, 3), { w: 1.3, noBreak: true, color: VEIN });
    for (let i = 1; i <= veins; i++) for (const sd of [-1, 1]) {
      const v = sd * i / (veins + .7), top = .93 - Math.abs(v) * .2 + s.rand(-.04, .03);
      const l = spline([P(.05, v * .5), P(.3, v * .9), P(.6, v * .95), P(top, v * .88)], false, 3); s.line(l, { w: 1 - i * .08, noBreak: true, color: VEIN });
      for (const u of [.5, .68, .84]) { const q = along(l, u + s.rand(-.04, .04)); s.line([q.p, go(q.p, q.a + sd * .5, L * .035), go(q.p, q.a + sd * .3, L * .07)], { w: .55, noBreak: true, color: VEIN }); }
    }
    return t;
  };

  // a long narrow blade with its white stripe
  const blade = (pts, W, color, turn = 0) => {
    const sp = spline(pts, false, 6), n = sp.length - 1, side = (d, k) => sp.map((_, i) => { const u = i / n, at = along(sp, Math.min(.999, u)); return go(at.p, at.a + Math.PI / 2, d * k * W * (u < .75 ? .72 + .28 * Math.sin(Math.PI * u / .75) : Math.sqrt(Math.max(0, (1 - u) / .25)) * .72)); });
    s.part({ outline: [...side(1, 1), ...side(-1, 1).reverse()], mid: sp, angle: along(sp, .5).a }, color, { w: 1.5, rib: false, paint: { wander: 1.1, inset: .6 } });
    s.at(s.z + 1); const st = [...side(1, .27), ...side(-1, .27).reverse()]; s.paperFill(st, { fill: '#f2ecd8' });
    s.at(s.z + 1); s.line(side(1, .27).slice(0, -3), { w: .7 }); s.line(side(-1, .27).slice(0, -3), { w: .7 });
    for (const d of [.62, -.62]) s.line(side(d, 1).slice(3, -12), { w: .5, color: shade(color, -.4) });
  };

  const sheath = (pts, w0, w1, tipA) => { const t = tube(pts, w0, w1), e = t.spine.at(-1); s.part([...t.left, go(e, tipA, w1 * 1.5), ...[...t.right].reverse()], '#e3d6ba', { w: 1.5, paper: '#fbf5e4', paint: { wet: .3, streak: .6, angle: UP } }); for (const k of [.2, .4, .6, .8]) s.line(t.left.map((L, i) => mixP(L, t.right[Math.min(i, t.right.length - 1)], k)).slice(2), { w: .6 }); };

  const flowerTube = (pts, w0, w1) => { const t = s.part(tube(pts, w0, w1), TUBE, { w: 1.6, paper: '#f7efe2', paint: { wet: .3 } }); const n = t.left.length; const m = t.spine, cut = (f) => Math.floor(n * f); s.paint([along(m, .3).p, ...t.left.slice(cut(.72)), ...t.right.slice(cut(.72)).reverse()], '#a78bc4', { angle: UP, wet: .5, wander: 1.5 }); s.paint([along(m, .62).p, ...t.left.slice(cut(.88)), ...t.right.slice(cut(.88)).reverse()], DEEP, { angle: UP, wet: .4, wander: 1.5 }); for (const k of [.3, .62]) s.line(t.left.map((L, i) => mixP(L, t.right[Math.min(i, t.right.length - 1)], k)).slice(n * .3 | 0), { w: .6, color: VEIN }); return t; };

  // ---- roots and corm
  s.reseed(3);
  for (let i = 0; i < 15; i++) { const u = i / 14, x = 430 + u * 140, a = Math.PI / 2 + (.5 - u) * 1.5 + s.rand(-.1, .1), L = 110 + 55 * Math.sin(Math.PI * u) + s.rand(-22, 18), p = [x, 1190 + 26 * Math.sin(Math.PI * u)]; s.part(root([p, go(p, a, L * .4), go(go(p, a, L * .7), a + s.rand(-.8, .8), L * .12), go(p, a + s.rand(-.15, .15), L)], 6, 1), '#d8c39b', { w: 1 }); }
  const corm = (c, rx, ry, n) => {
    const top = c[1] - ry;
    s.part(spline([[c[0] - rx * .24, top - ry * .2], [c[0] - rx * .62, top + ry * .28], [c[0] - rx, c[1] + ry * .15], [c[0] - rx * .8, c[1] + ry * .72], [c[0] - rx * .2, c[1] + ry * .95], [c[0] + rx * .35, c[1] + ry * .93], [c[0] + rx * .86, c[1] + ry * .66], [c[0] + rx * 1.02, c[1] + ry * .08], [c[0] + rx * .6, top + ry * .26], [c[0] + rx * .24, top - ry * .2]], true, 2), '#a5713f', { w: 1.9, paint: { angle: UP, wet: .7 } });
    s.at(s.z + 1);
    const P = (u, v) => [c[0] + u * rx * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 1.02 - .12), 2.3)), .5) * .97, c[1] + v * ry * .9]; // a net of fibres
    for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; for (const d of [-1, 1]) { const l = []; for (let k = 0; k <= 12; k++) { const v = -.9 + k * .15; const uu = u + d * (.5 / n) * Math.sin(k * Math.PI / 2) * 2; if (Math.abs(uu) < .97) l.push(P(uu, v)); } if (l.length > 3) s.line(spline(l, false, 2), { w: .85, noBreak: true, color: '#5b3a20' }); } }
  };
  s.part(tube([[560, 1150], [600, 1168], [630, 1160]], 30, 20), '#a5713f', { w: 1.4 });
  corm([640, 1166], 44, 36, 7); s.part(spline([[628, 1134], [632, 1112], [646, 1086], [652, 1114], [652, 1134]], true, 2), '#e3d6ba', { w: 1.4, paper: '#fbf5e4' }); s.line([[640, 1130], [644, 1100]], { w: .7 });
  corm([500, 1140], 104, 84, 13);

  // ---- leaves behind the flowers
  s.reseed(5);
  const G2 = mix(GREEN, C.sap, .45);
  blade([[482, 1010], [448, 860], [372, 710], [322, 610], [312, 512]], 12, GREEN);
  blade([[520, 1010], [570, 840], [700, 680], [840, 600], [930, 640]], 12, G2);
  blade([[490, 1010], [470, 880], [436, 740], [402, 650], [384, 560]], 12, G2);
  blade([[512, 1010], [536, 850], [592, 690], [612, 590], [640, 520]], 12, GREEN);

  // ---- side view: a goblet just opening
  const goblet = (b, a, k, pts) => {
    tepal(b, a - .2, 262 * k, { wide: .95, bend: .05, color: INSIDE }); tepal(b, a + .22, 258 * k, { wide: .95, bend: -.05, color: INSIDE });
    tepal(b, a - .33, 270 * k, { wide: 1.02, bend: .15 }); tepal(b, a + .35, 262 * k, { wide: 1, bend: -.15 });
    flowerTube(pts, 15, 27); tepal(go(b, a, -14), a + .01, 290 * k, { wide: 1.14, bend: .015, dark: .46 });
  };
  s.reseed(8);
  const lt = [[488, 1010], [450, 890], [340, 800], [250, 742], [212, 690]];
  goblet([208, 684], UP - .2, 1.0, lt);
  // ---- the bud
  const rt = [[512, 1010], [552, 900], [676, 800], [752, 716], [778, 640]], B = [780, 640];
  tepal(B, UP + .02, 220, { wide: .62, bend: .05 }); tepal(B, UP + .3, 205, { wide: .55, bend: -.16 }); flowerTube(rt, 14, 24); tepal([776, 652], UP + .1, 240, { wide: .72, bend: .06, dark: .5 });

  // ---- the open flower
  s.reseed(11);
  const F = [505, 560], ft = [[500, 1020], [494, 860], [508, 700], [505, 545]];
  tepal([505, 520], UP - .02, 372, { wide: .98, color: INSIDE, dark: .3 });
  tepal([500, 525], UP - .52, 365, { wide: .98, bend: .08, color: INSIDE, dark: .3 }); tepal([510, 525], UP + .5, 358, { wide: .98, bend: -.08, color: INSIDE, dark: .3 });
  // three stamens, then the style in front of them
  for (const [a, l] of [[-.4, 200], [.42, 196], [-.1, 262]]) { const e = go([505, 520], UP + a, l); s.part(tube([[505, 520], go([505, 520], UP + a * .8, l * .5), e], 6, 4), '#efe6d2', { w: 1.1 }); const at = go(e, UP + a, -8), T = go(at, UP + a * 1.1, 78); s.part(spline([go(at, UP + a + 2, 10), go(mixP(at, T, .5), a, -9), T, go(mixP(at, T, .5), a, 9), go(at, UP + a - 2, 10)], true, 2), YEL, { w: 1.3, paint: { angle: UP + a } }); s.line([at, mixP(at, T, .9)], { w: .9, noBreak: true }); }
  s.part(tube([[505, 520], [503, 420], [506, 330]], 7, 6), ORANGE, { w: 1.1 });
  for (const [a, l] of [[-.75, 74], [.78, 70], [.06, 84]]) { const o = [506, 336], e = go(o, UP + a, l), n = UP + a + Math.PI / 2, pts = [go(o, n, -4)]; pts.push(go(mixP(o, e, .6), n, -9)); for (let i = 0; i <= 8; i++) { const v = i / 4 - 1; pts.push(go(go(e, n, v * 25), UP + a, (i % 2 ? 9 : -3) - Math.abs(v) * 9)); } pts.push(go(mixP(o, e, .6), n, 9), go(o, n, 4)); s.part(spline(pts, true, 1.5), ORANGE, { w: 1.3, paint: { angle: UP + a, wet: .7 } }); for (const v of [-.55, 0, .55]) s.line([go(o, UP + a, 14), go(go(e, n, v * 22), UP + a, -4)], { w: .7, noBreak: true }); }
  // the near tepals, opening outward
  tepal([500, 560], UP - .86, 318, { wide: .96, bend: .17, dark: .42 }); tepal([510, 560], UP + .88, 312, { wide: .96, bend: -.18, dark: .42 });
  flowerTube(ft, 17, 31); tepal([505, 580], UP + .06, 246, { wide: 1.36, bend: .03, dark: .55 });

  // ---- short leaves in front, then the sheaths
  s.reseed(14);
  blade([[474, 1020], [440, 940], [372, 860], [262, 826], [190, 866]], 11, G2);
  blade([[528, 1020], [566, 940], [650, 880], [752, 862], [822, 912]], 11, GREEN);
  blade([[506, 1020], [530, 900], [566, 770], [574, 680]], 10, G2);
  sheath([[462, 1084], [462, 1010], [450, 936]], 34, 22, UP - .3); sheath([[538, 1084], [538, 1010], [552, 950]], 34, 22, UP + .3);
  sheath([[500, 1090], [498, 1010], [502, 965]], 62, 46, UP);
  // loose fibres of the coat, closing over the foot of the sheaths
  for (let i = 0; i < 11; i++) { const x = 444 + i * 11.2, h = s.rand(22, 44); s.part(spline([[x - 8, 1090], [x - 3, 1078 - h * .5], [x + (i - 5) * 1.6, 1072 - h], [x + 5, 1078 - h * .4], [x + 9, 1090]], true, 1.5), i % 2 ? '#a5713f' : '#8d5c31', { w: 1.1 }); }
  return s;
};
