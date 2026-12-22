// Sunflower (Helianthus annuus). What makes it a sunflower:
//   roots    a stout tap root with many spreading side roots
//   stem     very thick, upright, rough with stiff hairs; branches near the top
//   leaves   big broad hearts, coarsely toothed, three main veins, on long stalks;
//            opposite low down, alternate higher up, hanging a little
//   head     very large, facing the viewer; 2 layers of long pointed yellow rays with creases;
//            a wide dark disc of florets in crossing spirals, a ring of yellow pollen
//   bracts   several rows of hairy, long-tipped green bracts behind the head
//   recognise: huge spiral disc, ragged ring of rays, heart leaves on a thick hairy stalk
import { Sheet, C, tube, root, blob, spline, along, mix, shade, dist } from 'voynich-plants';

const YEL = '#d49a24', YEL2 = '#c07f1f', DISC = '#4a2c1c', GREEN = mix(C.sap, C.olive, .35), DEEP = mix(C.sapDeep, C.olive, .3), STEM = mix(C.sap, C.ochre, .3);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 21, title: 'Sunflower' });

  const hairs = (spine, w0, w1, n, len) => {
    for (let i = 1; i < n; i++) for (const side of [-1, 1]) {
      const t = i / n + s.rand(-.3, .3) / n, at = along(spine, t), a = at.a + side * (Math.PI / 2 + s.rand(.1, .5));
      const b = go(at.p, at.a + side * Math.PI / 2, (w0 + (w1 - w0) * t) / 2);
      s.line([b, go(b, a, len * s.rand(.6, 1.2))], { w: .7, noBreak: true, wob: .2 });
    }
  };
  const stalk = (pts, w0, w1, n) => {
    const t = s.part(tube(pts, w0, w1), STEM, { w: 1.6 });
    hairs(t.spine, w0, w1, n, 9);
    s.hatch(t.spine, w0 * .28, { w: .6, gap: 11, len: .5 });
    return t;
  };

  // a heart-shaped toothed leaf, from where the blade meets its stalk (b), pointing at angle a
  const heart = (b, a, L, { wide = 1, bend = .07, color = GREEN } = {}) => {
    const P = (x, y) => { const yy = y * wide + bend * Math.sin(Math.PI * Math.max(0, x)); return go(go(b, a, x * L), a + Math.PI / 2, yy * L); };
    const half = (side) => {
      const k = side * s.rand(.92, 1.08);
      const base = spline([[0, 0], [-.11, .09 * k], [-.13, .23 * k], [-.02, .36 * k], [.2, .41 * k], [.42, .36 * k], [.64, .24 * k], [.83, .1 * k], [1, 0]], false, .03);
      const out = [];
      let d = 0;
      for (let i = 1; i < base.length; i++) {
        d += dist(base[i - 1], base[i]);
        const f = (d / .085) % 1, x = base[i][0], tooth = (x > -.06 && x < .9) ? .032 * f : 0;
        out.push(P(x + tooth * .7, base[i][1] + side * tooth * .6));
      }
      return out;
    };
    const one = half(1), two = half(-1);
    const outline = [P(0, 0), ...one, ...two.reverse().slice(1)];
    const mid = [0, .25, .5, .75, 1].map(x => P(x, 0));
    s.part({ outline, mid, angle: a }, color, { w: 1.4, rib: false, paint: { wet: .5, streak: 1.2 } });
    s.line(spline([P(0, 0), P(.3, 0), P(.62, 0), P(.94, 0)], false, 2), { w: 1.4, noBreak: true });
    for (const side of [-1, 1]) {
      const v = [[0, 0], [.2, .14 * side], [.42, .24 * side], [.64, .2 * side]];
      s.line(spline(v.map(q => P(...q)), false, 2), { w: 1, noBreak: true });
      for (const [x, y, x2, y2] of [[.1, .075, .12, .27], [.24, .165, .34, .34], [.42, .235, .56, .26], [.36, 0, .53, .13], [.55, 0, .71, .12], [.71, 0, .84, .065]])
        s.line(spline([P(x, y * side), P((x + x2) / 2 + .025, (y + y2) / 2 * side), P(x2, y2 * side)], false, 2), { w: .6, noBreak: true });
    }
  };
  // leaf stalks are drawn before the main stem, so they start behind it; blades come after
  const blades = [];
  const leafOn = (stem, t, out, lift, L, droop, o) => {
    const p = along(stem.spine, t).p, e = [p[0] + out, p[1] - lift];
    stalk([p, [p[0] + out * .5, p[1] - lift * 1.1 - 12], e], 11, 6, 9);
    blades.push(() => heart(e, droop, L, o));
  };

  // a long pointed ray petal with creases
  const ray = (c, a, r0, r1, w, color) => {
    const L = r1 - r0, b = go(c, a, r0), k = s.rand(-.07, .07);
    const P = (x, y) => go(go(b, a, x * L), a + Math.PI / 2, y * w + k * L * x * x);
    const out = spline([P(0, .25), P(.25, .8), P(.55, 1), P(.82, .62), P(1, .03), P(.93, -.08), P(.95, -.22), P(.75, -.75), P(.48, -1), P(.22, -.75), P(0, -.25)], true, 2);
    s.part(out, color, { w: 1.3, rib: false, paint: { angle: a, wet: .35, streak: 1.1 } });
    for (const y of [-.42, 0, .42]) s.line(spline([P(.04, y * .3), P(.45, y), P(s.rand(.68, .86), y * .7)], false, 2), { w: .6, noBreak: true, color: shade(color, -.45) });
  };

  // a pointed bract
  const bract = (b, a, L, w, color = DEEP) => {
    const P = (x, y) => go(go(b, a, x * L), a + Math.PI / 2, y * w);
    s.part(spline([P(0, .5), P(.3, 1), P(.62, .45), P(1, .06), P(.66, -.4), P(.32, -1), P(0, -.5)], true, 2), color, { w: 1.1, rib: false, paint: { angle: a } });
    s.line([P(.05, 0), P(.75, 0)], { w: .6, noBreak: true });
    for (let x = .15; x < .85; x += .1) for (const side of [-1, 1]) { const q = P(x, side * (x < .5 ? .9 : .55)); s.line([q, go(q, a + side * .9, 7)], { w: .6, noBreak: true, wob: .1 }); }
  };

  // ---- roots
  for (const [pts, w] of [[[[492, 1225], [420, 1250], [330, 1248], [252, 1290]], 14], [[[510, 1230], [590, 1252], [668, 1250], [752, 1296]], 14],
    [[[495, 1248], [446, 1292], [398, 1304], [370, 1356]], 11], [[[508, 1250], [550, 1290], [610, 1310], [630, 1360]], 11]]) {
    const r = s.part(root(pts, w, 1.5), C.tan, { w: 1.1 }); 
    for (const t of [.3, .5, .7]) { const at = along(r.spine, t), a = Math.PI / 2 + s.rand(-.5, .5), q = go(at.p, a, s.rand(28, 52)); s.line(spline([at.p, go(at.p, a + .4, 16), q], false, 2), { w: .8 }); }
  }
  const tap = s.part(root([[500, 1195], [504, 1260], [492, 1320], [502, 1378]], 36, 2), C.tan, { w: 1.5 }); s.hatch(tap.spine.slice(0, -20), 11, { w: .7, gap: 6 });

  // ---- side branches first, then the main stem
  const F = [515, 345];
  const br1 = stalk([[497, 720], [390, 640], [260, 540], [205, 420]], 15, 9, 22);
  const br2 = stalk([[503, 640], [640, 590], [765, 505], [815, 385]], 14, 9, 20);
  const mainPath = [[500, 1215], [492, 1040], [508, 850], [496, 640], [514, 470], F], path = tube(mainPath, 40, 24);
  leafOn(path, .07, -105, 25, 205, Math.PI - .28, { bend: -.09, color: mix(GREEN, C.ochre, .28) });
  leafOn(path, .11, 122, 62, 235, .08, { wide: .92 });
  leafOn(path, .28, -112, 95, 248, Math.PI - .34, { wide: .96, color: DEEP });
  leafOn(path, .35, 100, 45, 222, .48, { wide: .9, bend: -.07 });
  leafOn(path, .54, 85, 45, 158, -.08, { wide: .8, color: mix(GREEN, '#d9d3b9', .2) });
  // the main stem flares at its foot into the roots, all in one outline
  const [west, east] = [path.left, path.right].sort((m, n) => m[0][0] - n[0][0]);
  const foot = [...spline([[500, 1262], [484, 1240], [452, 1240], [474, 1222], [480, 1190]], false, 3), ...west.filter(q => q[1] < 1180), ...east.filter(q => q[1] < 1180).reverse(), ...spline([[520, 1190], [527, 1221], [552, 1238], [518, 1241], [500, 1262]], false, 3)];
  s.part({ outline: foot, mid: path.spine, angle: -Math.PI / 2 }, STEM, { w: 1.6, rib: false });
  hairs(path.spine.slice(8), 39, 24, 44, 9);
  s.hatch(path.spine, 11, { w: .6, gap: 11, len: .5 });
  for (const dx of [-13, -5, 5, 13]) s.line(spline([[500 + dx * 2.2, 1244], [500 + dx * .9, 1208], [500 + dx * .7, 1168]], false, 3), { w: .7 });
  const main = path;
  leafOn(br1, .4, -75, -5, 125, Math.PI - .5, { wide: .85 });
  for (const d of blades) d();
  // ribs up the stem
  for (const dx of [-8, 3, 10]) s.line(spline([0, .2, .4, .6, .8].map(u => { const q = along(main.spine, u + .03); return go(q.p, q.a + Math.PI / 2, dx * (1 - u * .35)); }), false, 4), { w: .6, wob: .6 });


  // ---- a bud (left) and a half-open head (right), seen from the side
  { const p = br1.spine.at(-1), up = -Math.PI / 2 - .2;
    for (const da of [-.5, -.22, .08, .35]) ray(go(p, up, 30), up + da, 20, 92, 12, YEL2);
    for (const da of [-1.35, 1.35, -.95, .95, -.55, .55, -.18, .2]) bract(go(p, up + da, 14), up + da * .55, 92 - Math.abs(da) * 14, 17, Math.abs(da) > .7 ? DEEP : GREEN); }
  { const p = br2.spine.at(-1), up = -Math.PI / 2 + .35, c = go(p, up, 36);
    for (const da of [-1.5, -1.15, -.8, -.45, -.1, .25, .6, .95, 1.3, 1.65]) ray(c, up + da, 16, 108 + s.rand(-10, 8), 15, da % .7 ? YEL : YEL2);
    for (const da of [-1.6, 1.6, -1.05, 1.05, -.5, .5, 0]) bract(go(p, up + da, 12), up + da * .7, 66, 15, Math.abs(da) > .8 ? DEEP : GREEN); }

  // ---- the great head: bracts, two layers of rays, disc
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + .12; bract(go(F, a, 120), a + s.rand(-.12, .12), s.rand(105, 135), 22, i % 2 ? DEEP : GREEN); }
  for (let i = 0; i < 17; i++) ray(F, i / 17 * Math.PI * 2 + .2 + s.rand(-.06, .06), 100, s.rand(222, 250), 30, YEL2);
  for (let i = 0; i < 18; i++) ray(F, i / 18 * Math.PI * 2 + s.rand(-.08, .08), 98, s.rand(200, 235), 29, i % 5 === 2 ? mix(YEL, YEL2, .5) : YEL);
  s.part(blob(F, 122, 116, { seed: 4, lumps: 18, lumpAmp: .025 }), DISC, { w: 2, paint: { wet: .5 } });
  s.paint(blob(F, 68, 64, { seed: 9 }).outline ?? blob(F, 68, 64, { seed: 9 }), mix(DISC, C.olive, .55), { wet: .6, wander: 3 });
  s.at(s.z + 1);
  const N = 260;
  for (let i = 1; i < N; i++) {
    const a = i * 2.39996, r = 114 * Math.sqrt(i / N), p = go(F, a, r);
    if (r > 66 && r < 92) { s.dots([p, go(p, a, 2)], { r: 3.4, gap: 1, color: '#e0ad3a', op: 1 }); s.line([go(p, a, 3), go(p, a + .05, 9)], { w: .9, noBreak: true, color: '#1f120c' }); }
    else { const q = 2 + 4 * r / 114; s.line(spline([go(p, a - 1.7, q), go(p, a, q), go(p, a + 1.7, q)], false, 1), { w: 1, noBreak: true, color: r < 66 ? '#2a1b12' : '#c79a62' }); }
  }
  return s;
};
