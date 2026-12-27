// Cradlewort (invented). A plant that rocks its own seeds to sleep.
//   root     a pair of curved wooden rockers on turned legs, with fine rootlets along the underside
//   stem     smooth, green, throwing long boughs that bend over at the tip
//   leaves   heart-shaped, each with its upper edge turned down like a blanket, showing the pale side
//   fruit    a pod like a boat with a ribbed hood, slung by two twisted cords from the end of a bough
//   seed     one to a pod, wound in striped bands, with a sleeping face and two seed leaves on its head
//   flower   one nodding nightcap of three frilled skirts, beaded stamens hanging out of it like the toy over a cot
//   stages   a pod still shut, two with the seed asleep, one empty after the seed has got up and gone
//   colours  leaf green, moss, faded blue, rose, cream, wood brown
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const BLUE = '#5a7c9c', ROSE = '#b9574c', CREAM = '#ecdcb4', GOLD = '#c8973a', SKIN = '#e2bb8e', G1 = mix(C.sap, C.olive, .3), G2 = mix(C.sap, C.teal, .45), MOSS = mix(C.olive, C.sap, .35), UNDER = mix('#c9c391', C.sap, .2), WOOD = mix(C.tan, C.rust, .4), DARK = '#4a3527';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], PI = Math.PI, UP = -PI / 2, mixp = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 90, title: 'Cradlewort' });
  const cord = (p, q, sag, w = 5) => { const t = tube([p, [lerp(p[0], q[0], .5) + sag, lerp(p[1], q[1], .5)], q], w, w); s.part(t, GOLD, { w: 1 }); const n = Math.round(t.spine.length / 3); for (let i = 1; i < n; i++) { const e = along(t.spine, i / n); s.line([go(e.p, e.a + 2.2, w * .5), go(e.p, e.a - .9, w * .5)], { w: .6, noBreak: true }); } };

  // the pod. P is the bough's tip it hangs from, c its middle, k its size, r how far it has swung, d which way it faces
  const cradle = (P, c, k, r, d, { hull = G2, hood = G1, wrap = [BLUE, CREAM], state = 'asleep' } = {}) => {
    const at = (x, y) => { const X = x * k * d, Y = y * k; return [c[0] + X * Math.cos(r) - Y * Math.sin(r), c[1] + X * Math.sin(r) + Y * Math.cos(r)]; }, sp = (o, cl = true, st = 1.8) => spline(o.map((q) => at(...q)), cl, st), hx = d > 0 ? 0 : PI;
    cord(P, at(118, -14), 6 * d); if (state !== 'shut') cord(P, at(-98, -99), -4 * d);
    if (state === 'shut') { cord(P, at(-108, -16), -6 * d);
      s.part({ outline: sp([[-122, -8], [-80, -34], [0, -46], [80, -36], [124, -14], [152, -40], [146, -10], [104, 32], [40, 58], [-30, 58], [-92, 34]]), mid: [at(-120, -8), at(0, 5), at(124, -12)], angle: r + hx }, hull, { w: 1.8, rib: false, paint: { wet: .5 } });
      for (const y of [-30, -14, 24, 42]) s.line(sp([[-112, -6], [-50, y * .9], [40, y], [122, -14]], false), { w: .7, noBreak: true });
      s.line(sp([[-120, -8], [-50, 6], [40, 7], [124, -14]], false), { w: 1.5, noBreak: true }); s.at(s.z + 1);
      for (let i = 0; i < 8; i++) { const x = -88 + i * 25, y = 5 - Math.abs(i - 3.5) * 1.6; s.line([at(x - 7, y - 9), at(x + 7, y + 9)], { w: 1.8, color: ROSE, noBreak: true }); s.line([at(x + 7, y - 9), at(x - 7, y + 9)], { w: 1.8, color: ROSE, noBreak: true }); }
      return; }
    // inside, far rim
    s.part({ outline: sp([[-118, -12], [-60, -30], [40, -32], [118, -18], [90, 6], [0, 16], [-90, 8]]), mid: [at(-110, -10), at(110, -14)], angle: r + hx }, mix(hull, DARK, .55), { w: 1.5, rib: false });
    // hood, its ribs, and the dark opening with a frill
    s.part({ outline: sp([[-122, 2], [-138, -34], [-126, -76], [-92, -98], [-50, -96], [-20, -74], [-14, -40], [-24, -6]]), mid: [at(-120, 0), at(-30, -70)], angle: r + UP }, hood, { w: 1.8, rib: false, paint: { wet: .5 } });
    for (const [a, b, e] of [[[-128, -10], [-122, -58], [-84, -92]], [[-114, -6], [-108, -56], [-74, -92]], [[-133, -30], [-124, -66], [-98, -94]]]) s.line(sp([a, b, e], false), { w: .8, noBreak: true });
    const fr = []; for (let i = 0; i < 36; i++) { const a = i / 36 * 2 * PI; fr.push([-55 + Math.cos(a) * (i % 2 ? 48 : 42), -44 + Math.sin(a) * (i % 2 ? 50 : 44)]); }
    s.part(sp(fr, true, 1.4), CREAM, { w: 1.3, paper: '#fbf6e8' }); s.part(sp([...Array(12)].map((_, i) => [-55 + Math.cos(i / 6 * PI) * 36, -44 + Math.sin(i / 6 * PI) * 38])), DARK, { w: 1.4, paint: { wet: .4 } });
    if (state === 'asleep') {
      // the body, banded
      const top = [[-46, -36], [-10, -52], [40, -50], [88, -34], [104, -16]], bot = [[104, -8], [70, 12], [0, 18], [-46, 10]], body = sp([...top, ...bot]);
      s.part({ outline: body, mid: [at(-46, -14), at(104, -12)], angle: r + hx }, wrap[0], { w: 1.6, rib: false, paint: { wet: .4 } });
      const T = sp(top, false), B = sp([[-46, 10], [0, 18], [70, 12], [104, -8]], false);
      for (let i = 0; i < 5; i++) { const u = .1 + i * .18, a = along(T, u).p, b = along(B, Math.min(.98, u + .1)).p, a2 = along(T, u + .085).p, b2 = along(B, Math.min(1, u + .19)).p; s.paint([a, a2, b2, b], wrap[1], { angle: r + UP, wet: .1, inset: .4, wander: 1 }); s.line([a, b], { w: 1, noBreak: true }); s.line([a2, b2], { w: 1, noBreak: true }); }
      // two seed leaves, then the head
      for (const [a, l] of [[-2.1, 30], [-1.05, 34]]) { const b = at(-60, -70), A = d > 0 ? a : PI - a, m = go(b, A + r, l * .55); s.part({ outline: spline([b, go(m, A + r + PI / 2, 8), go(b, A + r, l), go(m, A + r - PI / 2, 8)], true, 1.5), mid: spline([b, m, go(b, A + r, l * .95)], false, 2), angle: A + r }, MOSS, { w: 1.2 }); }
      s.part(sp([[-57, -73], [-36, -66], [-28, -46], [-34, -25], [-56, -16], [-78, -26], [-84, -47], [-77, -66]]), SKIN, { w: 1.6, paper: '#f6e6cc', paint: { wet: .3, streak: .5 } });
      s.paint(sp([[-79, -40], [-72, -44], [-67, -37], [-74, -32]]), ROSE, { wet: .1, dry: 2, inset: .3 }); s.paint(sp([[-45, -39], [-39, -42], [-34, -36], [-41, -31]]), ROSE, { wet: .1, dry: 2, inset: .3 }); s.at(s.z + 1);
      for (const x of [-68, -46]) { s.line(sp([[x - 7, -48], [x, -43.5], [x + 7, -48]], false, 1), { w: 1.4, noBreak: true, wob: .2 }); for (const e of [-4, 0, 4]) s.line([at(x + e, -44.5 - Math.abs(e) * .3), at(x + e * 1.5, -40.5)], { w: .7, noBreak: true, wob: .1 }); s.line(sp([[x - 7, -57], [x, -60], [x + 6, -57]], false, 1), { w: .8, noBreak: true, wob: .2 }); }
      s.line(sp([[-57, -46], [-54, -37], [-59, -35]], false, 1), { w: 1, noBreak: true, wob: .2 }); s.line(sp([[-63, -27], [-57, -25], [-51, -28]], false, 1), { w: 1.3, noBreak: true, wob: .2, color: '#7c2c25' });
      for (const x of [-64, -57, -50]) s.line(sp([[x, -72], [x + 2, -66], [x + 5, -63]], false, 1), { w: .7, noBreak: true });
    } else { // the empty bed: loose bands hanging over the side
      s.part({ outline: sp([[-20, -14], [20, -26], [70, -20], [92, -10], [40, 6], [-10, 6]]), mid: [at(-20, -5), at(90, -10)], angle: r + hx }, CREAM, { w: 1.3, rib: false, paper: '#fbf6e8' }); s.line(sp([[-10, -6], [30, -14], [70, -10]], false), { w: .7 }); }
    // the near side of the boat, over everything
    s.part({ outline: sp([[-124, -8], [-80, 2], [0, 8], [70, 2], [118, -16], [150, -46], [150, -14], [108, 34], [44, 64], [-26, 66], [-90, 42]]), mid: [at(-120, 0), at(0, 40), at(120, 0)], angle: r + hx }, hull, { w: 1.9, rib: false, paint: { wet: .5, streak: 1.3 } });
    for (const y of [22, 36, 51]) s.line(sp([[-112 + y * .3, y * .3 + 2], [-50, y], [36, y], [104 - y * .2, y * .35 - 6], [140, -26 + y * .12]], false), { w: .75, noBreak: true });
    for (let i = 0; i < 6; i++) { const x = -78 + i * 32; s.line(sp([[x, 14], [x + 5, 30], [x + 3, 48 - Math.abs(i - 2.5) * 5]], false), { w: .6, noBreak: true }); }
    // frill along the rim
    const e = sp([[-124, -8], [-80, 2], [0, 8], [70, 2], [118, -16]], false), lo = [], up = []; for (let i = 0; i <= 26; i++) { const q = along(e, i / 26); up.push(go(q.p, UP + r, 4 * k)); lo.push(go(q.p, PI / 2 + r, (i % 2 ? 15 : 8) * k)); } s.part([...up, ...spline(lo, false, 1.5).reverse()], state === 'asleep' ? CREAM : mix(CREAM, C.tan, .3), { w: 1.2, paper: '#fbf6e8' }); for (let i = 1; i < 26; i += 2) s.line([mixp(up[i], lo[i], .25), mixp(up[i], lo[i], .7)], { w: .6, noBreak: true });
    if (state !== 'asleep') for (const [x, l, c2] of [[-10, 74, BLUE], [22, 60, CREAM]]) { const b = tube([at(x, 2), at(x - 5, l * .4), at(x + 9, l * .7), at(x - 2, l)], 13 * k, 11 * k); s.part(b, c2, { w: 1.2, paper: '#fbf6e8' }); s.line(b.spine.slice(2, -2), { w: .5, noBreak: true }); }
    s.part(blob(at(118, -15), 6, 6, { seed: 4 }), WOOD, { w: 1.1 }); s.part(blob(at(-98, -98), 6, 6, { seed: 5 }), WOOD, { w: 1.1 });
  };

  // a heart-shaped leaf with its upper side folded down
  const blanket = (from, b, a, L, W, col, fold) => { // fold: +1 or -1, the side turned over
    const pet = tube([from, [lerp(from[0], b[0], .5), lerp(from[1], b[1], .5) - 16], b], 8, 6), at = (x, y) => go(go(b, a, x * L), a + PI / 2, y * W * fold);
    s.part(pet, G1, { w: 1.3 });
    const o = [[0, 0], [-.1, .32], [-.06, .74], [.14, .98], [.42, .9], [.72, .52], [1, .02], [.74, -.38], [.44, -.62], [.14, -.66], [-.06, -.48], [-.09, -.2]].map((q) => at(...q)), mid = spline([b, at(.5, .05), at(1, .02)], false, 2);
    s.part({ outline: spline(o, true, 2), mid, angle: a }, col, { w: 1.8, paint: { wet: .5, streak: 1.3 } });
    for (let i = 0; i < 6; i++) { const t = .04 + i * .145, q = at(t, .04), e = at(t + .16 + (i ? 0 : -.12), .84 - i * .125 - (i ? 0 : .02)); s.line(spline([q, mixp(at(t + .04, .4), mixp(q, e, .5), .5), e], false, 2), { w: .75, noBreak: true }); if (i < 5) for (const f of [.4, .7]) { const u = mixp(q, e, f), v = at(t + .16 + .14 * f, lerp(.04, .74 - i * .125, f)); s.line([u, mixp(u, v, .85)], { w: .45, noBreak: true }); } }
    // the turned-down part: its lower edge falls across the leaf, a little wavy
    const F = [[-.09, -.2], [-.06, -.5], [.14, -.68], [.44, -.64], [.74, -.4], [.99, .0], [.8, -.06], [.66, .02], [.5, -.06], [.34, .06], [.16, -.02], [.02, .07]].map((q) => at(...q));
    s.part({ outline: spline(F, true, 2), mid, angle: a }, UNDER, { w: 1.6, rib: false, paint: { wet: .35 } });
    for (let i = 0; i < 6; i++) { const t = .06 + i * .14; s.line(spline([at(t + .05, -.56 + i * .05 + (i > 3 ? (i - 3) * .08 : 0)), at(t + .02, -.3 + i * .02), at(t, -.08)], false, 2), { w: .65, noBreak: true }); }
    const h = [at(.0, .0), at(.16, -.09), at(.34, -.01), at(.5, -.13), at(.66, -.05), at(.8, -.12)]; s.line(spline(h, false, 2), { w: .8, noBreak: true });
  };

  // ---- root: two rockers, the far one first
  s.reseed(3);
  const rocker = (dx, dy, col) => {
    const X = (x, y) => [x + dx, y + dy], sp0 = spline([X(236, 1204), X(230, 1178), X(206, 1172), X(194, 1202), X(244, 1262), X(360, 1308), X(500, 1322), X(640, 1308), X(744, 1264), X(790, 1208), X(780, 1180), X(756, 1184), X(750, 1208)], false, 3), A = [], B = [];
    for (let i = 0; i <= 90; i++) { const t = i / 90, q = along(sp0, t), w = 3 + 10 * Math.min(1, Math.min(t, 1 - t) / .2); A.push(go(q.p, q.a - PI / 2, w)); B.push(go(q.p, q.a + PI / 2, w)); }
    const arc = { outline: [...A, ...B.reverse()], mid: sp0, angle: 0, spine: sp0 };
    for (let i = 0; i < 19; i++) { const q = along(arc.spine, .2 + i * .033), a = PI / 2 + (500 - q.p[0]) * -.0006 + s.rand(-.3, .3), l = s.rand(26, 52); s.part(root([go(q.p, PI / 2, 8), go(go(q.p, a, 8 + l * .5), 0, s.rand(-6, 6)), go(go(q.p, a, 8 + l), 0, s.rand(-9, 9))], 5, .8), C.tan, { w: .9 }); }
    return () => { s.part(arc, col, { w: 1.8, rib: false, paint: { wet: .5 } }); s.hatch(arc.spine.slice(40, -40), 7, { w: .7, gap: 10 }); };
  };
  const leg = (p, q) => { const n = [], m = [], a = Math.atan2(q[1] - p[1], q[0] - p[0]); const pr = [9, 12, 12, 8, 7, 13, 16, 13, 7, 8, 11, 11, 9]; pr.forEach((w, i) => { const c = mixp(p, q, i / 12); n.push(go(c, a - PI / 2, w)); m.push(go(c, a + PI / 2, w)); }); s.part({ outline: spline([...n, ...m.reverse()], true, 1.6), mid: [p, q], angle: a }, WOOD, { w: 1.5, rib: false }); for (const t of [.2, .32, .64, .76]) { const c = mixp(p, q, t); s.line([go(c, a - PI / 2, 8), go(c, a + PI / 2, 8)], { w: 1, noBreak: true }); } };
  const farR = rocker(12, -36, shade(WOOD, -.18)); leg([478, 1182], [400, 1276]); leg([528, 1182], [616, 1276]); farR();
  const nearR = rocker(0, 0, WOOD); leg([470, 1196], [340, 1302]); leg([524, 1196], [656, 1306]); nearR();

  // ---- stem and boughs
  const stem = tube([[498, 1200], [482, 1030], [510, 840], [486, 640], [504, 420], [500, 250], [446, 160], [372, 172]], 27, 9);
  const on = (t) => along(stem.spine, t).p, bough = (pts, a, b) => { const t = tube(pts, a, b); s.part(t, G1, { w: 1.5, paint: { dry: 1.6 } }); for (const u of [.25, .5, .75]) { const q = along(t.spine, u), w = lerp(a, b, u) / 2; s.line(spline([go(q.p, q.a + PI / 2, w), go(q.p, q.a, 3), go(q.p, q.a - PI / 2, w)], false, 2), { w: .8, noBreak: true }); } return t.spine.at(-1); };
  s.reseed(8);
  blanket(on(.13), [396, 1062], PI - .25, 224, 92, G2, 1); blanket(on(.32), [592, 902], .02, 172, 72, MOSS, -1);
  blanket(on(.565), [404, 566], PI + .35, 160, 74, G2, 1); blanket(on(.6), [588, 470], -.75, 178, 78, G1, -1);
  const e1 = bough([on(.4), [400, 690], [270, 610], [190, 626], [172, 664]], 14, 8), e2 = bough([on(.47), [590, 640], [690, 560], [790, 550], [822, 592]], 14, 8), e3 = bough([on(.2), [580, 1046], [680, 1004], [774, 968], [812, 990]], 11, 7);
  const e4 = bough([on(.68), [420, 440], [280, 400], [168, 392], [146, 416]], 9, 6);

  s.part(stem, G1, { w: 1.9, paint: { dry: 1.6 } });
  for (const f of [-.22, .2]) { const n = stem.spine.length; s.line(stem.spine.map((p, i) => go(p, along(stem.spine, i / (n - 1)).a + PI / 2, lerp(27, 9, i / n) * f)).slice(16, -30), { w: .65 }); }
  for (const t of [.13, .2, .32, .4, .47, .565, .6, .68]) { const q = along(stem.spine, t), w = 16 - t * 9; s.part(blob(q.p, w, 7, { rotA: q.a + PI / 2, seed: s.sd() }), MOSS, { w: 1.3 }); }
  for (let i = -2; i <= 2; i++) { const b = [498 + i * 10, 1196], a = UP + i * .45; s.part(spline([go(b, a - 1.4, 9), go(b, a - .24, 26), go(b, a, 50 - Math.abs(i) * 6), go(b, a + .24, 26), go(b, a + 1.4, 9)], false, 2), i % 2 ? MOSS : G2, { w: 1.3 }); s.line([go(b, a, 6), go(b, a, 36)], { w: .7 }); }
  s.part(blob([498, 1194], 42, 14, { seed: 6 }), WOOD, { w: 1.6 }); s.hatch([[466, 1194], [498, 1197], [530, 1194]], 7, { w: .7, gap: 7 });

  // ---- cradles
  s.reseed(14);
  cradle(e1, [168, 832], 1.08, .09, 1);
  cradle(e2, [806, 760], 1.14, -.07, -1, { hull: G1, hood: G2, wrap: [ROSE, CREAM] });
  cradle(e3, [826, 1076], .72, .12, -1, { hull: MOSS, hood: G1, state: 'empty' });
  cradle(e4, [152, 498], .6, -.06, 1, { hull: G1, state: 'shut' });

  // ---- the flower: three frilled skirts hung one inside the other, the longest first
  s.reseed(19);
  const T = stem.spine.at(-1), ax = PI / 2 + .1, fl = (x, y) => go(go(T, ax, y), ax - PI / 2, x);
  for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, y = 214 + s.rand(-10, 22) - Math.abs(u) * 18, e = fl(u * 62, y); s.line(spline([fl(u * 14, 110), fl(u * 48, 170), e], false, 2), { w: 1, noBreak: true }); for (const [f, r, c] of [[.68, 3.4, GOLD], [.84, 4, ROSE], [1, 6.5, i % 2 ? BLUE : GOLD]]) { const q = fl(u * lerp(48, 62, (f - .6) / .4), lerp(170, y, (f - .68) / .32)); s.part(blob(q, r, r, { seed: s.sd() }), c, { w: 1 }); } }
  const skirt = (len, w, col, n) => {
    const L = [], R = [], hem = [], under = []; for (let i = 0; i <= 10; i++) { const t = i / 10, h = 12 + (w - 12) * (t ** 1.25) * (1 - .06 * Math.sin(t * PI)); L.push(fl(-h, 8 + t * len)); R.push(fl(h, 8 + t * len)); }
    for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2) * 2 - 1; hem.push(fl(u * w * 1.02, 8 + len + 20 * Math.sqrt(Math.max(0, 1 - u * u)) + (i % 2 ? 11 : -1))); under.push(fl(u * w, 8 + len - 13 * Math.sqrt(Math.max(0, 1 - u * u)))); }
    s.part(spline([...L, ...hem, ...R.slice().reverse()], true, 2), col, { w: 1.7, paper: '#fbf6e8', paint: { angle: ax, wet: .45 } });
    for (let i = 3; i < n * 2 - 2; i += 2) { const u = i / (n * 2) * 2 - 1; s.line(spline([fl(u * 14, 26), fl(u * w * .55, len * .6), fl(u * w * .97, len + 14)], false, 2), { w: .75, noBreak: true, color: shade(col, -.5) }); }
    s.line(spline(hem.map((_, i) => { const u = i / (n * 2) * 2 - 1; return fl(u * w * .97, len - 8 + 20 * Math.sqrt(Math.max(0, 1 - u * u)) + (i % 2 ? 5 : 0)); }).slice(2, -2), false, 2), { w: .9, noBreak: true });
  };
  skirt(142, 112, BLUE, 9); skirt(102, 86, CREAM, 8); skirt(62, 58, ROSE, 6);
  for (let i = -2; i <= 2; i++) { const a = ax - i * .42; s.part(spline([go(T, a - 1.2, 9), go(T, a - .28, 26), go(T, a, 48 - Math.abs(i) * 3), go(T, a + .28, 26), go(T, a + 1.2, 9)], false, 2), i % 2 ? G2 : G1, { w: 1.3 }); s.line([go(T, a, 8), go(T, a, 36)], { w: .7 }); }
  s.part(blob(T, 13, 10, { seed: 3 }), MOSS, { w: 1.4 });
  return s;
};
