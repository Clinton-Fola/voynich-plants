// Wheelwort, an invented plant
//   roots    a knuckled ochre tuber standing on three clawed toes, with a few hair roots
//   stem     one stout, soft, olive stem with two side branches; dotted
//   leaves   opposite pairs joined round the stem into a saucer the stem passes through; scalloped, veined;
//            lower ones large, one half of each pair paler. A few long tongue leaves at the base
//   flowers  THE STRANGE THING: a wheel. Spoke petals run from a hub to a closed blue rim, red beads round the rim
//   buds     coiled like a snail
//   fruit    a wheel that has lost its blue and carries dark seeds
import { Sheet, C, tube, root, blob, form, leaf, spline, along, mix, shade, dist, TONGUE } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .25), PALE = mix(C.sap, '#d9d3b9', .5), STEM = mix(C.olive, C.sap, .4), BLUE = mix(C.indigo, C.ultra, .5), RED = '#b4492f', DARK = '#2a1b22';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 23, title: 'Wheelwort' });

  // ---- roots: toes first, then the tuber over them
  for (const pts of [[[450, 1200], [370, 1230], [330, 1290], [270, 1310]], [[505, 1220], [500, 1280], [520, 1320], [490, 1360]], [[550, 1200], [640, 1225], [670, 1290], [740, 1300]]]) {
    const t = s.part(root(pts, 52, 14), C.tan, { w: 1.6 }); s.hatch(t.spine, 14, { w: .7, gap: 9 });
    const end = t.spine.at(-1), a = along(t.spine, .98).a;
    for (const d of [-.6, 0, .6]) s.part(form([[0, .2], [.5, .2], [1, .12], [.6, -.02], [0, -.2]], end, go(end, a + d, 34), { seed: s.sd() }), mix(C.rust, DARK, .4), { w: 1.1, rib: false });
  }
  for (let i = 0; i < 16; i++) { const x = 400 + i * 14 + s.rand(-6, 6), y = 1215 + s.rand(-10, 15); s.line(spline([[x, y], [x + s.rand(-30, 30), y + 40], [x + s.rand(-45, 45), y + s.rand(70, 130)]], false, 3), { w: .7 }); }
  const tub = s.part(blob([502, 1185], 108, 56, { seed: 4, lumps: 7, lumpAmp: .12 }), C.ochre, { w: 2 });
  for (const [x, y] of [[450, 1178], [540, 1170], [505, 1205]]) { s.line(spline([[x - 18, y], [x, y - 11], [x + 18, y]], false, 2), { w: 1.2 }); s.dots([[x - 6, y + 2], [x + 6, y + 2]], { r: 2.6, gap: 5, color: DARK }); }

  // ---- basal tongue leaves
  const veins = (lf, n, k) => { const L = dist(lf.mid[0], lf.mid.at(-1)); for (let i = 1; i <= n; i++) for (const side of [-1, 1]) { const at = along(lf.mid, i / (n + 1.5)), len = L * k * Math.sin(Math.PI * i / (n + 1.5)), a = at.a + side * .75; s.line(spline([at.p, go(at.p, a, len * .6), go(at.p, a - side * .25, len)], false, 2), { w: .7, noBreak: true }); } };
  for (const [tip, col, bend] of [[[180, 1085], GREEN, .14], [[835, 1110], PALE, -.12], [[265, 990], PALE, .2], [[760, 985], GREEN, -.2]]) {
    const lf = s.part(leaf([tip[0] < 500 ? 470 : 535, 1145], tip, { width: 42, peak: .65, bend }), col, { w: 1.5 }); veins(lf, 7, .1);
  }

  // ---- stems
  const stalk = (pts, a, b) => { const t = s.part(tube(pts, a, b), STEM, { w: 1.6 }); s.dots(t.spine, { r: 1.7, gap: 17, color: DARK }); return t; };
  const left = stalk([[490, 900], [380, 820], [275, 690], [248, 600]], 17, 10);
  const right = stalk([[505, 760], [640, 680], [730, 560], [775, 535]], 17, 10);
  const main = stalk([[500, 1145], [482, 980], [515, 800], [490, 600], [505, 405]], 30, 15);

  // ---- saucer leaves: a pair joined round the stem, seen a little from above
  const saucer = (stem, t, rx, ry, tilt, cols) => {
    const { p } = along(stem.spine, t), pt = (u, k = 1) => { const x = Math.cos(u) * rx * k, y = Math.sin(u) * ry * k - (Math.cos(u) ** 2) * ry * .7; return [p[0] + x * Math.cos(tilt) - y * Math.sin(tilt), p[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
    [[Math.PI / 2, Math.PI * 1.5, cols[0]], [-Math.PI / 2, Math.PI / 2, cols[1]]].forEach(([a0, a1, col]) => {
      const edge = []; for (let i = 0; i <= 40; i++) { const u = a0 + (a1 - a0) * i / 40; edge.push(pt(u, 1 + .07 * Math.abs(Math.sin(i * Math.PI / 5)) + (i % 40 ? 0 : -.15))); }
      s.part([pt(0, 0), ...edge], col, { w: 1.5, paint: { angle: tilt, wet: .5 } });
      for (let i = 1; i < 8; i++) { const u = a0 + (a1 - a0) * i / 8; s.line(spline([pt(u, .08), pt(u + .06, .5), pt(u, .88)], false, 2), { w: .8, noBreak: true }); }
    });
    // the stem comes up through the middle
    const len = stem.spine.slice(1).reduce((n, q, i) => n + dist(q, stem.spine[i]), 0), top = t + ry * 2 / len, wid = k => stem === main ? 30 - 15 * k : 17 - 7 * k, w = wid(t);
    const up = tube([0, .33, .66, 1].map(k => along(stem.spine, t + (top - t) * k).p), w, wid(top)), body = [...up.left, ...[...up.right].reverse()];
    s.at(s.z + 1); s.paperFill(body); s.paint(body, STEM, { angle: along(up.spine, .5).a, wander: 0, inset: 0, dry: 0 }); s.line(up.left, { w: 1.4, noBreak: true }); s.line(up.right, { w: 1.4, noBreak: true }); // open-ended, so no seam where it rejoins the stem
    s.dots(up.spine, { r: 1.7, gap: 17, color: DARK });
    s.part(blob([p[0], p[1] + 3], w * 1.05, w * .42, { seed: s.sd(), lumps: 5 }), shade(STEM, -.15), { w: 1.3 }); // collar
  };
  saucer(left, .55, 105, 36, .25, [GREEN, PALE]);
  saucer(right, .5, 100, 34, -.3, [PALE, GREEN]);
  saucer(main, .27, 215, 70, -.06, [GREEN, PALE]);
  saucer(main, .53, 160, 52, .1, [PALE, GREEN]);
  saucer(main, .76, 105, 35, -.12, [GREEN, PALE]);

  // ---- buds coiled like snails
  const coil = (from, to, r, dir) => {
    s.line(spline([from, [(from[0] + to[0]) / 2 + 20 * dir, (from[1] + to[1]) / 2], to], false, 3), { w: 3, noBreak: true });
    s.part(blob(to, r, r, { seed: s.sd(), lumpAmp: .05 }), BLUE, { w: 1.5 });
    const sp = []; for (let i = 0; i <= 50; i++) sp.push(go(to, i * .3 * dir, r * .92 * (1 - i / 56))); s.line(sp, { w: 1.3, noBreak: true });
  };
  coil(along(main.spine, .66).p, [640, 500], 30, 1);
  coil(along(left.spine, .7).p, [135, 655], 28, -1);

  // ---- the wheel flowers
  const wheel = (c, R, squash, rot, { spokes = 11, seedHead = false } = {}) => {
    const q = (a, r) => { const x = Math.cos(a) * r, y = Math.sin(a) * r * squash; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; };
    const arc = (a0, a1, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => q(a0 + (a1 - a0) * i / n, r));
    const step = Math.PI * 2 / spokes;
    for (let i = 0; i < spokes; i++) { // spoke petals: narrow at the hub, flaring into the rim
      const a = i * step + s.rand(-.04, .04);
      s.part(spline([q(a - .2, R * .2), q(a - .07, R * .55), q(a - step * .36, R * .86), q(a, R * .9), q(a + step * .36, R * .86), q(a + .07, R * .55), q(a + .2, R * .2)], true, 2), seedHead ? C.tan : '#e6ddc2', { w: 1.4, paint: { wet: .3 } });
      s.line([q(a, R * .25), q(a, R * .8)], { w: .8, color: RED });
    }
    for (let i = 0; i < spokes; i++) { const a = i * step; s.part([...arc(a, a + step, R * 1.08), ...arc(a + step, a, R * .85)], seedHead ? C.ochre : (i % 2 ? BLUE : shade(BLUE, .15)), { w: 1.5, paint: { angle: a + Math.PI / 2 + rot } }); }
    for (let i = 0; i < spokes; i++) { const a = i * step + step / 2, p = q(a, R * 1.2); s.line([q(a, R * 1.08), p], { w: 1.4 }); s.part(blob(p, R * .085, R * .085, { seed: s.sd() }), seedHead ? DARK : RED, { w: 1.1 }); }
    s.part(arc(0, Math.PI * 2, R * .27, 30), C.ochre, { w: 1.8 });
    s.part(arc(0, Math.PI * 2, R * .13, 20), RED, { w: 1.3 });
    s.dots(arc(0, Math.PI * 2, R * .2, 30), { r: 2, gap: 9, color: DARK });
  };
  wheel([790, 470], 98, .7, .35);
  wheel([235, 530], 84, .75, -.4, { spokes: 9, seedHead: true });
  wheel([505, 250], 165, .9, -.05, { spokes: 13 });
  return s;
};
