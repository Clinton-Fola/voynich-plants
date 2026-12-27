// White yam (Dioscorea rotundata), grown up a stake.
//   roots      one big cylindrical brown tuber with thin feeding roots, a second one cut to show white flesh
//   stem       a thin round vine twining to the right round a pole, small prickles near the base
//   leaves     opposite, heart-shaped with a long drip tip, glossy green, 5 to 7 veins that curve from base to tip
//   flowers    tiny pale beads on thin spikes from the leaf joints
//   fruit      hanging capsules with three broad papery wings
//   colours    dark green leaves, earth brown tuber, cream flesh, straw capsules
//   recognise  the twining vine on its pole, the curved leaf veins, the great tuber
import { Sheet, C, tube, root, blob, spline, along, offset, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const frame = (p, a, L, bend = 0) => (x, y) => { const v = y + bend * x * x; return [p[0] + L * (Math.cos(a) * x - Math.sin(a) * v), p[1] + L * (Math.sin(a) * x + Math.cos(a) * v)]; };
const VINE = mix(C.sap, C.olive, .35), BARK = '#8a5f3c', POLE = '#b08d5c', STRAW = '#c9a254';
const LEAFS = [mix(C.sapDeep, C.olive, .12), mix(C.sap, C.olive, .2), mix(C.teal, C.sap, .45)];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 67, title: 'Yam' });
  // ---- the vine's path round the pole: it rises left to right in front, right to left behind
  const poleX = (y) => 505 + 14 * Math.sin(y / 260), TOP = 120, BOT = 985, TURNS = 5;
  const vine = [];
  for (let i = 0; i <= 260; i++) { const t = i / 260, y = BOT - (BOT - TOP) * t, ph = -Math.PI / 2 + t * TURNS * 2 * Math.PI; vine.push({ p: [poleX(y) + Math.sin(ph) * (27 - 7 * t), y], front: Math.cos(ph) > -.05, t }); }
  const at = (t) => { const i = Math.round(t * 260); return vine[i].p; };
  const strands = (front) => { let run = []; const out = []; for (const v of vine) { if (v.front === front) run.push(v); else if (run.length) { out.push(run); run = []; } } if (run.length) out.push(run); return out.filter((r) => r.length > 4); };
  const wide = (t) => 13 - 7 * t;

  // ---- below ground
  s.reseed(1);
  const CR = [495, 1000];
  for (const [dx, dy, b] of [[-250, 60, -20], [-190, 20, -26], [-300, 130, 10], [230, 40, -26], [300, 100, -14], [180, 8, -18]]) {
    const e = [CR[0] + dx, CR[1] + dy], r = s.part(root([[CR[0] + dx * .04, CR[1] + 4], [CR[0] + dx * .4, CR[1] + dy * .3 + b], [CR[0] + dx * .75, CR[1] + dy * .8 + b * .4], e], 8, 1), C.tan, { w: 1 });
    for (const t of [.45, .65, .82]) { const q = along(r.spine, t); s.line(spline([q.p, go(q.p, q.a + .8, 16), go(q.p, q.a + 1.1, s.rand(26, 44))], false, 2), { w: .7, noBreak: true }); }
  }
  // the young second tuber, cut across
  const small = [[540, 1010], [600, 1030], [660, 1075], [716, 1130], [744, 1200], [738, 1258], [690, 1282], [640, 1262], [612, 1196], [580, 1120], [545, 1060], [520, 1030]];
  const so = spline(small, true, 2); s.part(so, BARK, { w: 1.7, paint: { angle: 1.1, wet: .5, streak: 1.3 } });
  for (let i = 0; i < 26; i++) { const t = s.rand(.15, .92), m = along(spline([[560, 1040], [640, 1120], [690, 1250]], false, 2), t), q = go(m.p, m.a + Math.PI / 2, s.rand(-34, 34)); s.line([q, go(q, m.a + 1.5, s.rand(6, 16))], { w: .7, noBreak: true }); }
  const face = blob([690, 1264], 62, 36, { rotA: -.12, seed: 4, squash: 0 }); s.part(face, '#efe3c2', { paper: '#fbf5e2', w: 1.5, paint: { wet: .15, streak: .3 } });
  s.outline(blob([690, 1264], 54, 29, { rotA: -.12, seed: 5, squash: 0 }), { w: .7 });
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34); s.dots([[690 + Math.cos(a) * 46 * r, 1264 + Math.sin(a) * 23 * r]], { r: 1.1 }); }
  // the great tuber
  const big = spline([[470, 1000], [420, 1030], [362, 1080], [322, 1150], [306, 1230], [318, 1310], [356, 1352], [410, 1358], [462, 1338], [492, 1272], [508, 1190], [520, 1100], [522, 1030], [510, 1000]], true, 2);
  const axis = spline([[494, 1010], [446, 1090], [414, 1200], [392, 1345]], false, 2);
  s.part(big, BARK, { w: 2, paint: { angle: 1.8, wet: .7, streak: 1.4 } });
  s.paint(spline([[420, 1070], [368, 1130], [340, 1220], [350, 1290], [374, 1240], [396, 1150], [440, 1085]], true, 2), shade(BARK, .28), { angle: 1.8 });
  for (let i = 0; i < 70; i++) { const m = along(axis, s.rand(.08, .95)), wd = 30 + 66 * Math.sin(Math.PI * Math.min(.62, .1 + (m.p[1] - 1000) / 460)), u = s.rand(-.88, .88), q = go(m.p, m.a + Math.PI / 2, u * wd); s.line(spline([q, go(q, m.a + 1.57 + u * .4, 8), go(q, m.a + 1.57 + u * .8, s.rand(12, 26))], false, 2), { w: .75, noBreak: true }); }
  for (let i = 0; i < 30; i++) { const q = big[Math.floor((.08 + i / 34 * .84) * big.length)], a = Math.atan2(q[1] - 1190, q[0] - 418); if (q[1] > 1050) s.line(spline([q, go(q, a + .2, 10), go(q, a + s.rand(-.5, .5), s.rand(16, 30))], false, 2), { w: .7, noBreak: true }); }

  // ---- the vine behind the pole, the pole, then the vine in front
  s.reseed(2);
  s.part(tube(vine.filter((_, i) => i % 4 === 0).map((v) => v.p), wide(0), wide(1)), VINE, { w: 1.4 });
  const pl = []; for (let y = 1008; y >= 59; y -= 94.8) pl.push([poleX(y), y]);
  const pole = s.part(tube(pl, 25, 17), POLE, { w: 1.6, paint: { streak: 1.4 } }); s.hatch(pole.spine, 8, { w: .6, gap: 12, len: .8 });
  s.part(blob([poleX(60), 58], 10, 6, { seed: 2 }), shade(POLE, .3), { w: 1.2 });
  for (const y of [905, 640, 330]) s.outline(blob([poleX(y) + 2, y], 4, 7, { seed: y }), { w: .9 });

  // ---- a heart leaf on its long stalk
  const heart = (from, a0, stalk, a1, L, W, color, { bend = 0, fold = false } = {}) => {
    const j = go(go(from, a0, stalk * .6), (a0 + a1) / 2, stalk * .4);
    s.part(tube([from, go(from, a0, stalk * .5), j], 5.5, 4), VINE, { w: 1.1 });
    const f = frame(j, a1, L, bend), k = W, r = () => s.rand(.94, 1.06), pts = [[0, 0], [-.07, .11 * r()], [-.17, .26 * r()], [-.15, .42 * r()], [.02, .52 * r()], [.26, .49 * r()], [.5, .34 * r()], [.7, .17 * r()], [.86, .06], [1.06, .01]];
    const out = spline([...pts.map(([x, y]) => f(x, y * k)), ...pts.slice(1, -1).reverse().map(([x, y]) => f(x * r(), -y * k * r()))], true, 2);
    s.part({ outline: out, mid: spline([f(0, 0), f(.5, 0), f(1, 0)], false, 2), angle: a1 }, color, { w: 1.7, paint: { wet: .6 } });
    for (const sd of [-1, 1]) {
      const ribs = [[[.0, 0], [.1, .13], [.4, .19], [.7, .09], [.9, .015]], [[0, 0], [.02, .22], [.25, .34], [.5, .26], [.68, .14]], [[0, 0], [-.06, .17], [-.06, .32], [.08, .42], [.26, .41]]].map((v) => spline(v.map(([x, y]) => f(x, sd * y * k)), false, 2));
      ribs.forEach((r2, i) => s.line(r2, { w: 1.05 - i * .12, noBreak: true }));
      const mid = spline([f(0, 0), f(.5, 0), f(1, 0)], false, 2);
      for (let i = 0; i < 6; i++) { const t = .16 + i * .12; s.line([along(mid, t).p, along(ribs[0], t + .1).p], { w: .45, noBreak: true }); if (i < 5) s.line([along(ribs[0], t + .1).p, along(ribs[1], t + .22).p], { w: .45, noBreak: true }); }
    }
    s.part(blob(j, 5, 5, { seed: 3 }), VINE, { w: 1 });
  };
  // a thin spike of tiny flowers
  const spike = (from, a, L, drop) => { const m = spline([from, go(from, a, L * .45), [go(from, a, L * .9)[0], go(from, a, L * .9)[1] + drop]], false, 2); s.line(m, { w: 1.2, noBreak: true }); for (let t = .16; t < 1; t += 11 / L) { const q = along(m, t); s.part(blob(go(q.p, q.a + 1.57 * (Math.round(t * L / 11) % 2 ? 1 : -1), 5), 4.6, 4, { seed: Math.round(t * 99) }), '#e6d69a', { w: .9, paper: '#fbf5e2' }); } };
  // a hanging capsule: two wings side on and the third toward us
  const capsule = (p, a, k) => {
    const f = frame(p, a, k);
    s.line([p, f(-.25, 0)], { w: 1.4, noBreak: true });
    for (const sd of [-1, 1]) { s.part(spline([f(0, 0), f(.02, sd * .28), f(.25, sd * .52), f(.6, sd * .55), f(.88, sd * .32), f(.94, 0)], true, 1.5), STRAW, { w: 1.3 }); for (const y of [.16, .3, .42]) s.line(spline([f(.1, sd * y * .6), f(.45, sd * y * 1.1), f(.84, sd * y * .6)], false, 2), { w: .5, noBreak: true }); }
    s.part(spline([f(-.04, 0), f(.2, .14), f(.55, .17), f(.96, 0), f(.55, -.1), f(.2, -.08)], true, 1.5), shade(STRAW, .3), { w: 1.2 }); s.line([f(.98, 0), f(1.08, .02)], { w: 1.4, noBreak: true });
  };

  // ---- spikes and capsules sit behind the leaves
  s.reseed(3);
  spike(at(.88), -1.1, 105, 14); spike(at(.88), -.8, 110, 14);
  { const p = at(.29), m = spline([p, [350, p[1] - 28], [265, p[1] + 14], [238, p[1] + 100]], false, 2); s.part(tube([p, [350, p[1] - 28], [265, p[1] + 14], [238, p[1] + 100]], 5, 3), VINE, { w: 1 }); capsule(go(along(m, .55).p, 1.6, 18), 1.6, 64); capsule(go(along(m, .8).p, 2.3, 16), 2.35, 62); capsule(go(along(m, 1).p, 1.4, 14), 1.45, 62); capsule(go(along(m, .86).p, .5, 18), .75, 58); }

  // ---- leaves in opposite pairs, big below
  s.reseed(4);
  const P = Math.PI;
  heart(at(.1), -.35, 90, .42, 225, 1, LEAFS[0], { bend: .08 }); heart(at(.1), P + .3, 80, P - .35, 215, 1.02, LEAFS[1], { bend: -.1 });
  heart(at(.3), -.05, 105, .3, 215, .98, LEAFS[1], { bend: .1 }); 
  heart(at(.5), P + .35, 100, P - .2, 235, 1, LEAFS[0], { bend: -.08 }); heart(at(.5),   .3, 92, .3, 160, 1, LEAFS[2], { bend: -.06 });
  heart(at(.7), -.4, 85, -.02, 190, 1, LEAFS[0], { bend: .1 }); heart(at(.7), P + .1, 75, P - .5, 160, 1, LEAFS[1], { bend: .08 });
  heart(at(.88), P + .4, 60, P + .05, 165, 1, LEAFS[2], { bend: -.1 }); heart(at(.88), -.3, 70, -.1, 140, .95, LEAFS[1], { bend: .12 });

  spike(at(.50), -.28, 215, 22); spike(at(.50), -.62, 150, 22); spike(at(.50), -.95, 95, 10);

  // ---- vine in front, with prickles low down
  s.reseed(5);
  for (const r of strands(true)) {
    const t = tube(r.filter((_, i) => i % 4 === 0 || i === r.length - 1).map((v) => v.p), wide(r[0].t), wide(r.at(-1).t));
    const body = [...t.left, ...[...t.right].reverse()]; s.at(s.z + 1); s.paperFill(body); const i0 = Math.max(0, vine.indexOf(r[0]) - 1), i1 = Math.min(vine.length, vine.indexOf(r.at(-1)) + 2), lt = tube(vine.slice(i0, i1).filter((_, i, l) => i % 4 === 0 || i === l.length - 1).map((v) => v.p), wide(r[0].t), wide(r.at(-1).t)); s.paint([...lt.left, ...[...lt.right].reverse()], VINE, { angle: -1, inset: .6, wander: 1 }); s.line(t.left, { w: 1.5, noBreak: true }); s.line(t.right, { w: 1.5, noBreak: true }); // no line across the ends, so it runs on behind the pole
    s.hatch(t.spine, 2, { w: .5, gap: 9 });
    if (r[0].t < .45) for (const u of [.25, .5, .75]) for (const sd of [-1, 1]) { const q = along(t.spine, u + sd * .05), b = go(q.p, q.a + sd * 1.57, wide(r[0].t) / 2); s.line([b, go(b, q.a + sd * 1.3, 9)], { w: 1.4, noBreak: true }); }
  }
  // the growing tip
  { const p = at(1); const tip = [[p[0], p[1]], [p[0] - 8, p[1] - 30], [p[0] + 26, p[1] - 62], [p[0] + 64, p[1] - 66], [p[0] + 82, p[1] - 44], [p[0] + 64, p[1] - 34]]; const tt = s.part(tube(tip, 6, 2), VINE, { w: 1.2 }); heart(along(tt.spine, .45).p, -.9, 16, -.6, 46, .8, LEAFS[1]); heart(along(tt.spine, .3).p, P + .7, 16, P + .5, 50, .8, LEAFS[2]); }
  // crown
  s.part(blob([494, 1000], 34, 19, { lumps: 5, seed: 9 }), mix(BARK, POLE, .4), { w: 1.5 }); s.hatch([[472, 1002], [494, 998], [516, 1002]], 9, { w: .7, gap: 6 });
  return s;
};
