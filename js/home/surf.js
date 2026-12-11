/* Home, surf: the four seasons as tabs (the current one marked "Now"),
   and the slim progress bar under the breaks rail on phones.
   Without JS all four seasons are listed in full. */
import { currentSeason } from '../data.js';
import { trackRail } from './experiences.js';

export function init(section) {
  if (!section) return;
  const rail = section.querySelector('[data-surf-rail]');
  const bar = section.querySelector('[data-surf-progress]');
  if (rail && bar) trackRail(rail, bar);
  initSeasons(section);
}

function initSeasons(section) {
  const list = section.querySelector('[data-surf-tablist]');
  const wrap = section.querySelector('[data-surf-panels]');
  if (!list || !wrap) return;
  const tabs = [...list.querySelectorAll('[data-season]')];
  const panels = [...wrap.querySelectorAll('[data-season-panel]')];
  if (!tabs.length) return;

  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-orientation', 'vertical');
  list.setAttribute('aria-labelledby', 'surf-seasons-title');
  tabs.forEach((t) => {
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', `surf-panel-${t.dataset.season}`);
  });
  panels.forEach((p) => {
    p.setAttribute('role', 'tabpanel');
    p.setAttribute('aria-labelledby', `surf-tab-${p.dataset.seasonPanel}`);
    p.tabIndex = 0;
  });

  const now = currentSeason();
  const nowTab = tabs.find((t) => t.dataset.season === now);
  if (nowTab) nowTab.insertAdjacentHTML('beforeend', '<span class="surf-now" aria-hidden="true">Now</span><span class="visually-hidden">, the current season</span>');

  const select = (id, focus = false) => {
    tabs.forEach((t) => {
      const on = t.dataset.season === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach((p) => { p.hidden = p.dataset.seasonPanel !== id; });
  };

  list.addEventListener('click', (e) => {
    const t = e.target.closest('[data-season]');
    if (t) select(t.dataset.season);
  });
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    let n = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    if (n === null) return;
    e.preventDefault();
    select(tabs[n].dataset.season, true);
  });

  select(nowTab ? now : tabs[0].dataset.season);
}
