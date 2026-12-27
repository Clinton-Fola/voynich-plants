// Banana (Musa, a dessert banana).
//   roots        a squat corm with many cord-like roots; a young sucker beside the parent
//   stem         not wood: a thick pale trunk of leaf sheaths wrapped round each other, brown patches and dead edges
//   leaves       a spiral crown of huge paddles, thick pale midrib, straight side veins running out to the edge, split by wind along them
//   flower       one stalk bends out of the crown and hangs; at its end a pointed plum-red bud whose bracts lift and roll back over rows of cream flowers
//   fruit        tiers of fingers ("hands") round the stalk, each finger curving UP, dry black tip; oldest at the top
//   recognise    torn paddle leaves, upturned hands, hanging purple heart
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';
const GREEN = mix(C.sap, C.olive, .22), LIGHT = mix(C.sap, '#d8c98a', .4), DEEP = mix(C.sapDeep, C.teal, .3), YEL = '#d9ac35', PLUM = '#7c2f43', TRUNK = mix(C.olive, '#d8c48e', .55), DRY = '#a57a48';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], P = Math.PI, UP = -P / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1100, h: 1450, seed: 77, title: 'Banana' });
  const blade = (pts, fn, n = 14) => { const mid = spline(pts, false, 3), l = [], r = []; for (let i = 0; i <= n; i++) { const at = along(mid, i / n), w = fn(i / n); l.push(go(at.p, at.a - P / 2, w)); r.push(go(at.p, at.a + P / 2, w)); } return { outline: spline([...l, ...r.reverse()], true, 2), mid, angle: along(mid, .5).a }; };

  // a banana leaf: bare stalk, then a long paddle; the wind has split it along the side veins
  const paddle = (pts, W, col, tears, w0 = 11) => {
    const mid = spline(pts, false, 3), T0 = .16, prof = (t) => { const u = (t - T0) / (1 - T0); return u <= 0 ? 0 : W * Math.pow(Math.sin(P * Math.pow(u, .82)), .5); };
    const edgePt = (t, side, d = 1) => { const at = along(mid, t); const e = go(at.p, at.a + side * 1.22, prof(t) * d); return [e[0], e[1] + (d > .7 ? prof(t) * .09 : 0)]; };
    const cuts = { '-1': [], 1: [] };
    const side = (k) => {
      const out = [], cs = []; for (let i = 0; i < tears; i++) cs.push(.26 + (i + s.rand(.15, .85)) / tears * .62); cs.sort((a, b) => a - b); cuts[k] = cs;
      let c = 0; for (let t = T0; t <= 1.0001; t += .012) {
        if (c < cs.length && t >= cs[c]) { const g = s.rand(.008, .022), dp = s.rand(.18, .6); for (const d of [1, .85, dp + .12]) out.push(edgePt(cs[c] - g * (d - dp), k, d * (d === 1 ? .97 : 1))); out.push(edgePt(cs[c], k, dp)); for (const d of [dp + .12, .85, 1]) out.push(edgePt(cs[c] + g * (d - dp), k, d * (d === 1 ? .96 : 1))); c++; t += .024; continue; }
        out.push(edgePt(Math.min(1, t), k, 1 + s.rand(-.02, .02)));
      } return out;
    };
    const R = side(1), L = side(-1).reverse(), o = [...R, ...L];
    s.part({ outline: o, mid, angle: along(mid, .55).a + 1.2 }, col, { rib: false, w: 1.7, paint: { wet: .5, wander: 1.8 } });
    for (const k of [-1, 1]) for (let t = T0 + .03; t < .97; t += .0165) { const e = s.rand(.72, .93); if (cuts[k].some((q) => Math.abs(q - t) < .013)) continue; const a = along(mid, t).p; s.line([a, edgePt(t, k, .5), edgePt(t + .006, k, e)], { w: .55, noBreak: true, wob: .3 }); }
    const m = mid.slice(0, Math.floor(mid.length * .975)); s.part(tube(m, w0, 2.2), mix(LIGHT, '#e6dba6', .45), { w: 1.3 });
  };

  // ---- roots, corm
  s.reseed(1);
  const rootAt = (x, y, a, len) => { const e = go([x, y], a, len); const r = s.part(root([[x, y], [lerp(x, e[0], .5) + s.rand(-14, 14), lerp(y, e[1], .45) + s.rand(-10, 6)], [e[0], e[1]]], s.rand(10, 14), 2.5), mix(C.tan, C.rust, s.rand(0, .3)), { w: 1.2 }); for (const u of [.4, .6, .8]) { const q = along(r.spine, u), k = s.rand(0, 1) < .5 ? -1 : 1; s.line([q.p, go(q.p, q.a + k * .8, 14), go(q.p, q.a + k * .6, s.rand(22, 36))], { w: .9, noBreak: true }); } };
  for (const [x, a, l] of [[392, 2.85, 150], [404, 2.55, 165], [424, 2.2, 145], [450, 1.95, 130], [480, 1.7, 125], [510, 1.42, 130], [540, 1.18, 135], [560, .88, 160], [574, .6, 165], [580, .3, 150]]) rootAt(x, 1262 + Math.sin((x - 390) / 190 * P) * 18, a, l);
  // the sucker, behind the parent
  const suck = tube([[404, 1276], [340, 1222], [306, 1130], [300, 1050]], 44, 22);
  s.part(root([[372, 1250], [310, 1280], [240, 1286]], 10, 2), C.tan, { w: 1.1 });
  for (const [pts, w, c] of [[[[300, 1070], [260, 980], [190, 920], [120, 916]], 17, LIGHT], [[[302, 1070], [330, 960], [352, 880], [404, 820]], 16, GREEN], [[[300, 1070], [292, 950], [268, 850], [276, 770]], 19, GREEN], [[[296, 1090], [236, 1040], [170, 1036], [112, 1082]], 15, DEEP]]) { const b = blade(pts, (t) => 4 + w * Math.sin(P * Math.pow(t, .8)) * (t > .02 ? 1 : 0) - 3.4 * t); s.part(b, c, { w: 1.4 }); for (const k of [-1, 1]) for (let j = 2; j < 13; j++) { const m = along(b.mid, j / 14); s.line([m.p, go(m.p, m.a + k * .5, w * 1.25 * Math.sin(P * Math.pow(j / 14, .8)))], { w: .5, noBreak: true }); } }
  s.part(suck, TRUNK, { w: 1.6 }); s.line(suck.spine.slice(4, -20).map((p) => [p[0] + 6, p[1]]), { w: .9 });
  const corm = spline([[392, 1220], [374, 1262], [410, 1296], [482, 1308], [556, 1296], [594, 1260], [574, 1216]], true, 2);
  s.part(corm, mix(C.tan, C.rust, .35), { w: 1.9, paint: { angle: 0, wet: .7 } });
  for (let i = 0; i < 4; i++) s.line(spline([[392 + i * 6, 1250 + i * 13], [484, 1266 + i * 13], [580 - i * 9, 1246 + i * 13]], false, 2), { w: .8 });

  // ---- crown: leaves behind the trunk
  const K = [540, 500];
  s.reseed(12);
  paddle([[534, 560], [510, 420], [430, 250], [330, 90]], 66, DEEP, 4);
  paddle([[540, 560], [560, 400], [612, 220], [690, 66]], 64, GREEN, 5);
  paddle([[530, 570], [470, 440], [330, 330], [160, 268], [50, 330]], 68, GREEN, 7);
  paddle([[546, 570], [640, 430], [790, 300], [930, 262], [1050, 340]], 68, DEEP, 7);

  // ---- the hanging stalk, starts inside the crown
  const ped = tube([[546, 560], [580, 450], [660, 400], [738, 440], [768, 560], [772, 760], [764, 930], [768, 1040]], 30, 15);
  s.part(ped, mix(GREEN, C.olive, .4), { w: 1.7 }); s.hatch(ped.spine, 9, { w: .6, gap: 11 });
  paddle([[526, 590], [440, 500], [300, 462], [170, 520], [104, 660]], 64, LIGHT, 6);

  // ---- trunk of wrapped sheaths
  s.reseed(20);
  const tr = tube([[484, 1244], [478, 1080], [492, 860], [522, 660], [544, 520]], 150, 62);
  // dead leaves hanging against the trunk
  for (const pts of [[[530, 612], [462, 640], [428, 760], [440, 900]], [[540, 600], [592, 640], [604, 750], [586, 850]]]) { const b = blade(pts, (t) => 5 + 21 * Math.sin(P * Math.pow(t, 1.3)) - 3 * t); s.part(b, DRY, { w: 1.4, paint: { wet: .6 } }); for (let j = 3; j < 14; j++) for (const k of [-1, 1]) { const m = along(b.mid, j / 15); s.line([m.p, go(m.p, m.a + k * .35, 26 * Math.sin(P * Math.pow(j / 15, 1.3)))], { w: .6, noBreak: true }); } }
  s.part(tr, TRUNK, { w: 2.2, paint: { wet: .7, streak: 1.2 } });
  const lat = (t, u) => { const at = along(tr.spine, t), w = lerp(75, 31, t); return go(at.p, at.a + P / 2, u * w * .96); };
  for (const [t0, t1, u0, u1] of [[0, .34, -.35, -1], [0, .46, .4, 1], [.1, .62, .05, -1], [.24, .76, -.1, 1], [.42, .9, .15, -1], [.56, 1, -.25, .9]]) { const l = []; for (let i = 0; i <= 10; i++) { const q = i / 10; l.push(lat(lerp(t0, t1, q), lerp(u0, u1, q * q))); } s.line(spline(l, false, 2), { w: 1.4 }); for (const d of [.07, .14]) s.line(spline(l.map((p) => [p[0] + (u1 > 0 ? -1 : 1) * d * 90, p[1] + 6]).slice(0, 8), false, 2), { w: .5, noBreak: true }); }
  for (const [t, u, r] of [[.12, .5, 17], [.2, -.55, 13], [.38, .45, 14], [.52, -.35, 11], [.66, .4, 9], [.3, -.1, 8]]) s.paint(blob(lat(t, u), r * .6, r * 1.7, { seed: r, lumps: 5 }), '#6f4a30', { angle: UP, wet: .4 });
  // front leaves
  s.reseed(33);
  paddle([[548, 560], [548, 400], [500, 240], [508, 110]], 54, LIGHT, 3);
  // each leaf stalk widens into a sheath that wraps the trunk
  for (const [pts, w0, w1, c] of [[[[522, 700], [522, 600], [517, 520], [507, 440]], 56, 14, 0], [[[530, 745], [552, 640], [578, 540], [606, 474]], 44, 15, .25], [[[536, 730], [530, 640], [512, 570], [470, 527]], 52, 15, .1], [[[508, 740], [518, 640], [510, 540], [490, 476]], 46, 15, .3], [[[540, 760], [540, 660], [548, 560], [549, 455]], 60, 14, .15]]) {
    const sh = tube(pts, w0, w1); const n = sh.left.length; const o = spline([[pts[0][0], pts[0][1] + 44], ...[.04, .25, .5, .75, 1].map((q) => sh.right[Math.round(q * (n - 1))]), ...[1, .75, .5, .25, .04].map((q) => sh.left[Math.round(q * (n - 1))])], true, 2);
    s.part(o, mix(TRUNK, LIGHT, .35 + c), { w: 1.6, paint: { angle: UP, wet: .6 } }); for (const k of [-.25, .2]) s.line(spline([.05, .3, .6, .95].map((q) => { const at = along(sh.spine, q); return go(at.p, at.a + P / 2, k * lerp(w0, w1, q)); }), false, 2), { w: .7, noBreak: true });
  }
  // old sheath ends round the foot of the trunk
  s.reseed(35);
  for (const [x, w, h] of [[424, 46, 84], [552, 46, 74], [462, 52, 58], [516, 54, 66], [488, 44, 40]]) { const y = 1268 - Math.abs(x - 486) * .16; s.part(spline([[x - w * .5, y], [x - w * .42, y - h * .6], [x + s.rand(-8, 8), y - h], [x + w * .42, y - h * .55], [x + w * .5, y], [x, y + 9]], true, 2), mix(DRY, TRUNK, s.rand(.1, .5)), { w: 1.5, paint: { angle: UP } }); for (const d of [-9, 0, 9]) s.line([[x + d, y - 4], [x + d * .7, y - h * .7]], { w: .6, noBreak: true }); }

  s.part(tube([[768, 930], [765, 1000], [768, 1070]], 23, 18), GREEN, { w: 1.6 });
  // ---- hands of fruit, top to bottom
  s.reseed(41);
  const finger = (b, m, t, w, col) => {
    const f = blade([b, [lerp(b[0], m[0], .55), lerp(b[1], m[1], .8)], m, [lerp(m[0], t[0], .6) + (m[0] - b[0]) * .08, lerp(m[1], t[1], .5)], t], (u) => u < .12 ? 5 + u * 30 : w * Math.pow(Math.sin(P * Math.min(1, .16 + u * .78)), .55) * (u > .9 ? 1 - (u - .9) * 4 : 1), 14);
    s.part(f, col, { w: 1.6, rib: false, paint: { wet: .7, wander: 1.6 } });
    const c = along(f.mid, .5), k = m[0] >= b[0] ? 1 : -1; for (const o of [-.32, .38]) s.line(spline([.14, .35, .55, .75, .92].map((u) => { const q = along(f.mid, u); return go(q.p, q.a + P / 2, o * w * Math.sin(P * u)); }), false, 2), { w: .7, noBreak: true });
    const e = f.mid.at(-1), a = along(f.mid, .97).a; s.part(spline([go(e, a - P / 2, 6), go(go(e, a, 11), a - P / 2, 4), go(go(e, a, 11), a + P / 2, 4), go(e, a + P / 2, 6)], true, 1), '#3d2a20', { w: 1 });
  };
  const tiers = [[545, 150, 0], [628, 158, .12], [708, 150, .28], [784, 134, .45], [854, 112, .62], [914, 86, .8]];
  tiers.forEach(([y, R, g], n) => {
    const ax = along(ped.spine, 0).p && 770 - (n > 3 ? 4 : 0), col = () => mix(YEL, mix(C.sap, '#b9b24a', .35), Math.min(1, g + s.rand(-.06, .08)));
    const us = [-1, 1, -.76, .78, -.5, .5, -.22, .25, .02];
    for (const u0 of us) { if (u0 === -.22) { s.part(spline([[ax - 34, y + 2], [ax, y - 12], [ax + 34, y + 2], [ax + 24, y + 26], [ax, y + 34], [ax - 24, y + 26]], true, 2), mix(GREEN, YEL, .45 - g * .3), { w: 1.3 }); } const u = u0 + s.rand(-.04, .04), c = Math.cos(u * P / 2), sc = .62 + R / 400; finger([ax + u * (14 + c * R * .5), y + 4 + c * 36], [ax + u * R * .82, y + 24 - c * 22], [ax + u * R * 1.08, y - 58 * sc - 18 + c * 18 + s.rand(-7, 7)], 19 * sc, col()); }
  });

  // ---- bare stalk with scars, then the heart
  s.reseed(52);
  for (let i = 0; i < 6; i++) s.line(spline([[757, 962 + i * 15], [765, 968 + i * 15], [774, 961 + i * 15]], false, 1), { w: 1, noBreak: true });
  const H = [768, 1062];
  // lifted bract behind, with its row of flowers
  const bract = (pts, col) => { s.part(spline(pts, true, 2), col, { w: 1.7, paint: { wet: .8, angle: 1.2 } }); };
  bract([[776, 1066], [820, 1040], [880, 1036], [924, 1064], [936, 1108], [908, 1096], [862, 1092], [812, 1106]], mix(PLUM, C.red, .55));
  for (let i = 0; i < 5; i++) s.line(spline([[792, 1078 + i * 4], [850, 1056 + i * 7], [914 - i * 3, 1074 + i * 5]], false, 2), { w: .6, noBreak: true });
  for (let i = 0; i < 7; i++) { const b = [786 + i * 11, 1090 + i * 1.5], e = [796 + i * 15, 1136 + Math.sin(i) * 5]; s.part(blade([b, [lerp(b[0], e[0], .4), 1112], e], (t) => 3.5 + 4 * Math.sin(P * t), 6), '#e8d9a0', { w: 1.1, rib: false, paper: '#fbf3da' }); s.part(blob(e, 5, 6, { seed: i }), C.ochre, { w: .9 }); }
  const heart = spline([[768, 1056], [806, 1082], [828, 1138], [820, 1200], [792, 1256], [768, 1288], [742, 1254], [716, 1196], [712, 1134], [732, 1080]], true, 2);
  s.part(heart, PLUM, { w: 2.1, paint: { angle: UP, wet: .9, streak: 1.3 } });
  s.paint(blob([744, 1150], 11, 44, { seed: 3, rotA: .1 }), shade(PLUM, .28), { angle: UP });
  s.at(s.z + 1);
  for (const l of [[[738, 1078], [764, 1150], [776, 1220], [769, 1284]], [[806, 1084], [800, 1150], [784, 1220], [772, 1270]], [[716, 1150], [738, 1200], [762, 1256]], [[826, 1150], [812, 1200], [790, 1250]]]) s.line(spline(l, false, 2), { w: 1.4 });
  for (let i = 0; i < 6; i++) s.line(spline([[728 + i * 5, 1100 + i * 4], [738 + i * 5, 1150 + i * 6], [754 + i * 3, 1206 + i * 6]], false, 2), { w: .5, noBreak: true });
  bract([[762, 1060], [728, 1042], [680, 1046], [650, 1078], [648, 1112], [672, 1098], [708, 1096], [740, 1106]], mix(PLUM, C.red, .35));
  for (let i = 0; i < 4; i++) s.line(spline([[748, 1074 + i * 6], [704, 1062 + i * 8], [662 + i * 3, 1082 + i * 5]], false, 2), { w: .6, noBreak: true });
  s.part(blob([766, 1060], 19, 13, { seed: 6 }), GREEN, { w: 1.4 });
  return s;
};
