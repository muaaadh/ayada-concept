/* Island page, activities: nine static photo cards (the hover zoom and reveals are CSS
   and site.js). Arriving at one by its anchor (island.html#diving, from the menu or search)
   gives that card a soft wash for a moment, so the eye lands on the right one. */
import { motion } from '../site.js';

export function init(section) {
  const cards = [...section.querySelectorAll('.activities-card[id]')];
  if (!cards.length) return;
  let timer = 0;
  const mark = (hash) => {
    const card = cards.find((c) => `#${c.id}` === hash);
    cards.forEach((c) => c.classList.toggle('is-target', c === card));
    clearTimeout(timer);
    if (card) timer = setTimeout(() => card.classList.remove('is-target'), motion.reduced ? 2600 : 3200);
  };
  mark(location.hash);
  window.addEventListener('hashchange', () => mark(location.hash));
  window.addEventListener('popstate', () => mark(location.hash));
  // site.js glides same-page anchors with pushState, which fires no hashchange
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname === location.pathname && cards.some((c) => `#${c.id}` === url.hash)) setTimeout(() => mark(url.hash), 0);
  });
}
