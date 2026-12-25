import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import contract from '../../../contracts/openapi.json';
import { apiRoute, holdsAnswer } from '../../../src/server/api';
import { CARRIER_CLAIM_PAGES } from '../../../src/generated/carrierClaims';
import { guidePagesOn } from '../../../src/server/guideSettings';
import { type CatalogCarrier, servedCarrierPages, servedCarriers } from '../../../src/server/servedCarrierCatalog';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The released apps' format, whose carriers and fields stay as they were (`servedCarriers`). */
const carriers = servedCarriers(contract['x-carriers'] as unknown as Record<string, CatalogCarrier>);
const digest = createHash('sha256').update(JSON.stringify(carriers)).digest('hex');
/** The carriers' pages the apps link, served only by a site that serves them (`guidePages`). */
const carrierPages = servedCarrierPages(CARRIER_CLAIM_PAGES);

interface CatalogAnswer {
  etag: string;
  body: Buffer<ArrayBuffer>;
  /** The body in brotli, once it is ready. */
  packed?: Buffer<ArrayBuffer>;
}

/** The answer written once, for a site that serves its guides and carriers' pages and for one that doesn't. */
const answers = new Map<boolean, CatalogAnswer>();

function catalogAnswer(guidePages: boolean): CatalogAnswer {
  const written = answers.get(guidePages);
  if (written) return written;
  const pages = guidePages ? { carrierPages } : {};
  const answer: CatalogAnswer = {
    // The catalog's fingerprint also covers whether the site serves its guides and carriers' pages, and those pages, so
    // an app that kept the catalog learns of a change in any of them. Weak, as it names the brotli and the plain body alike.
    etag: `W/"${createHash('sha256').update(JSON.stringify({ guidePages, carriers, ...pages })).digest('hex')}"`,
    body: Buffer.from(JSON.stringify({ version: `sha256-${digest}`, guidePages, ...pages, 'x-carriers': carriers })),
  };
  answers.set(guidePages, answer);
  // Every app downloads each new catalog, so it is worth brotli's densest setting: a quarter smaller than the gzip Next
  // makes for each read. It takes seconds, on a thread of its own; until then the answer leaves as it is written, and
  // Next compresses it, as it does on a server that would compress this one again (`precompressed-static.mjs`).
  if ((globalThis as Record<symbol, unknown>)[Symbol.for('peek.packed-answers')]) {
    promisify(brotliCompress)(answer.body, {
      params: {
        [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
        [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
        [constants.BROTLI_PARAM_SIZE_HINT]: answer.body.length,
      },
    }).then((packed) => { answer.packed = packed; }, () => undefined);
  }
  return answer;
}

/** Whether the caller reads brotli: it names `br`, and not with a weight of 0. */
const readsBrotli = (request: Request) => /(?:^|,)\s*br\s*(?:;\s*q=(?!0(?:\.0*)?\s*(?:,|$))[^,]*)?(?:,|$)/i
  .test(request.headers.get('accept-encoding') ?? '');

export const GET = apiRoute(
  async ({ request }) => {
    const { etag, body, packed } = catalogAnswer(guidePagesOn());
    // On the 304 too: a shared cache that refreshed its copy without `Vary` would hand its brotli to every caller.
    const headers = { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=86400', ETag: etag, Vary: 'Accept-Encoding' };
    if (holdsAnswer(request, etag)) return new Response(null, { status: 304, headers });
    if (packed && readsBrotli(request)) {
      return new Response(packed, { headers: { ...headers, 'Content-Type': 'application/x-brotli', 'X-Packed-Type': 'application/json' } });
    }
    return new Response(body, { headers: { ...headers, 'Content-Type': 'application/json' } });
  },
  { authenticated: false, loadService: false },
);
