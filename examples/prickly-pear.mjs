// Prickly pear (Opuntia ficus-indica)
//   roots      shallow, fleshy, spreading sideways just under the ground
//   stem       no ordinary stem: flat oval pads, narrow at the base, each growing from the rim of the last.
//              The oldest, lowest pad turns brown and corky like a trunk
//   leaves     only tiny pointed ones, on young pads, soon dropped
//   areoles    small woolly cushions in diagonal rows over every pad, with bristles and 1-4 spines
//   flower     yellow to orange, many overlapping tepals, a crowd of pale stamens, a green lobed stigma;
//              it sits on a green knobbly ovary that later becomes the fruit
//   fruit      barrel-shaped, red to orange, dented at the top, dotted with areoles, lined along the pad's rim
//   recognise  pads on pads, the dotted lattice of spines, fruit in a row along the top edge
import { Sheet, C, root, spline, along, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), BLUE = mix(C.teal, C.olive, .3), PALE = mix(C.sap, '#d9d3b9', .4), YOUNG = mix(C.sap, C.ochre, .3);
const BARK = mix(C.olive, C.tan, .55), OLD = mix(C.sap, C.tan, .45), YELLOW = '#d9a22e', ORANGE = '#cf7a32', RED = '#a8392f', DARK = '#3a261c';
const UP = -Math.PI / 2;
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const BLOCK = false; // true draws plain shapes only, for checking the outline

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1200, h: 1400, seed: 23, title: 'Prickly pear' });

  // The geometry of one pad: length L, half width W. at(u, v): u from base to tip, v from edge to edge (-1..1).
  // rim(d): the edge at angle d from the tip, with the outward direction
  const pad = (base, a, L, W, { bend = 0, squeeze = .3 } = {}) => {
    const half = (u) => { const c = 1 - 2 * u; return W * Math.sqrt(Math.max(0, 1 - c * c)) * (1 - squeeze * c); };
    const w1 = s.rand(0, 6), w2 = s.rand(0, 6), amp = s.rand(.015, .03);
    const at = (u, v) => { const q = go(base, a, u * L); return go(q, a + Math.PI / 2, v * half(u) * (1 + amp * Math.sin(u * 7 + (v > 0 ? w1 : w2))) + bend * L * Math.sin(Math.PI * u)); };
    const edge = (d) => at(.5 + .5 * Math.cos(d), Math.sign(Math.sin(d)));
    const rim = (d) => { const p = edge(d), q = edge(d - .08), r = edge(d + .08); return { p, a: Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.PI / 2 }; };
    const pts = []; for (let i = 0; i < 28; i++) pts.push(edge(-Math.PI + (i + .5) / 28 * Math.PI * 2));
    return { base, a, L, W, half, at, rim, outline: spline(pts, true, 2) };
  };

  // one areole: a woolly dot, a tuft of bristles and a few spines
  const areole = (p, a, k, n) => {
    s.dots([p, go(p, a, 1), go(p, a, 2)], { r: 2.5 * k, gap: 1, color: DARK, op: .9 });
    for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * .62 + s.rand(-.2, .2), l = s.rand(11, 19) * k; s.line([p, go(p, b, l * .5), go(p, b + .04, l)], { w: .75, noBreak: true, wob: .2, color: DARK }); }
  };

  const drawPad = (P, color, { old = false, spines = 2, side = 1, young = false } = {}) => {
    s.part({ outline: P.outline, angle: P.a }, color, { w: 1.9, rib: false, paint: { angle: P.a, wet: .55, streak: 1, wander: 2.4 } });
    if (BLOCK) return;
    // the pad's thickness: a second line just inside one edge
    const t = []; for (let i = 0; i <= 12; i++) { const u = .1 + i / 12 * .83; t.push(P.at(u, side * (1 - (.03 + .085 * Math.sin(Math.PI * i / 12))))); }
    s.line(spline(t, false, 2), { w: .8 });
    // areoles in diagonal rows
    const rows = young ? 5 : Math.round(P.L / 36), gap = young ? 21 : 44;
    for (let r = 0; r < rows; r++) {
      const u = .1 + (r + .3) / rows * .86, h = P.half(u) * .82, m = Math.floor(h / gap + .5);
      for (let j = -m; j <= m; j++) {
        const x = (j + (r % 2 ? .5 : 0)) * gap; if (Math.abs(x) > h) continue;
        const v = x / P.half(u), p = P.at(u + s.rand(-.008, .008), v + s.rand(-.02, .02));
        if (young) { const b = P.a + v * .7; s.line([p, go(p, b - .35, 6), go(p, b, 14), go(p, b + .35, 6), p], { w: .8, noBreak: true }); }
        else areole(p, P.a + v * .9 + s.rand(-.3, .3), 1, s.rand(0, 1) < .3 ? 1 : spines);
      }
    }
    if (old) { // corky brown creeping up from the ground
      const e = [];
      for (let i = 0; i <= 10; i++) e.push(P.at(.01 + i / 10 * .42, -.97));
      for (let i = 1; i < 12; i++) e.push(P.at(.36 + s.rand(-.05, .06), -.97 + i / 12 * 1.94));
      for (let i = 10; i >= 0; i--) e.push(P.at(.01 + i / 10 * .36, 1.01));
      s.paint(spline(e, true, 2), BARK, { angle: P.a, wet: .4, streak: 1.2, wander: 3 });
    }
    if (old) for (let i = 0; i < 34; i++) { const u = s.rand(.05, .33), v = s.rand(-.85, .6), l = s.rand(.1, .3), k = () => s.rand(-.009, .009); s.line(spline([P.at(u, v), P.at(u + k(), v + l * .4), P.at(u + k(), v + l * .7), P.at(u + k(), v + l)], false, 2), { w: s.rand(.5, 1) }); }
    // spines standing out along the edge
    for (let d = -2.5; d < 2.5; d += 34 / (P.L * .5)) { const e = P.rim(d + s.rand(-.03, .03)); 
      if (young) { const n = e.a + Math.PI / 2; s.line(spline([go(e.p, n, 3), go(go(e.p, e.a, 7), n, 2.5), go(e.p, e.a, 15), go(go(e.p, e.a, 7), n, -2.5), go(e.p, n, -3)], false, 1.5), { w: .9, noBreak: true }); }
      else areole(e.p, e.a, .95, 2);
    }
  };

  // fruit: a barrel, dented on top. k is the size
  const fruit = (e, k, color, lean = 0) => {
    const a = e.a + lean, b = go(e.p, a, -9), at = (x, y) => go(go(b, a, y * k), a + Math.PI / 2, x * k);
    s.part(spline([at(-9, 0), at(-21, 20), at(-25, 46), at(-20, 72), at(-11, 79), at(11, 79), at(21, 71), at(25, 45), at(20, 19), at(9, 0)], true, 1.5), color, { w: 1.6, paint: { angle: a, wet: .7, wander: 1.8 } });
    if (BLOCK) return;
    s.part(spline([at(-16, 75), at(-8, 70), at(8, 70), at(16, 75), at(8, 81), at(-8, 81)], true, 1.5), mix(color, C.tan, .55), { w: 1.1, paint: { wander: .8 } });
    for (const [x, y] of [[-12, 22], [6, 16], [-3, 37], [14, 37], [-17, 52], [4, 57], [18, 60]]) { const p = at(x + s.rand(-2, 2), y + s.rand(-2, 2)); areole(p, a + x * .03, .55, 3); }
    for (const [x, y] of [[-24, 36], [25, 50], [-23, 62], [20, 22]]) areole(at(x, y), a + Math.sign(x) * 1.1, .6, 2);
  };

  // a tepal with a small point at the tip
  const tepal = (b, a, L, W, color) => {
    const at = (x, y) => go(go(b, a, x * L), a + Math.PI / 2, y * W);
    s.part(spline([at(0, -.25), at(.35, -.72), at(.75, -.98), at(.93, -.6), at(1.03, s.rand(-.15, .15)), at(.94, .62), at(.74, 1), at(.35, .7), at(0, .25)], true, 1.5), color, { w: 1.4, paint: { angle: a, wet: .5, wander: 2 } });
    if (BLOCK) return;
    for (const v of [-.45, 0, .45]) s.line(spline([at(.15, v * .5), at(.5, v * 1.1), at(s.rand(.72, .88), v)], false, 2), { w: .6, noBreak: true, color: shade(color, -.45) });
  };

  // flower on its knobbly ovary. open 0 = bud, 1 = wide
  const flower = (e, k, open, lean = 0) => {
    const a = e.a + lean, b = go(e.p, a, -9), at = (x, y) => go(go(b, a, y * k), a + Math.PI / 2, x * k), c = at(0, 62);
    if (open > 0) {
      for (const [d, l] of [[-.95, 74], [.95, 76], [-.55, 90], [.55, 88], [-.18, 96], [.2, 94]]) tepal(c, a + d * open * 1.15, l * k, 25 * k, YELLOW);
      s.at(s.z + 1);
      const m = at(0, 66);
      if (!BLOCK) for (let i = 0; i < 30; i++) { const d = (i / 29 * 2 - 1) * .95 * open, l = s.rand(52, 80) * k, q = go(m, a + d, l); s.line([m, go(m, a + d * .8, l * .6), q], { w: .7, noBreak: true, color: DARK }); s.dots([q, go(q, a, 1)], { r: 2.3 * k, gap: .7, color: '#f0dc9a', op: 1 }); }
      s.part(spline([go(at(-4, 62), a, 0), at(-4, 134), at(4, 134), at(4, 62)], true, 1.5), PALE, { w: 1 });
      for (const d of [-1.1, -.55, 0, .55, 1.1]) { const q = at(0, 132), r = go(q, a + d, 17 * k), n = a + d + Math.PI / 2; s.part(spline([go(q, n, 3), go(r, n, 4), go(r, a + d, 4), go(r, n, -4), go(q, n, -3)], true, 1.2), C.sap, { w: 1 }); }
      // the front tepals, shorter, folded toward us
      for (const [d, l] of [[-1.12, 60], [1.1, 62], [-.5, 44], [.52, 46], [0, 38]]) tepal(at(0, 58), a + d * open * 1.1, l * k, 23 * k, mix(YELLOW, ORANGE, .5));
    } else for (const [d, l] of [[-.32, 50], [.32, 50], [0, 58]]) tepal(at(0, 56), a + d, l * k, 17 * k, mix(YELLOW, ORANGE, .75));
    s.part(spline([at(-9, 0), at(-18, 20), at(-24, 46), at(-24, 62), at(-9, 68), at(9, 68), at(24, 62), at(23, 44), at(17, 19), at(9, 0)], true, 1.5), GREEN, { w: 1.5, paint: { angle: a, wander: 1.6 } });
    if (BLOCK) return;
    for (const [x, y] of [[-8, 20], [9, 24], [-15, 42], [2, 42], [16, 47], [-6, 58], [10, 61]]) { const p = at(x, y); areole(p, a + x * .03, .6, 3); }
  };

  // ---- the skeleton: every pad starts from the rim of the one below
  const on = (P, d, turn, L, W, o) => { const e = P.rim(d); return pad(go(e.p, e.a, -14), e.a + turn, L, W, o); };
  const A = pad([600, 1132], UP - .04, 330, 108, { bend: .01 });
  const B = on(A, -.85, .3, 325, 94, { bend: -.03 }), K = on(A, .12, .06, 300, 94), D = on(A, 1.12, -.5, 255, 84, { bend: .03 });
  const E = on(B, -.8, .95, 215, 68), F = on(B, .35, .3, 250, 76, { bend: .02 });
  const G = on(K, -.5, .28, 255, 76), H = on(K, .75, -.2, 225, 70);
  const I = on(D, .7, -.8, 215, 64), J = on(D, -.5, .1, 100, 32);

  // ---- roots, wide and shallow
  for (const [raw, w] of [[[[540, 1165], [440, 1212], [300, 1214], [170, 1250], [92, 1238]], 24], [[[550, 1165], [660, 1216], [800, 1206], [925, 1252], [1012, 1240]], 24], [[[535, 1175], [470, 1240], [370, 1272], [290, 1322]], 19], [[[556, 1175], [620, 1246], [730, 1278], [790, 1330]], 18], [[[545, 1175], [535, 1240], [560, 1290], [540, 1345]], 20]]) {
    const pts = raw.map(([x, y]) => [x + 55, y - 58]);
    for (const t of [.45, .65, .82]) { const q = along(spline(pts, false, 2), t), sd = s.rand(0, 1) < .5 ? 1 : -1, a = q.a + sd * .7; s.part(root([q.p, go(q.p, a, 26), go(go(q.p, a, 26), a - sd * .5, s.rand(20, 45))], 6, .8), C.tan, { w: 1 }); }
    const r = s.part(root(pts, w, 1.5), mix(C.tan, C.rust, .2), { w: 1.6 }); if (!BLOCK) s.hatch(r.spine.slice(0, Math.floor(r.spine.length * .7)), w * .3, { w: .7, gap: 7 });
  }

  // ---- back to front: what grows on a pad is drawn before the pad, so the rim covers the join
  fruit(E.rim(-.35), .72, ORANGE); flower(E.rim(.5), .74, .85, -.1); drawPad(E, PALE, { spines: 2 });
  fruit(F.rim(-.75), .85, RED); fruit(F.rim(.75), .78, RED, .1); fruit(F.rim(0), .92, mix(RED, ORANGE, .35)); drawPad(F, GREEN, { side: -1 });
  drawPad(B, BLUE, { spines: 3 });
  flower(G.rim(-.75), .75, 0); flower(G.rim(.1), 1, 1); drawPad(G, BLUE);
  fruit(H.rim(-.5), .8, RED); fruit(H.rim(.95), .8, ORANGE); fruit(H.rim(.22), .9, RED); drawPad(H, GREEN, { side: -1 });
  flower(I.rim(-.5), .82, .85, .1); flower(I.rim(.45), .62, 0); drawPad(I, PALE);
  drawPad(J, YOUNG, { young: true });
  drawPad(D, BLUE, { side: -1, spines: 3 });
  drawPad(K, GREEN, { spines: 3 });
  drawPad(A, OLD, { old: true, spines: 2 });
  return s;
};
