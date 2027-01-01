import { shopCarriers } from '../../../src/server/shopApi/carriers';
import { shopJson, shopRoute } from '../../../src/server/shopApi/route';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The carriers the API reads, with their ids and what each wants beside the number. */
export const GET = shopRoute(async () => shopJson({ carriers: shopCarriers() }));
