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
  return await stopsAt(carrier, number) === 'invalid_input';
}

/** Whether a lookup of the number alone sends its carrier nothing: the adapter refuses it (refusesNumber), or needs another input first. */
export async function sendsNothing(carrier: string, number: string): Promise<boolean> {
  return ['invalid_input', 'input_required'].includes(String(await stopsAt(carrier, number)));
}

/** What stopped a lookup that is aborted as soon as it has started: undefined for a carrier without an adapter of its own. */
async function stopsAt(carrier: string, number: string): Promise<string | undefined> {
  numberChecks ??= new AdapterRegistry(REGISTRY, { fetcher: () => Promise.reject(new Error('Number check only')),
    trawl: null, browserExecutablePath: null, recorder: NOOP_RECORDER, env: process.env });
  const adapter = numberChecks.has(carrier) ? numberChecks.for(carrier) : null;
  if (!adapter) return undefined;
  const started = new AbortController();
  try {
    const lookup = adapter.track({ number }, { signal: started.signal, budgetMs: 1 });
    started.abort();
    await lookup;
  } catch (error) { return carrierErrorKind(error) ?? undefined; }
  return undefined;
}
