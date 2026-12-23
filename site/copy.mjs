// Copy buttons: each copies its data-copy, or the code beside it.
for (const b of document.querySelectorAll('.cmd, .code button, .ask button')) { let t; b.onclick = async () => { await navigator.clipboard.writeText(b.dataset.copy ?? b.closest('.code').querySelector('pre').textContent); b.dataset.done = ''; clearTimeout(t); t = setTimeout(() => delete b.dataset.done, 1400); }; }

// The agent buttons open the app with a prompt typed in, and copy the same prompt in case the app doesn't open.
const ask = (id) => `Run "npx skills add Clinton-Fola/voynich-plants -a ${id} -y", then use the draw-voynich-plants skill to draw a hibiscus in the Voynich style.`;
const LINK = {
  'claude-code': (q) => `claude-cli://open?q=${q}`,
  codex: (q) => `codex://new?prompt=${q}`,
  cursor: (q) => `cursor://anysphere.cursor-deeplink/prompt?text=${q}`,
  'github-copilot': (q) => `ghapp://session/new?mode=interactive&prompt=${q}`,
};
const say = document.querySelector('#said'), idle = say?.textContent;
for (const a of document.querySelectorAll('.agents a')) {
  const id = a.dataset.agent, name = a.ariaLabel; let t; a.href = LINK[id](encodeURIComponent(ask(id)));
  a.onpointerenter = a.onfocus = () => { say.textContent = name; }; a.onpointerleave = a.onblur = () => { if (!t) say.textContent = idle; };
  a.addEventListener('click', () => { navigator.clipboard.writeText(ask(id)).then(() => { say.textContent = `Prompt copied. If ${name.replace('Open in ', '')} doesn’t open, paste it in.`; clearTimeout(t); t = setTimeout(() => { t = 0; say.textContent = idle; }, 6000); }, () => {}); });
}
