import type { MessageKey, Messages } from './messages';

/**
 * Every message `FeedbackScreen` can show, in English. The screen has these in its own code: it stands ready behind
 * every page, and one that failed may never have had its language. It speaks the reader's once that has come.
 */
export const ENGLISH_FEEDBACK_WORDS = {
  'app.title': 'Peek',
  'app.tagline': 'Universal Parcel Tracker',
  'app.tryAgain': 'Try again',
  'web.errorTitle': 'Something went wrong.',
  'web.errorDescription': 'Please try opening this page again.',
  'web.notFoundTitle': 'This page isn’t here.',
  'web.notFoundDescription': 'Check the link or return to your deliveries.',
  'web.backHome': 'Back to deliveries',
  'offline.title': 'You’re offline',
  'offline.description': 'Reconnect to get the latest tracking updates.',
  'maintenance.title': 'Back in a few minutes',
  'maintenance.description': 'Peek is down for a few minutes of maintenance. Your parcels are safe; try again shortly.',
  'language.label': 'Language',
  'language.de': 'Deutsch',
  'language.en': 'English',
  'language.fr': 'Français',
  'language.it': 'Italiano',
  'language.es': 'Español',
  'language.pt': 'Português',
  'language.pt-br': 'Português (Brasil)',
  'language.pl': 'Polski',
  'language.ru': 'Русский',
  'language.zh': '简体中文',
  'language.uk': 'Українська',
} satisfies Partial<Messages>;

/**
 * What `FeedbackScreen` can show for a page the server writes: a missing page, a device without a network and a server
 * down for maintenance. The server sends these alone with the screen, never its whole language, because Next puts the
 * 404 page in the data of every page.
 */
export const FEEDBACK_WORDS = (Object.keys(ENGLISH_FEEDBACK_WORDS) as (keyof typeof ENGLISH_FEEDBACK_WORDS & MessageKey)[])
  .filter((key) => !key.startsWith('web.error'));
