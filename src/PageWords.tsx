'use client';

import dynamic from 'next/dynamic';
import { useState, type ComponentProps, type ComponentType } from 'react';
import { I18nProvider, type Locale, type Messages } from './i18n';
import { leftInPlace } from './lib/inPlace';
import { wordsInHand } from './lib/wordsInHand';

type LanguageProps = Omit<ComponentProps<typeof I18nProvider>, 'initialLocale' | 'initialMessages' | 'initialWords'>;

/**
 * Asks for a file the server didn't have again, at an address of its own: Safari gives a file the page named ahead the
 * same answer, a 404 included, on that page and on the one a reload brings. The bundler then takes it for the file it
 * knows. Without its name in the error, or when it is gone, the error screen hears of it and reloads the page
 * (docs/DEPLOYMENT.md).
 */
async function askAgain(lost: unknown): Promise<void> {
  const file = /\/_next\/static\/[^\s?]+\.js/.exec(String(lost))?.[0];
  if (!file) throw lost;
  await new Promise<unknown>((resolve, reject) => {
    const script = document.createElement('script');
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(lost); };
    script.src = `${file}?again=${Date.now()}`;
    document.head.append(script);
    // It is on its way: the bundler reads its name from here once it runs.
    script.setAttribute('src', file);
  });
}

/** A language's provider, once its words are here. */
async function speaking(locale: Locale, ask: () => Promise<{ default: Messages }>): Promise<ComponentType<LanguageProps>> {
  const { default: messages } = await ask().catch((lost) => askAgain(lost).then(ask));
  return function Language(props) {
    return <I18nProvider initialLocale={locale} initialMessages={messages} {...props} />;
  };
}

// Each import stands in its `dynamic` in full: from there Next learns which file the page is to name.
const LANGUAGES: Record<Locale, ComponentType<LanguageProps>> = {
  en: dynamic(() => speaking('en', () => import('../shared/locales/en.json'))),
  de: dynamic(() => speaking('de', () => import('../shared/locales/de.json'))),
  fr: dynamic(() => speaking('fr', () => import('../shared/locales/fr.json'))),
  it: dynamic(() => speaking('it', () => import('../shared/locales/it.json'))),
  es: dynamic(() => speaking('es', () => import('../shared/locales/es.json'))),
  pt: dynamic(() => speaking('pt', () => import('../shared/locales/pt.json'))),
  'pt-br': dynamic(() => speaking('pt-br', () => import('../shared/locales/pt-br.json'))),
  pl: dynamic(() => speaking('pl', () => import('../shared/locales/pl.json'))),
  ru: dynamic(() => speaking('ru', () => import('../shared/locales/ru.json'))),
  zh: dynamic(() => speaking('zh', () => import('../shared/locales/zh.json'))),
  uk: dynamic(() => speaking('uk', () => import('../shared/locales/uk.json'))),
};

/**
 * What a page shows, in the language the server wrote it in. A language's words are a file of their own, which the
 * page names beside its scripts: a browser fetches the one language it shows, keeps it for the next page, and comes
 * alive once it is there, with the server's page standing meanwhile.
 *
 * A page that opens this one in its place has fetched them (`fetchLandingCode`): nothing is asked for again then.
 */
export function PageWords({ locale, ...props }: LanguageProps & { locale: Locale }) {
  const [fetched] = useState(() => (leftInPlace() && wordsInHand.has(locale) ? locale : null));
  if (fetched === locale) return <I18nProvider initialLocale={locale} {...props} />;
  const Language = LANGUAGES[locale];
  return <Language {...props} />;
}
