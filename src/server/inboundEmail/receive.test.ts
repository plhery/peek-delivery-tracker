import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SupabaseServiceClient } from '../supabase';
import { readInboundMail } from './mail';
import { addFromMail, mailReading } from './receive';

const GOLDEN_DIRECTORY = new URL('../fixtures/golden-emails/', import.meta.url);
const golden = (file: string) => readInboundMail(new Uint8Array(readFileSync(new URL(file, GOLDEN_DIRECTORY))), (address) => address.endsWith('@in.example.com'));

function database(followed = new Map<string, string>()) {
  const service = new SupabaseServiceClient('https://database.example', 'service-key');
  vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null);
  vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async () => followed);
  vi.spyOn(service, 'accountParcelNumbers').mockResolvedValue([]);
  vi.spyOn(service, 'accountDeletedNumbers').mockResolvedValue(new Set());
  vi.spyOn(service, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 } as never);
  const create = vi.spyOn(service, 'createAccountPackage').mockImplementation(async (_, number) => `new-${number}`);
  vi.spyOn(service, 'getPackage').mockImplementation(async (id) => ({ id, carrier_data: {}, dpd_postcode: null }));
  vi.spyOn(service, 'ignoreTypedTrackingSupportCases').mockResolvedValue(0);
  vi.spyOn(service, 'enqueueSyncJob').mockImplementation(async ({ packageId }) => ({ row: { id: `job-${packageId}` }, queued: true }) as never);
  vi.spyOn(service, 'markAddedBy').mockResolvedValue(undefined);
  vi.spyOn(service, 'updatePackage').mockResolvedValue(undefined);
  vi.spyOn(service, 'nameUnnamedPackage').mockResolvedValue(false);
  vi.spyOn(service, 'parcelsAddedByEmail').mockResolvedValue(0);
  vi.spyOn(service, 'packageEmailNote').mockResolvedValue(null);
  vi.spyOn(service, 'setPackageEmailNote').mockResolvedValue(true);
  const mark = vi.spyOn(service, 'markToVerify').mockResolvedValue(undefined);
  return { service, create, mark };
}

describe('an email whose one code a carrier’s name anchors (the doubt ladder’s row 2)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', async () => { throw new Error('An email is read here without the network'); });
    vi.useFakeTimers({ now: new Date('2026-12-01T09:00:00Z'), toFake: ['Date'] });
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

  it('adds the code under that carrier, marked to verify against when the email came and its shop', async () => {
    const mail = await golden('shop-carrier-slot.eml');
    const { service, create, mark } = database();
    const { additions, result, shortCode } = await addFromMail(service, 'user', mail, mailReading(mail), '2026-12-01T08:30:00Z');
    expect(shortCode).toMatchObject({ row: '2', outcome: 'added', reason: 'label_line' });
    expect(result).toBe('added');
    expect(additions).toMatchObject([{ trackingNumber: 'X7K2P9', carrier: 'airmee', outcome: 'added', packageId: 'new-X7K2P9' }]);
    expect(create).toHaveBeenCalledExactlyOnceWith('user', 'X7K2P9', 'Example Interiors', 'airmee', null, null);
    expect(mark).toHaveBeenCalledExactlyOnceWith('user', 'new-X7K2P9', '2026-12-08T09:00:00.000Z',
      { email_at: '2026-12-01T08:30:00.000Z', shop: 'Example Interiors' });
  });

  it('leaves a code the account follows already as it is, unmarked', async () => {
    const mail = await golden('shop-carrier-slot.eml');
    const { service, create, mark } = database(new Map([['X7K2P9', 'followed']]));
    const { additions, result } = await addFromMail(service, 'user', mail, mailReading(mail));
    expect(result).toBe('known');
    expect(additions).toMatchObject([{ trackingNumber: 'X7K2P9', outcome: 'known', packageId: 'followed' }]);
    expect(create).not.toHaveBeenCalled();
    expect(mark).not.toHaveBeenCalled();
  });

  it('adds nothing for a shipment’s code only the text’s carrier could be asked about (row 4)', async () => {
    const mail = await golden('courier-named-in-text.eml');
    const { service, create } = database();
    const { additions, result, shortCode } = await addFromMail(service, 'user', mail, mailReading(mail));
    expect(shortCode).toEqual({ row: '4', outcome: 'would_check', reason: 'carrier_in_text' });
    expect({ additions, result }).toEqual({ additions: [], result: 'none' });
    expect(create).not.toHaveBeenCalled();
  });
});

describe('an email from a shop Peek knows', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', async () => { throw new Error('An email is read here without the network'); });
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('marks the parcels it names with the shop, by the site it comes from', async () => {
    const mail = await golden('temu-shipped.eml');
    const { service } = database();
    const mark = vi.spyOn(service, 'markParcelShop').mockResolvedValue(undefined);
    const reading = mailReading(mail);
    expect(reading.shop).toBe('Temu');
    const { additions } = await addFromMail(service, 'user', mail, reading);
    expect(additions).toMatchObject([{ trackingNumber: '1Z999AA10123456784', outcome: 'added', packageId: 'new-1Z999AA10123456784' }]);
    expect(mark).toHaveBeenCalledExactlyOnceWith('user', ['new-1Z999AA10123456784'], 'Temu');
  });

  it('marks none for a shop it doesn\'t know', async () => {
    const mail = await golden('shop-carrier-line.eml');
    expect(mailReading(mail)).not.toHaveProperty('shop');
  });
});
