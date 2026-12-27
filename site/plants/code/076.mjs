// Marrowstalk (invented). A plant that grew a skeleton.
//   roots      a hip bone with two hollows; two thick shanks grow out of it and splay into toes
//   stem       a column of pale vertebrae, each with a wing on either side, bigger at the bottom
//   leaves     six pairs of long ribs that leave the backbone, bow outward and close again in front
//   fruit      one red heart hanging inside the ribs on its own stalk, veined
//   flowers    a tall latticed cone with drooping blue rays, one at the top, two smaller on shoulder stalks
//   strange    it is a body: backbone, ribs, heart, hips
import { Sheet, C, tube, root, blob, spline, along, mix, shade, form } from 'voynich-plants';
const BONE = '#d8c79c', GREEN = mix(C.sap, C.olive, .2), TEAL = mix(C.teal, C.sap, .35), RED = '#b83a2a', BLUE = mix(C.ultra, C.indigo, .35), OCH = '#c98f35';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2, P = Math.PI;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 76, title: 'Marrowstalk' });
  // a blade that follows any curved path; half width given by fn(t)
  const blade = (pts, fn, n = 16) => {
    const mid = spline(pts, false, 3), l = [], r = [];
    for (let i = 0; i <= n; i++) { const at = along(mid, i / n), w = fn(i / n); l.push(go(at.p, at.a - P / 2, w)); r.push(go(at.p, at.a + P / 2, w)); }
    return { outline: spline([...l, ...r.reverse()], true, 2), mid, angle: along(mid, .4).a };
  };
  const spine = spline([[492, 1130], [478, 980], [500, 800], [522, 620], [506, 460], [498, 330]], false, 3);

  // ---- roots: shanks, toes, hip bone
  s.reseed(2);
  for (const [k, hip, knee, ankle, toes] of [[-1, [420, 1150], [352, 1205], [330, 1258], [[205, 1300], [252, 1338], [310, 1352], [372, 1340]]], [1, [572, 1152], [646, 1196], [684, 1250], [[812, 1282], [776, 1326], [714, 1350], [646, 1342]]]]) {
    for (const t of toes) { const m = [(ankle[0] + t[0]) / 2 + s.rand(-8, 8), (ankle[1] + t[1]) / 2 - 14]; const r = s.part(root([ankle, m, t], 17, 2), mix(C.tan, C.rust, .25), { w: 1.3 }); s.hatch(r.spine, 5, { w: .6, gap: 7 }); for (const u of [.45, .62, .78]) { const at = along(r.spine, u), e = s.rand(0, 1) < .5 ? -1 : 1; s.line(spline([at.p, go(at.p, at.a + e * .7, 16), go(at.p, at.a + e * .45, s.rand(28, 40))], false, 2), { w: 1.1, noBreak: true }); } }
    const sh = s.part(tube([hip, knee, [ankle[0], ankle[1] + 8]], 40, 24), mix(C.tan, C.rust, .2), { w: 1.7 }); s.hatch(sh.spine, 14, { w: .7, gap: 7 });
    s.part(blob([ankle[0], ankle[1] + 2], 21, 16, { seed: 4 + k }), C.tan, { w: 1.4 });
  }
  const hipO = spline([[494, 1112], [548, 1106], [600, 1070], [650, 1078], [662, 1130], [622, 1180], [560, 1196], [496, 1222], [436, 1198], [372, 1184], [330, 1134], [340, 1082], [392, 1068], [442, 1106]], true, 2);
  s.part(hipO, shade(BONE, -.08), { w: 2, paint: { wet: .6, angle: .2 } });
  for (const [c, rx, r] of [[[432, 1160], 23, .5], [[560, 1158], 22, -.5]]) { const h = blob(c, rx, 15, { seed: rx, rotA: r }); s.paint(h, '#5b4030', { wet: .6 }); s.at(s.z + 1); s.line([...h, h[0]], { w: 1.4 }); }
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) s.line(spline([[496 + k * (112 + i * 7), 1090 + i * 3], [496 + k * (100 + i * 8), 1112 + i * 3], [496 + k * (98 + i * 5), 1134 + i * 4]], false, 2), { w: .7, noBreak: true });

  // ---- flower: cone with drooping rays
  const cone = (c, k, tilt, seed) => {
    s.reseed(seed);
    const RAY = [[0, .06], [.25, .13], [.6, .17], [.88, .13], [.95, .05], [.9, 0], [1, -.06], [.85, -.14], [.55, -.17], [.25, -.12], [0, -.06]];
    const ray = (u, len, col) => {
      const b = go(c, tilt + (u * .9), 0), base = [c[0] + Math.sin(u * 1.35) * 46 * k * Math.cos(tilt) , c[1] + (Math.cos(u * 1.35) * 13 + Math.sin(u * 1.35) * 46 * Math.sin(tilt)) * k];
      const a = P / 2 + tilt - u * 1.12, f = form(RAY, base, go(base, a, len * k), { bend: -u * .16, seed: s.sd() });
      s.part(f, col, { rib: false, w: 1.5 });
      for (const q of [-.09, -.03, .03, .09]) s.line(spline([go(go(base, a, len * k * .08), a + P / 2, q * len * k * .5), go(go(base, a, len * k * .5), a + P / 2, q * len * k * 1.1 - u * 5 * k), go(go(base, a, len * k * .85), a + P / 2, q * len * k)], false, 2), { w: .6, noBreak: true });
    };
    for (const u of [-1.05, 1.02, -.8, .76]) ray(u, s.rand(125, 145), shade(BLUE, -.12));
    for (const u of [-.52, .5, -.24, .22, 0]) ray(u, s.rand(118, 146), mix(BLUE, C.teal, s.rand(0, .25)));
    const at = (x, y) => { const X = x * k, Y = y * k; return [c[0] + X * Math.cos(tilt) - Y * Math.sin(tilt), c[1] + X * Math.sin(tilt) + Y * Math.cos(tilt)]; };
    s.part(spline([at(-52, 8), at(-56, -26), at(-42, -74), at(-14, -112), at(2, -120), at(18, -110), at(44, -72), at(56, -24), at(52, 8), at(26, 22), at(-24, 22)], true, 2), OCH, { w: 1.9, paint: { angle: tilt + UP, wet: .7 } });
    s.at(s.z + 1);
    const wAt = (y) => 54 * Math.sqrt(Math.max(0, 1 - ((y + 5) / -116) ** 2));
    for (let r = 0; r < 8; r++) { const y = 6 - r * 14.5, w = wAt(y), n = Math.max(2, Math.round(w / 7)); for (let i = 0; i < n; i++) { const x = ((i + .5) / n * 2 - 1) * w * .9, d = 5; s.line([at(x - 5, y + 2), at(x, y - 7), at(x + 5, y + 2)], { w: .9 * Math.max(.7, k), noBreak: true, wob: .3 }); if ((i + r) % 2) s.dots([at(x, y - 1)], { r: 2.1 * k, color: RED, op: 1 }); } }
  };

  // ---- shoulder stalks, behind the backbone
  const shL = tube([[505, 500], [420, 440], [318, 400], [226, 408], [190, 446]], 13, 7), shR = tube([[506, 476], [600, 400], [694, 352], [786, 356], [822, 392]], 13, 7);
  for (const t of [shL, shR]) { s.part(t, GREEN, { w: 1.6 }); s.hatch(t.spine, 4, { w: .6, gap: 9 }); }
  // small leaves on the shoulders
  s.reseed(9);
  const little = (sp, t, da, len, col) => { const at = along(sp, t), a = at.a + da; const b = blade([at.p, go(at.p, a, len * .5), go(at.p, a + .5 * Math.sign(da), len)], (u) => 1 + len * .17 * Math.sin(P * Math.pow(u, .75))); s.part(b, col, { w: 1.4 }); for (let i = 1; i < 6; i++) { const m = along(b.mid, i / 7); for (const k of [-1, 1]) s.line([m.p, go(m.p, m.a + k * .8, len * .15 * Math.sin(P * Math.pow(i / 7, .75)))], { w: .6, noBreak: true }); } };
  little(shL.spine, .36, 1.1, 92, TEAL); little(shL.spine, .58, -1, 84, GREEN); little(shR.spine, .4, -1.05, 90, TEAL); little(shR.spine, .6, 1.1, 88, GREEN); little(shR.spine, .22, 1.2, 60, GREEN);
  cone([186, 470], .62, -.16, 21); cone([826, 416], .56, .14, 22);

  // ---- the green cord the vertebrae are threaded on
  { const cord = s.part(tube([[494, 1120], [478, 980], [500, 800], [522, 620], [506, 460], [498, 320]], 26, 17), mix(GREEN, C.olive, .3), { w: 1.6 }); s.hatch(cord.spine, 7, { w: .6, gap: 6 }); }
  // ---- vertebrae, from the bottom up
  s.reseed(5);
  const N = 15, bones = [];
  const vert = (i) => {
    const t = .02 + i / N * .97, at = along(spine, t), k = 1.12 - t * .5, a = at.a - UP, q = (x, y) => { const X = x * k, Y = y * k; return [at.p[0] + X * Math.cos(a) - Y * Math.sin(a), at.p[1] + X * Math.sin(a) + Y * Math.cos(a)]; }, j = () => s.rand(-2.5, 2.5);
    s.part(spline([q(-24, 20), q(-20 + j(), 4), q(-44, 8 + j()), q(-56 + j(), -2), q(-46, -12 + j()), q(-24, -10), q(-25, -24), q(0, -20 + j()), q(25, -24), q(23, -10), q(46, -13 + j()), q(56 + j(), -3), q(43, 8 + j()), q(20 + j(), 4), q(24, 20), q(0, 25)], true, 1.5), mix(BONE, '#efe3c2', s.rand(.1, .5)), { w: 1.7, paint: { angle: a, wet: .5, streak: .7 } });
    for (const k2 of [-1, 1]) { s.line(spline([q(k2 * 14, 14), q(k2 * 10, 2), q(k2 * 14, -14)], false, 1), { w: .7, noBreak: true }); s.line([q(k2 * 27, -3), q(k2 * 46, -3)], { w: .6, noBreak: true }); }
    s.part(blob(q(0, 0), 7 * k, 9 * k, { seed: i }), mix(GREEN, C.olive, .3), { w: 1.1 });
    bones.push({ q, k });
  };
  for (let i = 0; i <= N; i++) vert(i);

  // ---- ribs: leaves that bow out and close in front, upper pairs drawn last
  s.reseed(31);
  const rib = (i, k, out, drop, close, w, col) => {
    const b = bones[i].q(k * 50, -3), cx = 505;
    const pts = [b, [cx + k * out * .5, b[1] - 34 + s.rand(-6, 6)], [cx + k * out * .84, b[1] - 14], [cx + k * out, b[1] + drop * .32], [cx + k * out * .84, b[1] + drop * .72], [cx + k * close, b[1] + drop]];
    const L = blade(pts, (t) => 2.5 + w * Math.pow(Math.sin(P * Math.min(1, t * .93 + .04)), .7) * (t > .85 ? 1 - (t - .85) * 4.5 : 1), 22);
    s.part(L, col, { w: 1.8, rib: false, paint: { wet: .5 } });
    s.line(L.mid.slice(0, -4), { w: 1.2, noBreak: true });
    for (let j = 1; j < 24; j++) { const m = along(L.mid, j / 25), ww = w * Math.pow(Math.sin(P * (j / 25)), .7) * .85; for (const e of [-1, 1]) s.line([m.p, go(m.p, m.a + e * .95, ww * 1.05)], { w: .6, noBreak: true }); }
  };
  const HE = [512, 800];
  const ribs = [[2, 205, 95, 90], [3, 262, 112, 84], [5, 300, 122, 46], [6, 306, 118, 38], [8, 282, 128, 34], [9, 226, 104, 62]];
  const cols = [GREEN, TEAL, mix(GREEN, C.olive, .4), TEAL, GREEN, mix(GREEN, '#d9d3b9', .25)];
  // heart first, then the ribs close over it
  const heart = () => {
    s.reseed(41);
    const hs = tube([bones[10].q(4, 4), [540, 660], [534, 716]], 9, 12); s.part(hs, GREEN, { w: 1.4 });
    const h = spline([[534, 716], [562, 690], [604, 708], [612, 762], [588, 830], [540, 890], [512, 912], [478, 870], [440, 812], [432, 750], [456, 712], [500, 700]], true, 2);
    s.part(h, RED, { w: 2.2, paint: { angle: 1.4, wet: .9, streak: 1.2 } });
    s.paint(blob([470, 762], 17, 34, { seed: 3, rotA: -.2 }), shade(RED, .3), { angle: 1.3 });
    s.at(s.z + 1);
    for (const v of [[[532, 720], [520, 770], [526, 830], [512, 896]], [[522, 768], [486, 790], [466, 828]], [[524, 800], [560, 804], [584, 780]], [[526, 830], [552, 846], [562, 858]], [[531, 735], [566, 738], [592, 730]], [[500, 782], [480, 760], [472, 728]]]) s.line(spline(v, false, 2), { w: 1.1, noBreak: true, color: '#4d1512' });
    for (const [a, l] of [[-2.6, 46], [-2, 50], [-1.1, 44], [-.4, 50]]) s.part(blade([[534, 718], go([534, 712], a, l * .6), go([534, 720], a + .25 * Math.sign(Math.cos(a)), l)], (u) => 1 + 9 * Math.sin(P * u)), GREEN, { w: 1.2 });
  };
  ribs.forEach(([i, o, d, c], n) => { if (n >= 4) s.reseed(60 + n); for (const k of n % 2 ? [-1, 1] : [1, -1]) { if (n === 4 && k < 0) heart(); rib(i, k, o * s.rand(.95, 1.04), d * s.rand(.94, 1.12), c * s.rand(.9, 1.1), 20 + n % 3, cols[(n + (k > 0 ? 2 : 0)) % 6]); } });
  // ---- collar and top flower
  s.reseed(51);
  const top = spine.at(-1);
  for (const [a, l] of [[2.8, 105], [.35, 98], [-2.75, 80], [-.4, 84]]) { const b = blade([top, go(top, a, l * .5), go(go(top, a, l), P / 2, 16)], (u) => 2 + 14 * Math.sin(P * Math.pow(u, .7))); s.part(b, GREEN, { w: 1.4 }); }
  cone([top[0], top[1] - 45], 1.18, .03, 23);
  return s;
};
