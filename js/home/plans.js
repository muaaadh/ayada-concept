/* Home 5: Crystal or Diamond.
   A pill tablist raises one plan card and opens its three lines; the other
   rests lower, folded to its name and links. Side by side the cards glide to
   their new heights; stacked, the raised card moves to the top. */
import { motion } from '../site.js';

export function init(section) {
  if (!section) return;
  const tabs = [...section.querySelectorAll('[data-plan-tab]')];
  const wrap = section.querySelector('[data-plans-cards]');
  const cards = Object.fromEntries([...section.querySelectorAll('[data-plan-card]')].map((c) => [c.dataset.planCard, c]));
  if (!tabs.length || !wrap) return;
  const panels = {};

  // the lines become tab panels here, so the no-JS page stays two plain cards
  tabs.forEach((t) => {
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    if (!panel) return;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', t.id);
    panel.tabIndex = 0;
    panels[t.dataset.planTab] = panel;
  });

  const stacked = window.matchMedia('(max-width: 819px)');
  const animated = () => !motion.reduced && !!motion.gsap;
  let current = null;

  // keep the row as tall as the taller open card, so nothing below moves
  const settleRow = () => {
    if (stacked.matches) { wrap.style.minHeight = ''; return; }
    const hidden = Object.values(panels).filter((p) => p.hidden);
    hidden.forEach((p) => { p.hidden = false; });
    Object.values(cards).forEach((c) => c.classList.remove('is-receded'));
    const tallest = Math.max(...Object.values(cards).map((c) => c.offsetHeight));
    hidden.forEach((p) => { p.hidden = true; });
    Object.entries(cards).forEach(([k, c]) => c.classList.toggle('is-receded', k !== current));
    wrap.style.minHeight = `${tallest}px`;
  };

  const select = (id, { focus = false, animate = true } = {}) => {
    if (!cards[id] || id === current) { if (focus) tabs.find((t) => t.dataset.planTab === id)?.focus(); return; }
    const first = current === null;
    const glide = animate && !first && animated();
    const list = Object.values(cards);
    const tops = glide ? list.map((c) => c.getBoundingClientRect().top) : null;
    const heights = glide ? list.map((c) => c.offsetHeight) : null;

    current = id;
    tabs.forEach((t) => {
      const on = t.dataset.planTab === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    Object.entries(cards).forEach(([key, card]) => {
      const on = key === id;
      card.classList.toggle('is-raised', on);
      card.classList.toggle('is-receded', !on);
      if (panels[key]) panels[key].classList.toggle('is-quiet', !on);
    });

    if (glide) {
      const { gsap } = motion;
      list.forEach((c, i) => {
        if (stacked.matches) {
          // stacked: the raised card travels to the top of the pile
          const dy = tops[i] - c.getBoundingClientRect().top;
          if (Math.abs(dy) > 1) gsap.fromTo(c, { y: dy }, { y: 0, duration: motion.DUR, ease: motion.ease, clearProps: 'transform' });
        } else {
          // side by side: each card eases to its new height (the bottom edge stays put)
          const h = c.offsetHeight;
          if (Math.abs(h - heights[i]) > 1) gsap.fromTo(c, { height: heights[i] }, { height: h, duration: motion.DUR, ease: motion.ease, clearProps: 'height' });
        }
      });
    }
    if (!first && stacked.matches && window.ScrollTrigger) requestAnimationFrame(() => window.ScrollTrigger.refresh());
  };

  tabs.forEach((t) => t.addEventListener('click', () => select(t.dataset.planTab)));
  section.querySelector('[data-plans-toggle]')?.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    select(tabs[next].dataset.planTab, { focus: true });
  });

  // a pointer on the folded card opens it too (its links still work as links)
  Object.entries(cards).forEach(([key, card]) => card.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    select(key);
  }));

  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.dataset.planTab || tabs[0].dataset.planTab, { animate: false });
  settleRow();

  let raf = 0;
  const onResize = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(settleRow); };
  window.addEventListener('resize', onResize);
  stacked.addEventListener?.('change', onResize);
  document.fonts?.ready.then(settleRow);
}
