/* Ayada Maldives: Villas & Suites page.
   A slim sticky filter bar over the eleven villa features. Deep links:
   villas.html?show=water#all (water | beach | garden | two | family). */
import { motion, scrollToTarget, observeReveals } from './site.js';

const TESTS = {
  all: () => true,
  water: (el) => el.dataset.wake === 'water',
  beach: (el) => el.dataset.wake === 'beach',
  garden: (el) => el.dataset.wake === 'garden',
  two: (el) => el.dataset.beds === '2',
  family: (el) => el.dataset.family === 'true',
};

function initFilter() {
  const bar = document.querySelector('[data-filter-bar]');
  const list = document.getElementById('all');
  if (!bar || !list) return;
  const tabs = bar.querySelector('.villas-filter__tabs');
  const buttons = [...bar.querySelectorAll('[data-filter]')];
  const items = [...list.querySelectorAll('[data-villa-feature]')];
  const status = bar.querySelector('[data-villas-status]');
  const sentinel = document.querySelector('[data-filter-sentinel]');
  const label = (f) => buttons.find((b) => b.dataset.filter === f)?.textContent.trim() || '';
  let current = 'all';

  /* stuck or not: drives the shadow, and lets the bar rise with the header */
  let ticking = false;
  const checkStuck = () => {
    ticking = false;
    const top = parseFloat(getComputedStyle(bar).top) || 0;
    bar.classList.toggle('is-stuck', sentinel.getBoundingClientRect().top < top);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(checkStuck); } };
  if (motion.lenis) motion.lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  checkStuck();

  /* photos keep alternating left and right among the villas shown */
  const restripe = () => {
    let n = 0;
    items.forEach((el) => { if (!el.hidden) { el.dataset.side = n % 2 ? 'right' : 'left'; n += 1; } });
  };

  const centreTab = (btn) => {
    if (!btn || tabs.scrollWidth <= tabs.clientWidth) return;
    const left = btn.offsetLeft - (tabs.clientWidth - btn.offsetWidth) / 2;
    tabs.scrollTo({ left, behavior: motion.reduced ? 'auto' : 'smooth' });
  };

  function apply(filter, { animate = true } = {}) {
    if (!TESTS[filter]) filter = 'all';
    current = filter;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    // already inside the list: go back to its start first (it does not move), then change what
    // it holds, so smooth scroll never works from a position the shorter page no longer has
    if (animate && list.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) scrollToTarget(list, { immediate: true });
    const shown = items.filter((el) => TESTS[filter](el));
    items.forEach((el) => { el.hidden = !shown.includes(el); });
    restripe();
    status.textContent = filter === 'all'
      ? `Showing all ${items.length} villas and suites`
      : `Showing ${shown.length} of ${items.length}: ${label(filter).toLowerCase()}`;
    centreTab(buttons.find((b) => b.dataset.filter === filter));

    const u = new URL(location.href);
    if (filter === 'all') u.searchParams.delete('show'); else u.searchParams.set('show', filter);
    history.replaceState(history.state, '', u);

    if (animate) {
      if (!motion.reduced) {
        shown.forEach((el) => el.querySelectorAll('[data-reveal]').forEach((m) => m.classList.remove('is-revealed')));
        requestAnimationFrame(() => observeReveals(list));
        const gsap = motion.gsap;
        if (gsap) {
          const texts = shown.map((el) => el.querySelector('.villas-feature__text'));
          gsap.killTweensOf(texts);
          gsap.fromTo(texts, { opacity: 0 }, { opacity: 1, duration: motion.DUR, ease: motion.ease, stagger: 0.08, clearProps: 'opacity' });
        }
      }
    }
    motion.ScrollTrigger?.refresh();
    onScroll();
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    apply(f === current && f !== 'all' ? 'all' : f);
  }));

  // arrow keys move along the bar
  tabs.addEventListener('keydown', (e) => {
    const keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };
    if (!(e.key in keys)) return;
    const i = buttons.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    const k = keys[e.key];
    const next = k === 'first' ? 0 : k === 'last' ? buttons.length - 1 : (i + k + buttons.length) % buttons.length;
    buttons[next].focus();
    centreTab(buttons[next]);
  });

  // deep link: ?show=water#all
  const show = new URLSearchParams(location.search).get('show');
  if (show && TESTS[show] && show !== 'all') {
    apply(show, { animate: false });
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target && target.hidden) apply('all', { animate: false });
    if (target) requestAnimationFrame(() => scrollToTarget(target, { immediate: true }));
  }
}

initFilter();
