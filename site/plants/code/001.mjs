// Common snowdrop (Galanthus nivalis)
//   roots    a small brown-skinned bulb, white thread roots from its flat base; bulbs crowd into a clump
//   stem     one bare green stalk per bulb, no leaves on it
//   leaves   two per bulb, narrow straps with blunt tips, grey-green, a keel down the middle, wrapped in a pale sheath at the base
//   flower   one per stalk, hanging from a thread; three long outer petals like spoons, three short inner ones making a cup
//   sheath   the spathe: two green ribs joined by papery skin, standing above the flower and bent over it
//   colours  white, grey-green, a green arch at the notch of each inner petal, green ovary on top of the flower
//   tells    the hanging white drop, the green arch marks, the hooked spathe
import { Sheet, C, tube, root, blob, spline, along, offset, mix, shade } from 'voynich-plants';

const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const GREY = mix(C.teal, '#aeb8a4', .38), STEM = mix(C.sap, '#a9b48e', .22), MARK = mix(C.sap, C.olive, .25), SKIN = mix(C.tan, C.rust, .28);
const WHITE = '#fffdf6', WP = '#fdfaf0', LINE = '#7d8478';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 31, title: 'Snowdrop' });

  // ---- bulb: a teardrop with a papery brown skin splitting at the neck
  const bulb = (p, k, lean) => {
    const at = (x, y) => go(go(p, lean + Math.PI / 2, y * k), lean, x * k);
    for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1, b = at(u * 24, 104), l = s.rand(60, 118) * k; s.part(root([b, [b[0] + u * 26 * k + s.rand(-6, 6), b[1] + l * .45], [b[0] + u * 58 * k + s.rand(-14, 14), b[1] + l * (1 - .3 * Math.abs(u))]], 5 * k, 1), '#d8c8a2', { w: .9 }); }
    const o = spline([at(-13, -34), at(-19, 0), at(-46, 34), at(-55, 68), at(-38, 98), at(0, 109), at(40, 97), at(54, 64), at(44, 32), at(19, 0), at(14, -34)], true, 2);
    s.part(o, SKIN, { w: 1.7, paint: { angle: lean + Math.PI / 2, streak: 1.4, wet: .5 } });
    for (const x of [-.8, -.5, -.2, .14, .45, .76]) s.line(spline([at(x * 15, -26), at(x * 22, 2), at(x * 50 + s.rand(-2, 2), 44), at(x * 48, 74), at(x * 24, 101)], false, 2), { w: .7, color: shade(SKIN, -.5) });
    s.part(spline([at(-26, 102), at(-14, 111), at(12, 112), at(27, 102), at(0, 98)], true, 2), shade(C.tan, -.15), { w: 1.1 });
  };
  // the pale sleeve the leaves and stalk come out of
  const sleeve = (p, k, lean, h) => {
    const at = (x, y) => go(go(p, lean + Math.PI / 2, y * k), lean, x * k);
    s.part(spline([at(-16, 0), at(-19, -h * .4), at(-22, -h), at(-6, -h + 9), at(6, -h + 12), at(23, -h - 8), at(20, -h * .4), at(16, 0)], true, 2), '#d9d6b8', { w: 1.3, paper: WP, paint: { angle: lean + Math.PI / 2 } });
    for (const x of [-9, -2, 6, 11]) s.line([at(x, -4), at(x * 1.1, -h * .5), at(x * 1.2, -h + 22)], { w: .6 });
  };
  // ---- a strap leaf: nearly even width, blunt and slightly boat-shaped at the tip
  const strap = (pts, w, color, keel = .1) => {
    const mid = spline(pts, false, 3), n = mid.length - 1, L = [], R = [];
    const prof = (t) => w * (t < .16 ? .5 + 3.1 * t : 1) * (.62 + .38 * Math.sin(Math.PI * Math.min(1, t * .9 + .05))) * (t > .93 ? Math.sqrt(Math.max(0, 1 - ((t - .93) / .07) ** 2)) : 1);
    for (let i = 0; i <= 26; i++) { const t = i / 26, at = along(mid, t), h = prof(t) * s.rand(.96, 1.04); L.push(go(at.p, at.a - Math.PI / 2, h)); R.push(go(at.p, at.a + Math.PI / 2, h)); }
    s.part({ outline: spline([...L, ...R.slice(0, -1).reverse()], true, 3), mid, angle: along(mid, .5).a }, color, { w: 1.6, rib: false, paint: { streak: 1.3 } });
    const lines = (f, w0, a, b) => { const q = []; for (let i = 0; i <= 12; i++) { const t = a + (b - a) * i / 12, at = along(mid, t); q.push(go(at.p, at.a + Math.PI / 2, prof(t) * f)); } s.line(spline(q, false, 3), { w: w0 }); };
    lines(keel, 1.3, .02, .97); for (const f of [-.66, -.34, .42, .7]) lines(f, .55, s.rand(.04, .14), s.rand(.8, .93));
  };

  // ---- a flower hanging along direction a. open: how far the outer petals swing out
  const flower = (p, a, k, open) => {
    const at = (x, y) => go(go(p, a, y * k), a - Math.PI / 2, x * k);
    const spoon = (swing, len, wide, bow) => {
      const h = at(0, 30), d = a - swing, q = (y, x) => go(go(h, d - bow * (y - .5), y * len * k), d - Math.PI / 2, x * k);
      const o = spline([q(0, -5), q(.16, -wide * .3), q(.42, -wide * .84), q(.68, -wide), q(.88, -wide * .68), q(1, -wide * .1), q(.97, wide * .3), q(.82, wide * .82), q(.6, wide), q(.36, wide * .76), q(.14, wide * .26), q(0, 5)], true, 2);
      s.part(o, WHITE, { w: 1.7, paper: WP, paint: { angle: d, wet: .12, streak: .3 } });
      for (const f of [-.72, -.45, -.2, .05, .3, .55, .78]) s.line(spline([q(.12, f * wide * .2), q(.38, f * wide * .72), q(.65, f * wide * .86), q(s.rand(.83, .92), f * wide * .62)], false, 2), { w: .6, color: LINE, noBreak: true });
    };
    const cup = (x0, wide, len, mark) => { // one inner petal, notched, with the green arch
      const o = spline([at(x0 * .3 - 9, 26), at(x0 - wide, 62), at(x0 - wide * 1.02, len - 18), at(x0 - wide * .55, len), at(x0, len - 13), at(x0 + wide * .55, len), at(x0 + wide * 1.02, len - 18), at(x0 + wide, 62), at(x0 * .3 + 9, 26)], true, 2);
      s.part(o, WHITE, { w: 1.4, paper: WP, paint: { angle: a, wet: .2, streak: .3 } });
      for (const f of [-.5, 0, .5]) s.line([at(x0 * .5 + f * 12, 38), at(x0 + f * wide * 1.1, 78)], { w: .55, color: LINE });
      if (mark) s.paint(spline([at(x0 - wide * .84, len - 7), at(x0 - wide * .62, len - 27), at(x0, len - 39), at(x0 + wide * .62, len - 27), at(x0 + wide * .84, len - 7), at(x0 + wide * .42, len - 7), at(x0, len - 20), at(x0 - wide * .42, len - 7)], true, 2), MARK, { angle: a, wet: .5, wander: .8, inset: .6 });
    };
    if (open > .3) {
      spoon(.03, 190, 44, 0);
      s.at(s.z + 1); for (const x of [-16, -6, 5, 15]) s.line([at(x * .5, 80), at(x, 134)], { w: 1.6, color: C.ochre });
      cup(-29, 24, 112, true); cup(30, 23, 110, true); cup(1, 30, 120, true);
      spoon(-open, 212, 39, .5); spoon(open * .94, 204, 41, -.52);
    } else { spoon(-open - .1, 178, 34, .25); spoon(open + .1, 176, 34, -.25); spoon(0, 184, 40, 0); }
    s.part(spline([at(-8, 0), at(-17, 12), at(-18, 28), at(-9, 39), at(9, 39), at(18, 27), at(17, 11), at(8, 0)], true, 2), MARK, { w: 1.5, paint: { angle: a, wet: .5 } });
    for (const x of [-7, 1, 8]) s.line([at(x * .7, 5), at(x * 1.2, 20), at(x * .8, 35)], { w: .6 });
  };
  // ---- the thread the flower hangs on, and the spathe standing over it
  const head = (scape, tw, thread, spathe, a, k, open) => {
    const top = scape.at(-1);
    const m = spline(spathe, false, 2), W = tw * 1.35, side = (d) => [0, .14, .32, .55, .78, .93].map((t, i) => go(along(m, t).p, along(m, t).a + d * Math.PI / 2, W * [.5, 1.1, 1.35, 1.1, .68, .3][i]));
    s.part(tube([top, ...thread], 4.5, 3.6), STEM, { w: 1.1 });
    flower(thread.at(-1), a, k, open);
    const L = side(-1), R = side(1);
    s.part({ outline: spline([...L, m.at(-1), ...R.reverse()], true, 2), mid: m, angle: along(m, .4).a }, '#dcd9bd', { w: 1.3, rib: false, paper: WP, paint: { wet: .2 } });
    for (const d of [-1, 1]) { const e = spline([along(m, 0).p, ...[.14, .32, .55, .78].map((t, i) => go(along(m, t).p, along(m, t).a + d * Math.PI / 2, W * [.72, .9, .72, .42][i])), m.at(-1)], false, 2); s.part(tube(e, 5, 2.4), STEM, { w: .8, paint: { wander: .6 } }); }
    for (const f of [-.3, .25]) s.line(spline([.15, .4, .7].map((t) => go(along(m, t).p, along(m, t).a + Math.PI / 2, W * f)), false, 2), { w: .5 });
    s.part(blob(top, tw * .85, tw * .6, { seed: 4 }), STEM, { w: 1.1 });
  };

  // ---- three bulbs in a clump
  const A = [500, 1140], B = [352, 1172], D = [640, 1176];
  s.reseed(3); bulb(B, .8, .16); bulb(D, .74, -.16); bulb(A, 1.12, .02);

  s.reseed(11);
  const sb = tube([[355, 1160], [338, 960], [296, 740], [276, 566]], 12, 9), sd = tube([[638, 1160], [652, 1010], [690, 830], [704, 690]], 11, 8), sa = tube([[500, 1120], [494, 860], [520, 520], [508, 232]], 17, 12);
  strap([[352, 1160], [304, 980], [210, 800], [104, 690]], 16, shade(GREY, .1));
  strap([[642, 1160], [706, 1000], [806, 868], [916, 812]], 15, GREY);
  strap([[505, 1120], [566, 860], [602, 660], [584, 490]], 20, shade(GREY, -.1));
  s.part(sb, STEM); s.part(sd, STEM);
  strap([[358, 1160], [398, 990], [404, 800], [372, 640]], 15, GREY, -.2);
  strap([[637, 1160], [606, 1030], [590, 900], [604, 780]], 14, shade(GREY, .14), -.1);
  s.part(sa, STEM, { w: 1.8 });
  for (const t of [sa, sb, sd]) for (const f of [-1.6, 2]) s.line(offset(t.spine, f).slice(12, -12), { w: .5 });
  strap([[495, 1120], [450, 900], [430, 700], [466, 520]], 21, GREY, -.15);
  s.reseed(6); sleeve(B, .8, .16, 74); sleeve(D, .74, -.16, 70); sleeve(A, 1.12, .02, 84);

  // ---- the flowers: one wide open, one half open, one just out of its spathe
  s.reseed(21); head(sb.spine, 12, [[252, 506], [206, 492], [176, 530]], [[276, 566], [272, 500], [246, 440], [196, 414]], Math.PI / 2 + .12, .7, .74);
  s.reseed(22); head(sd.spine, 11, [[722, 640], [756, 624], [778, 652]], [[704, 690], [706, 630], [730, 572], [776, 548]], Math.PI / 2 - .1, .62, .08);
  s.reseed(23); head(sa.spine, 16, [[544, 150], [630, 118], [694, 168]], [[508, 232], [504, 160], [540, 84], [612, 50]], Math.PI / 2 - .05, 1.42, .92);
  return s;
};
