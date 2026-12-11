/* Home 7, surf: the swell as a single living line.
   One SVG path, computed from the chosen season's wave (amp, period, chop),
   drifting slowly while on screen and easing between seasons over 1.2s. */
import { motion } from '../site.js';
import { seasons, currentSeason } from '../data.js';

const TAU = Math.PI * 2;
const TWEEN_MS = 1200;
const IDLE_MS = 33; // the drift is slow: about 30 frames a second is plenty

/* y offset of the line at x, for wave params p and time t (seconds) */
export function wavePath(w, h, p, t, x0 = 0, x1 = w) {
  const mid = h / 2;
  const span = Math.max(1, x1 - x0);
  const lambda = Math.min(560, Math.max(150, w / 4.4)) * p.period;
  const k = TAU / lambda;
  const om = TAU / 11; // one crest passes in about eleven seconds
  const c = p.chop;
  const breathe = 1 + 0.05 * Math.sin((t * TAU) / 14);
  const A = p.amp * h * 0.39 * breathe;
  const step = w > 1400 ? 6 : 4;
  let d = '';
  for (let x = x0; ; x += step) {
    if (x > x1) x = x1;
    const u = (x - x0) / span;
    const env = Math.pow(Math.sin(Math.PI * u), 1.5); // flat at both ends, swell in the middle
    const sets = 0.8 + 0.2 * Math.sin(k * 0.23 * x - om * 0.35 * t + 0.6); // swell arrives in sets
    const th = k * x - om * t;
    // crests a little narrower than troughs, more so when the sea is rough
    const swell = 2 * Math.pow((1 + Math.sin(th)) / 2, 1 + c * 0.9) - 1;
    const y = swell * (1 - c * 0.28)
      + c * 0.38 * Math.sin(1.83 * k * x + 1.37 * om * t + 1.1)
      + c * 0.1 * Math.sin(3.9 * k * x - 2.1 * om * t + 2.4);
    d += `${x === x0 ? 'M' : 'L'}${x.toFixed(1)} ${(mid - A * env * sets * y).toFixed(1)}`;
    if (x >= x1) break;
  }
  return d;
}

export function init(section) {
  const svg = section.querySelector('[data-surf-wave]');
  const path = svg?.querySelector('path');
  const group = section.querySelector('[data-surf-seasons]');
  const radios = [...section.querySelectorAll('[data-season]')];
  const panels = [...section.querySelectorAll('[data-season-panel]')];
  if (!svg || !path || !group || !radios.length) return;

  const byId = Object.fromEntries(seasons.map((s) => [s.id, s]));
  const nowId = currentSeason();
  let selected = byId[nowId] ? nowId : seasons[0].id;

  /* "Now" on the current season */
  const nowBtn = radios.find((b) => b.dataset.season === nowId);
  if (nowBtn) {
    nowBtn.insertAdjacentHTML('beforeend', '<span class="surf-now" aria-hidden="true">Now</span><span class="visually-hidden">, the current season</span>');
  }

  /* wave state */
  const cur = { ...byId[selected].wave };
  let from = null, to = null, tweenStart = 0;
  let W = 0, H = 0, X0 = 0, X1 = 0;
  let t = 0, raf = 0, lastDraw = 0, inView = false;
  const wrap = section.querySelector('.wrap');

  const draw = () => { if (W && H) path.setAttribute('d', wavePath(W, H, cur, t, X0, X1)); };

  const measure = () => {
    const r = svg.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    if (!W || !H) return;
    const gutter = wrap ? parseFloat(getComputedStyle(wrap).paddingLeft) || 24 : 24;
    X0 = Math.round(gutter); X1 = W - X0;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    draw();
  };

  const tick = (now) => {
    if (motion.reduced) { raf = 0; Object.assign(cur, byId[selected].wave); to = null; draw(); return; }
    raf = requestAnimationFrame(tick);
    if (!to && now - lastDraw < IDLE_MS) return;
    const dt = lastDraw ? Math.min(100, now - lastDraw) : 16;
    lastDraw = now;
    t += dt / 1000;
    if (to) {
      const p = Math.min(1, (now - tweenStart) / TWEEN_MS);
      const e = motion.ease(p);
      for (const key of ['amp', 'period', 'chop']) cur[key] = from[key] + (to[key] - from[key]) * e;
      if (p >= 1) to = null;
    }
    draw();
  };
  const start = () => { if (!raf && !motion.reduced && inView && !document.hidden) { lastDraw = 0; raf = requestAnimationFrame(tick); } };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

  /* season choice: a radio group of pills, arrow keys move and choose */
  const select = (id, { focus = false, animate = true } = {}) => {
    if (!byId[id]) return;
    selected = id;
    radios.forEach((b) => {
      const on = b.dataset.season === id;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    panels.forEach((p) => { p.hidden = p.dataset.seasonPanel !== id; });
    const target = byId[id].wave;
    if (motion.reduced || !animate || !raf) {
      Object.assign(cur, target); to = null;
      draw();
    } else {
      from = { ...cur }; to = { ...target }; tweenStart = performance.now();
    }
  };

  group.addEventListener('click', (e) => {
    const b = e.target.closest('[data-season]');
    if (b && b.dataset.season !== selected) select(b.dataset.season);
  });
  group.addEventListener('keydown', (e) => {
    const i = radios.indexOf(document.activeElement);
    if (i === -1) return;
    let n = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % radios.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + radios.length) % radios.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = radios.length - 1;
    if (n === null) return;
    e.preventDefault();
    select(radios[n].dataset.season, { focus: true });
  });

  section.classList.add('is-live');
  select(selected, { animate: false });
  measure();
  // announce later choices, not the first one
  const live = section.querySelector('[data-season-live]');
  if (live) { live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-atomic', 'true'); }

  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(svg);
  else window.addEventListener('resize', measure);

  if (motion.reduced) { svg.classList.add('is-drawn'); return; }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) { svg.classList.add('is-drawn'); start(); } else stop();
    }, { rootMargin: '80px 0px' }).observe(svg);
  } else { inView = true; svg.classList.add('is-drawn'); start(); }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}
