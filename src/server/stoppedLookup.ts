import 'server-only';

import { AsyncLocalStorage } from 'node:async_hooks';
import type { AdapterEnvironment, StepRecorder } from 'universal-parcel-scraper/node';

/**
 * A provider's call ended because nobody waits for it any more: the other provider asked beside it answered first. It
 * is neither the provider's answer nor its failure.
 */
export class StoppedLookup extends Error {
  override name = 'StoppedLookup';
  constructor() { super('Another provider answered first'); }
}

/** The signal that ends the provider call running in this context, when its caller no longer waits for it. */
const stops = new AsyncLocalStorage<AbortSignal>();

/** The providers' environment, whose metrics, logs and Sentry leave out what a call records once it was ended. */
export function stoppableEnvironment(environment: Partial<AdapterEnvironment>): Partial<AdapterEnvironment> {
  const { recorder } = environment;
  return { ...environment, recorder: {
    step(record) { if (!stops.getStore()?.aborted) recorder?.step(record); },
    lookup(record) { if (!stops.getStore()?.aborted) recorder?.lookup(record); },
  } satisfies StepRecorder };
}

/** The promise's outcome, or the signal's reason as soon as it aborts. */
export function withinSignal<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => { signal.removeEventListener('abort', abort); reject(signal.reason); };
    signal.addEventListener('abort', abort, { once: true });
    promise.then((value) => { signal.removeEventListener('abort', abort); resolve(value); },
      (error: unknown) => { signal.removeEventListener('abort', abort); reject(error); });
    if (signal.aborted) abort();
  });
}

/** A provider's call that `stop` ends, which its recorder (`stoppableEnvironment`) then leaves out. */
export function stoppable<T>(stop: AbortSignal, call: () => Promise<T>): Promise<T> {
  return stops.run(stop, call);
}
