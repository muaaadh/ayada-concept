/* Home welcome: static, readable markup. Nothing to wire beyond the shared
   reveals, so init only makes sure late-added content is observed. */
import { observeReveals } from '../site.js';

export function init(section) {
  if (!section) return;
  observeReveals(section);
}
