import { cookies, headers } from 'next/headers';
import type { Messages } from '../i18n';
import { FEEDBACK_WORDS } from '../lib/feedbackWords';
import { acceptedLanguages, detectLocale, isLocale, isPageOnlyLanguage, LOCALE_COOKIE, PAGE_LANGUAGE_HEADER, type Locale, type PageLanguage } from '../lib/locale';
import de from '../../shared/locales/de.json';
import en from '../../shared/locales/en.json';
import es from '../../shared/locales/es.json';
import fr from '../../shared/locales/fr.json';
import it from '../../shared/locales/it.json';
import pl from '../../shared/locales/pl.json';
import ptBr from '../../shared/locales/pt-br.json';
import pt from '../../shared/locales/pt.json';
import ru from '../../shared/locales/ru.json';
import uk from '../../shared/locales/uk.json';
import zh from '../../shared/locales/zh.json';

const MESSAGES: Record<Exclude<Locale, 'en'>, Messages> = { de, fr, it, es, pt, 'pt-br': ptBr, pl, ru, zh, uk };

/** The messages of a language, for what the server writes itself: a link preview's title and image. */
export function messagesFor(locale: Locale): Messages {
  return locale === 'en' ? en : MESSAGES[locale];
}

/**
 * The language the browser will pick, so server markup is never replaced by a
 * translation. At a language address such as `/de`, and at a guides or
 * carriers address such as `/de/guides/…` or `/carriers/…`, that is the
 * address's language: the proxy answers for the cookie there, whatever the
 * browser sent.
 */
export async function requestLocale(): Promise<Locale> {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  return detectLocale(acceptedLanguages((await headers()).get('accept-language')));
}

/**
 * The language the document declares: its text's, which on a carrier's page in a language with pages alone is
 * not the one around it, and the request's everywhere else.
 */
export async function requestPageLanguage(): Promise<PageLanguage> {
  const written = (await headers()).get(PAGE_LANGUAGE_HEADER);
  return isPageOnlyLanguage(written) ? written : requestLocale();
}

/**
 * The language an address names, such as the email's on the page its "turn it
 * off" link opens; the request's when it names none of the app's.
 */
export async function namedLocale(named: unknown): Promise<Locale> {
  return isLocale(named) ? named : requestLocale();
}

/** A language with its messages, as a page hands them to the client; English ships with the client already. */
export function languageFor(locale: Locale): { initialLocale: Locale; initialMessages?: Messages } {
  return locale === 'en' ? { initialLocale: locale } : { initialLocale: locale, initialMessages: MESSAGES[locale] };
}

/** The request's language with its messages. */
export async function requestLanguage(): Promise<{ initialLocale: Locale; initialMessages?: Messages }> {
  return languageFor(await requestLocale());
}

/** The request's language with the words of `FeedbackScreen` alone: the 404 page goes with every page Next sends. */
export async function requestFeedbackLanguage(): Promise<{ initialLocale: Locale; initialWords?: Partial<Messages> }> {
  const locale = await requestLocale();
  if (locale === 'en') return { initialLocale: locale };
  const messages = MESSAGES[locale];
  return { initialLocale: locale, initialWords: Object.fromEntries(FEEDBACK_WORDS.map((key) => [key, messages[key]])) };
}
