import { type MessageKey, useI18n } from '../i18n';
import { carrierInfo } from '../lib/carrierAnswers';
import { DEFAULT_PARCEL_SORT, PARCEL_SORTS, type ParcelSort, type ParcelStatusFilter } from '../lib/parcelView';
import type { CarrierId } from '../types';

const STATUS_LABELS: Record<ParcelStatusFilter, MessageKey> = {
  all: 'view.filter.all',
  active: 'view.filter.active',
  attention: 'view.filter.attention',
  today: 'view.filter.today',
  delivered: 'view.filter.delivered',
  archived: 'view.filter.archived',
};

const SORT_LABELS: Record<ParcelSort, MessageKey> = {
  updated: 'view.sort.updated',
  newest: 'view.sort.newest',
  eta: 'view.sort.eta',
  carrier: 'view.sort.carrier',
};

export function ParcelViewControls({
  id,
  query,
  status,
  carrier,
  sort,
  carriers,
  count,
  searchOpen,
  advancedOpen,
  hasCustomView,
  onQueryChange,
  onStatusChange,
  onCarrierChange,
  onSortChange,
  onClearAll,
}: {
  id: string;
  query: string;
  status: ParcelStatusFilter;
  carrier: CarrierId | '';
  sort: ParcelSort;
  carriers: CarrierId[];
  count: number;
  searchOpen: boolean;
  advancedOpen: boolean;
  hasCustomView: boolean;
  onQueryChange: (query: string) => void;
  onStatusChange: (status: ParcelStatusFilter) => void;
  onCarrierChange: (carrier: CarrierId | '') => void;
  onSortChange: (sort: ParcelSort) => void;
  onClearAll: () => void;
}) {
  const { locale, t } = useI18n();

  // The search and the sort and filters each have their button beside the list's heading, and open here together.
  return (
    <div id={id} className="parcel-view" role="search" aria-label={t('view.search')}>
      {searchOpen && (
        <label className="parcel-view__search">
          <span>{t('view.search')}</span>
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4 4" />
          </svg>
          <input
            type="search"
            autoFocus
            value={query}
            placeholder={t('view.searchPlaceholder')}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </label>
      )}

      <div className={`parcel-view__meta${hasCustomView ? '' : ' parcel-view__meta--quiet'}`}>
        {hasCustomView && (
          <div className="parcel-view__chips" aria-label={t('view.customized')}>
            {query.trim() && (
              <button type="button" onClick={() => onQueryChange('')}>
                <span>“{query.trim()}”</span><b aria-hidden="true">×</b>
              </button>
            )}
            {status !== 'all' && (
              <button type="button" onClick={() => onStatusChange('all')}>
                <span>{t(STATUS_LABELS[status])}</span><b aria-hidden="true">×</b>
              </button>
            )}
            {carrier && (
              <button type="button" onClick={() => onCarrierChange('')}>
                <span>{carrierInfo(carrier, locale).name}</span><b aria-hidden="true">×</b>
              </button>
            )}
            {sort !== DEFAULT_PARCEL_SORT && (
              <button type="button" onClick={() => onSortChange(DEFAULT_PARCEL_SORT)}>
                <span>{t(SORT_LABELS[sort])}</span><b aria-hidden="true">×</b>
              </button>
            )}
            <button type="button" className="parcel-view__clear" onClick={onClearAll}>
              {t('view.clearAll')}
            </button>
          </div>
        )}
        <p className="parcel-view__count" aria-live="polite">
          {t('view.shown', { count })}
        </p>
      </div>

      {advancedOpen && (
        <div className="parcel-view__advanced" id={`${id}-advanced`}>
          <div className="parcel-view__selects">
            <label>
              <span>{t('view.status')}</span>
              <select
                value={status}
                onChange={(event) => onStatusChange(event.target.value as ParcelStatusFilter)}
              >
                {(Object.keys(STATUS_LABELS) as ParcelStatusFilter[]).map((value) => (
                  <option key={value} value={value}>{t(STATUS_LABELS[value])}</option>
                ))}
              </select>
            </label>
            <label>
              <span>{t('view.carrier')}</span>
              <select
                value={carrier}
                onChange={(event) => onCarrierChange(event.target.value as CarrierId | '')}
              >
                <option value="">{t('view.allCarriers')}</option>
                {carriers.map((carrierId) => carrierInfo(carrierId, locale)).sort((first, second) => first.name.localeCompare(second.name, locale)).map(({ id, name }) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>
            </label>
            <label>
              <span>{t('view.sort')}</span>
              <select
                value={sort}
                onChange={(event) => onSortChange(event.target.value as ParcelSort)}
              >
                {PARCEL_SORTS.map((value) => (
                  <option key={value} value={value}>{t(SORT_LABELS[value])}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
