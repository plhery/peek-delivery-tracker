import 'server-only';

import { carrierErrorKind } from 'universal-parcel-scraper';
import { AdapterRegistry, NOOP_RECORDER, REGISTRY } from 'universal-parcel-scraper/node';

/** Adapters that cannot reach anyone: every request fails, no browser is configured and nothing is recorded. */
let numberChecks: AdapterRegistry | undefined;

/**
 * Whether a carrier's adapter refuses the number as one it does not issue.
 * Adapters check the number before anything they wait for, so the lookup is
 * aborted as soon as it has started and nothing is sent. Not before: many
 * adapters look at the signal first, and would report the abort instead of the
 * number. An adapter that checks later, or needs another input first, does not
 * refuse.
 */
export async function refusesNumber(carrier: string, number: string): Promise<boolean> {
  numberChecks ??= new AdapterRegistry(REGISTRY, { fetcher: () => Promise.reject(new Error('Number check only')),
    trawl: null, browserExecutablePath: null, recorder: NOOP_RECORDER, env: process.env });
  const adapter = numberChecks.has(carrier) ? numberChecks.for(carrier) : null;
  if (!adapter) return false;
  const started = new AbortController();
  try {
    const lookup = adapter.track({ number }, { signal: started.signal, budgetMs: 1 });
    started.abort();
    await lookup;
  } catch (error) { return carrierErrorKind(error) === 'invalid_input'; }
  return false;
}
