/* Home dining: a static split feature (photo, words, the ten venues).
   Nothing to wire beyond the shared mask reveals. */
import { observeReveals } from '../site.js';

export function init(section) {
  if (!section) return;
  observeReveals(section);
}
