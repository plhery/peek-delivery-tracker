import type { Translate } from '../../i18n';
import { dayAndTime } from '../../lib/format';
import { deliveryWallClock } from '../../lib/messages';
import type { EventPlace, ParcelWithEvents, Stage } from '../../types';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const city = (name: string, country: string, latitude: number, longitude: number): EventPlace => ({ name, country, latitude, longitude, precision: 'city' });
const SHENZHEN = city('Shenzhen', 'CN', 22.543, 114.058);
const LEIPZIG = city('Leipzig', 'DE', 51.34, 12.375);
const BASEL = city('Basel', 'CH', 47.558, 7.573);
const ZURICH = city('Zürich', 'CH', 47.367, 8.55);

/**
 * The installed app's first screen follows the made-up parcel the iPhone, iPad and Mac apps open on
 * (`FirstOpenJourney`): a pair of trainers from Shenzhen to a kiosk in Zürich, told one scan at a time.
 */
const SCANS: readonly (readonly [stage: Stage, hoursAgo: number, place: EventPlace])[] = [
  ['accepted', 80, SHENZHEN],
  ['in_transit', 26, LEIPZIG],
  ['in_transit', 6, BASEL],
  ['out_for_delivery', 3, ZURICH],
  ['delivered', 0, ZURICH],
];
export const APP_JOURNEY_STEPS = SCANS.length;
/** What a reader who asked for less motion sees: the parcel a day away, its route drawn. */
export const APP_JOURNEY_STILL = 3;

/** The parcel once `step` of its scans are in: it arrives in three days, then two, then tomorrow, then today. */
export function appJourneyParcel(step: number, t: Translate, now: number): ParcelWithEvents {
  const shown = Math.max(1, Math.min(step, APP_JOURNEY_STEPS));
  const iso = (hoursAgo: number) => new Date(now - hoursAgo * HOUR).toISOString();
  const day = new Date(now + Math.max(0, 4 - shown) * DAY);
  return {
    id: 'app-journey', label: `${t('landing.parcel.sneakers')} 👟`, trackingNumber: '123EXAMPLE', carrier: 'dhl', syncStatus: 'ok',
    expectedDelivery: `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
    destinationCountry: 'CH', createdAt: iso(96), lastSyncedAt: iso(0),
    events: SCANS.slice(0, shown).map(([stage, hoursAgo, place], index) => ({
      id: `app-journey-${index}`, parcelId: 'app-journey', stage, description: '', occurredAt: iso(hoursAgo), location: place.name, place,
    })),
  };
}

/** How long a scan stays before the next one comes in: the last mile and the arrival get a longer look. */
export function appJourneyHold(step: number): number {
  return step === 4 ? 3_400 : step === 5 ? 5_200 : 2_700;
}

/** The alert that lands with a scan worth one, its hours on the reader's clock. */
export function appJourneyPing(step: number, { t, languageTag, use24HourTime }: { t: Translate; languageTag: string; use24HourTime: boolean }): string | null {
  const clock = (value: string) => deliveryWallClock(value, languageTag, use24HourTime);
  if (step === 4) return `${t('stage.out_for_delivery')} · ${dayAndTime(t('time.today'), `${clock('13:00')}–${clock('17:00')}`, languageTag)}`;
  if (step === 5) return `${t('stage.delivered')} · Kiosk im Hauptbahnhof, ${clock('18:05')}`;
  return null;
}
