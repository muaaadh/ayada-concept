/* Island days: sticky pill sub-nav that follows the reader.
   aria-current marks the activity crossing a thin band near the top of the
   viewport (IntersectionObserver), and the active pill is kept in view. */
import { motion, scrollToTarget, initRail } from '../site.js';

// The reading line, in px from the top of the viewport: just below the nav,
// whether the header is showing (nav bottom ~130px) or not (~66px).
const LINE = 180;

export function init(section) {
  const nav = section.querySelector('[data-activities-nav]');
  if (!nav) return;
  const track = nav.querySelector('.activities-nav__track');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const items = links.map((a) => section.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!items.length) return;
  const linkFor = new Map(items.map((el, i) => [el, links[i]]));

  // mouse drag on the track when it overflows (touch and trackpads scroll natively)
  initRail(track);

  let current = null;
  let lockUntil = 0;

  const centreInTrack = (link, smooth) => {
    if (track.scrollWidth <= track.clientWidth + 1) return;
    const left = link.offsetLeft - (track.clientWidth - link.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: smooth && !motion.reduced ? 'smooth' : 'auto' });
  };

  const setCurrent = (item, smooth = true) => {
    if (!item || item === current) return;
    current = item;
    links.forEach((a) => a.removeAttribute('aria-current'));
    const link = linkFor.get(item);
    link.setAttribute('aria-current', 'true');
    // keep the pill in view without moving the page, unless a pill has focus
    if (!track.contains(document.activeElement) || document.activeElement === link) centreInTrack(link, smooth);
  };

  // Which items span the reading line? Of those, the one whose top is lowest
  // is the one just arrived at.
  const spanning = new Set();
  const clear = () => { current = null; links.forEach((a) => a.removeAttribute('aria-current')); };
  const pick = () => {
    if (Date.now() < lockUntil) return;
    let best = null; let bestTop = -Infinity;
    if (spanning.size) {
      spanning.forEach((el) => {
        const top = el.getBoundingClientRect().top;
        if (top > bestTop) { bestTop = top; best = el; }
      });
    } else {
      // between items: the last one whose top has passed the line
      items.forEach((el) => {
        const top = el.getBoundingClientRect().top;
        if (top <= LINE && top > bestTop) { bestTop = top; best = el; }
      });
    }
    if (best) setCurrent(best); else if (current) clear();
  };
  // a 2px band at the line; rebuilt when the viewport height changes
  let io = null; let builtFor = 0;
  const build = () => {
    const h = window.innerHeight;
    if (h === builtFor) return;
    builtFor = h;
    io?.disconnect();
    spanning.clear();
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? spanning.add(en.target) : spanning.delete(en.target)));
      pick();
    }, { rootMargin: `-${LINE}px 0px -${Math.max(0, h - LINE - 2)}px 0px`, threshold: 0 });
    items.forEach((el) => io.observe(el));
  };
  build();
  let resizeT = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(build, 200); }, { passive: true });

  // Clicks: glide to the item, leaving room for the header and the nav itself
  nav.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const target = section.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const goingUp = target.getBoundingClientRect().top < 0;
    const navH = track.offsetHeight;
    // going up, the header returns and the nav sits under it; going down, both rise
    const want = (goingUp ? 76 : 12) + navH + 20;
    // Lenis already subtracts scroll-margin-top and the root scroll-padding-top
    const margin = motion.lenis
      ? (parseFloat(getComputedStyle(target).scrollMarginTop) || 0) + (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
      : 0;
    const offset = margin - want;
    setCurrent(target);
    lockUntil = Date.now() + (motion.reduced ? 120 : 1500);
    history.pushState(null, '', a.getAttribute('href'));
    scrollToTarget(target, { offset });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    setTimeout(pick, motion.reduced ? 140 : 1520);
  });

  // Arrow keys, Home and End move between pills
  nav.addEventListener('keydown', (e) => {
    const i = links.indexOf(document.activeElement);
    if (i === -1) return;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = links[Math.min(i + 1, links.length - 1)];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = links[Math.max(i - 1, 0)];
    else if (e.key === 'Home') next = links[0];
    else if (e.key === 'End') next = links[links.length - 1];
    if (!next) return;
    e.preventDefault();
    next.focus();
  });
  // a focused pill is always fully visible inside the track
  nav.addEventListener('focusin', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const l = a.offsetLeft; const r = l + a.offsetWidth;
    if (l < track.scrollLeft || r > track.scrollLeft + track.clientWidth) centreInTrack(a, true);
  });

  // a hash on arrival (from the menu on another page) lights its pill straight away
  const fromHash = location.hash && items.find((el) => `#${el.id}` === location.hash);
  if (fromHash) setCurrent(fromHash, false);
}
