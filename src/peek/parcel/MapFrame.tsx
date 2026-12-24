import type { ReactNode } from 'react';
import { useI18n } from '../../i18n';

/**
 * Where a parcel's route is drawn: across the top of its `card` on a phone, or as a `tile` beside the card on a wide
 * screen. It keeps its place while the drawing is on its way, and opens the whole map once `onOpen` can.
 */
export function MapFrame({ shape, drawing, onOpen, children }: {
  shape: 'card' | 'tile';
  drawing?: ReactNode;
  onOpen?: () => void;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return <div className={`peekp-map peekp-map--${shape}`} data-card-picture={shape === 'card' ? '' : undefined}>
    <div className="peekp-map__drawing" aria-hidden="true">{drawing}</div>
    <button type="button" className="peekp-map__open" disabled={!onOpen} onClick={onOpen} aria-label={t('map.open')} />
    {children}
  </div>;
}
