// Cocoa (Theobroma cacao).
//   roots      a woody tap root with a mat of side roots near the surface
//   stem       short brown trunk that forks at one point into a fan of spreading branches; mossy cushions on the bark
//   leaves     large, undivided, smooth edged, oblong with a drip tip, hanging; side veins loop near the edge; new ones red
//   flowers    tiny, straight out of the trunk in clusters: five pale pointed sepals, five hooded yellowish petals, five dark red spikes
//   fruit      big ridged warty pods hanging on short stalks from the trunk, green, yellow, then orange red; rows of pulpy seeds inside
//   recognise  pods and flowers growing on the bare trunk, the hanging leaves, the red young leaves
import { Sheet, C, tube, root, blob, form, spline, along, dist, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], P = Math.PI;
const frame = (p, a, L, bend = 0) => (x, y) => { const v = y + bend * x * x; return [p[0] + L * (Math.cos(a) * x - Math.sin(a) * v), p[1] + L * (Math.sin(a) * x + Math.cos(a) * v)]; };
const BARK = '#8b6a4c', GREENS = [mix(C.sapDeep, C.olive, .15), mix(C.sap, C.olive, .28), mix(C.teal, C.sap, .5), mix(C.sap, C.olive, .1)], FLUSH = '#b5533c', PETIOLE = mix(C.sap, C.olive, .6);
const YEL = '#d79f2e', RED = '#b8442b', GRN = '#8a9a45', PULP = '#ece2c8';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 69, title: 'Cocoa' });
  const trunk = tube([[498, 1215], [488, 1060], [508, 880], [494, 700], [502, 545]], 72, 50);
  const Y = [502, 560];
  const BR = { l: [Y, [400, 462], [285, 392], [170, 372]], ul: [Y, [446, 400], [368, 262], [316, 176]], u: [Y, [518, 400], [506, 250], [520, 130]], ur: [Y, [578, 410], [656, 280], [716, 186]], r: [Y, [622, 470], [742, 410], [850, 398]] };
  const br = Object.fromEntries(Object.entries(BR).map(([k, v]) => [k, tube(v, 30, 9)]));

  // ---- a hanging leaf
  const LEAF = [[0, .012], [.05, .06], [.18, .125], [.4, .165], [.62, .165], [.8, .115], [.9, .05], [1, .004], [.9, -.045], [.79, -.12], [.6, -.175], [.4, -.17], [.18, -.12], [.05, -.055], [0, -.012]];
  const hang = (key, t, a0, a1, L, color, { bend = 0, wide = 1 } = {}) => {
    const p = along(br[key].spine, t).p, j = go(go(p, a0, 22), a1, 14);
    s.part(tube([p, go(p, a0, 20), j], 7, 6), PETIOLE, { w: 1.2 });
    L *= 1.13; wide *= 1.22; const tip = go(j, a1, L), lf = form(LEAF, j, tip, { bend, wide, seed: s.sd() });
    s.part(lf, color, { w: 1.7, paint: { wet: .6 } });
    const D = dist(lf.mid[0], lf.mid.at(-1));
    for (const sd of [-1, 1]) { let last = null; for (let i = 1; i <= 9; i++) { const u = i / 11.4, m = along(lf.mid, u), half = D * wide * .165 * Math.min(1, Math.pow(Math.sin(P * Math.min(.96, u * .92 + .06)), .7) * 1.03), a = m.a + sd * 1.05, len = half * (Math.abs(bend) > .08 ? .72 : .8); const e = go(go(m.p, a, len * .75), a - sd * .5, len * .3); s.line(spline([m.p, go(m.p, a, len * .55), e], false, 2), { w: .75, noBreak: true }); if (last) s.line(spline([last, go([(last[0] + e[0]) / 2, (last[1] + e[1]) / 2], m.a + sd * 1.57, 3), e], false, 2), { w: .45, noBreak: true }); last = e; } }
    s.part(blob(j, 5.5, 5, { seed: 3 }), PETIOLE, { w: 1.1 }); s.part(blob(p, 7, 6, { seed: 6 }), PETIOLE, { w: 1 });
  };
  // ---- a ridged pod. half width at x along it
  const PW = (x) => .235 * Math.pow(Math.sin(P * Math.min(1, .07 + x * .9)), .62) * (1 - .22 * x);
  const podOutline = (f, r) => { const a = [], b = []; for (let i = 0; i <= 11; i++) { const x = i / 11 * .95; a.push(f(x, PW(x) * r())); b.push(f(x, -PW(x) * r())); } return spline([...a, f(1.03, .008), ...b.reverse()], true, 1.5); };
  const pod = (from, a0, a, L, color, { bend = 0, open = false, knot = false } = {}) => {
    const top = go(go(from, a0, 26), a, 22), st = tube([from, go(from, a0, 24), top], 13, 11), f = frame(top, a, L, bend), r = () => s.rand(.97, 1.04);
    const o = podOutline(f, r); s.part(o, color, { w: 2, paint: { angle: a, wet: .65, streak: 1.3 } });
    if (!open) {
      const rows = [-.72, -.3, .14, .55, .84];
      for (const u of rows) { const c = []; for (let i = 1; i <= 9; i++) { const x = i / 10 * .97; c.push([x, u * PW(x)]); }
        s.paint(spline([...c.map(([x, y]) => f(x, y - .014)), ...c.slice().reverse().map(([x, y]) => f(x, y + .014))], true, 2), shade(color, -.32), { angle: a, wander: 1, inset: 0 });
        s.line(spline([f(.02, u * .06), ...c.map(([x, y]) => f(x, y)), f(1, 0)], false, 2), { w: 1.2, noBreak: true }); }
      for (let i = 0; i < 46; i++) { const x = s.rand(.08, .9), u = s.rand(-.92, .92), q = f(x, u * PW(x)); s.line(spline([go(q, a + 1, 4), go(q, a + 2.4, 3), go(q, a - 2.2, 4)], false, 1), { w: .7, noBreak: true }); }
    } else {
      const inner = (k, x0, x1) => { const A = [], B = []; for (let i = 0; i <= 9; i++) { const x = x0 + (x1 - x0) * i / 9, e = Math.pow(Math.sin(P * Math.min(1, Math.max(0, .04 + i / 9 * .92))), .35); A.push(f(x, PW(x) * k * e)); B.push(f(x, -PW(x) * k * e)); } return spline([...A, ...B.reverse()], true, 1.5); };
      s.part(inner(.86, .06, .93), '#e7c98a', { w: 1.2, paint: { angle: a } });
      s.part(inner(.68, .11, .87), '#8f4a34', { w: 1.3, paint: { angle: a } });
      for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const x = .17 + i * .078 + (sd > 0 ? .03 : 0); if (x > .83) continue; const y = sd * PW(x) * .33; s.part(blob(f(x, y), PW(x) * L * .35, L * .04, { rotA: a + P / 2 - sd * .35, seed: s.sd() }), PULP, { w: 1.2, paper: '#fffaf0', paint: { wet: .2, streak: .3 } }); s.line([f(x - .01, y - sd * .05 * .8), f(x + .012, y + sd * .035)], { w: .6, noBreak: true }); }
    }
    s.part(st, mix(BARK, color, .3), { w: 1.4 }); if (knot) s.part(blob(from, 13, 10, { lumps: 4, seed: 8 }), shade(BARK, -.15), { w: 1.3 }); s.part(blob(top, 13, 7, { rotA: a + P / 2, seed: 5 }), mix(BARK, color, .3), { w: 1.3 });
  };
  // ---- a flower from the front, much larger than life
  const flower = (from, c, R, turn) => {
    const m = [(from[0] + c[0]) / 2, (from[1] + c[1]) / 2 - 12]; s.part(tube([from, m, c], 4, 3), '#b98a72', { w: 1 });
    for (let i = 0; i < 5; i++) { const a = turn + i * P * .4 + s.rand(-.07, .07); s.part(form([[0, .05], [.3, .17], [.65, .13], [1, 0], [.65, -.13], [.3, -.17], [0, -.05]], c, go(c, a, R * s.rand(.94, 1.08)), { seed: s.sd() }), '#ecc9bb', { rib: true, w: 1.2, paper: '#fff6ea', paint: { wet: .25, streak: .4 } }); }
    for (let i = 0; i < 5; i++) { const a = turn + (i + .5) * P * .4, b = go(c, a, R * .3); s.part(form([[0, .1], [.4, .12], [.7, .32], [1, .16], [1, -.16], [.7, -.32], [.4, -.12], [0, -.1]], b, go(c, a, R * .82), { seed: s.sd() }), '#dcb54a', { rib: false, w: 1.1 }); s.part(blob(b, R * .17, R * .13, { rotA: a, seed: s.sd() }), '#f0dfae', { w: 1, paper: '#fff6ea' }); s.line([go(b, a, -R * .1), go(b, a, R * .13)], { w: .8, noBreak: true, color: RED }); }
    s.at(s.z + 1); for (let i = 0; i < 5; i++) { const a = turn + i * P * .4; s.line([go(c, a, 2), go(c, a + .08, R * .24), go(c, a, R * .46)], { w: 2.4, noBreak: true, color: '#7a2230' }); }
    s.part(blob(c, R * .12, R * .11, { seed: 4 }), '#f0dfae', { w: 1 });
  };
  const bud = (from, c, k) => { s.part(tube([from, [(from[0] + c[0]) / 2, (from[1] + c[1]) / 2 - 7], c], 3.4, 2.6), '#b98a72', { w: .9 }); const a = Math.atan2(c[1] - from[1], c[0] - from[0]), b = go(c, a, k * .7); s.part(blob(b, k, k * .72, { rotA: a, seed: s.sd() }), '#e3b3a2', { w: 1.1, paper: '#fff6ea' }); s.line([go(b, a, -k * .8), go(b, a, k * .9)], { w: .7, noBreak: true }); };

  // ---- roots
  s.reseed(1);
  for (const [pts, w] of [[[[476, 1190], [380, 1218], [270, 1222], [160, 1262]], 24], [[[520, 1190], [630, 1216], [740, 1214], [852, 1254]], 24], [[[480, 1205], [400, 1258], [330, 1290], [280, 1342]], 18], [[[516, 1205], [588, 1262], [660, 1290], [716, 1346]], 18], [[[490, 1220], [452, 1290], [430, 1330], [402, 1368]], 13], [[[508, 1220], [544, 1290], [570, 1330], [588, 1366]], 12]]) {
    const r = root(pts, w, 1.5); for (const t of [.4, .58, .76]) for (const sd of [-1, 1]) { const q = along(r.spine, t + sd * .04); s.part(root([q.p, go(q.p, q.a + sd * .7, 24), go(q.p, q.a + sd * .45, s.rand(44, 70))], w * .24, .8), BARK, { w: .9 }); }
    s.part(r, BARK, { w: 1.5 }); s.hatch(r.spine.slice(0, Math.floor(r.spine.length * .7)), w * .28, { w: .6, gap: 8 });
  }

  // ---- leaves behind the branches, then the branches, then leaves in front
  s.reseed(2);
  const [g0, g1, g2, g3] = GREENS;
  hang('ul', .36, 2.7, 2.3, 175, g1, { bend: .06 }); hang('ur', .36, .4, .8, 175, g3, { bend: -.06 });
  hang('u', .72, -2.6, 2.75, 190, g2, { bend: -.12 }); hang('u', .62, -.5, .5, 185, g1, { bend: .1 });
  hang('ul', .62, 3, 2.7, 225, g0, { bend: -.1 }); hang('ur', .6, 0, .45, 225, g0, { bend: .1 });
  hang('l', .5, 2.4, 1.72, 175, g1, { bend: .06 }); hang('r', .46, .8, 1.42, 185, g3, { bend: -.05 });
  // ---- pods whose stalks start behind the trunk, the trunk, then pods and flowers on its front
  s.reseed(5);
  const T = (t, side) => { const q = along(trunk.spine, t); return go(q.p, 0, side * 22); };
  pod(T(.37, -1), P - .2, P / 2 + .25, 212, YEL, { bend: .05 }); pod(T(.36, 1), .1, P / 2 - .22, 235, RED, { bend: -.05, open: true });
  pod(T(.84, 1), -.1, P / 2 - .3, 150, GRN, { bend: .05 });
  s.reseed(3);
  // each branch runs down into the trunk, with no line across its foot
  const FORK = { l: [481, 580], r: [523, 580], ul: [491, 560], ur: [513, 560], u: [502, 540] };
  for (const k of ['l', 'r', 'ul', 'ur', 'u']) { const lo = tube([[497 + (FORK[k][0] - 502) * .8, 668], FORK[k], ...BR[k].slice(1)], 21, 9), b = [...lo.left, ...[...lo.right].reverse()]; s.at(s.z + 1); s.paperFill(b); s.paint(b, BARK, { angle: along(lo.spine, .6).a, inset: .8, wander: 1.4 }); s.line(lo.left, { w: 1.6 }); s.line(lo.right, { w: 1.6 }); s.hatch(lo.spine, 6, { w: .6, gap: 9, len: 1.1 }); }
  s.reseed(4);
  hang('ul', .97, -2.2, 2.95, 200, g3, { bend: -.12 }); hang('ur', .97, -.8, .12, 200, g2, { bend: .14 });
  hang('l', .72, 2.6, 1.85, 215, g2, { bend: -.05 }); hang('r', .72, .5, 1.3, 220, g1, { bend: .05 });
  hang('l', .99, 3.1, 1.98, 190, g0, { bend: -.12 }); hang('r', .99, 0, 1.12, 180, g0, { bend: .12 });
  hang('ul', .985, -1.9, -2.2, 120, FLUSH, { bend: .1, wide: .8 }); hang('ur', .985, -1.1, -.75, 125, FLUSH, { bend: -.1, wide: .8 });
  hang('u', .98, -1.9, -2.5, 130, shade(FLUSH, .15), { bend: -.15, wide: .8 }); hang('u', .985, -1.1, -.55, 120, FLUSH, { bend: .16, wide: .8 });

  s.reseed(9);
  const body = spline([[480, 610], [487, 648], [495, 604], [503, 650], [512, 612], [517, 646], [522, 618], [523, 640], ...[.84, .7, .5, .3, .12, .03].map((u) => along(trunk.left, u).p), [540, 1236], [518, 1284], [512, 1330], [500, 1380], [492, 1330], [480, 1284], [452, 1236], ...[.03, .12, .3, .5, .7, .84].map((u) => along(trunk.right, u).p), [472, 640]], true, 1);
  // the top edge gets no pen line, so the bark runs on into the branches
  s.at(s.z + 1); s.paperFill(body); s.paint(body, BARK, { angle: P / 2, streak: 1.4, inset: 0, wander: 1.5 });
  s.line(spline([[522, 618], ...[.84, .7, .5, .3, .12, .03].map((u) => along(trunk.left, u).p), [540, 1236], [518, 1284], [512, 1330], [500, 1380]], false, 2), { w: 2 });
  s.line(spline([[477, 606], ...[.84, .7, .5, .3, .12, .03].map((u) => along(trunk.right, u).p), [452, 1236], [480, 1284], [492, 1330], [500, 1380]], false, 2), { w: 2 });
  s.hatch(trunk.spine, 24, { w: .8, gap: 7, len: 1.2 }); s.hatch([[498, 1215], [500, 1290], [500, 1350]], 11, { w: .7, gap: 7 });
  for (let i = 0; i < 22; i++) { const q = along(trunk.spine, s.rand(.04, .96)), p = go(q.p, 0, s.rand(-20, 20)); s.line(spline([p, go(p, -P / 2 + .1, 16), go(p, -P / 2 - .05, s.rand(28, 54))], false, 2), { w: .8, noBreak: true }); }
  pod(go(along(trunk.spine, .77).p, 0, -6), 2.6, P / 2 + .12, 178, mix(YEL, RED, .55), { bend: -.05, knot: true });
  s.reseed(6);
  const cushion = (p) => { s.part(blob(p, 15, 10, { lumps: 5, seed: s.sd() }), shade(BARK, -.15), { w: 1.2 }); };
  { const p = go(along(trunk.spine, .5).p, 0, 24); bud(p, go(p, -1.1, 46), 9); bud(p, go(p, .7, 40), 8); flower(p, go(p, -.2, 84), 44, .3); cushion(p); }
  { const p = go(along(trunk.spine, .93).p, 0, -20); bud(p, go(p, 2.5, 46), 9); bud(p, go(p, -2.5, 34), 7); flower(p, go(p, 2.95, 82), 38, .9); cushion(p); }
  { const p = go(along(trunk.spine, .2).p, 0, -4); bud(p, go(p, -2.6, 48), 8); bud(p, go(p, -.6, 34), 7); flower(p, go(p, 1.5, 66), 36, .1); cushion(p); }
  return s;
};
