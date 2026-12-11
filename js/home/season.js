/* Home 11. This season: Festive 2026–27 and the five offers.
   The markup is complete without JavaScript. This module only
   - keeps the rail's round buttons honest (dimmed at either end, hidden when nothing scrolls),
   - brings a keyboard-focused offer card fully into view (browsers leave a half-hidden one where it is),
   - marks the offer the booking panel is carrying ("booking:change" contract). */
import { motion } from '../site.js';

const TICK = '<svg class="season-apply__tick" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';

export function init(section) {
  if (!section) return;
  const rail = section.querySelector('#season-offers');
  const nav = section.querySelector('[data-season-nav]');
  if (rail && nav) wireNav(rail, nav);
  if (rail) rail.addEventListener('focusin', (e) => revealItem(rail, e.target.closest('.season-offer')));
  wireApplied(section);
}

/* Scroll so the card sits whole inside the visible part of the rail, landing on a snap point. */
function revealItem(rail, item) {
  if (!item) return;
  const r = rail.getBoundingClientRect();
  const i = item.getBoundingClientRect();
  const viewW = document.documentElement.clientWidth;
  if (i.left >= Math.max(r.left, 0) && i.right <= Math.min(r.right, viewW)) return;
  const first = rail.firstElementChild;
  const max = rail.scrollWidth - rail.clientWidth;
  const target = Math.min(max, Math.max(0, item.offsetLeft - first.offsetLeft));
  rail.scrollTo({ left: target, behavior: motion.reduced ? 'auto' : 'smooth' });
}

function wireNav(rail, nav) {
  const prev = nav.querySelector('[data-rail-prev]');
  const next = nav.querySelector('[data-rail-next]');
  let frame = 0;
  const update = () => {
    frame = 0;
    const max = rail.scrollWidth - rail.clientWidth;
    nav.hidden = max <= 2;
    rail.classList.toggle('season-rail--still', max <= 2);
    // aria-disabled, not disabled: a focused button must not lose focus at the end of the rail
    prev.setAttribute('aria-disabled', String(rail.scrollLeft <= 2));
    next.setAttribute('aria-disabled', String(rail.scrollLeft >= max - 2));
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  rail.addEventListener('scroll', queue, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(rail);
  else window.addEventListener('resize', queue);
  update();
}

function wireApplied(section) {
  const pills = [...section.querySelectorAll('.season-apply[data-offer]')];
  if (!pills.length) return;
  const apply = (id) => {
    pills.forEach((pill) => {
      const on = !!id && pill.dataset.offer === id;
      if (pill.classList.contains('is-applied') === on) return;
      pill.classList.toggle('is-applied', on);
      const text = pill.querySelector('.season-apply__text');
      if (!text) return;
      text.textContent = on ? 'Applied to booking' : 'Apply to booking';
      pill.querySelector('.season-apply__tick')?.remove();
      if (on) text.insertAdjacentHTML('beforebegin', TICK);
    });
  };
  document.addEventListener('booking:change', (e) => apply(e.detail?.offer || null));
  // openBooking({ offer }) sets the offer without a booking:change, so also read the
  // panel's state whenever a dialog opens or closes (same module instance as site.js uses).
  document.addEventListener('dialogs:change', () => {
    import('../booking.js')
      .then((m) => { if (typeof m.getBookingState === 'function') apply(m.getBookingState()?.offer || null); })
      .catch(() => {});
  });
}
