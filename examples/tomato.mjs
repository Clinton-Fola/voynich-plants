// Tomato (Solanum lycopersicum)
//   roots      a pale tap root soon lost among many branching side roots
//   stem       green, soft, thick, slightly zigzag, covered in fine sticky hairs
//   leaves     alternate, cut into 5-9 separate leaflets with tiny ones between; coarse uneven teeth, drooping
//   flowers    yellow star, five or six narrow lobes swept back, anthers joined in a cone; nodding, 3-7 on a stalk
//              that leaves the stem between two leaves
//   fruit      red round berry, slightly flattened, green star of narrow sepals, a knuckle on each little stalk
//   colours    olive green, tomato red, orange, pale green, dull yellow
//   telltales  hanging trusses ripening in turn; star calyx; the leaflets; the yellow cone
import { Sheet, C, tube, root, blob, spline, along, mix, shade, write, callout, fig } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), DEEP = mix(C.sapDeep, C.olive, .2), PALE = mix(C.sap, '#d9d3b9', .35), STEM = mix(C.sap, C.olive, .4);
const RED = '#c2402b', ORANGE = '#cf7a34', UNRIPE = mix(C.sap, '#dcd3a0', .5), YELLOW = '#dfae32';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const DOWN = Math.PI / 2;
const under = (c) => mix(c, '#efe4c6', .4); // small parts: a tint beneath, so the paint never leaves them half bare

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 23, title: 'Tomato' });

  const hairs = (spine, w0, w1, n, len) => {
    for (let i = 1; i < n; i++) for (const side of [-1, 1]) {
      const t = (i + s.rand(-.4, .4)) / n, at = along(spine, t), a = at.a + side * (DOWN + s.rand(-.3, .3)), b = go(at.p, a, (w0 + (w1 - w0) * t) / 2);
      s.line([b, go(b, a, len * s.rand(.6, 1.1))], { w: .6, noBreak: true, wob: .2 });
    }
  };

  // one leaflet: egg-shaped, lopsided, coarsely toothed, the lowest teeth nearly lobes
  const leaflet = (base, a, L, { color = GREEN, wide = .33, bend = .12, teeth = 5, stalk = .1 } = {}) => {
    const mid = spline([base, go(go(base, a, L * .5), a - DOWN, L * bend), go(base, a, L)], false, 2);
    const edge = (side) => {
      const pts = [], k = s.rand(.88, 1.12);
      for (let i = 0; i < teeth; i++) {
        const t0 = stalk + .04 + i * ((.9 - stalk) / teeth), t1 = t0 + .78 * (.9 - stalk) / teeth;
        const W = (t) => L * wide * k * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), 1.05);
        const v = along(mid, t0), p = along(mid, t1);
        pts.push(go(v.p, v.a + side * DOWN, W(t0) * (i ? .8 : .92)), go(go(p.p, p.a, L * .035), p.a + side * DOWN, W(t1) * s.rand(.95, 1.14)));
      }
      return pts;
    };
    const L1 = edge(1), R1 = edge(-1), m0 = along(mid, stalk);
    s.line(mid.slice(0, Math.ceil(mid.length * (stalk + .05))), { w: 3.2, noBreak: true, color: shade(STEM, -.35) });
    s.part({ outline: spline([m0.p, ...L1, go(mid.at(-1), a, L * .06), ...R1.reverse()], true, 1.5), mid: mid.slice(Math.floor(mid.length * stalk)), angle: a }, color, { w: 1.3, paper: L < 45 ? under(color) : undefined, paint: { inset: .8, wander: 1.6 } });
    for (const [E, side] of [[L1, 1], [R1.slice().reverse(), -1]]) for (let i = 1; i < teeth * 2; i += 2) {
      const e = E[i], t = Math.max(stalk, (i / 2) / teeth * .82 - .06), q = along(mid, t).p, end = [q[0] + (e[0] - q[0]) * .84, q[1] + (e[1] - q[1]) * .84];
      s.line(spline([q, go([(q[0] + end[0]) / 2, (q[1] + end[1]) / 2], a - side * 1.2, -L * .012), end], false, 2), { w: .7, noBreak: true });
    }
  };

  // a whole leaf: stalk, pairs of leaflets that shrink toward the stem, tiny ones between, one at the end
  const leaf = (pts, size, { pairs = 3, colors = [GREEN, DEEP, GREEN], droop = .25 } = {}) => {
    const r = tube(pts, 9, 3.5), dir = Math.sign(pts.at(-1)[0] - pts[0][0]), jobs = [];
    for (let i = 0; i < pairs; i++) for (const side of [-1, 1]) {
      const at = along(r.spine, .36 + i * (.52 / pairs) + side * .022 + s.rand(-.01, .01)), low = side * dir > 0;
      jobs.push([at.p, at.a + side * (1.12 - i * .1 + s.rand(-.12, .12)) + (low ? 0 : dir * droop * .6), size * (.74 + .13 * i) * s.rand(.92, 1.08), { color: colors[(i + (side > 0 ? 1 : 0)) % colors.length], bend: s.rand(.05, .13) * side, teeth: 4 + (i > 0) }]);
    }
    for (let i = 0; i < pairs; i++) for (const side of [-1, 1]) {
      const at = along(r.spine, .27 + i * (.52 / pairs) + s.rand(-.015, .015));
      jobs.push([at.p, at.a + side * s.rand(1.2, 1.5), size * s.rand(.2, .29), { color: PALE, teeth: 2, wide: .3 }]);
    }
    for (const j of jobs) leaflet(...j);
    const e = along(r.spine, .97); leaflet(e.p, e.a + dir * droop * .5, size * 1.12, { color: colors[0], wide: .36, teeth: 6, bend: .08 * dir, stalk: .03 });
    s.part(r, STEM, { w: 1.3 }); hairs(r.spine, 9, 3.5, 16, 6);
  };

  const sepals = (c, a, R, n = 5, color = DEEP) => { // star on top of a fruit; a is the way the stalk comes in
    for (let i = 0; i < n; i++) {
      const u = i / n * Math.PI * 2 + .35 + s.rand(-.15, .15), l = R * s.rand(.85, 1.05), f = (r, off) => { const x = Math.cos(u) * r - Math.sin(u) * off, y = (Math.sin(u) * r + Math.cos(u) * off) * .5 + r * r / R * .16; return go(go(c, a, y), a - DOWN, x); };
      s.part(spline([f(0, R * .1), f(l * .4, R * .13), f(l * .8, R * .05), f(l, 0), f(l * .8, -R * .05), f(l * .4, -R * .13), f(0, -R * .1)], true, 1), color, { w: 1.1, paper: under(color), rib: false, paint: { angle: u, wander: .6 } });
      s.line([f(3, 0), f(l * .75, 0)], { w: .5, noBreak: true });
    }
  };

  // little stalk with its knuckle
  const pedicel = (from, to, sag = 6, knuckle = true) => {
    const m = [(from[0] + to[0]) / 2 + sag, (from[1] + to[1]) / 2 - 4], t = s.part(tube([from, m, to], 5, 6), STEM, { w: 1.2, paper: under(STEM) });
    if (!knuckle) return;
    const k = along(t.spine, .52); s.part(blob(k.p, 6.5, 5.2, { seed: 3, rotA: k.a }), STEM, { w: 1.1, rib: false, paper: under(STEM) });
  };

  const fruit = (from, c, R, color, a = DOWN) => {
    const top = go(c, a, -R * .8), b = blob(c, R * 1.08, R * .93, { seed: Math.round(c[0]), lumps: 5, lumpAmp: .02, rotA: a - DOWN });
    s.part(b, color, { w: 1.7, rib: false, paint: { angle: a, wet: .6, streak: 1.1 } });
    for (const u of [-.72, -.38, .4, .76]) s.line(spline([go(go(top, a, R * .3), a - DOWN, -u * R * .55), go(go(c, a, -R * .1), a - DOWN, -u * R * .98), go(go(c, a, R * s.rand(.3, .55)), a - DOWN, -u * R * .85)], false, 2), { w: .6, noBreak: true, color: shade(color, -.45) });
    s.at(s.z + 1); s.dots([go(go(c, a, R * .86), a, 0), go(go(c, a, R * .88), 0, 1)], { r: 1.8, gap: 1 });
    sepals(go(top, a, R * .08), a, R * .95, R > 34 ? 6 : 5);
    pedicel(from, go(top, a, R * .1), s.rand(-5, 5));
  };

  // a flower seen from the side and nodding: swept-back lobes, then the cone pointing along a
  const flower = (from, c, R, a, spread = 1) => {
    const lobe = (u, l, col) => { const f = (r, off) => go(go(c, u, r), u + DOWN, off), tip = go(go(c, u, l), a, -l * .3), m = go(go(c, u, l * .55), a, -l * .02);
      const p = spline([f(2, R * .13), go(m, u + DOWN, R * .2), tip, go(m, u - DOWN, R * .2), f(2, -R * .13)], true, 1.5);
      s.part(p, col, { w: 1.3, rib: false, paper: under(col), paint: { angle: u, streak: .8 } });
      for (const o of [-.07, 0, .07]) s.line(spline([f(R * .15, R * o), go(m, u + DOWN, R * o * 1.3), go(go(c, u, l * .82), a, -l * .17)], false, 2), { w: .55, noBreak: true, color: shade(YELLOW, -.5) }); };
    for (const d of [2.35, -2.3]) lobe(a + d * spread, R * .8, shade(YELLOW, -.12));
    pedicel(from, go(c, a, -4), 4);
    for (const d of [1.45, -1.5, .72, -.68]) lobe(a + d * spread + s.rand(-.1, .1), R * s.rand(.92, 1.06), YELLOW);
    const q = (x, y) => go(go(c, a, y * R), a + DOWN, x * R);
    s.part(spline([q(-.15, -.05), q(-.19, .25), q(-.1, .55), q(-.03, .76), q(.03, .76), q(.1, .55), q(.19, .25), q(.15, -.05)], true, 1.5), mix(YELLOW, ORANGE, .5), { w: 1.4, rib: false, paper: under(YELLOW), paint: { angle: a } });
    for (const x of [-.08, 0, .08]) s.line([q(x, 0), q(x * .4, .62)], { w: .7, noBreak: true });
    s.line([q(0, .76), q(.02, .88)], { w: 1.6, noBreak: true });
  };

  const bud = (from, c, a, L) => {
    const f = (x, y) => go(go(c, a, y * L), a + DOWN, x * L);
    pedicel(from, f(0, 0), 3, L > 25);
    s.part(spline([f(-.14, .1), f(-.18, .5), f(0, 1.05), f(.18, .5), f(.14, .1)], true, 1.5), YELLOW, { w: 1.2, rib: false, paper: under(YELLOW) });
    for (const x of [-.2, .2, 0]) s.part(spline([f(x * .3 - .09, 0), f(x - .08, .4), f(x * 1.5, .8), f(x + .08, .4), f(x * .3 + .09, 0)], true, 1), GREEN, { w: 1, rib: false, paper: under(GREEN) });
  };

  // ---- roots
  for (const [p, w] of [
    [[[528, 1195], [450, 1215], [380, 1212], [322, 1240]], 9], [[[545, 1195], [610, 1222], [680, 1222], [728, 1248]], 9],
    [[[532, 1210], [470, 1250], [430, 1252], [380, 1300]], 8], [[[545, 1215], [596, 1262], [640, 1270], [676, 1322]], 8],
    [[[534, 1235], [500, 1286], [470, 1300], [452, 1352]], 7], [[[542, 1240], [570, 1300], [590, 1318], [594, 1362]], 7]]) {
    const r = root(p, w, 1);
    for (let i = 0; i < 5; i++) { const at = along(r.spine, .3 + i * .14), a = at.a + (i % 2 ? 1 : -1) * s.rand(.5, .9); s.line(spline([at.p, go(at.p, a, 16), go(go(at.p, a, 18), a + .4, s.rand(10, 24))], false, 2), { w: .9, noBreak: true }); }
    s.part(r, C.tan, { w: 1.1 });
  }
  const tap = s.part(root([[537, 1175], [534, 1240], [544, 1300], [532, 1372]], 27, 1.5), C.tan, { w: 1.5 }); s.hatch(tap.spine.slice(0, -40), 7, { w: .7, gap: 6 });

  // ---- stem shape first, so everything can start from it; it is drawn after the parts behind it
  const stem = tube([[537, 1188], [524, 1060], [546, 930], [526, 800], [550, 670], [530, 540], [548, 410], [532, 290], [540, 175]], 27, 9);
  const S = (y) => stem.spine.reduce((b, p) => Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b);
  const from = (y, ...pts) => [S(y), ...pts];

  // ---- leaves, top ones first so the lower, nearer ones cover them
  leaf(from(205, [500, 165], [450, 142], [410, 150]), 62, { pairs: 2, colors: [PALE, GREEN] });
  leaf(from(185, [566, 140], [606, 108], [650, 112]), 58, { pairs: 2, colors: [PALE, GREEN] });
  leaf(from(330, [630, 270], [730, 240], [815, 262]), 100, { colors: [GREEN, PALE, GREEN] });
  leaf(from(430, [450, 370], [345, 338], [262, 402]), 112);
  leaf(from(650, [650, 606], [780, 602], [885, 655]), 122, { colors: [DEEP, GREEN, GREEN] });
  leaf(from(775, [440, 742], [320, 738], [205, 770]), 126, { colors: [GREEN, GREEN, DEEP] });
  leaf(from(1075, [650, 1020], [775, 1012], [880, 1062]), 118, { colors: [GREEN, DEEP, PALE] });
  leaf(from(1000, [420, 958], [300, 975], [205, 1050]), 126, { colors: [DEEP, GREEN, GREEN] });

  // ---- fruit and flower stalks
  const truss = (pts, w = 8) => { const t = tube(pts, w, 4); return t; };
  const ripe = truss(from(885, [610, 812], [690, 790], [770, 806], [830, 850]), 10), rp = (t) => along(ripe.spine, t).p;
  fruit(rp(.5), [664, 884], 43, RED); fruit(rp(.98), [872, 922], 38, ORANGE, DOWN - .15); fruit(rp(.74), [774, 900], 50, RED);
  s.part(ripe, STEM, { w: 1.4 }); hairs(ripe.spine, 10, 4, 24, 6);
  const mid = truss(from(585, [470, 526], [400, 512], [330, 530], [280, 566]), 9), mp = (t) => along(mid.spine, t).p;
  fruit(mp(.45), [424, 602], 36, ORANGE); fruit(mp(.98), [252, 622], 23, UNRIPE, DOWN + .2); fruit(mp(.74), [338, 612], 31, UNRIPE);
  s.part(mid, STEM, { w: 1.4 }); hairs(mid.spine, 9, 4, 22, 6);
  const top = truss(from(490, [610, 432], [690, 410], [770, 425], [830, 462]), 8), tp = (t) => along(top.spine, t).p;
  bud(tp(.99), [858, 496], DOWN - .5, 34); bud(tp(.86), [815, 500], DOWN - .1, 38);
  flower(tp(.36), [634, 488], 52, DOWN + .3); flower(tp(.67), [742, 482], 55, DOWN - .25, .92);
  s.part(top, STEM, { w: 1.3 }); hairs(top.spine, 8, 4, 22, 6);
  bud(S(180), [520, 128], -DOWN - .4, 20); bud(S(180), [548, 122], -DOWN + .2, 22);

  s.part(stem, STEM, { w: 1.8 }); hairs(stem.spine, 27, 9, 95, 9);
  for (const y of [1075, 1000, 885, 775, 650, 585, 490, 430, 330]) { const p = S(y); s.line(spline([[p[0] - 9, p[1] + 9], [p[0], p[1] + 13], [p[0] + 9, p[1] + 8]], false, 2), { w: .8, noBreak: true }); }

  // ---- a fruit cut across
  const K = [850, 1244], cut = blob(K, 64, 59, { seed: 9, lumps: 5, lumpAmp: .02 });
  s.part(cut, RED, { w: 1.7, rib: false });
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 - .5, P = (d, r) => go(K, a + d, r);
    s.part(spline([P(0, 13), P(-.6, 27), P(-.8, 45), P(-.4, 52), P(.1, 51), P(.5, 52), P(.82, 44), P(.6, 26)], true, 1.5), mix(ORANGE, '#e2c477', .45), { w: 1.1, rib: false });
    for (const [d, r] of [[-.5, 40], [-.1, 43], [.3, 42], [.6, 38], [-.25, 29], [.3, 29]]) s.part(blob(P(d, r), 5, 3.2, { seed: i + 2, rotA: a + d }), '#e9dcb4', { w: .9, rib: false });
  }

  // ---- notes
  const ink = { size: 25 };
  write(s, 'Bees shake the pollen from the yellow cone by buzzing.', 915, 372, 165, ink);
  write(s, 'Fine hairs make the stem sticky to touch.', 70, 175, 210, ink);
  write(s, 'The fruits ripen one after another.', 925, 800, 150, ink);
  write(s, 'The seeds lie in jelly.', 750, 1330, 280, ink);
  fig(s, 1, 935, 1252);
  callout(s, [282, 212], [522, 236]);;
  return s;
};
