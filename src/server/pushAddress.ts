/**
 * How long a push address may be once encoded in a URL. The database's filters name it there (`endpoint=eq.…`), and its
 * gateway takes a request line of 8 KB: one that didn't fit would stop the queue everybody shares. Browsers' and
 * distributors' addresses are a few hundred characters.
 */
const MAX_ENCODED_ADDRESS = 6_000;

/** Whether a filter can name the push address. */
export function fitsInUrl(address: string): boolean {
  return new URLSearchParams([['', address]]).toString().length <= MAX_ENCODED_ADDRESS;
}
