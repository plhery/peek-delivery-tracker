import { describe, expect, it } from 'vitest';
import { translate } from '../../i18n';
import { APP_JOURNEY_STEPS, appJourneyPing } from './appJourney';

describe('appJourneyPing', () => {
  it("tells the hours on the reader's clock", () => {
    const pings = (use24HourTime: boolean) => Array.from({ length: APP_JOURNEY_STEPS }, (_, index) =>
      appJourneyPing(index + 1, { t: (key, variables) => translate('en', key, variables), languageTag: 'en-US', use24HourTime }));
    expect(pings(true)).toEqual([null, null, null, 'Out for delivery · today, 13:00–17:00', 'Delivered · Kiosk im Hauptbahnhof, 18:05']);
    expect(pings(false)).toEqual([null, null, null, 'Out for delivery · today, 1:00 PM–5:00 PM', 'Delivered · Kiosk im Hauptbahnhof, 6:05 PM']);
  });
});
