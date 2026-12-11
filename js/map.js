/* Ayada Maldives, concept by Dheemi Studio.
   map.js: the drawn resort map, shared by index.html#map and island.html#map.
   The markup (SVG, numbered markers, legend) is static; this adds the place card,
   the filters, keyboard movement between markers and the arrival of the markers.
   Facts on the cards come from data.js. */
import { motion } from './site.js';
import { villaById, venues, activities, journey, spa, weddings, bedroomLabel, poolLabel } from './data.js';

const venueById = Object.fromEntries(venues.map((v) => [v.id, v]));
const activityById = Object.fromEntries(activities.map((a) => [a.id, a]));
const WORDS = ['no', 'one', 'two', 'three', 'four'];
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const sentence = (s) => (/[.?]$/.test(s) ? s : `${s}.`);
const firstSentence = (s) => s.split(/(?<=\.)\s+/)[0];

/* One short fact per place, taken from data.js */
function factFor(ref) {
  const [type, id] = ref.split(':');
  if (type === 'villa') {
    const v = villaById[id];
    if (!v) return '';
    const parts = [v.sqm];
    if (v.floors) parts.push(`${WORDS[v.floors] || v.floors} floors`);
    parts.push(lower(bedroomLabel(v.bedrooms)));
    parts.push(v.pool ? lower(poolLabel(v)) : 'private garden');
    return sentence(parts.join(', '));
  }
  if (type === 'villas' && id === 'beach') {
    const a = villaById['beach-villa'], b = villaById['beach-suite'];
    return a && b ? `${a.name} ${a.sqm}, ${b.name} ${b.sqm}.` : '';
  }
  if (type === 'venue') {
    const v = venueById[id];
    return v ? sentence(v.when) : '';
  }
  if (type === 'activity') {
    const a = activityById[id];
    if (!a) return '';
    if (id === 'diving') return sentence(a.lines[1]);
    if (id === 'watersports') return sentence(a.hours[0].value);
    if (id === 'zuzuu-kids-club') return `${firstSentence(a.lines[1])} Open ${a.hours[0].value}.`;
    if (id === 'sports-recreation') return sentence(a.hours.map((h, i) => `${i ? lower(h.label) : h.label} ${h.value}`).join(', '));
    return sentence(a.lines[0]);
  }
  if (type === 'spa') {
    const [size, villas, hammam] = spa.facts;
    return `${size.value}, ${villas.value} ${lower(villas.label)} and a ${lower(hammam.label)}.`;
  }
  if (type === 'wedding') return firstSentence(weddings.settings[0].line);
  if (type === 'arrival') return journey.steps[2].detail;
  return '';
}

const STATUS = {
  all: (n) => `Showing all ${n} places`,
  stay: (n) => `Showing ${n} places to stay`,
  dine: (n) => `Showing ${n} places to eat and drink`,
  spa: () => 'Showing AySpa and the White Room',
  play: (n) => `Showing ${n} places to play`,
};

export function init(sectionEl) {
  const root = sectionEl?.querySelector('[data-island-map]');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = 'true';

  const stage = root.querySelector('.map-stage');
  const layer = root.querySelector('.map-markers');
  const pop = root.querySelector('.map-pop');
  const status = root.querySelector('[data-map-status]');
  const markers = [...root.querySelectorAll('.map-marker')].sort((a, b) => a.dataset.n - b.dataset.n);
  const filters = [...root.querySelectorAll('[data-filter]')];
  const groups = [...root.querySelectorAll('.map-legend__group')];
  const legendLinks = [...root.querySelectorAll('.map-legend__link')];
  if (!stage || !layer || !pop || !markers.length) return;

  const q = (sel) => pop.querySelector(sel);
  const ui = {
    n: q('[data-pop-n]'), kind: q('[data-pop-kind]'), name: q('[data-pop-name]'), fact: q('[data-pop-fact]'),
    link: q('[data-pop-link]'), cta: q('[data-pop-cta]'), sr: q('[data-pop-sr]'), close: q('[data-pop-close]'),
  };
  const nameOf = (m) => m.querySelector('.map-marker__name')?.textContent.trim() || '';
  const markerByN = new Map(markers.map((m) => [m.dataset.n, m]));
  const linkByN = new Map(legendLinks.map((a) => [a.dataset.n, a]));

  // Wake the static markup
  layer.removeAttribute('aria-hidden');
  markers.forEach((m) => {
    m.disabled = false;
    m.setAttribute('aria-expanded', 'false');
    m.setAttribute('aria-controls', pop.id);
    m.setAttribute('aria-haspopup', 'dialog');
  });
  root.classList.add('is-ready');

  /* Place card ------------------------------------------------------------- */
  let current = null;
  let hideTimer = 0;

  function fill(m) {
    const ref = m.dataset.ref;
    const name = nameOf(m);
    ui.n.textContent = m.dataset.n;
    ui.kind.textContent = m.dataset.kind || '';
    ui.name.textContent = name;
    const fact = factFor(ref);
    ui.fact.textContent = fact;
    ui.fact.hidden = !fact;
    ui.link.href = m.dataset.href;
    ui.cta.textContent = ref === 'arrival' ? 'Getting here' : 'Discover';
    ui.sr.textContent = ref === 'arrival' ? '' : ` ${name}`;
  }

  // Beside the marker if it fits, otherwise below or above; always inside the card,
  // and on screen where possible (the part of the card the visitor can see comes first).
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function place(m) {
    const W = layer.clientWidth, H = layer.clientHeight;
    const lr = layer.getBoundingClientRect();
    const mr = m.getBoundingClientRect();
    const mx = mr.left + mr.width / 2 - lr.left;
    const my = mr.top + mr.height / 2 - lr.top;
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const pad = W < 520 ? 12 : 18;
    const gap = mr.width / 2 + 12;
    // vertical band that is both inside the card and inside the viewport (below the header)
    const seeTop = clamp(84 - lr.top, pad, H - pad);
    const seeBottom = clamp(window.innerHeight - 16 - lr.top, pad, H - pad);
    const fits = (o, top, bottom) => o.x >= pad && o.x + w <= W - pad
      && (o.side ? bottom - top >= h : o.y >= top && o.y + h <= bottom);
    const options = [
      { x: mx + gap, y: my - h / 2, side: true },
      { x: mx - gap - w, y: my - h / 2, side: true },
      { x: clamp(mx - w / 2, pad, W - pad - w), y: my + gap, side: false },
      { x: clamp(mx - w / 2, pad, W - pad - w), y: my - gap - h, side: false },
    ];
    let band = [seeTop, seeBottom];
    let pick = options.find((o) => fits(o, seeTop, seeBottom));
    if (!pick) { band = [pad, H - pad]; pick = options.find((o) => fits(o, pad, H - pad)) || (H - my >= my ? options[2] : options[3]); }
    const x = clamp(pick.x, pad, Math.max(pad, W - pad - w));
    const y = clamp(pick.y, band[0], Math.max(band[0], band[1] - h));
    pop.style.left = `${Math.round(x)}px`;
    pop.style.top = `${Math.round(y)}px`;
    pop.style.setProperty('--ox', `${Math.round(mx - x)}px`);
    pop.style.setProperty('--oy', `${Math.round(my - y)}px`);
    return { top: lr.top + y, bottom: lr.top + y + h };
  }

  // If the card still sits partly off screen, glide just enough to show it
  function reveal({ top, bottom }) {
    const over = bottom - (window.innerHeight - 16);
    const under = 84 - top;
    const dy = over > 0 ? over : under > 0 ? -under : 0;
    if (!dy) return;
    if (motion.lenis) motion.lenis.scrollTo(window.scrollY + dy, { duration: 0.9, easing: motion.ease });
    else window.scrollBy({ top: dy, behavior: motion.reduced ? 'auto' : 'smooth' });
  }

  function open(m) {
    clearTimeout(hideTimer);
    if (current && current !== m) current.setAttribute('aria-expanded', 'false');
    current = m;
    fill(m);
    m.after(pop); // reading and Tab order: marker, its card, the next marker
    pop.classList.remove('is-open');
    pop.hidden = false;
    pop.inert = false;
    const box = place(m);
    m.setAttribute('aria-expanded', 'true');
    void pop.offsetWidth;
    if (motion.reduced) pop.classList.add('is-open');
    else requestAnimationFrame(() => pop.classList.add('is-open'));
    pop.focus({ preventScroll: true });
    reveal(box);
  }

  function close({ focus = false } = {}) {
    if (!current) return;
    const m = current;
    current = null;
    m.setAttribute('aria-expanded', 'false');
    pop.classList.remove('is-open');
    pop.inert = true; // nothing in a closing card can take focus
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!current) pop.hidden = true; }, motion.reduced ? 0 : 480);
    if (focus) m.focus({ preventScroll: true });
  }

  markers.forEach((m) => {
    m.addEventListener('click', () => (current === m ? close() : open(m)));
    m.addEventListener('pointerenter', () => linkByN.get(m.dataset.n)?.classList.add('is-hint'));
    m.addEventListener('pointerleave', () => linkByN.get(m.dataset.n)?.classList.remove('is-hint'));
  });
  ui.close.addEventListener('click', () => close({ focus: true }));
  ui.link.addEventListener('click', () => close());

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) {
      e.preventDefault();
      e.stopPropagation();
      close({ focus: true });
    }
  });
  // Leaving the card for anything but its marker closes it quietly
  pop.addEventListener('focusout', (e) => {
    const to = e.relatedTarget;
    if (!current || !to || pop.contains(to) || to === current) return;
    close();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!current || pop.contains(e.target) || e.target.closest?.('.map-marker')) return;
    close();
  });

  /* Arrow keys move between the visible markers, in number order */
  layer.addEventListener('keydown', (e) => {
    const m = e.target.closest('.map-marker');
    if (!m) return;
    const live = markers.filter((x) => !x.classList.contains('is-dim'));
    const i = live.indexOf(m);
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = live[(i + 1) % live.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = live[(i - 1 + live.length) % live.length];
    else if (e.key === 'Home') next = live[0];
    else if (e.key === 'End') next = live[live.length - 1];
    if (!next) return;
    e.preventDefault();
    if (current) close();
    next.focus();
  });

  /* Filters ---------------------------------------------------------------- */
  function setFilter(f) {
    let shown = 0;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
    markers.forEach((m) => {
      const on = f === 'all' || m.dataset.group === f;
      m.classList.toggle('is-dim', !on);
      m.tabIndex = on ? 0 : -1;
      if (on) shown++;
    });
    groups.forEach((g) => g.classList.toggle('is-dim', !(f === 'all' || g.dataset.group === f)));
    if (current?.classList.contains('is-dim')) close();
    if (status) status.textContent = (STATUS[f] || STATUS.all)(shown);
  }
  filters.forEach((b, i) => {
    b.addEventListener('click', () => setFilter(b.dataset.filter));
    b.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      filters[(i + step + filters.length) % filters.length].focus();
    });
  });

  /* Legend and map point at each other ----------------------------------- */
  legendLinks.forEach((a) => {
    const m = markerByN.get(a.dataset.n);
    if (!m) return;
    const on = () => { if (m !== current) m.classList.add('is-hint'); };
    const off = () => m.classList.remove('is-hint');
    a.addEventListener('pointerenter', on);
    a.addEventListener('pointerleave', off);
    a.addEventListener('focus', on);
    a.addEventListener('blur', off);
  });

  /* Keep the card beside its marker when the card resizes ------------------ */
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { if (current) place(current); }).observe(layer);
  }

  /* Markers arrive one by one as the map comes into view (never with reduced motion) */
  const settle = () => root.classList.add('is-in', 'is-settled');
  if (motion.reduced || !('IntersectionObserver' in window)) {
    settle();
  } else {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      io.disconnect();
      root.classList.add('is-in');
      setTimeout(() => root.classList.add('is-settled'), 240 + markers.length * 40 + motion.DUR_S * 1000);
    }, { threshold: 0.2 });
    io.observe(stage);
  }
}
