// Lavender (Lavandula angustifolia)
//   roots      woody tap root with fibrous side roots
//   stem       short gnarled woody base; many thin, square, grey-green flower stalks, bare for a long way, fanning out
//   leaves     very narrow, blunt-pointed, edges rolled under, one midrib, in opposite pairs, silvery grey-green,
//              crowded in a low mound
//   flower     small two-lipped violet tubes (2 lobes up, 3 down) out of ribbed purple-grey calyces, in whorls
//              stacked into a spike; the lowest whorl or two sit apart from the rest
//   buds       the ribbed calyces at the tip of the spike
//   colours    grey-green, violet, indigo, bark brown
//   recognise  long bare stalks, interrupted spikes, a mound of thin grey leaves on a woody foot
import { Sheet, C, tube, root, leaf, blob, spline, along, mix, shade } from 'voynich-plants';

const GREY = mix(C.sap, '#c4c8bd', .42), GREY2 = mix(C.teal, '#c4c8bd', .35), STEM = mix(C.sap, C.olive, .45);
const WOOD = mix(C.tan, C.rust, .25), VIOLET = '#7a62a8', DEEP = mix(C.indigo, '#6b4a8c', .6), CALYX = mix('#6f5a85', C.sap, .28);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 21, title: 'Lavender' });
  const part = s.part.bind(s);
  s.part = (shape, colour, o = {}) => part(shape, colour, { paper: '#fdfcf9', ...o, paint: { inset: .4, ...o.paint } });

  const needle = (p, a, len, color) => {
    const bend = s.rand(-.14, .14);
    s.part(leaf(p, go(p, a, len), { width: len * s.rand(.062, .082), peak: .62, bend }), color, { w: 1.2, paint: { dry: 1, wet: .3 } });
  };
  // a leafy shoot: opposite pairs up a thin stalk, small tuft at the end
  const shoot = (pts, color, len = 105) => {
    const t = s.part(tube(pts, 7, 3), STEM, { w: 1.1 });
    for (let i = 0; i < 5; i++) {
      const at = along(t.spine, .3 + i * .16), k = 1 - i * .09;
      for (const side of [-1, 1]) needle(at.p, at.a + side * s.rand(.35, .72), len * k * s.rand(.8, 1.12), i % 2 ? color : mix(color, C.olive, .15));
    }
    const e = along(t.spine, 1);
    for (const d of [-.25, .2, 0]) needle(e.p, e.a + d, len * .55, shade(color, .12));
  };

  // one small flower: ribbed calyx, and sometimes an open two-lipped mouth
  const floret = (p, a, k, open) => {
    const q = go(p, a, 25 * k);
    s.part(leaf(p, q, { width: 5.6 * k, peak: .62, bend: s.rand(-.1, .1) }), s.rand(0, 1) < .5 ? CALYX : DEEP, { w: 1.1, rib: false });
    for (const o of [-.16, .16]) s.line([go(p, a, 4 * k), go(go(p, a, 15 * k), a + Math.PI / 2, o * 14 * k), go(p, a, 23 * k)], { w: .5, noBreak: true });
    if (!open) return;
    const m = go(p, a, 34 * k);
    s.part(tube([go(p, a, 20 * k), m], 6 * k, 8 * k), VIOLET, { w: .9 });
    for (const [d, r] of [[-.45, 14], [.4, 13], [-1.35, 9], [1.3, 9], [0, 10]]) {
      const e = go(m, a + d + s.rand(-.15, .15), r * k);
      s.part(blob(go(m, a + d, r * k * .6), r * k * .62, r * k * .38, { rotA: a + d, seed: Math.floor(s.rand(1, 999)) }), mix(VIOLET, '#b5a1d6', s.rand(0, .6)), { w: .8 });
    }
    s.dots([m, go(m, a, 1)], { r: 2.2 * k, color: DEEP, op: 1 });
  };

  // a whorl: a pair of bracts, then florets round the stalk (side ones first, front ones last)
  const whorl = (p, a, k, openChance) => {
    for (const side of [-1, 1]) s.part(leaf(p, go(p, a + side * 1.75, 25 * k), { width: 7.5 * k, peak: .35 }), mix(C.tan, CALYX, .4), { w: .9 });
    const dirs = [-1.25, 1.25, -.8, .8, -.35, .38, 0];
    dirs.forEach((d, i) => {
      const base = go(go(p, a + Math.PI / 2, d * 6 * k), a, -Math.abs(d) * 3 + (i > 3 ? -5 : 3) * k);
      floret(base, a + d * s.rand(.8, 1.05), k * (Math.abs(d) < .5 ? .85 : 1) * s.rand(.88, 1.12), s.rand(0, 1) < openChance);
    });
  };

  const spike = (pts, k, gaps, open) => {
    const t = s.part(tube(pts, 8, 3.5), STEM, { w: 1.2 });
    s.line(spline(pts, false, 3), { w: .5 });
    const L = t.spine.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - t.spine[i][0], p[1] - t.spine[i][1]), 0);
    let d = 0; const at = [];
    for (const g of gaps) { at.push(1 - d / L); d += g * k; }
    at.reverse().forEach((f, i) => {
      const q = along(t.spine, f), n = at.length, small = i === n - 1 ? .62 : i === n - 2 ? .82 : 1;
      whorl(q.p, q.a, k * small, i === n - 1 ? 0 : open);
    });
    const tip = along(t.spine, 1);
    for (const d2 of [-.4, .42, 0]) floret(tip.p, tip.a + d2, k * .62, false);
  };

  // roots
  for (const pts of [[[503, 1248], [490, 1262], [430, 1290], [360, 1292], [300, 1330]], [[503, 1248], [520, 1265], [580, 1300], [660, 1298], [712, 1336]], [[503, 1248], [496, 1280], [450, 1320], [446, 1366]], [[503, 1248], [512, 1286], [552, 1330], [544, 1372]]]) s.part(root(pts, 11, 1), C.tan, { w: 1.1 });
  const tap = s.part(root([[503, 1215], [500, 1290], [512, 1330], [498, 1378]], 34, 2), C.tan, { w: 1.5 }); s.hatch(tap.spine.slice(0, -20), 10, { w: .7, gap: 6 });

  // flower stalks, back to front
  const G = [30, 34, 36, 40, 52, 92], H = [28, 33, 37, 50, 84];
  spike([[492, 1215], [450, 1085], [380, 850], [250, 610], [140, 440]], .9, H, .5);
  spike([[515, 1215], [560, 1085], [640, 860], [760, 640], [872, 470]], .92, H, .5);
  spike([[498, 1210], [478, 1070], [430, 780], [385, 520], [300, 250]], 1.02, G, .55);
  spike([[512, 1210], [532, 1080], [575, 790], [625, 520], [718, 262]], 1.05, G, .6);
  spike([[505, 1210], [500, 1040], [492, 760], [518, 470], [500, 200]], 1.18, G, .65);

  // woody foot with short branches
  for (const pts of [[[505, 1262], [450, 1205], [380, 1180], [330, 1140]], [[508, 1262], [570, 1200], [640, 1185], [690, 1135]], [[503, 1255], [480, 1180], [440, 1105]], [[510, 1255], [540, 1170], [575, 1095]]]) {
    const w = s.part(tube(pts, 30, 10), WOOD, { w: 1.5 }); s.hatch(w.spine, 8, { w: .7, gap: 7, len: 1.4 });
  }
  // the mound of leaves: back shoots, then front
  shoot([[482, 1180], [440, 1110], [380, 990], [340, 870]], GREY2);
  shoot([[522, 1185], [570, 1095], [625, 985], [668, 866]], GREY2);
  shoot([[504, 1200], [500, 1130], [480, 1010], [462, 920]], GREY2, 95);
  shoot([[405, 1185], [340, 1145], [260, 1090], [170, 990]], GREY);
  shoot([[610, 1185], [682, 1140], [760, 1085], [838, 975]], GREY);
  shoot([[470, 1205], [400, 1185], [300, 1185], [185, 1140]], GREY, 100);
  shoot([[540, 1200], [620, 1188], [715, 1195], [830, 1145]], GREY, 100);
  shoot([[500, 1215], [475, 1170], [400, 1090], [285, 960]], GREY);
  shoot([[510, 1212], [535, 1165], [620, 1075], [722, 955]], GREY);
  shoot([[503, 1205], [505, 1150], [535, 1055], [552, 975]], GREY, 90);
  // short young shoots filling the foot of the mound
  shoot([[488, 1215], [440, 1170], [390, 1090]], GREY2, 80);
  shoot([[520, 1215], [575, 1165], [628, 1085]], GREY2, 80);

  // one gnarled crown, drawn over the bases of the stems
  const crown = spline([[470, 1192], [480, 1178], [488, 1196], [497, 1172], [506, 1194], [517, 1176], [524, 1198], [540, 1186], [536, 1212], [526, 1232], [534, 1250], [520, 1268], [498, 1262], [480, 1270], [472, 1250], [482, 1232], [468, 1212]], true, 2);
  s.part(crown, WOOD, { w: 1.7, paint: { angle: UP } });
  for (const [x, dx] of [[482, 6], [496, -4], [511, 5], [524, -6]]) s.line(spline([[x, 1200], [x + dx, 1232], [x, 1260]], false, 2), { w: .8 });
  s.hatch([[503, 1198], [500, 1258]], 20, { w: .7, gap: 6, len: 1.3 });
  return s;
};
