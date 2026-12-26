'use client';

import { useEffect, useRef, useState } from 'react';
import { trackAction } from '../lib/analytics';
import { noteCodeReload } from '../lib/codeReloads';
import { reportCaughtError } from '../lib/errorReports';
import { reloadForNewCode } from '../lib/laterCode';
import { codeDidNotArrive } from '../lib/missingCode';
import { FeedbackScreen } from './FeedbackScreen';

/** How long the page may stay empty for a reload that has not come. */
const RELOAD_WAIT_MS = 5_000;

const reloadPage = () => window.location.reload();

/**
 * The screen for an error the page could not go on from.
 *
 * One of the page's own scripts not arriving is no error of the app's. While a deployment starts, the old build and
 * the new one answer in turn for some seconds, and neither has the other's scripts; afterwards the old build's are
 * gone. Rendering again cannot bring such a script: the bundler asks for it once. So the page reloads by itself, at
 * most once a minute (`reloadForNewCode`), and shows nothing meanwhile. Where it may not reload again, or the device
 * is offline, the screen comes and its button reloads the page, which reloads by itself once the device is back online. Both reloads are counted on the page they bring
 * (`code-reload`), and the screen as it comes for such a script (`code-error-shown`).
 */
export function ErrorScreen({ error, reset, reload = reloadPage }: {
  error: Error & { digest?: string };
  reset: () => void;
  reload?: () => void;
}) {
  const missingCode = codeDidNotArrive(error);
  const [reloading, setReloading] = useState(missingCode);
  // What was decided for an error, so that an effect run again, as in development, asks for no second reload.
  const decided = useRef<{ error: unknown; reloads: boolean } | null>(null);

  useEffect(() => {
    if (!missingCode) {
      reportCaughtError(error);
      return;
    }
    if (decided.current?.error !== error) {
      decided.current = { error, reloads: navigator.onLine !== false && reloadForNewCode('error-screen', reload) };
      if (!decided.current.reloads) trackAction('code-error-shown');
    }
    if (!decided.current.reloads) {
      setReloading(false);
      const online = () => { reloadForNewCode('error-screen', reload); };
      window.addEventListener('online', online);
      return () => window.removeEventListener('online', online);
    }
    // A reload that does not come must not leave the page empty.
    const timer = setTimeout(() => setReloading(false), RELOAD_WAIT_MS);
    return () => clearTimeout(timer);
  }, [error, missingCode, reload]);

  if (missingCode && reloading) return null;
  const reloadByHand = () => {
    noteCodeReload('error-button');
    reload();
  };
  return <FeedbackScreen title="web.errorTitle" description="web.errorDescription" retry={missingCode ? reloadByHand : reset} />;
}
