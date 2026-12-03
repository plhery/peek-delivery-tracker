import 'server-only';
import { backgroundState } from './background';
import { serviceClient } from './runtime';

/** How long a job worker may go without polling, and a process without its first poll. */
const WORKER_SILENCE_S = 120;

/**
 * Ready means both the database and this process's job worker are usable.
 * Otherwise the process is shutting down (`draining`), has started in the last 120 s and
 * its worker has not polled yet (`starting`), its job worker has not polled for 120 s
 * (`worker`), or the database does not answer (`database`).
 */
export type Readiness = 'ready' | 'draining' | 'starting' | 'worker' | 'database';

export async function deliveryServiceReadiness(): Promise<Readiness> {
  try {
    const state = backgroundState();
    if (state?.draining) return 'draining';
    const heartbeat = state?.workerHeartbeat;
    if (!heartbeat) return process.uptime() < WORKER_SILENCE_S ? 'starting' : 'worker';
    if (Date.now() / 1_000 - heartbeat > WORKER_SILENCE_S) return 'worker';
    const client = serviceClient();
    return client && await client.probeReadiness() ? 'ready' : 'database';
  } catch {
    return 'database';
  }
}
