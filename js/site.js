/* Ayada Maldives, concept by Dheemi Studio.
   site.js: shared runtime for every page.
   Motion (Lenis + GSAP ScrollTrigger), dialogs, menu, search, reveals, rails,
   demo forms, image fallbacks and the booking-panel trigger. */

const root = document.documentElement;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const LenisCtor = window.Lenis;

/* One easing curve everywhere: cubic-bezier(.2,.75,.2,1) ------------------ */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(t) - x;
      if (Math.abs(err) < 1e-6) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-6) break;
      if (x > v) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export const motion = {
  reduced: reducedQuery.matches,
  gsap,
  ScrollTrigger,
  lenis: null,
  ease: bezier(0.2, 0.75, 0.2, 1),
  EASE_CSS: 'cubic-bezier(.2,.75,.2,1)',
  DUR_S: 0.7,
  DUR: 1.0,
  DUR_L: 1.3,
};
if (motion.reduced) root.classList.add('reduced');

if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: motion.ease, duration: motion.DUR });
}

if (!motion.reduced && LenisCtor && gsap && ScrollTrigger) {
  const lenis = new LenisCtor({ lerp: 0.1, smoothWheel: true, autoRaf: false, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  motion.lenis = lenis;
}

/* If the visitor switches reduced motion on mid-visit, stop smooth scroll. */
reducedQuery.addEventListener?.('change', (e) => {
  motion.reduced = e.matches;
  root.classList.toggle('reduced', e.matches);
  if (e.matches && motion.lenis) { motion.lenis.destroy(); motion.lenis = null; }
});

/* Scroll helpers ---------------------------------------------------------- */
/* Without an offset the target lands at its own scroll-margin-top (Lenis reads it
   itself). An explicit offset is added to the element's top as given. */
export function scrollToTarget(target, { offset, immediate = false } = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  if (motion.lenis) {
    motion.lenis.scrollTo(el, { offset: offset ?? 0, immediate, duration: 1.2, easing: motion.ease });
  } else {
    const shift = offset ?? -(parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    const y = el.getBoundingClientRect().top + window.scrollY + shift;
    window.scrollTo({ top: y, behavior: immediate || motion.reduced ? 'auto' : 'smooth' });
  }
}

function currentScrollY() {
  return motion.lenis ? motion.lenis.scroll : window.scrollY;
}

/* Header: quiet at the top, a rounded bar once you scroll, out of the way on the way down */
function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  let last = 0;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = currentScrollY();
    header.classList.toggle('is-scrolled', y > 24);
    const dialogOpen = document.body.classList.contains('has-dialog');
    if (!dialogOpen && !header.contains(document.activeElement)) {
      if (y > 360 && y > last + 6) header.classList.add('is-hidden');
      else if (y < last - 6 || y <= 360) header.classList.remove('is-hidden');
    }
    last = y;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  if (motion.lenis) motion.lenis.on('scroll', onScroll);
  else window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();
}

/* Dialogs: menu, search, sheets, booking. Native <dialog> gives us a focus
   trap, inert page and Esc; we add rounded open/close motion. */
const openDialogs = new Set();

function afterDialogsChange() {
  const any = openDialogs.size > 0;
  document.body.classList.toggle('has-dialog', any);
  if (motion.lenis) (any ? motion.lenis.stop() : motion.lenis.start());
  document.dispatchEvent(new CustomEvent('dialogs:change', { detail: { open: any } }));
}

export function openDialog(dlg, opener) {
  if (!dlg || dlg.open) return;
  dlg._opener = opener || document.activeElement;
  if (!dlg._wired) {
    dlg._wired = true;
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(dlg); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDialog(dlg); });
    dlg.addEventListener('click', (e) => {
      const closer = e.target.closest('[data-dialog-close]');
      if (closer && dlg.contains(closer)) { e.preventDefault(); closeDialog(dlg); }
    });
  }
  dlg.showModal();
  openDialogs.add(dlg);
  afterDialogsChange();
  // two frames so the closed state paints before we animate to open
  requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-open')));
  dlg.dispatchEvent(new CustomEvent('dialog:open'));
}

export function closeDialog(dlg) {
  if (!dlg || !dlg.open || dlg._closing) return;
  dlg._closing = true;
  dlg.classList.remove('is-open');
  const finish = () => {
    if (!dlg._closing) return;
    dlg._closing = false;
    dlg.close();
    openDialogs.delete(dlg);
    afterDialogsChange();
    const opener = dlg._opener;
    if (opener && typeof opener.focus === 'function' && document.contains(opener)) opener.focus({ preventScroll: true });
    dlg.dispatchEvent(new CustomEvent('dialog:close'));
  };
  if (motion.reduced) { finish(); return; }
  const onEnd = (e) => { if (e.target === dlg) { dlg.removeEventListener('transitionend', onEnd); finish(); } };
  dlg.addEventListener('transitionend', onEnd);
  setTimeout(finish, 900);
}

function initDialogTriggers() {
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-dialog-open]');
    if (!opener) return;
    const dlg = document.getElementById(opener.getAttribute('data-dialog-open'));
    if (!dlg) return;
    e.preventDefault();
    openDialog(dlg, opener);
  });
}

/* Menu -------------------------------------------------------------------- */
function initMenu() {
  const menu = document.getElementById('menu');
  if (!menu) return;
  document.querySelectorAll('[data-menu-open]').forEach((btn) => {
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'menu');
    btn.addEventListener('click', (e) => { e.preventDefault(); openDialog(menu, btn); });
    btn.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); openDialog(menu, btn); } });
  });

  // Small screens: sub-lists fold away behind round toggles
  const small = window.matchMedia('(max-width: 759px)');
  const toggles = menu.querySelectorAll('.menu-toggle');
  const setFolded = () => {
    toggles.forEach((t) => {
      const list = document.getElementById(t.getAttribute('aria-controls'));
      if (!list) return;
      if (small.matches) { list.hidden = t.getAttribute('aria-expanded') !== 'true'; }
      else { list.hidden = false; }
    });
  };
  toggles.forEach((t) => t.addEventListener('click', () => {
    const open = t.getAttribute('aria-expanded') === 'true';
    t.setAttribute('aria-expanded', String(!open));
    setFolded();
  }));
  small.addEventListener?.('change', setFolded);
  setFolded();

  // Photo follows the item you hover or focus
  const photo = menu.querySelector('.menu-sheet__photo img');
  if (photo) {
    let current = photo.getAttribute('src');
    const swap = (group) => {
      const src = group?.dataset.photo;
      if (!src || src === current) return;
      current = src;
      const next = new Image();
      next.src = src;
      photo.classList.add('is-leaving');
      const show = () => {
        photo.src = src;
        photo.alt = group.dataset.photoAlt || '';
        photo.removeAttribute('srcset');
        requestAnimationFrame(() => photo.classList.remove('is-leaving'));
      };
      (next.decode ? next.decode() : Promise.resolve()).then(() => setTimeout(show, motion.reduced ? 0 : 180), show);
    };
    menu.querySelectorAll('.menu-group[data-photo]').forEach((g) => {
      g.addEventListener('pointerenter', () => swap(g));
      g.addEventListener('focusin', () => swap(g));
    });
  }

  // Same-page anchors: close, then glide
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname === location.pathname && url.hash) {
      e.preventDefault();
      closeThenScroll(menu, url.hash);
    }
  });
}

/* Close a dialog, then glide to an anchor once smooth scroll is running again */
function closeThenScroll(dlg, hash) {
  dlg.addEventListener('dialog:close', () => requestAnimationFrame(() => {
    const t = document.getElementById(decodeURIComponent(hash.slice(1)));
    history.pushState(null, '', hash);
    if (!t) return;
    scrollToTarget(t);
    t.setAttribute('tabindex', t.getAttribute('tabindex') ?? '-1');
    t.focus({ preventScroll: true, focusVisible: false });
  }), { once: true });
  closeDialog(dlg);
}

/* In-page anchors glide with Lenis */
function initAnchors() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.closest('dialog') || a.hasAttribute('data-dialog-open') || a.hasAttribute('data-booking-open') || a.hasAttribute('data-menu-open')) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, '', url.hash);
    scrollToTarget(target);
    target.setAttribute('tabindex', target.getAttribute('tabindex') ?? '-1');
    target.focus({ preventScroll: true, focusVisible: false });
  });
}

/* Search ------------------------------------------------------------------ */
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let searchIndex = null;
async function loadSearchIndex() {
  if (searchIndex) return searchIndex;
  const res = await fetch(new URL('../data/search.json', import.meta.url));
  const data = await res.json();
  searchIndex = data.map((d) => ({ ...d, _t: norm(d.title), _x: norm([d.title, d.meta, d.text].join(' ')) }));
  return searchIndex;
}

function highlight(title, terms) {
  let out = esc(title);
  terms.forEach((t) => {
    if (t.length < 2) return;
    const re = new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
    out = out.replace(re, '<mark>$1</mark>');
  });
  return out;
}

function runSearch(q) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length || !searchIndex) return [];
  const hits = [];
  for (const d of searchIndex) {
    let score = 0;
    let ok = true;
    for (const t of terms) {
      if (d._t.startsWith(t)) score += 6;
      else if (new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(d._t)) score += 4;
      else if (d._t.includes(t)) score += 3;
      else if (new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(d._x)) score += 2;
      else if (d._x.includes(t)) score += 1;
      else { ok = false; break; }
    }
    if (ok) hits.push({ d, score });
  }
  return hits.sort((a, b) => b.score - a.score).map((h) => h.d);
}

function initSearch() {
  const dlg = document.getElementById('search');
  if (!dlg) return;
  const input = dlg.querySelector('input[type="search"]');
  const results = dlg.querySelector('[data-search-results]');
  const status = dlg.querySelector('[data-search-status]');
  const form = dlg.querySelector('form');

  const render = () => {
    const q = input.value.trim();
    if (!q) {
      results.innerHTML = results.dataset.empty || '';
      status.textContent = '';
      return;
    }
    const hits = runSearch(q);
    status.textContent = hits.length ? `${hits.length} result${hits.length === 1 ? '' : 's'}` : 'No results';
    if (!hits.length) {
      results.innerHTML = `<p class="search-empty">Nothing for “${esc(q)}”. Try a villa, a restaurant or an activity.</p>`;
      return;
    }
    const terms = norm(q).split(/\s+/).filter(Boolean);
    const groups = new Map();
    hits.forEach((h) => { if (!groups.has(h.type)) groups.set(h.type, []); groups.get(h.type).push(h); });
    // groups appear in the order of their best hit, so Enter opens the most relevant result
    const ordered = [...groups.keys()];
    results.innerHTML = ordered.map((type) => `
      <section class="search-group" aria-label="${esc(type)}">
        <h3 class="label search-group__title">${esc(type)}</h3>
        ${groups.get(type).slice(0, 12).map((h) => `
          <a class="search-hit" href="${esc(h.url)}">
            <span class="search-hit__img">${h.img ? `<img src="${esc(h.img)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : ''}</span>
            <span><span class="search-hit__title">${highlight(h.title, terms)}</span><br><span class="search-hit__meta">${esc(h.meta || '')}</span></span>
            <svg class="icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
          </a>`).join('')}
      </section>`).join('');
  };

  if (!results.dataset.empty) results.dataset.empty = results.innerHTML;

  document.querySelectorAll('[data-search-open]').forEach((btn) => btn.addEventListener('click', async (e) => {
    e.preventDefault();
    openDialog(dlg, btn);
    setTimeout(() => input.focus(), motion.reduced ? 0 : 60);
    try { await loadSearchIndex(); render(); } catch (err) { status.textContent = 'Search is unavailable offline.'; }
  }));
  // the menu's own Search button: let the menu close first, then open search
  document.querySelectorAll('[data-menu-search]').forEach((btn) => btn.addEventListener('click', () => {
    const menu = document.getElementById('menu');
    const headerBtn = document.querySelector('.site-header [data-search-open]');
    closeDialog(menu);
    setTimeout(() => headerBtn?.click(), motion.reduced ? 20 : 520);
  }));
  input.addEventListener('input', render);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = results.querySelector('.search-hit');
    if (first) first.click();
  });
  dlg.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-search-term]');
    if (chip) { input.value = chip.dataset.searchTerm; render(); input.focus(); return; }
    const hit = e.target.closest('.search-hit');
    if (hit) {
      const url = new URL(hit.href, location.href);
      if (url.pathname === location.pathname && url.hash) {
        e.preventDefault();
        closeThenScroll(dlg, url.hash);
      }
    }
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = [input, ...results.querySelectorAll('.search-hit')];
    const i = items.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    const next = e.key === 'ArrowDown' ? Math.min(i + 1, items.length - 1) : Math.max(i - 1, 0);
    items[next].focus();
  });
}

/* Booking panel: loaded on first use -------------------------------------- */
let bookingModule = null;
export async function openBooking(opts = {}, opener) {
  if (!bookingModule) bookingModule = await import('./booking.js');
  bookingModule.openBooking(opts, opener);
}
function initBookingTriggers() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-booking-open]');
    if (!t) return;
    e.preventDefault();
    const { step, offer, villa, plan, extra } = t.dataset;
    const host = t.closest('dialog[open]');
    if (host && host.id !== 'booking') {
      // leave the menu or sheet first, then open the panel
      host.addEventListener('dialog:close', () => openBooking({ step, offer, villa, plan, extra }, document.querySelector('[data-menu-open]')), { once: true });
      closeDialog(host);
      return;
    }
    openBooking({ step, offer, villa, plan, extra }, t);
  });
  // warm the module when the browser is idle
  const warm = () => import('./booking.js').then((m) => { bookingModule = m; }).catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 }); else setTimeout(warm, 2500);
}

/* Reserve pill: hides over the footer and behind dialogs ------------------- */
function initReservePill() {
  const pill = document.querySelector('[data-reserve-pill]');
  if (!pill) return;
  let overFooter = false;
  let dialogOpen = false;
  let quiet = false;
  const apply = () => { const hide = overFooter || dialogOpen || quiet; pill.classList.toggle('is-hidden', hide); pill.inert = hide; };
  const footer = document.querySelector('.site-footer');
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { overFooter = entries[0].isIntersecting; apply(); }, { threshold: 0 }).observe(footer);
  }
  document.addEventListener('dialogs:change', (e) => { dialogOpen = e.detail.open; apply(); });
  // sections can ask the pill to step aside (e.g. while the hero booking bar is visible)
  document.addEventListener('reserve:hide', (e) => { quiet = !!e.detail; pill.classList.toggle('is-quiet', quiet); apply(); });
}

/* Reveals: rounded masks open as images enter ------------------------------ */
let revealIO = null;
export function observeReveals(scope = document) {
  const els = scope.querySelectorAll('[data-reveal]:not(.is-revealed)');
  if (motion.reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  if (!revealIO) {
    revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-revealed'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
  }
  els.forEach((el) => revealIO.observe(el));
}

/* Rails: native scroll + snap, mouse drag, prev/next ---------------------- */
export function initRail(rail) {
  if (!rail || rail._rail) return;
  rail._rail = true;
  let down = false, moved = false, startX = 0, startLeft = 0;
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = rail.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 5) { moved = true; rail.classList.add('is-dragging'); }
    if (moved) rail.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) {
      const block = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      rail.addEventListener('click', block, { capture: true, once: true });
      setTimeout(() => rail.removeEventListener('click', block, { capture: true }), 50);
      requestAnimationFrame(() => rail.classList.remove('is-dragging'));
    }
  });
  rail.addEventListener('dragstart', (e) => e.preventDefault());
  if (rail.id) {
    const step = (dir) => {
      const card = rail.firstElementChild;
      const gap = parseFloat(getComputedStyle(rail).columnGap) || 16;
      const w = card ? card.getBoundingClientRect().width + gap : rail.clientWidth * 0.8;
      rail.scrollBy({ left: dir * w, behavior: motion.reduced ? 'auto' : 'smooth' });
    };
    document.querySelectorAll(`[data-rail-prev="${rail.id}"]`).forEach((b) => b.addEventListener('click', () => step(-1)));
    document.querySelectorAll(`[data-rail-next="${rail.id}"]`).forEach((b) => b.addEventListener('click', () => step(1)));
  }
}

/* Images: rounded placeholder with alt text if a file fails --------------- */
function markFailed(img) {
  const m = img.closest('.media');
  if (!m) return;
  m.classList.add('is-failed');
  if (!m.dataset.alt) m.dataset.alt = img.alt || '';
}
function initImageFallbacks() {
  document.addEventListener('error', (e) => { if (e.target && e.target.tagName === 'IMG') markFailed(e.target); }, true);
  document.querySelectorAll('.media img').forEach((img) => { if (img.complete && img.naturalWidth === 0 && img.currentSrc) markFailed(img); });
}

/* Demo forms: validate, never send ---------------------------------------- */
function initDemoForms() {
  document.querySelectorAll('form[data-demo]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const done = form.dataset.done ? document.getElementById(form.dataset.done) : null;
      if (done) {
        form.hidden = true;
        done.hidden = false;
        done.setAttribute('tabindex', '-1');
        done.focus();
      }
    });
  });
  document.addEventListener('click', (e) => {
    const again = e.target.closest('[data-form-reset]');
    if (!again) return;
    const form = document.getElementById(again.dataset.formReset);
    if (!form) return;
    form.reset();
    form.hidden = false;
    const done = document.getElementById(form.dataset.done);
    if (done) done.hidden = true;
    form.querySelector('input, select, textarea')?.focus();
  });
}

/* Boot -------------------------------------------------------------------- */
initHeader();
initDialogTriggers();
initMenu();
initSearch();
initAnchors();
initBookingTriggers();
initReservePill();
initImageFallbacks();
initDemoForms();
observeReveals();
document.querySelectorAll('[data-rail]').forEach(initRail);

if (ScrollTrigger) {
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* Deep links: #book opens the panel on arrival */
if (location.hash === '#book') openBooking({});
