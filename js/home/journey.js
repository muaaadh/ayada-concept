/* Home 2, fifty-five minutes south.
   A dot travels the journey line as you scroll (scrubbed, no pin) and each stop
   lights up as the dot reaches it. Horizontal on wide screens, vertical on phones.
   Reduced motion and no JavaScript keep the static version: every stop lit, dot arrived. */
import { motion } from '../site.js';

export function init(section) {
  const route = section?.querySelector('[data-journey-route]');
  const dot = route?.querySelector('[data-journey-dot]');
  const fill = route?.querySelector('[data-journey-fill]');
  const stops = route ? [...route.querySelectorAll('[data-journey-stop]')] : [];
  const { gsap, ScrollTrigger } = motion;
  if (!route || !dot || !fill || !stops.length || !gsap || !ScrollTrigger || motion.reduced) return;

  const mm = gsap.matchMedia();
  mm.add({
    wide: '(min-width: 760px) and (prefers-reduced-motion: no-preference)',
    narrow: '(max-width: 759px) and (prefers-reduced-motion: no-preference)',
  }, (ctx) => {
    const { wide, narrow } = ctx.conditions;
    if (!wide && !narrow) return undefined;

    route.classList.add('is-live');
    let length = 0;
    let marks = [];
    const prog = { p: 0 };

    // where along the line each stop begins (0..1), so it lights as the dot arrives
    const measure = () => {
      const r = route.getBoundingClientRect();
      length = wide ? r.width : r.height;
      marks = stops.map((s) => {
        const b = s.getBoundingClientRect();
        return length ? (wide ? b.left - r.left : b.top - r.top) / length : 0;
      });
    };
    const render = () => {
      const p = prog.p;
      const d = p * length;
      dot.style.transform = wide ? `translate3d(${d}px, 0, 0)` : `translate3d(0, ${d}px, 0)`;
      fill.style.transform = wide ? `scaleX(${p})` : `scaleY(${p})`;
      stops.forEach((s, i) => s.classList.toggle('is-lit', p > 0 && p >= marks[i]));
      route.classList.toggle('is-arrived', p >= 0.995);
    };

    measure();
    render();
    gsap.to(prog, {
      p: 1,
      ease: 'none',
      onUpdate: render,
      scrollTrigger: {
        trigger: route,
        start: wide ? 'top bottom' : 'top 74%',
        end: wide ? 'top 62%' : 'bottom 50%',
        scrub: 0.6,
        onRefresh: () => { measure(); render(); },
      },
    });

    return () => {
      route.classList.remove('is-live', 'is-arrived');
      dot.style.transform = '';
      fill.style.transform = '';
      stops.forEach((s) => s.classList.remove('is-lit'));
    };
  });

  // if the section is ever removed, release its triggers
  const parent = section.parentNode;
  if (parent && 'MutationObserver' in window) {
    const mo = new MutationObserver(() => {
      if (section.isConnected) return;
      mo.disconnect();
      mm.revert();
    });
    mo.observe(parent, { childList: true });
  }
}
