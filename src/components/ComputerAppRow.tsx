import { useEffect } from 'react';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { useComputerApp } from '../lib/computerApp';
import { useSite } from '../SiteContext';
import { Icon } from './Icon';

/**
 * Settings' way to install Peek on a computer that has no app of its own: the browser's prompt, or on Windows the
 * Microsoft Store's page ([computerApp.ts](../lib/computerApp.ts)). Nothing where it can't be installed, nor in the
 * installed app. Counted as shown each time Settings show it (`computer-app-view`).
 */
export function ComputerAppRow() {
  const { t } = useI18n();
  const { microsoftStore } = useSite();
  const computer = useComputerApp(microsoftStore);
  const shows = Boolean(computer);
  useEffect(() => { if (shows) trackAction('computer-app-view', undefined, 'settings'); }, [shows]);
  if (!computer) return null;
  const label = <><Icon name="download" /><span>{t('settings.computerApp')}</span></>;
  return <div className="settings-box">
    {computer.kind === 'prompt'
      ? <button className="settings-row" type="button" onClick={() => void computer.install('settings')}>{label}</button>
      : <a className="settings-row" href={computer.href('settings')} target="_blank" rel="noopener noreferrer"
        onClick={() => trackAction('computer-app-store', undefined, 'settings')}>{label}<span className="settings-chevron" aria-hidden="true">›</span></a>}
  </div>;
}
