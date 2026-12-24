import { createContext, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { ParcelIllustration } from '../../components/Icon';
import { PeekLockup } from '../../components/PeekMark';
import { useI18n } from '../../i18n';
import { focusClickedButton } from '../../lib/modal';
import { useTabTitle } from '../../lib/tabTitle';
import { leaveParcelLink } from '../route';

/** The way back to the front door: closing, for a page that lies over it. */
export const Leave = createContext<() => void>(leaveParcelLink);

/** The way home had the focus in the frame that is leaving, for the frame that takes its place in the same moment. */
let homeHeld = false;

/** The page's frame: the name that leads home, the page's own controls, and the tab's title. */
export function Shell({ title, onHome, controls, banner, brand, entrance, live, news, children }: {
  /** Null while the tab keeps the title the page was sent with. */
  title: string | null;
  onHome: () => void;
  controls?: ReactNode;
  banner?: ReactNode;
  brand?: CSSProperties;
  entrance: 'reveal' | 'direct';
  live?: boolean;
  news?: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  // When the page closes the tab is the app's: the title the page was loaded with was the parcel's.
  useTabTitle(title, `${t('app.title')} — ${t('app.tagline')}`);
  // The whole page takes over from its first part under a reader's hands: who stands on the way home keeps standing there.
  const home = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const button = home.current;
    if (homeHeld) button?.focus({ preventScroll: true });
    homeHeld = false;
    return () => {
      homeHeld = document.activeElement === button;
      queueMicrotask(() => { homeHeld = false; });
    };
  }, []);
  // A sheet hands the focus back to the button that opened it, in Safari too.
  return <div className="peekp" style={brand} onClickCapture={focusClickedButton}>
    {banner}
    <header className="peekp-header">
      <button ref={home} type="button" className="peekp-home" aria-label={t('app.title')} onClick={onHome}><PeekLockup /></button>
      {controls && <div className="peekp-header__controls">{controls}</div>}
    </header>
    <main className="peekp-main" data-entrance={entrance} data-live={live || undefined} data-news={news || undefined}>{children}</main>
  </div>;
}

/**
 * A link that leads nowhere. Forgotten, expired and never made all look the
 * same; a link whose owner `stopped` sharing it says so, and that the parcel
 * can be followed again by its number.
 */
export function Gone({ stopped = false, onHome }: { stopped?: boolean; onHome: () => void }) {
  const { t } = useI18n();
  const title = t(stopped ? 'share.stopped.title' : 'link.gone.title');
  return <Shell onHome={onHome} title={`${title} · ${t('app.title')}`} entrance="direct">
    <div className="peekp-gone" data-reason={stopped ? 'stopped' : 'gone'}>
      <div className="peekp-gone__pip" aria-hidden="true"><ParcelIllustration /></div>
      <h1>{title}</h1>
      <p>{t(stopped ? 'share.stopped.body' : 'link.gone.body')}</p>
      <button type="button" className="button button--primary" onClick={onHome}>{t('peek.title')}</button>
      {!stopped && <p className="peekp-gone__same">{t('link.gone.same')}</p>}
    </div>
  </Shell>;
}
