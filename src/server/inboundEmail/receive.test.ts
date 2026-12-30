import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SupabaseServiceClient } from '../supabase';
import { readInboundMail } from './mail';
import { addFromMail, mailReading } from './receive';

const GOLDEN_DIRECTORY = new URL('../fixtures/golden-emails/', import.meta.url);
const inbox = (address: string) => address.endsWith('@in.example.com');
const golden = (file: string) => readInboundMail(new Uint8Array(readFileSync(new URL(file, GOLDEN_DIRECTORY))), inbox);

function database(followed = new Map<string, string>()) {
  const service = new SupabaseServiceClient('https://database.example', 'service-key');
  vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null);
  vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async () => followed);
  vi.spyOn(service, 'accountParcelNumbers').mockResolvedValue([]);
  vi.spyOn(service, 'accountDeletedNumbers').mockResolvedValue(new Set());
  vi.spyOn(service, 'accountContradictedNumbers').mockResolvedValue(new Set());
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

describe('an email whose one code the doubt ladder takes', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', async () => { throw new Error('An email is read here without the network'); });
    vi.useFakeTimers({ now: new Date('2026-12-01T09:00:00Z'), toFake: ['Date'] });
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

  it('adds a code a carrier’s name anchors (row 2) under that carrier, marked to verify against when the email came and its shop', async () => {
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

  it('adds a code only a tracking label anchors (row 3) under no carrier, marked to verify', async () => {
    const mail = await golden('shop-carrier-line.eml');
    const { service, create, mark } = database();
    const { additions, result, shortCode } = await addFromMail(service, 'user', mail, mailReading(mail), '2026-12-01T08:30:00Z');
    expect(shortCode).toMatchObject({ row: '3', outcome: 'added', reason: 'tracking_label' });
    expect(result).toBe('added');
    expect(additions).toMatchObject([{ trackingNumber: 'K7Q2MZ4P', carrier: 'unknown', outcome: 'added', packageId: 'new-K7Q2MZ4P' }]);
    expect(create).toHaveBeenCalledExactlyOnceWith('user', 'K7Q2MZ4P', 'Example Outdoor', 'unknown', null, null);
    expect(mark).toHaveBeenCalledExactlyOnceWith('user', 'new-K7Q2MZ4P', '2026-12-08T09:00:00.000Z',
      { email_at: '2026-12-01T08:30:00.000Z', shop: 'Example Outdoor' });
  });

  it('checks its scans against the email\'s own date, and against none when a reader forwarded it by hand', async () => {
    const body = 'Your order is on the way\r\n\r\nTracking number: K7Q2MZ4P\r\n';
    const emailAt = async (headers: string[], text = body) => {
      const mail = await readInboundMail(new TextEncoder().encode(`${headers.join('\r\n')}\r\nTo: add+k4m2q7x9r3t5w8y2@in.example.com\r\n\r\n${text}`), inbox);
      const { service, mark } = database();
      await addFromMail(service, 'user', mail, mailReading(mail), '2026-12-01T08:30:00Z');
      expect(mark).toHaveBeenCalledOnce();
      return mark.mock.calls[0]![3].email_at;
    };
    const shop = ['From: Example Outdoor <store@example-outdoor.test>', 'Subject: Your order #1042 is on the way'];
    expect(await emailAt(shop)).toBe('2026-12-01T08:30:00.000Z');
    expect(await emailAt([...shop, 'Date: Tue, 01 Dec 2026 09:29:40 +0100'])).toBe('2026-12-01T08:29:40.000Z');
    // A mail app that redirects an old email keeps the shop's own headers.
    expect(await emailAt([...shop, 'Date: Thu, 26 Nov 2026 08:00:00 +0100'])).toBe('2026-11-26T07:00:00.000Z');
    // A sender's clock that runs ahead, or a date that is none.
    expect(await emailAt([...shop, 'Date: Wed, 02 Dec 2026 08:00:00 +0100'])).toBe('2026-12-01T08:30:00.000Z');
    expect(await emailAt([...shop, 'Date: yesterday'])).toBe('2026-12-01T08:30:00.000Z');
    const reader = ['From: Alex Example <alex@example.com>', 'Date: Tue, 01 Dec 2026 09:29:40 +0100'];
    const forward = `---------- Forwarded message ---------\r\nFrom: Example Outdoor <store@example-outdoor.test>\r\nDate: Thu, 26 Nov 2026\r\nSubject: Your order #1042 is on the way\r\n\r\n${body}`;
    expect(await emailAt([...reader, 'Subject: Fwd: Your order #1042 is on the way'], forward)).toBeUndefined();
    expect(await emailAt([...reader, 'Subject: Your order #1042 is on the way', 'X-Mailer: iPhone Mail (22A100)'])).toBeUndefined();
  });

  it('adds no code whose parcel the reader deleted for good', async () => {
    const mail = await golden('shop-carrier-line.eml');
    const { service, create, mark } = database();
    vi.mocked(service.accountDeletedNumbers).mockResolvedValue(new Set(['K7Q2MZ4P']));
    const { additions, result } = await addFromMail(service, 'user', mail, mailReading(mail));
    expect(result).toBe('deleted');
    expect(additions).toMatchObject([{ trackingNumber: 'K7Q2MZ4P', outcome: 'deleted' }]);
    expect(create).not.toHaveBeenCalled();
    expect(mark).not.toHaveBeenCalled();
  });

  it('adds no code its carrier showed to be another shipment, and says of the email what it says of one with no number', async () => {
    const mail = await golden('shop-carrier-line.eml');
    const { service, create, mark } = database();
    vi.mocked(service.accountContradictedNumbers).mockResolvedValue(new Set(['K7Q2MZ4P']));
    const { additions, result } = await addFromMail(service, 'user', mail, mailReading(mail));
    expect(result).toBe('none');
    expect(additions).toMatchObject([{ trackingNumber: 'K7Q2MZ4P', outcome: 'refused' }]);
    expect(service.accountContradictedNumbers).toHaveBeenCalledExactlyOnceWith('user', ['K7Q2MZ4P']);
    expect(create).not.toHaveBeenCalled();
    expect(mark).not.toHaveBeenCalled();
  });

  it('leaves such a code alone once its reader added it by hand', async () => {
    const mail = await golden('shop-carrier-line.eml');
    const { service, create } = database(new Map([['K7Q2MZ4P', 'by-hand']]));
    vi.mocked(service.accountContradictedNumbers).mockResolvedValue(new Set(['K7Q2MZ4P']));
    const { additions, result } = await addFromMail(service, 'user', mail, mailReading(mail));
    expect(result).toBe('known');
    expect(additions).toMatchObject([{ trackingNumber: 'K7Q2MZ4P', outcome: 'known', packageId: 'by-hand' }]);
    expect(create).not.toHaveBeenCalled();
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

describe('an email a shipping tool sends for a shop', () => {
  const sent = (from: string, shop: string) => readInboundMail(new TextEncoder().encode([
    `From: ${from}`, 'To: alex@example.org', 'Subject: Your shipment is on its way', 'Content-Type: text/plain; charset=utf-8', '',
    'Hello Alex,', '', 'You receive this shipment from:', shop, 'Sample Street 1', '',
  ].join('\r\n')), inbox);

  it('names its parcels after the shop its text says they come from', async () => {
    expect(mailReading(await sent('Example Labels <noreply@example-labels.test>', 'Example Shop Ltd')).label).toBe('Example Shop');
  });

  it('keeps the sender\'s name where the text names a carrier, or the sender is a shop Peek knows', async () => {
    expect(mailReading(await sent('Example Labels <noreply@example-labels.test>', 'DHL Express')).label).toBe('Example Labels');
    // A shop's own email, which says who brings its parcel.
    for (const carrier of ['Evri', 'UPS Standard', 'PostNL Pakketten']) {
      expect(mailReading(await sent('Example Store <hello@example-store.test>', carrier)).label).toBe('Example Store');
    }
    expect(mailReading(await sent('Temu <orders@temu.com>', 'Example Shop Ltd'))).toMatchObject({ label: 'Temu', shop: 'Temu' });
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
    // A number the email gives for certain is not asked about, whatever an earlier doubtful email came to.
    expect(service.accountContradictedNumbers).not.toHaveBeenCalled();
    expect(additions).toMatchObject([{ trackingNumber: '1Z999AA10123456784', outcome: 'added', packageId: 'new-1Z999AA10123456784' }]);
    expect(mark).toHaveBeenCalledExactlyOnceWith('user', ['new-1Z999AA10123456784'], 'Temu');
  });

  it('marks none for a shop it doesn\'t know', async () => {
    const mail = await golden('shop-carrier-line.eml');
    expect(mailReading(mail)).not.toHaveProperty('shop');
  });
});

describe('an email a reader writes to hand Peek their numbers', () => {
  // Made-up registered numbers of one origin, each with its check digit.
  const digit = (serial: string) => { const left = 11 - ([8, 6, 4, 2, 3, 5, 9, 7].reduce((sum, weight, at) => sum + weight * Number(serial[at]), 0) % 11); return left === 10 ? 0 : left === 11 ? 5 : left; };
  const numbers = Array.from({ length: 23 }, (_, at) => `RR${String(40_000_000 + at * 137)}${digit(String(40_000_000 + at * 137))}CL`);
  const typed = (subject: string, body: string) => readInboundMail(new TextEncoder().encode([
    'From: "Sam Example" <sam@example-company.test>', 'To: add+abcdefghijklmnop@in.example.com', `Subject: ${subject}`,
    'Content-Type: text/plain; charset=utf-8', '', body, '', 'Sam Example', 'Example Company',
  ].join('\r\n')), inbox);

  it('adds every number of a list without a subject, none named after the reader', async () => {
    const { service, create } = database();
    const mail = await typed('', numbers.join('\r\n'));
    const reading = mailReading(mail);
    expect(reading).toMatchObject({ linksOnly: false, label: '' });
    const { result, additions } = await addFromMail(service, 'user', mail, reading);
    expect(result).toBe('added');
    expect(additions.map(({ trackingNumber }) => trackingNumber)).toEqual(numbers);
    expect(create.mock.calls.every(([, , label, carrier]) => label === '' && carrier === 'correos-chile')).toBe(true);
  });

  it('still reads a newsletter for its links alone', async () => {
    expect(mailReading(await typed('Big winter sale', `Everything must go\r\n${numbers[0]}`)).linksOnly).toBe(true);
  });
});
