import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { Icon } from '../../components/Icon';
import { useI18n } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import { MAX_NAME_LENGTH } from '../recents';
import { Glyph } from './glyphs';

/** The way into the alerts, as the actions row words it. */
export interface PingAction {
  /** "Notify me", "Notifications on"… */
  label: string;
  /** What the button says where there is room: "Notify me when it arrives". */
  long?: string;
  /** The one next step that matters, as for a parcel no carrier has scanned yet: a button of its own above the row. */
  prominent?: boolean;
  onOpen: () => void;
}

/** The carrier's help page, where the parcel's reader can ask about it. */
export interface CarrierHelp { name: string; href: string }

/** The reader's word that the parcel arrived (markedDelivery.ts): whether it is given, and the way to give or take it back. */
export interface DeliveryMarkAction { marked: boolean; run: () => void }

/**
 * The row's ••• menu, as an account's parcel page has it: the owner changes the carrier there, and anyone asks the
 * carrier's support. A choice, a press outside or Escape closes it.
 */
function MoreMenu({ onChangeCarrier, help, mark }: { onChangeCarrier?: () => void; help?: CarrierHelp | null; mark?: DeliveryMarkAction }) {
  const { t } = useI18n();
  const menu = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (menu.current && event.target instanceof Node && !menu.current.contains(event.target)) menu.current.open = false;
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [open]);
  const close = () => { if (menu.current) menu.current.open = false; };
  // While open, Escape is the menu's: the page lying over the front door stays.
  return <details ref={menu} className="peekp-more" data-escape={open ? 'own' : undefined} onToggle={(event) => {
    setOpen(event.currentTarget.open);
    // Counted each time the menu opens offering the mark.
    if (event.currentTarget.open && mark && !mark.marked) trackAction('parcel-mark-delivered-menu-shown');
  }}
    onKeyDown={(event) => {
      if (event.key !== 'Escape' || !open) return;
      event.preventDefault();
      event.stopPropagation();
      close();
      menu.current?.querySelector('summary')?.focus({ preventScroll: true });
    }}>
    <summary className="peekp-action peekp-more__toggle" aria-label={t('detail.parcelActions')}><span aria-hidden="true">•••</span></summary>
    {open && <div className="peekp-more__menu">
      {onChangeCarrier && <button type="button" onClick={() => { close(); onChangeCarrier(); }}>{t('detail.changeCarrier')}</button>}
      {help && <a href={help.href} target="_blank" rel="noopener noreferrer" onClick={() => { close(); trackAction('parcel-carrier-help'); }}>
        {t('detail.contactCarrier', { carrier: help.name })}</a>}
      {mark && <button type="button" onClick={() => { close(); mark.run(); }}>{t(mark.marked ? 'parcel.unmarkDelivered' : 'parcel.markDelivered')}</button>}
    </div>}
  </details>;
}

/**
 * What can be done with the parcel: be told when it moves, add its delivery
 * to a calendar, share its link, and give it a name that stays on this
 * device. Once it has arrived, "I have it" takes the place of the alerts, and
 * the parcel can be archived on this device, or restored once it is. Its •••
 * menu changes the carrier, leads to the carrier's support and marks the parcel as delivered.
 */
export function Actions({ name, ping, onHave, onCalendar, onShare, onRename, onNote, noted = false, noteButton, onArchive, onRestore, onChangeCarrier, help, mark, compactName = false }: {
  name: string | null;
  /** Absent once the journey is over. */
  ping?: PingAction;
  /** The owner's gentle exit, once the parcel is delivered. */
  onHave?: () => void;
  /** Offered in the row to a recipient; an owner finds it in the alerts. */
  onCalendar?: () => void;
  onShare?: () => void;
  onRename?: (name: string | null) => void;
  /** Opens the parcel's private note, kept on this device. */
  onNote?: () => void;
  /** The parcel has a note: the action edits it. */
  noted?: boolean;
  noteButton?: RefObject<HTMLButtonElement | null>;
  onArchive?: () => void;
  onRestore?: () => void;
  /** The owner's way to another carrier for the number, in the ••• menu. */
  onChangeCarrier?: () => void;
  /** The carrier's support, in the ••• menu. */
  help?: CarrierHelp | null;
  /** The reader's own parcel: its mark of delivery, in the ••• menu. */
  mark?: DeliveryMarkAction;
  /** The name action is its pencil alone, where the row has more to say. */
  compactName?: boolean;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const nameButton = useRef<HTMLButtonElement>(null);
  const edited = useRef(false);
  // The form takes the button's place: when it closes, the keyboard is back where it was.
  useEffect(() => {
    if (editing) edited.current = true;
    else if (edited.current) nameButton.current?.focus({ preventScroll: true });
  }, [editing]);
  function edit() {
    setDraft(name ?? '');
    setEditing(true);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    onRename?.(draft.trim() || null);
    setEditing(false);
  }

  if (editing && onRename) {
    return <form className="peekp-name" onSubmit={save}>
      <input type="text" value={draft} maxLength={MAX_NAME_LENGTH} autoFocus autoComplete="off" enterKeyHint="done"
        aria-label={t('detail.titleAria')} placeholder={t('common.parcel')} data-escape="own"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Escape') setEditing(false); }} />
      <button type="button" className="button button--secondary" onClick={() => setEditing(false)}>{t('common.cancel')}</button>
      <button type="submit" className="button button--primary">{t('detail.saveTitle')}</button>
    </form>;
  }
  // A gift that has arrived leaves its recipient nothing to do here.
  if (!ping && !onHave && !onCalendar && !onShare && !onRename && !onNote && !onArchive && !onRestore && !onChangeCarrier && !help && !mark) return null;
  const row = <>
    {ping && !ping.prominent && <button type="button" className="peekp-action" onClick={ping.onOpen}>
      <Icon name="bell" />{ping.long ? <><span className="peekp-action__short">{ping.label}</span><span className="peekp-action__long">{ping.long}</span></> : <span>{ping.label}</span>}
    </button>}
    {onHave && <button type="button" className="peekp-action" onClick={onHave}><Icon name="check" /><span>{t('alerts.have.action')}</span></button>}
    {onCalendar && <button type="button" className="peekp-action" onClick={onCalendar}><Glyph name="calendar" /><span>{t('alerts.calendar.action')}</span></button>}
    {onShare && <button type="button" className="peekp-action" onClick={onShare}><Icon name="share" /><span>{t('link.share')}</span></button>}
    {onRename && <button ref={nameButton} type="button" className={`peekp-action peekp-action--name${compactName ? ' peekp-action--compact' : ''}`} aria-label={t(name ? 'detail.editTitle' : 'link.name')} onClick={edit}>
      <Glyph name="pencil" /><span>{t(name ? 'detail.editTitle' : 'link.name')}</span>
    </button>}
    {onNote && <button ref={noteButton} type="button" className="peekp-action" onClick={onNote}><Glyph name="note" /><span>{t(noted ? 'note.edit' : 'note.add')}</span></button>}
    {onArchive && <button type="button" className="peekp-action" onClick={onArchive}><Icon name="archive" /><span>{t('parcel.archive')}</span></button>}
    {onRestore && <button type="button" className="peekp-action" onClick={onRestore}><Icon name="archive" /><span>{t('detail.restore')}</span></button>}
    {(onChangeCarrier || help || mark) && <MoreMenu onChangeCarrier={onChangeCarrier} help={help} mark={mark} />}
  </>;
  if (!ping?.prominent) return <div className="peekp-actions">{row}</div>;
  return <div className="peekp-actions peekp-actions--led">
    <button type="button" className="button button--primary peekp-actions__lead" onClick={ping.onOpen}><Icon name="bell" /><span>{ping.label}</span></button>
    {row}
  </div>;
}
