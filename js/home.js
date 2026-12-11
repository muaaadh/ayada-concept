/* Home page: each section owns a small module with an init(sectionEl) export.
   Modules load in parallel and initialise in page order (ScrollTrigger pins
   must be created top to bottom). */
import './site.js';

const SECTIONS = ['descent', 'journey', 'finder', 'dial', 'plans', 'spa', 'surf', 'whiteroom', 'days', 'map', 'season', 'closing'];

const entries = SECTIONS
  .map((key) => [key, document.querySelector(`[data-section="${key}"]`)])
  .filter(([, el]) => el);

// fetch every module at once, then start them top to bottom as soon as each is ready
const afterLoad = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true }));
const FIRST = ['descent', 'journey'];
const pending = entries.map(([key]) => (FIRST.includes(key) ? Promise.resolve() : afterLoad).then(() => (key === 'map' ? import('./map.js').catch((err) => ({ loadError: err })) : import(`./home/${key}.js`)).catch((err) => ({ loadError: err }))));

for (const [i, [key, el]] of entries.entries()) {
  try {
    const mod = await pending[i];
    if (mod.loadError) throw mod.loadError;
    if (typeof mod.init === 'function') mod.init(el);
  } catch (err) {
    console.error(`home/${key}:`, err);
  }
}

if (window.ScrollTrigger) window.ScrollTrigger.sort?.();
if (window.ScrollTrigger) window.ScrollTrigger.refresh();
