import { SUPPORTED_LOCALES } from './locale';
import type { MessageKey } from './messages';

/**
 * Every message `FeedbackScreen` can show for a page the server writes: a missing page, a device without a network and
 * a server down for maintenance. The server sends these alone with the screen, never its whole language, because Next
 * puts the 404 page in the data of every page.
 */
export const FEEDBACK_WORDS: readonly MessageKey[] = [
  'app.title', 'app.tagline', 'app.tryAgain',
  'web.notFoundTitle', 'web.notFoundDescription', 'web.backHome',
  'offline.title', 'offline.description', 'maintenance.title', 'maintenance.description',
  'language.label', ...SUPPORTED_LOCALES.map((locale) => `language.${locale}` as const),
];
