/* dining page */
import './site.js';

/* Magu: mark tonight's theme, by the island's clock (Maldives time) */
function markTonight() {
  const list = document.querySelector('#magu .dining-days__list');
  if (!list) return;
  let day;
  try {
    day = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'Indian/Maldives' }).format(new Date());
  } catch (e) {
    day = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(new Date());
  }
  const pill = list.querySelector(`[data-day="${day}"]`);
  if (!pill) return;
  pill.classList.add('is-today');
  pill.setAttribute('aria-current', 'date');
  const note = document.createElement('span');
  note.className = 'visually-hidden';
  note.textContent = ', tonight';
  pill.append(note);
}

markTonight();
