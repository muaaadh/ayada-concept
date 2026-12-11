/* Home 1, framed descent.
   - The frame opens toward full width on the first part of the scroll (radius kept, no pin).
   - The booking bar opens the booking panel at the right step and mirrors the guest's choices.
   - While the bar is on screen the sticky Reserve pill steps aside. */
import { motion, openBooking } from '../site.js';
import { BOOKING_URL } from '../data.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const parseISO = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
};
const day = (x) => `${x.d} ${MONTHS[x.m - 1]}`;
const dayLong = (x) => `${x.d} ${MONTHS_LONG[x.m - 1]}`;
const nightsBetween = (a, b) => Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 864e5);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function datesText(checkIn, checkOut, nights) {
  const a = parseISO(checkIn);
  const b = parseISO(checkOut);
  if (!a) return null;
  if (!b) return { long: `From ${day(a)}`, short: `From ${day(a)}`, spoken: `Arriving ${dayLong(a)}` };
  const n = Number.isFinite(nights) && nights > 0 ? nights : nightsBetween(a, b);
  const sameMonth = a.y === b.y && a.m === b.m;
  return {
    long: `${day(a)} to ${day(b)} · ${plural(n, 'night', 'nights')}`,
    short: sameMonth ? `${a.d} to ${day(b)}` : `${day(a)} to ${day(b)}`,
    spoken: `${dayLong(a)} to ${dayLong(b)}, ${plural(n, 'night', 'nights')}`,
  };
}

function guestsText(adults, children) {
  const ad = Number.isFinite(adults) && adults > 0 ? adults : 2;
  const ch = Number.isFinite(children) && children > 0 ? children : 0;
  const long = ch ? `${plural(ad, 'adult', 'adults')}, ${plural(ch, 'child', 'children')}` : plural(ad, 'adult', 'adults');
  return { long, short: ch ? plural(ad + ch, 'guest', 'guests') : long };
}

export function init(section) {
  if (!section) return;
  const frame = section.querySelector('[data-descent-frame]');
  const bar = section.querySelector('[data-descent-bar]');
  const datesEl = section.querySelector('[data-descent-dates]');
  const guestsEl = section.querySelector('[data-descent-guests]');
  const cleanups = [];

  /* Booking bar ------------------------------------------------------------ */
  const state = { hasDates: false };
  const openers = [...section.querySelectorAll('[data-descent-open]')];
  const open = (el) => {
    const kind = el.dataset.descentOpen;
    const step = kind === 'next' ? (state.hasDates ? 'villa' : 'dates') : kind;
    openBooking({ step }, el).catch(() => { window.location.assign(BOOKING_URL); });
  };
  openers.forEach((el) => {
    el.setAttribute('role', 'button');
    el.setAttribute('aria-haspopup', 'dialog');
    const onClick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      open(el);
    };
    const onKey = (e) => {
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); open(el); }
    };
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    cleanups.push(() => { el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); });
  });

  const datesTile = datesEl?.closest('a');
  const guestsTile = guestsEl?.closest('a');
  const onBookingChange = (e) => {
    const d = e.detail || {};
    const dt = datesText(d.checkIn, d.checkOut, d.nights);
    state.hasDates = !!(dt && d.checkOut);
    if (datesEl) {
      datesEl.innerHTML = dt
        ? `<span class="descent-long">${esc(dt.long)}</span><span class="descent-short">${esc(dt.short)}</span>`
        : 'Add dates';
    }
    datesTile?.setAttribute('aria-label', dt ? `Dates, ${dt.spoken}. Change dates` : 'Dates, add dates');
    const g = guestsText(d.adults, d.children);
    if (guestsEl) {
      guestsEl.innerHTML = g.short === g.long
        ? esc(g.long)
        : `<span class="descent-long">${esc(g.long)}</span><span class="descent-short">${esc(g.short)}</span>`;
    }
    guestsTile?.setAttribute('aria-label', `Guests, ${g.long}. Change guests`);
  };
  document.addEventListener('booking:change', onBookingChange);
  cleanups.push(() => document.removeEventListener('booking:change', onBookingChange));

  /* Reserve pill steps aside while the bar is on screen ------------------- */
  let barVisible = false;
  const tellReserve = () => document.dispatchEvent(new CustomEvent('reserve:hide', { detail: barVisible }));
  // site.js re-applies the pill's state when a dialog closes; restate ours after it.
  const onDialogs = () => { if (barVisible) tellReserve(); };
  document.addEventListener('dialogs:change', onDialogs);
  cleanups.push(() => document.removeEventListener('dialogs:change', onDialogs));

  if (bar && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const en = entries[entries.length - 1];
      if (en.isIntersecting !== barVisible || !section.classList.contains('descent-ready')) {
        barVisible = en.isIntersecting;
        tellReserve();
      }
      section.classList.add('descent-ready');
    }, { threshold: 0 });
    io.observe(bar);
    cleanups.push(() => io.disconnect());
  } else {
    section.classList.add('descent-ready');
  }

  /* Ken Burns rests while the frame is off screen ------------------------- */
  if (frame && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([en]) => frame.classList.toggle('is-offscreen', !en.isIntersecting), { threshold: 0 });
    io.observe(frame);
    cleanups.push(() => io.disconnect());
  }

  /* The frame opens toward full width as the descent begins -------------- */
  const { gsap, ScrollTrigger } = motion;
  if (frame && gsap && ScrollTrigger && !motion.reduced) {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(frame, { '--descent-open': 0 }, {
        '--descent-open': 1,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 0.55)}`,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });
      return () => frame.style.removeProperty('--descent-open');
    });
    cleanups.push(() => mm.revert());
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
