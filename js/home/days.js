/* Home 9: island days.
   The nine activities as a cloud of pills. Without JS each pill is a link to its
   section on island.html; with JS it is a button that opens one shared bottom sheet
   (photo, two lines, opening hours, links). Arrow keys step through the activities
   while the sheet is open; Esc closes it and focus returns to the matching pill. */
import { motion, openDialog } from '../site.js';
import { activities, src, srcset } from '../data.js';

const WIDTHS = [500, 750, 1000, 1500];
const SIZES = '(min-width: 760px) 800px, 100vw';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const warmed = new Set();
function warm(a) {
  if (!a || warmed.has(a.id)) return;
  warmed.add(a.id);
  const im = new Image();
  im.sizes = SIZES;
  im.srcset = srcset(a.image, WIDTHS);
  im.src = src(a.image, 1000);
}

function initCloud(section) {
  const cloud = section.querySelector('.days-cloud');
  if (!cloud || motion.reduced || !('IntersectionObserver' in window)) return;
  const items = [...cloud.children];
  items.forEach((li, i) => li.style.setProperty('--days-delay', `${i * 70}ms`));
  cloud.classList.add('is-pending');
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((en) => en.isIntersecting)) return;
    cloud.classList.remove('is-pending');
    io.disconnect();
  }, { rootMargin: '0px 0px -12% 0px' });
  io.observe(cloud);
}

export function init(section) {
  if (!section) return;
  initCloud(section);

  const dlg = section.querySelector('#days-sheet');
  if (!dlg) return;
  const list = activities;
  const index = new Map(list.map((a, i) => [a.id, i]));
  const chips = new Map();

  const q = (sel) => dlg.querySelector(sel);
  const media = q('[data-days-media]');
  const content = q('[data-days-content]');
  const title = q('[data-days-title]');
  const lines = q('[data-days-lines]');
  const hours = q('[data-days-hours]');
  const island = q('[data-days-island]');
  const live = q('[data-days-live]');
  const count = q('[data-days-count]');
  const status = q('[data-days-status]');
  let current = 0;

  function render(i, announce) {
    const a = list[i];
    if (!a) return;
    current = i;
    title.textContent = a.name;
    lines.innerHTML = a.lines.map((l) => `<p>${esc(l)}</p>`).join('');
    hours.innerHTML = (a.hours || []).map((h) => `<div><dt>${esc(h.label)}</dt><dd>${esc(h.value)}</dd></div>`).join('');
    island.href = `island.html#${a.id}`;
    live.href = a.liveUrl;
    count.textContent = `${i + 1} of ${list.length}`;

    const img = a.image;
    media.classList.remove('is-failed');
    media.classList.add('is-loading');
    media.style.setProperty('--focal', img.focal || '50% 50%');
    media.dataset.alt = img.alt || '';
    media.innerHTML = `<img src="${esc(src(img, 1000))}" srcset="${esc(srcset(img, WIDTHS))}" sizes="${SIZES}" width="${img.w || 1500}" height="${img.h || 1000}" alt="${esc(img.alt)}" decoding="async">`;
    const el = media.firstElementChild;
    const done = () => media.classList.remove('is-loading');
    if (el.complete && el.naturalWidth) done();
    else { el.addEventListener('load', done, { once: true }); el.addEventListener('error', done, { once: true }); }

    if (announce) status.textContent = `${a.name}, ${i + 1} of ${list.length}`;
  }

  function step(d) {
    render((current + d + list.length) % list.length, true);
    warm(list[(current + d + list.length) % list.length]);
    content.classList.remove('is-swapping');
    void content.offsetWidth; // restart the fade
    content.classList.add('is-swapping');
  }

  // Links become buttons once JS is here
  section.querySelectorAll('a[data-days-id]').forEach((a) => {
    const id = a.dataset.daysId;
    if (!index.has(id)) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = a.className;
    btn.textContent = a.textContent.trim();
    btn.dataset.daysId = id;
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', dlg.id);
    a.replaceWith(btn);
    chips.set(id, btn);
    const act = list[index.get(id)];
    btn.addEventListener('pointerenter', () => warm(act), { once: true });
    btn.addEventListener('focus', () => warm(act), { once: true });
    btn.addEventListener('click', () => {
      render(index.get(id), false);
      content.classList.remove('is-swapping');
      status.textContent = '';
      openDialog(dlg, btn);
    });
  });

  dlg.querySelectorAll('[data-days-step]').forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.daysStep))));
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.altKey || e.metaKey || e.ctrlKey || e.target.closest('input, textarea, select')) return;
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
  });
  // site.js returns focus to the pill that opened the sheet; if the guest stepped
  // to another activity, return focus to that one instead
  dlg.addEventListener('dialog:close', () => {
    const chip = chips.get(list[current].id);
    if (chip && document.activeElement !== chip) chip.focus({ preventScroll: true });
  });
}
