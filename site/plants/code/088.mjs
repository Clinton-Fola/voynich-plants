// Pavilionwort (invented). A plant that pitches its flower like a tent at a fair.
//   root     a tuber shaped like a tent-peg mallet, banded, with thin rootlets
//   stem     one straight pole with a stripe wound round it, straight up into the roof
//   leaves   square tasselled cushions, quilted and buttoned, on short stalks near the ground
//   flower   petals joined into one swooping striped roof, a scalloped hem with a tassel at each point, two long side petals tied back like curtains
//   tendrils grow from the hem to the ground and peg themselves down with a woody thorn, which roots
//   buds     a tent still furled and tied
//   guest    a small blue flower on its own thin stem, camping underneath
//   colours  brick red, cream, gold, blue, soft green
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const RED = '#b5402d', CREAM = '#eadbb0', GOLD = '#c8973a', BLUE = '#3f6389', G1 = mix(C.sap, C.olive, .25), G2 = mix(C.sap, C.teal, .45), POLE = mix(C.sap, C.olive, .45), WOOD = mix(C.tan, C.rust, .35);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], PI = Math.PI, UP = -PI / 2, mixp = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1200, h: 1400, seed: 88, title: 'Pavilionwort' });
  const tassel = (p, a, k, col = GOLD) => {
    const at = (x, y) => go(go(p, a, y * k), a + PI / 2, x * k);
    s.part([at(-4, 6), at(-9, 32), at(-5, 29), at(-2, 35), at(1, 29), at(5, 34), at(9, 30), at(4, 6)], col, { w: 1.1, paint: { angle: a } });
    for (const x of [-3, 0, 3]) s.line([at(x * .6, 12), at(x * 1.5, 28)], { w: .6, noBreak: true });
    s.part(blob(at(0, 4), 6 * k, 6 * k, { seed: s.sd() }), mix(col, RED, .3), { w: 1.1 });
  };
  const cx = 600, top = 128, eave = 520, RX = 372, RY = 62;
  const roof = (th, h) => { const r = .055 + .945 * h ** 1.75; return [cx + RX * r * Math.cos(th) + (1 - h) * 6, lerp(top, eave, h) + RY * r * Math.sin(th)]; };
  const pole = tube([[600, 1238], [596, 1040], [604, 800], [599, 640], [602, 540]], 30, 22);

  // ---- root: the mallet
  s.reseed(4);
  const rootlet = (p, a, l, w) => { const k = root([p, go(go(p, a, l * .5), a + 1.5, s.rand(-12, 12)), go(go(p, a, l), a + 1.5, s.rand(-20, 20))], w, .9); s.part(k, s.rand(0, 1) > .5 ? C.tan : WOOD, { w: 1 }); };
  for (let i = 0; i < 13; i++) { const x = 490 + i * 18.5; rootlet([x, 1300], PI / 2 + (600 - x) * .006 + s.rand(-.1, .1), s.rand(42, 66), 6.5); }
  for (let i = 0; i < 4; i++) { rootlet([484, 1258 + i * 14], PI - .25 - i * -.05 - i * .16, s.rand(50, 76), 5.5); rootlet([718, 1258 + i * 14], .2 + i * .16, s.rand(50, 80), 5.5); }
  const M = spline([[486, 1236], [540, 1229], [604, 1227], [664, 1230], [716, 1238], [724, 1274], [714, 1310], [660, 1318], [600, 1320], [540, 1317], [488, 1309], [478, 1272]], true, 2);
  s.part({ outline: M, mid: [[480, 1274], [722, 1274]], angle: 0 }, WOOD, { w: 2, rib: false, paint: { wet: .6, streak: 1.5 } });
  for (const x of [514, 688]) { s.paint(spline([[x - 9, 1234], [x + 9, 1234], [x + 13, 1273], [x + 8, 1313], [x - 9, 1313], [x - 5, 1273]], true, 2), GOLD, { angle: PI / 2, inset: .5 }); for (const d of [-9, 9]) s.line(spline([[x + d, 1234], [x + d + 5, 1273], [x + d, 1313]], false, 2), { w: 1 }); }
  for (let i = 0; i < 6; i++) s.line(spline([[540, 1246 + i * 12], [600 + s.rand(-20, 20), 1244 + i * 12 + s.rand(-3, 3)], [668, 1248 + i * 11]], false, 2), { w: .7 });

  // ---- guy ropes: twisted tendrils from the hem down to a rooting thorn
  s.reseed(9);
  const rope = (from, peg, sag, w) => {
    const pts = [from, [lerp(from[0], peg[0], .5) - Math.sign(peg[0] - cx) * sag, lerp(from[1], peg[1], .5) + sag * .7], peg], t = tube(pts, w, w), dir = Math.sign(peg[0] - cx);
    // thorn and its rootlets go first, the rope is wound over it
    const a = PI / 2 - dir * -.32, tip = go(peg, PI / 2 + dir * .38, 78), hd = go(peg, PI / 2 + dir * .38 + PI, 26); void a;
    for (let i = 0; i < 4; i++) rootlet(mixp(peg, tip, .62 + i * .1), PI / 2 + (i - 1.5) * .55, s.rand(28, 44), 4);
    s.part([go(hd, 0, -11), go(hd, UP, 7), go(hd, 0, 11), go(peg, 0, 9), tip, go(peg, 0, -9)], WOOD, { w: 1.5 }); s.line([go(hd, 0, 2), mixp(peg, tip, .7)], { w: .7 });
    s.part(t, G1, { w: 1.2 }); const n = Math.round(t.spine.length / 5); for (let i = 1; i < n; i++) { const q = along(t.spine, i / n); s.line([go(q.p, q.a + 2.2, w * .55), go(q.p, q.a - .9, w * .55)], { w: .7, noBreak: true }); }
    for (const d of [-6, 1, 8]) s.part(spline([[peg[0] - 13, peg[1] + d - 2], [peg[0], peg[1] + d + 3], [peg[0] + 13, peg[1] + d - 3], [peg[0] + 13, peg[1] + d + 3], [peg[0], peg[1] + d + 9], [peg[0] - 13, peg[1] + d + 3]], true, 1.5), G1, { w: 1.1 });
    // one free curl, as tendrils have
    const c = along(t.spine, .55).p, cu = []; for (let i = 0; i < 26; i++) { const u = i / 25, r = 19 * (1 - u * .85); cu.push([c[0] + dir * (30 + Math.cos(PI + u * 9) * r), c[1] - 14 + Math.sin(PI + u * 9) * r]); } s.line([c, ...cu], { w: 1.8, noBreak: true, color: shade(G1, -.35) });
  };
  const hem = (i, n = 9) => { const th = PI - i / n * PI; return [roof(th, 1)[0], roof(th, 1)[1]]; };
  rope([hem(0)[0] + 6, 545], [84, 1178], 26, 8); rope([hem(9)[0] - 6, 545], [1118, 1150], 30, 8);

  // ---- the side petals, tied back like curtains
  const curtain = (dir) => {
    const X = (x) => cx + dir * x, tie = [X(318), 800], out = [[X(196), 548], [X(222), 640], [X(280), 740], [X(303), 798], [X(290), 860], [X(262), 934], [X(290), 948], [X(312), 932], [X(332), 952], [X(352), 930], [X(374), 938], [X(352), 860], [X(334), 800], [X(356), 700], [X(364), 610], [X(362), 540]];
    s.part({ outline: spline(out, true, 2), mid: [[X(290), 550], tie, [X(318), 940]], angle: PI / 2 }, dir < 0 ? mix(RED, C.rust, .25) : RED, { w: 1.8, rib: false, paint: { wet: .5 } });
    for (const [a, b, c] of [[228, 309, 276], [258, 313, 294], [292, 318, 313], [324, 323, 334], [348, 328, 356]]) s.line(spline([[X(a), 556], [X(lerp(a, b, .6)), 690], [X(b), 798], [X(c), 922]], false, 2), { w: .9, noBreak: true });
    for (const [a, b] of [[243, 311], [308, 320]]) { s.at(s.z); s.paint(spline([[X(a), 552], [X(lerp(a, b, .6) - 5), 690], [X(b - 1), 796], [X(b + 2), 796], [X(lerp(a, b, .6) + 12), 690], [X(a + 24), 552]], true, 2), CREAM, { angle: PI / 2, wet: .1, inset: .5 }); }
    s.part(spline([[X(296), 792], [X(318), 799], [X(342), 790], [X(343), 804], [X(318), 813], [X(297), 806]], true, 2), GOLD, { w: 1.4 }); tassel([X(322), 808], PI / 2, 1.1);
  };
  curtain(-1); curtain(1);

  // ---- furled bud on the left, guest flower on the right
  s.reseed(15);
  const twig = (pts, a, b) => { const t = tube(pts, a, b); s.part(t, G1, { w: 1.3 }); return t; };
  { const st = twig([along(pole.spine, .5).p, [540, 850], [466, 846], [440, 780]], 9, 7), p = st.spine.at(-1), at = (x, y) => go(go(p, UP - .1, y), UP - .1 + PI / 2, x);
    const o = spline([at(-5, 0), at(-24, 14), at(-31, 32), at(-22, 60), at(-12, 104), at(-4, 142), at(0, 152), at(4, 142), at(13, 104), at(23, 60), at(31, 32), at(24, 14), at(5, 0)], true, 1.6);
    s.part({ outline: o, mid: [p, at(0, 150)], angle: UP - .1 }, RED, { w: 1.7, rib: false });
    for (const [x, w] of [[-17, 9], [9, 10]]) s.paint(spline([at(x * .6, 8), at(x, 32), at(x * .72, 62), at(x * .4, 104), at(0, 144), at(x * .4 + w * .4, 104), at(x * .72 + w, 62), at(x + w * 1.2, 32), at(x * .6 + w * .5, 8)], true, 1.6), CREAM, { angle: UP, wet: .1, inset: .5 });
    s.at(s.z + 1); for (const x of [-18, -8, 7, 19]) s.line(spline([at(x * .6, 8), at(x, 32), at(x * .72, 62), at(x * .4, 104), at(0, 144)], false, 2), { w: .8, noBreak: true });
    s.part(spline([at(-20, 64), at(0, 60), at(20, 64), at(19, 73), at(0, 69), at(-20, 73)], true, 1.6), GOLD, { w: 1.2 }); s.part(blob(at(0, 154), 6, 8, { seed: 3 }), GOLD, { w: 1.2 });
    for (let i = -1; i <= 1; i++) s.part(spline([at(i * 10 - 7, 2), at(i * 17 - 7, 18), at(i * 22, 34), at(i * 14 + 7, 16), at(i * 6 + 7, 0)], false, 2), G2, { w: 1.2 }); }
  { const st = twig([[628, 1236], [690, 1100], [744, 960], [742, 830]], 8, 5), p = st.spine.at(-1);
    for (const [t, sd] of [[.2, 1], [.62, -1], [.78, 1]]) { const q = along(st.spine, t), a = q.a + sd * .9, e = go(q.p, a, 52), m = go(q.p, a, 26); s.part({ outline: spline([q.p, go(m, a + PI / 2, 10), e, go(m, a - PI / 2, 11)], true, 2), mid: [q.p, m, e], angle: a }, G2, { w: 1.2 }); }
    for (let i = 0; i < 7; i++) { const a = UP + i * 2 * PI / 7 + s.rand(-.08, .08), l = s.rand(58, 68); s.part(spline([go(p, a - .5, 7), go(p, a - .36, l * .6), go(p, a - .16, l * .95), go(p, a, l * .88), go(p, a + .17, l), go(p, a + .36, l * .6), go(p, a + .5, 7)], true, 2), i % 2 ? BLUE : shade(BLUE, .14), { w: 1.4, paint: { angle: a, wet: .5 } }); for (const u of [-.17, 0, .17]) s.line([go(p, a + u, 16), go(p, a + u * .9, l * .76)], { w: .7, noBreak: true }); }
    s.at(s.z + 1); for (let i = 0; i < 12; i++) { const a = i * .5236, e = go(p, a, 25); s.line([go(p, a, 8), e], { w: .9, noBreak: true }); s.dots([e], { r: 2.8, color: GOLD, op: 1 }); }
    s.part(blob(p, 12, 11, { seed: 8 }), GOLD, { w: 1.3 }); s.dots(spline([go(p, 0, 5), go(p, 2, 5), go(p, 4, 5)], true, 2), { r: 1.2 }); }

  // ---- cushion leaves, then the pole over their stalks
  s.reseed(23);
  const cushion = (t, a, L, k, col, turn = 0) => {
    const b = along(pole.spine, t).p, c = go(b, a, L), near = go(c, a + PI, k * .92), st = tube([b, [lerp(b[0], near[0], .5), lerp(b[1], near[1], .5) - 12], near], 11, 7), cr = [0, 1, 2, 3].map((i) => go(c, a + PI + i * PI / 2 + (i % 2 ? turn : 0), k * (i === 2 ? 1.12 : i ? s.rand(.82, .9) : 1))); // corner 0 sits on the stalk
    s.part(st, G1, { w: 1.3 });
    for (let i = 1; i < 4; i++) tassel(cr[i], Math.atan2(cr[i][1] - c[1], cr[i][0] - c[0]) * .7 + (PI / 2) * .3, k / 92, i % 2 ? GOLD : RED);
    const o = []; for (let i = 0; i < 4; i++) { const p = cr[i], q = cr[(i + 1) % 4]; o.push(p); for (const u of [.18, .35, .5, .65, .82]) { const m = mixp(p, q, u); o.push(mixp(m, c, .16 * Math.sin(PI * u) - .015)); } }
    s.part({ outline: spline(o, true, 2), mid: [cr[0], c, cr[2]], angle: a }, col, { w: 1.8, rib: false, paint: { wet: .5, streak: 1.4 } });
    const Q = (u, v) => mixp(mixp(cr[0], cr[1], u), mixp(cr[3], cr[2], u), v), W = (u, v) => mixp(Q(u, v), c, .13 * (Math.sin(PI * u) + Math.sin(PI * v) - 1.0 > 0 ? 0 : .6));
    for (const f of [.25, .5, .75]) { s.line(spline([W(f, .07), W(f + .02, .35), W(f - .015, .65), W(f, .93)], false, 2), { w: .9, noBreak: true }); s.line(spline([W(.07, f), W(.35, f - .015), W(.65, f + .02), W(.93, f)], false, 2), { w: .9, noBreak: true }); }
    s.at(s.z + 1); for (const f of [.25, .5, .75]) for (const g of [.25, .5, .75]) { const p = W(f, g); s.dots([p], { r: 3.2, color: GOLD, op: 1 }); for (let i = 0; i < 4; i++) s.line([go(p, i * 1.57 + .78, 5), go(p, i * 1.57 + .7, 12)], { w: .55, noBreak: true }); }
  };
  cushion(.34, PI + .12, 162, 74, G2, .1); cushion(.22, -.12, 236, 96, G2, -.12);
  cushion(.1, PI - .02, 246, 94, G1, -.1);

  s.part(pole, CREAM, { w: 2 });
  for (let i = 0; i < 17; i++) { const a = along(pole.spine, i / 17 + .01), b = along(pole.spine, Math.min(1, i / 17 + .042)), c = along(pole.spine, Math.min(1, i / 17 + .068)), w = lerp(15, 11, i / 17); if (i / 17 > .965) break; const q = [go(a.p, a.a + PI / 2, w), go(b.p, b.a - PI / 2, w), go(c.p, c.a - PI / 2, w), go(b.p, b.a + PI / 2, w)]; s.paint(q, POLE, { angle: -.5, inset: .4, wander: .6 }); s.line([q[0], q[1]], { w: .9, noBreak: true }); s.line([q[3], q[2]], { w: .9, noBreak: true }); }
  for (let i = -2; i <= 2; i++) { const b = [601 + i * 9, 1243], a = UP + i * .42; s.part(spline([go(b, a - 1.4, 9), go(b, a - .22, 30), go(b, a, 58 - Math.abs(i) * 6), go(b, a + .22, 30), go(b, a + 1.4, 9)], false, 2), i % 2 ? G1 : G2, { w: 1.3 }); s.line([go(b, a, 6), go(b, a, 42)], { w: .7 }); }

  // ---- the roof: gores back to front from the sides to the middle, then the hem
  s.reseed(31);
  // the dim inside, seen under the hem
  s.part(spline([...Array(21)].map((_, i) => [cx - RX * .86 + i * RX * .086, 560 + 40 * Math.sin(i / 20 * PI)]).concat([[cx + RX * .86, 535], [cx - RX * .86, 535]]), false, 3), shade(WOOD, -.4), { w: 1.2 });
  const n = 9, order = [0, 8, 1, 7, 2, 6, 3, 5, 4];
  for (const i of order) {
    const a = PI - i / n * PI, b = PI - (i + 1) / n * PI, L = [], R = [], K = [];
    for (let j = 0; j <= 20; j++) { const h = j / 20; L.push(roof(a, h)); R.push(roof(b, h)); K.push(roof((a + b) / 2, h)); }
    const col = i % 2 ? CREAM : (i === 4 ? RED : mix(RED, C.rust, .15));
    s.part({ outline: [...L, ...R.slice().reverse()], mid: K, angle: along(K, .6).a }, col, { w: 1.7, rib: false, paint: { wet: .4, streak: i % 2 ? .6 : 1.4, wander: 1.6 } });
    for (const f of [.25, .5, .75]) s.line(L.map((p, j) => mixp(p, R[j], f + .03 * Math.sin(j * .7 + i))).slice(f === .5 ? 5 : 9, f === .5 ? 20 : 19), { w: .65, noBreak: true, color: i % 2 ? '#7b5a34' : shade(RED, -.5) });
    if (i % 2) { const q = roof((a + b) / 2, .8), w = Math.abs(R[16][0] - L[16][0]); if (w > 46) { s.at(s.z + 1); for (let m = 0; m < 5; m++) { const u = UP + m * 1.2566; s.part(spline([go(q, u - .5, 3), go(q, u - .35, 11), go(q, u, 15), go(q, u + .35, 11), go(q, u + .5, 3)], true, 1.5), BLUE, { w: .9 }); } s.dots([q], { r: 3.2, color: GOLD, op: 1 }); } }
  }
  for (const i of order) { // hem: one scallop to each gore, striped the other way round
    const a = PI - i / n * PI, b = PI - (i + 1) / n * PI, o = [], lo = [], D = 58;
    for (let j = 0; j <= 8; j++) { const p = roof(lerp(a, b, j / 8), 1); o.push([p[0], p[1] - 3]); lo.push([p[0], p[1] + 26 + (D - 26) * Math.sin(j / 8 * PI) ** .8]); }
    tassel([lo[4][0], lo[4][1] - 4], PI / 2 + s.rand(-.12, .12), .82, i % 2 ? RED : GOLD);
    s.part([...o, ...lo.slice().reverse()], i % 2 ? RED : CREAM, { w: 1.6, paint: { angle: PI / 2, streak: .8 } });
    s.line(lo.map((p, j) => [p[0], p[1] - 9]), { w: .8, noBreak: true });
    const m = [o[4][0], o[4][1] - 26]; if (Math.abs(o[8][0] - o[0][0]) > 24) for (let j = 1; j < 8; j++) s.line(spline([mixp(m, lo[j], .4), mixp(mixp(m, lo[j], .6), o[j], .1), mixp(m, lo[j], j % 2 ? .8 : .72)], false, 2), { w: .7, noBreak: true, color: i % 2 ? shade(RED, -.5) : '#7b5a34' });
  }
  { const band = [], bl = []; for (let j = 0; j <= 30; j++) { const p = roof(PI - j / 30 * PI, 1); band.push([p[0], p[1] - 9]); bl.push([p[0], p[1] + 3]); } s.part([...band, ...bl.reverse()], GOLD, { w: 1.4 }); for (let j = 1; j < 30; j++) { const p = roof(PI - j / 30 * PI, 1); s.line([[p[0] - 3, p[1] + 2], [p[0] + 3, p[1] - 8]], { w: .7, noBreak: true }); } }
  // the top: a collar of small sepals, a gold knob, and the stamens standing up out of it
  const T = [cx + 6, top + 4];
  for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, a = UP + u * .85, l = 74 - Math.abs(u) * 14, e = go(T, a, l); s.line(spline([go(T, a, 8), go(T, a - u * .15, l * .6), e], false, 2), { w: 1.3, noBreak: true }); s.dots([go(e, a, -2), e, go(e, a, 2)], { r: 4, gap: .8, color: i % 2 ? RED : GOLD, op: 1 }); }
  for (const [u, L, curl] of [[-.95, 128, -.5], [.95, 120, .5], [-.5, 150, -.25], [.52, 158, .3], [.02, 172, .08]]) {
    const e = [T[0] + u * L * .62, T[1] + L * (1 - Math.abs(u) * .12)], mid = spline([T, [T[0] + u * 24, T[1] + L * .45], e, [e[0] + curl * 26, e[1] + 6]], false, 2), A = [], B = [];
    for (let i = 0; i <= 14; i++) { const q = along(mid, i / 14), w = 1.5 + 17 * Math.sin(PI * (i / 14) ** .8) ** .9 * (1 + .1 * Math.sin(i * 2.2)); A.push(go(q.p, q.a - PI / 2, w)); B.push(go(q.p, q.a + PI / 2, w)); }
    s.part({ outline: spline([...A, ...B.reverse()], true, 2), mid, angle: along(mid, .5).a }, Math.abs(u) > .7 ? G2 : u > .3 ? G1 : mix(G1, G2, .5), { w: 1.5 });
    for (let i = 2; i < 9; i++) for (const sd of [-1, 1]) { const q = along(mid, i / 11); s.line([q.p, go(q.p, q.a + sd * .75, 15)], { w: .6, noBreak: true }); }
  }
  s.part(blob(T, 23, 17, { seed: 5 }), GOLD, { w: 1.7 }); s.line(spline([[T[0] - 20, T[1] + 2], [T[0], T[1] + 7], [T[0] + 20, T[1] + 1]], false, 2), { w: .8 });

  return s;
};
