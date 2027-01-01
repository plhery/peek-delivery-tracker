import { carrierInfo, latinName } from './carrierAnswers';
import { noteSearchText } from './parcelNote';
import {
  compareParcelPriority,
  isActiveParcel,
  parcelArrivesToday,
  parcelAttention,
} from './parcelPriority';
import { currentEvent, currentStage, isFinal } from './stages';
import type { CarrierId, ParcelWithEvents } from '../types';

export type ParcelStatusFilter =
  | 'all'
  | 'active'
  | 'attention'
  | 'today'
  | 'delivered'
  | 'archived';

/**
 * The list's orders. `eta`, Delivery date, is the list's own (`DEFAULT_PARCEL_SORT`): the soonest expected day first,
 * parcels with no day, or one that has passed, last, and of those due the same day the one that moved last first.
 */
export const PARCEL_SORTS = ['updated', 'newest', 'eta', 'carrier'] as const;

export type ParcelSort = typeof PARCEL_SORTS[number];

export const DEFAULT_PARCEL_SORT: ParcelSort = 'eta';

export interface ParcelViewOptions {
  query: string;
  status: ParcelStatusFilter;
  carrier?: CarrierId;
  sort: ParcelSort;
  now?: number;
  /** The reader's language, whose carrier names are searched and sorted by. */
  locale?: string;
}

function searchText(parcel: ParcelWithEvents, locale?: string): string {
  const events = parcel.events.flatMap((event) => [event.description, event.location ?? '']);
  return [
    parcel.label,
    parcel.trackingNumber,
    carrierInfo(parcel.carrier, locale).name,
    latinName(parcel.carrier, locale) ?? '',
    parcel.lastStatusText ?? '',
    ...events,
    noteSearchText(parcel.note, parcel.files?.map((file) => file.name)),
  ].join(' ').toLocaleLowerCase();
}

export function parcelMatchesSearch(parcel: ParcelWithEvents, query: string, locale?: string): boolean {
  const trimmed = query.trim().toLocaleLowerCase();
  if (!trimmed) return true;
  if (searchText(parcel, locale).includes(trimmed)) return true;
  const compactQuery = trimmed.replace(/[\s.-]/g, '');
  const compactTracking = parcel.trackingNumber.toLocaleLowerCase().replace(/[\s.-]/g, '');
  return compactQuery.length > 0
    && compactTracking.includes(compactQuery);
}

export function parcelMatchesStatus(
  parcel: ParcelWithEvents,
  status: ParcelStatusFilter,
  now: number = Date.now(),
): boolean {
  switch (status) {
    case 'all': return true;
    case 'active': return isActiveParcel(parcel);
    case 'attention': return isActiveParcel(parcel) && parcelAttention(parcel, now) !== null;
    case 'today':
      return isActiveParcel(parcel) && parcelArrivesToday(parcel, now);
    case 'delivered': return !parcel.archivedAt && currentStage(parcel.events, parcel.returnHeld) === 'delivered';
    case 'archived': return Boolean(parcel.archivedAt);
  }
}

function updatedAt(parcel: ParcelWithEvents): string {
  return currentEvent(parcel.events, parcel.returnHeld)?.occurredAt ?? parcel.createdAt;
}

/**
 * The date that best represents a completed or archived parcel. A delivered or returned
 * scan is more meaningful than the moment the user happened to archive it.
 */
export function completionSortDate(parcel: ParcelWithEvents): string {
  const completion = [...parcel.events]
    .filter((event) => isFinal(event.stage))
    .sort((first, second) => second.occurredAt.localeCompare(first.occurredAt))[0];
  return completion?.occurredAt
    ?? parcel.archivedAt
    ?? currentEvent(parcel.events, parcel.returnHeld)?.occurredAt
    ?? parcel.createdAt;
}

export function sortPastParcels(
  parcels: ParcelWithEvents[],
): ParcelWithEvents[] {
  return [...parcels].sort((first, second) => {
    const byDate = completionSortDate(second).localeCompare(completionSortDate(first));
    return byDate !== 0 ? byDate : first.id.localeCompare(second.id);
  });
}

/** By expected day, the order is the one at `now` (`compareParcelPriority`). */
export function parcelComparator(
  sort: ParcelSort,
  now = Date.now(),
  locale?: string,
): (first: ParcelWithEvents, second: ParcelWithEvents) => number {
  return (first, second) => {
    let compared = 0;
    switch (sort) {
      case 'updated':
        compared = updatedAt(second).localeCompare(updatedAt(first));
        break;
      case 'newest':
        compared = second.createdAt.localeCompare(first.createdAt);
        break;
      case 'eta':
        compared = compareParcelPriority(first, second, now);
        break;
      case 'carrier':
        compared = carrierInfo(first.carrier, locale).name.localeCompare(
          carrierInfo(second.carrier, locale).name, locale,
        );
        break;
    }
    if (compared !== 0) return compared;
    const label = first.label.localeCompare(second.label);
    return label !== 0 ? label : first.id.localeCompare(second.id);
  };
}

export function viewParcels(
  parcels: ParcelWithEvents[],
  options: ParcelViewOptions,
): ParcelWithEvents[] {
  const now = options.now ?? Date.now();
  return parcels
    .filter((parcel) => parcelMatchesSearch(parcel, options.query, options.locale))
    .filter((parcel) => parcelMatchesStatus(parcel, options.status, now))
    .filter((parcel) => !options.carrier || parcel.carrier === options.carrier)
    .sort(parcelComparator(options.sort, now, options.locale));
}
