/* Island page, gallery: Ayada's own photos in an editorial mosaic (CSS), and a rounded
   lightbox: a native <dialog> opened with openDialog, prev/next round buttons, arrow keys,
   Home/End, swipe, Esc (site.js), the alt text as caption and "3 of 11".
   The photo list is read from the tiles themselves, so markup and viewer never disagree. */
import { openDialog } from '../site.js';

const SIZES = '(min-width: 760px) 86vw, 100vw';

export function init(section) {
  const dlg = section.querySelector('#gallery-lightbox');
  const items = [...section.querySelectorAll('[data-gallery-index]')];
  if (!dlg || !items.length) return;

  const photos = items.map((a) => {
    const img = a.querySelector('img');
    return { href: a.href, srcset: img?.getAttribute('srcset') || '', alt: img?.alt || '', w: Number(img?.getAttribute('width')) || 0, h: Number(img?.getAttribute('height')) || 0 };
  });
  const total = photos.length;

  const stage = dlg.querySelector('[data-lb-stage]');
  const layers = [...dlg.querySelectorAll('[data-lb-img]')];
  const caption = dlg.querySelector('[data-lb-caption]');
  const count = dlg.querySelector('[data-lb-count]');
  const status = dlg.querySelector('[data-lb-status]');
  let index = 0;
  let front = 0;

  const preload = (n) => {
    const p = photos[(n + total) % total];
    const im = new Image();
    im.sizes = SIZES;
    im.srcset = p.srcset;
    im.src = p.href;
  };

  const show = (n, { instant = false } = {}) => {
    index = (n + total) % total;
    const want = index;
    const p = photos[index];
    const next = layers[instant ? front : 1 - front];
    const prev = layers[instant ? 1 - front : front];
    next.classList.remove('is-active');
    next.alt = p.alt;
    if (p.w && p.h) { next.width = p.w; next.height = p.h; }
    next.sizes = SIZES;
    next.srcset = p.srcset;
    next.src = p.href;
    const reveal = () => {
      if (index !== want) return;
      prev.classList.remove('is-active');
      prev.setAttribute('aria-hidden', 'true');
      next.removeAttribute('aria-hidden');
      requestAnimationFrame(() => next.classList.add('is-active'));
    };
    (next.decode ? next.decode() : Promise.resolve()).then(reveal, reveal);
    front = layers.indexOf(next);
    caption.textContent = p.alt;
    count.textContent = `${index + 1} of ${total}`;
    status.textContent = `Photo ${index + 1} of ${total}. ${p.alt}`;
    preload(index + 1);
    preload(index - 1);
  };

  // Tiles: plain links to the full photo without JS; with JS they open the viewer
  items.forEach((a, i) => {
    a.setAttribute('aria-haspopup', 'dialog');
    a.setAttribute('aria-controls', dlg.id);
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      layers.forEach((l) => l.classList.remove('is-active'));
      show(i, { instant: true });
      openDialog(dlg, a);
    });
    a.addEventListener('keydown', (e) => {
      if (e.key === ' ') { e.preventDefault(); a.click(); }
    });
  });

  dlg.querySelector('[data-lb-prev]').addEventListener('click', () => show(index - 1));
  dlg.querySelector('[data-lb-next]').addEventListener('click', () => show(index + 1));

  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    else if (e.key === 'Home') { e.preventDefault(); show(0); }
    else if (e.key === 'End') { e.preventDefault(); show(total - 1); }
  });

  // Swipe on touch screens
  let x0 = null, y0 = 0;
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  stage.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(index + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { x0 = null; });

  // Return focus to the tile of the photo you were last looking at, if it is on screen
  dlg.addEventListener('dialog:close', () => {
    const tile = items[index];
    if (!tile || document.activeElement === tile) return;
    const r = tile.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) tile.focus({ preventScroll: true });
  });
}
