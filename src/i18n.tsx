import { trackAction } from './lib/analytics';
import { reloadForNewCode } from './lib/laterCode';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { detectLocale, documentLanguage, isLocale, languagePath, LOCALE_COOKIE, manifestPath, pathLanguage, SUPPORTED_LOCALES, type Locale } from './lib/locale';
import { languageTags, translateMessage, type MessageKey, type Messages, type Translate } from './lib/messages';
import {
  browserDistanceUnit, browserWeightUnit, CLOCK_STORAGE_KEY, clockPreference, distancePreference, localeUses24HourTime, weightFromDistance, weightPreference,
  type ClockPreference, type DistancePreference, type WeightPreference, type WeightUnit,
} from './lib/units';
import { wordsInHand } from './lib/wordsInHand';
import type { DistanceUnit } from './components/map/route';

export { detectLocale, SUPPORTED_LOCALES, type Locale };
// The words themselves have no React in them, so the server can use them too.
export {
  localizedDatePhrase,
  localizedDeliveryDate,
  localizedDeliveryEstimate,
  localizedExpectedDay,
  localizedDeliveryWindow,
  localizedEventDescription,
  localizedExpectedDelivery,
  localizedRelativeTime,
  localizedScanAge,
  stageLabel,
  trackingFailureMessage,
} from './lib/messages';
export type { MessageKey, Messages, Translate };

const STORAGE_KEY = 'deliveryTrackerLocale';
const DISTANCE_STORAGE_KEY = 'deliveryTrackerDistanceUnit';
const WEIGHT_STORAGE_KEY = 'deliveryTrackerWeightUnit';

/**
 * The weight unit saved; where none is, the one the distance units saved brought before weights had their own choice,
 * saved once so that a later change of distance units leaves weights as they are.
 */
function savedWeight(): WeightPreference {
  const saved = window.localStorage.getItem(WEIGHT_STORAGE_KEY);
  if (saved !== null) return weightPreference(saved);
  const carried = weightFromDistance(distancePreference(window.localStorage.getItem(DISTANCE_STORAGE_KEY)));
  window.localStorage.setItem(WEIGHT_STORAGE_KEY, carried);
  return carried;
}

/** The clock choice where the push worker reads it (public/push-sw.js), which follows the browser when it finds none. */
async function savePushClockPreference(clock: ClockPreference) {
  try {
    const cache = await window.caches.open('peek-preferences');
    await cache.put('/__peek/preferences/clock', new Response(clock));
  } catch { /* Without it, notifications follow the browser's clock. */ }
}

// The page comes with its own language (`PageWords`); the others load only when someone chooses them.
const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  en: () => import('../shared/locales/en.json'),
  de: () => import('../shared/locales/de.json'),
  fr: () => import('../shared/locales/fr.json'),
  it: () => import('../shared/locales/it.json'),
  es: () => import('../shared/locales/es.json'),
  pt: () => import('../shared/locales/pt.json'),
  'pt-br': () => import('../shared/locales/pt-br.json'),
  pl: () => import('../shared/locales/pl.json'),
  ru: () => import('../shared/locales/ru.json'),
  zh: () => import('../shared/locales/zh.json'),
  uk: () => import('../shared/locales/uk.json'),
};

export async function loadMessages(locale: Locale): Promise<Messages> {
  const loaded = wordsInHand.get(locale);
  if (loaded) return loaded;
  const messages = (await loaders[locale]()).default;
  wordsInHand.set(locale, messages);
  return messages;
}

interface I18nValue {
  locale: Locale;
  languageTag: string;
  setLocale: (locale: Locale) => void;
  /** Whether times are written on a 24-hour clock: the choice in Settings, or the browser's clock. */
  use24HourTime: boolean;
  /** The unit distances are written in: the choice in Settings, or the browser's region's. */
  distanceUnit: DistanceUnit;
  /** The unit weights, and the sides of parcels, are written in: the choice in Settings, or the browser's region's. */
  weightUnit: WeightUnit;
  /** What Settings keeps for each, `auto` following the browser. */
  clock: ClockPreference;
  setClock: (clock: ClockPreference) => void;
  distance: DistancePreference;
  setDistance: (distance: DistancePreference) => void;
  weight: WeightPreference;
  setWeight: (weight: WeightPreference) => void;
  /** What `auto` gives here, for Settings to name. */
  automatic: { use24HourTime: boolean; distanceUnit: DistanceUnit; weightUnit: WeightUnit };
  t: Translate;
}

/** No language's words: a message reads as its key. */
const NO_WORDS = {} as Messages;

/** Translates with a loaded language; an unloaded one falls back to English, where the page has it. */
export function translate(
  locale: Locale,
  key: MessageKey,
  variables?: Record<string, string | number>,
  messages: Messages = wordsInHand.get(locale) ?? wordsInHand.get('en') ?? NO_WORDS,
) {
  return translateMessage(locale, key, variables, messages);
}

/** What the server writes, and a page before it has read the browser. */
const SERVER_UNITS: I18nValue['automatic'] = { use24HourTime: true, distanceUnit: 'km', weightUnit: 'kg' };

const defaultValue: I18nValue = {
  locale: 'en',
  languageTag: 'en-CH',
  setLocale: () => undefined,
  use24HourTime: true,
  distanceUnit: 'km',
  weightUnit: 'kg',
  clock: 'auto',
  setClock: () => undefined,
  distance: 'auto',
  setDistance: () => undefined,
  weight: 'auto',
  setWeight: () => undefined,
  automatic: SERVER_UNITS,
  t: (key, variables) => translate('en', key, variables),
};

const I18nContext = createContext<I18nValue>(defaultValue);

/** What the browser's own settings give: its clock, and the units of the place its time zone names. */
function browserUnits(): I18nValue['automatic'] {
  const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const language = window.navigator.language;
  return { use24HourTime: localeUses24HourTime(), distanceUnit: browserDistanceUnit(language, timeZone), weightUnit: browserWeightUnit(language, timeZone) };
}

function savedLocale(): Locale | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isLocale(saved) ? saved : null;
  } catch {
    // Locale detection still works when storage is unavailable.
    return null;
  }
}

/** The language of a page whose address names none: the one chosen in this browser, else the browser's own. */
export function readerLocale(): Locale {
  return savedLocale() ?? detectLocale(navigator.languages?.length ? navigator.languages : [navigator.language]);
}

/** The language of the address, where the landing has an address per language: there it is the page's language. */
const addressLanguage = () => pathLanguage(window.location.pathname);

/** Lets the server render the next page in a chosen language. */
function rememberLocaleCookie(locale: Locale) {
  if (document.cookie.split('; ').includes(`${LOCALE_COOKIE}=${locale}`)) return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function I18nProvider({ children, initialLocale, initialMessages, initialWords, addressLocale, along }: {
  children: ReactNode;
  initialLocale?: Locale;
  initialMessages?: Messages;
  /**
   * In place of `initialMessages`, only the messages the screens below can show, as the 404 page has them
   * (`FEEDBACK_WORDS`). They stay with this provider: a screen elsewhere loads the whole language.
   */
  initialWords?: Partial<Messages>;
  /** The language the page's address names in its query, as a delivery email's link does: it decides like a language address. */
  addressLocale?: Locale;
  /**
   * What else the page needs before it shows in a language, such as guides' links it was not given: null when it has
   * all of it. The page stays in the language it shows until both that and the language's messages are here.
   */
  along?: (locale: Locale) => Promise<unknown> | null;
}) {
  // The server renders the language it expects the browser to choose and has the
  // page fetch its messages, so hydration starts from the same text. A
  // different saved choice that is already loaded replaces it before the
  // first paint after hydration. At a language address the address decides:
  // a saved choice does not replace it, and the visit saves nothing.
  const [language, setLanguage] = useState(() => {
    const locale = initialLocale ?? 'en';
    if (initialMessages) wordsInHand.set(locale, initialMessages);
    const messages = wordsInHand.get(locale) ?? initialWords as Messages | undefined;
    return messages ? { locale, messages } : { locale: 'en' as Locale, messages: wordsInHand.get('en') ?? NO_WORDS };
  });
  const requested = useRef(language.locale);
  // The server writes 24 hours and kilometres, as it cannot know the browser; the browser's own clock and units, and
  // a saved choice, replace them before the first paint after hydration.
  const [clock, setClockChoice] = useState<ClockPreference>('auto');
  const [distance, setDistanceChoice] = useState<DistancePreference>('auto');
  const [weight, setWeightChoice] = useState<WeightPreference>('auto');
  const [automatic, setAutomatic] = useState(SERVER_UNITS);

  useLayoutEffect(() => {
    const readClock = () => {
      try { setClockChoice(clockPreference(window.localStorage.getItem(CLOCK_STORAGE_KEY))); }
      catch { /* Keep the current clock when storage is unavailable. */ }
    };
    const readDistance = () => {
      try { setDistanceChoice(distancePreference(window.localStorage.getItem(DISTANCE_STORAGE_KEY))); }
      catch { /* Keep the current units when storage is unavailable. */ }
    };
    const readWeight = () => {
      try { setWeightChoice(savedWeight()); }
      catch { /* Keep the current unit when storage is unavailable. */ }
    };
    // Another tab's choice.
    const syncPreferences = (event: StorageEvent) => {
      if (event.key === CLOCK_STORAGE_KEY || event.key === null) readClock();
      if (event.key === DISTANCE_STORAGE_KEY || event.key === null) readDistance();
      if (event.key === WEIGHT_STORAGE_KEY || event.key === null) readWeight();
    };
    const readBrowser = () => setAutomatic(browserUnits());
    readClock();
    readDistance();
    readWeight();
    readBrowser();
    window.addEventListener('storage', syncPreferences);
    window.addEventListener('languagechange', readBrowser);
    return () => {
      window.removeEventListener('storage', syncPreferences);
      window.removeEventListener('languagechange', readBrowser);
    };
  }, []);

  const setClock = useCallback((next: ClockPreference) => {
    setClockChoice(next);
    try { window.localStorage.setItem(CLOCK_STORAGE_KEY, next); }
    catch { /* Keep the choice for this session. */ }
    void savePushClockPreference(next);
  }, []);

  const setDistance = useCallback((next: DistancePreference) => {
    setDistanceChoice(next);
    try { window.localStorage.setItem(DISTANCE_STORAGE_KEY, next); }
    catch { /* Keep the choice for this session. */ }
  }, []);

  const setWeight = useCallback((next: WeightPreference) => {
    setWeightChoice(next);
    try { window.localStorage.setItem(WEIGHT_STORAGE_KEY, next); }
    catch { /* Keep the choice for this session. */ }
  }, []);

  const use24HourTime = clock === 'auto' ? automatic.use24HourTime : clock === '24';
  const distanceUnit = distance === 'auto' ? automatic.distanceUnit : distance;
  const weightUnit = weight === 'auto' ? automatic.weightUnit : weight;

  const show = useCallback((next: Locale) => {
    requested.current = next;
    const loaded = wordsInHand.get(next) ?? (next === (initialLocale ?? 'en') ? initialWords as Messages | undefined : undefined);
    const more = along?.(next) ?? null;
    if (loaded && !more) {
      setLanguage((current) => current.locale === next ? current : { locale: next, messages: loaded });
      return;
    }
    void Promise.all([loadMessages(next), more]).then(([messages]) => {
      if (requested.current === next) setLanguage({ locale: next, messages });
    }, () => {
      // A newer build replaced this language's files. The cookie already names the
      // language, so the current build renders it after a reload, at most once a minute.
      if (requested.current === next) reloadForNewCode('language');
    });
  }, [along, initialLocale, initialWords]);

  useLayoutEffect(() => {
    const saved = savedLocale();
    if (saved) rememberLocaleCookie(saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only preference, applied before paint
    show(addressLanguage() ?? addressLocale ?? saved ?? initialLocale
      ?? detectLocale(navigator.languages?.length ? navigator.languages : [navigator.language]));
  }, [initialLocale, addressLocale, show]);

  // Arriving at a language address without a page load, as Back does, shows its language.
  // Leaving one keeps the language on screen until the next page load.
  useEffect(() => {
    const follow = () => {
      const language = addressLanguage();
      if (language) show(language);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, [show]);

  useEffect(() => {
    document.documentElement.lang = documentLanguage(language.locale);
    // The app a browser installs from this page is named in the language the page shows.
    const manifest = document.querySelector('link[rel="manifest"]');
    const path = manifestPath(language.locale);
    if (manifest && manifest.getAttribute('href') !== path) manifest.setAttribute('href', path);
  }, [language.locale]);

  const chooseLocale = useCallback((next: Locale) => {
    rememberLocaleCookie(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Keep language switching functional even without persistent storage.
    }
    show(next);
  }, [show]);

  const t = useCallback<Translate>((key, variables) => translate(language.locale, key, variables, language.messages), [language]);
  const value = useMemo<I18nValue>(() => ({
    locale: language.locale,
    languageTag: languageTags[language.locale],
    setLocale: chooseLocale,
    use24HourTime,
    distanceUnit,
    weightUnit,
    clock,
    setClock,
    distance,
    setDistance,
    weight,
    setWeight,
    automatic,
    t,
  }), [language, chooseLocale, use24HourTime, distanceUnit, weightUnit, clock, setClock, distance, setDistance, weight, setWeight, automatic, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}

/**
 * Moves a language address to the landing's address in the language just
 * chosen, in place: the page stays, and Back leaves it as before.
 */
function moveLanguageAddress(path: string) {
  if (window.location.pathname === path) return;
  window.history.replaceState(window.history.state, '', `${path}${window.location.search}${window.location.hash}`);
  // Told the way the browser tells a step in the history, so everything that follows the address hears it.
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function LanguageControl({ className = '', englishAddress }: {
  className?: string;
  /** Where a language address leads for English, when `/` is not the landing for this reader. */
  englishAddress?: () => string;
}) {
  const { locale, setLocale, t } = useI18n();
  // Keep the choice selected while its language loads. Once it shows, the page's language is what the menu says:
  // an address may change it afterwards.
  const [chosen, setChosen] = useState<Locale | null>(null);
  if (chosen === locale) setChosen(null);
  return (
    <label className={`language-control ${className}`.trim()}>
      <span>{t('language.label')}</span>
      <select
        aria-label={t('language.label')}
        value={chosen ?? locale}
        onChange={(event) => {
          const next = event.target.value as Locale;
          setChosen(next);
          setLocale(next);
          // At a language address the choice is also where the page is: the address follows it.
          if (addressLanguage()) moveLanguageAddress((next === 'en' ? englishAddress?.() : undefined) ?? languagePath(next));
          trackAction('language-change');
        }}
      >
        {SUPPORTED_LOCALES.map((option) => (
          <option key={option} value={option}>{t(`language.${option}`)}</option>
        ))}
      </select>
    </label>
  );
}
