// Lily of the valley (Convallaria majalis), checked against photographs and a botanical description.
//   root     a pale creeping stem that runs sideways, knotted, with bundles of thin roots under each shoot
//   leaves   two, now and then three, to a shoot: broad, smooth, pointed, wrapping each other at the base; veins run the length
//   stem     a bare flower stalk beside each pair of leaves, bowing over at the top
//   flowers  6 to 12 on a stalk, close together and mostly down one side, each on its own thin nodding stalk
//   flower   a round white bell, as wide as it is long, with six short tips rolled back; six pale stamens inside
//   buds     round and greenish, at the very top; a small papery bract where each flower stalk starts
//   known by the round nodding bells against the broad leaves
import { Sheet, C, tube, root, spline, along, dist, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.teal, .22), WHITE = '#f8f3e4', PAPER = '#fffaf0', SHADOW = '#b9bd9c', PALE = mix(C.sap, '#d9d3a0', .5);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const DOWN = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 52, title: 'Lily of the valley' });

  // a broad leaf along a curve. lit: which half is lighter, as if the leaf were folded along its middle
  const blade = (pts, w, color, lit = 1, peak = .52) => {
    const mid = spline(pts, false, 6), n = mid.length - 1, prof = (t) => t < .16 ? .17 : .17 + .83 * Math.pow(Math.sin(Math.PI * Math.pow((t - .16) / .84, Math.log(.5) / Math.log((peak - .16) / .84))), .8) - .17 * Math.pow(t, 3);
    const edge = (q, k = 1, to = 1) => { const e = []; for (let t = 0; t <= Math.min(to, .96); t += .04) { const at = along(mid, t); e.push(go(at.p, at.a + q * DOWN, w * k * Math.max(0, prof(t)) * (k === 1 ? 1 + .025 * Math.sin(t * 13 + w) + s.rand(-.012, .012) : 1))); } return e; };
    const L = edge(-1), R = edge(1), tip = mid[n];
    s.part({ outline: spline([...L, tip, ...[...R].reverse()], true, 3), mid, angle: along(mid, .5).a }, color, { w: 1.9, rib: false, paint: { wander: 2.4 } });
    s.paint(spline([...(lit > 0 ? L : R).map((p) => p), tip, ...mid.filter((_, i) => i % 24 === 0 && i < n - 20).reverse()], true, 3), shade(color, -.3), { angle: along(mid, .5).a, wander: 2, inset: 3, dry: 1.6 });
    s.line(mid.slice(0, -3), { w: 1.7, noBreak: true });
    for (const k of [.2, .4, .6, .8]) for (const q of [-1, 1]) s.line(spline(edge(q, k + s.rand(-.02, .02), .955 - s.rand(0, .05)).slice(2), false, 4), { w: .65 });
  };

  // one bell. p is where its stalk ends, a the way it hangs. view: 'side', 'open' (mouth toward us), 'back' (seen from above)
  const bell = (p, a, L, view, turn = 0) => {
    const at = (x, y) => go(go(p, a, x * L), a + DOWN, y * L), S = (pts, st = 1.5) => spline(pts.map(([x, y]) => at(x, y)), true, st), w = L > 44 ? 1.45 : 1.2;
    const wash = { inset: .7, wander: 1, wet: .1, streak: .4 }, white = { paper: PAPER, paint: { ...wash, angle: a } };
    const dome = [[0, 0], [.03, -.22], [.16, -.43], [.38, -.54], [.62, -.53], [.8, -.45]], under = [[.8, .45], [.62, .53], [.38, .54], [.16, .43], [.03, .22]];
    const side = (y0, y1, x0) => s.paint(S([[.08, y0 * .6], [.3, y1], [.6, y1], [.8, y1 * .86], [.8, y0], [.4, y0 * 1.05]]), SHADOW, { angle: a, wander: 1.4, dry: 2, streak: .5 });
    const lobe = (y, r, k) => s.part(S([[.74, y - r], [.9, y - r * 1.05], [.99, y - r * .4 + k], [.97, y + r * .5 + k], [.9, y + r * 1.05], [.74, y + r], [.7, y]], 1), WHITE, { w: w * .9, ...white });
    const hook = (q) => s.part(S([[.66, q * .42], [.78, q * .45], [.9, q * .5], [.92, q * .62], [.83, q * .72], [.74, q * .68], [.78, q * .61], [.76, q * .54], [.68, q * .5]], 1), WHITE, { w: w * .9, ...white });
    if (view === 'open') {
      s.part(S([...dome, [.86, 0], ...under]), WHITE, { w, ...white }); side(.2, .48);
      const c = [.7, turn * .06];
      for (let i = 0; i < 6; i++) { const u = [3, 2, 4, 1, 5, 0][i] * Math.PI / 3 + turn * .4, X = (r, d) => [c[0] + Math.cos(u + d) * r * .72, c[1] + Math.sin(u + d) * r]; s.part(S([X(.3, -.5), X(.46, -.44), X(.6, -.12), X(.59, .14), X(.46, .44), X(.3, .5)], 1), WHITE, { w: w * .9, ...white }); s.line([at(...X(.4, 0)), at(...X(.54, 0))], { w: .5, noBreak: true }); }
      s.part(S(Array.from({ length: 10 }, (_, i) => [c[0] + Math.cos(i * .628) * .26, c[1] + Math.sin(i * .628) * .37]), 1), mix(SHADOW, PALE, .5), { w: w * .8, paper: PAPER, paint: { inset: .5, wander: .8 } });
      s.at(s.z + 1);
      for (let i = 0; i < 6; i++) { const u = i * 1.047 + .5, q = at(c[0] + Math.cos(u) * .13, c[1] + Math.sin(u) * .2); s.line([at(c[0] + Math.cos(u) * .05, c[1] + Math.sin(u) * .07), q], { w: .6, noBreak: true }); s.dots([q, go(q, u + a, 1.2)], { r: L * .032, gap: .8, color: '#c9a94e', op: 1 }); }
      s.dots([at(...c)], { r: L * .045, color: PALE, op: 1 });
      return;
    }
    if (view === 'back') {
      // from above: a rounded cap, foreshortened, the tips showing as a frill round the edge, the stalk landing on top
      for (const u of [-1.5, 1.5, -.95, .95, -.35, .35]) { const y = Math.sin(u) * .52, x = .34 + Math.cos(u) * .42; s.part(S([[x - .1, y - .13], [x + .06, y - .14], [x + .13, y + turn * .03], [x + .06, y + .14], [x - .1, y + .13]], 1), WHITE, { w: w * .9, ...white }); }
      s.part(S([[-.12, 0], [-.05, -.3], [.14, -.48], [.42, -.5], [.64, -.34], [.72, 0], [.64, .34], [.42, .5], [.14, .48], [-.05, .3]]), WHITE, { w, ...white });
      s.paint(S([[.3, .2], [.1, .44], [.42, .46], [.64, .28], [.68, -.05], [.5, .1]]), SHADOW, { angle: a, wander: 1.4, dry: 2 });
      for (const u of [-1.1, -.4, .35, 1.05]) s.line(spline([at(.06 + Math.cos(u) * .1, Math.sin(u) * .12), at(.12 + Math.cos(u) * .3, Math.sin(u) * .34), at(.16 + Math.cos(u) * .46, Math.sin(u) * .47)], false, 2), { w: .55, noBreak: true });
      s.dots([p, go(p, a, 1)], { r: 3, gap: 1, color: PALE, op: 1 });
      return;
    }
    s.part(S([[.74, -.42], [.88, -.3], [.92, 0], [.88, .3], [.74, .42]]), SHADOW, { w: w * .8, paper: PAPER, paint: wash });
    hook(-1); hook(1);
    s.part(S([...dome, [.87, -.3], [.8, -.16], [.9, 0], [.8, .16], [.87, .3], ...under]), WHITE, { w, ...white }); side(.16, .48);
    for (const y of [-.24, .06, .3]) s.line(spline([at(.1, y * .7), at(.42, y * 1.3 + turn * .04), at(.72, y * 1.15 + turn * .04)], false, 2), { w: .55, noBreak: true });
    lobe(-.24 + turn * .07, .13, -.02); lobe(.24 + turn * .07, .13, .02); lobe(turn * .07, .14, 0);
  };
  const bud = (p, a, L) => { const at = (x, y) => go(go(p, a, x * L), a + DOWN, y * L); s.part(spline([at(0, 0), at(.12, -.36), at(.5, -.48), at(.88, -.3), at(1, 0), at(.88, .3), at(.5, .48), at(.12, .36)], true, 1.5), mix(WHITE, PALE, .55), { w: 1.2, paper: PAPER, paint: { inset: .6, wander: 1 } }); s.line(spline([at(.1, .05), at(.5, .14), at(.95, .02)], false, 1.5), { w: .6, noBreak: true }); };

  // a flower on its stalk: it sets off the way the stem is growing, swings out and nods
  const hang = (spine, [t, side, len, lean, L, view, turn]) => {
    const o = along(spine, t), h = o.a + side * .3; let d = DOWN + lean - h; while (d * side < 0) d += side * 2 * Math.PI; while (Math.abs(d) > 2 * Math.PI) d -= side * 2 * Math.PI; if (Math.abs(d) > 4) d -= side * 2 * Math.PI;
    const pts = [o.p]; let q = o.p; for (let i = 1; i <= 8; i++) { const u = i / 8; q = go(q, h + d * Math.pow(u, 1.75), len / 8); pts.push(q); }
    const b = go(o.p, o.a + side * .75, 15), e = go(b, o.a + side * .4, 13);
    s.part(spline([o.p, go(b, o.a - DOWN, 5), e, go(b, o.a + DOWN, 5)], true, 1.5), mix(PALE, '#e2d6a8', .5), { w: 1, paint: { inset: .4, wander: .8 } });
    s.part(tube(pts, 5.5, 4), PALE, { w: 1.1, paint: { inset: .4, wander: .8 } });
    (view === 'bud' ? bud : bell)(q, DOWN + lean, L, ...(view === 'bud' ? [] : [view, turn]));
  };
  // a whole head: n flowers from the lowest to the tip, two of three on the side it bows toward
  const VIEWS = ['side', 'open', 'back', 'side', 'back', 'open', 'side'];
  const head = (pts, w, from, n, q, size, k) => {
    const st = tube(pts, w, 4.5), all = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), t = from + (1 - from) * Math.pow(u, .93) * .995, side = i % 3 === 1 ? -q : q, L = size * (1 - .46 * Math.pow(u, 1.6)) * s.rand(.94, 1.06);
      all.push({ back: i % 3 === 1 || i % 4 === 2, f: [t, side, L * (1.32 - .55 * u) * s.rand(.72, 1.28), -side * s.rand(-.04, .3), u > .86 ? L * .66 : L, u > .86 ? 'bud' : VIEWS[(i * 3 + k) % 7], s.rand(-1, 1)] });
    }
    for (const x of all) if (x.back) hang(st.spine, x.f);
    s.part(st, PALE, { w: 1.5 }); s.line(st.spine.slice(6, -20), { w: .55 });
    for (const x of all.reverse()) if (!x.back) hang(st.spine, x.f);
  };

  // ---- the creeping stem and its roots
  s.reseed(1);
  for (const [cx, cy, n] of [[322, 1236, 8], [508, 1246, 9], [694, 1232, 8], [180, 1250, 3], [846, 1212, 1]]) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, x = cx + u * 40, l = s.rand(70, 122) * (1 - .3 * Math.abs(u)); s.part(root([[x, cy], [x + u * 26 + s.rand(-8, 8), cy + l * .4], [x + u * 40 + s.rand(-10, 10), cy + l * .72], [x + u * 62 + s.rand(-12, 12), cy + l]], 6, 1.2), '#cdb58a', { w: 1 }); }
  const run = s.part(tube([[118, 1268], [210, 1246], [330, 1232], [505, 1240], [690, 1226], [820, 1218], [902, 1186]], 21, 11), '#d6c095', { w: 1.7 });
  s.hatch(run.spine, 8, { w: .7, gap: 13 }); for (const t of [.12, .22, .4, .6, .82, .92]) { const at = along(run.spine, t); s.line(spline([go(at.p, at.a - DOWN, 10), go(at.p, at.a, 5), go(at.p, at.a + DOWN, 10)], false, 1), { w: 1.2, noBreak: true }); }

  // ---- back leaves
  s.reseed(2);
  blade([[492, 1226], [488, 1020], [470, 640], [500, 262]], 96, shade(GREEN, -.12), -1);
  blade([[318, 1222], [300, 1040], [248, 740], [262, 420]], 86, shade(GREEN, -.1), 1);
  blade([[704, 1216], [716, 1040], [752, 740], [722, 400]], 88, shade(GREEN, -.1), -1);

  // ---- flower heads
  s.reseed(13); head([[508, 1226], [530, 980], [562, 680], [590, 430], [640, 240], [724, 160], [800, 190]], 12, .47, 17, 1, 88, 0);
  s.reseed(14); head([[334, 1222], [366, 1020], [376, 800], [350, 580], [290, 400], [200, 306], [118, 330]], 11, .44, 15, -1, 84, 2);
  s.reseed(15); head([[690, 1216], [668, 1080], [690, 900], [742, 730], [822, 630], [900, 660]], 10, .4, 13, 1, 76, 4);

  // ---- front leaves, wrapping the foot of each stalk
  s.reseed(6);
  blade([[326, 1226], [280, 1080], [176, 900], [70, 730]], 80, GREEN, 1);
  blade([[502, 1232], [470, 1120], [420, 980], [452, 790]], 66, mix(GREEN, C.olive, .25), 1);
  blade([[700, 1220], [752, 1110], [850, 990], [950, 900]], 70, GREEN, -1);
  blade([[512, 1232], [548, 1140], [600, 1050], [610, 900]], 56, mix(GREEN, C.olive, .15), -1);
  blade([[332, 1228], [300, 1160], [212, 1080], [110, 1066]], 48, mix(GREEN, C.olive, .3), 1);

  // ---- sheaths round the foot of each shoot
  s.reseed(7);
  for (const [x, y, k] of [[324, 1238, 1], [504, 1246, 1.1], [696, 1232, 1]]) { s.part(spline([[x - 17 * k, y + 4], [x - 21 * k, y - 34], [x - 13 * k, y - 78 * k], [x + 2, y - 62 * k], [x + 18 * k, y - 88 * k], [x + 20 * k, y - 34], [x + 16 * k, y + 5], [x, y + 9]], true, 2), '#c9b98e', { w: 1.5, paint: { angle: DOWN } }); for (const d of [-10, -2, 8]) s.line([[x + d * k, y], [x + d * 1.2 * k, y - 48 * k]], { w: .65 }); }
  // a new shoot, still a spike
  s.part(spline([[888, 1196], [886, 1168], [902, 1120], [920, 1166], [914, 1192]], true, 2), mix(PALE, '#d9c09a', .4), { w: 1.4 }); s.line([[901, 1190], [903, 1140]], { w: .7 });
  return s;
};
