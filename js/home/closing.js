/* Home 12. Closing: glimpses, Get inspired, the Ayada app.
   Static and complete without JavaScript. site.js wires the glimpses rail
   (drag to scroll) and opens its photos through their rounded masks.
   This module only
   - brings a keyboard-focused glimpse fully into view (browsers leave a half-hidden one where it is),
   - drops the grab cursor when the rail has nothing to scroll. */
import { motion } from '../site.js';

export function init(section) {
  if (!section) return;
  const rail = section.querySelector('#closing-glimpses');
  if (!rail) return;

  const update = () => rail.classList.toggle('closing-rail--still', rail.scrollWidth - rail.clientWidth <= 2);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(rail);
  else window.addEventListener('resize', update);
  update();

  rail.addEventListener('focusin', (e) => revealItem(rail, e.target.closest('.closing-glimpse')));
}

/* Scroll so the item sits whole inside the visible part of the rail, landing on a snap point. */
function revealItem(rail, item) {
  if (!item) return;
  const r = rail.getBoundingClientRect();
  const i = item.getBoundingClientRect();
  const left = Math.max(r.left, 0) + 4;
  const right = Math.min(r.right, document.documentElement.clientWidth) - 12;
  if (i.left >= left && i.right <= right) return;
  const first = rail.firstElementChild;
  const max = rail.scrollWidth - rail.clientWidth;
  const target = Math.min(max, Math.max(0, item.offsetLeft - first.offsetLeft));
  rail.scrollTo({ left: target, behavior: motion.reduced ? 'auto' : 'smooth' });
}
