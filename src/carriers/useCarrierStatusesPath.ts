'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '../lib/locale';
import { carrierStatusesPath } from './statuses';

let loaded: Promise<typeof import('../generated/carrierStatuses')> | null = null;

/** `carrierStatusesPath` for a parcel's carrier, once the list has loaded; null before, and where pages are off. */
export function useCarrierStatusesPath(carrier: string | null | undefined, locale: Locale, pages: boolean): string | null {
  const [path, setPath] = useState<{ key: string; path: string | null } | null>(null);
  const key = `${locale}:${carrier ?? ''}`;
  useEffect(() => {
    if (!pages || !carrier) return;
    let current = true;
    loaded ??= import('../generated/carrierStatuses');
    loaded.then(({ CARRIER_STATUS_PAGES }) => {
      if (current) setPath({ key, path: carrierStatusesPath(CARRIER_STATUS_PAGES[locale], carrier, locale) });
    }, () => { loaded = null; });
    return () => { current = false; };
  }, [carrier, key, locale, pages]);
  return pages && path?.key === key ? path.path : null;
}
