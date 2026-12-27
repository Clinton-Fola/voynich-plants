// Shoalwort. An invented plant.
//   roots    the stem runs down into one great barbed fish hook, with a few hair roots
//   stem     a single tall stem that arches over at the top like a fishing rod
//   leaves   fish. Each is fixed to the stem by its mouth and trails its forked tail, so a shoal seems to swim up the plant
//   flower   a ring of blue petals with cork floats; under it hangs a net that has caught the plant's own red fruits
//   bud      a small furled net, still empty, on a side stalk
//   colours  sea green, ochre bellies, dull blue, madder red
//   strange  everything about it is fishing
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], Q = Math.PI / 2;
const STEM = mix(C.sap, C.olive, .4), BLUE = '#3f6484', RED = '#b8402c', BACKS = [C.teal, mix(C.sap, C.teal, .4), mix(C.sap, C.olive, .3), C.tealDeep], BELLY = '#d3a24c', CORK = '#c08a4a';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 26, title: 'Shoalwort' });

  // a fish: mouth at p, tail trailing in direction a. up = which side of the body is the back
  const fish = (p, a, L, { deep = .2, bend = .1, back = BACKS[0] } = {}) => {
    const up = Math.cos(a) > 0 ? -1 : 1, mid = spline([p, go(go(p, a, L * .5), a - Q, L * bend * -up), go(p, a, L)], false, 2);
    const P = (t, v) => { const q = along(mid, Math.min(t, 1)); return go(q.p, q.a + Q, v * up * L); };     // v > 0 is the back
    const prof = (t) => deep * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(t / .92, 1), .72)), .8) + .028 - .016 * t;
    const fin = (pts, rays) => { s.part(spline(pts, true, 1.5), mix(back, C.olive, .45), { w: 1.3, paint: { angle: a, wander: 1.2, inset: .8 } }); for (const r of rays) s.line(r, { w: .6, noBreak: true }); };
    // fins and tail, drawn first so the body covers where they start
    fin([P(.26, prof(.26) * .7), P(.34, prof(.34) + .1), P(.44, prof(.44) + .085), P(.55, prof(.55) + .085), P(.68, prof(.68) + .035), P(.7, prof(.7) * .5)], [.34, .41, .48, .55, .62].map((t) => [P(t - .03, prof(t) * .9), P(t + .03, prof(t) + .065 - (t - .34) * .08)]));
    fin([P(.56, -prof(.56) * .6), P(.64, -prof(.64) - .09), P(.72, -prof(.72) - .05), P(.72, -prof(.7) * .5)], [.62, .67].map((t) => [P(t - .03, -prof(t)), P(t + .01, -prof(t) - .06)]));
    const T = (x, v) => go(go(p, a, L * 0), 0, 0) && (() => { const e = along(mid, 1), q = go(e.p, e.a, x * L); return go(q, e.a + Q, v * up * L); })();
    const k = s.rand(.9, 1.1);
    fin([T(-.12, .02), T(.02, .05), T(.13, .15 * k), T(.2, .2 * k), T(.17, .1), T(.1, .005), T(.17, -.09), T(.19, -.18 * k), T(.12, -.14 * k), T(.02, -.05), T(-.12, -.02)],
      [-.13, -.09, -.045, .045, .09, .14].map((v) => [T(-.01, v * .2), T(.13, v * 1.05)]));
    // body
    const n = 13, top = [], bot = []; for (let i = 0; i <= n; i++) { const t = i / n; top.push(P(t, prof(t))); bot.push(P(t, -prof(t) * .92)); }
    s.part({ outline: spline([go(p, a + Math.PI, 5), ...top, T(.035, .004), T(.075, -.004), ...bot.reverse()], true, 2), mid, angle: a }, back, { w: 1.8, rib: false, paint: { wet: .5 } });
    const bel = []; for (let i = 1; i <= 11; i++) bel.push(P(i / 12, -prof(i / 12) * .28)); for (let i = 11; i >= 1; i--) bel.push(P(i / 12, -prof(i / 12) * .86));
    s.paint(spline(bel, true, 2), BELLY, { angle: a, wander: 1.5, dry: 1.5 });
    // scales: one scalloped line per row, curving with the body
    s.at(s.z + 1);
    const rows = Math.round(L / 19);
    for (let r = 0; r < rows; r++) { const t = .31 + r * .6 / rows, h = prof(t) * .92, m = Math.max(3, Math.round(h * L / 6)), pts = [];
      for (let i = 0; i <= m * 4; i++) { const u = i / (m * 4) * 2 - 1, v = u * h * .98; pts.push(P(t + .035 * (1 - u * u) + .017 * Math.abs(Math.sin(i / 4 * Math.PI + (r % 2) * Q)), v)); }
      s.line(pts, { w: .75, noBreak: true, wob: .2 }); }
    s.line(spline([P(.235, prof(.235) * .96), P(.285, prof(.27) * .4), P(.285, -prof(.27) * .4), P(.23, -prof(.23) * .85)], false, 1.5), { w: 1.6, noBreak: true });
    s.line(spline([P(.2, prof(.2) * .7), P(.235, 0), P(.2, -prof(.2) * .6)], false, 1.5), { w: .7, noBreak: true });
    s.line(spline([P(.02, -.004), P(.06, -.022), P(.095, -.045)], false, 1), { w: 1.2, noBreak: true });
    const e = P(.135, prof(.135) * .34), er = L * .027 + 1.5; s.part(blob(e, er, er, { seed: s.sd() }), '#e6d6a4', { w: 1.2 }); s.dots([e], { r: er * .5, op: 1 });
    // side fin, over the scales
    const f = spline([P(.3, -.01), P(.37, .025), P(.47, .0), P(.5, -.05), P(.42, -.075), P(.33, -.055)], true, 1.5);
    s.part(f, mix(back, BELLY, .45), { w: 1.2, paint: { angle: a, wander: 1 } }); for (const v of [-.005, -.025, -.045]) s.line([P(.32, -.02 + v * .3), P(.46, v - .008)], { w: .6, noBreak: true });
  };

  const hangNet = (c, R, H, full) => {  // c = middle of the rim
    const wid = (t) => R * (full ? (t < .55 ? 1 - .14 * Math.sin(t / .55 * Math.PI) + .1 * t : 1.055 * Math.sqrt(Math.max(0, 1 - ((t - .55) / .45) ** 2))) : (1 - t) * .8 + .12 * Math.sin(t * Math.PI));
    const sway = (t) => (full ? 16 : -8) * Math.sin(t * 2.6), N = (t, u) => [c[0] + sway(t) + wid(t) * u, c[1] + H * t + (1 - u * u) * R * .16 * (1 - t * .5)];
    const L = [], Rr = []; for (let i = 0; i <= 16; i++) { L.push(N(i / 16, -1)); Rr.push(N(i / 16, 1)); }
    const bag = spline([...L, ...Rr.reverse().slice(1)], true, 2);
    s.part(bag, '#cfd3b4', { w: 1.4, paint: { angle: Q, wet: .25, streak: .5, dry: 2 } });
    if (full) for (const [u, t, r] of [[-.5, .53, 25], [.42, .5, 27], [.0, .57, 29], [-.68, .69, 26], [.68, .67, 27], [-.25, .72, 31], [.28, .73, 30], [-.42, .86, 25], [.42, .86, 25], [.02, .89, 27]]) {
      const p = N(t, u), b = blob(p, r, r * .96, { seed: s.sd() }); s.part(b, mix(RED, C.ochre, s.rand(0, .25)), { w: 1.4, paint: { wet: .7 } });
      s.paint(blob([p[0] - r * .3, p[1] - r * .3], r * .28, r * .2, { seed: s.sd() }), shade(RED, .45), {}); s.line([[p[0] - 3, p[1] - r + 1], [p[0] + 2, p[1] - r - 9]], { w: 1.4, noBreak: true }); s.dots([p, [p[0] + 7, p[1] + 9], [p[0] + 11, p[1] - 2]], { r: 1, gap: 6 }); }
    s.at(s.z + 1);
    // the mesh: two sets of slanting cords, knotted where they cross
    const k = full ? 9 : 5, turns = full ? 1.15 : .7;
    for (const d of [-1, 1]) for (let i = -k * 2; i <= k * 2; i++) { const pts = []; for (let j = 0; j <= 40; j++) { const t = j / 40 * .985, u = i * 2 / k + d * t * turns * 2; if (u > -1 && u < 1) pts.push(N(t, Math.sin(u * Q))); } if (pts.length > 2) s.line(spline(pts, false, 3), { w: full ? 1.25 : .9, noBreak: true, wob: .4, color: '#3b2a1c' }); }
    return N;
  };

  // ---- root: the hook
  const main = tube([[470, 1130], [462, 960], [482, 780], [470, 590], [486, 400], [560, 235], [680, 170], [762, 208], [772, 268]], 26, 8);
  s.reseed(3);
  for (const pts of [[[466, 1150], [420, 1172], [372, 1166], [330, 1190]], [[470, 1158], [528, 1168], [580, 1158], [640, 1182]], [[462, 1190], [420, 1216], [392, 1262]], [[474, 1140], [540, 1138], [596, 1118]], [[462, 1140], [408, 1140], [360, 1122]]]) s.part(root(pts, 9, 1), C.tan, { w: 1.1 });
  const HOOK = mix(C.tan, C.rust, .35);
  // shank, bend, point and barb in one outline
  const hook = spline([[456, 1112], [452, 1180], [450, 1250], [470, 1318], [530, 1358], [600, 1350], [650, 1305], [664, 1244], [662, 1192], [646, 1222], [612, 1246], [634, 1256], [630, 1290], [594, 1320], [540, 1324], [500, 1296], [484, 1244], [484, 1180], [486, 1112]], true, 2);
  s.part(hook, HOOK, { w: 1.9, paint: { angle: Q, wet: .6 } });
  s.hatch(spline([[468, 1140], [466, 1240], [488, 1310], [540, 1342], [604, 1334], [644, 1290]], false, 2), 11, { w: .7, gap: 7 });
  for (const [x, y, dx, dy] of [[474, 1322, -26, 26], [530, 1356, -8, 26], [596, 1350, 14, 24]]) s.line(spline([[x, y], [x + dx * .4, y + dy * .7], [x + dx, y + dy]], false, 2), { w: 1.2, noBreak: true });

  // ---- side stalk with the furled net
  const side = s.part(tube([along(main.spine, .5).p, [400, 440], [330, 300], [256, 262], [214, 312]], 11, 6), STEM, { w: 1.5 });
  s.reseed(9);
  hangNet([212, 330], 40, 150, false);
  for (const [a, l] of [[2.7, 44], [.45, 44], [2.1, 40], [1.05, 40], [1.57, 38]]) { const t = go([212, 314], a, l); s.part(spline([[205, 310], go([212, 314], a - .5, l * .6), t, go([212, 314], a + .5, l * .6), [219, 310]], true, 1.5), BLUE, { w: 1.3, paint: { angle: a } }); s.line([go([212, 314], a, 8), go([212, 314], a, l * .75)], { w: .7, noBreak: true }); }
  s.part(blob([213, 308], 15, 11, { seed: 4 }), STEM, { w: 1.4 });

  // ---- the shoal, top to bottom
  s.reseed(21);
  const shoal = [[.545, -1, .95, 190, 0], [.5, 1, .62, 205, 1], [.44, -1, .72, 265, 2], [.375, 1, .7, 270, 0], [.32, -1, .42, 285, 1], [.255, 1, .38, 330, 3], [.2, -1, .3, 330, 0], [.135, 1, .22, 300, 2], [.09, -1, .02, 260, 3]];
  for (const [t, sd, dip, L, c] of shoal) { const q = along(main.spine, t); fish(go(q.p, sd > 0 ? 0 : Math.PI, 3), sd > 0 ? dip : Math.PI - dip, L, { deep: s.rand(.15, .185), bend: s.rand(.03, .11), back: BACKS[c] }); }
  s.part(main, STEM, { w: 1.8 });
  s.at(s.z + 1); for (const off of [-.25, .2]) { const pts = []; for (let i = 1; i < 38; i++) { const q = along(main.spine, i / 40), w = 26 + (8 - 26) * i / 40; pts.push(go(q.p, q.a + Q, w * off + s.rand(-1, 1))); } s.line(spline(pts, false, 3), { w: .7 }); }
  // the hook is whipped to the stem with red thread
  { const pts = []; for (let i = 0; i <= 6; i++) pts.push([452 - (i % 2) * 2.5, 1100 + i * 8]); for (let i = 6; i >= 0; i--) pts.push([488 + (i % 2) * 2.5, 1097 + i * 8]);
    s.part(spline(pts, true, 1.5), RED, { w: 1.6, paint: { angle: 0, wander: 1 } }); for (let i = 1; i < 12; i++) s.line(spline([[452, 1100 + i * 4], [470, 1103 + i * 4], [488, 1097 + i * 4]], false, 2), { w: .8, noBreak: true });
    s.line(spline([[488, 1140], [506, 1134], [516, 1120], [530, 1122]], false, 2), { w: 1.3, noBreak: true, color: '#7c2a1c' }); }
  // little lips where each fish holds on
  for (const [t, sd] of shoal) { const q = along(main.spine, t), p = go(q.p, sd > 0 ? 0 : Math.PI, 8); s.part(blob(p, 8, 10, { seed: s.sd() }), mix(STEM, BELLY, .5), { w: 1.2 }); s.line([[p[0] - 4, p[1]], [p[0] + 4, p[1] + 1]], { w: .8, noBreak: true }); }

  // ---- the flower
  s.reseed(33);
  const c = [772, 334], petal = (a, l, w) => { const o = [772, 282], P = (x, y) => go(go(o, a, x * l), a + Q, y * l); s.part(spline([P(0, .06), P(.3, w * .7), P(.65, w), P(.9, w * .6), P(1.03, .04), P(.92, -w * .55), P(.65, -w), P(.3, -w * .7), P(0, -.06)], true, 2), mix(BLUE, C.teal, s.rand(0, .3)), { w: 1.6, paint: { angle: a, wet: .5 } });
    for (const v of [-.6, -.3, 0, .3, .6]) s.line(spline([P(.12, v * w * .4), P(.5, v * w), P(s.rand(.74, .88), v * w * .9)], false, 2), { w: .65, noBreak: true }); };
  for (const [a, l] of [[-2.75, 112], [-.4, 116], [-2.2, 84], [-.95, 86]]) petal(a, l, .23);
  const N = hangNet(c, 108, 330, true);
  s.at(s.z + 1); { const rim = []; for (let i = 0; i <= 20; i++) rim.push(N(0, i / 10 - 1)); s.line(rim, { w: 2.6, noBreak: true }); }
  for (const u of [-1, -.68, -.34, 0, .34, .68, 1]) { const p = N(0, u); s.part(blob(p, 14, 10, { seed: s.sd(), rotA: u * -.4 }), CORK, { w: 1.4 }); s.line([[p[0], p[1] - 8], [p[0] + 1, p[1] + 8]], { w: 1, noBreak: true }); }
  for (const [a, l] of [[2.83, 132], [.32, 134], [2.25, 72], [.9, 74], [1.57, 64]]) petal(a, l, .24);
  s.part(blob([772, 280], 26, 19, { seed: 6 }), STEM, { w: 1.6 }); for (const x of [-13, -4, 5, 14]) s.line([[772 + x * .5, 266], [772 + x, 293]], { w: .7, noBreak: true });
  return s;
};
