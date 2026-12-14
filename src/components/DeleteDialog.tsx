import { useEffect, useRef } from 'react';
import { useI18n, type MessageKey } from '../i18n';

/** What a delete asks, for a parcel or an order: the menu it belongs to, the question with the name, what goes. */
export const DELETE_WORDING = {
  parcel: { eyebrow: 'detail.parcelActions', question: 'detail.deleteQuestionAria', description: 'detail.deleteDescription', failed: 'detail.deleteFailed' },
  order: { eyebrow: 'order.actions', question: 'order.deleteQuestionAria', description: 'order.deleteDescription', failed: 'order.deleteFailed' },
} as const satisfies Record<string, { eyebrow: MessageKey; question: MessageKey; description: MessageKey; failed: MessageKey }>;

/**
 * Asks before a parcel or an order is deleted for good: from its page's "Delete permanently", or from a card swiped
 * left while Settings has the swipe delete. Cancel has the keyboard first; Escape cancels unless the delete is under way.
 */
export function DeleteDialog({ kind, name, deleting, error = null, onCancel, onDelete }: {
  kind: keyof typeof DELETE_WORDING;
  /** What the question names. */
  name: string;
  deleting: boolean;
  error?: string | null;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const { t } = useI18n();
  const wording = DELETE_WORDING[kind];
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (typeof element.showModal === 'function') element.showModal();
    else element.setAttribute('open', '');
    // Only an open dialog's buttons take focus, so autoFocus would come too early.
    cancel.current?.focus();
    return () => {
      if (typeof element.close === 'function' && element.open) element.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="delete-parcel-dialog"
      aria-labelledby="delete-parcel-title"
      aria-describedby="delete-parcel-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!deleting) onCancel();
      }}
    >
      <p className="sheet__eyebrow">{t(wording.eyebrow)}</p>
      <h2 id="delete-parcel-title">{t(wording.question, { name })}</h2>
      <p id="delete-parcel-description">{t(wording.description)}</p>
      {error && <p className="sheet__error" role="alert">{error}</p>}
      <div className="delete-parcel-dialog__actions">
        <button type="button" className="button button--secondary" onClick={onCancel} disabled={deleting} ref={cancel}>
          {t('common.cancel')}
        </button>
        <button type="button" className="button button--danger" onClick={onDelete} disabled={deleting}>
          {deleting ? t('detail.deleting') : t('detail.delete')}
        </button>
      </div>
    </dialog>
  );
}
