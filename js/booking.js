/* Ayada Maldives, concept by Dheemi Studio.
   booking.js: the "Plan your stay" panel, available on every page.
   Seven quiet steps, a letterpress invitation that writes itself as the guest
   chooses, and a hand-off to Ayada's own SimpleBooking engine (hotel 5739).
   State lives in memory only: nothing is stored, nothing is sent. */

import { motion, openDialog, closeDialog } from './site.js';
import {
  villas, villaById, poolLabel, bedroomLabel, plans, extras, offerById, BOOKING_URL, contact, imgHTML,
} from './data.js';

/* Steps -------------------------------------------------------------------- */
const STEPS = [
  { id: 'dates', name: 'dates', title: 'Choose your dates' },
  { id: 'villa', name: 'villa', title: 'Choose a villa' },
  { id: 'guests', name: 'guests', title: 'Who is travelling' },
  { id: 'plan', name: 'plan', title: 'Choose a plan' },
  { id: 'extras', name: 'extras', title: 'A few extras' },
  { id: 'details', name: 'details', title: 'Your details' },
  { id: 'handoff', name: 'hand-off', title: 'Your invitation is ready' },
];
const STEP_IDS = STEPS.map((s) => s.id);
const LAST = STEPS.length - 1;
const LIMITS = { adults: [1, 6], children: [0, 4] }; // SimpleBooking's own limits for hotel 5739
const FAMILY = villas.filter((v) => v.tags.includes('Family'));
const FILTERS = ['Ocean', 'Lagoon', 'Beach', 'Family', 'Garden'];

/* Words and dates ------------------------------------------------------------ */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = [['M', 'Monday'], ['T', 'Tuesday'], ['W', 'Wednesday'], ['T', 'Thursday'], ['F', 'Friday'], ['S', 'Saturday'], ['S', 'Sunday']];
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const word = (n) => (n >= 0 && n <= 10 ? WORDS[n] : String(n));
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const count = (n, one, many) => `${word(n)} ${n === 1 ? one : many}`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const addMonths = (s, n) => {
  const d = parse(s);
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(d.getDate(), last));
  return iso(t);
};
const weekday = (s) => (parse(s).getDay() + 6) % 7; // Monday first
const nightsBetween = (a, b) => {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 864e5);
};
const longDate = (s) => { const d = parse(s); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const monthIndex = (y, m) => y * 12 + m;
const todayISO = () => iso(new Date());

/* State: memory only --------------------------------------------------------- */
const fresh = () => {
  const t = new Date();
  return {
    step: 0, reached: 0,
    checkIn: null, checkOut: null, hover: null, focus: null,
    view: monthIndex(t.getFullYear(), t.getMonth()),
    villa: null, villaLater: false, filter: null,
    adults: 2, children: 0, childAges: [], familySwitched: false,
    plan: null, extras: [], offer: null,
    first: '', last: '', email: '', requests: '', promo: '',
    inviteOpen: false,
  };
};
let state = fresh();

/* Elements ------------------------------------------------------------------- */
let dlg = null;
let panel, body, live, invite, slots, cal, actions, nextBtn, backBtn, goLink, goNote, form;
const mqSide = window.matchMedia('(min-width: 1100px)');
const mqSheet = window.matchMedia('(max-width: 759px)');
let drawDelay = 0;
let lastLines = {};
let lastPeek = '';
let nameTimer = 0;

/* Glyphs (drawn here, never clipart) */
const svg = {
  close: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>',
  prev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5"/></svg>',
  next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>',
  arrow: '<svg class="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  out: '<svg class="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5"/></svg>',
  minus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg>',
  check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>',
  arch: '<svg class="booking-invite__arch" viewBox="0 0 24 30" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 29V12a9 9 0 0 1 18 0v17"/><path d="M7.5 29V13a4.5 4.5 0 0 1 9 0v16"/></svg>',
};

/* Markup ---------------------------------------------------------------------- */
const villaRow = (v) => `
  <label class="booking-villa" data-villa-row="${v.id}" data-tags="${v.tags.join(' ')}">
    <input class="booking-sr-input" type="radio" name="bk-villa" value="${v.id}">
    <span class="booking-villa__img">${imgHTML(v.hero, { sizes: '64px', widths: [100, 300], w: 300, alt: '' })}</span>
    <span class="booking-villa__text">
      <span class="booking-villa__name">${esc(v.name)}</span>
      <span class="booking-villa__meta">${[v.sqm, bedroomLabel(v.bedrooms), poolLabel(v)].map((t) => esc(t).replace(/ /g, '&nbsp;')).join(' · ')}</span>
    </span>
    <span class="booking-radio" aria-hidden="true"></span>
  </label>`;

const planCard = (value, name, lines, extra = '') => `
  <label class="booking-plan" data-plan-card="${value}">
    <input class="booking-sr-input" type="radio" name="bk-plan" value="${value}">
    <span class="booking-plan__top">
      <span class="booking-plan__name">${esc(name)}</span>
      <span class="booking-radio" aria-hidden="true"></span>
    </span>
    ${extra}
    <span class="booking-plan__lines">${lines.map((l) => `<span>${esc(l)}</span>`).join('')}</span>
  </label>`;

function template() {
  const segs = STEPS.map((s, i) => `<li><button class="booking-seg" type="button" data-go="${i}"><span class="visually-hidden">Step ${i + 1} of ${STEPS.length}, ${s.name}</span></button></li>`).join('');
  const lineIds = ['dates', 'villa', 'guests', 'plan', 'extras', 'offer'];
  return `
  <div class="booking-side" data-slot="side"></div>
  <div class="booking-panel surface-deep">
    <span class="booking-grip" aria-hidden="true"></span>
    <header class="booking-head">
      <h2 class="booking-title" id="booking-title">Plan your stay</h2>
      <button class="round-btn booking-close" type="button" data-dialog-close aria-label="Close">${svg.close}</button>
    </header>
    <nav class="booking-progress" aria-label="Booking steps">
      <ol class="booking-segs" role="list">${segs}</ol>
      <span class="booking-count" aria-hidden="true" data-count-label>1 of ${STEPS.length}</span>
    </nav>
    <div class="booking-body" data-body>
      <div class="booking-slot" data-slot="top"></div>

      <section class="booking-step" data-step="dates" aria-labelledby="bk-h-dates">
        <h3 class="booking-h" id="bk-h-dates" tabindex="-1">${STEPS[0].title}</h3>
        <div class="booking-tile" aria-live="polite">
          <div class="booking-tile__half" data-tile="in"><span class="booking-tile__label">Arrival</span><span class="booking-tile__value" data-tile-value="in"></span></div>
          <div class="booking-tile__half" data-tile="out"><span class="booking-tile__label">Departure</span><span class="booking-tile__value" data-tile-value="out"></span></div>
        </div>
        <div class="booking-tile-foot">
          <span class="booking-nights" data-nights></span>
          <button class="booking-textbtn" type="button" data-clear-dates>Clear dates</button>
        </div>
        <div class="booking-cal" data-cal></div>
      </section>

      <section class="booking-step" data-step="villa" aria-labelledby="bk-h-villa" hidden>
        <h3 class="booking-h" id="bk-h-villa" tabindex="-1">${STEPS[1].title}</h3>
        <p class="booking-hint">Eleven ways to stay.</p>
        <div class="booking-filters" role="group" aria-label="Show only">
          ${FILTERS.map((f) => `<button class="chip booking-filter" type="button" aria-pressed="false" data-filter="${f}">${f}</button>`).join('')}
        </div>
        <fieldset class="booking-fieldset booking-villas">
          <legend class="visually-hidden">Villa</legend>
          ${villas.map(villaRow).join('')}
          <label class="booking-villa booking-villa--later" data-villa-row="later">
            <input class="booking-sr-input" type="radio" name="bk-villa" value="later">
            <span class="booking-villa__img booking-villa__img--empty" aria-hidden="true">${svg.arch}</span>
            <span class="booking-villa__text">
              <span class="booking-villa__name">Not sure yet</span>
              <span class="booking-villa__meta">You can choose later.</span>
            </span>
            <span class="booking-radio" aria-hidden="true"></span>
          </label>
        </fieldset>
        <p class="booking-hint booking-empty" data-filter-empty hidden></p>
      </section>

      <section class="booking-step" data-step="guests" aria-labelledby="bk-h-guests" hidden>
        <h3 class="booking-h" id="bk-h-guests" tabindex="-1">${STEPS[2].title}</h3>
        <div class="booking-counters">
          <div class="booking-counter">
            <div><p class="booking-counter__label" id="bk-adults-l">Adults</p></div>
            <div class="counter" role="group" aria-labelledby="bk-adults-l">
              <button class="round-btn booking-round" type="button" data-count="adults" data-delta="-1" aria-label="One adult fewer">${svg.minus}</button>
              <output data-out="adults" aria-labelledby="bk-adults-l">2</output>
              <button class="round-btn booking-round" type="button" data-count="adults" data-delta="1" aria-label="One adult more">${svg.plus}</button>
            </div>
          </div>
          <div class="booking-counter">
            <div><p class="booking-counter__label" id="bk-children-l">Children</p><p class="booking-counter__sub">Ages 0 to 15</p></div>
            <div class="counter" role="group" aria-labelledby="bk-children-l">
              <button class="round-btn booking-round" type="button" data-count="children" data-delta="-1" aria-label="One child fewer">${svg.minus}</button>
              <output data-out="children" aria-labelledby="bk-children-l">0</output>
              <button class="round-btn booking-round" type="button" data-count="children" data-delta="1" aria-label="One child more">${svg.plus}</button>
            </div>
          </div>
        </div>
        <div class="booking-ages" data-ages></div>
        <div class="booking-family" data-family hidden>
          <p class="booking-family__label" id="bk-family-l">Family suites</p>
          <div class="chip-row" role="group" aria-labelledby="bk-family-l">
            ${FAMILY.map((v) => `<button class="chip" type="button" aria-pressed="false" data-family-villa="${v.id}">${esc(v.name)}</button>`).join('')}
          </div>
          <p class="booking-family__note">Zuzuu Kids Club welcomes children aged four and above.</p>
        </div>
      </section>

      <section class="booking-step" data-step="plan" aria-labelledby="bk-h-plan" hidden>
        <h3 class="booking-h" id="bk-h-plan" tabindex="-1">${STEPS[3].title}</h3>
        <p class="booking-hint">${esc(plans.intro)}</p>
        <fieldset class="booking-fieldset booking-plans">
          <legend class="visually-hidden">All-inclusive plan</legend>
          ${planCard('crystal', plans.crystal.name, plans.crystal.lines.slice(0, 2))}
          ${planCard('diamond', plans.diamond.name, plans.diamond.lines.slice(0, 2), `<span class="booking-plan__min">${esc(plans.diamond.minNote)}</span><span class="booking-plan__note" data-diamond-note hidden></span>`)}
          ${planCard('later', 'Decide later', ['Leave it open for now.'])}
        </fieldset>
      </section>

      <section class="booking-step" data-step="extras" aria-labelledby="bk-h-extras" hidden>
        <h3 class="booking-h" id="bk-h-extras" tabindex="-1">${STEPS[4].title}</h3>
        <p class="booking-hint">Noted on your invitation.</p>
        <div class="chip-row booking-extras" role="group" aria-labelledby="bk-h-extras">
          ${extras.map((x) => `<button class="chip booking-extra" type="button" aria-pressed="false" data-extra="${x.id}"><span class="booking-extra__mark" aria-hidden="true">${svg.plus}${svg.check}</span>${esc(x.label)}</button>`).join('')}
        </div>
      </section>

      <section class="booking-step" data-step="details" aria-labelledby="bk-h-details" hidden>
        <h3 class="booking-h" id="bk-h-details" tabindex="-1">${STEPS[5].title}</h3>
        <p class="booking-hint">Nothing here is sent or stored.</p>
        <form class="booking-form" id="bk-form" data-form>
          <div class="booking-form__pair">
            <div class="field"><label for="bk-first">First name</label><input class="input" id="bk-first" name="first" autocomplete="given-name" required data-field="first"></div>
            <div class="field"><label for="bk-last">Last name</label><input class="input" id="bk-last" name="last" autocomplete="family-name" required data-field="last"></div>
          </div>
          <div class="field"><label for="bk-email">Email</label><input class="input" id="bk-email" name="email" type="email" autocomplete="email" required data-field="email"></div>
          <div class="field"><label for="bk-requests">Special requests <span class="booking-optional">(optional)</span></label><textarea class="textarea" id="bk-requests" name="requests" rows="3" data-field="requests"></textarea></div>
          <div class="booking-offer" data-offer-chip hidden>
            <span class="booking-offer__chip"><span data-offer-text></span><button class="booking-offer__remove" type="button" data-remove-offer aria-label="Remove offer">${svg.close}</button></span>
            <span class="booking-offer__cond" data-offer-cond></span>
          </div>
          <div class="field"><label for="bk-promo">Promo code <span class="booking-optional">(optional)</span></label><input class="input" id="bk-promo" name="promo" autocomplete="off" data-field="promo"></div>
          <button type="submit" hidden tabindex="-1">Review your invitation</button>
        </form>
      </section>

      <section class="booking-step" data-step="handoff" aria-labelledby="bk-h-handoff" hidden>
        <h3 class="booking-h" id="bk-h-handoff" tabindex="-1">${STEPS[6].title}</h3>
        <p class="booking-lede">In production this sends your choices straight to Ayada's SimpleBooking engine (hotel 5739) for live rates and secure payment.</p>
        <div class="booking-slot" data-slot="handoff"></div>
        <p class="booking-hint">Prefer to talk it through? Call <a href="tel:${contact.tel}">${esc(contact.phone)}</a> or write to <a href="mailto:${contact.email}">${esc(contact.email)}</a>.</p>
        <p><button class="booking-textbtn" type="button" data-restart>Start again</button></p>
      </section>
    </div>
    <div class="booking-actions" data-actions>
      <button class="pill booking-back" type="button" data-back>Back</button>
      <button class="pill pill--light booking-next" type="button" data-next></button>
      <a class="pill pill--light booking-go" href="${BOOKING_URL}" target="_blank" rel="noopener" data-go-live hidden>Continue to live availability ${svg.out}</a>
      <p class="booking-go-note" data-go-note hidden>Opens Ayada's own booking engine, SimpleBooking, in a new tab. Nothing you entered here is sent or stored.</p>
    </div>
    <p class="visually-hidden" aria-live="polite" data-live></p>
  </div>
  <aside class="booking-invite" aria-label="Your invitation" data-invite>
    <div class="booking-invite__flip">
      <div class="booking-invite__face booking-invite__face--front" data-face="front">
        <button class="booking-invite__peek" type="button" aria-expanded="false" aria-controls="bk-invite-full" data-invite-toggle>
          <span class="booking-invite__peek-label">Your invitation</span>
          <span class="booking-invite__peek-text"><span class="booking-line__text" data-peek>Writes itself as you choose</span></span>
          <span class="booking-invite__peek-icon" aria-hidden="true">${svg.plus}</span>
        </button>
        <div class="booking-invite__full" id="bk-invite-full">
          ${svg.arch}
          <p class="booking-invite__house">Ayada Maldives</p>
          <p class="booking-invite__place">Magudhuva, Gaafu Dhaalu</p>
          <span class="booking-invite__rule" aria-hidden="true"></span>
          <ul class="booking-invite__lines" role="list">
            ${lineIds.map((id) => `<li class="booking-line" data-line="${id}"${id === 'offer' ? ' hidden' : ''}><span class="booking-line__text"></span></li>`).join('')}
          </ul>
          <span class="booking-invite__rule" aria-hidden="true"></span>
          <p class="booking-line booking-line--for" data-line="name"><span class="booking-line__text"></span></p>
        </div>
      </div>
      <div class="booking-invite__face booking-invite__face--back" data-face="back" aria-hidden="true" inert>
        <p class="booking-invite__house">Your stay</p>
        <span class="booking-invite__rule" aria-hidden="true"></span>
        <dl class="booking-summary" data-summary></dl>
      </div>
    </div>
  </aside>`;
}

/* Build (once, on first open) --------------------------------------------------- */
function build() {
  if (dlg) return;
  dlg = document.createElement('dialog');
  dlg.className = 'booking';
  dlg.id = 'booking';
  dlg.setAttribute('aria-labelledby', 'booking-title');
  dlg.setAttribute('data-lenis-prevent', '');
  dlg.innerHTML = template();
  document.body.appendChild(dlg);

  panel = dlg.querySelector('.booking-panel');
  body = dlg.querySelector('[data-body]');
  live = dlg.querySelector('[data-live]');
  invite = dlg.querySelector('[data-invite]');
  cal = dlg.querySelector('[data-cal]');
  actions = dlg.querySelector('[data-actions]');
  nextBtn = dlg.querySelector('[data-next]');
  backBtn = dlg.querySelector('[data-back]');
  goLink = dlg.querySelector('[data-go-live]');
  goNote = dlg.querySelector('[data-go-note]');
  form = dlg.querySelector('[data-form]');
  slots = {
    side: dlg.querySelector('[data-slot="side"]'),
    top: dlg.querySelector('[data-slot="top"]'),
    handoff: dlg.querySelector('[data-slot="handoff"]'),
  };

  dlg.addEventListener('click', onClick);
  dlg.addEventListener('change', onChange);
  dlg.addEventListener('input', onInput);
  form.addEventListener('submit', (e) => { e.preventDefault(); next(); });
  cal.addEventListener('keydown', onCalKey);
  cal.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-day]'); if (b && !b.disabled) preview(b.dataset.day); });
  cal.addEventListener('pointerleave', () => preview(null));
  cal.addEventListener('focusin', (e) => { const b = e.target.closest('[data-day]'); if (b) { state.focus = b.dataset.day; preview(b.dataset.day); } });
  dlg.addEventListener('dialog:close', () => { panel.style.transform = ''; panel.style.transition = ''; });
  body.addEventListener('scroll', () => panel.classList.toggle('is-scrolled', body.scrollTop > 2), { passive: true });
  mqSide.addEventListener?.('change', placeInvite);
  initDrag();
  placeInvite();
  render({ calendar: true });
}

/* Opening ------------------------------------------------------------------------ */
function ensureCSS() {
  const href = new URL('../css/booking.css', import.meta.url).href;
  let link = [...document.querySelectorAll('link[rel="stylesheet"]')].find((l) => l.href === href);
  if (!link) {
    link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
  if (link.media === 'print') link.media = 'all';
  if (link.sheet) return Promise.resolve();
  return new Promise((res) => {
    link.addEventListener('load', res, { once: true });
    link.addEventListener('error', res, { once: true });
    setTimeout(res, 2000);
  });
}

function applyOpts(opts = {}) {
  const { step, offer, villa, plan, extra } = opts;
  if (villa && villaById[villa]) { state.villa = villa; state.villaLater = false; }
  if (plan) {
    const p = String(plan).toLowerCase();
    if (p === 'crystal' || p === 'diamond') state.plan = p;
    else if (p === 'later' || p === 'decide-later') state.plan = 'later';
  }
  if (offer && offerById[offer]) setOffer(offer);
  if (extra && extras.some((x) => x.id === extra) && !state.extras.includes(extra)) {
    state.extras = extras.map((x) => x.id).filter((id) => id === extra || state.extras.includes(id));
  }
  // optional extras for other parts (e.g. a booking bar with its own pickers)
  const t = todayISO();
  if (opts.checkIn && /^\d{4}-\d{2}-\d{2}$/.test(opts.checkIn) && opts.checkIn >= t) {
    state.checkIn = opts.checkIn;
    state.checkOut = opts.checkOut && opts.checkOut > opts.checkIn ? opts.checkOut : null;
    const d = parse(state.checkIn);
    state.view = monthIndex(d.getFullYear(), d.getMonth());
    state.focus = state.checkIn;
  }
  if (opts.adults) state.adults = clamp(Number(opts.adults) || 2, ...LIMITS.adults);
  if (opts.children != null && opts.children !== '') setChildren(clamp(Number(opts.children) || 0, ...LIMITS.children));
  if (step && STEP_IDS.includes(step)) {
    // a later step needs dates first: start there, with the choice already noted
    state.step = (STEP_IDS.indexOf(step) > 0 && !(state.checkIn && state.checkOut)) ? 0 : STEP_IDS.indexOf(step);
    state.reached = Math.max(state.reached, state.step);
  }
}

export async function openBooking(opts = {}, opener) {
  await ensureCSS();
  build();
  const wasOpen = dlg.open;
  if (!wasOpen) drawDelay = motion.reduced ? 0 : 650;
  applyOpts(opts || {});
  placeInvite();
  render({ calendar: true });
  drawDelay = 0;
  if (!wasOpen) openDialog(dlg, opener);
  body.scrollTop = 0;
  if (!dlg._warmed) {
    // fetch the small villa photos quietly, so step two never shows empty frames
    dlg._warmed = true;
    setTimeout(() => dlg.querySelectorAll('.booking-villa__img img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; }), 1400);
  }
  focusHeading();
  announce(stepLabel());
}

export function getBookingState() { return detail(); }

/* Helpers ------------------------------------------------------------------------- */
function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
const nights = () => (state.checkIn && state.checkOut ? nightsBetween(state.checkIn, state.checkOut) : 0);
const isFamily = (id) => !!(id && villaById[id] && villaById[id].tags.includes('Family'));
const stepLabel = (i = state.step) => `Step ${i + 1} of ${STEPS.length}, ${STEPS[i].name}`;

function announce(msg) {
  if (!live) return;
  live.textContent = '';
  setTimeout(() => { live.textContent = msg; }, 60);
}

function focusHeading() {
  const h = dlg.querySelector(`.booking-step[data-step="${STEP_IDS[state.step]}"] > .booking-h`);
  h?.focus({ preventScroll: true });
}

function setOffer(id) {
  const prev = state.offer ? offerById[state.offer] : null;
  const o = offerById[id];
  state.offer = id;
}

function setChildren(n) {
  state.children = n;
  state.childAges = state.childAges.slice(0, n);
  while (state.childAges.length < n) state.childAges.push(null);
}

function detail() {
  return {
    checkIn: state.checkIn,
    checkOut: state.checkOut,
    nights: nights() || null,
    villa: state.villa,
    adults: state.adults,
    children: state.children,
    childAges: state.childAges.slice(),
    plan: state.plan === 'crystal' || state.plan === 'diamond' ? state.plan : null,
    extras: state.extras.slice(),
    offer: state.offer,
  };
}

function commit(opts = {}) {
  render(opts);
  document.dispatchEvent(new CustomEvent('booking:change', { detail: detail() }));
}

/* Navigation ------------------------------------------------------------------------ */
function goTo(i) {
  i = clamp(i, 0, LAST);
  if (i === state.step) return;
  state.step = i;
  state.reached = Math.max(state.reached, i);
  placeInvite();
  render({ calendar: i === 0 });
  body.scrollTop = 0;
  focusHeading();
  announce(stepLabel());
}

function missing() {
  switch (STEP_IDS[state.step]) {
    case 'dates':
      if (!state.checkIn) return { label: 'Choose your dates', say: 'Choose your arrival date first.', el: () => cal.querySelector('[data-day][tabindex="0"]') };
      if (!state.checkOut) return { label: 'Choose your departure', say: 'Now choose your departure date.', el: () => cal.querySelector('[data-day][tabindex="0"]') };
      return null;
    case 'villa':
      if (!state.villa && !state.villaLater) return { label: 'Choose a villa', say: 'Choose a villa, or Not sure yet.', el: () => [...dlg.querySelectorAll('input[name="bk-villa"]')].find((r) => r.offsetParent) };
      return null;
    case 'guests':
      if (state.childAges.some((a) => a == null)) return { label: 'Add each child’s age', say: 'Add an age for each child.', el: () => [...dlg.querySelectorAll('[data-age]')].find((s) => s.value === '') };
      return null;
    case 'plan':
      if (!state.plan) return { label: 'Choose a plan', say: 'Choose a plan, or Decide later.', el: () => dlg.querySelector('input[name="bk-plan"]') };
      return null;
    default:
      return null;
  }
}

function next() {
  const id = STEP_IDS[state.step];
  if (id === 'details') {
    if (!form.reportValidity()) return;
    goTo(state.step + 1);
    return;
  }
  const m = missing();
  if (m) {
    announce(m.say);
    const el = m.el?.();
    if (el) { el.focus(); el.scrollIntoView?.({ block: 'nearest', behavior: motion.reduced ? 'auto' : 'smooth' }); }
    return;
  }
  goTo(state.step + 1);
}

/* Events ----------------------------------------------------------------------------- */
function onClick(e) {
  const t = e.target;
  let el;
  if ((el = t.closest('[data-go]'))) {
    const i = Number(el.dataset.go);
    if (i <= state.reached) goTo(i);
    return;
  }
  if (t.closest('[data-next]')) { next(); return; }
  if (t.closest('[data-back]')) { goTo(state.step - 1); return; }
  if ((el = t.closest('[data-day]'))) { if (!el.disabled) pickDate(el.dataset.day); return; }
  if ((el = t.closest('[data-month]'))) { shiftMonth(Number(el.dataset.month)); return; }
  if (t.closest('[data-clear-dates]')) {
    state.checkIn = null; state.checkOut = null; state.hover = null;
    commit({ calendar: true });
    announce('Dates cleared.');
    cal.querySelector('[data-day][tabindex="0"]')?.focus();
    return;
  }
  if ((el = t.closest('[data-filter]'))) {
    state.filter = state.filter === el.dataset.filter ? null : el.dataset.filter;
    render();
    const n = villas.filter((v) => !state.filter || v.tags.includes(state.filter)).length;
    announce(state.filter ? `${cap(count(n, 'villa', 'villas'))} shown.` : 'All eleven villas shown.');
    return;
  }
  if ((el = t.closest('[data-count]'))) {
    if (el.getAttribute('aria-disabled') === 'true') return;
    const key = el.dataset.count;
    const v = clamp(state[key] + Number(el.dataset.delta), ...LIMITS[key]);
    if (v === state[key]) return;
    if (key === 'children') setChildren(v); else state.adults = v;
    commit();
    announce(cap(guestsPhrase()) + '.');
    return;
  }
  if ((el = t.closest('[data-family-villa]'))) {
    state.villa = el.dataset.familyVilla;
    state.villaLater = false;
    state.familySwitched = true;
    commit();
    announce(`Villa changed to ${villaById[state.villa].name}.`);
    return;
  }
  if ((el = t.closest('[data-extra]'))) {
    const id = el.dataset.extra;
    const on = !state.extras.includes(id);
    state.extras = extras.map((x) => x.id).filter((x) => (x === id ? on : state.extras.includes(x)));
    commit();
    return;
  }
  if (t.closest('[data-remove-offer]')) {
    const o = offerById[state.offer];
    if (o && state.promo === o.name) { state.promo = ''; form.elements.promo.value = ''; }
    state.offer = null;
    commit();
    announce('Offer removed.');
    form.elements.promo.focus();
    return;
  }
  if (t.closest('[data-invite-toggle]')) {
    state.inviteOpen = !state.inviteOpen;
    renderInviteState();
    return;
  }
  if (t.closest('[data-restart]')) { restart(); }
}

function onChange(e) {
  const t = e.target;
  if (t.name === 'bk-villa') {
    if (t.value === 'later') { state.villa = null; state.villaLater = true; }
    else { state.villa = t.value; state.villaLater = false; }
    state.familySwitched = false;
    commit();
  } else if (t.name === 'bk-plan') {
    state.plan = t.value;
    commit();
  } else if (t.matches('[data-age]')) {
    state.childAges[Number(t.dataset.age)] = t.value === '' ? null : Number(t.value);
    commit();
  }
}

function onInput(e) {
  const t = e.target;
  const key = t.dataset.field;
  if (!key) return;
  state[key] = t.value;
  if (t.getAttribute('aria-invalid') === 'true' && t.checkValidity()) t.removeAttribute('aria-invalid');
  clearTimeout(nameTimer);
  // let typing settle before the invitation writes the new line
  nameTimer = setTimeout(() => commit(), key === 'first' || key === 'last' ? 700 : 250);
}

function restart() {
  const keep = { inviteOpen: false };
  state = { ...fresh(), ...keep };
  form.reset();
  lastLines = {};
  lastPeek = '';
  placeInvite();
  render({ calendar: true });
  document.dispatchEvent(new CustomEvent('booking:change', { detail: detail() }));
  body.scrollTop = 0;
  focusHeading();
  announce(`Started again. ${stepLabel()}`);
}

/* Dates ---------------------------------------------------------------------------------- */
function pickDate(s) {
  const t = todayISO();
  if (s < t) return;
  if (!state.checkIn || state.checkOut || s <= state.checkIn) {
    state.checkIn = s;
    state.checkOut = null;
    announce(`Arrival ${longDate(s)}. Now choose your departure.`);
  } else {
    state.checkOut = s;
    const n = nights();
    announce(`Departure ${longDate(s)}. ${cap(count(n, 'night', 'nights'))}.`);
  }
  state.focus = s;
  state.hover = null;
  commit({ calendar: true, keepFocus: true });
}

function shiftMonth(delta) {
  const t = new Date();
  const min = monthIndex(t.getFullYear(), t.getMonth());
  state.view = Math.max(min, state.view + delta);
  renderCalendar();
}

function ensureVisible(s) {
  const d = parse(s);
  const mi = monthIndex(d.getFullYear(), d.getMonth());
  if (mi < state.view) state.view = mi;
  else if (mi > state.view + 1) state.view = mi - 1;
}

function onCalKey(e) {
  const b = e.target.closest('[data-day]');
  if (!b) return;
  const cur = b.dataset.day;
  const k = e.key;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[k];
  let to = null;
  if (step) to = addDays(cur, step);
  else if (k === 'PageUp') to = addMonths(cur, e.shiftKey ? -12 : -1);
  else if (k === 'PageDown') to = addMonths(cur, e.shiftKey ? 12 : 1);
  else if (k === 'Home') to = addDays(cur, -weekday(cur));
  else if (k === 'End') to = addDays(cur, 6 - weekday(cur));
  else return;
  e.preventDefault();
  const t = todayISO();
  if (to < t) to = t;
  state.focus = to;
  ensureVisible(to);
  renderCalendar();
  const btn = cal.querySelector(`[data-day="${to}"]`);
  btn?.focus();
  btn?.scrollIntoView?.({ block: 'nearest' });
  preview(to);
}

function preview(s) {
  state.hover = s;
  if (!cal) return;
  const { checkIn, checkOut } = state;
  const active = checkIn && !checkOut && s && s > checkIn;
  cal.querySelectorAll('td[data-d]').forEach((td) => {
    const d = td.dataset.d;
    td.classList.toggle('is-preview', !!active && d > checkIn && d < s);
    td.classList.toggle('is-preview-end', !!active && d === s);
    td.classList.toggle('has-preview', !!active && d === checkIn);
  });
}

function monthHTML(mi, idx) {
  const y = Math.floor(mi / 12), m = mi % 12;
  const t = todayISO();
  const first = new Date(y, m, 1);
  const days = new Date(y, m + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const { checkIn, checkOut } = state;
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= days; d++) {
    const s = `${y}-${pad(m + 1)}-${pad(d)}`;
    const col = (lead + d - 1) % 7;
    const cls = [];
    if (col === 0 || d === 1) cls.push('is-row-start');
    if (col === 6 || d === days) cls.push('is-row-end');
    let suffix = '';
    if (s === checkIn) { cls.push('is-start'); if (checkOut) cls.push('has-range'); suffix = ', arrival'; }
    if (s === checkOut) { cls.push('is-end'); suffix = ', departure'; }
    if (checkIn && checkOut && s > checkIn && s < checkOut) { cls.push('is-in'); suffix = ', in your stay'; }
    const past = s < t;
    cells.push(`<td class="${cls.join(' ')}" data-d="${s}"><button class="booking-day" type="button" data-day="${s}" tabindex="-1" aria-label="${longDate(s)}${suffix}"${s === checkIn || s === checkOut ? ' aria-pressed="true"' : ''}${past ? ' disabled' : ''}${s === t ? ' aria-current="date"' : ''}>${d}</button></td>`);
  }
  while (cells.length % 7) cells.push('<td></td>');
  let rows = '';
  for (let i = 0; i < cells.length; i += 7) rows += `<tr>${cells.slice(i, i + 7).join('')}</tr>`;
  const now = new Date();
  const atMin = state.view <= monthIndex(now.getFullYear(), now.getMonth());
  const nav = idx === 0 ? `<div class="booking-month__nav">
      <button class="round-btn booking-round" type="button" data-month="-1" aria-label="Previous month"${atMin ? ' disabled' : ''}>${svg.prev}</button>
      <button class="round-btn booking-round" type="button" data-month="1" aria-label="Next month">${svg.next}</button>
    </div>` : '';
  return `<div class="booking-month">
    <div class="booking-month__head"><h4 class="booking-month__title" id="bk-month-${idx}">${MONTHS[m]} ${y}</h4>${nav}</div>
    <table class="booking-grid" aria-labelledby="bk-month-${idx}">
      <thead><tr>${WEEK.map(([a, full]) => `<th scope="col"><abbr title="${full}">${a}</abbr></th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function renderCalendar() {
  if (!cal) return;
  const hadFocus = cal.contains(document.activeElement) ? document.activeElement : null;
  const focusedDay = hadFocus?.dataset?.day || null;
  const focusedMonthBtn = hadFocus?.dataset?.month || null;
  cal.innerHTML = monthHTML(state.view, 0) + monthHTML(state.view + 1, 1);
  // one tab stop across both months: the focus date, else the arrival, else the first open day
  const pick = [state.focus, state.checkIn].find((s) => s && cal.querySelector(`[data-day="${s}"]:not(:disabled)`));
  const target = pick ? cal.querySelector(`[data-day="${pick}"]`) : cal.querySelector('[data-day]:not(:disabled)');
  if (target) { target.tabIndex = 0; state.focus = target.dataset.day; }
  if (focusedDay) cal.querySelector(`[data-day="${focusedDay}"]`)?.focus();
  else if (focusedMonthBtn) {
    const b = cal.querySelector(`[data-month="${focusedMonthBtn}"]`);
    (b && !b.disabled ? b : cal.querySelector('[data-month="1"]'))?.focus();
  }
  if (state.hover) preview(state.hover);
}

function dateTile(s) {
  if (!s) return '<span class="booking-tile__empty">Add date</span>';
  const d = parse(s);
  return `<span class="booking-tile__num">${d.getDate()}</span><span class="booking-tile__meta"><span>${MONTHS[d.getMonth()]} ${d.getFullYear()}</span><span>${DAYS[d.getDay()]}</span></span>`;
}

/* Guests -------------------------------------------------------------------------------- */
function guestsPhrase() {
  let s = count(state.adults, 'adult', 'adults');
  if (state.children) s += ` and ${count(state.children, 'child', 'children')}`;
  return s;
}
const ageWord = (a) => (a === 0 ? 'under 1' : String(a));
function agesPhrase() {
  const known = state.childAges.filter((a) => a != null);
  if (!state.children) return '';
  if (known.length < state.children) return 'ages to add';
  if (known.length === 1) return `aged ${ageWord(known[0])}`;
  return `aged ${known.slice(0, -1).map(ageWord).join(', ')} and ${ageWord(known[known.length - 1])}`;
}

function renderAges() {
  const wrap = dlg.querySelector('[data-ages]');
  const have = wrap.querySelectorAll('[data-age]').length;
  if (have !== state.children) {
    const opts = (sel) => `<option value="">Age</option>${Array.from({ length: 16 }, (_, a) => `<option value="${a}"${sel === a ? ' selected' : ''}>${a === 0 ? 'Under 1' : a === 1 ? '1 year' : `${a} years`}</option>`).join('')}`;
    // keep existing selects (and focus), add or remove only what changed
    for (let i = have; i < state.children; i++) {
      const div = document.createElement('div');
      div.className = 'field booking-age';
      div.innerHTML = `<label for="bk-age-${i}">Child ${i + 1}, age</label><select class="select" id="bk-age-${i}" data-age="${i}" required>${opts(state.childAges[i])}</select>`;
      wrap.appendChild(div);
    }
    for (let i = have - 1; i >= state.children; i--) wrap.children[i]?.remove();
  }
  wrap.querySelectorAll('[data-age]').forEach((s, i) => {
    const v = state.childAges[i] == null ? '' : String(state.childAges[i]);
    if (s.value !== v) s.value = v;
  });
  wrap.hidden = state.children === 0;
}

/* Invitation --------------------------------------------------------------------------- */
function inviteLines() {
  const L = {};
  const { checkIn, checkOut } = state;
  if (checkIn && checkOut) {
    const a = parse(checkIn), b = parse(checkOut);
    const same = a.getFullYear() === b.getFullYear();
    L.dates = `Arriving ${a.getDate()} ${MONTHS[a.getMonth()]}${same ? '' : ` ${a.getFullYear()}`}, leaving ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
  } else if (checkIn) {
    const a = parse(checkIn);
    L.dates = `Arriving ${a.getDate()} ${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
  }
  if (state.villa) L.villa = villaById[state.villa].name;
  else if (state.villaLater) L.villa = 'Villa to choose later';
  if (state.reached >= 2 || state.children) L.guests = cap(guestsPhrase());
  if (state.plan === 'crystal') L.plan = plans.crystal.name;
  else if (state.plan === 'diamond') L.plan = plans.diamond.name;
  else if (state.plan === 'later') L.plan = 'All-Inclusive to decide later';
  if (state.extras.length) L.extras = cap(state.extras.map((id) => extras.find((x) => x.id === id).phrase).join(', '));
  else if (state.reached > 4) L.extras = 'No extras for now';
  if (state.offer) L.offer = offerById[state.offer].name;
  const name = [state.first, state.last].map((s) => s.trim()).filter(Boolean).join(' ');
  if (name) L.name = `Prepared for ${name}`;
  return L;
}
/* the folded card has one line: "14 to 21 February 2027" */
function shortDates() {
  if (!state.checkIn || !state.checkOut) return null;
  const a = parse(state.checkIn), b = parse(state.checkOut);
  const end = `${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
  if (a.getFullYear() !== b.getFullYear()) return `${a.getDate()} ${MONTHS[a.getMonth()]} ${a.getFullYear()} to ${end}`;
  if (a.getMonth() !== b.getMonth()) return `${a.getDate()} ${MONTHS[a.getMonth()]} to ${end}`;
  return `${a.getDate()} to ${end}`;
}
const PLACEHOLDER = { dates: 'Your dates', villa: 'Your villa', guests: 'Your guests', plan: 'Your plan', extras: 'Your extras', name: 'Prepared for you' };
const ORDER = ['dates', 'villa', 'guests', 'plan', 'extras', 'offer', 'name'];

function draw(el, delay = 0) {
  if (motion.reduced) return;
  el.classList.remove('is-drawing');
  void el.offsetWidth; // restart the wipe
  el.style.animationDelay = delay ? `${delay}ms` : '';
  el.classList.add('is-drawing');
  // a folded or moved card cancels the animation without an animationend, so finish on a timer too
  const done = () => { clearTimeout(el._drawn); el.classList.remove('is-drawing'); el.style.animationDelay = ''; };
  clearTimeout(el._drawn);
  el._drawn = setTimeout(done, delay + 950);
  el.addEventListener('animationend', done, { once: true });
}

function renderInvite() {
  const L = inviteLines();
  let n = 0;
  let latest = null;
  ORDER.forEach((key) => {
    const li = invite.querySelector(`[data-line="${key}"]`);
    const text = li.querySelector('.booking-line__text');
    const value = L[key] || '';
    if (key === 'offer') li.hidden = !value;
    const shown = value || PLACEHOLDER[key] || '';
    li.classList.toggle('is-empty', !value);
    if (text.textContent !== shown) text.textContent = shown;
    if (value && value !== lastLines[key]) {
      draw(text, drawDelay + n * 160);
      n += 1;
      latest = key === 'dates' ? shortDates() || value : value;
    }
    lastLines[key] = value;
  });
  // compact card: the newest line shows on the folded card
  const peek = invite.querySelector('[data-peek]');
  if (latest && latest !== lastPeek) {
    peek.textContent = latest;
    lastPeek = latest;
    draw(peek, drawDelay);
  } else if (!Object.keys(L).length) {
    peek.textContent = 'Writes itself as you choose';
    lastPeek = '';
  }
  peek.parentElement.classList.toggle('is-empty', !lastPeek);
  renderSummary(L);
  renderInviteState();
}

function renderSummary() {
  const rows = [];
  const add = (k, v) => rows.push(`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`);
  add('Arrival', state.checkIn ? longDate(state.checkIn) : 'Not chosen yet');
  add('Departure', state.checkOut ? longDate(state.checkOut) : 'Not chosen yet');
  if (nights()) add('Nights', cap(word(nights())));
  add('Villa', state.villa ? villaById[state.villa].name : 'To choose later');
  const ages = agesPhrase();
  add('Guests', cap(guestsPhrase()) + (ages ? `, ${ages}` : ''));
  add('Plan', state.plan === 'crystal' ? plans.crystal.name : state.plan === 'diamond' ? plans.diamond.name : 'To decide later');
  add('Extras', state.extras.length ? cap(state.extras.map((id) => extras.find((x) => x.id === id).phrase).join(', ')) : 'None');
  if (state.offer) add('Offer', offerById[state.offer].code);
  if (state.promo.trim()) add('Promo code', state.promo.trim());
  const name = [state.first, state.last].map((s) => s.trim()).filter(Boolean).join(' ');
  add('Name', name || 'Not given');
  add('Email', state.email.trim() || 'Not given');
  if (state.requests.trim()) add('Requests', state.requests.trim());
  invite.querySelector('[data-summary]').innerHTML = rows.join('');
}

function placeInvite() {
  if (!invite) return;
  const compact = !mqSide.matches;
  invite.classList.toggle('is-compact', compact);
  const slot = !compact ? slots.side : state.step === LAST ? slots.handoff : slots.top;
  if (invite.parentElement !== slot) slot.appendChild(invite);
  renderInviteState();
}

function renderInviteState() {
  if (!invite) return;
  const flipped = state.step === LAST;
  const compact = invite.classList.contains('is-compact');
  const expanded = !compact || flipped || state.inviteOpen;
  invite.classList.toggle('is-expanded', expanded);
  const toggle = invite.querySelector('[data-invite-toggle]');
  toggle.setAttribute('aria-expanded', String(expanded));
  if (invite.classList.contains('is-flipped') !== flipped) {
    if (flipped && compact) {
      // show the back face before turning, so the card can size itself
      invite.classList.add('is-turning');
      requestAnimationFrame(() => requestAnimationFrame(() => invite.classList.add('is-flipped')));
    } else invite.classList.toggle('is-flipped', flipped);
    if (!flipped) invite.classList.remove('is-turning');
  }
  const front = invite.querySelector('[data-face="front"]');
  const back = invite.querySelector('[data-face="back"]');
  front.inert = flipped; back.inert = !flipped;
  front.setAttribute('aria-hidden', String(flipped));
  back.setAttribute('aria-hidden', String(!flipped));
}

/* Render ------------------------------------------------------------------------------- */
function render({ calendar = false } = {}) {
  if (!dlg) return;
  const id = STEP_IDS[state.step];

  // progress
  dlg.querySelectorAll('[data-go]').forEach((b, i) => {
    const done = i !== state.step && i <= state.reached;
    b.dataset.state = i === state.step ? 'current' : done ? 'done' : 'todo';
    if (i === state.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    if (i <= state.reached) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true');
    b.querySelector('.visually-hidden').textContent = `${stepLabel(i)}${i === state.step ? ', current' : done ? ', done' : ''}`;
  });
  dlg.querySelector('.booking-segs').setAttribute('aria-label', stepLabel());
  dlg.querySelector('[data-count-label]').textContent = `${state.step + 1} of ${STEPS.length}`;
  dlg.querySelectorAll('.booking-step').forEach((s) => { s.hidden = s.dataset.step !== id; });
  dlg.dataset.current = id;

  // dates
  dlg.querySelector('[data-tile-value="in"]').innerHTML = dateTile(state.checkIn);
  dlg.querySelector('[data-tile-value="out"]').innerHTML = dateTile(state.checkOut);
  const choosingOut = state.checkIn && !state.checkOut;
  dlg.querySelector('[data-tile="in"]').classList.toggle('is-active', !choosingOut);
  dlg.querySelector('[data-tile="out"]').classList.toggle('is-active', !!choosingOut);
  const n = nights();
  const nightsEl = dlg.querySelector('[data-nights]');
  nightsEl.textContent = n ? `${n} ${n === 1 ? 'night' : 'nights'}` : choosingOut ? 'Now your departure' : 'Arrival first, then departure';
  nightsEl.classList.toggle('is-count', !!n);
  dlg.querySelector('[data-clear-dates]').hidden = !state.checkIn;
  if (calendar || id === 'dates') renderCalendar();

  // villa
  dlg.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(state.filter === b.dataset.filter)));
  dlg.querySelectorAll('[data-villa-row]').forEach((row) => {
    const v = row.dataset.villaRow;
    row.hidden = v !== 'later' && !!state.filter && !row.dataset.tags.split(' ').includes(state.filter);
    row.querySelector('input').checked = v === 'later' ? state.villaLater : state.villa === v;
  });

  // guests
  ['adults', 'children'].forEach((k) => {
    dlg.querySelector(`[data-out="${k}"]`).textContent = state[k];
    dlg.querySelectorAll(`[data-count="${k}"]`).forEach((b) => {
      const atEdge = Number(b.dataset.delta) < 0 ? state[k] <= LIMITS[k][0] : state[k] >= LIMITS[k][1];
      if (atEdge) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
    });
  });
  renderAges();
  const fam = dlg.querySelector('[data-family]');
  fam.hidden = !(state.children > 0 && (!isFamily(state.villa) || state.familySwitched));
  fam.querySelectorAll('[data-family-villa]').forEach((b) => b.setAttribute('aria-pressed', String(state.villa === b.dataset.familyVilla)));

  // plan
  dlg.querySelectorAll('input[name="bk-plan"]').forEach((r) => { r.checked = state.plan === r.value; });
  const dn = dlg.querySelector('[data-diamond-note]');
  const short = n && plans.diamond.minNights && n < plans.diamond.minNights;
  dn.hidden = !short;
  if (short) dn.textContent = `Your current dates give ${count(n, 'night', 'nights')}.`;

  // extras
  dlg.querySelectorAll('[data-extra]').forEach((b) => b.setAttribute('aria-pressed', String(state.extras.includes(b.dataset.extra))));

  // details
  const chip = dlg.querySelector('[data-offer-chip]');
  chip.hidden = !state.offer;
  if (state.offer) {
    const o = offerById[state.offer];
    chip.querySelector('[data-offer-text]').textContent = `Offer: ${o.code}`;
    chip.querySelector('[data-offer-cond]').textContent = o.condition;
  }
  ['first', 'last', 'email', 'requests', 'promo'].forEach((k) => {
    const f = form.elements[k];
    if (f && f.value !== state[k] && document.activeElement !== f) f.value = state[k];
  });

  // actions
  const last = state.step === LAST;
  backBtn.hidden = state.step === 0;
  actions.classList.toggle('is-first', state.step === 0);
  actions.classList.toggle('is-last', last);
  nextBtn.hidden = last;
  goLink.hidden = !last;
  goNote.hidden = !last;
  if (!last) {
    const m = missing();
    const label = id === 'details' ? 'Review your invitation' : m ? m.label : 'Continue';
    nextBtn.innerHTML = `${esc(label)}${m ? '' : svg.arrow}`;
    nextBtn.classList.toggle('is-waiting', !!m);
  }

  renderInvite();
}

/* Mobile sheet: drag the handle down to close ------------------------------------------- */
function initDrag() {
  const head = dlg.querySelector('.booking-head');
  const grip = dlg.querySelector('.booking-grip');
  let y0 = 0, dy = 0, t0 = 0, dragging = false, id = null;
  const down = (e) => {
    if (!mqSheet.matches || e.target.closest('button, a') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    dragging = true; y0 = e.clientY; dy = 0; t0 = performance.now(); id = e.pointerId;
    panel.style.transition = 'none';
    e.currentTarget.setPointerCapture?.(id);
  };
  const move = (e) => {
    if (!dragging || e.pointerId !== id) return;
    dy = Math.max(0, e.clientY - y0);
    panel.style.transform = `translateY(${dy}px)`;
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    const v = dy / Math.max(1, performance.now() - t0);
    panel.style.transition = '';
    panel.style.transform = '';
    if (dy > 110 || (dy > 30 && v > 0.6)) closeDialog(dlg);
  };
  [head, grip].forEach((el) => {
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });
}
