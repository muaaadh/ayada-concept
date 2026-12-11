/* Home plans: Crystal and Diamond side by side. "Add to my stay" opens the
   booking panel at the plan step through site.js (data-booking-open), so the
   section only needs the shared mask reveals. */
import { observeReveals } from '../site.js';

export function init(section) {
  if (!section) return;
  observeReveals(section);
}
