/* Home 6, AySpa: the steam drifts only while the section is on screen.
   The haze itself is pure CSS (transform-only keyframes); reduced motion stills it in CSS. */
import { motion } from '../site.js';

export function init(section) {
  if (!section || motion.reduced || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    section.classList.toggle('is-steaming', entries[0].isIntersecting);
  }, { rootMargin: '10% 0px' });
  io.observe(section);
}
