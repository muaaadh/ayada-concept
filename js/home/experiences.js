/* Home, experiences: on phones the mosaic is a swipeable rail; a slim bar shows
   how far along it you are. Everything else is static markup and CSS. */
export function init(section) {
  const rail = section?.querySelector('[data-experiences-rail]');
  const bar = section?.querySelector('[data-experiences-progress]');
  if (rail && bar) trackRail(rail, bar);
}

/* slim progress bar: thumb width = visible share, position = scroll share */
export function trackRail(rail, bar) {
  const thumb = bar.firstElementChild;
  if (!thumb) return;
  let raf = 0;
  const paint = () => {
    raf = 0;
    const max = rail.scrollWidth - rail.clientWidth;
    const size = rail.scrollWidth ? Math.min(1, rail.clientWidth / rail.scrollWidth) : 1;
    const p = max > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / max)) : 0;
    thumb.style.setProperty('--size', `${(size * 100).toFixed(2)}%`);
    // translateX is relative to the thumb's own width
    thumb.style.setProperty('--x', `${size < 1 ? ((p * (1 - size)) / size) * 100 : 0}%`);
    bar.hidden = max <= 1;
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
  rail.addEventListener('scroll', queue, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(rail);
  else window.addEventListener('resize', queue);
  paint();
}
