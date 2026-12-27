// Agave, the century plant (Agave americana)
//   roots    many thin wiry roots from a short thick base, and a creeping runner that ends in a young plant
//   leaves   one big rosette on the ground, no stem: long, thick, stiff, channelled, grey-blue-green, widest past the middle;
//            hooked brown teeth along wavy edges, a long dark spine at the tip. Some outer leaves fold over.
//            Each carries the pressed print of its neighbour's teeth from when they were packed in the bud
//   stalk    one, thick as a small tree, straight up from the middle, with triangular papery bracts
//   flowers  many level branches in the upper half, each ending in a flat-topped tray of upright greenish-yellow flowers
//   flower   a green ovary below, six narrow yellow tepals, six long stamens standing far out with yellow anthers
//   colours  glaucous green, yellow, brown, pale green stalk
//   it is    the spined rosette, the tall mast, the tiers of yellow trays
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const G = ['#6f8f80', '#5f8475', '#7f9a83', '#587a72'], BROWN = '#6a3b26', YEL = '#e3b52f', GY = '#9aa04a', STALK = mix('#8d9b5a', C.tan, .25);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], PI = Math.PI, UP = -PI / 2, mixp = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 87, title: 'Agave' });

  // a leaf along a path. lit: which side of the channel catches the light. fold: 0..1 where the leaf bends over and shows its back
  const leafAt = (pts, W, col, { lit = 1, k = 1, teeth = 13, base = .62 } = {}) => {
    const mid = spline(pts, false, 3), n = 44, L = [], R = [], M = [];
    const prof = (t) => (t < .55 ? lerp(base, 1, Math.sin(t / .55 * PI / 2)) : Math.cos((t - .55) / .45 * PI / 2) ** .8) * W + 2.2 * k;
    for (let i = 0; i <= n; i++) { const t = i / n, at = along(mid, t), w = prof(t), wav = 1 + .035 * Math.cos(t * teeth * 2 * PI); M.push(at.p); L.push(go(at.p, at.a - PI / 2, w * wav)); R.push(go(at.p, at.a + PI / 2, w * wav)); }
    for (const [side, E] of [[-1, L], [1, R]]) for (let j = 1; j < teeth; j++) { // hooked teeth, under the leaf edge
      const t = (j + s.rand(-.14, .14)) / teeth, at = along(E, t), a = at.a + side * PI / 2, h = s.rand(11, 15) * k, hook = (t < .6 ? 1 : -1) * .35;
      s.part([go(at.p, at.a, -6 * k), go(go(at.p, a, h * .55), at.a, -2 * k), go(at.p, a + side * hook, h), go(go(at.p, a, h * .4), at.a, 3 * k), go(at.p, at.a, 6 * k), go(at.p, a, -4)], BROWN, { w: .9 });
    }
    const e = along(mid, 1), out = [...L, ...R.slice().reverse()];
    s.part({ outline: spline(out.filter((_, i) => i % 2 === 0), true, 2), mid: M, angle: along(mid, .5).a }, col, { w: 1.9, rib: false, paint: { wet: .4, streak: 1.4 } });
    s.paint([...(lit > 0 ? R : L).map((p, i) => mixp(M[i], p, .97)), ...M.slice().reverse()], shade(col, -.25), { angle: e.a, wet: .5, inset: 1, wander: 1.5 });
    s.line(M.slice(1, -1), { w: 1.1 * k + .2, noBreak: true });
    for (const E of [L, R]) for (const f of [.36, .68]) s.line(M.map((m, i) => mixp(m, E[i], f)).slice(2, Math.round(n * s.rand(.78, .92))), { w: .55, noBreak: true });
    // the print of the neighbour's teeth
    const E = lit > 0 ? L : R, pr = []; for (let i = 5; i < n * .72; i++) pr.push(mixp(M[i], E[i], .84 - .16 * Math.abs(Math.sin(i * .9)))); s.line(pr, { w: .6, noBreak: true, color: shade(col, -.4) });
    s.part([go(e.p, e.a + PI / 2, 5 * k), go(go(e.p, e.a, 18 * k), e.a + PI / 2, 2.4 * k), go(e.p, e.a, 42 * k), go(go(e.p, e.a, 18 * k), e.a - PI / 2, 2.4 * k), go(e.p, e.a - PI / 2, 5 * k), go(e.p, e.a, -9 * k)], '#3b2119', { w: 1.2 * k + .2 });
  };

  // ---- roots and the runner with a young plant on it
  s.reseed(2);
  const B = [500, 1150];
  for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, l = s.rand(120, 175) * (1 - .15 * Math.abs(u)), a = PI / 2 - u * 1.2, k = root([go(B, a, 20), go(go(B, a, l * .5), a + 1.5, s.rand(-16, 16)), go(go(B, a + s.rand(-.1, .1), l), a + 1.5, s.rand(-14, 14))], s.rand(8, 12), 1); s.part(k, i % 3 ? C.tan : mix(C.tan, C.rust, .4), { w: 1.1 }); if (i % 3 === 0) s.hatch(k.spine.slice(0, -14), 2.5, { w: .6, gap: 7 }); }
  const run = tube([[540, 1185], [650, 1262], [770, 1300], [872, 1262]], 17, 13); s.part(run, mix(C.tan, C.ochre, .25), { w: 1.4 }); s.hatch(run.spine, 6, { w: .7, gap: 8 });
  for (const t of [.4, .6, .8]) { const p = along(run.spine, t).p; s.part(root([p, [p[0] + 6, p[1] + 34], [p[0] - 8, p[1] + 62]], 6, .8), C.tan, { w: 1 }); }
  const Y = [876, 1258]; for (const [a, l, w, c] of [[-2.1, 96, 13, 1], [-1.0, 98, 13, 3], [-1.56, 122, 14, 0], [-2.75, 84, 12, 2], [-.4, 82, 12, 0], [-1.85, 70, 12, 2], [-1.2, 66, 12, 1]]) leafAt([Y, go(Y, a, l * .5), go(go(Y, a, l), a + (Math.cos(a) > 0 ? 1.5 : -1.5), 9)], w, G[c], { k: .5, teeth: 7, lit: Math.cos(a) > 0 ? 1 : -1 });
  s.part(blob([876, 1262], 15, 9, { seed: 3 }), C.tan, { w: 1.2 });

  // ---- back leaves
  s.reseed(5);
  leafAt([[482, 1120], [400, 930], [318, 730]], 40, G[1], { lit: -1 });
  leafAt([[518, 1120], [596, 930], [640, 668]], 40, G[3]);
  leafAt([[470, 1130], [330, 1000], [196, 852]], 43, G[0], { lit: -1 });
  leafAt([[530, 1130], [664, 990], [832, 868]], 43, G[2]);

  // ---- the mast
  s.reseed(8);
  const mast = tube([[500, 1130], [496, 860], [505, 560], [499, 300], [503, 152]], 44, 11);
  const flower = (p, a, k) => {
    const at = (x, y) => go(go(p, a, y * k), a + PI / 2, x * k), L = s.rand(.92, 1.1);
    for (let i = 0; i < 5; i++) { const x = -13 + i * 6.5 + s.rand(-1.5, 1.5), y = s.rand(66, 82); s.line(spline([at(x * .3, 34), at(x * .7, 54), at(x, y)], false, 2), { w: .9, noBreak: true, color: '#8a6a22' }); s.dots([at(x - 2.4, y), at(x, y + .6), at(x + 2.4, y)], { r: 2 * k + .4, gap: .8, color: '#8d5a1f', op: 1 }); }
    s.part(spline([at(-3, 0), at(-7, 12), at(-6, 26), at(-9.5, 45 * L), at(-5, 40), at(-3, 50 * L), at(0, 41), at(3.5, 50 * L), at(5, 40), at(10, 45 * L), at(6, 26), at(7, 12), at(3, 0)], true, 1.5), YEL, { w: 1.2, paint: { angle: a, wander: .9 } });
    s.paint([at(-3, 0), at(-7, 12), at(-6, 23), at(6, 23), at(7, 12), at(3, 0)], GY, { angle: a, wander: .8, inset: .8 });
    s.line([at(-5.5, 24), at(5.5, 24)], { w: .7, noBreak: true }); s.line([at(-2, 28), at(-2.4, 44)], { w: .6, noBreak: true }); s.line([at(2, 28), at(2.6, 44)], { w: .6, noBreak: true });
  };
  const tray = (t, side, len, k) => {
    const at = along(mast.spine, t), rise = -.32 - (1 - t) * .05, e = [at.p[0] + side * len, at.p[1] + len * Math.tan(rise) * .8], b = tube([at.p, [lerp(at.p[0], e[0], .55), at.p[1] + 4], e], 10 * k + 1, 7 * k), F = [];
    const n = 7, wide = 44 * k;
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, q = [e[0] + u * wide, e[1] - 24 * k + Math.abs(u) * 7 * k]; s.part(tube([e, [lerp(e[0], q[0], .6), e[1] - 8 * k], q], 5 * k, 4 * k), STALK, { w: 1 }); F.push([q, UP + u * .5 + s.rand(-.06, .06), Math.abs(u)]); }
    s.part(b, STALK, { w: 1.4 }); F.sort((x, y) => y[2] - x[2]); for (const [q, a] of F) flower(q, a, k * 1.02);
    // the bract under the branch
    const m = go(at.p, side > 0 ? 0 : PI, 6); s.part(spline([[m[0], m[1] - 8], [m[0] + side * 26 * k, m[1] - 5], [m[0] + side * 44 * k, m[1] + 6 * k + 8], [m[0] + side * 18 * k, m[1] + 14 * k], [m[0], m[1] + 16 * k]], true, 2), mix(C.tan, C.rust, .25), { w: 1.2 });
  };
  // lowest first, so each tier stands in front of the one below only where they meet
  const T = [[.965, -1, 58, .62], [.93, 1, 84, .7], [.875, -1, 118, .8], [.825, 1, 146, .86], [.765, -1, 176, .94], [.71, 1, 200, .98], [.65, -1, 226, 1.04], [.585, 1, 238, 1.06], [.52, -1, 250, 1.08]];
  for (const q of T) tray(...q);
  s.part(mast, STALK, { w: 1.9, paint: { dry: 1.6, wet: .4 } });
  { const e = mast.spine.at(-1); for (const u of [-1, 1, -.5, .5, 0]) s.part(tube([[e[0], e[1] + 6], [e[0] + u * 14, e[1] - 4], [e[0] + u * 24, e[1] - 10 + Math.abs(u) * 10]], 5, 4), STALK, { w: 1 }), flower([e[0] + u * 24, e[1] - 12 + Math.abs(u) * 10], UP + u * .55, .72); }
  for (const f of [-.3, .25]) s.line(mast.spine.map((p, i) => { const t = i / mast.spine.length, w = lerp(22, 5.5, t); return [p[0] + f * w * 2 * .8, p[1]]; }).slice(20, -20), { w: .7 });
  for (let i = 0; i < 9; i++) { const t = .2 + i * .037, side = i % 2 ? 1 : -1, at = along(mast.spine, t), w = 21 - t * 16, x = at.p[0] + side * w * .1, y = at.p[1]; s.part(spline([[x - side * w * .9, y + 8], [x - side * 2, y - 16], [x + side * (w + 12), y - 46], [x + side * w * .98, y - 10], [x + side * w * .9, y + 6]], false, 2), i % 3 ? mix(C.tan, GY, .3) : mix(C.tan, C.rust, .3), { w: 1.2 }); s.line([[x, y - 4], [x + side * (w + 6), y - 36]], { w: .6, noBreak: true }); }

  // ---- the leaves in front
  s.reseed(13);
  leafAt([[474, 1140], [286, 1062], [84, 1010]], 45, G[3], { lit: -1 });
  leafAt([[526, 1140], [716, 1096], [916, 1050]], 45, G[1]);
  leafAt([[490, 1140], [430, 1010], [398, 850]], 45, G[2], { lit: -1 });
  leafAt([[512, 1140], [574, 1020], [566, 902]], 44, G[0]);
  leafAt([[482, 1150], [330, 1110], [218, 1140], [166, 1236]], 46, G[1], { lit: -1 });
  leafAt([[522, 1150], [630, 1104], [718, 1140], [752, 1206]], 44, G[2], { teeth: 11 });
  leafAt([[494, 1156], [436, 1110], [372, 1140], [330, 1246]], 44, G[0], { lit: -1, teeth: 11 });
  leafAt([[504, 1146], [566, 1112], [622, 1160], [628, 1272]], 36, G[3], { teeth: 11 });
  leafAt([[500, 1160], [496, 1080], [488, 984]], 40, G[1], { teeth: 10 });
  s.part(blob([500, 1160], 52, 22, { seed: 4 }), mix(C.tan, C.rust, .3), { w: 1.6 }); s.hatch([[462, 1160], [500, 1164], [538, 1160]], 11, { w: .8, gap: 7 });
  return s;
};
