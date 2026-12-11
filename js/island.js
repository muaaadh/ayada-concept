/* The island page: activities, AySpa, weddings, festive, offers, gallery, map.
   Each section owns a small module with an init(sectionEl) export. */
import './site.js';

const SECTIONS = ['intro', 'activities', 'spa', 'weddings', 'festive', 'offers', 'gallery', 'map'];

const entries = SECTIONS
  .map((key) => [key, document.querySelector(`[data-section="island-${key}"]`)])
  .filter(([, el]) => el);

// fetch every module at once, then start them top to bottom as soon as each is ready
const pending = entries.map(([key]) => (key === 'map' ? import('./map.js').catch((err) => ({ loadError: err })) : import(`./island/${key}.js`)).catch((err) => ({ loadError: err })));

for (const [i, [key, el]] of entries.entries()) {
  try {
    const mod = await pending[i];
    if (mod.loadError) throw mod.loadError;
    if (typeof mod.init === 'function') mod.init(el);
  } catch (err) {
    console.error(`island/${key}:`, err);
  }
}

if (window.ScrollTrigger) window.ScrollTrigger.sort?.();
if (window.ScrollTrigger) window.ScrollTrigger.refresh();
