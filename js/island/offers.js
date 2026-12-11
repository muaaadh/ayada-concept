/* Island page, offers: a rail of five image cards (site.js wires the drag and the
   prev/next buttons). Here: the slim progress bar, disabled arrows at either end, and
   arriving at #offer-<id> (from the home page, the menu or search) brings that card into
   the rail's view and gives it a soft wash for a moment. "Apply to booking" is declarative. */
import { motion } from '../site.js';

export function init(section) {
  const rail = section.querySelector('#offers-rail');
  if (!rail) return;
  const cards = [...rail.querySelectorAll('.offers-card[id^="offer-"]')];
  const bar = section.querySelector('[data-offers-progress]');
  const prev = section.querySelector('[data-rail-prev]');
  const next = section.querySelector('[data-rail-next]');

  // progress and arrows follow the rail
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = rail.scrollWidth - rail.clientWidth;
    const share = rail.scrollWidth ? rail.clientWidth / rail.scrollWidth : 1;
    const at = max > 0 ? rail.scrollLeft / max : 0;
    if (bar) {
      bar.style.width = `${Math.max(share, 0.08) * 100}%`;
      bar.style.transform = `translateX(${at * (1 / Math.max(share, 0.08) - 1) * 100}%)`;
    }
    if (prev) prev.disabled = rail.scrollLeft <= 2;
    if (next) next.disabled = rail.scrollLeft >= max - 2;
    section.querySelector('.offers-nav')?.toggleAttribute('hidden', max <= 2);
    section.querySelector('.offers-progress')?.toggleAttribute('hidden', max <= 2);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  rail.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (bar) bar.style.transition = motion.reduced ? 'none' : 'transform 120ms linear';
  update();

  // keep focus inside the rail visible: a focused card's link scrolls it into view
  rail.addEventListener('focusin', (e) => {
    const card = e.target.closest('.offers-rail__item');
    if (!card) return;
    const r = card.getBoundingClientRect(), rr = rail.getBoundingClientRect();
    if (r.left < rr.left || r.right > rr.right) bringIntoRail(card.querySelector('.offers-card'), true);
  });

  const bringIntoRail = (card, smooth) => {
    const pad = parseFloat(getComputedStyle(rail).scrollPaddingLeft) || 0;
    const left = card.closest('.offers-rail__item').offsetLeft - pad;
    rail.scrollTo({ left: Math.max(0, left), behavior: smooth && !motion.reduced ? 'smooth' : 'auto' });
  };

  let timer = 0;
  const mark = (hash, smooth = true) => {
    const card = cards.find((c) => `#${c.id}` === hash);
    cards.forEach((c) => c.classList.toggle('is-target', c === card));
    clearTimeout(timer);
    if (!card) return;
    bringIntoRail(card, smooth);
    timer = setTimeout(() => card.classList.remove('is-target'), motion.reduced ? 2600 : 3200);
  };
  mark(location.hash, false);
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
