/* Home 8: a white room in the middle of the island.
   - While the section is in view the page fades from Shell to --white-room and back
     (a scrubbed tween; reduced motion and no-JS get a rounded white section card).
   - "See the settings" opens a bottom sheet with the three wedding settings. */
import { motion, openDialog } from '../site.js';

const SHELL = [247, 242, 234];   // --shell  #F7F2EA
const WHITE = [252, 251, 248];   // --white-room  #FCFBF8

const mix = (w) => `rgb(${SHELL.map((c, i) => Math.round(c + (WHITE[i] - c) * w)).join(', ')})`;

function initSettings(section) {
  const link = section.querySelector('[data-whiteroom-settings]');
  const dlg = section.querySelector('#whiteroom-settings');
  if (!link || !dlg) return;
  // With JS the link becomes a real button that opens the sheet
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = link.className;
  btn.textContent = link.textContent.trim();
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-controls', dlg.id);
  link.replaceWith(btn);
  btn.addEventListener('click', () => openDialog(dlg, btn));
  // warm the sheet's photos before it opens
  const warm = () => dlg.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  btn.addEventListener('pointerenter', warm, { once: true });
  btn.addEventListener('focus', warm, { once: true });
}

function initFade(section) {
  const { gsap, ScrollTrigger } = motion;
  if (!gsap || !ScrollTrigger) { section.classList.add('whiteroom--static'); return; }
  const body = document.body;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const state = { w: 0 };
    let mine = '';
    // Only ever undo our own colour, so other sections can tint the page too
    const paint = () => {
      if (state.w <= 0.001) {
        if (mine && body.style.backgroundColor === mine) body.style.backgroundColor = '';
        mine = '';
        return;
      }
      body.style.backgroundColor = mix(state.w);
      mine = body.style.backgroundColor;
    };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: paint,
      scrollTrigger: { trigger: section, start: 'top 82%', end: 'bottom 18%', scrub: 0.8 },
    });
    tl.to(state, { w: 1, duration: 0.3 })
      .to(state, { w: 0, duration: 0.3 }, 0.7);
    return () => { state.w = 0; paint(); };
  });
}

export function init(section) {
  if (!section) return;
  initSettings(section);
  initFade(section);
}
