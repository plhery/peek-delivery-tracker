import { localizedDeliveryDate, stageLabel, type Translate } from '../../lib/messages';
import { scanDate } from '../../lib/format';
import type { Locale } from '../../lib/locale';
import { localizedScanWording } from '../../lib/scanWording';
import type { TrackingEvent } from '../../types';
import { capitalized } from './summary';

/** "Fri 12 Dec · Delivery attempted, recipient absent": the scan that says why a parcel goes back, in the words of its history. */
export function returnReasonLine(scan: TrackingEvent, { t, locale, languageTag, now = Date.now() }: { t: Translate; locale: Locale; languageTag: string; now?: number }): string {
  const words = localizedScanWording(scan, t, locale) || stageLabel(t, scan.stage);
  const when = scanDate(scan);
  return when ? `${capitalized(localizedDeliveryDate(when.date, t, languageTag, now), languageTag)} · ${words}` : words;
}
