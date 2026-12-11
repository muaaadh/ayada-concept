/* surf page: the surf year (season tabs), today's place in it, and the "Now" chip.
   Everything readable is already in surf.html; this only adds the behaviour. */
import './site.js';
import { motion } from './site.js';
import { seasons, currentSeason } from './data.js';

const nowId = currentSeason();
const nowSeason = seasons.find((s) => s.id === nowId);

/* "Now: mid-November to mid-February" on the hero photo */
function initNowChip() {
  const chip = document.querySelector('[data-surf-now-chip]');
  if (!chip || !nowSeason) return;
  const text = chip.querySelector('[data-surf-now-text]');
  const label = nowSeason.label;
  text.textContent = label.charAt(0).toLowerCase() + label.slice(1);
  chip.hidden = false;
}

/* Today as a fraction of the year, on the same 0..12 month scale as the spans */
function yearFraction(d = new Date()) {
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return (d.getMonth() + (d.getDate() - 1) / days) / 12;
}

function initYear(section) {
  const year = section.querySelector('[data-surf-year]');
  const list = section.querySelector('[data-surf-tabs]');
  if (!year || !list) return;
  const tabs = [...list.querySelectorAll('[data-season]')];
  const panels = new Map([...section.querySelectorAll('[data-season-panel]')].map((p) => [p.dataset.seasonPanel, p]));

  // "Now" tags on the current season's row and note
  section.querySelectorAll(`#season-tab-${nowId} [data-surf-now-tag], #season-${nowId} [data-surf-now-tag]`).forEach((t) => { t.hidden = false; });

  // today's line
  const line = year.querySelector('[data-surf-now-line]');
  if (line) {
    const f = yearFraction();
    line.style.setProperty('--now', f.toFixed(4));
    line.classList.toggle('is-end', f > 0.94);
    line.hidden = false;
  }

  // tabs: rows become tabs, notes become their panels
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-orientation', 'vertical');
  tabs.forEach((tab) => {
    const id = tab.dataset.season;
    const panel = panels.get(id);
    tab.setAttribute('role', 'tab');
    if (panel) {
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.setAttribute('tabindex', '0');
    }
  });

  const select = (id, { focus = false, animate = true } = {}) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.season === id;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    panels.forEach((panel, key) => {
      const on = key === id;
      const was = !panel.hidden;
      panel.hidden = !on;
      if (on && !was && animate && !motion.reduced) {
        panel.classList.remove('is-entering');
        void panel.offsetWidth;
        panel.classList.add('is-entering');
      }
    });
  };

  list.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    e.preventDefault();
    select(tab.dataset.season);
  });
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    let next = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); select(tabs[i].dataset.season); return; }
    if (next === null) return;
    e.preventDefault();
    select(tabs[next].dataset.season, { focus: true });
  });

  // a link to #season-<id> (or a reload on one) opens that season
  const fromHash = () => {
    const m = location.hash.match(/^#season-(?:tab-)?([a-z-]+)$/);
    if (m && panels.has(m[1])) { select(m[1], { animate: false }); return true; }
    return false;
  };
  if (!fromHash()) select(nowId && panels.has(nowId) ? nowId : tabs[0].dataset.season, { animate: false });
  window.addEventListener('hashchange', fromHash);

  // the season spans draw in, left to right, as the year comes into view
  if (!motion.reduced && 'IntersectionObserver' in window) {
    year.classList.add('is-armed');
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        year.classList.add('is-in');
        io.disconnect();
      }
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(year);
  }
}

initNowChip();
const seasonsSection = document.querySelector('[data-section="surf-seasons"]');
if (seasonsSection) initYear(seasonsSection);
