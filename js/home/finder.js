/* Home, section 3: find your villa.
   Three one-tap questions (real radios in fieldsets, so arrow keys work natively)
   and a receding row of arches that shuffles to the villas that fit.
   The arches close and open through their own masks; nothing slides and fades.
   The markup is a complete index of all eleven: this module turns it into the stack. */
import { motion } from '../site.js';
import { villaById } from '../data.js';

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'];
/* slot 0 is the front arch; the others recede to the right and sit back in the Shell */
const SLOTS = [
  { x: 0, s: 1, veil: 0 },
  { x: 23, s: 0.86, veil: 0.28 },
  { x: 43, s: 0.72, veil: 0.5 },
];
const Z = (slot) => 2 * (3 - slot);

/* When nothing fits, say so and point to the closest (facts from js/data.js) */
const NEAREST = {
  gardenPool: {
    order: ['beach-villa', 'garden-villa'],
    parts: ['The ', ['garden-villa', 'Garden Villa'], ' has its own garden, but no pool. With a garden and a pool: the ', ['beach-villa', 'Beach Villa'], '.'],
  },
  gardenTwo: {
    order: ['beach-family-suite', 'garden-villa'],
    parts: ['The ', ['garden-villa', 'Garden Villa'], ' has one bedroom. With two bedrooms and two private gardens: the ', ['beach-family-suite', 'Beach Family Suite'], '.'],
  },
  gardenTwoPool: {
    order: ['beach-family-suite', 'garden-villa'],
    parts: ['The ', ['garden-villa', 'Garden Villa'], ' has one bedroom and no pool. With two bedrooms, two gardens and two plunge pools: the ', ['beach-family-suite', 'Beach Family Suite'], '.'],
  },
};

const fits = (v, a) =>
  (!a.wake || v.wake === a.wake) &&
  (!a.bedrooms || v.bedrooms === Number(a.bedrooms)) &&
  (a.pool !== 'yes' || Boolean(v.pool));

export function init(section) {
  if (!section) return;
  const form = section.querySelector('[data-finder-form]');
  const list = section.querySelector('[data-finder-list]');
  const stack = section.querySelector('[data-finder-stack]');
  const status = section.querySelector('[data-finder-status]');
  const statusWrap = status?.closest('.finder-status');
  const note = section.querySelector('[data-finder-note]');
  const reset = section.querySelector('[data-finder-reset]');
  const prevBtn = section.querySelector('[data-finder-prev]');
  const nextBtn = section.querySelector('[data-finder-next]');
  const count = section.querySelector('[data-finder-count]');
  const announce = section.querySelector('[data-finder-announce]');
  if (!form || !list || !stack) return;

  const gsap = motion.gsap;
  const animated = () => !motion.reduced && Boolean(gsap);
  const footR = () => getComputedStyle(section).getPropertyValue('--r-md').trim() || '22px';

  const cards = [...list.querySelectorAll('.finder-card')].map((el) => ({
    el,
    id: el.dataset.villa,
    v: villaById[el.dataset.villa],
    link: el.querySelector('.finder-card__link'),
    fig: el.querySelector('.finder-card__media'),
    img: el.querySelector('.finder-card__media img'),
    slot: -1,
    closed: true,
    token: 0,
  })).filter((c) => c.v && c.fig && c.img);
  if (!cards.length) return;
  const byId = Object.fromEntries(cards.map((c) => [c.id, c]));

  cards.forEach((c) => c.el.classList.add('is-off'));
  section.classList.add('is-live');

  let order = cards.slice();
  let index = 0;
  let revealed = false;
  let runToken = 0;

  /* Masks ------------------------------------------------------------------ */
  const clip = (c, top) => {
    const r = Math.round(c.fig.offsetWidth / 2);
    return `inset(${top}% 0% 0% 0% round ${r}px ${r}px ${footR()} ${footR()})`;
  };
  const place = (c, slot, z) => {
    const s = SLOTS[slot];
    if (gsap) gsap.set(c.el, { xPercent: s.x, scale: s.s, '--veil': s.veil, zIndex: z });
    else {
      c.el.style.transform = `translateX(${s.x}%) scale(${s.s})`;
      c.el.style.setProperty('--veil', s.veil);
      c.el.style.zIndex = z;
    }
  };
  const kill = (c) => {
    c.token += 1;
    if (!gsap) return;
    gsap.killTweensOf([c.el, c.fig]);
    // an interrupted mask is still (partly) shut: an inline clip-path is only cleared once fully open
    c.closed = Boolean(c.fig.style.clipPath);
  };
  const shut = (c) => { c.closed = true; if (gsap) gsap.set(c.fig, { clipPath: clip(c, 100) }); };
  const openUp = (c, delay = 0) => {
    if (!c.closed) return;
    c.closed = false;
    if (!animated()) { if (gsap) gsap.set(c.fig, { clearProps: 'clipPath' }); return; }
    gsap.to(c.fig, { clipPath: clip(c, 0), duration: motion.DUR, ease: motion.ease, delay, onComplete: () => gsap.set(c.fig, { clearProps: 'clipPath' }) });
    settle(c, delay);
  };
  /* the photo settles from a gentle scale as its arch opens (a CSS transition, so hover can share it) */
  const settle = (c, delay) => {
    const { img } = c;
    img.style.transition = 'none';
    img.style.transform = 'scale(1.08)';
    void img.offsetWidth;
    img.style.transition = '';
    img.style.transitionDelay = `${delay}s`;
    img.style.transform = '';
    clearTimeout(c.settleT);
    c.settleT = setTimeout(() => { img.style.transitionDelay = ''; }, delay * 1000 + 60);
  };
  const closeDown = (c, delay, done) => {
    c.closed = true;
    const t = c.token;
    if (!animated()) { done?.(); return; }
    gsap.to(c.fig, { clipPath: clip(c, 100), duration: motion.DUR_S, ease: motion.ease, delay, onComplete: () => { if (t === c.token) done?.(); } });
  };

  const setZ = (c, z) => { if (gsap) gsap.set(c.el, { zIndex: z }); else c.el.style.zIndex = z; };
  const setFront = (c, isFront) => {
    if (isFront) { c.link.removeAttribute('tabindex'); c.el.removeAttribute('aria-hidden'); }
    else { c.link.setAttribute('tabindex', '-1'); c.el.setAttribute('aria-hidden', 'true'); }
  };

  /* Make sure the photos about to appear are fetched (they are lazy and hidden) */
  const warm = (cs) => {
    cs.forEach((c) => { if (c.img.loading !== 'eager') c.img.loading = 'eager'; });
    const decodes = cs.map((c) => (c.img.complete && c.img.naturalWidth ? Promise.resolve() : (c.img.decode ? c.img.decode().catch(() => {}) : Promise.resolve())));
    return Promise.race([Promise.all(decodes), new Promise((r) => setTimeout(r, 320))]);
  };

  /* Lay the stack out for the current order and index ------------------------- */
  function layout({ initial = false, breathe = false } = {}) {
    const n = order.length;
    const shown = Array.from({ length: Math.min(3, n) }, (_, k) => order[(index + k) % n]);
    const next = new Map(shown.map((c, k) => [c, k]));
    const run = ++runToken;

    const apply = () => {
      if (run !== runToken) return;
      const anim = animated();
      // a new front arch rises over everything, so the old front may simply step back under it
      const frontRises = shown[0] && shown[0].slot === -1;
      const leaving = cards.filter((c) => c.slot >= 0 && !next.has(c)).sort((a, b) => a.slot - b.slot);
      leaving.forEach((c, i) => {
        const from = c.slot;
        kill(c);
        c.slot = -1;
        c.el.dataset.slot = 'out';
        setFront(c, false);
        setZ(c, Z(from) + 1);
        closeDown(c, i * 0.08, () => { c.el.classList.add('is-off'); c.el.removeAttribute('data-slot'); });
      });
      const enterDelay = leaving.length && anim ? 0.22 : 0;

      // the answer changed but the same three still lead: the domes dip and rise again in place
      if (breathe && anim && !leaving.length && shown.every((c, k) => c.slot === k)) {
        shown.forEach((c, k) => {
          kill(c);
          c.closed = true;
          const t = c.token;
          gsap.to(c.fig, {
            clipPath: clip(c, 32), duration: motion.DUR_S, ease: motion.ease, delay: k * 0.08,
            onComplete: () => { if (t === c.token) openUp(c, 0); },
          });
        });
        return;
      }

      shown.forEach((c, k) => {
        const from = c.slot;
        c.el.classList.remove('is-off');
        c.el.dataset.slot = String(k);
        setFront(c, k === 0);
        if (from === -1) {
          kill(c);
          c.slot = k;
          place(c, k, k === 0 ? 10 : Z(k));
          shut(c);
          if (!initial || revealed) openUp(c, enterDelay + k * 0.1);
        } else if (from === k) {
          setZ(c, Z(k));
          if (!initial || revealed) openUp(c, enterDelay);
        } else if (from === 0 && anim && !frontRises) {
          // the front arch never slips backwards in view: it closes, then opens again behind
          kill(c);
          c.slot = k;
          setZ(c, Z(0) + 1);
          const t = c.token;
          closeDown(c, 0, () => {
            if (t !== c.token) return;
            place(c, k, Z(k));
            openUp(c, 0.05);
          });
        } else {
          kill(c);
          c.slot = k;
          const s = SLOTS[k];
          setZ(c, Z(k));
          if (anim) gsap.to(c.el, { xPercent: s.x, scale: s.s, '--veil': s.veil, duration: motion.DUR, ease: motion.ease });
          else place(c, k, Z(k));
          openUp(c, 0);
        }
      });
    };

    const entering = shown.filter((c) => c.slot === -1);
    if (initial || !animated() || !entering.length) apply();
    else warm(entering).then(apply);

    // fetch the next arch in line, so the next press is ready
    if (n > 3) warm([order[(index + 3) % n]]);
    updateCount();
  }

  function updateCount() {
    const n = order.length;
    if (count) count.textContent = n ? `${index + 1} of ${n}` : '';
    const single = n <= 1;
    [prevBtn, nextBtn].forEach((b) => { if (b) b.disabled = single; });
  }

  /* Answers ------------------------------------------------------------------- */
  const answers = () => {
    const fd = new FormData(form);
    return { wake: fd.get('finder-wake'), bedrooms: fd.get('finder-bedrooms'), pool: fd.get('finder-pool') };
  };

  const setNote = (parts) => {
    note.textContent = '';
    if (!parts) { note.hidden = true; return; }
    parts.forEach((p) => {
      if (typeof p === 'string') note.append(p);
      else {
        const a = document.createElement('a');
        a.href = `villas.html#${p[0]}`;
        a.textContent = p[1];
        note.append(a);
      }
    });
    note.hidden = false;
  };

  function update() {
    const a = answers();
    const any = Boolean(a.wake || a.bedrooms || a.pool);
    let matches = cards.filter((c) => fits(c.v, a));
    let near = null;
    if (!matches.length) {
      if (a.wake === 'garden' && a.bedrooms === '2') near = a.pool === 'yes' ? NEAREST.gardenTwoPool : NEAREST.gardenTwo;
      else if (a.wake === 'garden') near = NEAREST.gardenPool;
      matches = near ? near.order.map((id) => byId[id]).filter(Boolean) : cards.slice();
    }

    let line;
    if (near) line = 'Nothing matches exactly';
    else if (!any) line = 'All eleven villas and suites';
    else line = `${WORDS[matches.length]} ${matches.length === 1 ? 'villa matches' : 'villas match'}`;
    if (status && status.textContent !== line) status.textContent = line;
    if (note) setNote(near ? near.parts : null);
    statusWrap?.classList.toggle('is-near', Boolean(near));
    if (reset) {
      if (any) reset.removeAttribute('aria-hidden'); else reset.setAttribute('aria-hidden', 'true');
      reset.tabIndex = any ? 0 : -1;
    }

    const same = matches.length === order.length && matches.every((c, i) => c === order[i]);
    if (same) return;
    order = matches;
    index = 0;
    if (announce) announce.textContent = '';
    layout({ breathe: true });
  }

  /* Cycling ------------------------------------------------------------------- */
  function go(delta, { focusFront = false } = {}) {
    const n = order.length;
    if (n <= 1) return;
    index = (index + delta + n) % n;
    layout();
    const front = order[index];
    if (announce) announce.textContent = `${front.v.name}, ${index + 1} of ${n}`;
    if (focusFront) front.link.focus({ preventScroll: true });
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  reset?.addEventListener('click', () => {
    form.reset();
    update();
    form.querySelector('input[type="radio"]')?.focus();
  });
  prevBtn?.addEventListener('click', () => go(-1));
  nextBtn?.addEventListener('click', () => go(1));

  // the arches behind the front one bring themselves forward when clicked
  list.addEventListener('click', (e) => {
    const li = e.target.closest('.finder-card');
    if (!li) return;
    const c = cards.find((x) => x.el === li);
    if (!c || c.slot <= 0) return;
    e.preventDefault();
    go(c.slot);
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    if (!e.target.closest('.finder-card__link')) return;
    e.preventDefault();
    go(e.key === 'ArrowRight' ? 1 : -1, { focusFront: true });
  });

  /* First view: the arches rise as the section arrives -------------------------- */
  form.reset();
  update();
  layout({ initial: true });

  // a hand on the questions means the other photos will be wanted soon
  const warmAll = () => cards.forEach((c) => { if (c.img.loading !== 'eager') c.img.loading = 'eager'; });
  form.addEventListener('pointerenter', warmAll, { once: true });
  form.addEventListener('focusin', warmAll, { once: true });

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    const shown = cards.filter((c) => c.slot >= 0).sort((a, b) => a.slot - b.slot);
    warm(shown).then(() => shown.forEach((c, k) => openUp(c, k * 0.12)));
  };

  if (!animated()) {
    revealed = true;
    cards.filter((c) => c.slot >= 0).forEach((c) => { c.img.loading = 'eager'; c.closed = true; openUp(c); });
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { io.disconnect(); reveal(); }
    }, { rootMargin: '0px 0px -15% 0px', threshold: 0.05 });
    io.observe(stack);
    // start fetching the first three a little before they are needed
    const near = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { near.disconnect(); warm(cards.filter((c) => c.slot >= 0)); }
    }, { rootMargin: '600px 0px' });
    near.observe(stack);
  } else reveal();
}
