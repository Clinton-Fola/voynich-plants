// Wakewort (invented)
//   root       an octopus: the bulb is its body, the roots are eight arms with rows of suckers
//   stem       one stout stem with side stalks, scarred where older eyes have dropped
//   leaves     heavy, hanging, lens-shaped, with curved veins and a fringe of red lashes round the edge
//   flower     an eye. Two plum-coloured lids, a cream lining, an iris of blue rays round a gold-dotted seed head,
//              lashes for stamens. The lowest are asleep, each one up is a little more awake, the top one is wide open
//   strange    it wakes from the bottom up, and the one that is fully awake is crying
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const PLUM = '#8f4757', ROSE = '#b5655c', GOLD = '#d6a43f', BLUE = mix(C.ultra, C.indigo, .35), DARK = '#231a22', CREAM = '#ece0c0', SKIN = mix(C.rust, '#c98a5c', .4);
const G1 = mix(C.teal, C.olive, .3), G2 = mix(C.sap, C.olive, .25), STEM = mix(C.sap, C.olive, .5);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], H = Math.PI / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1420, seed: 84, title: 'Wakewort' });

  // ---- an eye. `open` runs from 0 (asleep) to 1; `look` moves the iris; `hang` when the stalk comes in from above
  const eye = (c, R, tilt, open, { look = [0, 0], hang = false, lid = PLUM } = {}) => {
    const at = (x, y) => { const X = x * R, Y = y * R, k = Math.cos(tilt), n = Math.sin(tilt); return [c[0] + X * k - Y * n, c[1] + X * n + Y * k]; }, P = (l) => l.map((v) => at(...v));
    const arc = (w, h, p = 1.15) => { const o = []; for (let i = 0; i <= 14; i++) { const x = -1 + i / 7; o.push([x * w, h * Math.pow(Math.max(0, 1 - Math.abs(x) ** 1.9), p)]); } return o; };
    const topH = .66, botH = .5, W = .9, oy = open ? .0 : .1, up = (x) => -open * .5 * Math.pow(Math.max(0, 1 - Math.abs(x / W) ** 2), .85) + .1 * (1 - open) * (1 - (x / W) ** 2) + (open ? 0 : .08 * (1 - (x / W) ** 2)), dn = (x) => (open * .36 + .1 * (1 - open)) * Math.pow(Math.max(0, 1 - Math.abs(x / W) ** 2), .85) + (open ? .02 : .085 * (1 - (x / W) ** 2));
    // green sepals behind the lids
    for (const [a, L] of (hang ? [[-2.25, .92], [-1.9, 1.02], [-1.2, 1.0], [-.88, .9], [-1.56, 1.08]] : [[2.35, .86], [1.95, .98], [1.2, .96], [.8, .84], [1.58, 1.0]])) { const b = at(0, 0), a1 = a + tilt, t = go(b, a1, L * R * .82); s.part(spline([go(b, a1 - .5, R * .3), go(go(b, a1, R * L * .55), a1 - H, R * .13), t, go(go(b, a1, R * L * .55), a1 + H, R * .13), go(b, a1 + .5, R * .3)], true, 2), G2, { w: 1.4, paint: { angle: a1 } }); s.line([go(b, a1, R * .45), go(b, a1, R * L * .76)], { w: .7, noBreak: true }); }
    // the lids, one petal each
    const U = arc(1.08, -topH, .8), D = arc(1.08, botH, .8);
    s.part({ outline: spline(P([...D, ...arc(1.04, -.05).reverse()]), true, 2), mid: P([[-1, 0], [1, 0]]), angle: tilt }, mix(lid, ROSE, .55), { w: 1.8, rib: false, paint: { wet: .6 } });
    for (const k of [.45, .72]) s.line(spline(P(D.slice(2, -2).map(([x, y]) => [x * lerp(.95, 1, k), lerp(dn(x * .9), y, k)])), false, 2), { w: .7, noBreak: true });
    s.part({ outline: spline(P([...U, ...(open > .5 ? arc(1.04, .02) : arc(1.02, .16, 1)).reverse()]), true, 2), mid: P([[-1, 0], [1, 0]]), angle: tilt }, lid, { w: 2, rib: false, paint: { wet: .6 } });
    for (const k of open > .6 ? [.42, .72] : [.22, .45, .68, .86]) s.line(spline(P(U.slice(1, -1).map(([x, y]) => [x * lerp(.92, 1, k), lerp(up(x * .85), y, k)])), false, 2), { w: k < .5 ? 1 : .7, noBreak: true });
    // fine veins from the crease to the rim, as on a petal
    for (let i = 0; i < 15; i++) { const x = -.84 + i * .12, y1 = -topH * Math.pow(1 - Math.abs(x / 1.08) ** 1.9, .8), y0 = lerp(up(x), y1, .45); s.line(P([[x * .98, y0 - .02], [x * 1.01, lerp(y0, y1, .5)], [x * 1.02, lerp(y0, y1, s.rand(.75, .92))]]), { w: .55, noBreak: true, color: shade(lid, -.45) }); }
    if (open > 0) {
      const X = [...Array(17).keys()].map((i) => -W + i * W / 8), o = [...X.map((x) => [x, up(x)]), ...X.slice(1, -1).reverse().map((x) => [x, dn(x)])];
      s.part({ outline: spline(P(o), true, 2), mid: P([[-W, 0], [W, 0]]), angle: tilt }, CREAM, { w: 2, rib: false, paper: '#fbf6e8', paint: { wet: .25, streak: .4 } });
      const ir = .1 + .27 * Math.min(1, open * 1.5) + .02, [lx, ly] = look, M = (a, r) => { const x = lx + Math.cos(a) * r, y = ly + Math.sin(a) * r; return [x, clamp(y, up(x) + .012, dn(x) - .012)]; };
      const n = 22; for (const side of [-1, 1]) for (const f of [.35, .7]) { const x = side * W * .94; s.line(spline(P([[x, 0], [x * .8, (f - .5) * .12 * open], [x * .68, (f - .5) * .3 * open]]), false, 2), { w: .7, noBreak: true, color: ROSE }); }
      s.at(s.z + 1);
      const ring = (r, col, w) => { const l = []; for (let i = 0; i < 40; i++) l.push(M(i / 40 * Math.PI * 2, r)); s.part(P(l), col, { w, paint: { wet: .5, wander: 1 } }); };
      if (open > .5) { ring(ir * 1.04, mix(BLUE, C.teal, .35), 1.6);
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = [M(a - .11, ir * .42), M(a - .13, ir * .8), M(a, ir * s.rand(.98, 1.08)), M(a + .13, ir * .8), M(a + .11, ir * .42)]; if (Math.abs(q[2][1] - (ly + Math.sin(a) * ir)) < .06) s.part(spline(P(q), true, 1.5), i % 2 ? BLUE : mix(BLUE, '#9fb4c8', .3), { w: 1, paint: { angle: a + tilt, wander: .8 } }); } }
      else { ring(ir * 1.04, BLUE, 1.6); s.at(s.z + 1); for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; s.line(P([M(a, ir * .45), M(a, ir * .95)]), { w: .7, noBreak: true }); } }
      ring(ir * .52, GOLD, 1.3); ring(ir * .36, DARK, 1.2);
      if (open > .3) { s.at(s.z + 1); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = ir * .46 * (i % 2 ? 1 : .92); s.dots([at(...M(a, r))], { r: R * .008 + .6, color: DARK, op: 1 }); } s.part(blob(at(lx - ir * .13, clamp(ly - ir * .13, up(lx) + .04, 1)), R * .022 + 1, R * .022 + 1, { seed: 2 }), '#fbf6e8', { w: .6 }); }
      s.line(spline(P(X.map((x) => [x, up(x)])), false, 2), { w: 3, noBreak: true });
    } else s.line(spline(P([...Array(13).keys()].map((i) => [-W + i * W / 6, dn(-W + i * W / 6)])), false, 2), { w: 3, noBreak: true });
    // lashes: up from the rim when awake, down over the cheek when asleep
    s.at(s.z + 1);
    const lash = (x, y, a, L) => { const b = at(x, y), t = a + tilt, e = go(b, t, L * R), m = go(go(b, t, L * R * .5), t + (x < 0 ? 1 : -1) * H * (a < 0 ? 1 : -1), L * R * -.12); s.line(spline([b, m, e], false, 2), { w: 1.7, noBreak: true, color: DARK }); s.dots([e, go(e, t, .8)], { r: R * .013 + 1.1, gap: .6, color: GOLD, op: 1 }); };
    const nl = 13; for (let i = 0; i < nl; i++) { const x = -.78 + i * 1.56 / (nl - 1);
      if (open > .2) lash(x, up(x), -H + x * .95 + s.rand(-.05, .05), (topH + .0) * (1 - Math.abs(x) * .28) * s.rand(.9, 1.05)); else lash(x, dn(x), H - x * .75 + s.rand(-.05, .05), .5 * (1 - Math.abs(x) * .25) * s.rand(.9, 1.08)); }
    if (open > .2) for (let i = 0; i < 9; i++) { const x = -.64 + i * .16; lash(x, dn(x), H - x * .9, .2 * s.rand(.85, 1.1)); }
    return at;
  };

  // ---- a drowsy leaf: lens-shaped, fringed
  const lidLeaf = (pts, W, color) => {
    const m = spline(pts, false, 3), n0 = Math.floor(m.length * .26), mid = m.slice(n0), h = (t) => W * Math.pow(Math.sin(Math.PI * t), .8), N = 14, A = [], B = [];
    s.part(tube([...m.slice(0, n0 + 1).filter((_, i) => i % 5 === 0), m[n0 + 4]], 8, 5), STEM, { w: 1.3 });
    for (let i = 1; i < N; i++) { const t = i / N, q = along(mid, t); A.push(go(q.p, q.a - H, h(t) * s.rand(.94, 1.04))); B.push(go(q.p, q.a + H, h(t) * s.rand(.94, 1.04))); }
    for (const [E, d] of [[A, -1], [B, 1]]) E.forEach((e, i) => { const q = along(mid, (i + 1) / N), a = q.a + d * (H - .35); s.line(spline([go(e, a, -3), go(e, a, 11), go(e, a - d * .3, 23)], false, 2), { w: 1.3, noBreak: true, color: PLUM }); s.dots([go(e, a - d * .3, 24)], { r: 2.2, color: PLUM, op: 1 }); });
    const an = along(mid, .5).a; s.part({ outline: spline([mid[0], ...A, mid.at(-1), ...B.slice().reverse()], true, 2.5), mid, angle: an }, color, { w: 1.7, rib: false, paint: { wet: .55 } });
    s.paint(spline([mid[0], ...B.map((b, i) => { const q = along(mid, (i + 1) / N).p; return [lerp(q[0], b[0], .92), lerp(q[1], b[1], .92)]; }), mid.at(-1), ...[.8, .6, .4, .2].map((t) => along(mid, t).p)], true, 2.5), shade(color, -.2), { angle: an, streak: .7 });
    s.line(mid, { w: 1.5, noBreak: true });
    for (const d of [-1, 1]) for (const k of [.36, .68]) s.line(spline([.02, .2, .4, .6, .8, .97].map((t) => { const q = along(mid, t); return go(q.p, q.a + d * H, h(t) * k); }), false, 3), { w: .8, noBreak: true });
    for (let i = 2; i < 15; i++) for (const d of [-1, 1]) { const t = i / 16 + (d > 0 ? .02 : 0), q = along(mid, t), r = along(mid, t + .03); s.line([go(q.p, q.a, 0), go(r.p, r.a + d * H, h(t + .03) * .9)], { w: .5, noBreak: true }); }
  };

  // ---- the octopus
  s.reseed(4);
  const arm = (p, a, L, w, curl, wig, sk, col) => {
    const m = [p]; let q = p, r = a; const n = 70; for (let i = 0; i < n; i++) { const t = i / n; q = go(q, r, L / n * lerp(1.25, .55, t)); r += curl * (t < .45 ? -.012 : lerp(0, .19, (t - .45) / .55)) + wig * Math.cos(t * 7) * .03; m.push(q); }
    const t = s.part(tube(m.filter((_, i) => i % 3 === 0 || i === n), w, 3), col, { w: 1.7, paint: { wet: .6 } });
    s.at(s.z + 1);
    for (let u = .1; u < .9; u += .052 * lerp(1.15, .7, u)) { const g = along(t.spine, u), h = lerp(w, 3, u) / 2, c = go(g.p, g.a + sk * H, h * .5), R = h * .42 + .5, o = blob(c, R, R * .9, { seed: Math.round(u * 90) }); s.paperFill(o, { fill: '#f1dfbd' }); s.outline(o, { w: 1.1 }); if (R > 3) s.dots([c], { r: 1.2 }); }
    for (let u = .06; u < .8; u += .06) { const g = along(t.spine, u), h = lerp(w, 3, u) / 2; s.line([go(g.p, g.a - sk * H, h * .85), go(go(g.p, g.a, 3), g.a - sk * H, h * .4)], { w: .8, noBreak: true }); }
  };
  const S2 = shade(SKIN, -.14);
  arm([470, 1172], 2.05, 300, 32, -1, .6, 1, S2); arm([530, 1172], 1.15, 290, 32, 1, .4, -1, S2);
  arm([446, 1160], 2.75, 380, 38, 1, -.6, -1, S2); arm([554, 1160], .42, 400, 38, -1, -.5, 1, S2);
  arm([450, 1166], 2.42, 430, 42, -1, .7, 1, SKIN); arm([550, 1166], .72, 420, 42, 1, .6, -1, SKIN);
  arm([486, 1176], 1.82, 290, 38, 1, .9, 1, SKIN); arm([518, 1176], 1.35, 270, 38, -1, -.8, -1, SKIN);

  // ---- stem, side stalks
  s.reseed(8);
  const main = tube([[500, 1050], [486, 900], [516, 740], [488, 580], [500, 340]], 30, 17), M = (t) => along(main.spine, t).p;
  const stalk = (pts, w = 11) => s.part(tube(pts, w + 3, w - 2), STEM, { w: 1.5 });
  stalk([M(.66), [400, 610], [270, 560], [214, 450]]); stalk([M(.54), [620, 670], [752, 630], [800, 520]]);
  stalk([M(.4), [390, 770], [240, 790], [186, 730]]); stalk([M(.3), [600, 800], [700, 738], [790, 740], [822, 800]], 10); stalk([M(.17), [430, 900], [330, 868], [260, 878], [234, 930]], 9);
  // ---- leaves
  s.reseed(12);
  lidLeaf([M(.09), [590, 960], [680, 966], [760, 1040], [800, 1140]], 46, G1);
  lidLeaf([M(.6), [420, 640], [370, 690], [340, 790]], 30, G1);
  lidLeaf([M(.46), [580, 740], [634, 790], [640, 900]], 32, G2);
  lidLeaf([M(.78), [580, 510], [640, 530], [668, 620]], 27, G1);
  lidLeaf([M(.83), [420, 460], [386, 480], [366, 566]], 25, G2);
  s.reseed(15);
  s.part(main, STEM, { w: 1.9, paint: { wet: .55 } });
  s.line(main.spine.slice(8, -10).map((p) => [p[0] + 5, p[1]]), { w: .7 });
  for (const t of [.12, .23, .36, .49, .7]) { const p = M(t), o = blob([p[0] - 3, p[1]], 6.5, 4.4, { seed: Math.round(t * 50) }); s.outline(o, { w: 1.1 }); s.dots([[p[0] - 3, p[1]]], { r: 1.6 }); }

  // ---- the body of the octopus, over the ends of arms and stem
  s.reseed(18);
  const body = spline([[500, 1012], [548, 1022], [584, 1058], [588, 1104], [566, 1144], [580, 1176], [548, 1196], [502, 1204], [452, 1196], [420, 1176], [436, 1144], [412, 1102], [418, 1056], [452, 1022]], true, 2);
  s.part({ outline: body, mid: [[500, 1020], [500, 1200]], angle: H }, SKIN, { w: 2, rib: false, paint: { wet: .7 } });
  s.paint(spline([[436, 1050], [470, 1030], [486, 1060], [470, 1110], [444, 1112]], true, 2), shade(SKIN, .25), { angle: H, streak: .6 });
  for (let i = 0; i < 34; i++) { const a = i * 2.4, d = Math.sqrt(i / 34), p = [500 + Math.cos(a) * 72 * d, 1086 + Math.sin(a) * 58 * d], r = s.rand(2.5, 7); if (r > 4.6) { s.outline(blob(p, r, r * .8, { seed: i }), { w: .8 }); s.dots([p], { r: 1.2 }); } else s.dots([p], { r: r * .55, color: shade(SKIN, -.5) }); }
  for (const x of [-42, -16, 14, 42]) s.line(spline([[500 + x * .9, 1150], [500 + x * 1.05, 1172], [500 + x * 1.3, 1194]], false, 2), { w: 1, noBreak: true });
  for (const [x, a] of [[-26, -2.0], [24, -1.1], [-9, -1.7], [9, -1.4]]) { const b = [500 + x, 1040], t = go(b, a, 62); s.part(spline([[b[0] - 13, b[1]], go(go(b, a, 30), a - H, 12), t, go(go(b, a, 30), a + H, 12), [b[0] + 13, b[1] + 2]], true, 2), G2, { w: 1.4, paint: { angle: a } }); s.line([go(b, a, 6), go(b, a, 48)], { w: .7, noBreak: true }); }

  // ---- the eyes, sleepiest first
  s.reseed(21); eye([228, 974], 88, .14, 0, { hang: true, lid: mix(PLUM, C.indigo, .25) });
  s.reseed(22); eye([826, 848], 100, -.1, .14, { hang: true, lid: mix(PLUM, C.indigo, .12), look: [.02, .1] });
  s.reseed(23); eye([180, 690], 112, .08, .36, { look: [.16, .02] });
  s.reseed(24); eye([806, 470], 128, -.1, .58, { look: [-.2, -.02], lid: mix(PLUM, ROSE, .15) });
  s.reseed(25); eye([205, 404], 134, -.08, .8, { look: [.2, .0], lid: mix(PLUM, ROSE, .2) });
  s.reseed(26); const T = eye([500, 262], 190, .02, 1, { look: [0, -.03], lid: mix(PLUM, ROSE, .3) });
  // the tear
  { const a = T(.8, .1), b = [a[0] + 6, a[1] + 92]; s.line(spline([a, [a[0] + 9, a[1] + 34], [b[0], b[1] - 8]], false, 2), { w: 1.5, noBreak: true }); s.part(spline([[b[0], b[1] - 16], [b[0] + 12, b[1] + 10], [b[0] + 17, b[1] + 30], [b[0], b[1] + 48], [b[0] - 17, b[1] + 30], [b[0] - 12, b[1] + 10]], true, 2), mix(BLUE, '#b9cbd6', .5), { w: 1.6, paint: { wet: .8 } }); s.line(spline([[b[0] - 8, b[1] + 18], [b[0] - 10, b[1] + 28], [b[0] - 4, b[1] + 38]], false, 2), { w: .9, noBreak: true }); }
  return s;
};
