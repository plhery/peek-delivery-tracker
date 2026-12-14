import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../shared/locales/en.json';
import type { ParcelWithEvents } from '../types';
import { translateMessage } from '../lib/messages';
import { attentionLabel } from '../lib/parcelStatus';
import { localizedCalendarDate } from '../lib/format';
import { resetWrittenAheadShown } from '../lib/writtenAheadShown';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);
const LINE = 'Yusuda posts a pre-written timeline, not real scans';
/** A written step's day as the lines name it, without its weekday: "5 Dec". */
const day = (days: number) => localizedCalendarDate(new Date(Date.now() - days * DAY), 'en-GB', Date.now(), { weekday: false });
const STEP = `Yusuda’s plan: Delivered on ${day(9)}. Written when the order was made, not a scan.`;
const CARD = `Carrier’s plan: Delivered ${day(9)} (not a scan)`;
const STOPPED = 'Peek stopped checking: this carrier adds no real scans.';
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
const shown = (name = 'parcel-written-ahead-step-shown') => tracked.mock.calls.filter(([action]) => action === name).length;
/** The progress track's dots, as filled (#), dashed (~) or empty (.). */
const track = () => [...document.querySelectorAll('.detail__progress .progress-track__dot')].map((dot) =>
  dot.classList.contains('progress-track__dot--filled') ? '#' : dot.classList.contains('progress-track__dot--written') ? '~' : '.').join('');

function show(values: Partial<ParcelWithEvents> = {}) {
  return render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}

beforeEach(() => { resetWrittenAheadShown(); tracked.mockClear(); });
afterEach(() => { resetWrittenAheadShown(); });

describe('a timeline its carrier wrote in advance', () => {
  it('stays at the label on the page, names how far the written route goes as no scan, and shows the carrier’s steps open, greyed', () => {
    show();
    expect(document.querySelector('.detail__state')).toHaveTextContent(/^Label created$/);
    expect(screen.getByText(STEP)).toHaveClass('detail__arrival--passed');
    expect(screen.queryByText(LINE)).toBeNull();
    // The line takes the estimates note's place: the note says only who to ask about the written delivery.
    expect(screen.queryByText(/shows estimates rather than real scans/)).toBeNull();
    expect(document.querySelector('.detail__handover')).toHaveTextContent(/^If you have any questions, contact the seller or Yusuda\.$/u);
    // The track runs on dashed from the label to the written delivery.
    expect(track()).toBe('##~~~~');
    const plan = document.querySelector('details.tracking-journal__predicted') as HTMLDetailsElement;
    expect(plan.open).toBe(true);
    expect(plan.querySelector('summary')).toHaveTextContent(/^Yusuda’s site lists the whole route in advance, delivery included\. Those steps aren’t real scans\./u);
    expect([...plan.querySelectorAll('li p')].map((line) => line.textContent)).toEqual(['Delivered', 'Departed from the origin hub']);
    expect([...plan.querySelectorAll('time')].every((time) => /^Written in advance for /u.test(time.textContent ?? ''))).toBe(true);
    // The steps are no updates: the history counts the registration alone, and the last update is its day.
    expect(screen.getByText('1 update')).toBeInTheDocument();
    expect(screen.getByText(/^Last shipment update: /)).not.toHaveTextContent(/today|yesterday/);
  });

  it('says the timeline is pre-written when no written step has passed, the track filled to the label alone', () => {
    show({ writtenAheadEvents: [] });
    expect(screen.getByText(LINE)).toHaveClass('detail__arrival--passed');
    expect(screen.queryByText(STEP)).toBeNull();
    expect(track()).toBe('##....');
    expect(shown('parcel-written-ahead-shown')).toBe(1);
    expect(shown()).toBe(0);
  });

  it('names the written step after a real scan too, as no scan, and no step back from the parcel’s stage', () => {
    // Meiteshun's collection was scanned; its route, written when the order was made, runs on to the destination.
    const collected: Partial<ParcelWithEvents> = {
      carrier: 'mtscn', writtenAheadBy: 'mtscn',
      events: [{ id: 'collected', parcelId: 'parcel-script', stage: 'accepted', description: 'Collected', occurredAt: ago(30) }],
      writtenAheadEvents: [
        { stage: 'registered', description: 'Order created', occurredAt: ago(31) },
        { stage: 'in_transit', description: 'Departed from the sorting centre', occurredAt: ago(28) },
        { stage: 'customs', description: 'Customs clearance', occurredAt: ago(20) },
        { stage: 'registered', description: 'Information updated', occurredAt: ago(19) },
      ],
    };
    show(collected);
    expect(document.querySelector('.detail__state')).toHaveTextContent(/^Received by carrier$/);
    expect(screen.getByText(`Meiteshun Logistics’s plan: At customs on ${day(20)}. Written when the order was made, not a scan.`)).toHaveClass('detail__arrival--passed');
    expect(track()).toBe('###~..');
    expect((document.querySelector('details.tracking-journal__predicted') as HTMLDetailsElement).open).toBe(true);
    expect(shown()).toBe(1);
  });

  it('says it on the card in place of the flag’s words, unless the carrier’s site is down', () => {
    const { rerender } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} notice={attentionLabel('stalled', parcel, t, 'en-GB')} />);
    expect(screen.getByText(CARD)).toBeInTheDocument();
    expect(screen.queryByText(/No tracking update since/)).toBeNull();
    const down = { ...parcel, carrierOutage: { carrier: 'yusuda' as const, since: ago(1) } };
    rerender(<ParcelCard parcel={down} onOpen={vi.fn()} notice={attentionLabel('stalled', down, t, 'en-GB')} />);
    expect(screen.getByText('Yusuda’s tracking is having problems')).toBeInTheDocument();
    expect(screen.queryByText(CARD)).toBeNull();
  });

  it('says Peek stopped checking once it did, on the page under the plan and on the card’s flag', () => {
    const stopped = { ...parcel, events: [{ ...parcel.events[0]!, occurredAt: ago(45) }],
      writtenAheadEvents: [{ stage: 'delivered' as const, description: 'Delivered', occurredAt: ago(31) }], checksStoppedAt: ago(1) };
    const view = show(stopped);
    expect(screen.getByText(`Yusuda’s plan: Delivered on ${day(31)}. Written when the order was made, not a scan.`)).toHaveClass('detail__arrival--passed');
    expect(screen.getByText(STOPPED)).toHaveClass('detail__arrival--passed');
    expect(shown()).toBe(1);
    view.unmount();
    render(<ParcelCard parcel={stopped} onOpen={vi.fn()} notice={attentionLabel('stalled', stopped, t, 'en-GB')} />);
    expect(screen.getByText(`Carrier’s plan: Delivered ${day(31)} · Peek stopped checking`)).toBeInTheDocument();
    // Still checked on its own: no such line.
    resetWrittenAheadShown();
    show();
    expect(screen.queryByText(STOPPED)).toBeNull();
  });

  it('is counted shown once a day for each parcel, by its card or its page, and not while the outage shows on the card', () => {
    const down = { ...parcel, id: 'down', carrierOutage: { carrier: 'yusuda' as const, since: ago(1) } };
    render(<ParcelCard parcel={down} onOpen={vi.fn()} notice={attentionLabel('stalled', down, t, 'en-GB')} />);
    expect(shown()).toBe(0);
    render(<ParcelCard parcel={parcel} onOpen={vi.fn()} notice={attentionLabel('stalled', parcel, t, 'en-GB')} />);
    show();
    expect(shown()).toBe(1);
    expect(shown('parcel-written-ahead-shown')).toBe(0);
  });

  it('keeps the steps folded and says nothing under the status once a scan takes the parcel further', () => {
    show({ events: [...parcel.events, { id: 'scan', parcelId: 'parcel-script', stage: 'in_transit', description: 'Arrived at the destination country', occurredAt: ago(2) }] });
    expect(screen.queryByText(LINE)).toBeNull();
    expect(screen.queryByText(STEP)).toBeNull();
    expect(track()).toBe('####..');
    expect((document.querySelector('details.tracking-journal__predicted') as HTMLDetailsElement).open).toBe(false);
    expect(shown()).toBe(0);
    expect(shown('parcel-written-ahead-shown')).toBe(0);
  });
});
