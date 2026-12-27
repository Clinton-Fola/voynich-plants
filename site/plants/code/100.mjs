// Wainwort. Invented: a plant that is a cart, and carts its own harvest about.
//   roots      two striding prop roots like legs, ending in fringes for hooves; fine rootlets where the wheels have rested
//   stem       comes out of the cart as a shaft, arches up like a horse's neck, with a mane of narrow leaves and a collar of buds
//   leaf       one huge keeled leaf, folded into the bed of the cart
//   wheels     two flat flowers seen face on: ten red petals each, thin as spokes, widening at the tip into a gold rim
//   fruit      a heap of gourds of different kinds, on a vine with small lobed leaves
//   head       one bowed blue bell flower with two sepals pricked like ears
//   behind     a tail tendril strung with red seed lets it fall, and the seedlings come up along the track
import { Sheet, C, tube, root, leaf, blob, spline, along, lerp, dist, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), TEAL = mix(C.tealDeep, C.sap, .35), RED = '#b63c2b', GOLD = '#cf9a35', BLUE = mix(C.ultra, C.indigo, .3), ORANGE = '#c9712e', ROOT = mix(C.tan, C.rust, .2);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2, DOWN = Math.PI / 2, TAU = Math.PI * 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1300, h: 1110, seed: 61, title: 'Wainwort' });
  const loc = (p, a, l, w = l) => (x, y) => go(go(p, a, x * l), a + DOWN, y * w);
  const G = 965; // the ground

  // ---- seedlings in the track, youngest nearest the cart
  s.reseed(3);
  const seedling = (x, k) => {
    for (const d of [-16, 3, 18]) s.part(root([[x, G], [x + d * .5, G + 22 * k], [x + d * k, G + 52 * k]], 4.5, .8), ROOT, { w: .9 });
    const st = tube([[x, G + 4], [x + 4, G - 34 * k], [x - 2, G - 66 * k]], 6, 4), top = st.spine.at(-1);
    for (const m of [-1, 1]) { const a = UP + m * s.rand(.95, 1.2), at = loc(top, a, 46 * k); s.part(spline([at(0, .05), at(.4, .24), at(.85, .26), at(1.02, 0), at(.85, -.26), at(.4, -.24), at(0, -.05)], true, 2), mix(GREEN, C.ochre, .2), { w: 1.3, paint: { angle: a } }); s.line([at(.08, 0), at(.85, 0)], { w: .7, noBreak: true }); for (const y of [-1, 1]) s.line([at(.35, 0), at(.65, y * .16)], { w: .5, noBreak: true }); }
    if (k > .8) { const at = loc(top, UP + .1, 40 * k); s.part(spline([at(0, .06), at(.45, .2), at(1, 0), at(.45, -.2), at(0, -.06)], true, 2), GREEN, { w: 1.2 }); s.line([at(.1, 0), at(.85, 0)], { w: .6, noBreak: true }); }
    s.part(st, GREEN, { w: 1.2 }); s.part(blob([x, G + 2], 7, 6, { seed: s.sd() }), RED, { w: 1.1 });
  };
  seedling(66, 1.25); seedling(150, .85);

  // ---- prop roots, back leg first
  s.reseed(7);
  const leg = (pts, w0, w1, fr) => { const f = pts.at(-1); for (let i = 0; i < 7; i++) { const d = (i - 3) / 3; s.part(root([[f[0] + d * 7, f[1] - 6], [f[0] + d * 26 + 4, f[1] + 16], [f[0] + d * 44 + s.rand(-6, 6), f[1] + fr * s.rand(.75, 1.15)]], 7, .9), ROOT, { w: 1 }); } const t = s.part(tube(pts, w0, w1), ROOT, { w: 1.8 }); s.hatch(t.spine, w0 * .28, { w: .7, gap: 7 }); const k = along(t.spine, .5); s.part(blob(k.p, w0 * .5, w0 * .42, { seed: 5 }), ROOT, { w: 1.3 }); s.line(spline([go(k.p, 2.6, 7), go(k.p, DOWN, 5), go(k.p, .5, 7)], false, 1), { w: .9, noBreak: true }); s.part(blob([f[0], f[1] - 2], w1 * 1.0, w1 * .62, { seed: 8 }), shade(ROOT, -.25), { w: 1.5 }); };
  const legB = [[1010, 672], [1034, 760], [1000, 850], [1012, G]], legF = [[1046, 668], [1112, 742], [1124, 836], [1192, G - 34]];
  leg(legB, 28, 15, 62); leg(legF, 30, 15, 66);

  // ---- the neck, worked out now and drawn later
  const neck = tube([[962, 690], [1010, 690], [1070, 656], [1110, 556], [1090, 410], [1060, 272], [1108, 168], [1180, 172], [1208, 226]], 40, 12);

  // ---- wheels: petals like spokes that spread into a rim
  const wheel = (c, R, n, turn, red) => {
    const pt = (a, r) => go(c, a, r * R), w = Math.PI / n;
    for (let i = 0; i < 12; i++) { const a = DOWN + (i - 5.5) * .055, p = pt(a, .97); s.part(root([p, [p[0] + (5.5 - i) * 3, p[1] + 22], [p[0] + (5.5 - i) * 8 + s.rand(-5, 5), p[1] + s.rand(38, 74)]], 4, .8), ROOT, { w: .8 }); }
    for (let i = 0; i < n; i++) {
      const a = turn + i * TAU / n + s.rand(-.012, .012), j = () => s.rand(.985, 1.02), arc = [];
      for (let k = 0; k <= 8; k++) { const u = k / 4 - 1; arc.push(pt(a + u * w * .97, (1.0 - .03 * Math.pow(Math.abs(u), 3)) * j())); }
      const L = [pt(a - .16, .16), pt(a - .13, .4), pt(a - .055, .66), pt(a - .075, .75), pt(a - w * .55, .815), pt(a - w * .96, .83)], Q = [pt(a + w * .96, .83), pt(a + w * .55, .815), pt(a + .075, .75), pt(a + .055, .66), pt(a + .13, .4), pt(a + .16, .16)];
      s.part([...spline(L, false, 2), ...spline(arc, false, 2), ...spline(Q, false, 2)], shade(red, s.rand(-.05, .08)), { w: 1.7, paint: { angle: a, wet: .5 } });
      const inner = []; for (let k = 0; k <= 8; k++) inner.push(pt(a + (1 - k / 4) * w * .95, .845 + .01 * Math.sin(k + i)));
      s.paint([...spline(arc, false, 2), ...spline(inner, false, 2)], GOLD, { angle: a + DOWN, inset: .6, wander: 1.4 });
      s.line(spline(inner, false, 2), { w: 1 });
      for (const u of [-.6, 0, .6]) s.line(spline([pt(a + u * .1, .28), pt(a + u * .09, .5), pt(a + u * .05, .68), pt(a + u * w * .8, .9)], false, 3), { w: .7, noBreak: true });
      for (const u of [-.72, -.36, .36, .72]) s.line([pt(a + u * w, .87), pt(a + u * w * 1.03, .955)], { w: .7, noBreak: true });
      for (const u of [-.86, .86]) s.dots([pt(a + u * w, .91)], { r: 2.1 });
    }
    s.at(s.z + 1); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, l = s.rand(.245, .3), e = pt(a, l); s.line([pt(a, .12), e], { w: .9, noBreak: true }); s.part(blob(e, R * .018 + 1.2, R * .014 + 1.2, { seed: i }), GOLD, { w: .8 }); }
    s.part(blob(c, R * .17, R * .165, { seed: 4 }), mix(C.olive, C.ochre, .4), { w: 1.7 }); s.part(blob(c, R * .085, R * .08, { seed: 7 }), RED, { w: 1.4 });
    for (let i = 0; i < 14; i++) s.line([pt(i * TAU / 14, .1), pt(i * TAU / 14 + .08, .15)], { w: .8, noBreak: true });
  };
  const W1 = [420, 762], W2 = [800, 812], R1 = 203, R2 = 153;

  // ---- far rim of the bed, then the load
  s.reseed(12);
  s.part(spline([[262, 560], [330, 508], [470, 486], [640, 492], [800, 516], [930, 580], [900, 640], [600, 650], [320, 620]], true, 2), shade(TEAL, -.22), { w: 1.7 });

  // gourds, back row to front
  const ribbed = (c, rx, ry, col, tilt = 0, n = 7) => { // a squat pumpkin with a stalk
    const q = (x, y) => go(go(c, tilt, x * rx), tilt + DOWN, y * ry), o = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, b = 1 + .035 * Math.abs(Math.sin(a * n / 2)); o.push(q(Math.cos(a) * b, Math.sin(a) * b * (Math.sin(a) < 0 ? .92 : 1))); }
    s.part(tube([q(0, -.75), q(.04, -1.1), q(.2, -1.34)], 13, 9), C.olive, { w: 1.4 }); s.part(spline(o, true, 2), col, { w: 1.8, paint: { angle: tilt + DOWN, wet: .55 } });
    for (const u of [-.78, -.45, -.14, .18, .5, .8]) s.line(spline([q(u * .25, -.86), q(u * .85, -.45), q(u, .05), q(u * .8, .55), q(u * .3, .93)], false, 3), { w: 1.1, noBreak: true });
    s.paint(spline([q(-.55, -.55), q(-.3, -.62), q(-.36, -.1), q(-.6, -.02)], true, 2), shade(col, .32), { inset: 0, angle: tilt + DOWN });
  };
  const pear = (b, a, l, w, col, { stripe = null, crook = 0 } = {}) => { // a bottle gourd, b the round end, a toward the neck
    const mid = spline([b, go(b, a, l * .5), go(go(b, a, l * .85), a + UP, crook * l), go(go(b, a, l * (1 - Math.abs(crook) * .3)), a + UP, crook * l * 2.1)], false, 2), hw = (t) => w * (t < .34 ? Math.sin(Math.min(1, (t + .02) / .3) * DOWN) : lerp(1, .32, Math.min(1, (t - .34) / .36)) + (t > .7 ? .04 : 0));
    const L = [], Q = []; for (let i = 0; i <= 12; i++) { const t = i / 12, q = along(mid, t); L.push(go(q.p, q.a + UP, hw(t) * s.rand(.98, 1.02))); Q.push(go(q.p, q.a + DOWN, hw(t) * s.rand(.98, 1.02))); }
    const e = along(mid, .99); s.part(tube([go(e.p, e.a, -6), go(e.p, e.a, 16), go(e.p, e.a + .5, 30)], 11, 8), C.olive, { w: 1.3 });
    s.part(spline([...L, go(e.p, e.a, 5), ...Q.reverse()], true, 2), col, { w: 1.8, paint: { angle: a, wet: .5 } });
    for (const u of [-.66, -.3, .08, .46, .78]) { const l1 = [], l2 = []; for (let i = 1; i <= 11; i++) { const t = i / 12, q = along(mid, t), h = hw(t); l1.push(go(q.p, q.a + DOWN, u * h - (stripe ? h * .07 : 0))); l2.push(go(q.p, q.a + DOWN, u * h + h * .09)); } if (stripe) s.paint([...spline(l1, false, 3), ...spline(l2, false, 3).reverse()], stripe, { inset: 0, wander: 1.6, angle: a }); else s.line(spline(l1, false, 3), { w: .7 }); }
    if (stripe) { s.at(s.z + 1); for (let i = 0; i < 16; i++) { const q = along(mid, s.rand(.06, .5)); s.dots([go(q.p, q.a + DOWN, w * s.rand(-.75, .75))], { r: 1.6, op: .7 }); } }
  };
  s.reseed(18);
  pear([566, 442], -1.9, 178, 62, '#d9c27e', { stripe: GREEN });
  pear([742, 494], -1.02, 184, 56, GOLD, { crook: -.12 });
  ribbed([646, 428], 74, 62, ORANGE, .06);
  ribbed([396, 516], 66, 56, RED, -.12);
  ribbed([486, 542], 82, 70, GOLD, -.05); 
  pear([344, 584], -2.35, 140, 42, GREEN, { stripe: '#d9c27e', crook: .1 });
  pear([848, 606], -.85, 142, 45, mix(GREEN, '#d9c27e', .35), { stripe: '#e2d49c' });
  ribbed([752, 562], 72, 62, RED, .1);
  ribbed([616, 566], 78, 66, mix(GREEN, C.ochre, .35), .03);

  // ---- vine over the load, with small lobed leaves and curling tendrils
  s.reseed(24);
  const vine = tube([[668, 640], [694, 508], [566, 486], [474, 436], [420, 350], [452, 268]], 9, 2);
  const lobed = (p, a, l, col) => { const at = loc(p, a, l), o = spline([at(0, .03), at(-.1, .3), at(.12, .52), at(.32, .36), at(.52, .56), at(.74, .3), at(1.02, .0), at(.72, -.32), at(.52, -.55), at(.3, -.36), at(.1, -.5), at(-.12, -.28), at(0, -.03)], true, 2); s.part(o, col, { w: 1.5, paint: { angle: a } }); for (const e of [[.93, 0], [.5, .44], [.5, -.43], [.1, .4], [.09, -.39]]) s.line(spline([at(0, 0), at(e[0] * .5 + .06, e[1] * .42), at(...e)], false, 2), { w: .9, noBreak: true }); for (const m of [-1, 1]) for (const x of [.45, .66]) s.line([at(x, 0), at(x + .15, m * .15)], { w: .5, noBreak: true }); };
  const curl = (p, a, l, k) => { const o = [p, go(p, a, l * .5)], c = go(p, a + k * .25, l); for (let i = 0; i <= 26; i++) { const u = i / 26; o.push(go(c, a + Math.PI + k * (u * TAU * 1.9), lerp(l * .24, 2.5, u))); } s.line(spline(o, false, 2), { w: 1.7, noBreak: true, color: shade(GREEN, -.35) }); };
  curl(along(vine.spine, .97).p, -1.1, 74, 1);
  s.part(vine, GREEN, { w: 1.4 });
  lobed(along(vine.spine, .86).p, 2.9, 88, GREEN); lobed(along(vine.spine, .5).p, -.95, 78, TEAL); lobed(along(vine.spine, .2).p, .25, 84, mix(GREEN, C.ochre, .2));

  // ---- tail tendril and the seed it lets fall
  curl([217, 526], -2.75, 78, 1);
  s.line(spline([[216, 524], [192, 556], [176, 596], [206, 668], [168, 742], [196, 822]], false, 2), { w: 1.6, noBreak: true, color: shade(GREEN, -.35) }); s.at(s.z + 1);
  for (const [x, y] of [[176, 596], [206, 668], [168, 742], [196, 822], [226, 900]]) s.part(blob([x, y], 7, 8.5, { seed: s.sd() }), RED, { w: 1.1 });

  // ---- axle stalks, neck, then the bed over their ends
  for (const [a, b, w] of [[[430, 660], W1, 26], [[800, 680], W2, 22]]) s.part(tube([a, [lerp(a[0], b[0], .5) - 5, lerp(a[1], b[1], .5)], b], w, w * .8), GREEN, { w: 1.6 });
  // the bed: one keeled leaf seen from the side
  s.reseed(38);
  const rimP = spline([[214, 520], [268, 572], [400, 606], [580, 618], [760, 616], [900, 610], [978, 640]], false, 2), keel = spline([[214, 520], [262, 634], [370, 704], [560, 742], [740, 736], [880, 704], [978, 650]], false, 2);
  const top = []; for (let i = 0; i <= 26; i++) { const q = along(rimP, i / 26); top.push(i === 0 || i === 26 ? q.p : go(q.p, UP, i % 2 ? 10 : -3)); }
  s.part([...spline(top, false, 2), ...keel.slice().reverse()], TEAL, { w: 2, paint: { angle: .05, wet: .5 } });
  s.line(rimP.map((p) => [p[0], p[1] + 14]).slice(14, -14), { w: 1 });
  for (let i = 1; i < 17; i++) { const t = i / 17, a = along(keel, t).p, b = along(rimP, Math.min(.98, t * .97 + .045)).p; s.line(spline([a, [lerp(a[0], b[0], .35) - 6, lerp(a[1], b[1], .5)], [b[0], b[1] + 15]], false, 2), { w: 1, noBreak: true }); if (i > 1 && i < 16) { const c = along(keel, t + .03).p, d = along(rimP, Math.min(.98, (t + .03) * .97 + .045)).p; for (const v of [.3, .55, .78]) s.line([[lerp(a[0], b[0], v) - 4, lerp(a[1], b[1] + 14, v)], [lerp(c[0], d[0], v) - 1, lerp(c[1], d[1] + 14, v + .05)]], { w: .5, noBreak: true }); } }
  s.part(tube([[214, 520], [262, 634], [370, 704], [560, 742], [740, 736], [880, 706], [980, 692]], 8, 30), GREEN, { w: 1.6 });

  s.reseed(31);
  for (let i = 0; i < 10; i++) { const t = .47 + i * .043, q = along(neck.spine, t), a = q.a - DOWN - .62 + s.rand(-.12, .12) - (i > 7 ? .2 : 0), l = lerp(112, 62, i / 9) * s.rand(.9, 1.1), lf = leaf(q.p, go(q.p, a, l), { width: l * .125, peak: .4, bend: -.16 + s.rand(-.04, .04) }); s.part(lf, [GREEN, TEAL, mix(GREEN, C.ochre, .25)][i % 3], { w: 1.3 }); for (const u of [-.4, .4]) s.line(lf.mid.filter((_, k, A) => k % 4 === 0 && k > A.length * .15 && k < A.length * .8).map((p) => go(p, a + DOWN, u * l * .09)), { w: .5, noBreak: true }); }
  s.part(neck, GREEN, { w: 2 });
  for (const u of [-.5, .05, .55]) s.line(neck.spine.map((_, i, A) => { const q = along(neck.spine, i / (A.length - 1)); return go(q.p, q.a + DOWN, u * lerp(17, 5, i / A.length)); }).filter((_, i) => i % 5 === 0).slice(4, -2), { w: .7 });

  // bracts where the leaf's midrib becomes the shaft
  for (const [d, l] of [[2.75, 88], [-2.7, 96], [3.14, 74]]) { const e = loc([984, 690], d, l); s.part([...spline([e(-.12, .14), e(.35, .2), e(1, 0)], false, 2), ...spline([e(1, 0), e(.35, -.2), e(-.12, -.14)], false, 2)], mix(GREEN, C.ochre, .15), { w: 1.4, paint: { angle: d } }); s.line([e(.08, 0), e(.8, 0)], { w: .7, noBreak: true }); }
  s.part(blob([986, 690], 13, 25, { seed: 6 }), GREEN, { w: 1.6 });

  // ---- collar of buds
  s.reseed(43);
  { const q = along(neck.spine, .4), pA = go(q.p, q.a + UP, 23), pB = go(q.p, q.a + DOWN, 23); for (let i = 0; i < 6; i++) { const u = i / 5, p = go([lerp(pA[0], pB[0], u), lerp(pA[1], pB[1], u)], q.a, -14 * Math.sin(Math.PI * u)); s.part(blob([p[0], p[1] + 5], 9.5, 11, { seed: i }), i % 2 ? GOLD : RED, { w: 1.3 }); s.line([[p[0], p[1] - 5], [p[0], p[1] + 12]], { w: .7, noBreak: true }); } }

  // ---- the bowed head
  { const p = neck.spine.at(-1), a = DOWN + .1, at = loc(p, a, 132);
    for (let i = -2; i <= 2; i++) s.part(tube([at(.5, i * .05), at(.9, i * .08), at(1.22 - Math.abs(i) * .05, i * .12)], 3.4, 2.6), GOLD, { w: .9 }), s.part(blob(at(1.24 - Math.abs(i) * .05, i * .12), 5.5, 7.5, { seed: i + 4 }), RED, { w: 1 });
    s.part(spline([at(.92, -.36), at(1.02, 0), at(.92, .36), at(.8, 0)], true, 2), shade(BLUE, -.35), { w: 1.3 });
    s.at(s.z - 1); s.at(s.z + 2);
    s.part([...spline([at(-.02, -.08), at(.12, -.22), at(.45, -.25), at(.75, -.3), at(1.0, -.5)], false, 2), ...spline([at(1.0, -.5), at(.9, -.3), at(1.06, -.18), at(.92, 0), at(1.07, .17), at(.9, .3), at(1.0, .5)], false, 2), ...spline([at(1.0, .5), at(.75, .3), at(.45, .25), at(.12, .22), at(-.02, .08)], false, 2)], BLUE, { w: 1.9, paint: { angle: a, wet: .5 } });
    for (const y of [-.17, -.06, .06, .17]) s.line(spline([at(.1, y * .8), at(.5, y * 1.15), at(.86, y * 1.6)], false, 2), { w: .8, noBreak: true });
    for (const [d, l] of [[2.55, 58], [-2.4, 62], [.5, 46], [-.5, 46], [0, 52]]) { const e = loc(p, a + d, l); s.part([...spline([e(-.1, .16), e(.35, .24), e(1, 0)], false, 2), ...spline([e(1, 0), e(.35, -.24), e(-.1, -.16)], false, 2)], GREEN, { w: 1.4, paint: { angle: a + d } }); s.line([e(.1, 0), e(.8, 0)], { w: .7, noBreak: true }); }
    s.part(blob(p, 11, 10, { seed: 3 }), GREEN, { w: 1.4 }); }

  // ---- wheels last, in front of everything
  s.reseed(50); wheel(W2, R2, 10, .2, RED); s.reseed(51); wheel(W1, R1, 10, -.12, RED);
  return s;
};
