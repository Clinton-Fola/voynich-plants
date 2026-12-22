// The header slides away when you scroll down and comes back when you scroll up.
const nav = document.querySelector('nav'); let last = scrollY;
const move = () => {
  const y = Math.max(0, scrollY); nav.toggleAttribute('data-stuck', y > 8);
  if (Math.abs(y - last) < 6 && y > 8) return;
  nav.toggleAttribute('data-away', y > last && y > 72); last = y;
};
addEventListener('scroll', move, { passive: true }); move();
nav.addEventListener('focusin', () => nav.removeAttribute('data-away'));
