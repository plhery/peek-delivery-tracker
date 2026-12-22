import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n';
import type { Locale } from '../lib/locale';
import type { Messages } from '../lib/messages';
import type { ParcelWithEvents } from '../types';
import { ParcelDetail } from './ParcelDetail';

const DAY = 86_400_000;
const isoDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const inDays = (days: number) => isoDay(new Date(Date.now() + days * DAY));
const parcel: ParcelWithEvents = {
  id: 'parcel', carrier: 'swiss-post', trackingNumber: '993412345699999980', label: 'Books', createdAt: '2026-09-10T12:00:00Z', syncStatus: 'ok',
  events: [{ id: 'scan', parcelId: 'parcel', stage: 'in_transit', description: 'Sorted', occurredAt: new Date(Date.now() - 3_600_000).toISOString() }],
};
const messages = import.meta.glob<Messages>('../../shared/locales/*.json', { eager: true, import: 'default' });

/** The line under the parcel's status that says when it comes, or came. */
function arrival(values: Partial<ParcelWithEvents>, locale: Locale = 'en') {
  const view = render(<I18nProvider initialLocale={locale} initialMessages={messages[`../../shared/locales/${locale}.json`]}>
    <ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
      onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />
  </I18nProvider>);
  const line = view.container.ownerDocument.querySelector('.detail__arrival')?.textContent;
  view.unmount();
  return line;
}

describe('the day a parcel is expected, on the signed-in page', () => {
  it('says it is expected, with its hours when the carrier gave them', () => {
    expect(arrival({ expectedDelivery: '2099-01-05' })).toBe('Expected: Mon 5 Jan 2099');
    expect(arrival({ expectedDeliveryFrom: '2099-01-05T10:00:00', expectedDelivery: '2099-01-05T14:00:00' })).toMatch(/^Expected: Mon 5 Jan 2099, 10:00/);
  });

  it('stands alone for a day close by, as on the lookup page', () => {
    expect(arrival({ expectedDelivery: inDays(0) })).toBe('Today');
    expect(arrival({ expectedDelivery: inDays(1) })).toBe('Tomorrow');
  });

  it('is a bare day once the parcel has arrived', () => {
    const delivered = { id: 'done', parcelId: 'parcel', stage: 'delivered' as const, description: 'Delivered', occurredAt: '2026-09-12T12:00:00Z' };
    const line = arrival({ expectedDelivery: '2099-01-05', events: [delivered] });
    expect(line).toMatch(/12 Sep/);
    expect(line).not.toMatch(/Expected/);
  });

  it('is said in every language', () => {
    const locales = Object.keys(messages).map((path) => path.match(/([\w-]+)\.json$/)![1]!);
    expect(locales).toHaveLength(11);
    for (const locale of locales) {
      const words = messages[`../../shared/locales/${locale}.json`]!['detail.expected']!.split('{{date}}')[0]!;
      const line = arrival({ expectedDelivery: '2099-01-05' }, locale as Locale);
      expect(line?.startsWith(words), `${locale}: ${line}`).toBe(true);
    }
  });
});
