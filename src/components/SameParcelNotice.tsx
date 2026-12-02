import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { formatTrackingNumber } from '../lib/carriers';
import type { CarrierId, ParcelWithEvents, SameParcelAnswer } from '../types';

/** How long the "Merged with" line stays on the kept parcel's page, unless the owner closes it first. */
export const MERGED_LINE_MS = 7 * 24 * 60 * 60_000;

function shownName(parcel: { label?: string; trackingNumber: string }, carrier: CarrierId): string {
  return parcel.label?.trim() || formatTrackingNumber(parcel.trackingNumber, carrier);
}

/**
 * One parcel under two numbers, on the parcel's page: "Merged with …" with Undo for a week after a merge, until the
 * owner closes it, or, for an open parcel whose scans match another's, Merge or Keep both.
 */
export function SameParcelNotice({ parcel, suggested, onAnswer }: {
  parcel: ParcelWithEvents;
  /** The account's open parcel whose scans match this one's, when the list holds it. */
  suggested?: ParcelWithEvents;
  onAnswer?: (answer: SameParcelAnswer) => Promise<unknown>;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const merged = parcel.mergedParcel;
  const expiresAt = Date.parse(merged?.at ?? '') + MERGED_LINE_MS;
  useEffect(() => {
    // The line goes after a week even while the page stays open.
    const expiry = Number.isFinite(expiresAt) && expiresAt > Date.now()
      ? setTimeout(() => setNow(Date.now()), Math.min(expiresAt - Date.now(), 2 ** 31 - 1)) : undefined;
    return () => clearTimeout(expiry);
  }, [expiresAt]);
  if (!onAnswer || parcel.archivedAt) return null;
  const answer = (value: SameParcelAnswer) => {
    setBusy(true);
    setFailed(false);
    void onAnswer(value).catch(() => setFailed(true)).finally(() => setBusy(false));
  };
  const failure = failed && <p role="alert">{t('account.actionFailed')}</p>;
  if (merged && !merged.dismissedAt && now < expiresAt) {
    return <div className="detail__input-needed detail__same-parcel" role="status">
      <p>{t('parcel.mergedWith', { name: shownName(merged, parcel.carrier) })}</p>
      <button type="button" className="text-button" disabled={busy} onClick={() => answer('undo')}>{t('app.undo')}</button>
      <button type="button" className="text-button" disabled={busy} onClick={() => answer('dismiss')}>{t('parcel.mergedDismiss')}</button>
      {failure}
    </div>;
  }
  if (!suggested || suggested.archivedAt) return null;
  return <div className="detail__input-needed detail__same-parcel" role="status">
    <p>{t('parcel.sameParcelAs', { name: shownName(suggested, suggested.carrier) })}</p>
    <button type="button" className="text-button" disabled={busy} onClick={() => answer('merge')}>{t('parcel.sameParcelMerge')}</button>
    <button type="button" className="text-button" disabled={busy} onClick={() => answer('keep_both')}>{t('parcel.sameParcelKeepBoth')}</button>
    {failure}
  </div>;
}
