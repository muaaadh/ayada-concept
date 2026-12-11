/* Home: offers. The carousel is a native scroll-snap rail (drag and the round
   arrows are wired by site.js through data-rail / data-rail-prev / data-rail-next);
   this module keeps the slim progress bar and the arrows' end states in step. */

export function init(section) {
  const carousel = section.querySelector('.offers-carousel');
  const rail = section.querySelector('#offers-rail');
  const bar = section.querySelector('.offers-progress__bar');
  if (!carousel || !rail || !bar) return;
  const prev = section.querySelector('[data-rail-prev="offers-rail"]');
  const next = section.querySelector('[data-rail-next="offers-rail"]');

  // the arrows stay focusable at the ends (aria-disabled), so keyboard focus never drops
  const setEnd = (btn, atEnd) => {
    if (!btn) return;
    if (atEnd) btn.setAttribute('aria-disabled', 'true');
    else btn.removeAttribute('aria-disabled');
  };

  let frame = 0;
  const update = () => {
    frame = 0;
    const max = rail.scrollWidth - rail.clientWidth;
    const visible = Math.min(1, rail.clientWidth / Math.max(1, rail.scrollWidth));
    const pos = max > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / max)) : 0;
    bar.style.width = `${visible * 100}%`;
    bar.style.transform = `translateX(${pos * (1 / visible - 1) * 100}%)`;
    setEnd(prev, rail.scrollLeft <= 2);
    setEnd(next, rail.scrollLeft >= max - 2);
    carousel.classList.toggle('is-static', max <= 2);
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

  rail.addEventListener('scroll', schedule, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(rail);
  else window.addEventListener('resize', schedule);
  update();
}
