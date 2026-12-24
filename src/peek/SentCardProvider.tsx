import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { SENT_CARD_MARK, SENT_CARD_WITHHELD } from './earlyRead';
import type { SentCard } from './parcel/sentCard';

const Sent = createContext<{ linkId: string | null; card: SentCard | null; done: () => void }>({ linkId: null, card: null, done: () => undefined });

/** The card the server sent with a parcel's address, for the page that opens on it. */
export function SentCardProvider({ linkId, card, children }: { linkId: string; card: SentCard | null; children: ReactNode }) {
  const [kept, setKept] = useState(card);
  const done = useCallback(() => setKept(null), []);
  const sent = useMemo(() => ({ linkId, card: kept, done }), [linkId, kept, done]);
  return <Sent value={sent}>{children}</Sent>;
}

const never = () => () => undefined;
const marked = () => document.documentElement.dataset[SENT_CARD_MARK] ?? SENT_CARD_WITHHELD;

/**
 * The card sent with the page, for the time the page can't draw its own; null once it did (`answered`), in another
 * language than the card's, and for a reader none was written for. `reader` is who that is by the mark the page's first
 * script left: undefined while the page comes alive, as the server sent it, when the stylesheet goes by that mark.
 */
export function useSentCard(linkId: string, answered: boolean): { card: SentCard; reader: string | undefined } | null {
  const { locale } = useI18n();
  const { linkId: sentFor, card, done } = useContext(Sent);
  const reader = useSyncExternalStore(never, marked, () => undefined);
  useEffect(() => { if (answered) done(); }, [answered, done]);
  if (!card || answered || sentFor !== linkId || card.locale !== locale) return null;
  return !reader || card.faces.some((face) => face.readers.includes(reader)) ? { card, reader } : null;
}
