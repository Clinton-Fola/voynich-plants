// Small synthesised sounds for picks, ticks and landings, with a haptic where the phone allows it.
let ctx, master, noise; const last = {}, gap = { tick: 28, tap: 40, snap: 60, pop: 80 }, buzz = { tick: 6, tap: 10, snap: 14, pop: 8 }, KEY = 'voynich-plants:sound';
let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch {}
function audio() {
  if (ctx || !window.AudioContext) return ctx;
  ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
  noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .03), ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
function click(at, freq, peak, len) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.playbackRate.value = .92 + Math.random() * .16;
  b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = 1.4; g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(.0001, at + len);
  s.connect(b).connect(g).connect(master); s.start(at); s.stop(at + len + .01);
}
function blip(at, from, to, peak, len, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g).connect(master); o.start(at); o.stop(at + len + .02);
}
export function feel(kind) {
  const now = performance.now(); if (now - (last[kind] ?? -1e9) < gap[kind]) return; last[kind] = now;
  try {
    if (matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(buzz[kind]);
    if (!on || !audio()) return; if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + .002;
    if (kind === 'tick') click(t, 3400, .2, .012);
    if (kind === 'tap') { click(t, 2600, .12, .01); blip(t, 1500, 1100, .035, .03); }
    if (kind === 'snap') { click(t, 1800, .18, .016); blip(t, 420, 300, .06, .05, 'triangle'); }
    if (kind === 'pop') blip(t, 520, 820, .05, .07);
  } catch {}
}
export function soundButton(b) {
  const show = () => { b.dataset.sound = on ? 'on' : 'off'; b.ariaLabel = on ? 'Turn sound off' : 'Turn sound on'; };
  b.onclick = () => { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {} show(); feel('tap'); }; show();
}
