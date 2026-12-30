'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { AppearanceProvider } from '../lib/appearance';
import { ENGLISH_FEEDBACK_WORDS } from '../lib/feedbackWords';
import { healthSaysDown } from '../lib/maintenance';
import { I18nProvider, LanguageControl, type Locale, type MessageKey, type Messages, useI18n } from '../i18n';
import { followInPlace } from '../peek/landing/links';
import { ParcelArt } from './Pip';
import { PeekLockup } from './PeekMark';

function onConnectivity(notify: () => void): () => void {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

/** Whether the device says it is online; the server's page says nothing of it. */
const useOnline = () => useSyncExternalStore(onConnectivity, () => navigator.onLine, () => false);

/** Whether the server is what is down, asked once `asks` holds: a page that didn't load looks the same on a bad line. */
function useServerDown(asks: boolean): boolean {
  const [down, setDown] = useState(false);
  useEffect(() => {
    if (!asks) return;
    let left = false;
    void healthSaysDown().then((answer) => { if (!left) setDown(answer); });
    return () => { left = true; };
  }, [asks]);
  return asks && down;
}

type FeedbackProps = { title: MessageKey; description: MessageKey; retry?: () => void; retrying?: boolean };
/** `initialWords` holds every word the screen can show in the page's language (`FEEDBACK_WORDS`): a message added below goes there too. None means English. */
export function FeedbackScreen({ initialLocale, initialWords = ENGLISH_FEEDBACK_WORDS, ...props }: FeedbackProps & { initialLocale?: Locale; initialWords?: Partial<Messages> }) {
  return <I18nProvider initialLocale={initialLocale} initialWords={initialWords}><AppearanceProvider><FeedbackContent {...props} /></AppearanceProvider></I18nProvider>;
}
function FeedbackContent({ title, description, retry, retrying }: FeedbackProps) {
  const { t } = useI18n();
  // The offline page on a device that says it is online: its line failed, or the server is down for maintenance.
  const online = useOnline();
  const serverDown = useServerDown(title === 'offline.title' && online);
  const down = title === 'maintenance.title' || serverDown;
  return <main className="auth-screen"><div className="feedback-language"><LanguageControl /></div>
    <section className="auth-card" aria-labelledby="feedback-title">
      <ParcelArt />
      <p className="auth-card__eyebrow"><PeekLockup /></p>
      <h1 id="feedback-title">{t(down ? 'maintenance.title' : title)}</h1><p className="auth-card__intro">{t(down ? 'maintenance.description' : description)}</p>
      {retry ? <button type="button" className="button button--primary" disabled={retrying} onClick={retry}>{t('app.tryAgain')}</button>
        // A page the server could not answer for maintenance is asked for again as it is.
        : title === 'maintenance.title' ? <button type="button" className="button button--primary" onClick={() => window.location.reload()}>{t('app.tryAgain')}</button>
        // A document navigation also retries connectivity from the offline fallback. It stands at the address asked for
        // where the worker keeps no copy, such as a parcel's or an invitation's, which is asked for again; from other pages
        // the worker redirects to the fallback's own.
        // eslint-disable-next-line @next/next/no-html-link-for-pages
        : <a className="button button--primary" href="/" onClick={(event) => {
          if (title === 'offline.title' && window.location.pathname !== '/~offline') followInPlace(event, () => window.location.reload());
        }}>{t(title === 'offline.title' ? 'app.tryAgain' : 'web.backHome')}</a>}
    </section>
  </main>;
}
