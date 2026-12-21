import { useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n';
import { useCardDialog } from '../lib/cardDialog';
import type { CardOrigin } from '../lib/cardTransition';
import { closeMenu } from '../lib/modal';

/**
 * The page of something that is not a parcel yet, an order or a wait for a shop, drawn as a parcel's page is: it grows
 * out of its card and goes back into it, under Back, the page's name and its ••• menu. Its first section,
 * `.detail__hero`, is the card's counterpart; `style` carries the colours the card wears.
 */
export function CardPage({ name, title, style, origin, findCard, menuLabel, menu, menuButton, initialFocus, busy = false, onClose, onMenuOpen, children }: {
  /** What the page is about, for a screen reader: the card's name. */
  name: string;
  /** The page's kind, in the header: "Order details". */
  title: string;
  style: CSSProperties;
  origin: CardOrigin | null;
  findCard: () => HTMLElement | null;
  menuLabel: string;
  /** The menu's buttons; pressing one closes the menu. */
  menu: ReactNode;
  /** The menu's button, where the keyboard goes when what the page opened has gone. */
  menuButton?: RefObject<HTMLElement | null>;
  /** Where the keyboard goes as the page opens, instead of the page itself. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** A sheet of the page's own is open: the page keeps still under it. */
  busy?: boolean;
  onClose: () => void;
  /** The ••• menu opened, to count what it offers. */
  onMenuOpen?: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const header = useRef<HTMLElement>(null);
  const actions = useRef<HTMLDetailsElement>(null);
  const backdropPress = useRef(false);
  const [dialog, back] = useCardDialog<HTMLDivElement>(onClose, initialFocus, {
    origin,
    findCard,
    anchor: (page) => page.querySelector<HTMLElement>('.detail__hero'),
    header: () => header.current,
    canPull: () => !busy,
  });
  return createPortal(
    <div
      className="sheet-backdrop detail-backdrop"
      onPointerDown={(event) => {
        backdropPress.current = event.target === event.currentTarget && event.button === 0 && event.isPrimary !== false;
      }}
      onPointerUp={(event) => { if (event.target !== event.currentTarget) backdropPress.current = false; }}
      onPointerCancel={() => { backdropPress.current = false; }}
      onClick={(event) => {
        const outside = backdropPress.current && event.target === event.currentTarget;
        backdropPress.current = false;
        if (outside && !busy && !dialog.current?.hasAttribute('inert')) back();
      }}
    >
      <div ref={dialog} style={style} className={`detail detail--postcard${origin ? ' detail--from-card' : ''}`}
        role="dialog" aria-modal="true" aria-label={name} tabIndex={-1}>
        <header ref={header} className="detail__header">
          <button type="button" className="detail__back" onClick={back}>
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m13 4-6 6 6 6" /></svg>
            {t('detail.back')}
          </button>
          <span>{title}</span>
          <details className="detail__actions-menu" data-menu ref={actions} onToggle={(event) => { if (event.currentTarget.open) onMenuOpen?.(); }}>
            <summary ref={menuButton} aria-label={menuLabel}><span aria-hidden="true">•••</span></summary>
            <div onClick={(event) => {
              if (event.target instanceof Element && event.target.closest('button')) closeMenu(actions.current);
            }}>{menu}</div>
          </details>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  );
}
