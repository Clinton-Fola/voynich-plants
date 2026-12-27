// Aubergine (Solanum melongena).
//   roots      a long tap root with side roots
//   stem       upright, much branched, a little woody at the base, tinged purple, felted with short hairs, a few prickles
//   leaves     big, alternate, ovate with a coarse wavy-lobed edge, uneven at the base, long stalk, purple midrib, grey-green
//   flower     violet five-pointed star, petals joined, crinkled, with a cone of five yellow anthers; nods from the stem
//   buds       plump, in a prickly calyx
//   fruit      hangs on a thick hooked stalk; glossy near-black purple, under a green five-pointed cap with prickles
//   recognise  the shiny hanging fruit in its cap, the violet star with a yellow cone, the wavy felted leaves
import { Sheet, C, tube, root, leaf, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const GREEN = mix(C.sap, C.olive, .3), GREY = mix(GREEN, '#b9b894', .35), DEEP = mix(C.sapDeep, C.olive, .25), PLUM = '#46284f', VIOLET = '#8d6bA3', STEM = mix(GREEN, '#6b4460', .4), GOLD = '#dba52f', CAP = mix(GREEN, '#6b4460', .12);
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 51, title: 'Aubergine' });

  const felt = (t, half, gap = 11, len = 6, tip = 1) => { const n = Math.floor(t.spine.length * 2 / gap); for (let i = 1; i < n; i++) for (const d of [-1, 1]) { const at = along(t.spine, (i + s.rand(-.3, .3)) / n), a = at.a + d * s.rand(1.2, 1.7); s.line([go(at.p, at.a + d * Math.PI / 2, half * (1 - (1 - tip) * i / n)), go(at.p, a, half * (1 - (1 - tip) * i / n) + len)], { w: .55, noBreak: true, wob: .1 }); } };
  const prickle = (p, a, l = 13, w = 3.2) => s.part([go(p, a + Math.PI / 2, w), go(p, a, l), go(p, a - Math.PI / 2, w)], C.ochre, { w: .9 });

  // wavy-lobed leaf on its own stalk: from the joint, through the start of the blade, to the tip
  const bigLeaf = (joint, base, tip, { wide = .34, color = GREEN, bend = .08, lobes = 3 } = {}) => {
    const L = Math.hypot(tip[0] - base[0], tip[1] - base[1]), a = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
    const mid = spline([base, go([lerp(base[0], tip[0], .5), lerp(base[1], tip[1], .5)], a - Math.PI / 2, L * bend), tip], false, 2);
    const ends = {}, side = (d) => { const pts = [], ph = s.rand(-.03, .03), W = L * wide * s.rand(.92, 1.08); ends[d] = [];
      const off = d > 0 ? .0 : .045;
      pts.push(go(along(mid, .02 + off).p, along(mid, .02).a + d * Math.PI / 2, W * .3), go(go(along(mid, .09 + off).p, along(mid, .09).a + d * Math.PI / 2, W * .66), a, -L * .015));
      for (let i = 0; i < lobes; i++) { const t = .25 + ph + off + i * (.62 / lobes), prof = Math.sin(Math.PI * Math.pow(t, .72)) * s.rand(.9, 1.06), at = along(mid, t), n = at.a + d * Math.PI / 2;
        const tipP = go(go(at.p, n, W * prof), at.a, L * .03); pts.push(go(go(at.p, n, W * prof * .95), at.a, -L * .025), go(go(at.p, n, W * prof * .97), at.a, L * .035)); ends[d].push([along(mid, Math.max(.03, t - .1)).p, tipP]);
        const v = along(mid, t + .36 / lobes), pv = Math.sin(Math.PI * Math.pow(t + .36 / lobes, .72)); pts.push(go(v.p, v.a + d * Math.PI / 2, W * pv * .7)); }
      return pts; };
    const outline = spline([base, ...side(1), tip, ...side(-1).reverse()], true, 2);
    const st = tube([joint, go([lerp(joint[0], base[0], .5), lerp(joint[1], base[1], .5)], UP, 8), base, along(mid, .06).p], 9, 6);
    s.part(st, STEM, { w: 1.3 });
    s.part({ outline, mid, angle: a }, color, { w: 1.6, rib: false, paint: { streak: 1.3, wet: .45 } });
    s.line(mid, { w: 1.7, noBreak: true, color: '#59334f' }); s.line(mid.map(([x, y], i) => [x + 2.6 * (1 - i / mid.length), y + 2.6 * (1 - i / mid.length)]), { w: .7, noBreak: true });
    for (const d of [-1, 1]) for (const [p, e] of ends[d]) { const q = [lerp(p[0], e[0], .9), lerp(p[1], e[1], .9)], c = go([lerp(p[0], q[0], .5), lerp(p[1], q[1], .5)], a, -L * .015), v = spline([p, c, q], false, 2); s.line(v, { w: .95, noBreak: true });
      for (const t of [.34, .54, .72]) for (const k of [-1, 1]) { const at = along(v, t); s.line(spline([at.p, go(at.p, at.a + k * .7, L * .045 * (1.2 - t)), go(at.p, at.a + k * .5, L * .085 * (1.12 - t))], false, 2), { w: .5, noBreak: true }); } }
    for (let i = 0; i < 34; i++) { const at = along(mid, Math.min(.85, .12 + i / 45)), p = go(at.p, at.a + (i % 2 ? 1 : -1) * Math.PI / 2, L * wide * s.rand(.06, .5) * Math.sin(Math.PI * Math.min(.9, .1 + i / 45))); for (const k of [0, 1.05, 2.1]) s.line([go(p, k, -2.3), go(p, k, 2.3)], { w: .45, noBreak: true, wob: 0 }); }
  };

  // the cap over the shoulders of a fruit or behind a flower
  const cap = (p, a, r, len, n = 5) => {
    const pts = []; for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, q = go(p, a - Math.PI / 2, -u * r); if (i) pts.push(go(q, a - u * .5, len * s.rand(.82, 1.12) * (1 - .2 * Math.abs(u - 1 / n)))); if (i < n) { const v = ((i + 1) / n) * 2 - 1 - .0; const m = go(p, a - Math.PI / 2, -(v - .0) * r * .97); pts.push(go(m, a, len * (.34 - .16 * v * v))); } }
    return pts;
  };

  const fruit = (stalkPts, a, L, W, color) => {
    const st = tube(stalkPts, 13, 17), p = st.spine.at(-1), at = (x, y) => go(go(p, a, y * L), a - Math.PI / 2, x * W);
    const body = spline([at(-.42, .0), at(-.66, .16), at(-.82, .42), at(-1, .7), at(-.8, .92), at(-.3, 1.02), at(.28, 1.02), at(.84, .9), at(.98, .68), at(.76, .4), at(.6, .15), at(.4, 0)], true, 2);
    s.part(body, color, { w: 2, paint: { angle: a, streak: 1.6, wet: .8, dry: .5 } });
    s.paint(spline([at(-.42, .2), at(-.62, .45), at(-.72, .7), at(-.55, .84), at(-.5, .66), at(-.42, .44), at(-.3, .24)], true, 2), shade(color, .42), { angle: a, wet: .1, wander: 2 });
    s.at(s.z + 1);
    for (const x of [-.25, .1, .42, .66]) s.line(spline([at(x * .75, .24), at(x * 1.02, .5), at(x * 1.18, .74), at(x * .95, .9)], false, 2), { w: .6, noBreak: true, color: shade(color, -.5) });
    s.line(spline([at(-.6, .86), at(-.2, .95), at(.3, .95), at(.62, .87)], false, 2), { w: .7, color: shade(color, .3) });
    // the green cap with its pointed lobes
    const tips = [[-.86, .3], [-.44, .4], [.05, .34], [.5, .43], [.84, .27]], o = [at(-.34, -.05)];
    tips.forEach(([x, y], i) => { o.push(at(x * .97 - (i < 2 ? .06 : 0), y * .55), at(x, y)); if (i < 4) o.push(at((x + tips[i + 1][0]) / 2, .14)); else o.push(at(.7, .1)); }); o.push(at(.34, -.05));
    s.part(spline(o, true, 1.5), CAP, { w: 1.6, paint: { angle: a } });
    for (const [x, y] of tips) { s.line(spline([at(x * .3, -.02), at(x * .75, y * .5), at(x, y * .9)], false, 2), { w: .8, noBreak: true }); }
    for (const [x, y] of [[-.5, .1], [-.2, .17], [.18, .1], [.42, .2], [.6, .1], [-.68, .17]]) prickle(at(x, y), a - x * 1.2 , 13, 2.6);
    s.part(st, CAP, { w: 1.6 }); felt(st, 7, 10, 5); const m = along(st.spine, .6); prickle(m.p, m.a + 1.3, 16);
  };

  // five joined petals, crinkled, seen a little from the side
  const star = (c, R, turn, sq = .85, tilt = 0) => {
    const P = (a, r) => { const x = Math.cos(a) * r, y = Math.sin(a) * r * sq; return [c[0] + x * Math.cos(tilt) - y * Math.sin(tilt), c[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]; }, pts = [], step = Math.PI * 2 / 5;
    const RR = []; for (let i = 0; i < 5; i++) { const a = turn + i * step, r = R * s.rand(.93, 1.07); RR.push(r); pts.push(P(a - .36, r * .74), P(a - .17, r * .88), P(a, r), P(a + .19, r * .87), P(a + .36, r * .75), P(a + step / 2, r * .62)); }
    s.part(spline(pts, true, 2), VIOLET, { w: 1.7, paint: { angle: tilt + .4, wet: .6, streak: 1.2 } });
    for (let i = 0; i < 5; i++) { const a = turn + i * step, r = RR[i]; s.paint(spline([P(a - .3, r * .16), P(a - .09, r * .5), P(a, r * .86), P(a + .09, r * .5), P(a + .3, r * .16)], true, 2), shade(VIOLET, .4), { angle: a, wet: 0, wander: 1.5 }); }
    s.at(s.z + 1);
    for (let i = 0; i < 5; i++) { const a = turn + i * step, r = RR[i]; s.line([P(a, r * .2), P(a + .02, r * .55), P(a, r * .92)], { w: 1, noBreak: true }); for (const k of [-.33, -.19, .19, .33]) s.line(spline([P(a + k * .8, r * .25), P(a + k * .75, r * .5), P(a + k * .9, r * (.76 - Math.abs(k) * .1))], false, 2), { w: .55, noBreak: true, color: shade(VIOLET, -.45) }); s.line([P(a + step / 2, r * .22), P(a + step / 2, r * .56)], { w: .6, noBreak: true }); }
    for (let i = 0; i < 5; i++) { const a = turn + step / 2 + i * step, b = P(a, R * .05), e = P(a, R * .34), h = Math.atan2(e[1] - b[1], e[0] - b[0]), w = R * .085; s.part(spline([go(b, h + 1.57, w * .5), go(go(b, h, R * .12), h + 1.57, w), go(e, h + 1.57, w * .5), go(e, h, 3), go(e, h - 1.57, w * .5), go(go(b, h, R * .12), h - 1.57, w), go(b, h - 1.57, w * .5)], true, 1), GOLD, { w: 1.2, paint: { angle: h } }); s.line([go(b, h, 4), go(b, h, R * .27)], { w: .6, noBreak: true }); }
    s.part(blob(c, R * .055, R * .055), GREEN, { w: 1.1 });
  };

  // ---- roots
  s.reseed(3);
  for (const [pts, w] of [[[[495, 1205], [430, 1222], [372, 1262], [300, 1268]], 11], [[[506, 1210], [570, 1222], [640, 1256], [704, 1254]], 11], [[[498, 1240], [452, 1272], [420, 1326]], 8], [[[504, 1238], [560, 1274], [578, 1330]], 8], [[[500, 1284], [476, 1312], [470, 1346]], 5]]) { const r = s.part(root(pts, w, 1), C.tan, { w: 1.2 }); for (const t of [.4, .6, .8]) { const at = along(r.spine, t), a = at.a + (t === .6 ? -.9 : .8); s.line(spline([at.p, go(at.p, a, 16), go(at.p, a + .3, 34)], false, 2), { w: .8 }); } }
  const main = tube([[500, 1190], [494, 1040], [508, 860], [498, 690], [506, 540], [488, 380], [500, 250]], 27, 9);
  const tap = s.part(root([[500, 1172], [503, 1230], [494, 1300], [506, 1372]], 34, 1.5), C.tan, { w: 1.6 }); s.hatch(tap.spine.slice(8, -30), 9, { w: .7, gap: 7 });

  // ---- side branches
  s.reseed(9);
  const P = (t) => along(main.spine, t).p;
  const rb = tube([P(.44), [580, 680], [660, 560], [706, 440], [720, 330]], 17, 8), lb = tube([P(.52), [430, 620], [340, 540], [290, 430], [276, 340]], 16, 8);

  // ---- leaves at the back
  bigLeaf(along(rb.spine, .7).p, [752, 474], [962, 566], { color: GREY, bend: .12, wide: .4 });
  bigLeaf(along(lb.spine, .62).p, [238, 462], [40, 600], { color: DEEP, bend: -.12, wide: .4 });
  bigLeaf(P(.97), [520, 226], [628, 34], { color: GREEN, wide: .38, bend: .08 });
  bigLeaf(P(.9), [462, 290], [330, 74], { color: GREY, wide: .36, bend: -.08 });
  bigLeaf(along(rb.spine, .97).p, [736, 312], [884, 104], { color: DEEP, bend: .1, wide: .38 });
  bigLeaf(along(lb.spine, .97).p, [262, 330], [70, 196], { color: GREEN, bend: -.12, wide: .42 });
  bigLeaf(P(.17), [432, 1010], [92, 1118], { color: GREEN, bend: .1, lobes: 4, wide: .35 });
  bigLeaf(P(.08), [570, 1096], [900, 1160], { color: GREY, bend: .12, lobes: 4, wide: .25 });

  // ---- fruit
  s.reseed(21);
  fruit([along(rb.spine, .3).p, [660, 610], [706, 640], [712, 690]], Math.PI / 2 - .06, 330, 98, PLUM);
  fruit([along(lb.spine, .3).p, [376, 616], [322, 640], [308, 690]], Math.PI / 2 + .1, 200, 62, mix(PLUM, '#7a4a78', .35));

  const f1 = tube([P(.78), [536, 436], [580, 424], [600, 456]], 8, 7), f2 = tube([P(.72), [452, 440], [404, 420], [372, 440]], 8, 8), f3 = tube([along(lb.spine, .8).p, [318, 366], [350, 340], [374, 366]], 6, 6);
  for (const f of [f1, f2, f3]) { s.part(f, STEM, { w: 1.3 }); felt(f, 3.5, 9, 5); }

  // ---- stems
  for (const b of [lb, rb]) { s.part(b, STEM, { w: 1.6 }); felt(b, 8, 11, 6, .5); }
  s.part(main, STEM, { w: 1.8 }); felt(main, 13, 11, 6, .36); s.hatch(main.spine.slice(0, 120), 11, { w: .6, gap: 8, len: 1.2 });
  for (const [t, d] of [[.2, 1], [.3, -1], [.62, 1]]) { const at = along(main.spine, t); prickle(go(at.p, at.a + d * 1.57, 9), at.a + d * 1.35, 17, 4); }

  // young leaves closing the tips of the branches, and a crown over the join of stem and root
  for (const [b, k] of [[main, 1], [lb, .9], [rb, .9]]) { const p = b.spine.at(-1), a = along(b.spine, .98).a; for (const [d, l] of [[-.55, 44], [.5, 50], [0, 36]]) { const lf = s.part(leaf(go(p, a, -8), go(p, a + d, l * k), { width: 10, bend: d * .3 }), GREY, { w: 1.2 }); s.line([go(p, a + d + .2, 14), go(p, a + d + .05, 26)], { w: .5, noBreak: true }); } }
  { const o = [[482, 1160], [479, 1182], [474, 1198], [484, 1206], [492, 1196], [500, 1212], [508, 1196], [517, 1207], [525, 1197], [519, 1180], [516, 1160], [500, 1150]]; s.part(spline(o, true, 1.5), mix(STEM, C.tan, .55), { w: 1.3, paint: { angle: UP } }); for (const x of [486, 494, 503, 511]) s.line([[x, 1160], [x - 1, 1178], [x + (x - 500) * .2, 1192]], { w: .7 }); }

  // ---- flowers: one open to us, one nodding, one bud
  s.reseed(33);
  star([600, 486], 88, UP + .1, .92, .1);
  // calyx behind the nodding flower, prickly
  { const c = [372, 446]; for (const [d, l] of [[-1.1, 46], [-.55, 34], [.6, 34], [1.15, 48]]) { const a = Math.PI / 2 + .25 + d; s.part(leaf(go(c, a, -4), go(c, a, l), { width: 9 }), CAP, { w: 1.2 }); }
    s.part(blob(c, 17, 20, { rotA: .2 }), CAP, { w: 1.4 }); star([364, 484], 84, UP + .55, .52, .22);
    s.part(spline([[356, 440], [360, 430], [372, 426], [385, 432], [388, 446], [376, 458], [360, 456]], true, 1.5), CAP, { w: 1.3 }); prickle([360, 436], Math.PI + .4, 11, 2.4); prickle([386, 438], -.3, 11, 2.4); }
  { const c = [378, 372], a = 1.1; s.part(blob(go(c, a, 16), 24, 13, { rotA: a }), VIOLET, { w: 1.4, paint: { angle: a } }); s.line([go(c, a, 14), go(c, a, 36)], { w: .7 });
    s.part(spline([go(c, a + Math.PI, 14), go(c, a + 2, 15), go(go(c, a, 14), a + 1.57, 14), go(c, a + .3, 12), go(c, a, 24), go(c, a - .3, 12), go(go(c, a, 14), a - 1.57, 14), go(c, a - 2, 15)], true, 1.5), CAP, { w: 1.3, paint: { angle: a } }); prickle(go(c, a + 1.9, 12), a + 1.9, 10, 2.2); prickle(go(c, a - 1.8, 12), a - 1.8, 10, 2.2); }
  return s;
};
