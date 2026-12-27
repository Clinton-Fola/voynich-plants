// Field horsetail (Equisetum arvense). No flowers and no real leaves.
//   roots      a creeping, dark, felted, jointed rootstock with round tubers and thin rootlets at the joints
//   stems      two kinds from the same rootstock.
//     green    jointed, ridged and hollow; at each joint a ring of thin, unbranched, jointed side shoots, rising like a bottle brush,
//              longest low down and shorter toward a bare tip; each joint wrapped in a sheath with small dark teeth (the leaves)
//     fertile  shorter, pale and pinkish, no side shoots, big loose sheaths with long brown teeth, and a blunt spore cone on top
//   cone       rings of small many-sided plates, set in rows, brownish with a paler tip
import { Sheet, C, tube, root, blob, spline, along, lerp, mix, shade } from 'voynich-plants';

const GREEN = shade(mix(C.sap, C.olive, .2), .06), GREY = shade(mix(C.sap, C.teal, .5), .1), LIME = shade(mix(C.sap, C.ochre, .34), .1), DARK = '#3a2a22', WOOD = '#5d4536', FLESH = '#d3a983', CONE = '#b9803f';
const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
const UP = -Math.PI / 2, DOWN = Math.PI / 2;

export default (Pen = Sheet) => {
  const s = new Pen({ w: 1000, h: 1400, seed: 44, title: 'Field horsetail' });

  // ---- rootstock
  s.reseed(2);
  const rz = tube([[40, 1212], [130, 1190], [260, 1204], [400, 1186], [560, 1208], [700, 1190], [815, 1206], [918, 1188]], 27, 21), dive = tube([[566, 1204], [600, 1262], [588, 1322], [622, 1386]], 21, 2);
  const joints = [.055, .17, .285, .395, .5, .61, .72, .83, .945];
  for (const t of joints) { const p = along(rz.spine, t).p; for (let i = 0; i < 5; i++) { const x = (i - 2) * 24 + s.rand(-9, 9), l = s.rand(62, 128); s.part(root([[p[0] + (i - 2) * 3, p[1] + 4], [p[0] + x * .6, p[1] + l * .4], [p[0] + x * .8 + s.rand(-14, 14), p[1] + l * .75], [p[0] + x * 1.3, p[1] + l]], 5, .8), mix(WOOD, C.tan, .4), { w: .9 }); } }
  const tuber = (p, a, l, r) => { const e = go(p, a, l); s.part(tube([p, go(p, a + .2, l * .5), e], 8, 6), WOOD, { w: 1.1 }); const c = go(e, a, r * .9); s.part(blob(c, r, r * .86, { seed: s.sd(), rotA: a }), mix(WOOD, C.rust, .25), { w: 1.6, paint: { wet: .6 } }); s.paint(blob(go(c, -2.2, r * .4), r * .28, r * .22, { seed: 3 }), shade(WOOD, .35), { inset: 0 }); for (const d of [-.5, 0, .5]) s.line(spline([go(c, a + 2.6 + d * .3, r * .7), go(c, a + UP * d * 1.3, r * .4 * Math.abs(d)), go(c, a - d * .8, r * .75)], false, 2), { w: .6, noBreak: true }); s.part(blob(go(c, a, r * .95), 3.4, 3.4, { seed: 2 }), DARK, { w: .9 }); };
  const jp = (i) => along(rz.spine, joints[i]).p;
  tuber(jp(1), 1.9, 32, 25); tuber(jp(1), 1.15, 40, 21); tuber(jp(3), 1.35, 34, 27); tuber(jp(6), 1.75, 36, 26); tuber(jp(6), .95, 42, 21); tuber(jp(8), 1.95, 34, 22);
  for (const t of [.3, .66]) { const p = along(dive.spine, t).p; for (const x of [-46, -26, 30, 52]) s.part(root([p, [p[0] + x * .6, p[1] + 16], [p[0] + x, p[1] + 42]], 4, .8), mix(WOOD, C.tan, .4), { w: .9 }); }
  const woody = (t, step) => { s.part(t, WOOD, { w: 1.9 }); s.hatch(t.spine, 7, { w: .7, gap: 7 }); return step; };
  // the growing point at one end, and the older end running off into a thin root
  { const e = [916, 1188]; for (const [d, l] of [[.3, 38], [-.42, 40], [-.1, 58]]) { const a = -.12 + d, at = (x, y) => go(go(e, a, x * l), a + DOWN, y * l); s.part([...spline([at(-.2, .24), at(.35, .24), at(1, 0)], false, 2), ...spline([at(1, 0), at(.35, -.24), at(-.2, -.24)], false, 2)], mix(WOOD, FLESH, .45), { w: 1.3, paint: { angle: a } }); s.line([at(.1, 0), at(.8, 0)], { w: .6, noBreak: true }); } }
  for (const pts of [[[48, 1210], [30, 1236], [38, 1282], [18, 1330]]]) s.part(root(pts, 20, 1.5), WOOD, { w: 1.5 });
  s.part(blob([42, 1212], 14, 14, { seed: 6 }), WOOD, { w: 1.6 });
  woody(dive); woody(rz);
  const ring = (path, t, hw) => { const q = along(path, t), a = q.a + UP; const o = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; o.push(go(go(q.p, a, u * hw), q.a, 7 + (i % 2 ? 6 : 0))); } s.part([go(go(q.p, a, -hw), q.a, -6), ...o, go(go(q.p, a, hw), q.a, -6)], DARK, { w: 1.2 }); };
  for (const t of [...joints, .985]) ring(rz.spine, t, 14.5); for (const t of [.3, .66]) ring(dive.spine, t, 10);

  // ---- a green stem. nodes: how many; len: longest side shoot
  const frame = (path, t) => { const q = along(path, t); return { p: q.p, a: q.a, at: (x, y) => go(go(q.p, q.a, y), q.a + DOWN, x) }; };
  const sheath = (f, hw, h, { teeth = 7, col, tip = DARK, flare = 1.15, long = .35 } = {}) => {
    const o = [f.at(-hw * .96, -h * .15)]; const tips = [];
    for (let i = 0; i < teeth; i++) { const u0 = -1 + 2 * i / teeth, u1 = -1 + 2 * (i + 1) / teeth, m = (u0 + u1) / 2, y = h * s.rand(.92, 1.08); if (i === 0) o.push(f.at(u0 * hw * flare, h * (1 - long))); const T = [f.at(lerp(u0, m, .15) * hw * flare, h * (1 - long)), f.at(m * hw * flare * 1.04, y), f.at(lerp(u1, m, .15) * hw * flare, h * (1 - long))]; tips.push(T); o.push(T[1], f.at(u1 * hw * flare, h * (1 - long))); }
    o.push(f.at(hw * .96, -h * .15), f.at(0, -h * .24));
    s.part(o, col, { w: 1.2, paint: { angle: f.a, wander: 1 } });
    for (const T of tips) s.paint(T, tip, { inset: 0, wander: .6, angle: f.a, dry: .2 });
    for (let i = 1; i < teeth; i++) s.line([f.at((-1 + 2 * i / teeth) * hw * .97, -h * .1), f.at((-1 + 2 * i / teeth) * hw * flare, h * (1 - long))], { w: .6, noBreak: true });
  };
  const shoot = (p, a, l, w, col) => { // a side shoot: bends upward, jointed, with a pair of tiny teeth at each joint
    const k = Math.cos(a) >= 0 ? -1 : 1, b = tube([p, go(p, a, l * .4), go(go(p, a, l * .72), a + k * DOWN, l * .05), go(go(p, a, l), a + k * DOWN, l * .16)], w, w * .42);
    s.part(b, col, { w: .85, paint: { inset: .2, wander: .7, dry: .3 } });
    const n = Math.max(2, Math.round(l / 34)); for (let i = 1; i < n; i++) { const f = frame(b.spine, i / n), h = w * .5; s.line([f.at(-h, 0), f.at(-h * 1.9, 6)], { w: 1, noBreak: true }); s.line([f.at(h, 0), f.at(h * 1.9, 6)], { w: 1, noBreak: true }); s.line([f.at(-h, 0), f.at(h, 0)], { w: .9, noBreak: true }); }
  };
  const green = (pts, w0, w1, { nodes, bare = 2, len, sh = 1 }) => {
    const st = tube(pts, w0, w1), hw = (t) => lerp(w0, w1, t) / 2, ts = []; let t = .045;
    for (let i = 0; i < nodes; i++) { ts.push(t); t += .955 / nodes * lerp(1.22, .62, i / nodes); }
    // side shoots at the back, then the stem, then the ones in front, then the sheath that wraps them all
    const col = (i) => [GREEN, GREY, LIME][(i * 2 + (i > 5 ? 1 : 0)) % 3];
    const L = (i) => { const u = (i - bare) / (nodes - 1 - bare); return len * (u < .12 ? .8 + u * 1.6 : 1) * Math.pow(1 - u, .8) + 14; };
    for (let i = bare; i < nodes; i++) { const f = frame(st.spine, ts[i]), l = L(i); for (const k of [-1, 1]) for (const d of [1.22, .98, .74]) shoot(f.at(k * hw(ts[i]) * .4, 1), f.a + k * (d + s.rand(-.05, .05)), l * (d > 1.1 ? .86 : d > .9 ? 1 : .82) * s.rand(.92, 1.08), lerp(9, 5, i / nodes) * sh, col(i)); }
    s.part(st, GREEN, { w: 1.7 });
    for (const u of [-.55, -.1, .4]) s.line(st.spine.filter((_, i) => i % 6 === 0).map((p, i, A) => { const h = lerp(w0, w1, i / A.length) / 2; return [p[0] + u * h, p[1]]; }), { w: .7 });
    for (let i = bare; i < nodes - 1; i++) { const f = frame(st.spine, ts[i]), l = L(i); for (const k of [-1, 1]) if (l > 50) shoot(f.at(k * hw(ts[i]) * .3, 2), f.a + k * s.rand(.3, .46), l * s.rand(.36, .5), lerp(8, 4.5, i / nodes) * sh, shade(col(i), .1)); }
    ts.forEach((t, i) => sheath(frame(st.spine, t), hw(t) + .8, Math.max(9, w0 * lerp(1.0, .55, t)), { teeth: t > .7 ? 4 : 6, col: mix(LIME, '#d8cfa0', .25) }));
  };

  // ---- a fertile stem and its cone
  const fertile = (pts, w0, w1, nodes, { cw, ch, open = 0 }) => {
    const st = tube(pts, w0, w1); s.part(st, FLESH, { w: 1.7, paint: { wet: .5 } });
    for (const u of [-.4, .1, .5]) s.line(st.spine.filter((_, i) => i % 6 === 0).map((p, i, A) => [p[0] + u * lerp(w0, w1, i / A.length) / 2, p[1]]), { w: .6 });
    nodes.forEach((t) => { const h = lerp(w0, w1, t) / 2; sheath(frame(st.spine, t), h + 2, w0 * 1.75, { teeth: 6, col: mix(FLESH, '#e8dcb4', .5), tip: '#5a3626', flare: 1.42, long: .5 }); });
    const e = frame(st.spine, .999), rows = open ? 9 : 10;
    s.part(spline([e.at(-w1 * .5, -6), e.at(-w1 * 1.05, 6), e.at(0, 12), e.at(w1 * 1.05, 6), e.at(w1 * .5, -6)], true, 2), '#8a5a3a', { w: 1.3 });
    const W = (u) => cw * (u < .3 ? lerp(.74, 1, Math.sin(u / .3 * DOWN)) : Math.pow(Math.max(0, 1 - Math.pow((u - .3) / .74, 2.6)), .55));
    const o = []; for (let i = 0; i <= 14; i++) o.push(e.at(-W(i / 14 * .995), 8 + ch * i / 14)); for (let i = 14; i >= 0; i--) o.push(e.at(W(i / 14 * .995), 8 + ch * i / 14));
    s.part(spline(o, true, 2), open ? '#7a5136' : shade(CONE, -.28), { w: 1.8, paint: { angle: e.a } });
    for (let r = 0; r < rows; r++) { const u = (r + .5) / rows, w = W(u), n = Math.max(2, Math.round(w * 2 / (cw * .36))), ry = ch / rows * (open ? .37 : .45); for (let i = 0; i < n; i++) { const v = (i + (r % 2 ? .5 : 0) - (n - (r % 2 ? 0 : 1)) / 2) / n * 2; if (Math.abs(v) > .98) continue; const x = Math.sin(v * 1.35) * w * .96, rx = w / n * (1.02 - .45 * v * v) * (open ? .8 : .92), y = 8 + ch * u - 4 * (1 - v * v) * 1.5, c = []; for (let j = 0; j < 6; j++) c.push(e.at(x + Math.cos(j * Math.PI / 3 + .52) * rx * 1.08, y + Math.sin(j * Math.PI / 3 + .52) * ry * 1.1)); s.part(c, shade(mix(CONE, '#dcc48a', open ? .35 : .15), s.rand(-.08, .12)), { w: 1, paint: { inset: .5, wander: .7 } }); s.dots([e.at(x, y)], { r: 1.3 }); } }
    s.part(spline([e.at(-cw * .3, ch * .985), e.at(-cw * .14, ch + 11), e.at(cw * .14, ch + 11), e.at(cw * .3, ch * .985)], true, 1.5), mix(CONE, '#dcc48a', .5), { w: 1.2 });
  };

  s.reseed(8); green([[770, 1192], [774, 1050], [796, 880], [790, 700], [820, 540], [842, 392]], 19, 4, { nodes: 12, bare: 2, len: 172, sh: .92 });
  s.reseed(6); green([[352, 1192], [360, 1000], [346, 780], [366, 540], [354, 300], [372, 74]], 26, 4.5, { nodes: 16, bare: 2, len: 218 });
  s.reseed(10); fertile([[122, 1196], [116, 1090], [126, 960], [112, 836], [118, 748]], 25, 19, [.12, .4, .7], { cw: 38, ch: 158 });
  s.reseed(11); fertile([[566, 1200], [574, 1110], [560, 1010], [576, 934]], 23, 18, [.1, .52], { cw: 34, ch: 132, open: 1 });
  // the dark sleeve each stem comes out of
  for (const [x, y, w] of [[352, 1186, 20], [770, 1186, 17], [122, 1186, 20], [566, 1196, 19]]) { const f = { a: UP, at: (u, v) => [x + u, y - v] }; sheath(f, w, 24, { teeth: 7, col: mix(WOOD, C.rust, .2), long: .5, flare: .95 }); }
  return s;
};
