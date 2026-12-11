/* Island page, offers. "Apply to booking" is declarative (data-booking-open, handled in site.js).
   Here: arriving at #offer-<id> (from the home rail, the menu or search) gives that offer
   a soft rounded wash for a moment, so the eye lands on the right one. */
import { motion } from '../site.js';

export function init(section) {
  const rows = [...section.querySelectorAll('.offers-row[id^="offer-"]')];
  if (!rows.length) return;
  let timer = 0;
  const mark = (hash) => {
    const row = rows.find((r) => `#${r.id}` === hash);
    rows.forEach((r) => r.classList.toggle('is-target', r === row));
    clearTimeout(timer);
    if (row) timer = setTimeout(() => row.classList.remove('is-target'), motion.reduced ? 2600 : 3200);
  };
  mark(location.hash);
  window.addEventListener('hashchange', () => mark(location.hash));
  window.addEventListener('popstate', () => mark(location.hash));
  // site.js glides same-page anchors with pushState, which fires no hashchange
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#offer-"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname === location.pathname) setTimeout(() => mark(url.hash), 0);
  });
}
