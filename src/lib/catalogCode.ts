import { ENTRY_HINT_ATTRIBUTE } from './entryHintConfig';
import { laterCode } from './laterCode';

export type CatalogReaders = typeof import('./catalogReaders');

/**
 * The carrier catalog and what reads a number with it: the largest part of the
 * app's code, which the landing's first paint does not need. A lookup fetches
 * it before it asks the service; a browser with parcels on the device, which
 * the entry hint marks, asks for it at once.
 */
export const catalogCode = laterCode(() => import('./catalogReaders'), () => document.documentElement.dataset[ENTRY_HINT_ATTRIBUTE] === 'device');

/** The catalog's readers, fetched once. */
export async function catalogReaders(): Promise<CatalogReaders> {
  await catalogCode.load();
  return catalogCode.read()!;
}
