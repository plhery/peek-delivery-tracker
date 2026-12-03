import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';
import contract from '../../../contracts/openapi.json';
import { apiRoute } from '../../../src/server/api';
import { guidePagesOn } from '../../../src/server/guideSettings';
import { type CatalogCarrier, servedCarriers } from '../../../src/server/servedCarrierCatalog';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The released apps' format, whose carriers and fields stay as they were (`servedCarriers`). */
const carriers = servedCarriers(contract['x-carriers'] as unknown as Record<string, CatalogCarrier>);
const digest = createHash('sha256').update(JSON.stringify(carriers)).digest('hex');
/**
 * The catalog's fingerprint, which also covers whether the site serves its guides and carriers' pages, so an app that
 * kept the catalog learns of a change in either.
 */
const etags = Object.fromEntries([true, false].map((pages) => [String(pages), `"${createHash('sha256').update(JSON.stringify({ guidePages: pages, carriers })).digest('hex')}"`]));

/** The body as sent and compressed: Cloudflare passes a body the site compressed through unchanged. */
interface Bodies { identity: Buffer; br?: Buffer; gzip?: Buffer }
const bodies = new Map<boolean, Promise<Bodies>>();

/**
 * The catalog's body for whether the site serves its guides, compressed once by each server, as tightly as brotli and
 * gzip go: Cloudflare's own brotli is 40% larger. Sent as it is if compressing fails.
 */
function catalogBodies(guidePages: boolean): Promise<Bodies> {
  let encoded = bodies.get(guidePages);
  if (!encoded) {
    const identity = Buffer.from(JSON.stringify({ version: `sha256-${digest}`, guidePages, 'x-carriers': carriers }));
    encoded = Promise.all([
      promisify(brotliCompress)(identity, {
        params: { [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY, [constants.BROTLI_PARAM_SIZE_HINT]: identity.length },
      }),
      promisify(gzip)(identity, { level: constants.Z_BEST_COMPRESSION }),
    ]).then(([br, gzipped]) => ({ identity, br, gzip: gzipped }), () => ({ identity }));
    bodies.set(guidePages, encoded);
  }
  return encoded;
}

/** The encodings a request takes, from its `Accept-Encoding`: those it names without `q=0`. */
function acceptedEncodings(header: string | null): Set<string> {
  return new Set((header ?? '').split(',').flatMap((part) => {
    const [name, ...parameters] = part.trim().toLowerCase().split(';');
    const quality = parameters.map((parameter) => parameter.trim()).find((parameter) => parameter.startsWith('q='));
    return name && !(quality && Number(quality.slice(2)) === 0) ? [name] : [];
  }));
}

function matchesETag(value: string | null, etag: string): boolean {
  return value?.split(',').some((candidate) => {
    const normalized = candidate.trim();
    return normalized === '*' || normalized === etag || normalized === `W/${etag}`;
  }) ?? false;
}

export const GET = apiRoute(
  async ({ request }) => {
    const guidePages = guidePagesOn();
    const cacheHeaders = {
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=86400',
      ETag: etags[String(guidePages)],
    };
    if (matchesETag(request.headers.get('if-none-match'), cacheHeaders.ETag)) {
      return new Response(null, { status: 304, headers: cacheHeaders });
    }
    const encoded = await catalogBodies(guidePages);
    const accepted = acceptedEncodings(request.headers.get('accept-encoding'));
    const encoding = (['br', 'gzip'] as const).find((name) => encoded[name] && accepted.has(name));
    const body = encoding ? encoded[encoding]! : encoded.identity;
    return new Response(new Uint8Array(body), {
      headers: {
        ...cacheHeaders,
        'Content-Type': 'application/json',
        'Content-Length': String(body.length),
        Vary: 'Accept-Encoding',
        ...(encoding ? { 'Content-Encoding': encoding } : {}),
      },
    });
  },
  { authenticated: false, loadService: false },
);
