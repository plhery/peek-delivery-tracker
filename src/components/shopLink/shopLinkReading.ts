import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ApiShopLinkResponse, ApiUnresolvedShopLink } from '../../generated/apiContract';
import type { ApiAuth } from '../../lib/apiClient';
import { keepShopWait, readShopLink } from '../../lib/shopWaitsApi';
import type { CarrierId } from '../../types';

export type ShopLinkReading =
  | { state: 'none' }
  | { state: 'reading' }
  /** The link names no parcel yet, or none Peek can read: `link` says why and for which shop. */
  | { state: 'unresolved'; link: ApiUnresolvedShopLink }
  /** The shop's platform did not answer. */
  | { state: 'failed' };

/** What tells a shop's tracking-page link, and the carriers Peek knows: the carrier catalog's (`useShopLinkReading`). */
export interface ShopLinkReader {
  /** Whether the text holds a shop's tracking-page link. */
  names(text: string): boolean;
  /** The carrier the shop's platform named, when Peek knows it. */
  carrier(id: string): CarrierId | null;
}

/**
 * A shop's tracking-page link pasted or shared into Add, where the text holds no number of its own: Peek asks the
 * shop's platform what it names. A parcel it names fills the number in (`onFound`), or the link its carrier tracks by
 * where it needs one, with its carrier; when it names
 * none yet, the sheet says so and, signed in, offers to wait for the shop (`wait`). Without a `reader`, which a page
 * that comes without the carrier catalog has until it is fetched, no text is a shop's link.
 */
export function useShopLinkReadingWith(
  text: string,
  hasNumber: boolean,
  auth: ApiAuth | undefined,
  onFound: (numberOrLink: string, carrier: CarrierId | null) => void,
  reader: ShopLinkReader | null,
) {
  const [reading, setReading] = useState<{ text: string; value: ShopLinkReading }>({ text: '', value: { state: 'none' } });
  const found = useRef(onFound);
  const known = useRef(reader);
  useLayoutEffect(() => { found.current = onFound; known.current = reader; });
  const applies = !hasNumber && Boolean(reader?.names(text));

  useEffect(() => {
    if (!applies) return;
    const controller = new AbortController();
    readShopLink(text, auth, controller.signal).then((answer: ApiShopLinkResponse) => {
      if (controller.signal.aborted) return;
      const parcel = answer.parcels[0];
      if (parcel) {
        setReading({ text, value: { state: 'none' } });
        // A carrier that tracks by the link itself, as Amazon's Share tracking link an Amazon short link led to, gets it.
        found.current(parcel.tracking_url ?? parcel.tracking_number, known.current?.carrier(parcel.carrier) ?? null);
        return;
      }
      setReading({ text, value: answer.unresolved[0] ? { state: 'unresolved', link: answer.unresolved[0] } : { state: 'failed' } });
    }, () => {
      if (!controller.signal.aborted) setReading({ text, value: { state: 'failed' } });
    });
    return () => controller.abort();
  }, [applies, text, auth]);

  const value: ShopLinkReading = applies && reading.text === text ? reading.value : applies ? { state: 'reading' } : { state: 'none' };
  const canWait = Boolean(auth) && value.state === 'unresolved' && value.link.waitable;
  return {
    reading: value,
    /** The sheet reads the link: its own "no number" notice gives way. */
    applies,
    canWait,
    shop: value.state === 'unresolved' ? value.link.shop_name : null,
    /** Waits for the link's parcels, named `label`. */
    wait: (label: string) => (auth ? keepShopWait(text, label, auth) : Promise.reject(new Error('Sign in to wait'))),
  };
}
