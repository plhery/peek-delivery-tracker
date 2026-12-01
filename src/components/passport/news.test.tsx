import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Passport } from '../Passport';
import { NewStampLine } from './NewStampLine';
import { usePassportNews } from './news';
import type { ParcelWithEvents } from '../../types';

const delivered = (id: string, carrier: string, at: string, location?: string): ParcelWithEvents => ({
  id, label: `Parcel ${id}`, carrier: carrier as ParcelWithEvents['carrier'], trackingNumber: `T${id}`, syncStatus: 'ok', createdAt: '2026-09-01T00:00:00Z',
  events: [
    { id: `${id}-1`, parcelId: id, stage: 'in_transit', occurredAt: at.replace('T12', 'T08'), description: 'In transit', location },
    { id: `${id}-2`, parcelId: id, stage: 'delivered', occurredAt: at, description: 'Delivered', location },
  ],
});

function Harness({ parcels, open }: { parcels: ParcelWithEvents[]; open: boolean }) {
  const news = usePassportNews(parcels, 'test', false);
  return <>
    <span data-testid="news">{news.unseen.map((item) => item.seen).join(',')}</span>
    {parcels.map((parcel) => <NewStampLine key={parcel.id} items={news.byParcel.get(parcel.id)} onOpen={() => undefined} />)}
    {open && <Passport news={news} loading={false} />}
  </>;
}

describe('passport news', () => {
  beforeEach(() => { localStorage.clear(); vi.useRealTimers(); });

  it('counts what a passport already holds as seen, then brings each new stamp to its card until the passport opens', () => {
    const first = [delivered('a', 'dhl', '2026-09-03T12:00:00Z'), delivered('b', 'ups', '2026-09-04T12:00:00Z')];
    const { rerender } = render(<Harness parcels={first} open={false} />);
    expect(screen.getByTestId('news')).toHaveTextContent(/^$/);
    expect(screen.queryByRole('button', { name: /New stamp/ })).toBeNull();

    // A third carrier's delivery earns Well connected.
    const next = [...first, delivered('c', 'fedex', '2026-09-05T12:00:00Z')];
    rerender(<Harness parcels={next} open={false} />);
    expect(screen.getByTestId('news')).toHaveTextContent('stamp:connected');
    expect(screen.getByRole('button', { name: 'New stamp: Well connected' })).toBeVisible();

    act(() => { rerender(<Harness parcels={next} open />); });
    expect(screen.getByTestId('news')).toHaveTextContent(/^$/);
    expect(screen.queryByRole('button', { name: /New stamp/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Well connected, Earned on 5 September 2026, New' })).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Stamps' })).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelector('.passport-seal--press')).not.toBeNull();
  });

  it('brings a country a delivery first reached to its card, then drops its ink on the Countries page', () => {
    const first = [delivered('a', 'dhl', '2026-09-03T12:00:00Z', 'Wien, AT')];
    const { rerender } = render(<Harness parcels={first} open={false} />);
    expect(screen.getByTestId('news')).toHaveTextContent(/^$/);
    const next = [...first, delivered('b', 'dhl', '2026-09-08T12:00:00Z', 'Tokyo, JP')];
    rerender(<Harness parcels={next} open={false} />);
    expect(screen.getByTestId('news')).toHaveTextContent('country:JP');
    expect(screen.getByRole('button', { name: 'New stamp: Japan' })).toBeVisible();

    act(() => { rerender(<Harness parcels={next} open />); });
    expect(screen.getByRole('tab', { name: 'Countries' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: 'Japan, First reached on 8 September 2026, 1 parcel, New' })).toBeVisible();
    expect(document.querySelectorAll('.passport-ink--drop')).toHaveLength(1);
  });

  it('presses in the news of every page in view: on an open book the stamps beside the countries too', () => {
    const first = [delivered('a', 'dhl', '2026-09-03T12:00:00Z', 'Wien, AT'), delivered('b', 'ups', '2026-09-04T12:00:00Z', 'Wien, AT')];
    const next = [...first, delivered('c', 'fedex', '2026-09-05T12:00:00Z', 'Tokyo, JP')];
    const stampsDot = () => screen.getByRole('tab', { name: 'Stamps' }).querySelector('.passport-pages__dot');
    const open = (wide: boolean) => {
      localStorage.clear();
      vi.stubGlobal('matchMedia', (query: string) => ({ matches: wide, media: query, addEventListener() {}, removeEventListener() {} }));
      const { rerender, unmount } = render(<Harness parcels={first} open={false} />);
      rerender(<Harness parcels={next} open={false} />);
      act(() => { rerender(<Harness parcels={next} open />); });
      return unmount;
    };
    try {
      let close = open(false);
      expect(screen.getByRole('tab', { name: 'Countries' })).toHaveAttribute('aria-selected', 'true');
      expect(document.querySelectorAll('.passport-ink--drop')).toHaveLength(1);
      expect(document.querySelector('.passport-seal--press')).toBeNull();
      expect(stampsDot()).not.toBeNull();
      close();

      close = open(true);
      expect(screen.getByRole('tab', { name: 'Countries' })).toHaveAttribute('aria-selected', 'true');
      expect(document.querySelectorAll('.passport-ink--drop')).toHaveLength(1);
      expect(document.querySelector('.passport-seal--press')).not.toBeNull();
      expect(stampsDot()).toBeNull();
      close();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('takes the countries a list kept before they counted as seen', () => {
    localStorage.setItem('peek-passport-seen:test', JSON.stringify(['stamp:first']));
    render(<Harness parcels={[delivered('a', 'dhl', '2026-09-03T12:00:00Z', 'Wien, AT')]} open={false} />);
    expect(screen.getByTestId('news')).toHaveTextContent(/^stamp:/);
    expect(screen.getByTestId('news')).not.toHaveTextContent('country:');
    expect(JSON.parse(localStorage.getItem('peek-passport-seen:test')!)).toEqual(expect.arrayContaining(['country:AT', 'countries:on', 'stamp:first']));
  });

  it('names every new stamp a delivery brought on one line', () => {
    const { rerender } = render(<Harness parcels={[]} open={false} />);
    rerender(<Harness parcels={[delivered('a', 'dhl', '2026-12-03T12:00:00Z')]} open={false} />);
    expect(screen.getByRole('button', { name: '3 new stamps: First arrival, Express arrival, Home for the holidays' })).toBeVisible();
  });
});
