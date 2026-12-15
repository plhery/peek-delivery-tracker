import { useEffect, useRef, useState, type ComponentType, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useI18n, type MessageKey } from '../i18n';
import { trackAction } from '../lib/analytics';
import { useSwipeAction, type SwipeAction } from '../lib/swipeAction';
import { bindSwipeRow, type SwipeRow } from '../lib/swipeRow';
import { userErrorMessage } from '../lib/userMessages';
import { DELETE_WORDING, DeleteDialog } from './DeleteDialog';
import { Icon } from './Icon';

/** What a card swiped left does: archive it, or delete it for good. A refusal is thrown, and said under the card. */
export interface CardSwipeActions {
  onArchive?: () => Promise<unknown>;
  onDelete?: () => Promise<unknown>;
}

const ARCHIVE_FAILED = { parcel: 'detail.archiveFailed', order: 'order.archiveFailed' } as const;

/**
 * A parcel's or an order's card swiped left, an account's or a guest's: the tray behind the card, with the action
 * Settings chose for this browser (archive unless it says delete, `swipeAction.ts`), red for a delete, and what
 * completing the swipe does. A delete first asks as the page's "Delete permanently" does, or as `ask` does, the card
 * waiting out of sight; Cancel brings it back. A card with neither action, or without the one chosen and no archive,
 * does not swipe.
 */
export function useCardSwipe(card: RefObject<HTMLElement | null>, { kind, name, question = name, reflow, onArchive, onDelete, ask, deleteFailed }: CardSwipeActions & {
  kind: keyof typeof DELETE_WORDING;
  /** The card's name, for the action's label. */
  name: string;
  /** The name the delete's question gives, when not the card's. */
  question?: string;
  /** The cards after it close the gap as it leaves. */
  reflow: boolean;
  /** The question a delete asks instead, given its answer: a guest's parcel asks as its own page does. */
  ask?: ComponentType<{ answer: (yes: boolean) => void }>;
  /** What a refused delete says, from its reason, when not the page's "Delete permanently" words. */
  deleteFailed?: (reason: unknown) => MessageKey;
}): {
  row: RefObject<HTMLDivElement | null>;
  swipe: RefObject<SwipeRow | null>;
  /** The action is under way: the card takes no press. */
  busy: boolean;
  error: string | null;
  /** Goes inside the row's clip, before the card. */
  tray: ReactNode;
  dialog: ReactNode;
} {
  const { t } = useI18n();
  const chosen = useSwipeAction();
  const action: SwipeAction | null = chosen === 'delete' && onDelete ? 'delete' : onArchive ? 'archive' : null;
  const row = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const ears = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const swipe = useRef<SwipeRow | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const answer = useRef<((yes: boolean) => void) | null>(null);
  const latest = useRef({ onArchive, onDelete, deleteFailed, t });
  useEffect(() => { latest.current = { onArchive, onDelete, deleteFailed, t }; });
  useEffect(() => {
    if (!action || !row.current || !card.current || !tray.current || !block.current || !ears.current || !button.current) return;
    const controller = bindSwipeRow({ row: row.current, card: card.current, tray: tray.current, block: block.current, ears: ears.current, action: button.current }, {
      reflow,
      onOpenChange: setOpen,
      onArchiveStart: () => {
        trackAction(action === 'delete' ? 'card-swipe-delete' : 'card-swipe-archive');
        setError(null);
        setBusy(true);
      },
      confirm: action === 'delete' ? () => new Promise<boolean>((resolve) => {
        answer.current = resolve;
        setAsking(true);
      }) : undefined,
      onArchive: async () => {
        const { onArchive, onDelete, deleteFailed, t } = latest.current;
        try {
          await (action === 'delete' ? onDelete : onArchive)?.();
          return true;
        } catch (reason) {
          setBusy(false);
          setError(action === 'delete' && deleteFailed ? t(deleteFailed(reason))
            : userErrorMessage(reason, t, action === 'delete' ? DELETE_WORDING[kind].failed : ARCHIVE_FAILED[kind]));
          return false;
        }
      },
    });
    swipe.current = controller;
    return () => {
      controller.destroy();
      swipe.current = null;
      answer.current?.(false);
      answer.current = null;
    };
  }, [action, reflow, kind, card]);

  function answered(yes: boolean) {
    setAsking(false);
    if (!yes) setBusy(false);
    answer.current?.(yes);
    answer.current = null;
  }

  const deleting = action === 'delete';
  const Ask = ask;
  return {
    row, swipe, busy, error,
    tray: action && <div ref={tray} className={`parcel-card-swipe__tray${deleting ? ' parcel-card-swipe__tray--delete' : ''}`}>
      <div ref={block} className="parcel-card-swipe__block">
        <span ref={ears} className="parcel-card-swipe__ears" />
        <button ref={button} type="button" className="parcel-card-swipe__archive" aria-label={t(deleting ? 'parcel.deleteAria' : 'parcel.archiveAria', { name })}
          aria-hidden={!open} tabIndex={open ? 0 : -1} disabled={busy} onClick={() => swipe.current?.archive()}>
          <Icon name={deleting ? 'trash' : 'archive'} /><span>{t(deleting ? 'parcel.delete' : 'parcel.archive')}</span>
        </button>
      </div>
    </div>,
    dialog: asking && createPortal(Ask ? <Ask answer={answered} />
      : <DeleteDialog kind={kind} name={question} deleting={false} onCancel={() => answered(false)} onDelete={() => answered(true)} />, document.body),
  };
}
