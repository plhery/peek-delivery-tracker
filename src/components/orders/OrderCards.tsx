import { useState, type FormEvent } from 'react';
import type { ApiParcelOrder } from '../../generated/apiContract';
import { useI18n } from '../../i18n';
import { userErrorMessage } from '../../lib/userMessages';
import { Icon } from '../Icon';

/**
 * The orders the reader keeps before they have a tracking number: a card each, under the parcels on their way, drawn
 * like a parcel still to come. It says calmly that it waits for a number and offers to add it, which turns the order
 * into a parcel with its title and note; Edit renames it, changes its note or removes it.
 */
export function OrderCards({ orders, onAddNumber, onChange, onRemove }: {
  orders: readonly ApiParcelOrder[];
  onAddNumber: (order: ApiParcelOrder) => void;
  onChange: (id: string, changes: { label: string; note: string | null }) => Promise<void>;
  onRemove: (id: string) => void;
}) {
  if (!orders.length) return null;
  return <div className="parcel-grid parcel-orders">
    {orders.map((order) => <OrderCard key={order.id} order={order} onAddNumber={onAddNumber} onChange={onChange} onRemove={onRemove} />)}
  </div>;
}

/** One order's card; a visitor's list on the front door draws its own orders with it. */
export function OrderCard({ order, onAddNumber, onChange, onRemove }: {
  order: ApiParcelOrder;
  onAddNumber: (order: ApiParcelOrder) => void;
  onChange: (id: string, changes: { label: string; note: string | null }) => Promise<void>;
  onRemove: (id: string) => void;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(order.label);
  const [note, setNote] = useState(order.note ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function edit() {
    setLabel(order.label);
    setNote(order.note ?? '');
    setError(null);
    setEditing(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!label.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      await onChange(order.id, { label: label.trim(), note: note.trim() ? note : null });
      setEditing(false);
    } catch (failure) {
      setError(userErrorMessage(failure, t));
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return <form className="parcel-card order-card order-card--editing" data-order={order.id} onSubmit={(event) => void save(event)}>
      <label className="field">
        <span className="field__label">{t('design.parcelTitle')}</span>
        <input className="field__input" type="text" value={label} maxLength={80} required autoFocus
          onChange={(event) => setLabel(event.target.value)} />
      </label>
      <label className="field">
        <span className="field__label">{t('order.note')} <small>{t('add.optional')}</small></span>
        <textarea className="field__input order-card__note-input" value={note} maxLength={1000} rows={2}
          onChange={(event) => setNote(event.target.value)} />
      </label>
      {error && <p className="sheet__error" role="alert">{error}</p>}
      <span className="order-card__actions">
        <button type="button" className="order-card__action order-card__action--quiet" onClick={() => onRemove(order.id)}>{t('order.remove')}</button>
        <span className="order-card__end">
          <button type="button" className="order-card__action order-card__action--quiet" onClick={() => setEditing(false)}>{t('common.cancel')}</button>
          <button type="submit" className="order-card__action" disabled={!label.trim() || saving}>{t('order.save')}</button>
        </span>
      </span>
    </form>;
  }

  return <article className="parcel-card order-card" data-order={order.id} aria-label={order.label}>
    <strong className="parcel-card__label">{order.label}</strong>
    {order.note && <span className="order-card__note">{order.note}</span>}
    <span className="order-card__state"><Icon name="hourglass" />{t('order.status')}</span>
    <span className="order-card__actions">
      <button type="button" className="order-card__action order-card__action--quiet" onClick={edit}>{t('order.edit')}</button>
      <button type="button" className="order-card__action" onClick={() => onAddNumber(order)}>{t('order.addNumber')}</button>
    </span>
  </article>;
}
