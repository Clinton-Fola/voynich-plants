// Turn a web page into a PNG with whichever Chrome-like browser is on this computer. No dependencies.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const home = os.homedir(), env = process.env;
const NAMES = {
  darwin: ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser', 'Google Chrome Canary'].flatMap((n) => ['/Applications', home + '/Applications'].map((d) => `${d}/${n}.app/Contents/MacOS/${n}`)),
  win32: [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((d) => ['Google\\Chrome', 'Microsoft\\Edge', 'Chromium', 'BraveSoftware\\Brave-Browser'].map((n) => `${d}\\${n}\\Application\\${n.includes('Edge') ? 'msedge' : n.includes('Brave') ? 'brave' : 'chrome'}.exe`)),
  linux: (env.PATH ?? '').split(':').flatMap((d) => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].map((n) => path.join(d, n))),
};
// browsers that Playwright or Puppeteer have already downloaded
function cached() {
  const roots = [env.PLAYWRIGHT_BROWSERS_PATH, home + '/Library/Caches/ms-playwright', home + '/.cache/ms-playwright', (env.LOCALAPPDATA ?? home) + '/ms-playwright', home + '/.cache/puppeteer'].filter((d) => d && fs.existsSync(d)), hits = [];
  const walk = (d, n) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (n < 6) walk(p, n + 1); } else if (/^(chrome|chrome-headless-shell|headless_shell|Chromium|Google Chrome for Testing)(\.exe)?$/.test(f.name)) hits.push(p); } };
  for (const r of roots) try { walk(r, 0); } catch {}
  return hits;
}
export const findBrowser = () => [env.CHROME_PATH, ...(NAMES[process.platform] ?? NAMES.linux)].find((p) => p && fs.existsSync(p)) ?? cached()[0];

export async function png(html, out, w, h, { scale = 1, clear = false } = {}) {
  const exe = findBrowser(); if (!exe) return false;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'voynich-')), page = path.join(dir, 'p.html'); fs.writeFileSync(page, html);
  const kid = spawn(exe, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--mute-audio', `--user-data-dir=${dir}/u`, ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  let id = 0, buf = '', dead; const wait = new Map(), on = new Map(), gone = new Promise((r) => kid.once('exit', r));
  const fail = (e) => { dead = e; for (const { no } of wait.values()) no(e); wait.clear(); };
  kid.once('error', fail); kid.once('exit', () => fail(new Error('the browser closed early'))); kid.stdio[3].on('error', () => {});
  kid.stdio[4].on('data', (b) => { buf += b; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); const p = wait.get(m.id); if (p) { wait.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); } else on.get(m.method)?.(m.params); } });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { if (dead) return no(dead); wait.set(++id, { ok, no }); kid.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0'); });
  const timer = setTimeout(() => { fail(new Error('the browser took longer than 90 seconds')); kid.kill('SIGKILL'); }, 90000);
  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, s); await send('Emulation.setDeviceMetricsOverride', { width: Math.ceil(w), height: Math.ceil(h), deviceScaleFactor: scale, mobile: false }, s);
    if (clear) await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }, s);
    const loaded = new Promise((r) => on.set('Page.loadEventFired', r)); await send('Page.navigate', { url: 'file://' + (process.platform === 'win32' ? '/' : '') + page.replaceAll('\\', '/') }, s); await loaded;
    const { data } = await send('Page.captureScreenshot', { format: 'png' }, s); fs.writeFileSync(out, Buffer.from(data, 'base64'));
  } finally { clearTimeout(timer); kid.kill(); await Promise.race([gone, new Promise((r) => setTimeout(r, 3000))]); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} }
  return true;
}
