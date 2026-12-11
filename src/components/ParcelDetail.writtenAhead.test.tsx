import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../shared/locales/en.json';
import type { ParcelWithEvents } from '../types';
import { translateMessage } from '../lib/messages';
import { attentionLabel } from '../lib/parcelStatus';
import { resetWrittenAheadShown } from '../lib/writtenAheadShown';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);
const LINE = 'Yusuda posts a pre-written timeline, not real scans';
/** Yusuda's order entry 20 days ago, its script written ahead behind it, its "Delivered" passed nine days ago. */
const parcel: ParcelWithEvents = {
  id: 'parcel-script', carrier: 'yusuda', trackingNumber: 'SYNTH0009C3LOCAL', label: 'Garden lights', createdAt: ago(20),
  syncStatus: 'ok', writtenAheadBy: 'yusuda',
  events: [{ id: 'entry', parcelId: 'parcel-script', stage: 'registered', description: 'Order information received', occurredAt: ago(20) }],
  writtenAheadEvents: [
    { stage: 'in_transit', description: 'Departed from the origin hub', occurredAt: ago(17) },
    { stage: 'delivered', description: 'Delivered', occurredAt: ago(9) },
  ],
};
const shown = () => tracked.mock.calls.filter(([name]) => name === 'parcel-written-ahead-shown').length;

function show(values: Partial<ParcelWithEvents> = {}) {
  return render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}

beforeEach(() => { resetWrittenAheadShown(); tracked.mockClear(); });
afterEach(() => { resetWrittenAheadShown(); });

describe('a timeline its carrier wrote in advance', () => {
  it('stays at the label on the page, says why under the status, and shows the carrier’s steps open, greyed, as no scans', () => {
    show();
    expect(document.querySelector('.detail__state')).toHaveTextContent(/^Label created$/);
    expect(screen.getByText(LINE)).toHaveClass('detail__arrival--passed');
    // The line takes the estimates note's place.
    expect(screen.queryByText(/shows estimates rather than real scans/)).toBeNull();
    const plan = document.querySelector('details.tracking-journal__predicted') as HTMLDetailsElement;
    expect(plan.open).toBe(true);
    expect(plan.querySelector('summary')).toHaveTextContent(/^Yusuda’s site lists the whole route in advance, delivery included\. Those steps aren’t real scans\./u);
    expect([...plan.querySelectorAll('li p')].map((line) => line.textContent)).toEqual(['Delivered', 'Departed from the origin hub']);
    expect([...plan.querySelectorAll('time')].every((time) => /^Written in advance for /u.test(time.textContent ?? ''))).toBe(true);
    // The steps are no updates: the history counts the registration alone, and the last update is its day.
    expect(screen.getByText('1 update')).toBeInTheDocument();
    expect(screen.getByText(/^Last shipment update: /)).not.toHaveTextContent(/today|yesterday/);
  });

  it('says it on the card in place of the flag’s words, unless the carrier’s site is down', () => {
    const { rerender } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} notice={attentionLabel('stalled', parcel, t, 'en-GB')} />);
    expect(screen.getByText(LINE)).toBeInTheDocument();
    expect(screen.queryByText(/No tracking update since/)).toBeNull();
    const down = { ...parcel, carrierOutage: { carrier: 'yusuda' as const, since: ago(1) } };
    rerender(<ParcelCard parcel={down} onOpen={vi.fn()} notice={attentionLabel('stalled', down, t, 'en-GB')} />);
    expect(screen.getByText('Yusuda’s tracking is having problems')).toBeInTheDocument();
    expect(screen.queryByText(LINE)).toBeNull();
  });

  it('is counted shown once a day for each parcel, by its card or its page, and not while the outage shows on the card', () => {
    const down = { ...parcel, id: 'down', carrierOutage: { carrier: 'yusuda' as const, since: ago(1) } };
    render(<ParcelCard parcel={down} onOpen={vi.fn()} notice={attentionLabel('stalled', down, t, 'en-GB')} />);
    expect(shown()).toBe(0);
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} notice={attentionLabel('stalled', parcel, t, 'en-GB')} />);
    show();
    expect(shown()).toBe(1);
  });

  it('keeps the steps folded and says nothing under the status once a scan takes the parcel further', () => {
    show({ events: [...parcel.events, { id: 'scan', parcelId: 'parcel-script', stage: 'in_transit', description: 'Arrived at the destination country', occurredAt: ago(2) }] });
    expect(screen.queryByText(LINE)).toBeNull();
    expect((document.querySelector('details.tracking-journal__predicted') as HTMLDetailsElement).open).toBe(false);
    expect(shown()).toBe(0);
  });
});
