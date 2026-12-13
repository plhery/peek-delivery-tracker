import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import type { ApiParcelOrder, ApiStage } from '../../generated/apiContract';
import { useI18n, type MessageKey } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import type { CardOrigin } from '../../lib/cardTransition';
import { localizedCalendarDate } from '../../lib/format';
import { userErrorMessage } from '../../lib/userMessages';
import { ParcelAlreadyExistsError } from '../../types';
import { CardPage } from '../CardPage';
import { Icon } from '../Icon';
import { ParcelNote, type NoteFile, type NoteStore } from '../note/ParcelNote';
import { ProgressTrack } from '../ProgressTrack';
import { findOrderCard, OrderMark, orderedDay, orderStatus, orderStyle } from './OrderCards';

/** An order's note is words alone. */
const NO_FILES: readonly NoteFile[] = [];

/** How far the progress track goes for an order's stage: a parcel's stage once it has left. */
const TRACKED: Partial<Record<NonNullable<ApiParcelOrder['stage']>, ApiStage>> = {
  shipped: 'in_transit', out_for_delivery: 'out_for_delivery', delivered: 'delivered',
};

/**
 * An order's page, opened out of its card: a parcel's page whose tracking number is still a field. The name is pressed
 * to change it, the ••• menu renames it, writes its note or removes it, and the field takes the number once the shop
 * sends it: Paste while it is empty, Add once it holds something. Who keeps the order is the caller's business: the
 * account, or the visitor's browser.
 */
export function OrderPage({ order, origin, forNumber = false, lock, busy = false, onClose, onRename, onSaveNote, onRemove, onAddNumber, onOpenParcel }: {
  order: ApiParcelOrder;
  origin: CardOrigin | null;
  /** Opened by the card's "Add number": the field has the keyboard. */
  forNumber?: boolean;
  /** Who can see the note, and where it is kept. */
  lock?: MessageKey;
  /** The Add sheet is open over the page for this order's number. */
  busy?: boolean;
  onClose: () => void;
  /** A refusal is thrown, and said under the name. */
  onRename: (label: string) => Promise<void>;
  onSaveNote: (note: string | null, keepalive?: boolean) => Promise<void>;
  /** Removes the order and closes the page. */
  onRemove: () => void;
  /** Adds the number the text holds, or asks what it takes first. A refusal is thrown, and said under the field. */
  onAddNumber: (text: string) => Promise<void>;
  /** Opens the parcel that already follows the number. */
  onOpenParcel?: (parcelId: string) => void;
}) {
  const { t, languageTag } = useI18n();
  const ordered = orderedDay(order, languageTag);
  const field = useRef<HTMLInputElement>(null);
  const menuButton = useRef<HTMLElement>(null);
  const fieldId = useId();
  const errorId = useId();
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(order.label);
  const [savingTitle, setSavingTitle] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState(false);
  const [noteBusy, setNoteBusy] = useState(false);
  const [number, setNumber] = useState('');
  const [adding, setAdding] = useState(false);
  const [numberError, setNumberError] = useState<string | null>(null);
  const [existingParcelId, setExistingParcelId] = useState<string | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const noted = Boolean(order.note?.trim());
  const noteStore = useMemo<NoteStore>(() => ({
    saveText: async (text, keepalive) => { await onSaveNote(text, keepalive); },
    addFile: async () => { throw new Error('An order keeps no files'); },
    removeFile: async () => {},
  }), [onSaveNote]);

  function beginTitleEdit() {
    setTitle(order.label);
    setTitleError(null);
    setEditingTitle(true);
  }

  async function saveTitle(event: FormEvent) {
    event.preventDefault();
    const next = title.trim();
    if (!next || savingTitle) return;
    if (next === order.label) { setEditingTitle(false); return; }
    setSavingTitle(true);
    setTitleError(null);
    try {
      await onRename(next);
      if (mounted.current) setEditingTitle(false);
    } catch (error) {
      if (mounted.current) setTitleError(userErrorMessage(error, t, 'detail.renameFailed'));
    } finally {
      if (mounted.current) setSavingTitle(false);
    }
  }

  async function paste() {
    setNumberError(null);
    setExistingParcelId(null);
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (!text) throw new Error('Clipboard is empty');
      trackAction('parcel-paste', 'success');
      // The field is one line: a pasted message keeps its words.
      setNumber(text.replace(/\s*[\r\n]+\s*/g, ' '));
      field.current?.focus({ preventScroll: true });
    } catch {
      if (mounted.current) setNumberError(t('add.pasteFailed'));
    }
  }

  async function addNumber(event: FormEvent) {
    event.preventDefault();
    const text = number.trim();
    if (!text || adding) return;
    setAdding(true);
    setNumberError(null);
    setExistingParcelId(null);
    try {
      await onAddNumber(text);
    } catch (error) {
      if (!mounted.current) return;
      if (error instanceof ParcelAlreadyExistsError) {
        setNumberError(t('add.alreadyExists'));
        setExistingParcelId(error.parcelId);
      } else {
        setNumberError(userErrorMessage(error, t, 'add.failed'));
      }
    } finally {
      if (mounted.current) setAdding(false);
    }
  }

  return <CardPage
    name={order.label}
    title={t('order.details')}
    style={orderStyle(order)}
    origin={origin}
    findCard={() => findOrderCard(order.id)}
    menuLabel={t('order.actions')}
    menuButton={menuButton}
    initialFocus={forNumber ? field : undefined}
    busy={busy || noteBusy || adding}
    onClose={onClose}
    menu={<>
      <button type="button" onClick={beginTitleEdit}>{t('order.rename')}</button>
      <button type="button" onClick={() => setEditingNote(true)}>{t(noted ? 'note.edit' : 'note.add')}</button>
      <button type="button" className="detail__actions-menu-danger" onClick={onRemove}>{t('order.removeFromList')}</button>
    </>}
  >
    <section className="detail__hero">
      <div className="detail__hero-meta"><span className="detail__carrier"><OrderMark order={order} /></span></div>
      {editingTitle ? (
        <form className="detail__title-form" onSubmit={(event) => void saveTitle(event)}>
          <input className="detail__title-input" type="text" aria-label={t('design.parcelTitle')} value={title} maxLength={80} autoFocus
            onChange={(event) => setTitle(event.target.value)} />
          {titleError && <p className="detail__title-error" role="alert">{titleError}</p>}
          <div className="detail__title-actions">
            <button type="button" className="button button--secondary" onClick={() => setEditingTitle(false)} disabled={savingTitle}>{t('common.cancel')}</button>
            <button type="submit" className="button button--primary" disabled={savingTitle || !title.trim()}>{savingTitle ? t('detail.saving') : t('detail.saveTitle')}</button>
          </div>
        </form>
      ) : (
        <div className="detail__title-row">
          <h1 className="detail__title"><button type="button" className="detail__title-button" title={t('order.rename')} onClick={beginTitleEdit}>{order.label}</button></h1>
        </div>
      )}
      <p className="detail__state">{orderStatus(order, t)}</p>
      <div className="detail__progress"><ProgressTrack stage={(order.stage && TRACKED[order.stage]) ?? null} /></div>
    </section>

    <section className="detail__information order-number">
      <form onSubmit={(event) => void addNumber(event)}>
        <label className="detail__tracking-label order-number__label" htmlFor={fieldId}>{t('detail.trackingNumber')}</label>
        <div className="order-number__row" data-typed={number ? '' : undefined}>
          <input ref={field} id={fieldId} className="order-number__input" type="text" value={number} placeholder={t('order.numberPlaceholder')}
            autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="done" readOnly={adding}
            aria-describedby={numberError ? errorId : undefined} aria-invalid={numberError ? true : undefined}
            onChange={(event) => { setNumber(event.target.value); setNumberError(null); setExistingParcelId(null); }} />
          {number.trim()
            ? <button type="submit" className="order-number__action order-number__action--add" disabled={adding}>{adding ? t('add.adding') : t('order.add')}</button>
            : <button type="button" className="order-number__action" onClick={() => void paste()}><Icon name="copy" />{t('add.paste')}</button>}
        </div>
        {numberError && <p id={errorId} className="order-number__error" role="alert">
          {numberError}
          {existingParcelId && onOpenParcel && <>{' '}<button type="button" className="text-button" onClick={() => onOpenParcel(existingParcelId)}>{t('add.openExisting')}</button></>}
        </p>}
      </form>
    </section>

    <ParcelNote text={order.note ?? ''} files={NO_FILES} store={noteStore} name={order.label} lock={lock} textOnly
      editing={editingNote} onEditing={setEditingNote} fallbackFocus={menuButton} onBusy={setNoteBusy} />

    <div className="detail__sync"><div className="detail__freshness"><div className="detail__freshness-times">
      {ordered && <span>{t('order.orderedOn', { date: ordered })}</span>}
      <span>{t('order.added', { date: localizedCalendarDate(new Date(order.created_at), languageTag) })}</span>
    </div></div></div>
  </CardPage>;
}
