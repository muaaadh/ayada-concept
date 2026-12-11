/* contact page */
import './site.js';

/* The enquiry form is a demo: site.js validates it, shows the thank-you panel
   and sends nothing. Here we only add two small courtesies. */
const form = document.getElementById('contact-form');

if (form) {
  const subject = form.querySelector('select[name="subject"]');
  const nameField = form.querySelector('input[name="name"]');
  const nameOut = document.querySelector('[data-contact-name]');

  // contact.html?subject=weddings#enquiry arrives with the subject chosen
  const wanted = new URLSearchParams(location.search).get('subject');
  if (wanted && subject) {
    const match = [...subject.options].find((o) => o.value && o.value.toLowerCase() === wanted.trim().toLowerCase());
    if (match) subject.value = match.value;
  }

  // thank the guest by first name (site.js has already swapped in the panel)
  form.addEventListener('submit', () => {
    if (!form.hidden || !nameOut) return;
    const first = (nameField?.value || '').trim().split(/\s+/)[0];
    nameOut.textContent = first ? `, ${first}` : '';
  });
}
