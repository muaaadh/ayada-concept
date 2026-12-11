/* Home villas: the portrait carousel. Drag, snap and the round arrows come from
   initRail (site.js); this adds the slim progress line, quiet arrow end states
   and left/right arrow keys between cards. */
import { initRail } from '../site.js';

export function init(section) {
  if (!section) return;
  const rail = section.querySelector('[data-villas-rail]');
  if (!rail) return;
  initRail(rail);
  const bar = section.querySelector('[data-villas-progress]');
  const prev = section.querySelector('[data-rail-prev]');
  const next = section.querySelector('[data-rail-next]');

  let raf = 0;
  const update = () => {
    raf = 0;
    const max = rail.scrollWidth - rail.clientWidth;
    const frac = rail.scrollWidth > 0 ? Math.min(1, rail.clientWidth / rail.scrollWidth) : 1;
    const p = max > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / max)) : 0;
    if (bar) {
      bar.style.setProperty('--villas-frac', `${(frac * 100).toFixed(2)}%`);
      bar.style.setProperty('--villas-x', `${(p * (1 / frac - 1) * 100).toFixed(2)}%`);
    }
    prev?.setAttribute('aria-disabled', String(rail.scrollLeft <= 2));
    next?.setAttribute('aria-disabled', String(max <= 2 || rail.scrollLeft >= max - 2));
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
  rail.addEventListener('scroll', schedule, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(rail);
  else window.addEventListener('resize', schedule);
  update();

  // left and right arrow keys move between the cards' links
  const links = [...rail.querySelectorAll('.villas-card__link')];
  rail.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = links.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(links.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
    links[j].focus();
  });
}
