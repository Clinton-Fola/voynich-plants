// Dandelion (Taraxacum officinale)
//   root      one long, thick, brown tap root, sometimes forked, with a few thin side roots
//   stem      no leafy stem: smooth, hollow, leafless stalks (often reddish) straight from the crown, one head each
//   leaves    all in a flat ring at the base, cut into triangular lobes that point BACK toward the root, bigger lobe at the tip
//   flower    a flat head of very many yellow strap florets, each with a tiny toothed end; no separate disc
//   bracts    two rows: inner ones upright, outer ones bent down
//   seeds     a round clock of parachutes on a small pitted dome
//   recognised by the backward-pointing lobes, the yellow head and the clock, all together
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], UP = -Math.PI / 2;
const YEL = '#edbb30', GREEN = mix(C.sap, C.olive, .3), LIGHT = mix(GREEN, '#cfc79a', .35), BLUEG = mix(GREEN, C.teal, .45), STALK = mix(C.sap, '#c58a63', .5), BROWN = '#8a5a35';

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 31, title: 'Dandelion' });

  // ---- root
  s.reseed(1);
  for (const [p, w] of [[[[492, 1080], [440, 1108], [392, 1100], [350, 1132]], 11], [[[512, 1130], [566, 1160], [600, 1206], [650, 1220]], 12], [[[500, 1200], [462, 1236], [448, 1290], [420, 1312]], 10], [[[508, 1050], [560, 1064], [604, 1054]], 8]]) s.part(root(p, w, 1), BROWN, { w: 1.2 });
  const tap = s.part(root([[500, 985], [508, 1080], [492, 1180], [512, 1270], [498, 1372]], 62, 2), BROWN, { w: 1.8 });
  s.hatch(tap.spine.slice(0, -40), 17, { w: .7, gap: 7 });
  for (let i = 0; i < 9; i++) { const at = along(tap.spine, .06 + i * .075), h = 27 * (1 - i * .085); s.line(spline([go(at.p, at.a + 1.57, h), go(go(at.p, at.a, 5), 0, 0), go(at.p, at.a - 1.57, h * s.rand(.3, .8))], false, 2), { w: .8, noBreak: true }); }

  // ---- a leaf with lobes hooked back toward its base
  const runc = (base, bend, tip, { n = 6, wide = 62, color = GREEN } = {}) => {
    const mid = spline([base, bend, tip], false, 3), nerves = [];
    const edge = (side) => {
      const pts = [], P = (t, d) => { const at = along(mid, Math.max(0, Math.min(1, t))); return go(at.p, at.a + side * Math.PI / 2, d); };
      const t0 = .2, end = .76, st = (end - t0) / n;
      pts.push(P(.01, 6), P(.1, 7));
      for (let i = 0; i < n; i++) {
        const t = t0 + i * st + s.rand(-.008, .008), w = wide * (.42 + .58 * (i + 1) / n) * s.rand(.85, 1.12);
        const tip1 = P(t - st * .28, w);
        pts.push(P(t + st * .08, 8), ...spline([P(t + st * .08, 8), P(t + st * .02, w * .5), tip1], false, 4).slice(1), ...spline([tip1, P(t + st * .22, w * .74), P(t + st * .6, w * .36), P(t + st * .85, 10)], false, 4).slice(1));
        nerves.push([P(t + st * .3, 0), P(t + st * .12, w * .45), P(t - st * .15, w * .82)]);
      }
      const w = wide * .98, c = P(end - .035, w);
      pts.push(...spline([P(end + .02, 9), P(end, w * .5), c], false, 4), ...spline([c, P(end + .06, w * .78), P(.9, w * .5), P(.965, w * .22), tip], false, 4).slice(1));
      nerves.push([P(end + .02, 0), P(end + .01, w * .45), P(end - .01, w * .8)]); for (const [q, d] of [[.815, .62], [.86, .47], [.9, .32]]) nerves.push([P(q, 0), P(q + .018, w * d * .6), P(q + .022, w * d)]);
      return pts;
    };
    const outline = [...edge(1), ...edge(-1).reverse()];
    s.part({ outline, mid, angle: along(mid, .5).a }, color, { w: 1.5, rib: false, paint: { inset: 1, wander: 1.8 } });
    for (const n1 of nerves) s.line(spline(n1, false, 3), { w: .7, noBreak: true });
    // the pale, reddish hollow midrib
    const rib = tube(mid.slice(0, Math.floor(mid.length * .93)).filter((_, i) => i % 12 === 0), 11, 1.5);
    s.part(rib, mix('#cf9a7c', LIGHT, .35), { w: .9 });
  };
  const K = [500, 975];
  s.reseed(2);
  // back leaves rise, front leaves lie flat and droop
  runc(K, [360, 850], [205, 700], { n: 6, wide: 50, color: BLUEG });
  runc(K, [660, 850], [812, 726], { n: 5, wide: 52, color: LIGHT });
  runc(K, [300, 880], [62, 890], { n: 7, wide: 60, color: GREEN });
  runc(K, [715, 905], [940, 905], { n: 6, wide: 62, color: BLUEG });

  // ---- stalks and heads
  const stalk = (pts, w0, w1) => { const t = s.part(tube(pts, w0, w1), STALK, { w: 1.5 }); for (const d of [-.22, .2]) s.line(t.spine.filter((_, i) => i % 9 === 0).map((p, i, a) => { const q = a[Math.min(i + 1, a.length - 1)], o = a[Math.max(0, i - 1)], an = Math.atan2(q[1] - o[1], q[0] - o[0]); return go(p, an + 1.57, d * w1); }), { w: .5 }); return t; };
  s.reseed(3);
  const A = stalk([[492, 985], [470, 800], [440, 620], [402, 420]], 17, 13);
  const B = stalk([[512, 985], [560, 800], [650, 640], [718, 430]], 17, 12);
  const D = stalk([[484, 985], [400, 840], [296, 730], [206, 622]], 14, 10);
  const E = stalk([[520, 985], [600, 890], [690, 790], [772, 640]], 13, 10);

  const STRAP = (n) => [[0, .03], [.4, .055 * n], [.93, .075 * n], [1, .06 * n], [.965, .035 * n], [1.01, .02 * n], [.97, 0], [1.01, -.02 * n], [.965, -.035 * n], [1, -.06 * n], [.93, -.075 * n], [.4, -.055 * n], [0, -.03]];
  const strap = (p, a, L, k = 1, col = YEL) => {
    const b = s.rand(-.07, .07), pts = STRAP(k).map(([x, y]) => go(go(p, a + b * x, x * L), a + Math.PI / 2, y * L));
    s.part([...spline(pts.slice(0, 3), false, 5), ...pts.slice(3, 10), ...spline(pts.slice(10), false, 5)], mix(col, '#c9701f', s.rand(0, .22)), { w: 1.1, paint: { angle: a, wander: 1, inset: .7 } });
    s.line([go(p, a + b * .3, L * .3), go(p, a + b * .9, L * .9)], { w: .5, noBreak: true, color: '#7a4a18' });
  };
  // open head from the front
  s.reseed(4);
  { const F = [392, 288];
    for (const [n, R, k, o] of [[25, 164, 1.15, 0], [22, 136, 1.2, .1], [18, 106, 1.35, .2], [13, 74, 1.6, .05]]) for (let i = 0; i < n; i++) strap(go(F, o + i / n * 6.283, R * .1), o + i / n * 6.283 + s.rand(-.06, .06), R * s.rand(.92, 1.06) * .9, k, R < 110 ? shade(YEL, -.06) : YEL);
    for (const [n, R, o] of [[11, 48, .3], [7, 31, .1]]) for (let i = 0; i < n; i++) { const a = o + i / n * 6.283 + s.rand(-.1, .1); strap(go(F, a, 2), a, R * s.rand(.9, 1.1), 2.6, shade(YEL, -.1)); }
    s.part(blob(F, 10, 9, { seed: 3 }), '#c98a22', { w: 1 }); s.at(s.z + 1);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 12 + 52 * Math.sqrt(i / 26), p = go(F, a, r), q = go(p, a, 13); s.line([p, q], { w: 1, noBreak: true, color: '#6b4015' }); s.line(spline([go(q, a - 1.2, 5), q, go(q, a + 1.2, 5)], false, 1), { w: .9, noBreak: true, color: '#6b4015' }); } }

  // green cup with upright inner bracts and outer ones bent down
  const cup = (p, a, k, down = 1) => {
    const at = (x, y) => go(go(p, a, y * k), a + Math.PI / 2, x * k);
    s.part(spline([at(-8, -2), at(-25, 14), at(-27, 48), at(-20, 70), at(20, 70), at(27, 48), at(25, 14), at(8, -2)], true, 3), GREEN, { w: 1.5, paint: { angle: a } });
    for (let i = -3; i <= 3; i++) s.line(spline([at(i * 3, 4), at(i * 8, 24), at(i * 7.6, 50), at(i * 6, 70)], false, 3), { w: .8, noBreak: true });
    if (down) for (const x of [-24, 24, -14, 15, 1]) { const o = x / 24, tip = at(o * 46 + s.rand(-3, 3), -26 - (1 - Math.abs(o)) * 14), b = at(x * .75, 8);
      s.part(spline([at(x * .75 - 6, 9), at(o * 40 - 6, 6 - (1 - Math.abs(o)) * 10), tip, at(o * 34 + 6, -4 - (1 - Math.abs(o)) * 8), at(x * .75 + 6, 7)], true, 3), LIGHT, { w: 1.1 }); s.line([b, [lerp(b[0], tip[0], .75), lerp(b[1], tip[1], .75)]], { w: .5, noBreak: true }); }
    return at;
  };
  // side-on head, just opening
  s.reseed(5);
  { const p = D.spine.at(-1), a = UP - .28, c = go(p, a, 48);
    for (const [n, R, sp] of [[13, 128, 1.12], [11, 112, .9], [9, 92, .62]]) for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; strap(go(c, a + u, 6), a + u * sp + s.rand(-.04, .04), R * s.rand(.9, 1.06), 1.25); }
    cup(p, a, 1.02); }
  // closed bud
  s.reseed(6);
  { const p = E.spine.at(-1), a = UP + .3, at = (x, y) => go(go(p, a, y), a + Math.PI / 2, x);
    for (const x of [-9, 0, 9]) s.part(spline([at(x - 7, 50), at(x - 7, 84), at(x + s.rand(-3, 3), 96 - Math.abs(x)), at(x + 7, 84), at(x + 7, 50)], true, 3), YEL, { w: 1 });
    cup(p, a, 1.0); }

  // ---- the clock
  s.reseed(7);
  { const p = B.spine.at(-1), a = UP + .14, c = go(p, a, 112), R = 150;
    s.at(s.z + 1); s.paperFill(blob(c, R * .97, R * .95, { seed: 9 }), { fill: '#f3ebd6' });
    s.at(s.z + 1);
    const stem2 = tube([[512, 985], [560, 800], [650, 640], p, go(p, a, 50), go(p, a, 96)], 17, 11); s.part(stem2, STALK, { w: 1.1 });
    const n = 74, gap = (q) => q[0] > c[0] + 20 && q[1] < c[1] - 74 && q[0] < c[0] + 118;
    const chute = (from, e, a1, face, seed = true) => { // face: 0 side on, 1 toward us
      if (seed) { const sd = go(from, a1, 17); s.line([from, sd], { w: 3, noBreak: true, color: '#7b5230' }); s.line([sd, e], { w: .75, noBreak: true }); }
      const m = 13; for (let j = 0; j < m; j++) { const u = j / (m - 1) * 2 - 1, th = face > .5 ? a1 + j / m * 6.283 : a1 + u * (1.25 + face), l = 27 * s.rand(.88, 1.08); s.line(spline([e, go(e, th, l * .6), go(e, th + .05, l)], false, 4), { w: .6, noBreak: true, color: '#4e4334' }); } s.dots([e], { r: 1.7 });
    };
    for (let i = n; i >= 1; i--) { const r = R * .84 * Math.sqrt(i / n), a1 = i * 2.4, e = go(c, a1, r); if (gap(e) && r > R * .35) continue; chute(go(c, a1, 14 + r * .06), e, a1, r / R < .55 ? 1 : 0, r / R > .3); }
    for (const [x, l] of [[-1, 40], [-.5, 46], [0, 48], [.5, 46], [1, 40]]) { const q = go(go(p, a, 98), a + Math.PI / 2, x * 13), d = Math.PI / 2 - x * .5; s.part(spline([go(q, d + 1.57, 5), go(q, d + .15, l * .5), go(q, d, l), go(q, d - .2, l * .5), go(q, d - 1.57, 5)], true, 3), LIGHT, { w: 1 }); }
    s.part(blob(c, 23, 21, { seed: 4 }), '#d9c79b', { w: 1.3 }); s.at(s.z + 1); for (let i = 0; i < 26; i++) s.dots([go(c, i * 2.4, 19 * Math.sqrt(i / 26))], { r: 1.3 });
    // two seeds just let go
    s.at(s.z + 1); chute([892, 146], [908, 88], UP + .24, 0); chute([934, 262], [958, 206], UP + .4, 0); }

  // ---- front leaves, over the feet of the stalks
  s.reseed(8);
  runc(K, [330, 985], [112, 1075], { n: 6, wide: 56, color: LIGHT });
  runc(K, [690, 985], [885, 1090], { n: 6, wide: 58, color: GREEN });
  // young leaves and crown
  runc(K, [470, 920], [452, 800], { n: 4, wide: 22, color: BLUEG }); runc(K, [540, 920], [566, 828], { n: 4, wide: 20, color: GREEN });
  s.part(blob([500, 984], 40, 21, { seed: 6, lumps: 7, lumpAmp: .08 }), mix(BROWN, '#b06a58', .4), { w: 1.6 });
  for (let i = -4; i <= 4; i++) s.line([[500 + i * 8, 970 + Math.abs(i)], [500 + i * 7, 998 - Math.abs(i) * 2]], { w: .8, noBreak: true });
  return s;
};
