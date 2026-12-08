import { countryName } from 'universal-parcel-scraper/app';
import { useI18n } from '../i18n';
import { localizedCalendarDate, localizedCalendarDateTime, scanDate } from '../lib/format';
import { lastLocatedScan } from '../lib/lastScanLocation';
import { scanPlace } from '../lib/scanPlace';
import type { TrackingEvent } from '../types';
import { useInstanceFeatures } from './InstanceFeaturesContext';

/** Use the timeline's place and clock conventions; the date belongs to this same scan. */
export function useLastScanLocation(events: readonly TrackingEvent[]): string | null {
  const { flags } = useInstanceFeatures();
  const { locale, languageTag, use24HourTime, t } = useI18n();
  if (!flags.lastScanLocation) return null;
  const scan = lastLocatedScan(events);
  if (!scan) return null;
  const raw = scan.location?.trim();
  const place = raw ? scanPlace(raw, scan.place, locale, scan.writtenPlace)
    : { place: scan.place?.precision === 'city' ? scan.place.name : '', country: scan.place?.country ?? null };
  const name = [place.place, place.country ? countryName(place.country, languageTag) : ''].filter(Boolean).join(', ');
  if (!name) return null;
  const when = flags.lastScanTime ? scanDate(scan) : null;
  const date = when && (when.timed ? localizedCalendarDateTime(when.date, languageTag, use24HourTime) : localizedCalendarDate(when.date, languageTag));
  const location = t('parcel.lastScanLocation', { location: name });
  return date ? location + ' · ' + date : location;
}
