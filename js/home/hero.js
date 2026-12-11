/* Home hero: framed drone photograph, the page's h1 and the booking bar.
   - The bar opens the booking panel at the right step and mirrors the guest's choices
     (document event booking:change).
   - While the bar is on screen the sticky Reserve pill steps aside (reserve:hide).
   - After the page has loaded, and only with motion allowed and no data saver, the
     resort's own Vimeo film is layered over the photo. It is revealed only once the
     player reports that it is playing; otherwise the photograph simply stays. */
import { motion, openBooking } from '../site.js';
import { BOOKING_URL, heroVideo } from '../data.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const VIMEO_ORIGIN = 'https://player.vimeo.com';

const parseISO = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
};
const nightsBetween = (a, b) => Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 864e5);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dateHTML = (x) => `<span class="hero-long">${x.d} ${MONTHS[x.m - 1]} ${x.y}</span><span class="hero-short">${x.d} ${MONTHS[x.m - 1]}</span>`;
const dateSpoken = (x) => `${x.d} ${MONTHS_LONG[x.m - 1]} ${x.y}`;

function guestsText(adults, children) {
  const ad = Number.isFinite(adults) && adults > 0 ? adults : 2;
  const ch = Number.isFinite(children) && children > 0 ? children : 0;
  const long = ch ? `${plural(ad, 'adult', 'adults')}, ${plural(ch, 'child', 'children')}` : plural(ad, 'adult', 'adults');
  return { long, short: ch ? plural(ad + ch, 'guest', 'guests') : long };
}

export function init(section) {
  if (!section) return;
  const frame = section.querySelector('[data-hero-frame]');
  const bar = section.querySelector('[data-hero-bar]');
  const inEl = section.querySelector('[data-hero-in]');
  const outEl = section.querySelector('[data-hero-out]');
  const guestsEl = section.querySelector('[data-hero-guests]');
  const cleanups = [];

  /* Booking bar ------------------------------------------------------------ */
  const state = { hasDates: false };
  const open = (el) => {
    const kind = el.dataset.heroOpen;
    const step = kind === 'next' ? (state.hasDates ? 'villa' : 'dates') : kind;
    openBooking({ step }, el).catch(() => { window.location.assign(BOOKING_URL); });
  };
  section.querySelectorAll('[data-hero-open]').forEach((el) => {
    el.setAttribute('role', 'button');
    el.setAttribute('aria-haspopup', 'dialog');
    const onClick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      open(el);
    };
    const onKey = (e) => { if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); open(el); } };
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    cleanups.push(() => { el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); });
  });

  const inTile = inEl?.closest('a');
  const outTile = outEl?.closest('a');
  const guestsTile = guestsEl?.closest('a');
  const label = (tile, text) => tile?.setAttribute('aria-label', text);
  label(inTile, 'Arrival, add a date');
  label(outTile, 'Departure, add a date');
  label(guestsTile, 'Guests, 2 adults. Change guests');

  const onBookingChange = (e) => {
    const d = e.detail || {};
    const a = parseISO(d.checkIn);
    const b = a ? parseISO(d.checkOut) : null;
    state.hasDates = !!(a && b);
    if (inEl) inEl.innerHTML = a ? dateHTML(a) : 'Add date';
    if (outEl) outEl.innerHTML = b ? dateHTML(b) : 'Add date';
    const n = a && b ? (Number.isFinite(d.nights) && d.nights > 0 ? d.nights : nightsBetween(a, b)) : 0;
    label(inTile, a ? `Arrival, ${dateSpoken(a)}. Change dates` : 'Arrival, add a date');
    label(outTile, b ? `Departure, ${dateSpoken(b)}, ${plural(n, 'night', 'nights')}. Change dates` : 'Departure, add a date');
    const g = guestsText(d.adults, d.children);
    if (guestsEl) {
      guestsEl.innerHTML = g.short === g.long
        ? esc(g.long)
        : `<span class="hero-long">${esc(g.long)}</span><span class="hero-short">${esc(g.short)}</span>`;
    }
    label(guestsTile, `Guests, ${g.long}. Change guests`);
  };
  document.addEventListener('booking:change', onBookingChange);
  cleanups.push(() => document.removeEventListener('booking:change', onBookingChange));

  /* Reserve pill steps aside while the bar is on screen ------------------- */
  let barVisible = false;
  const tellReserve = () => document.dispatchEvent(new CustomEvent('reserve:hide', { detail: barVisible }));
  // site.js re-applies the pill's state when a dialog closes; restate ours after it
  const onDialogs = () => { if (barVisible) tellReserve(); };
  document.addEventListener('dialogs:change', onDialogs);
  cleanups.push(() => document.removeEventListener('dialogs:change', onDialogs));

  if (bar && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const en = entries[entries.length - 1];
      if (en.isIntersecting !== barVisible || !section.classList.contains('hero-ready')) {
        barVisible = en.isIntersecting;
        tellReserve();
      }
      section.classList.add('hero-ready');
    }, { threshold: 0 });
    io.observe(bar);
    cleanups.push(() => io.disconnect());
  } else {
    section.classList.add('hero-ready');
  }

  /* Background film --------------------------------------------------------- */
  const holder = section.querySelector('[data-hero-video]');
  let iframe = null;
  let playing = false;
  let heroOnScreen = true;
  const post = (method, value) => {
    if (!iframe?.contentWindow) return;
    const msg = value === undefined ? { method } : { method, value };
    try { iframe.contentWindow.postMessage(JSON.stringify(msg), VIMEO_ORIGIN); } catch (err) { /* player gone */ }
  };
  const listen = () => { post('addEventListener', 'play'); post('addEventListener', 'playing'); post('addEventListener', 'timeupdate'); };
  const reveal = () => {
    if (playing || motion.reduced) return;
    playing = true;
    holder.classList.add('is-playing');
    post('removeEventListener', 'timeupdate');
    if (!heroOnScreen) post('pause');
  };
  const onMessage = (e) => {
    if (!iframe || e.origin !== VIMEO_ORIGIN || e.source !== iframe.contentWindow) return;
    let data = e.data;
    if (typeof data === 'string') { try { data = JSON.parse(data); } catch (err) { return; } }
    if (!data || typeof data !== 'object') return;
    if (data.event === 'ready') listen();
    else if (data.event === 'play' || data.event === 'playing') reveal();
    else if (data.event === 'timeupdate' && Number(data.data?.seconds) > 0) reveal();
  };
  const startFilm = () => {
    if (!holder || iframe || !heroVideo?.vimeo || motion.reduced || navigator.connection?.saveData === true) return;
    // automated browsers get a Cloudflare challenge from Vimeo that only logs errors: keep the photograph
    if (navigator.webdriver) return;
    window.addEventListener('message', onMessage);
    cleanups.push(() => window.removeEventListener('message', onMessage));
    iframe = document.createElement('iframe');
    iframe.src = `${VIMEO_ORIGIN}/video/${encodeURIComponent(heroVideo.vimeo)}?background=1&autoplay=1&loop=1&muted=1&dnt=1&api=1`;
    iframe.title = 'Ayada Maldives film (decorative, silent)';
    iframe.tabIndex = -1;
    iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.addEventListener('load', listen);
    holder.appendChild(iframe);
  };
  if (holder) {
    if (document.readyState === 'complete') startFilm();
    else {
      window.addEventListener('load', startFilm, { once: true });
      cleanups.push(() => window.removeEventListener('load', startFilm));
    }
    // rest the film while the hero is off screen
    if (frame && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(([en]) => {
        heroOnScreen = en.isIntersecting;
        if (playing) post(heroOnScreen ? 'play' : 'pause');
      }, { threshold: 0 });
      io.observe(frame);
      cleanups.push(() => io.disconnect());
    }
    // reduced motion switched on mid-visit: stop and let the photograph show
    const rq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReduce = (e) => { if (e.matches && iframe) { post('pause'); holder.classList.remove('is-playing'); playing = false; } };
    rq.addEventListener?.('change', onReduce);
    cleanups.push(() => rq.removeEventListener?.('change', onReduce));
  }

  /* If the section is ever removed, let go of everything ------------------ */
  const parent = section.parentNode;
  if (parent && 'MutationObserver' in window) {
    const mo = new MutationObserver(() => {
      if (section.isConnected) return;
      mo.disconnect();
      cleanups.forEach((fn) => fn());
      barVisible = false;
      tellReserve();
    });
    mo.observe(parent, { childList: true });
  }
}
