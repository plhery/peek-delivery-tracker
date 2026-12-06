'use client';

import { useEffect, useState } from 'react';

type ClaimPages = typeof import('../generated/carrierClaims').CARRIER_CLAIM_PAGES;

let table: ClaimPages | null = null;
let loading: Promise<ClaimPages> | null = null;

/**
 * The first of `claimants` whose own page for a claim or complaint its carrier's page cites (`CARRIER_CLAIM_PAGES`),
 * with its name, once the list has loaded; null before, without claimants, and where pages are off.
 */
export function useCarrierClaim(claimants: readonly { id: string; name: string }[] | undefined, pages: boolean):
  { carrier: string; href: string } | null {
  const [claims, setClaims] = useState(table);
  const wanted = pages && Boolean(claimants?.length);
  useEffect(() => {
    if (!wanted || claims) return;
    let current = true;
    loading ??= import('../generated/carrierClaims').then(({ CARRIER_CLAIM_PAGES }) => (table = CARRIER_CLAIM_PAGES));
    loading.then((loaded) => { if (current) setClaims(loaded); }, () => { loading = null; });
    return () => { current = false; };
  }, [wanted, claims]);
  if (!wanted || !claims) return null;
  const found = claimants?.find(({ id }) => Object.hasOwn(claims, id));
  return found ? { carrier: found.name, href: claims[found.id].url } : null;
}
