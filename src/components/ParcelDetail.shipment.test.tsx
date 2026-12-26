import { render, screen, within } from '@testing-library/react';
import * as pages from 'universal-parcel-scraper/pages';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { ParcelDetail } from './ParcelDetail';
import * as analytics from '../lib/analytics';
import { carrierPages } from '../lib/carrierPages';
import { everyCarrierPages } from '../lib/carrierPagesCode';
import { carrierInfo, localizedCarrierUrl, parcelTrackingLinks } from '../lib/carriers';
import { resetDeliveryFactsShown } from '../lib/deliveryFactsShown';
import { resetShownToday } from '../lib/shownToday';
import { localizedCalendarDateTime } from '../lib/format';
import { withoutPages } from '../test/carrierHelp';
import { pickCarrier } from '../test/carrierPicker';
import type { ParcelWithEvents } from '../types';

// GZYL stands for a carrier that writes its route ahead and has no help page, YunExpress for one with none, whatever the
// catalog gives them.
everyCarrierPages.provide(withoutPages(pages, { helpUrl: ['gzyl', 'yunexpress'] }));

/** DHL's help page as an English reader opens it. */
const DHL_HELP = localizedCarrierUrl('dhl', carrierPages('dhl').helpUrl!, 'en');
const parcel: ParcelWithEvents = { id: 'parcel', carrier: 'heppner', trackingNumber: '12345678', label: 'Books', createdAt: '2026-09-10T12:00:00Z', syncStatus: 'ok', events: [] };
function show(values: Partial<ParcelWithEvents> = {}, onChangeCarrier = vi.fn()) {
  return render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={onChangeCarrier} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}

/** Makes the device's clock read `timeZone`, the country a postcode field starts on. */
function deviceIn(timeZone: string) {
  const clock = vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions')
    .mockReturnValue({ ...new Intl.DateTimeFormat().resolvedOptions(), timeZone });
  onTestFinished(() => clock.mockRestore());
}

describe('shipment details', () => {
  it('shows the PostLogistics dash after the stored number has been normalized', () => {
    show({ carrier: 'postlogistics', trackingNumber: '19999980001' });
    expect(screen.getByText('19999980-001')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Open the PostLogistics/ })).toHaveAttribute(
      'href', parcelTrackingLinks({ carrier: 'postlogistics', trackingNumber: '19999980001' })[0].url,
    );
  });

  it('shows a parcel handed to a second carrier with both marks, who delivers, and each website under its number', () => {
    const handed = { carrier: 'gls-de', trackingNumber: '12345678901', originalCarrier: 'gls-de', originalTrackingNumber: '12345678901',
      trackingSource: 'swiss-post', activeTrackingNumber: '993412345699999980' } as const;
    const view = show(handed);
    const change = screen.getByRole('button', { name: 'Change carrier from GLS. Delivery with Swiss Post' });
    expect([...change.querySelectorAll('.carrier-mark')].map(mark => mark.getAttribute('title'))).toEqual(['GLS', 'Swiss Post']);
    expect(change.querySelector('.detail__delivery-mark')).toHaveTextContent('Swiss Post');
    expect(screen.getByText('Delivery with Swiss Post')).toHaveClass('detail__delivery');
    const links = screen.getAllByRole('link', { name: /^Open the .+ website$/ });
    // Delivery first, each link right after the ticket of its own number.
    expect(links.map(link => link.closest('.detail__carrier-links')!.previousElementSibling!.querySelector('.detail__tracking-label')!.textContent))
      .toEqual(['Swiss Post', 'GLS']);
    expect(links.map(link => link.getAttribute('href'))).toEqual(parcelTrackingLinks(handed, 'en').map(link => link.url));
    expect(screen.queryByText('Earlier journey')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Tracking sources')).not.toBeInTheDocument();
    view.unmount();

    show();
    expect(screen.getByRole('button', { name: 'Change carrier from Heppner' }).querySelectorAll('.carrier-mark')).toHaveLength(1);
    expect(screen.queryByText(/^Delivery with/)).not.toBeInTheDocument();
  });

  it('says who will deliver before that carrier is followed, under the followed number', () => {
    const named = { carrier: 'chronopost', trackingNumber: 'XY123456789FR', deliveryCarrier: 'dpd-de', deliveryTrackingNumber: '01234567890123' } as const;
    show(named);
    const change = screen.getByRole('button', { name: 'Change carrier from Chronopost. Delivery with DPD Germany' });
    expect([...change.querySelectorAll('.carrier-mark')].map(mark => mark.getAttribute('title'))).toEqual(['Chronopost', 'DPD Germany']);
    expect(screen.getByText('Delivery with DPD Germany')).toHaveClass('detail__delivery');
    // The followed number stays on top; the delivering carrier's follows, each with its own website.
    expect([...document.querySelectorAll('.detail__tracking-label')].map(label => label.textContent)).toEqual(['Chronopost', 'DPD Germany']);
    const links = screen.getAllByRole('link', { name: /^Open the .+ website$/ });
    expect(links.map(link => link.closest('.detail__carrier-links')!.previousElementSibling!.querySelector('.detail__tracking-label')!.textContent))
      .toEqual(['Chronopost', 'DPD Germany']);
    expect(links.map(link => link.getAttribute('href'))).toEqual(parcelTrackingLinks(named, 'en').map(link => link.url));
    expect(screen.queryByText('Not ready yet')).not.toBeInTheDocument();
  });

  it('says the page of the carrier that will deliver is not ready while that carrier does not know the number', () => {
    const named = { carrier: 'chronopost', trackingNumber: 'XY123456789FR', deliveryCarrier: 'dpd-de', deliveryTrackingNumber: '01234567890123',
      deliveryUnlisted: true } as const;
    show(named);
    expect(screen.getByRole('link', { name: 'Open the DPD Germany website — Not ready yet' })).toHaveAttribute('href', parcelTrackingLinks(named, 'en')[1].url);
    expect(screen.getByRole('link', { name: 'Open the Chronopost website' })).toBeInTheDocument();
  });

  it('says the carrier that will deliver has only been told of the parcel, while it lists it without a scan of its own', () => {
    const view = show({ carrier: 'chronopost', trackingNumber: 'XY123456789FR', deliveryCarrier: 'dpd-de', deliveryAnnounced: true });
    expect(screen.getByText('Announced to DPD Germany, not received yet')).toHaveClass('detail__delivery');
    expect(screen.getByRole('button', { name: 'Change carrier from Chronopost. Announced to DPD Germany, not received yet' })).toBeVisible();
    view.unmount();
    // Handed over, the line names who delivers.
    show({ carrier: 'gls-de', trackingNumber: '12345678901', originalCarrier: 'gls-de', trackingSource: 'swiss-post', deliveryCarrier: 'swiss-post',
      deliveryAnnounced: true });
    expect(screen.getByText('Delivery with Swiss Post')).toHaveClass('detail__delivery');
  });

  it('tells a scheduled delivery whose partner only had it announced to ask the seller, without the announced line', () => {
    show({ carrier: 'gzyl', trackingNumber: 'YL0000000000YQ', deliveryCarrier: 'dpd-de', deliveryAnnounced: true, events: [
      { id: 'scan', parcelId: 'parcel', stage: 'delivered', description: 'Delivered', occurredAt: '2026-11-10T10:00:00Z' },
    ] });
    expect(screen.getByText('GZYL shows estimates rather than real scans. If you have any questions, contact the seller.')).toBeInTheDocument();
    expect(screen.queryByText('Announced to DPD Germany, not received yet')).not.toBeInTheDocument();
  });

  it('shows the number the carrier tracks the parcel by under the one typed', () => {
    show({ carrier: 'hermes-de', trackingNumber: '00000000000001', canonicalTrackingNumber: 'H0000000000001' });
    expect([...document.querySelectorAll('.detail__tracking-label')].map(label => label.textContent))
      .toEqual(['Tracking number', 'Hermes Germany tracks this as']);
    expect(screen.getByRole('button', { name: 'Copy tracking number — Hermes Germany tracks this as' })).toBeVisible();
    expect(screen.getAllByRole('link', { name: /^Open the .+ website$/ })[0].closest('.detail__carrier-links')!.previousElementSibling!
      .querySelector('.detail__tracking-label')!.textContent).toBe('Tracking number');
  });

  it('says in the history that the carrier writes its timeline ahead, and nothing of who to ask', () => {
    const name = carrierInfo('gzyl', 'en').name;
    const view = show({ carrier: 'gzyl', writtenAheadBy: 'gzyl' });
    expect(document.querySelector('.detail__handover')).toBeNull();
    expect(screen.getByText(`${name}’s schedule, not real scans.`))
      .toHaveClass('tracking-journal__predicted-note');
    view.unmount();

    show({ carrier: 'gzyl' });
    expect(screen.queryByText(/schedule, not real scans|only predictions/)).not.toBeInTheDocument();
  });

  it('shows a delivery the carrier wrote in advance, before any real scan, among the open predictions, and the parcel stays undelivered', () => {
    const name = carrierInfo('gzyl', 'en').name;
    show({ carrier: 'gzyl', syncStatus: 'waiting', writtenAheadBy: 'gzyl', writtenAheadEvents: [
      { stage: 'in_transit', description: 'Departed the origin facility', occurredAt: '2026-09-11T01:00:00Z' },
      { stage: 'delivered', description: 'Delivered', occurredAt: '2026-09-14T07:00:00Z' },
    ] });
    expect(screen.queryByText(/Nothing confirms/i)).not.toBeInTheDocument();
    // Nothing confirmed past the order: the carrier's steps show at first, still apart from the scans.
    const predicted = document.querySelector<HTMLDetailsElement>('.tracking-journal__predicted')!;
    expect(predicted).toHaveAttribute('open');
    expect([...predicted.querySelectorAll('li p')].map(line => line.textContent)).toEqual(['Delivered', 'Departed the origin facility']);
    // The status, the date beside it and the count read the scans alone: there are none.
    expect(document.querySelector('.detail__state')).toHaveTextContent(`Waiting for ${name}`);
    expect(document.querySelector('.detail__state')).not.toHaveTextContent(/Delivered/);
    expect(screen.queryByText(/^Delivered (on|today|yesterday)/)).not.toBeInTheDocument();
    expect(screen.getByText('0 updates')).toBeInTheDocument();
    // Under the status: the carrier posts a schedule, and the seller is who to ask, GZYL having no help page.
    expect(screen.getByText(`${name} posts a schedule, not real scans. The parcel may not be there yet.`))
      .toHaveClass('detail__arrival--passed');
    expect(screen.getByText('If you have any questions, contact the seller.')).toHaveClass('detail__handover');
  });

  it('links the carrier that shows estimates to its help page, beside the seller', () => {
    const written: Partial<ParcelWithEvents> = { carrier: 'jetspeed', writtenAheadBy: 'jetspeed', writtenAheadEvents: [
      { stage: 'delivered', description: 'Delivered', occurredAt: '2026-09-14T07:00:00Z' },
    ] };
    // The line above says the carrier posts a schedule, the note only who to ask.
    const view = show(written);
    let note = document.querySelector('.detail__handover')!;
    expect(note).toHaveTextContent(/^If you have any questions, contact the seller or JETSPEED\.$/);
    expect(within(note as HTMLElement).getByRole('link', { name: 'JETSPEED' }))
      .toHaveAttribute('href', 'https://www.jetspeed-express.com/cms/c/contactus');
    view.unmount();

    const scanned = show({ ...written, events: [{ id: 'scan', parcelId: 'parcel', stage: 'in_transit', description: 'Arrived at the sorting centre', occurredAt: '2026-09-12T07:00:00Z' }] });
    expect(screen.getByText('JETSPEED posts a schedule, not real scans. The parcel may not be there yet.')).toHaveClass('detail__arrival--passed');
    expect(document.querySelector('.detail__handover')).toHaveTextContent(/^If you have any questions, contact the seller or JETSPEED\.$/);
    scanned.unmount();

    // A scan after the written delivery: no step past the scans is left, and the note says the carrier shows estimates.
    show({ ...written, events: [{ id: 'scan', parcelId: 'parcel', stage: 'in_transit', description: 'Arrived at the sorting centre', occurredAt: '2026-09-15T07:00:00Z' }] });
    expect(screen.queryByText(/posts a schedule/)).toBeNull();
    note = document.querySelector('.detail__handover')!;
    expect(note).toHaveTextContent('JETSPEED shows estimates rather than real scans. If you have any questions, contact the seller or JETSPEED.');
    expect(within(note as HTMLElement).getByRole('link', { name: 'JETSPEED' }))
      .toHaveAttribute('href', 'https://www.jetspeed-express.com/cms/c/contactus');
  });

  it('says nothing of the seller while the steps the carrier wrote in advance stop short of its delivery', () => {
    show({ carrier: 'gzyl', writtenAheadBy: 'gzyl', writtenAheadEvents: [
      { stage: 'in_transit', description: 'Departed the origin facility', occurredAt: '2026-09-11T01:00:00Z' },
    ] });
    expect(screen.queryByText(/ask the seller/)).not.toBeInTheDocument();
  });

  it('says the sender still has the parcel once its only scan, the label, is a day old', () => {
    const label = (hoursAgo: number) => [{ id: 'label', parcelId: 'parcel', stage: 'registered' as const, description: 'Label created', occurredAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString() }];
    const note = 'The sender hasn’t handed it to Chronopost yet.';
    let view = show({ carrier: 'chronopost', events: label(30) });
    expect(screen.getByText(note)).toHaveClass('detail__handover');
    view.unmount();

    view = show({ carrier: 'chronopost', events: label(20) });
    expect(screen.queryByText(note)).not.toBeInTheDocument();
    view.unmount();

    show({ carrier: 'chronopost', events: label(30), archivedAt: '2026-09-12T12:00:00Z' });
    expect(screen.queryByText(note)).not.toBeInTheDocument();
  });

  it('says from the first day that a parcel was announced to a carrier that gets it after a flight', () => {
    const label = (hoursAgo: number) => [{ id: 'label', parcelId: 'parcel', stage: 'registered' as const, description: 'Label created', occurredAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString() }];
    for (const hours of [2, 200]) {
      const view = show({ carrier: 'gofo', events: label(hours) });
      expect(screen.getByText('Announced to GOFO Express, not received yet')).toHaveClass('detail__handover');
      expect(screen.queryByText(/hasn’t handed it/)).toBeNull();
      view.unmount();
    }
  });

  it('says a held return is still scanned on its way back, not a plain or archived one', () => {
    const scan = (id: string, stage: 'in_transit' | 'returned', hoursAgo: number) => ({ id, parcelId: 'parcel', stage, description: `Scan at ${stage}`,
      occurredAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString() });
    // Returned, then carried back.
    const events = [scan('out', 'in_transit', 50), scan('back', 'returned', 3), scan('trip', 'in_transit', 1)];
    const note = 'Chronopost is still scanning it on its way back, so Peek keeps following it.';
    let view = show({ carrier: 'chronopost', events, returnHeld: true });
    expect(screen.getByText(note)).toHaveClass('detail__handover');
    view.unmount();

    view = show({ carrier: 'chronopost', events });
    expect(screen.queryByText(note)).not.toBeInTheDocument();
    view.unmount();

    show({ carrier: 'chronopost', events, returnHeld: true, archivedAt: '2026-09-12T12:00:00Z' });
    expect(screen.queryByText(note)).not.toBeInTheDocument();
  });

  it('shows available facts and omits unknown or invalid measurements', () => {
    const view = show({ pickupPoint: 'Corner shop\n12 Main Street', receiverName: 'Alex', weightKg: 1.25, dimensionsText: '20 × 30 × 10 cm' });
    expect(screen.getByText('Pickup point')).toBeInTheDocument();
    expect(screen.getByText(/Corner shop/)).toHaveTextContent('12 Main Street');
    expect(screen.getByText('Alex')).toBeInTheDocument();
    expect(screen.getByText('1.25 kg')).toBeInTheDocument();
    expect(screen.getByText('20 × 30 × 10 cm')).toBeInTheDocument();
    view.unmount();
    show({ weightKg: -1 });
    expect(screen.queryByText('Weight')).not.toBeInTheDocument();
    expect(screen.queryByText('Pickup point')).not.toBeInTheDocument();
  });

  it('names who took a delivered parcel and where it was addressed to, and counts each once a day', () => {
    resetDeliveryFactsShown();
    const tracked = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => tracked.mockRestore());
    const counts = () => ['parcel-received-by-shown', 'parcel-delivery-address-shown']
      .map((action) => tracked.mock.calls.filter(([name]) => name === action).length);
    const told = { receiverName: 'Alex Example', receiverAddress: '1 Sample Street\n9999 Sampletown', signedBy: 'N. Example' };
    const delivered = [{ id: 'end', parcelId: 'parcel', stage: 'delivered' as const, description: 'Delivered', occurredAt: '2026-09-11T12:00:00Z' }];
    let view = show(told);
    expect(screen.queryByText('Received by')).not.toBeInTheDocument();
    expect(screen.queryByText('Delivery address')).not.toBeInTheDocument();
    expect(counts()).toEqual([0, 0]);
    view.unmount();

    view = show({ ...told, events: delivered });
    const facts = screen.getByText('Received by').closest('dl')!;
    expect(within(facts).getAllByRole('term').map((term) => term.textContent)).toEqual(['Received by', 'Recipient', 'Delivery address']);
    expect(within(facts).getAllByRole('definition').map((value) => value.textContent)).toEqual(['N. Example', 'Alex Example', '1 Sample Street\n9999 Sampletown']);
    view.unmount();
    show({ ...told, events: delivered }).unmount();
    expect(counts()).toEqual([1, 1]);

    // The carrier says the recipient took it, without a name.
    show({ id: 'another', signedByRecipient: true, events: delivered });
    expect(screen.getByText('Received by').nextElementSibling).toHaveTextContent(/^Recipient$/);
    expect(counts()).toEqual([2, 1]);
  });

  it('lists the import charges first, with their online price while they can be paid online', () => {
    const charges = { currency: 'EUR', customs: 23.41, carrier_fee: 11, carrier_fee_online: 8.09 };
    let view = show({ carrier: 'poste-italiane', importCharges: charges, weightKg: 1.2 });
    const facts = screen.getByText('Import charges').closest('dl')!;
    expect(within(facts).getAllByRole('term').map((term) => term.textContent)).toEqual(['Import charges', 'Weight']);
    expect(within(facts).getByText('€34.41 (€31.50 if paid online)')).toBeInTheDocument();
    // The owner reads the number: nobody is sent to ask for it.
    expect(screen.queryByText(/ask the person who shared/)).not.toBeInTheDocument();
    view.unmount();

    view = show({ carrier: 'poste-italiane', importCharges: { ...charges, paid: true, status_code: 'PAGATO' } });
    expect(screen.getByText('Paid (€34.41 on delivery, €31.50 online)')).toBeInTheDocument();
    view.unmount();

    show({ carrier: 'poste-italiane', importCharges: { currency: 'EUR' } });
    expect(screen.queryByText('Import charges')).not.toBeInTheDocument();
  });

  it.each([
    ['failed_attempt', 'Check the carrier’s next steps'],
    ['exception', 'The carrier reported a problem'],
  ] as const)('flags a carrier waiting on the reader after %s and quotes it', (stage, flag) => {
    const events = [{ id: stage, parcelId: 'parcel', stage, description: ' Receiver not home. Please call us. ', occurredAt: '2026-09-11T12:00:00Z' }];
    const view = show({ events });
    expect(screen.getByText(flag)).toHaveClass('detail__flag');
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('What Heppner says');
    expect(note.querySelector('blockquote')).toHaveTextContent(/^Receiver not home\. Please call us\.$/);
    view.unmount();

    // An archived parcel waits on nobody.
    show({ events, archivedAt: '2026-09-12T12:00:00Z' });
    expect(screen.queryByText(flag)).not.toBeInTheDocument();
    expect(screen.queryByText('What Heppner says')).not.toBeInTheDocument();
  });

  it('names the carrier whose words it quotes, not the one that sent the parcel on', () => {
    const events = [{ id: 'missed', parcelId: 'parcel', stage: 'failed_attempt' as const, description: 'Receiver not home.', occurredAt: '2026-09-11T12:00:00Z', carrier: 'dpd-fr' as const }];
    show({ events });
    expect(screen.getByRole('note')).toHaveTextContent('What DPD France saysReceiver not home.');
    expect(screen.queryByText('What Heppner says')).not.toBeInTheDocument();
  });

  it('flags a customs request waiting on the reader and quotes it', () => {
    show({ events: [{ id: 'held', parcelId: 'parcel', stage: 'customs', description: 'Need to inform recipient\'s CPF/CNPJ',
      occurredAt: '2026-09-11T12:00:00Z', recipientAction: 'tax_id' }] });
    expect(screen.getByText('Customs needs your tax number')).toHaveClass('detail__flag');
    expect(screen.getByRole('note').querySelector('blockquote')).toHaveTextContent(/^Need to inform recipient's CPF\/CNPJ$/);
  });

  it('says who can give the carrier the right address, and quotes the scan that asks', async () => {
    resetShownToday();
    const counted = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const counts = (name: string) => counted.mock.calls.filter(([action]) => action === name);
    const at = (id: string, stage: 'failed_attempt' | 'in_transit', description: string, hour: number) =>
      ({ id, parcelId: 'parcel', stage, description, occurredAt: `2026-09-11T${hour}:00:00Z` });
    const events = [at('held', 'in_transit', 'Held at the depot', 14), at('asks', 'failed_attempt', 'Wrong address', 12)];
    const page = 'https://www.uniuni.com/faqs/';
    const view = show({ carrier: 'uniuni', events, deliveryRequest: { kind: 'address', scan: 'asks', who: 'recipient', carrier: 'uniuni', url: page } });
    expect(screen.getByText('The address is wrong or incomplete')).toHaveClass('detail__flag');
    const [line, says] = screen.getAllByRole('note');
    expect(line).toHaveTextContent('You can correct it at UniUni. Peek can’t pass an address on.');
    expect(says!.querySelector('blockquote')).toHaveTextContent(/^Wrong address$/);
    const link = within(line!).getByRole('link', { name: 'Get help from UniUni' });
    expect(link).toHaveAttribute('href', page);
    // jsdom opens no page.
    link.addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(link);
    expect(counts('parcel-delivery-request-shown')).toEqual([['parcel-delivery-request-shown', undefined, undefined, 'recipient']]);
    expect(counts('parcel-delivery-request-open')).toEqual([['parcel-delivery-request-open', undefined, undefined, 'recipient']]);
    view.unmount();

    show({ carrier: 'uniuni', events, archivedAt: '2026-09-12T12:00:00Z', deliveryRequest: { kind: 'address', scan: 'asks', who: 'recipient', carrier: 'uniuni' } });
    expect(document.querySelector('.detail__flag')).toBeNull();
    expect(screen.queryByText(/^You can correct it/)).not.toBeInTheDocument();
  });

  it('links La Poste\'s page to pay the import charges while they are owed', () => {
    const importCharges = { currency: 'EUR', customs: 12, payment_url: 'https://www.laposte.fr/frais-douane/TEST00000001' };
    const pay = () => screen.queryByRole('link', { name: 'Pay online at La Poste / Colissimo' });
    const moving = [{ id: 'moving', parcelId: 'parcel', stage: 'in_transit' as const, description: 'Sorted', occurredAt: '2026-09-11T12:00:00Z' }];
    let view = show({ carrier: 'la-poste', importCharges, events: moving });
    expect(pay()).toHaveAttribute('href', importCharges.payment_url);
    view.unmount();
    view = show({ carrier: 'la-poste', importCharges: { ...importCharges, paid: true }, events: moving });
    expect(pay()).toBeNull();
    view.unmount();
    show({ carrier: 'la-poste', importCharges, events: moving, archivedAt: '2026-09-12T12:00:00Z' });
    expect(pay()).toBeNull();
  });

  it('keeps the flag and the carrier\'s words off a parcel on its way', () => {
    show({ events: [{ id: 'moving', parcelId: 'parcel', stage: 'in_transit', description: 'Sorted', occurredAt: '2026-09-11T12:00:00Z' }] });
    expect(document.querySelector('.detail__flag')).toBeNull();
    expect(screen.queryByText('What Heppner says')).not.toBeInTheDocument();
  });

  it('explains a parcel that went quiet, with the help page of a carrier that has one', () => {
    const quiet = [{ id: 'moving', parcelId: 'parcel', stage: 'in_transit', description: 'Sorted', occurredAt: new Date(Date.now() - 5 * 86_400_000).toISOString() }] as const;
    const view = show({ carrier: 'dhl', events: [...quiet] });
    const note = within(document.querySelector<HTMLElement>('.detail__quiet')!);
    expect(note.getByText('Parcels often go quiet on long flights, at customs or over a weekend.')).toBeVisible();
    expect(note.getByRole('link', { name: 'Get help from DHL' })).toHaveAttribute('href', DHL_HELP);
    view.unmount();

    // YunExpress has no help page (the mock above takes any away).
    show({ carrier: 'yunexpress', trackingNumber: 'YT0000000000000001', events: [...quiet] });
    expect(document.querySelector('.detail__quiet')).toHaveTextContent(/^Parcels often go quiet on long flights, at customs or over a weekend\.$/);
    expect(within(document.querySelector<HTMLElement>('.detail__quiet')!).queryByRole('link')).toBeNull();
  });

  it('speaks of no flight and no customs to the reader of a quiet parcel that has none ahead', () => {
    const quiet = [{ id: 'moving', parcelId: 'parcel', stage: 'in_transit', description: 'Sorted', occurredAt: new Date(Date.now() - 5 * 86_400_000).toISOString() }] as const;
    const view = show({ carrier: 'dhl', events: [...quiet], pastBorders: true });
    const note = document.querySelector<HTMLElement>('.detail__quiet')!;
    expect(note).toHaveTextContent(/^Get help from DHL$/);
    expect(within(note).getByRole('link')).toHaveAttribute('href', DHL_HELP);
    view.unmount();

    // YunExpress has no help page: nothing is left to say.
    show({ carrier: 'yunexpress', trackingNumber: 'YT0000000000000001', events: [...quiet], pastBorders: true });
    expect(document.querySelector('.detail__quiet')).toBeNull();
  });

  it('points a parcel out for delivery past its round to its carrier\'s support, and shows no note without that page', () => {
    const out = [{ id: 'van', parcelId: 'parcel', stage: 'out_for_delivery', description: 'On the van', occurredAt: new Date(Date.now() - 30 * 3_600_000).toISOString() }] as const;
    const ended = new Date(Date.now() - 3_600_000).toISOString();
    const view = show({ carrier: 'dhl', deliveryRoundEndsAt: ended, events: [...out] });
    const note = document.querySelector<HTMLElement>('.detail__quiet')!;
    expect(note.querySelector('p')).toBeNull();
    expect(within(note).getByRole('link', { name: 'Questions? Contact DHL support.' })).toHaveAttribute('href', DHL_HELP);
    view.unmount();

    show({ carrier: 'yunexpress', trackingNumber: 'YT0000000000000001', deliveryRoundEndsAt: ended, events: [...out] });
    expect(document.querySelector('.detail__quiet')).toBeNull();
  });

  it('offers the carrier\'s support in the parcel\'s menu only when the carrier has a help page', async () => {
    const view = show({ carrier: 'dhl' });
    await userEvent.click(screen.getByLabelText('Parcel actions'));
    const contact = screen.getByRole('link', { name: 'Contact DHL support' });
    expect(contact).toHaveAttribute('href', DHL_HELP);
    expect(contact).toHaveAttribute('target', '_blank');
    view.unmount();

    show({ carrier: 'yunexpress', trackingNumber: 'YT0000000000000001' });
    await userEvent.click(screen.getByLabelText('Parcel actions'));
    expect(screen.queryByRole('link', { name: /^Contact .+ support$/ })).toBeNull();
  });

  it('leaves the quiet note off a label the sender has kept for days', () => {
    const label = [{ id: 'label', parcelId: 'parcel', stage: 'registered', description: 'Label', occurredAt: new Date(Date.now() - 5 * 86_400_000).toISOString() }] as const;
    const view = show({ carrier: 'dhl', events: [...label] });
    expect(screen.getByText('The sender hasn’t handed it to DHL yet.')).toBeVisible();
    expect(document.querySelector('.detail__quiet')).toBeNull();
    view.unmount();

    // Three weeks on, to ask the seller: the carrier never had it.
    const long = show({ carrier: 'dhl', events: [{ ...label[0], occurredAt: new Date(Date.now() - 22 * 86_400_000).toISOString() }] });
    expect(screen.getByText('The sender hasn’t handed it to DHL yet.')).toBeVisible();
    const note = document.querySelector<HTMLElement>('.detail__quiet')!;
    expect(note).toHaveTextContent('Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.');
    expect(within(note).queryByRole('link')).toBeNull();
    long.unmount();

    // A carrier that wrote the rest of its timeline ahead: its line in the history says it is a schedule.
    show({ carrier: 'gzyl', writtenAheadBy: 'gzyl', events: [...label] });
    expect(screen.getByText(/^GZYL’s schedule, not real scans\.$/)).toBeVisible();
    expect(screen.queryByText(/hasn’t handed it/)).toBeNull();
    expect(document.querySelector('.detail__quiet')).toBeNull();
  });

  it('shows a waiting parcel\'s pickup point as a card and a collected one as a fact', async () => {
    const at = (stage: 'ready_for_pickup' | 'delivered') => [{ id: stage, parcelId: 'parcel', stage, description: 'Scan', occurredAt: '2026-09-11T12:00:00Z' }];
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const view = show({ pickupPoint: 'Corner shop\n12 Main Street', events: at('ready_for_pickup') });
    const card = screen.getByRole('region', { name: 'Pickup point' });
    expect(card).toHaveTextContent('Corner shop12 Main Street');
    expect(screen.getByRole('link', { name: 'Directions' })).toHaveAttribute('href', expect.stringContaining('Corner%20shop%2C%2012%20Main%20Street'));
    expect(screen.getByRole('link', { name: 'Directions' })).toHaveAttribute('rel', 'noopener noreferrer');
    await userEvent.click(screen.getByRole('button', { name: 'Copy address' }));
    expect(writeText).toHaveBeenCalledWith('Corner shop, 12 Main Street');
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(screen.getAllByText('Pickup point')).toHaveLength(1);
    view.unmount();

    const office = show({ pickupPoint: 'Post office 42', events: at('ready_for_pickup') });
    expect(screen.getByRole('link', { name: 'Show on map' })).toHaveAttribute('href', expect.stringContaining('Post%20office%2042'));
    expect(screen.queryByRole('button', { name: 'Copy address' })).not.toBeInTheDocument();
    office.unmount();

    show({ pickupPoint: 'Corner shop\n12 Main Street', events: at('delivered') });
    expect(screen.queryByRole('region', { name: 'Pickup point' })).not.toBeInTheDocument();
    expect(screen.getByText('Picked up at')).toBeInTheDocument();
    expect(screen.getByText(/Corner shop/)).toHaveTextContent('12 Main Street');
  });

  it.each(['carrier:input_required', 'carrier:invalid_input'])('opens the existing tracking editor for missing or refused input (%s)', async (syncError) => {
    show({ syncStatus: 'error', syncError });
    await userEvent.click(screen.getByRole('button', { name: 'Update tracking details' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText(syncError)).not.toBeInTheDocument();
  });

  it('says only the carrier that served the parcel has news when the one picked by hand refuses its number', () => {
    const { unmount } = show({ carrier: 'inpost', servedElsewhere: 'aliexpress' });
    expect(screen.getByText('You picked InPost, but only AliExpress / Cainiao has news about this parcel.')).toBeInTheDocument();
    unmount();
    show({ carrier: 'inpost' });
    expect(screen.queryByText(/but only .* has news about this parcel/)).not.toBeInTheDocument();
  });

  it('says the carrier does not issue the number, and opens the carrier editor', async () => {
    show({ syncStatus: 'error', syncError: 'carrier:refused_number' });
    expect(screen.getByText('Check the tracking number')).toBeInTheDocument();
    expect(screen.queryByText('Update unavailable')).not.toBeInTheDocument();
    const box = screen.getByText('This carrier doesn’t issue tracking numbers like this one. Check the number, or choose another carrier.').closest('.detail__sync-error')!;
    expect(within(box as HTMLElement).queryByRole('button', { name: /^Switch to/ })).not.toBeInTheDocument();
    await userEvent.click(within(box as HTMLElement).getByRole('button', { name: 'Change carrier' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('offers to change the carrier or delete a parcel whose carrier has not known its number for two days', async () => {
    const notice = () => screen.getByText('The carrier doesn’t know this number yet. A parcel from abroad can take days to show up.')
      .closest('.detail__sync-error') as HTMLElement;
    const view = show({ syncStatus: 'error', syncError: 'carrier:number_unknown' });
    expect(screen.getByText('Check the tracking number')).toBeInTheDocument();
    await userEvent.click(within(notice()).getByRole('button', { name: 'Delete permanently' }));
    expect(screen.getByRole('dialog', { name: 'Permanently delete Books?' })).toBeInTheDocument();
    view.unmount();
    show({ syncStatus: 'error', syncError: 'carrier:number_unknown' });
    await userEvent.click(within(notice()).getByRole('button', { name: 'Change carrier' }));
    expect(screen.getByRole('button', { name: 'Carrier Heppner' })).toBeInTheDocument();
  });

  it('says a carrier holding the number shows no tracking for it, with the same offers', async () => {
    const notice = () => screen.getByText('The carrier doesn’t show tracking for this number. Check it, choose another carrier or delete the parcel.')
      .closest('.detail__sync-error') as HTMLElement;
    show({ syncStatus: 'error', syncError: 'carrier:tracking_withheld' });
    expect(screen.getByText('Check the tracking number')).toBeInTheDocument();
    expect(within(notice()).getByRole('button', { name: 'Delete permanently' })).toBeInTheDocument();
    await userEvent.click(within(notice()).getByRole('button', { name: 'Change carrier' }));
    expect(screen.getByRole('button', { name: 'Carrier Heppner' })).toBeInTheDocument();
  });

  it('says Peek keeps trying a carrier it could not reach for a parcel with no scans', () => {
    show({ syncStatus: 'error', syncError: 'carrier:transport' });
    expect(screen.getByText('Waiting for Heppner')).toBeInTheDocument();
    const box = screen.getByText('Heppner couldn’t be reached yet. Peek keeps trying.').closest('.detail__sync-error') as HTMLElement;
    expect(within(box).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByText('The tracking service couldn’t be reached. Try again later.')).not.toBeInTheDocument();
  });

  it('names the one carrier a refused number fits, and switches to it in one tap', async () => {
    const onChangeCarrier = vi.fn().mockResolvedValue(undefined);
    const refused = { trackingNumber: 'JJD000390012345678', syncStatus: 'error', syncError: 'carrier:refused_number' } as const;
    const view = show(refused, onChangeCarrier);
    const box = screen.getByText('This carrier doesn’t issue tracking numbers like this one. It looks like one from DHL.').closest('.detail__sync-error') as HTMLElement;
    await userEvent.click(within(box).getByRole('button', { name: 'Switch to DHL' }));
    expect(onChangeCarrier).toHaveBeenCalledWith(expect.objectContaining({ id: 'parcel' }), { carrier: 'dhl' });
    expect(screen.queryByRole('button', { name: 'Save carrier' })).not.toBeInTheDocument();
    // Another carrier can still be chosen.
    await userEvent.click(within(box).getByRole('button', { name: 'Change carrier' }));
    expect(screen.getByRole('button', { name: 'Carrier Heppner' })).toBeInTheDocument();
    view.unmount();
    // A switch that fails says so.
    show(refused, vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await userEvent.click(screen.getByRole('button', { name: 'Switch to DHL' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Check your internet connection and try again.');
    expect(screen.getByRole('button', { name: 'Switch to DHL' })).toBeEnabled();
  });

  it('opens the carrier editor on the carrier a refused number fits when it needs the postcode', async () => {
    const onChangeCarrier = vi.fn();
    show({ trackingNumber: '3SABCD826405193', syncStatus: 'error', syncError: 'carrier:refused_number' }, onChangeCarrier);
    await userEvent.click(screen.getByRole('button', { name: 'Switch to PostNL' }));
    expect(onChangeCarrier).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Carrier PostNL' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toBeInTheDocument();
  });

  it('keeps today’s warning when the refused number fits the parcel’s own carrier', () => {
    show({ carrier: 'dhl', trackingNumber: 'JJD000390012345678', syncStatus: 'error', syncError: 'carrier:refused_number' });
    expect(screen.getByText('This carrier doesn’t issue tracking numbers like this one. Check the number, or choose another carrier.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Switch to/ })).not.toBeInTheDocument();
  });

  it('says when DPD rejected the postcode and opens the editor to change it', async () => {
    const view = show({ carrier: 'dpd', trackingNumber: '06080000000002', dpdPostcode: '8000', dpdPostcodeVerified: false });
    expect(screen.getByText(/DPD Switzerland didn’t accept postcode 8000, so it shows fewer details\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit postcode' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    view.unmount();
    show({ carrier: 'dpd', trackingNumber: '06080000000002', dpdPostcode: '8000', dpdPostcodeVerified: true });
    expect(screen.queryByText(/didn’t accept postcode/)).not.toBeInTheDocument();
  });

  it('calls the sheet what its button says until another carrier is picked', async () => {
    const user = userEvent.setup();
    show({ carrier: 'dpd', trackingNumber: '06080000000002', lastSyncedAt: '2026-10-20T08:00:00Z' });
    await user.click(screen.getByRole('button', { name: 'Add postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Add postcode' });
    expect(within(sheet).queryByText(/tracking history is kept/)).not.toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Save' })).toBeInTheDocument();
    await pickCarrier(user, within(sheet).getByRole('button', { name: /^Carrier / }), 'DPD Germany');
    expect(sheet).toHaveAccessibleName('Change carrier');
    expect(within(sheet).getByText(/tracking history is kept/)).toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Save carrier' })).toBeInTheDocument();
    // Opened again from the carrier's mark, it is the change of carrier it always was.
    await user.click(within(sheet).getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: /^Change carrier from DPD Switzerland/ }));
    expect(screen.getByRole('dialog', { name: 'Change carrier' })).toBeInTheDocument();
  });

  it('asks for the postcode a checked parcel’s carrier shows more with', async () => {
    const view = show({ carrier: 'dpd', trackingNumber: '06080000000002', lastSyncedAt: '2026-10-20T08:00:00Z' });
    expect(screen.getByText(/DPD Switzerland shows more with the delivery postcode\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add postcode' }));
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toBeInTheDocument();
    view.unmount();
    // Not before its first check, which gives it the account's own postcode, nor with one, nor once archived, nor about a
    // number the carrier refuses.
    const checked = '2026-10-20T08:00:00Z';
    for (const values of [{}, { lastSyncedAt: checked, dpdPostcode: '8000' }, { lastSyncedAt: checked, archivedAt: checked },
      { lastSyncedAt: checked, syncError: 'carrier:refused_number' }] as const) {
      const again = show({ carrier: 'dpd', trackingNumber: '06080000000002', ...values });
      expect(screen.queryByText(/shows more with the delivery postcode/)).not.toBeInTheDocument();
      again.unmount();
    }
    // DHL needs it for some twelve-digit numbers only, and asks for those.
    show({ carrier: 'dhl', trackingNumber: '000000000012', lastSyncedAt: '2026-10-20T08:00:00Z' });
    expect(screen.queryByText(/shows more with the delivery postcode/)).not.toBeInTheDocument();
  });

  it('asks for the postcode that names the place where a DHL parcel waits, counted once, while the server says so', async () => {
    const tracked = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => tracked.mockRestore());
    const words = /DHL shows the pickup point only with the delivery postcode\./;
    const waiting = { carrier: 'dhl', trackingNumber: '00340434161094000001', lastSyncedAt: '2026-10-20T08:00:00Z', pickupPostcodeAsked: true,
      events: [{ id: 'waits', parcelId: 'parcel', stage: 'ready_for_pickup', description: 'Ready for pickup', occurredAt: '2026-10-20T07:00:00Z' }] } as const;
    const view = show({ ...waiting, events: [...waiting.events] });
    expect(screen.getByText(words)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add postcode' }));
    const sheet = screen.getByRole('dialog');
    expect(within(sheet).getByRole('textbox', { name: /^Delivery postcode/ })).toHaveValue('');
    expect(sheet).toHaveTextContent(words);
    expect(tracked.mock.calls.filter(([action]) => action.startsWith('pickup-postcode'))).toEqual([['pickup-postcode-shown']]);
    view.unmount();
    // Not once one is given, nor when the server says nothing: the place is named, or it can't ask DHL now.
    for (const values of [{ dpdPostcode: '10115' }, { pickupPostcodeAsked: undefined }]) {
      const again = show({ ...waiting, events: [...waiting.events], ...values });
      expect(screen.queryByText(words)).not.toBeInTheDocument();
      again.unmount();
    }
    expect(tracked.mock.calls.filter(([action]) => action.startsWith('pickup-postcode'))).toHaveLength(1);
  });

  it('dates “Last checked” by when the carrier last answered, not by a later check no source answered', () => {
    const minutesAgo = (count: number) => new Date(Date.now() - count * 60_000).toISOString();
    const view = show({ lastSyncedAt: minutesAgo(2), checkedAt: minutesAgo(180) });
    expect(screen.getByText('Last checked: 3 h ago')).toBeInTheDocument();
    view.unmount();
    // A server from before checked_at: the last check.
    show({ lastSyncedAt: minutesAgo(2) });
    expect(screen.getByText('Last checked: 2 min ago')).toBeInTheDocument();
  });

  it('writes the next check’s day as the rest of the page writes its days', () => {
    const next = new Date();
    next.setDate(next.getDate() + 1);
    next.setHours(18, 0, 0, 0);
    show({ lastSyncedAt: new Date().toISOString(), nextCheckAt: next.toISOString() });
    expect(screen.getByText(`Next check after ${localizedCalendarDateTime(next, 'en-GB', true)}`)).toBeInTheDocument();
    expect(localizedCalendarDateTime(next, 'en-GB', true)).toMatch(/^[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2,3}(?: \d{4})?, 18:00$/);
  });

  it('says when the parcel’s own carrier found no parcel with its postcode, and opens the editor to change it', async () => {
    const tracked = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => tracked.mockRestore());
    const view = show({ carrier: 'spring-gds', trackingNumber: '3SABCD826405193', dpdPostcode: '1234 AB', postcodeRefused: true });
    expect(tracked.mock.calls.filter(([action]) => action === 'postcode-refused-shown')).toEqual([['postcode-refused-shown']]);
    expect(screen.getByText(/PostNL didn’t find this parcel with postcode 1234 AB\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit postcode' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    view.unmount();
    show({ carrier: 'spring-gds', trackingNumber: '3SABCD826405193', dpdPostcode: '1234 AB' });
    expect(screen.queryByText(/didn’t find this parcel/)).not.toBeInTheDocument();
  });

  it('says when the parcel’s own carrier refused its phone digits, in place of the plain ask, and opens the editor to change them', async () => {
    const tracked = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => tracked.mockRestore());
    const refused = { carrier: 'j-and-t-cn', trackingNumber: 'JT0805136742918', phoneDigits: '0123', syncStatus: 'error', syncError: 'carrier:input_required',
      lastSyncedAt: '2026-09-12T10:00:00Z' } as const;
    const words = 'J&T Express China didn’t find this parcel with the phone digits 0123.';
    const view = show({ ...refused, phoneDigitsRefused: true });
    expect(screen.getByText(words, { exact: false })).toBeInTheDocument();
    expect(screen.queryByText(/More information is needed/)).not.toBeInTheDocument();
    expect(tracked.mock.calls.filter(([action]) => action === 'phone-digits-refused-shown')).toEqual([['phone-digits-refused-shown']]);
    await userEvent.click(screen.getByRole('button', { name: 'Edit the digits' }));
    const sheet = screen.getByRole('dialog', { name: 'Edit the digits' });
    expect(within(sheet).getByRole('textbox', { name: /^Last 4 digits/ })).toHaveValue('0123');
    view.unmount();
    // Digits it only asks for, or a parcel archived, say nothing of the kind.
    show(refused);
    expect(screen.queryByText(words, { exact: false })).not.toBeInTheDocument();
    expect(screen.getByText(/More information is needed/)).toBeInTheDocument();
  });

  it('says that the parcel’s carrier shows more with the phone digits it was saved without, counted once, and opens the editor', async () => {
    const tracked = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => tracked.mockRestore());
    const without = { carrier: 'jd-logistics', trackingNumber: 'JD0123456789012', lastSyncedAt: '2026-09-12T10:00:00Z' } as const;
    const words = /JD Logistics shows its scans with the last 4 digits/;
    const view = show(without);
    expect(screen.getByText(words)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add the digits' }));
    expect(within(screen.getByRole('dialog', { name: 'Add the digits' })).getByRole('textbox', { name: /^Last 4 digits/ })).toHaveValue('');
    expect(tracked.mock.calls.filter(([action]) => action.startsWith('phone-digits'))).toEqual([['phone-digits-more-shown']]);
    view.unmount();
    show({ ...without, phoneDigits: '0123' });
    expect(screen.queryByText(words)).not.toBeInTheDocument();
  });

  it('asks again to check the postcode a provider was sent and asked for one all the same, in the carrier’s field', async () => {
    const view = show({ carrier: 'spring-gds', trackingNumber: '3SABCD826405193', dpdPostcode: '1234 AB',
      providerInputNeeded: { provider: 'Ship24', field: 'dpdPostcode', refusedPostcode: '1234 AB' } });
    expect(screen.getByText('Ship24 didn’t find this parcel with postcode 1234 AB.')).toBeInTheDocument();
    expect(screen.queryByText(/needs the delivery postcode/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit postcode' }));
    const sheet = screen.getByRole('dialog', { name: 'Edit postcode' });
    expect(within(sheet).getByRole('textbox', { name: /^Delivery postcode/ })).toHaveValue('1234 AB');
    view.unmount();
    // A request the parcel held no postcode for asks for one.
    show({ carrier: 'spring-gds', trackingNumber: '3SABCD826405193', providerInputNeeded: { provider: 'Ship24', field: 'dpdPostcode' } });
    expect(screen.getByText('Ship24 needs the delivery postcode to look up this parcel.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add postcode' })).toBeInTheDocument();
  });

  it('offers the carrier that recognized the number and needs a postcode', async () => {
    const view = show({ carrier: 'unknown', trackingNumber: '12345678901', inputNeeded: { carrier: 'gls-ch', field: 'dpdPostcode' } });
    const prompt = screen.getByText('GLS Switzerland has this parcel. Add the delivery postcode to track it.');
    expect(prompt).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add postcode' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Carrier GLS Switzerland' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toBeInTheDocument();
    view.unmount();
    // Nothing to ask once it is filed under that carrier, or when it is delivered.
    const filed = show({ carrier: 'gls-ch', trackingNumber: '12345678901', inputNeeded: { carrier: 'gls-ch', field: 'dpdPostcode' } });
    expect(screen.queryByText(/has this parcel/)).not.toBeInTheDocument();
    filed.unmount();
    show({ carrier: 'unknown', trackingNumber: '12345678901', inputNeeded: { carrier: 'gls-ch', field: 'dpdPostcode' },
      events: [{ id: 'event', parcelId: 'parcel', stage: 'delivered', description: 'Delivered', occurredAt: '2026-09-10T10:00:00Z' }] });
    expect(screen.queryByText(/has this parcel/)).not.toBeInTheDocument();
  });

  it('asks for the postcode the parcel’s own carrier needs to find it', async () => {
    deviceIn('Europe/Amsterdam');
    const asked = { carrier: 'spring-gds', trackingNumber: '3SABCD826405193', inputNeeded: { carrier: 'spring-gds', field: 'dpdPostcode' } } as const;
    const view = show(asked);
    expect(screen.getByText('PostNL needs the delivery postcode to find this parcel.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add postcode' }));
    expect(screen.getByRole('button', { name: 'Carrier PostNL' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toHaveAttribute('placeholder', '1234 AB');
    view.unmount();
    // Not once it has one, while the error already asks, or once it is delivered.
    const others: Partial<ParcelWithEvents>[] = [{ dpdPostcode: '1234 AB' }, { syncStatus: 'error', syncError: 'carrier:input_required' },
      { events: [{ id: 'event', parcelId: 'parcel', stage: 'delivered', description: 'Delivered', occurredAt: '2026-09-10T10:00:00Z' }] }];
    for (const values of others) {
      const other = show({ ...asked, ...values });
      expect(screen.queryByText(/needs the delivery postcode/)).not.toBeInTheDocument();
      other.unmount();
    }
  });

  it('takes a postcode from the country the parcel goes to, named beside the field', async () => {
    deviceIn('Europe/Amsterdam');
    const onChangeCarrier = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    show({ carrier: 'spring-gds', trackingNumber: '3SABCD826405193', destinationCountry: 'BE',
      inputNeeded: { carrier: 'spring-gds', field: 'dpdPostcode' } }, onChangeCarrier);
    await user.click(screen.getByRole('button', { name: 'Add postcode' }));
    const postcode = screen.getByRole('textbox', { name: /^Delivery postcode/ });
    const country = screen.getByRole('combobox', { name: 'Delivery country' });
    // The parcel goes to Belgium: its postcode is Belgian, and goes with the country.
    expect(country).toHaveValue('BE');
    expect(postcode).toHaveAttribute('placeholder', '1000');
    await user.type(postcode, '1000');
    expect(postcode).toBeValid();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onChangeCarrier).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'spring-gds' }),
      expect.objectContaining({ carrier: 'spring-gds', dpdPostcode: '1000', dpdPostcodeCountry: 'BE' }));
    // A Dutch one goes without a country, as it always has.
    await user.click(screen.getByRole('button', { name: 'Add postcode' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Delivery country' }), 'NL');
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toHaveAttribute('placeholder', '1234 AB');
  });

  it('offers the carrier a number points to when it needs a postcode to be asked', async () => {
    const view = show({ carrier: 'unknown', trackingNumber: '12345678', inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' } });
    // Nothing says the carrier has it.
    expect(screen.getByText('Mondial Relay may have this parcel. Add the delivery postcode to track it.')).toBeInTheDocument();
    expect(screen.queryByText(/has this parcel/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add postcode' }));
    expect(screen.getByRole('button', { name: 'Carrier Mondial Relay' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toBeInTheDocument();
    view.unmount();
    // Not once it is filed, or once a scan came.
    const filed = show({ carrier: 'mondial-relay', trackingNumber: '12345678', inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' } });
    expect(screen.queryByText(/may have this parcel/)).not.toBeInTheDocument();
    filed.unmount();
    show({ carrier: 'unknown', trackingNumber: '12345678', inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' },
      events: [{ id: 'event', parcelId: 'parcel', stage: 'registered', description: 'Label created', occurredAt: '2026-09-10T10:00:00Z' }] });
    expect(screen.queryByText(/may have this parcel/)).not.toBeInTheDocument();
  });

  it('offers the carrier a number points to that shows it only with the last 4 digits of a phone', async () => {
    // JT and 13 digits fit J&T and J&T China, which shows them only with the phone's digits.
    const view = show({ carrier: 'unknown', trackingNumber: 'JT0805136742918', inputSuggested: { carrier: 'j-and-t-cn', field: 'phoneDigits' } });
    expect(screen.getByText('J&T Express China may have this parcel. Add the last 4 digits of the recipient’s or sender’s phone to track it.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add the digits' }));
    expect(screen.getByRole('button', { name: 'Carrier J&T Express China' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^Last 4 digits of the phone number/ })).toBeInTheDocument();
    view.unmount();
    show({ carrier: 'unknown', trackingNumber: 'JT0805136742918', inputSuggested: { carrier: 'j-and-t-cn', field: 'phoneDigits' },
      events: [{ id: 'event', parcelId: 'parcel', stage: 'registered', description: 'Label created', occurredAt: '2026-09-10T10:00:00Z' }] });
    expect(screen.queryByText(/may have this parcel/)).not.toBeInTheDocument();
  });

  it('asks for the house number its carrier needs until the parcel’s link carries it, in place of the failed check', async () => {
    const waiting = { carrier: 'trans-o-flex' as const, trackingNumber: '9000000001', lastSyncedAt: '2026-09-10T11:00:00Z', syncError: 'carrier:input_required' };
    const words = 'trans-o-flex shows this parcel only with the house number of the delivery address.';
    const view = show(waiting);
    expect(screen.getByText(words)).toBeInTheDocument();
    expect(screen.queryByText(/More information is needed/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add the house number' }));
    expect(screen.getByRole('textbox', { name: /^House number/ })).toBeInTheDocument();
    view.unmount();
    // Followed by another source meanwhile, it still asks; delivered, or with the address in its link, it doesn't.
    const followed = show({ ...waiting, syncError: undefined });
    expect(screen.getByText(words)).toBeInTheDocument();
    followed.unmount();
    show({ ...waiting, syncError: undefined, trackingUrl: 'https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115&streetno=12a' });
    expect(screen.queryByText(words)).not.toBeInTheDocument();
  });

  describe('the question about who delivers it', () => {
    const day = 24 * 3_600_000;
    const asked = (values: Partial<ParcelWithEvents> = {}, onChangeCarrier = vi.fn()) => show({ carrier: 'unknown', trackingNumber: '06080000000002',
      syncStatus: 'waiting', createdAt: new Date(Date.now() - day).toISOString(), likelyCarrier: { carrier: 'dpd', since: '2026-09-10T10:00:00Z' },
      events: [{ id: 'added', parcelId: 'parcel', stage: 'pending', description: 'Tracking added', occurredAt: '2026-09-10T12:00:00Z' }],
      carrierQuestion: { kind: 'guess', choices: [{ carriers: ['dpd'] }, { carriers: ['seur'] }] }, ...values }, onChangeCarrier);

    it('asks the carrier tapped at once, and names none before', async () => {
      const onChangeCarrier = vi.fn(async () => undefined);
      asked({}, onChangeCarrier);
      expect(screen.getByRole('button', { name: 'Change carrier from Unknown carrier' })).toBeInTheDocument();
      expect(screen.queryByText(/Probably|first scan|may have this parcel|Looks like/)).not.toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Do you know who delivers it?' })).toBeInTheDocument();
      expect(screen.queryByText(/check the number with the sender/)).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'DPD Switzerland' }));
      expect(onChangeCarrier).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 'parcel' }), { carrier: 'dpd' });
    });

    it('says why when the carrier could not be saved', async () => {
      asked({}, vi.fn(async () => { throw new Error('offline'); }));
      await userEvent.click(screen.getByRole('button', { name: 'SEUR' }));
      expect(await screen.findByRole('alert')).not.toBeEmptyDOMElement();
      expect(screen.getByRole('button', { name: 'SEUR' })).toBeEnabled();
    });

    it('opens the field of a carrier that needs a postcode, in place of a prompt that names it', async () => {
      const onChangeCarrier = vi.fn();
      asked({ trackingNumber: '12345678', inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' },
        carrierQuestion: { kind: 'several', choices: [{ carriers: ['mondial-relay'] }] } }, onChangeCarrier);
      expect(screen.queryByText(/may have this parcel/)).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Mondial Relay' }));
      expect(screen.getByRole('button', { name: 'Carrier Mondial Relay' })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toBeInTheDocument();
      expect(onChangeCarrier).not.toHaveBeenCalled();
    });

    it('opens the field of a carrier that found the number only with phone digits', async () => {
      const onChangeCarrier = vi.fn();
      asked({ trackingNumber: 'JT0805136742918', inputSuggested: { carrier: 'j-and-t-cn', field: 'phoneDigits' },
        carrierQuestion: { kind: 'several', choices: [{ carriers: ['j-and-t-cn'] }] } }, onChangeCarrier);
      await userEvent.click(screen.getByRole('button', { name: 'J&T Express China' }));
      expect(screen.getByRole('textbox', { name: /^Last 4 digits of the phone number/ })).toBeInTheDocument();
      expect(onChangeCarrier).not.toHaveBeenCalled();
    });

    it('says to check a number after a week, or one of a kind no carrier uses', () => {
      const old = asked({ createdAt: new Date(Date.now() - 8 * day).toISOString() });
      expect(screen.getByText('Still not found after a week: check the number with the sender.')).toBeInTheDocument();
      old.unmount();
      asked({ carrierQuestion: { kind: 'none', choices: [] } });
      expect(screen.getByText('Peek doesn’t recognize this number: check it against the shipping email.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Choose the carrier' })).toBeInTheDocument();
    });

    it('goes once the parcel is archived, scanned or filed, or while a carrier that has it asks for a postcode', () => {
      const values: Partial<ParcelWithEvents>[] = [
        { archivedAt: '2026-09-12T10:00:00Z' }, { carrier: 'seur' },
        { events: [{ id: 'event', parcelId: 'parcel', stage: 'registered', description: 'Label created', occurredAt: '2026-09-10T10:00:00Z' }] },
        { inputNeeded: { carrier: 'mondial-relay', field: 'dpdPostcode' } },
      ];
      for (const value of values) {
        const view = asked(value);
        expect(screen.queryByText('Do you know who delivers it?')).not.toBeInTheDocument();
        view.unmount();
      }
    });
  });

  it('tells an order number or a short number no carrier answered for, and offers to choose the carrier', async () => {
    // Synthetic: a bare Amazon order number and a five-digit one, each with the "Tracking added" event every saved
    // parcel starts with, which is no carrier's answer.
    const added: ParcelWithEvents['events'] = [{ id: 'added', parcelId: 'parcel', stage: 'pending', description: 'Tracking added', occurredAt: '2026-09-10T12:00:00Z' }];
    const view = show({ carrier: 'unknown', trackingNumber: '30245719832294617', events: added });
    expect(screen.getByText(/^This looks like an order number from Amazon\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Choose the carrier' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    view.unmount();
    // Synthetic: an AliExpress order number filed under AliExpress, and under a carrier that may answer for it.
    const filed = show({ carrier: 'aliexpress', trackingNumber: '3071234567890123', events: added });
    expect(screen.getByText(/^This looks like an order number from AliExpress\./)).toBeInTheDocument();
    filed.unmount();
    const other = show({ carrier: 'canada-post', trackingNumber: '3071234567890123', events: added });
    expect(screen.queryByText(/^This looks like an order number/)).not.toBeInTheDocument();
    other.unmount();
    const short = show({ carrier: 'unknown', trackingNumber: '10293', events: added });
    expect(screen.getByText(/^This is shorter than most tracking numbers\./)).toBeInTheDocument();
    short.unmount();
    // A Shein package number: where the carrier's tracking number is, counted once as it shows, and only then.
    const tracked = vi.spyOn(analytics, 'trackAction');
    const shein = show({ carrier: 'unknown', trackingNumber: 'C25120374019286', events: added });
    expect(screen.getByText(/^This looks like a Shein package number,/)).toBeInTheDocument();
    shein.rerender(<ParcelDetail parcel={{ ...parcel, carrier: 'unknown', trackingNumber: 'C25120374019286', events: added }} onBack={vi.fn()}
      onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()}
      onDelete={vi.fn()} />);
    expect(tracked.mock.calls.filter(([name]) => name === 'parcel-shein-package-hint')).toHaveLength(1);
    shein.unmount();
    show({ carrier: 'unknown', trackingNumber: '30245719832294617', events: added }).unmount();
    expect(tracked.mock.calls.filter(([name]) => name === 'parcel-shein-package-hint')).toHaveLength(1);
    // A shop's order number's note is counted too, by shop: synthetic Amazon and TikTok Shop order numbers.
    expect(tracked.mock.calls.filter(([name]) => name === 'parcel-order-hint-amazon')).toHaveLength(1);
    const tiktok = show({ carrier: 'unknown', trackingNumber: '576000000000000123', events: added });
    expect(screen.getByText(/^This looks like a TikTok Shop order number,/)).toBeInTheDocument();
    expect(tracked.mock.calls.filter(([name]) => name === 'parcel-order-hint-tiktok')).toHaveLength(1);
    tiktok.unmount();
    // An order reference no shop is named for: synthetic, 20 digits from 92 with no GS1 check digit.
    const reference = show({ carrier: 'unknown', trackingNumber: '92830571946203817468', events: added });
    expect(screen.getByText(/^This looks like a shop’s order number, not a tracking number\./)).toBeInTheDocument();
    expect(tracked.mock.calls.filter(([name]) => name === 'parcel-order-reference-hint')).toHaveLength(1);
    reference.unmount();
    // Once a scan has come for the number, it is no order number's.
    show({ carrier: 'unknown', trackingNumber: 'C25120374019286', events: [...added, { id: 'scan', parcelId: 'parcel', stage: 'in_transit', description: 'In transit', occurredAt: '2026-09-11T08:00:00Z' }] }).unmount();
    expect(tracked.mock.calls.filter(([name]) => name === 'parcel-shein-package-hint')).toHaveLength(1);
    // A tracking number's length, or a carrier filed: nothing to tell.
    show({ carrier: 'unknown', trackingNumber: '12345678' });
    expect(screen.queryByRole('button', { name: 'Choose the carrier' })).not.toBeInTheDocument();
  });

  it('names the number a digit typed twice would have been, and offers to add it', async () => {
    // Synthetic: a J&T Germany number with a 0 typed twice, whose check digit adds up without it.
    const onTrackSuggested = vi.fn();
    const parcelShown = { ...parcel, carrier: 'unknown' as const, trackingNumber: 'JTDE5800577482005' };
    render(<ParcelDetail parcel={parcelShown} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()}
      onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} onTrackSuggested={onTrackSuggested} />);
    expect(screen.getByText('One character too many for J&T Express Germany: did you mean JTDE580057748205?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Track JTDE580057748205' }));
    expect(onTrackSuggested).toHaveBeenCalledWith(parcelShown, 'JTDE580057748205');
    expect(screen.getByRole('button', { name: 'Choose the carrier' })).toBeInTheDocument();
  });

  it('never displays legacy diagnostics', () => {
    show({ syncStatus: 'error', syncError: 'private upstream error details' });
    expect(screen.queryByText('private upstream error details')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Update tracking details' })).not.toBeInTheDocument();
  });
});
