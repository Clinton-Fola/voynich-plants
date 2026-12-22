// Swiss cheese plant (Monstera deliciosa), in the manner of the Voynich manuscript.
//   roots    thick cord-like roots; aerial roots drop from the stem nodes into the soil
//   stem     thick, green, climbing, ringed with old leaf scars
//   leaves   huge, heart-shaped, deep slits from the edge toward the midrib, plus oval holes beside the midrib;
//            young ones whole; a new one rolled into a spike. One at each node, alternating
//   petiole  very long, thick, with a sheathing wing low down and a bent "knee" under the blade
//   flower   a cream hood (spathe) around a thick club (spadix) marked in hexagons
//   colours  dark green, pale new green, brown roots, cream
//   tells    split and holed leaves; hanging aerial roots; hood and club
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const DEEP = mix(C.sapDeep, C.tealDeep, .35), GREEN = mix(C.sap, C.olive, .2), NEW = mix(C.sap, C.ochre, .35),
  STEM = mix(C.sap, C.olive, .45), ROOT = mix(C.tan, C.rust, .2), CREAM = '#e9dfc2';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1400, seed: 11, title: 'Monstera' });

  // a split leaf. u runs along the midrib, v sideways, both as fractions of the length
  const EDGE = [[0, 0], [-.09, .08], [-.11, .22], [-.03, .37], [.13, .47], [.33, .49], [.52, .44], [.7, .34], [.85, .21], [.95, .11], [1.0, .035], [1.07, 0]];
  const blade = (base, ang, L, colour, { left = [], right = [], holes = 0, wide = 1, bend = .05 } = {}) => {
    const P = (u, v) => { const x = u * L, y = (v * wide + bend * u * u) * L; return [base[0] + x * Math.cos(ang) - y * Math.sin(ang), base[1] + x * Math.sin(ang) + y * Math.cos(ang)]; };
    const half = (side, slits) => {
      const e = spline(EDGE, false, .02), out = [];
      let k = -1;
      for (let i = 0; i < e.length; i++) {
        const [u, v] = e[i], n = slits.findIndex(([a, b]) => u >= a && u <= b && v > .15);
        if (n < 0) { out.push([u, v * side]); continue; }
        if (n === k) continue;
        k = n;
        const [a, b, ui, deep] = slits[n], vi = deep + .035;
        const at = (t) => e.find((p, j) => j >= i && p[0] >= t) || e[i];
        const p = at(a), q = at(b);
        out.push([p[0], p[1] * side], [lerp(p[0], ui, .55) - .012, lerp(p[1], vi, .55) * side], [ui - .016, (vi + .012) * side], [ui - .008, (vi - .012) * side], [ui + .016, (vi + .004) * side], [lerp(q[0], ui, .5) + .012, lerp(q[1], vi, .5) * side], [q[0], q[1] * side]);
      }
      return out;
    };
    const one = half(1, right), two = half(-1, left).reverse();
    const outline = [...one, ...two.slice(1, -1)].map(([u, v]) => P(u, v));
    const mid = [P(0, 0), P(.35, 0), P(.7, 0), P(1, 0)];
    s.part({ outline, mid, angle: ang }, colour, { w: 1.7, rib: false, paint: { streak: 1.3, wet: .45 } });
    const rib = spline(mid, false, 3);
    s.line(rib, { w: 2.4, noBreak: true }); s.line(rib.map(p => [p[0] + 4 * Math.sin(ang), p[1] - 4 * Math.cos(ang)]).slice(0, -8), { w: .9 });
    // a side vein into every finger
    for (const [side, slits] of [[1, right], [-1, left]]) {
      const cuts = slits.length ? [[.02, .06], ...slits, [.9, .94]] : [.04, .2, .36, .52, .68, .84].map(u => [u, u]);
      for (let i = 0; i < cuts.length - 1; i++) {
        const u = (cuts[i][1] + cuts[i + 1][0]) / 2;
        const w = spline(EDGE, false, .02).filter(p => p[1] > .06).reduce((m, p) => Math.abs(p[0] - u) < Math.abs(m[0] - u) ? p : m)[1];
        const from = Math.max(.01, u - .17);
        s.line(spline([P(from, 0), P(lerp(from, u, .5), w * .42 * side), P(u + .015, w * .88 * side)], false, 3), { w: .9, noBreak: true, color: shade(colour, -.5) });
      }
    }
    // the holes beside the midrib
    s.at(s.z + 1);
    for (let i = 0; i < holes; i++) for (const side of [-1, 1]) {
      if (s.rand(0, 1) < .12) continue;
      const u = .14 + i * (.62 / holes) + (side > 0 ? .06 : 0) + s.rand(-.015, .015), v = side * s.rand(.055, .075);
      const r = L * s.rand(.026, .04);
      if ((side > 0 ? right : left).some(([, , ui, vi]) => Math.abs(ui - u) < .06 && vi + .035 - Math.abs(v) < .07)) continue;
      const c = P(u, v);
      const h = blob(c, r, r * .48, { seed: s.sd(), rotA: ang + side * .75 });
      s.paperFill(h); s.outline(h, { w: 1.3 });
    }
  };

  // ---- roots
  s.reseed(1);
  for (const pts of [
    [[548, 1130], [470, 1170], [380, 1180], [290, 1240], [240, 1300]], [[556, 1140], [500, 1210], [430, 1250], [400, 1340]],
    [[566, 1150], [560, 1230], [530, 1290], [545, 1365]], [[578, 1140], [630, 1210], [700, 1240], [720, 1330]],
    [[585, 1130], [680, 1165], [770, 1180], [830, 1250], [890, 1270]], [[552, 1150], [520, 1200], [470, 1290]]]) {
    const r = s.part(root(pts, 20, 2), ROOT, { w: 1.3 }); s.hatch(r.spine.slice(0, -10), 6, { w: .6, gap: 7 });
    for (let t = .3; t < .9; t += .12) { const a = along(r.spine, t), d = a.a + (s.rand(0, 1) < .5 ? -1 : 1) * s.rand(.7, 1.3), l = s.rand(18, 45); s.line([a.p, [a.p[0] + Math.cos(d) * l * .6, a.p[1] + Math.sin(d) * l * .6], [a.p[0] + Math.cos(d + .5) * l, a.p[1] + Math.sin(d + .5) * l]], { w: .7 }); }
  }

  const stem = tube([[568, 1150], [552, 1030], [578, 920], [550, 800], [562, 690]], 58, 30);
  const node = (t) => along(stem.spine, t).p;

  // ---- leaf stalks, back to front, then the blades
  const petiole = (from, mid, knee, end, w = 20) => {
    const t = s.part(tube([from, mid, knee, end], w * 1.25, w * .65), STEM, { w: 1.5 });
    s.line(t.spine.slice(4, -10), { w: .7 });
    const sheath = t.spine.slice(0, Math.floor(t.spine.length * .3));
    s.line(sheath.map((p, i) => [p[0] + (w * .75) * (1 - i / sheath.length) + 3, p[1]]), { w: 1 });
    const k = along(t.spine, .9).p; s.part(blob(k, w * .42, w * .7, { seed: s.sd(), rotA: along(t.spine, .9).a + Math.PI / 2 }), mix(STEM, C.ochre, .3), { w: 1.1 });
  };
  s.reseed(2);
  petiole(node(.93), [545, 530], [552, 400], [575, 335], 22);
  blade([575, 345], -1.42, 270, mix(GREEN, DEEP, .45), { left: [[.2, .25, .15, .17], [.45, .5, .38, .14], [.68, .72, .58, .1]], right: [[.3, .35, .24, .16], [.56, .61, .46, .12]], holes: 3, wide: .92 });

  s.reseed(3);
  petiole(node(.62), [470, 690], [430, 500], [420, 430], 24);
  blade([425, 432], 2.82, 350, DEEP, { left: [[.14, .19, .1, .19], [.36, .41, .28, .13], [.57, .62, .47, .12], [.76, .8, .67, .08]], right: [[.22, .27, .17, .16], [.47, .52, .38, .13], [.7, .74, .6, .09]], holes: 4, wide: .93, bend: -.05 });

  s.reseed(4);
  petiole(node(.75), [640, 650], [705, 470], [700, 400], 24);
  blade([695, 405], .22, 360, mix(DEEP, GREEN, .25), { left: [[.2, .25, .15, .18], [.43, .48, .34, .13], [.65, .7, .55, .1]], right: [[.13, .18, .09, .2], [.34, .39, .26, .14], [.55, .6, .45, .12], [.75, .79, .66, .08]], holes: 4, wide: .93 });

  // young whole leaf, low on the left
  s.reseed(5);
  petiole(node(.25), [450, 960], [330, 880], [305, 850], 16);
  blade([308, 852], 2.55, 205, NEW, { wide: .85, bend: -.08 });

  // ---- the new leaf, rolled into a spike
  s.reseed(6);
  const spike = s.part(tube([node(.97), [590, 610], [600, 540]], 16, 12), STEM, { w: 1.4 });
  const roll = [[590, 560], [574, 500], [584, 440], [620, 390], [640, 365], [632, 420], [634, 480], [618, 545], [604, 565]];
  s.part(spline(roll, true, 2), NEW, { w: 1.5, paint: { angle: -1.3 } });
  s.line(spline([[592, 558], [606, 500], [600, 450], [636, 372]], false, 2), { w: 1 });

  // ---- hood and club
  s.reseed(7);
  petiole(node(.4), [660, 940], [752, 900], [775, 865], 15);
  const hood = [[775, 872], [728, 815], [722, 730], [760, 655], [840, 590], [850, 640], [885, 700], [884, 780], [840, 845]];
  s.part(spline(hood, true, 2), CREAM, { w: 1.7, paper: '#fbf5e4', paint: { wet: .25, streak: .6, angle: -1.2 } });
  for (const x of [-30, -8, 20, 45]) s.line(spline([[776, 866], [792 + x * 1.6, 760], [832 + x * .4, 625]], false, 2), { w: .6, color: shade(C.tan, -.2) });
  const club = [[778, 862], [770, 800], [783, 722], [800, 690], [822, 697], [828, 730], [820, 800], [800, 858]];
  const edge = spline(club, true, 2);
  const inside = ([x, y], poly) => poly.reduce((in_, [ax, ay], i) => { const [bx, by] = poly.at(i - 1); return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !in_ : in_; }, false);
  s.part(edge, mix(C.ochre, CREAM, .35), { w: 1.5 });
  for (let row = 0; row < 11; row++) for (let i = 0; i < 4; i++) { const y = 708 + row * 13.5, x = 776 + i * 14 + (row % 2) * 7 + (850 - y) * .045; if (![[-6, 0], [6, 0], [0, -6], [0, 6]].every(([dx, dy]) => inside([x + dx, y + dy], edge))) continue; s.outline(blob([x, y], 6.5, 6.5, { seed: row * 5 + i, lumps: 6, lumpAmp: .1 }), { w: .6 }); s.dots([[x, y]], { r: 1.2 }); }

  // ---- aerial roots (behind the stem, so they grow out of its sides), then the stem over all the cut ends
  s.reseed(8);
  for (const [t, pts, w] of [
    [.66, [[505, 835], [450, 860], [422, 940], [398, 990], [405, 1090], [365, 1185]], 13], [.45, [[515, 955], [492, 1010], [505, 1075], [480, 1185]], 9],
    [.53, [[625, 935], [668, 1000], [650, 1070], [682, 1125], [668, 1195]], 11], [.82, [[610, 765], [665, 790], [688, 880], [735, 955], [728, 1060], [775, 1165]], 8]]) {
    const r = s.part(root([node(t), ...pts], w + 3, 3), ROOT, { w: 1.2 }); s.hatch(r.spine.slice(8), 4, { w: .6, gap: 13 });
    const tip = r.spine.at(-1); for (const d of [-9, 2, 11]) s.line([tip, [tip[0] + d, tip[1] + 14 + s.rand(0, 8)]], { w: .6 });
  }
  s.part(stem, STEM, { w: 1.9 });
  s.hatch(stem.spine, 18, { w: .6, gap: 11, len: 1 });
  for (const t of [.08, .25, .4, .62, .76, .9]) { const a = along(stem.spine, t), h = lerp(29, 16, t); for (const d of [0, 7]) s.line([[a.p[0] - h, a.p[1] - 5 + d], [a.p[0], a.p[1] + 4 + d], [a.p[0] + h, a.p[1] - 4 + d]], { w: d ? .7 : 1.3, noBreak: true }); }
  const top = stem.spine.at(-1);
  s.part(spline([[top[0] - 17, top[1] + 34], [top[0] - 19, top[1] - 4], [top[0] - 4, top[1] - 42], [top[0] + 22, top[1] - 82], [top[0] + 14, top[1] - 30], [top[0] + 17, top[1] + 22], [top[0], top[1] + 38]], true, 2), mix(STEM, C.ochre, .35), { w: 1.5, paint: { angle: -1.4 } });
  s.line(spline([[top[0] - 8, top[1] + 34], [top[0] + 5, top[1] - 10], [top[0] + 18, top[1] - 70]], false, 2), { w: .9 });
  // the soil line
  for (let x = 250; x < 900; x += 34) s.line([[x, 1140 + s.rand(-5, 5)], [x + s.rand(12, 22), 1138 + s.rand(-4, 4)]], { w: 1 });
  return s;
};
