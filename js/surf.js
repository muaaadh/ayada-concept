/* surf page: everything readable is already in surf.html.
   This adds the breaks carousel's progress and arrow states, opens the rail at a
   linked break, and marks this season and this month in the surf calendar. */
import './site.js';
import { motion } from './site.js';
import { currentSeason } from './data.js';

/* Breaks carousel ---------------------------------------------------------------- */
function initBreaks() {
  const rail = document.getElementById('surf-breaks-rail');
  if (!rail) return;
  const bar = document.querySelector('[data-surf-progress] > span');
  const prev = document.querySelector('[data-rail-prev="surf-breaks-rail"]');
  const next = document.querySelector('[data-rail-next="surf-breaks-rail"]');

  let ticking = false;
  const update = () => {
    ticking = false;
    const max = rail.scrollWidth - rail.clientWidth;
    const pos = max > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / max)) : 0;
    const thumb = Math.min(1, rail.clientWidth / rail.scrollWidth);
    if (bar) {
      bar.style.setProperty('--thumb', thumb.toFixed(4));
      // the thumb travels the free part of the track: (1 - thumb) of its width
      bar.style.setProperty('--x', `${((pos * (1 - thumb)) / thumb * 100).toFixed(2)}%`);
    }
    if (prev) prev.disabled = rail.scrollLeft <= 2;
    if (next) next.disabled = rail.scrollLeft >= max - 2;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  rail.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // keyboard: arrow keys step the rail when it has focus
  rail.addEventListener('keydown', (e) => {
    if (e.target !== rail) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next?.click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev?.click(); }
  });

  // a link to one break (#love-charms) brings its card into the rail's view
  const showBreak = (id, { smooth = true } = {}) => {
    const card = id && rail.querySelector(`#${CSS.escape(id)}`);
    if (!card) return false;
    const item = card.closest('li') || card;
    const pad = parseFloat(getComputedStyle(rail).scrollPaddingLeft) || 0;
    rail.scrollTo({ left: Math.max(0, item.offsetLeft - pad), behavior: smooth && !motion.reduced ? 'smooth' : 'auto' });
    return true;
  };
  const fromHash = (smooth) => showBreak(decodeURIComponent(location.hash.slice(1)), { smooth });
  fromHash(false);
  window.addEventListener('hashchange', () => fromHash(true));
  // same-page links to a break: site.js glides the page down, we slide the rail across
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || url.hash.length < 2) return;
    const id = decodeURIComponent(url.hash.slice(1));
    if (rail.querySelector(`#${CSS.escape(id)}`)) requestAnimationFrame(() => showBreak(id));
  });
}

/* Surf calendar: this season, this month, bars that draw in -------------------- */
function initCalendar() {
  const cal = document.querySelector('[data-surf-cal]');
  if (!cal) return;
  const nowId = currentSeason();
  const rows = [...cal.querySelectorAll('[data-season]')];
  rows.forEach((row, i) => {
    row.style.setProperty('--row', i);
    if (row.dataset.season !== nowId) return;
    row.classList.add('is-now');
    const tag = row.querySelector('[data-surf-now]');
    if (tag) tag.hidden = false;
  });
  if (rows.some((r) => r.classList.contains('is-now'))) cal.classList.add('has-now');

  let month;
  try { month = Number(new Intl.DateTimeFormat('en-GB', { month: 'numeric', timeZone: 'Indian/Maldives' }).format(new Date())); }
  catch (e) { month = new Date().getMonth() + 1; }
  cal.querySelector(`[data-month="${month}"]`)?.classList.add('is-now');

  if (motion.reduced || !('IntersectionObserver' in window)) return;
  cal.classList.add('is-armed');
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { cal.classList.add('is-in'); io.disconnect(); }
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(cal);
}

initBreaks();
initCalendar();
