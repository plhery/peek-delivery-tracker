import type { TrackingEvent } from '../types';
import { sortEventsDesc, withRelays } from './stages';

/** Only carrier scans with a known place; never label creation, app checks, planned steps or destinations. */
export function lastLocatedScan(events: readonly TrackingEvent[]): TrackingEvent | undefined {
  return sortEventsDesc(withRelays(events).listed).find(event =>
    event.stage !== 'pending' && event.stage !== 'registered' && !event.observed
    && Number.isFinite(Date.parse(event.occurredAt))
    && Boolean(event.location?.trim() || event.place?.name?.trim()));
}
