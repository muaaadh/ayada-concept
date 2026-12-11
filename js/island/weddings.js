/* Weddings: small helpers for the demo enquiry form.
   Validation and the success panel are handled by site.js (form[data-demo]). */
export function init(section) {
  const form = section.querySelector('#wedding-enquiry');
  if (!form) return;

  // the send button ships disabled so the demo can never submit without JavaScript
  form.querySelector('[data-weddings-send]')?.removeAttribute('disabled');

  // no wedding dates in the past
  const date = form.querySelector('input[type="date"]');
  if (date) {
    const d = new Date();
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    date.min = iso;
  }

  // arriving with ?setting=beach|chapel|dhoni (e.g. from the home page) preselects it
  const pre = new URLSearchParams(location.search).get('setting');
  const select = form.querySelector('select[name="setting"]');
  const map = { chapel: 'The White Room', 'white-room': 'The White Room', beach: 'The beach', dhoni: 'A dhoni' };
  if (pre && select && map[pre]) select.value = map[pre];
}
