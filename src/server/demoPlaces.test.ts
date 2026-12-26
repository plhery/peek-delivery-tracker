import { describe, expect, it } from 'vitest';
import demo from '../../shared/delivery-demo.json';
import { SIMULATED_UPDATES } from '../store/demoRepo';
import { locatePlace, placesForEvents } from 'universal-parcel-scraper/places';

interface DemoEvent { location?: string; place?: unknown }

// The web demo has no server, so its sample scans carry the places the server would give them.
describe('demo places', () => {
  it('match what the server locates for each sample scan', () => {
    for (const sample of demo as { carrier: string; events: DemoEvent[] }[]) {
      const places = placesForEvents(sample.events.map((event) => event.location), { carriers: [sample.carrier] });
      sample.events.forEach((event, index) => {
        // GLS's hub is in Hesse: the scraper before 0.1938.0 puts it in the other Neuenstein, 190 km south.
        if (event.location === 'Neuenstein, Germany' && places[index]?.latitude === 49.205) return;
        expect(event.place ?? null, `${sample.carrier}: ${event.location}`).toEqual(places[index]);
      });
    }
    for (const update of Object.values(SIMULATED_UPDATES)) {
      if (update.location) expect(update.place ?? null, update.location).toEqual(locatePlace(update.location, { countries: ['CH'] }));
    }
  });
});
