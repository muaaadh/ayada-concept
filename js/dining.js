/* dining page: everything readable is already in dining.html.
   This only marks tonight's theme at Magu, by the island's own clock. */
import './site.js';

function markTonight() {
  const table = document.querySelector('#magu .dining-themes');
  if (!table) return;
  let day;
  try {
    day = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'Indian/Maldives' }).format(new Date());
  } catch (e) {
    day = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(new Date());
  }
  const row = table.querySelector(`tr[data-day="${day}"]`);
  if (!row) return;
  row.classList.add('is-today');
  const cell = row.querySelector('td');
  const tag = document.createElement('span');
  tag.className = 'dining-themes__tonight';
  tag.textContent = 'Tonight';
  cell.append(' ', tag);
}

markTonight();
