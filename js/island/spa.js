/* AySpa: the faint steam only drifts while the card is on screen. */
import { motion } from '../site.js';

export function init(section) {
  if (motion.reduced || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([en]) => {
    section.classList.toggle('is-inview', en.isIntersecting);
  }, { threshold: 0 });
  io.observe(section);
}
