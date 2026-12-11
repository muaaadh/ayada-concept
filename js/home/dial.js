/* Home 4: the dining dial.
   The section ships as a plain list of the ten venues. With motion allowed,
   this builds a dial on top: the section pins for about two screens, the ring
   of names turns so each venue reaches the top, and the round photo in the
   centre crossfades to it. Labels are buttons that turn the dial. */
import { motion } from '../site.js';
import { venues } from '../data.js';

const byId = Object.fromEntries(venues.map((v) => [v.id, v]));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RING = 48;        // ring radius, % of the dial (SVG units)
const LABEL_R = 0.445;  // outer edge of the labels, share of the dial width
const PHOTO_SIZES = '(min-width: 700px) and (min-aspect-ratio: 5/4) 34vh, 36vw';

/* break a name onto two lines at the space nearest its middle (narrow dials only) */
function twoLines(name) {
  const mid = name.length / 2;
  let best = -1;
  for (let i = 0; i < name.length; i++) if (name[i] === ' ' && (best === -1 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  if (best === -1) return esc(name);
  return `${esc(name.slice(0, best))}<br class="dial-br"> ${esc(name.slice(best + 1))}`;
}

function build(section) {
  const { gsap, ScrollTrigger } = motion;
  const inner = section.querySelector('[data-dial-inner]');
  const stage = section.querySelector('[data-dial-stage]');
  const items = [...section.querySelectorAll('[data-dial-list] [data-venue]')];
  if (!inner || !stage || items.length < 2) return null;
  const N = items.length;
  const STEP = 360 / N;
  const LAST = (N - 1) * STEP;

  const rows = items.map((li) => {
    const v = byId[li.dataset.venue] || {};
    return {
      li,
      name: li.querySelector('.dial-item__name')?.textContent.trim() || v.name,
      kind: li.querySelector('.dial-item__kind')?.textContent.trim() || v.kind || '',
      when: li.querySelector('.dial-item__when')?.textContent.trim() || v.when || '',
      whenShort: v.whenShort || li.querySelector('.dial-item__when')?.textContent.trim() || '',
    };
  });

  /* Markup ------------------------------------------------------------------ */
  const ticks = rows.map((_, i) => {
    const a = (i * STEP * Math.PI) / 180;
    return `<circle cx="${(50 + RING * Math.sin(a)).toFixed(3)}" cy="${(50 - RING * Math.cos(a)).toFixed(3)}" r=".62"/>`;
  }).join('');
  const face = document.createElement('div');
  face.className = 'dial-face';
  face.innerHTML = `
    <svg class="dial-ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle class="dial-ring__track" cx="50" cy="50" r="${RING}" pathLength="100" transform="rotate(-90 50 50)"/>
      <circle class="dial-ring__pointer" cx="50" cy="${50 - RING}" r="1.75"/>
      <g class="dial-ring__ticks">${ticks}</g>
    </svg>
    <div class="dial-centre" aria-hidden="true">
      <div class="dial-photo"></div>
      <div class="dial-caption">${rows.map((r) => `
        <p class="dial-cap"><span class="dial-cap__name">${esc(r.name)}</span>${r.kind.toLowerCase() === r.name.toLowerCase() ? '' : `<span class="dial-cap__meta">${esc(r.kind)}</span>`}<span class="dial-cap__meta">${esc(r.whenShort)}</span></p>`).join('')}
      </div>
    </div>
    <div class="dial-labels" role="group" aria-label="Turn the dial to a venue">${rows.map((r, i) => `
      <button class="dial-label" type="button" data-i="${i}">${twoLines(r.name)}</button>`).join('')}
    </div>`;
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');

  // The centre photos reuse the list's own images (same files, sized for the dial).
  const photoBox = face.querySelector('.dial-photo');
  const imgs = items.map((li, i) => {
    const fig = li.querySelector('.dial-item__photo');
    const src = fig?.querySelector('img');
    const img = src ? src.cloneNode(false) : document.createElement('img');
    img.alt = '';
    img.sizes = PHOTO_SIZES;
    img.removeAttribute('class');
    img.style.objectPosition = fig?.style.getPropertyValue('--focal') || '50% 50%';
    // only the first two load now; the rest follow as the dial turns
    if (i > 1) {
      img.dataset.src = img.getAttribute('src') || '';
      img.dataset.srcset = img.getAttribute('srcset') || '';
      img.removeAttribute('srcset');
      img.removeAttribute('src');
    }
    photoBox.appendChild(img);
    return img;
  });
  const prime = (i) => {
    for (let j = i - 1; j <= i + 2; j++) {
      const img = imgs[j];
      if (!img || !img.dataset.src) continue;
      img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      delete img.dataset.src;
      delete img.dataset.srcset;
    }
  };

  section.classList.add('is-dial');
  stage.appendChild(face);
  stage.appendChild(live);

  const labels = [...face.querySelectorAll('.dial-label')];
  const caps = [...face.querySelectorAll('.dial-cap')];
  const tickGroup = face.querySelector('.dial-ring__ticks');

  /* Drawing ------------------------------------------------------------------ */
  let size = face.clientWidth || 1;
  let rot = 0;
  let active = -1;

  const setActive = (i) => {
    if (i === active) return;
    active = i;
    labels.forEach((b, j) => {
      b.classList.toggle('is-active', j === i);
      if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    imgs.forEach((im, j) => im.classList.toggle('is-active', j === i));
    caps.forEach((c, j) => c.classList.toggle('is-active', j === i));
    prime(i);
  };

  const render = () => {
    const c0 = size / 2;
    const rl = size * LABEL_R;
    for (let i = 0; i < N; i++) {
      const deg = i * STEP - rot;
      const a = (deg * Math.PI) / 180;
      const s = Math.sin(a), c = Math.cos(a);
      const x = c0 + rl * s, y = c0 - rl * c;
      const off = (((deg % 360) + 540) % 360) - 180;       // -180..180, 0 = top
      const near = Math.max(0, 1 - Math.abs(off) / STEP);
      const k = 1 + 0.16 * near * near;
      // anchor each label by its outer edge, so it always sits inside the ring
      labels[i].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(${(-50 - 50 * s).toFixed(2)}%, ${(-50 + 50 * c).toFixed(2)}%) scale(${k.toFixed(3)})`;
    }
    tickGroup.setAttribute('transform', `rotate(${(-rot).toFixed(2)} 50 50)`);
    setActive(Math.min(N - 1, Math.max(0, Math.round(rot / STEP))));
  };

  // a 1px ring at any size (the dash animation needs real user units, not a non-scaling stroke)
  const track = face.querySelector('.dial-ring__track');
  const hairline = () => track.setAttribute('stroke-width', (100 / size).toFixed(4));
  const ro = new ResizeObserver(() => { size = face.clientWidth || size; hairline(); render(); });
  ro.observe(face);
  hairline();
  render();

  /* Scroll: pin for two screens, turn the ring, snap to each venue ------------ */
  const state = { rot: 0 };
  const turn = gsap.to(state, {
    rot: LAST,
    ease: 'none',
    onUpdate: () => { rot = state.rot; render(); },
    scrollTrigger: {
      trigger: inner,
      start: 'top top',
      end: () => `+=${Math.round((document.documentElement.clientHeight || window.innerHeight) * 2)}`,
      pin: inner,
      pinSpacing: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
      // once the dial is in hand, fetch every photo so a quick turn never shows an empty circle
      onToggle: (self) => { if (self.isActive) for (let i = 0; i < N; i += 3) prime(i + 1); },
    },
  });
  const st = turn.scrollTrigger;

  /* Entrance: the ring draws itself, the names arrive, the photo opens -------- */
  const marks = face.querySelectorAll('.dial-ring__ticks, .dial-ring__pointer');
  gsap.set(track, { strokeDasharray: '100 100', strokeDashoffset: 100 });
  gsap.set([labels, marks], { opacity: 0 });
  gsap.set(photoBox, { clipPath: 'circle(16% at 50% 50%)' });
  const intro = gsap.timeline({ paused: true })
    .to(track, { strokeDashoffset: 0, duration: motion.DUR_L, ease: motion.ease })
    .to(photoBox, { clipPath: 'circle(50% at 50% 50%)', duration: motion.DUR_L, ease: motion.ease }, 0.1)
    .to(marks, { opacity: 1, duration: motion.DUR_S, ease: motion.ease }, 0.2)
    .to(labels, { opacity: 1, duration: motion.DUR_S, ease: motion.ease, stagger: 0.05 }, 0.25);
  ScrollTrigger.create({ trigger: face, start: 'top 82%', once: true, onEnter: () => intro.play() });

  /* Labels: click or Enter turns the dial to that venue ----------------------- */
  const goTo = (i) => {
    const y = st.start + (st.end - st.start) * (i / (N - 1));
    const dist = Math.abs(i - Math.round(rot / STEP));
    if (motion.lenis) motion.lenis.scrollTo(y, { duration: Math.min(1.8, 0.9 + dist * 0.12), easing: motion.ease });
    else window.scrollTo({ top: y, behavior: 'smooth' });
    const r = rows[i];
    live.textContent = [r.name, r.kind.toLowerCase() === r.name.toLowerCase() ? '' : r.kind, r.when].filter(Boolean).join('. ') + '.';
  };
  const onClick = (e) => {
    const b = e.target.closest('.dial-label');
    if (b) goTo(Number(b.dataset.i));
  };
  const onKey = (e) => {
    const b = e.target.closest('.dial-label');
    if (!b || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End')) return;
    e.preventDefault();
    const i = Number(b.dataset.i);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + N) % N;
    labels[next].focus({ preventScroll: true });
    goTo(next);
  };
  face.addEventListener('click', onClick);
  face.addEventListener('keydown', onKey);

  return {
    destroy() {
      ro.disconnect();
      face.removeEventListener('click', onClick);
      face.removeEventListener('keydown', onKey);
      intro.kill();
      face.remove();
      live.remove();
      section.classList.remove('is-dial');
    },
  };
}

export function init(section) {
  if (!section) return;
  const { gsap, ScrollTrigger } = motion;
  if (!gsap || !ScrollTrigger || !('ResizeObserver' in window)) return;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const dial = build(section);
    return () => dial?.destroy();
  });
  // if the section is ever taken out of the page, let its triggers go too
  const parent = section.parentNode;
  if (parent) {
    const mo = new MutationObserver(() => { if (!section.isConnected) { mm.revert(); mo.disconnect(); } });
    mo.observe(parent, { childList: true });
  }
}
