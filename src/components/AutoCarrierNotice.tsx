import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { AUTO_CHANGE_SHOWN_MS, autoChangeLine } from '../lib/parcelStatus';
import type { Parcel } from '../types';

export function AutoCarrierNotice({ parcel, className }: { parcel: Parcel; className?: string }) {
  const { locale, t } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  const expiresAt = Date.parse(parcel.autoChangedAt ?? '') + AUTO_CHANGE_SHOWN_MS;
  useEffect(() => {
    // Recheck on new metadata and expire even if the package is not refreshed.
    const timer = setTimeout(() => setNow(Date.now()), 0);
    const expiry = Number.isFinite(expiresAt) && expiresAt > Date.now()
      ? setTimeout(() => setNow(Date.now()), expiresAt - Date.now()) : undefined;
    return () => { clearTimeout(timer); clearTimeout(expiry); };
  }, [expiresAt]);
  const line = autoChangeLine(parcel, t, locale, now);
  return line && <span className={className}>{line}</span>;
}
