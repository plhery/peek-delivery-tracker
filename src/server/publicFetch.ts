import 'server-only';

import { promises as dns } from 'node:dns';
import type { LookupFunction } from 'node:net';
import { Agent, type Dispatcher } from 'undici';
import { NonPublicAddressError, isPublicHost, pinnedLookup, publicAddresses, urlHost, type AddressLookup } from './publicAddress';

/**
 * The fetch for links that readers and emails bring (shop tracking pages, mailing tools' click redirects): requests
 * stay on the public internet. A link's host must be a public name or address on the default port, each redirect is
 * checked as the link was, and every connection goes only to addresses its name resolved to that are all public, so a
 * name that points into the server's own network is refused when it connects, not only when first read. An answer is
 * read up to `MOST_BYTES`. The scraper reads these pages with regular expressions and runs nothing they hold.
 */

/** The redirects a request asked to follow them takes, each checked as the link was. */
const MOST_REDIRECTS = 5;
/** What one answer may hold: a shop's page or a platform's reply is a few hundred kilobytes at most. */
const MOST_BYTES = 1024 * 1024;
/** Statuses an answer has no body with. */
const NO_BODY = new Set([101, 103, 204, 205, 304]);

/** Whether a link may be requested: http or https on its default port, with no credentials, on a public host. */
export function publicLink(url: URL): boolean {
  return (url.protocol === 'https:' || url.protocol === 'http:') && !url.port && !url.username && !url.password
    && isPublicHost(urlHost(url));
}

/** A lookup that answers a connection with its name's addresses only when every one of them is public. */
export function publicLookup(lookup: AddressLookup = dns.lookup): LookupFunction {
  return (hostname, options, callback) => {
    publicAddresses(hostname.replace(/^\[(.*)\]$/, '$1').replace(/\.$/, '').toLowerCase(), lookup).then(
      (addresses) => pinnedLookup(addresses)(hostname, options, callback),
      (error: NodeJS.ErrnoException) => {
        error.code ??= 'ENOTFOUND';
        callback(error, '', 0);
      },
    );
  };
}

let agent: Agent | undefined;

/** The answer as it came, read no further than `mostBytes`, at the address it came from. */
function capped(response: Response, url: URL, mostBytes: number): Response {
  let read = 0;
  const body = response.body && !NO_BODY.has(response.status)
    ? response.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        read += chunk.byteLength;
        if (read > mostBytes) controller.error(new RangeError('The answer is larger than a link’s page may be'));
        else controller.enqueue(chunk);
      },
    }))
    : null;
  const answer = new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
  Object.defineProperty(answer, 'url', { value: url.href });
  return answer;
}

/**
 * A fetch that keeps to the public internet (see above), through `base` and `dispatcher` for tests. A request that
 * asks to follow redirects (the default) has them followed here, each checked; one that asks for `manual` gets the
 * redirect as it came. `mostBytes` is what an answer may hold, for a fetch that reads more than a page, such as a file.
 */
export function publicFetcher(
  base: typeof fetch = (input, init) => fetch(input, init),
  dispatcher?: Dispatcher,
  { mostBytes = MOST_BYTES }: { mostBytes?: number } = {},
): typeof fetch {
  const fetcher = async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
    let url = new URL(input instanceof Request ? input.url : input instanceof URL ? input.href : input);
    const follow = (init.redirect ?? 'follow') === 'follow';
    const through = dispatcher ?? (agent ??= new Agent({ connect: { lookup: publicLookup() } }));
    for (let redirects = 0; ; redirects++) {
      if (!publicLink(url)) throw new NonPublicAddressError('The link does not lead to a public host');
      const response = await base(url.href, { ...init, redirect: 'manual', dispatcher: through } as RequestInit);
      const location = response.headers.get('location');
      if (!follow || response.status < 300 || response.status >= 400 || !location) return capped(response, url, mostBytes);
      await response.body?.cancel().catch(() => undefined);
      if (redirects >= MOST_REDIRECTS) throw new TypeError('Too many redirects');
      url = new URL(location, url);
    }
  };
  return fetcher as typeof fetch;
}

/** The fetch links that readers and emails bring are requested with. */
export const publicFetch = publicFetcher();
