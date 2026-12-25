import { afterEach, describe, expect, it, vi } from 'vitest';
import { linkForNumber, parcelLink } from './carrierLink';
import { activeRequirements } from './carriers';
import * as observability from './observability';
import { addParcelsFromText, trackingNumbersInText } from './parcelsFromText';
import { SupabaseError, SupabaseServiceClient } from './supabase';

// Made-up numbers, addresses and tokens.
const TOF = '1234567890';
const TOF_LINK = `https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=${TOF}&zip=10115&streetno=12a`;
const TOF_KEPT = linkForNumber('trans-o-flex', TOF, TOF_LINK)!;

describe('a carrier\'s private link as a parcel keeps it', () => {
  it('is the carrier\'s for the number, and none for another number, site or carrier', () => {
    expect(TOF_KEPT).toContain('zip=10115');
    expect(linkForNumber('trans-o-flex', '1234567891', TOF_LINK)).toBeNull();
    expect(linkForNumber('trans-o-flex', TOF, `https://example.com/?ref=${TOF}&zip=10115`)).toBeNull();
    expect(linkForNumber('ups', TOF, TOF_LINK)).toBeNull();
    expect(linkForNumber('trans-o-flex', TOF, '')).toBeNull();
  });

  it('is the parcel\'s own in a check, else the one of the parcel merged into it when the carrier takes it', () => {
    const parcel = { carrier: 'trans-o-flex', tracking_number: TOF, tracking_url: null, carrier_data: { merged_tracking_url: TOF_LINK } };
    expect(parcelLink(parcel, 'trans-o-flex')).toBe(TOF_KEPT);
    expect(parcelLink({ ...parcel, tracking_url: 'https://own.example/' }, 'trans-o-flex')).toBe('https://own.example/');
    expect(parcelLink({ ...parcel, tracking_number: '1234567891' }, 'trans-o-flex')).toBeNull();
    expect(parcelLink(parcel, 'ups')).toBeNull();
    expect(parcelLink({ ...parcel, carrier_data: {} }, 'trans-o-flex')).toBeNull();
  });
});

describe('a text that links a parcel the account follows', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  function database(parcel: Record<string, unknown> = {}) {
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null);
    vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async (_, numbers) => new Map(numbers.map((number) => [number, 'kept'])));
    vi.spyOn(service, 'getPackage').mockImplementation(async (id) => ({
      id, carrier: 'trans-o-flex', tracking_number: TOF, tracking_url: null, dpd_postcode: null, phone_digits: null, current_stage: 'in_transit',
      archived_at: null, carrier_data: {}, ...parcel,
    }));
    vi.spyOn(service, 'clearToVerify').mockResolvedValue(false);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    const queue = vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true } as never);
    return { service, change, queue };
  }
  const mail = `Ihre Sendung ist unterwegs: ${TOF_LINK}&utm_source=mail`;

  it('gives it the carrier\'s private link, and checks it with that', async () => {
    const { service, change, queue } = database();
    expect(await addParcelsFromText(service, 'user', mail, 'Example Shop')).toEqual([
      { trackingNumber: TOF, carrier: 'trans-o-flex', outcome: 'known', packageId: 'kept' },
    ]);
    expect(change).toHaveBeenCalledExactlyOnceWith('user', 'kept', 'trans-o-flex', TOF_KEPT, null, null);
    expect(queue).toHaveBeenCalledExactlyOnceWith({ userId: 'user', packageId: 'kept', reason: 'changed' });
  });

  it('replaces an older link of the carrier\'s', async () => {
    const { service, change } = database({ tracking_url: TOF_KEPT.replace('10115', '10117') });
    await addParcelsFromText(service, 'user', mail, '');
    expect(change).toHaveBeenCalledExactlyOnceWith('user', 'kept', 'trans-o-flex', TOF_KEPT, null, null);
  });

  it('leaves the parcel as it is when it has the link, is over, archived, handed over or another carrier\'s', async () => {
    for (const parcel of [
      { tracking_url: TOF_KEPT }, { current_stage: 'delivered' }, { current_stage: 'returned' }, { archived_at: '2026-12-01T08:00:00Z' },
      { carrier_data: { active_tracking_carrier: 'dhl' } }, { carrier: 'ups' }, { tracking_number: '1234567891' },
    ]) {
      const { service, change, queue } = database(parcel);
      expect(await addParcelsFromText(service, 'user', mail, '')).toMatchObject([{ outcome: 'known' }]);
      expect(change, JSON.stringify(parcel)).not.toHaveBeenCalled();
      expect(queue).not.toHaveBeenCalled();
      vi.restoreAllMocks();
    }
  });

  it('still reads the text when the link can\'t be kept, and reports it', async () => {
    const { service, change, queue } = database();
    change.mockRejectedValue(new SupabaseError('Supabase POST request failed (400)', 400, '22023'));
    const reported = vi.spyOn(observability, 'captureOperationalError').mockReturnValue(undefined as never);
    expect(await addParcelsFromText(service, 'user', mail, '')).toMatchObject([{ outcome: 'known' }]);
    expect(reported).toHaveBeenCalledExactlyOnceWith(expect.any(SupabaseError), { component: 'packages', operation: 'keep_carrier_link' });
    expect(queue).not.toHaveBeenCalled();
  });
});

// The scraper keeps the link of Planzer's messages from 0.1923.0 on.
describe.runIf(activeRequirements('planzer', '528170049361725').length)('Planzer\'s message, which prints a reference and shipment and links the shipment', () => {
  const page = (shipment: string) => `https://tracking.app.planzer.ch/delivery/info?deliveryNumber=${shipment}&system=1&t=synthetic-token-0`;
  const read = (text: string) => trackingNumbersInText(text, ['planzer']).map(({ normalized, match }) => [normalized, match.trackingUrl]);

  it('gives the printed number the link, and none that is another shipment\'s', () => {
    const kept = 'https://tracking.app.planzer.ch/delivery/info?deliveryNumber=49361725&t=synthetic-token-0';
    expect(read(`Sendungsnummer: 52817.0049361725\n${page('49361725')}`)).toEqual([['528170049361725', kept]]);
    expect(read(`Sendungsnummer: 52817.0049361725\n${page('0049361725')}`)).toEqual([['528170049361725', undefined]]);
    expect(read(`Sendungsnummer: 52817.0049361725\n${page('47182935')}`)).toContainEqual(['528170049361725', undefined]);
  });

  it('gives a number printed whole the link that names it whole', () => {
    // Planzer's own prefix and twelve digits, and one it follows only by its link; both synthetic.
    for (const number of ['91346097000049361725', '9999049361725']) {
      const link = page(number);
      const alone = read(link);
      expect(alone).toEqual([[number, expect.stringContaining('synthetic-token-0')]]);
      expect(read(`Sendungsnummer: ${number}\n${link}`), number).toEqual(alone);
      expect(read(`${link}\nSendungsnummer: ${number}`), number).toEqual(alone);
    }
  });

  it('gives it to the parcel whose own number the shop gave', async () => {
    const number = '9100000000000000000001';
    const service = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(service, 'accountTrackingNumbers').mockResolvedValue(new Map([['528170049361725', 'kept']]));
    vi.spyOn(service, 'clearToVerify').mockResolvedValue(false);
    vi.spyOn(service, 'getPackage').mockResolvedValue({ id: 'kept', carrier: 'planzer', tracking_number: number, carrier_data: {} });
    vi.spyOn(service, 'enqueueSyncJob').mockResolvedValue({ row: { id: 'job' }, queued: true } as never);
    const change = vi.spyOn(service, 'changeAccountPackageCarrier').mockResolvedValue(true);
    await addParcelsFromText(service, 'user', `Sendungsnummer: 52817.0049361725\n${page('49361725')}`, '', ['planzer']);
    expect(change).toHaveBeenCalledExactlyOnceWith('user', 'kept', 'planzer',
      'https://tracking.app.planzer.ch/delivery/info?deliveryNumber=49361725&t=synthetic-token-0', null, null);
  });
});
