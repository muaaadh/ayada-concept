/* villas page */
import './site.js';
import { motion } from './site.js';

/* Finder: pill filters over the index of eleven ------------------------------ */
const TESTS = {
  all: () => true,
  water: (c) => c.dataset.wake === 'water',
  beach: (c) => c.dataset.wake === 'beach',
  garden: (c) => c.dataset.wake === 'garden',
  two: (c) => c.dataset.beds === '2',
  family: (c) => c.dataset.family === 'true',
};

function initFinder(section) {
  if (!section) return;
  const chips = [...section.querySelectorAll('[data-filter]')];
  const list = section.querySelector('.villas-index');
  const status = section.querySelector('[data-villas-status]');
  if (!chips.length || !list) return;
  const cards = [...list.children];
  const total = cards.length;
  let current = 'all';

  const settle = (c) => {
    // finish any card still leaving from an earlier choice
    if (c.dataset.leaving) {
      delete c.dataset.leaving;
      c.hidden = true;
      c.inert = false;
      c.removeAttribute('aria-hidden');
      c.style.position = c.style.left = c.style.top = c.style.width = c.style.height = '';
    }
  };

  function apply(filter, { animate = true } = {}) {
    if (!TESTS[filter]) filter = 'all';
    current = filter;
    chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    const label = chips.find((b) => b.dataset.filter === filter)?.firstChild?.textContent.trim() || '';
    const match = cards.map((c) => TESTS[filter](c));
    const n = match.filter(Boolean).length;
    if (status) status.textContent = filter === 'all' ? `Showing all ${total}` : `${n} of ${total}, ${label.toLowerCase()}`;

    const gsap = motion.gsap;
    if (!animate || motion.reduced || !gsap) {
      cards.forEach((c, i) => { settle(c); gsap?.set(c, { clearProps: 'transform,opacity,clipPath' }); c.hidden = !match[i]; });
      return;
    }

    // First: where everything is now (mid-flight positions included)
    const first = new Map();
    cards.forEach((c) => { if (!c.hidden && !c.dataset.leaving) first.set(c, c.getBoundingClientRect()); });
    const listBox = list.getBoundingClientRect();
    gsap.killTweensOf(cards);
    cards.forEach((c) => { settle(c); gsap.set(c, { clearProps: 'transform,opacity,clipPath' }); });

    const leaving = cards.filter((c, i) => first.has(c) && !match[i]);
    const entering = cards.filter((c, i) => c.hidden && match[i]);
    const staying = cards.filter((c, i) => first.has(c) && match[i]);

    // leaving cards step out of the flow where they stand, then fade
    leaving.forEach((c) => {
      const r = first.get(c);
      c.dataset.leaving = '1';
      c.inert = true;
      c.setAttribute('aria-hidden', 'true');
      Object.assign(c.style, { position: 'absolute', left: `${r.left - listBox.left}px`, top: `${r.top - listBox.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    });
    entering.forEach((c) => { c.hidden = false; });

    // Last, Invert, Play
    staying.forEach((c) => {
      const a = first.get(c);
      const b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      gsap.fromTo(c, { x: dx, y: dy }, { x: 0, y: 0, duration: motion.DUR, ease: motion.ease, clearProps: 'transform' });
    });
    leaving.forEach((c) => {
      gsap.to(c, { opacity: 0, duration: motion.DUR_S, ease: motion.ease, onComplete: () => settle(c) });
    });
    entering.forEach((c, i) => {
      gsap.fromTo(c,
        { opacity: 0, clipPath: 'inset(8% 6% 8% 6% round 32px)' },
        { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: motion.DUR, ease: motion.ease, delay: 0.12 + i * 0.05, clearProps: 'opacity,clipPath' });
    });
    gsap.delayedCall(motion.DUR + 0.2, () => motion.ScrollTrigger?.refresh());
  }

  chips.forEach((chip) => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    apply(f === current && f !== 'all' ? 'all' : f);
  }));

  // arrow keys move along the row of chips
  section.querySelector('.villas-chips')?.addEventListener('keydown', (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: 'first', End: 'last' };
    if (!(e.key in keys)) return;
    const i = chips.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    const k = keys[e.key];
    const next = k === 'first' ? 0 : k === 'last' ? chips.length - 1 : (i + k + chips.length) % chips.length;
    chips[next].focus();
  });

  // deep link: villas.html?show=water#all
  const show = new URLSearchParams(location.search).get('show');
  if (show && TESTS[show]) apply(show, { animate: false });
}

/* Jump to a villa: a small pill, bottom left, desktop only ------------------ */
function initJump() {
  const nav = document.querySelector('[data-villas-jump]');
  if (!nav || !('IntersectionObserver' in window)) return;
  const toggle = nav.querySelector('.villas-jump__toggle');
  const noEl = nav.querySelector('[data-jump-no]');
  const nameEl = nav.querySelector('[data-jump-name]');
  const links = [...nav.querySelectorAll('[data-jump-link]')];
  const back = nav.querySelector('.villas-jump__back');
  const sections = [...document.querySelectorAll('.villas-villa[id]')];
  const finder = document.getElementById('finder');
  const end = document.querySelector('.villas-end');
  const footer = document.querySelector('.site-footer');
  let current = null, inFinder = true, nearFooter = false, dialogOpen = false;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  const update = () => {
    const show = !!current && !inFinder && !nearFooter && !dialogOpen;
    if (!show && nav.contains(document.activeElement)) toggle.blur();
    if (!show) setOpen(false);
    nav.classList.toggle('is-shown', show);
    nav.inert = !show;
  };
  const setCurrent = (sec) => {
    if (sec === current) return;
    current = sec;
    const i = sections.indexOf(sec);
    noEl.textContent = String(i + 1).padStart(2, '0');
    nameEl.textContent = sec.querySelector('h2')?.textContent || '';
    links.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  };

  // a thin band across the middle of the screen decides where we are
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.target === finder) inFinder = en.isIntersecting;
      else if (en.isIntersecting && sections.includes(en.target)) setCurrent(en.target);
    });
    update();
  }, { rootMargin: '-48% 0px -48% 0px' });
  sections.forEach((s) => io.observe(s));
  if (finder) io.observe(finder);

  // step aside for the closing note and the footer
  const tail = [end, footer].filter(Boolean);
  const seen = new Set();
  const io2 = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
    nearFooter = seen.size > 0;
    update();
  }, { rootMargin: '0px 0px -20% 0px' });
  tail.forEach((el) => io2.observe(el));
  document.addEventListener('dialogs:change', (e) => { dialogOpen = !!e.detail?.open; update(); });

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setOpen(open);
    if (open) (links.find((a) => a.hasAttribute('aria-current')) || links[0])?.focus({ preventScroll: true });
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('[data-jump-link], .villas-jump__back')) setOpen(false);
  });
  nav.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      e.preventDefault();
      setOpen(false);
      toggle.focus();
      return;
    }
    const items = [...links, back];
    const i = items.indexOf(document.activeElement);
    if (i === -1) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? Math.min(i + 1, items.length - 1) : Math.max(i - 1, 0);
      items[next].focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      items[e.key === 'Home' ? 0 : items.length - 1].focus();
    }
  });
  nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) setOpen(false); });
  document.addEventListener('pointerdown', (e) => { if (nav.classList.contains('is-open') && !nav.contains(e.target)) setOpen(false); });
  update();
}

initFinder(document.querySelector('[data-section="finder"]'));
initJump();
