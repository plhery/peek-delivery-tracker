import { readFileSync } from 'node:fs';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as reread } from '../../app/api/inbound/reread/route';
import { sign } from '../../ops/cloudflare/inbound-email-worker.js';
import { SupabaseServiceClient } from './supabase';

// Synthetic identifiers, addresses and numbers only: UPS's published sample and a made-up number in GLS's link.
const userId = '5b000000-0000-4000-a000-000000000002';
const SECRET = 'synthetic-inbound-secret-0123456789abcdef'; // gitleaks:allow -- made-up signing secret, used only in tests
const UPS = '1Z999AA10123456784';
const GLS = '403517390125';
const NOW = Date.parse('2026-11-29T20:00:00.000Z');
const hoursAgo = (hours: number) => new Date(NOW - hours * 3_600_000).toISOString();
const none = { params: Promise.resolve({}) };

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'test-public');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('INBOUND_EMAIL_ADDRESS', 'add+{token}@in.example.com');
  vi.stubEnv('INBOUND_EMAIL_SECRET', SECRET);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllEnvs(); });

function mail(from: string, subject: string, body: string): Uint8Array {
  return new TextEncoder().encode(`From: ${from}\r\nTo: add+abcdefghijklmnop@in.example.com\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${body}`);
}
const shipped = mail('"Example Shop" <orders@example-shop.test>', 'Your order has shipped', `Your parcel ${UPS} is on its way.`);

/** The kept email `raw`, received `hours` ago, and an account that follows `known`. */
function kept(raw: Uint8Array, hours: number, known: string[] = [], deleted: string[] = []) {
  const service = SupabaseServiceClient.prototype;
  return {
    read: vi.spyOn(service, 'keptInboundMail').mockImplementation(async (id) => (id === 7 ? { userId, receivedAt: hoursAgo(hours), raw } : null)),
    known: vi.spyOn(service, 'accountTrackingNumbers').mockImplementation(async (_, numbers) => new Map(numbers.filter((n) => known.includes(n)).map((n) => [n, `known-${n}`]))),
    parcels: vi.spyOn(service, 'accountParcelNumbers').mockResolvedValue([]),
    deleted: vi.spyOn(service, 'accountDeletedNumbers').mockImplementation(async (_, numbers) => new Set(numbers.filter((n) => deleted.includes(n)))),
    contradicted: vi.spyOn(service, 'accountContradictedNumbers').mockResolvedValue(new Set()),
    country: vi.spyOn(service, 'latestLookupCountry').mockResolvedValue(null),
    claimReceived: vi.spyOn(service, 'claimReceivedInboundMail').mockResolvedValue(true),
    claimMail: vi.spyOn(service, 'claimInboundMail').mockResolvedValue({ allowed: true, scope: null }),
    claim: vi.spyOn(service, 'claimAccountTracking').mockResolvedValue({ allowed: true, scope: null, overallUsed: 1 } as never),
    create: vi.spyOn(service, 'createAccountPackage').mockImplementation(async (_, number) => `new-${number}`),
    reload: vi.spyOn(service, 'getPackage').mockImplementation(async (id) => ({ id, carrier_data: {}, dpd_postcode: null })),
    update: vi.spyOn(service, 'updatePackage').mockResolvedValue(undefined as never),
    settle: vi.spyOn(service, 'ignoreTypedTrackingSupportCases').mockResolvedValue(0),
    queue: vi.spyOn(service, 'enqueueSyncJob').mockImplementation(async ({ packageId }) => ({ row: { id: `job-${packageId}` }, queued: true }) as never),
    name: vi.spyOn(service, 'nameUnnamedPackage').mockResolvedValue(false),
    announce: vi.spyOn(service, 'parcelsAddedByEmail').mockResolvedValue(0),
    emailNote: vi.spyOn(service, 'packageEmailNote').mockResolvedValue(null),
    writeNote: vi.spyOn(service, 'setPackageEmailNote').mockResolvedValue(true),
    record: vi.spyOn(service, 'recordInboundMail').mockResolvedValue(undefined),
    keep: vi.spyOn(service, 'keepInboundMail').mockResolvedValue(true),
  };
}

async function posted(body: unknown, { recipient = 'reread', secret = SECRET } = {}) {
  const raw = new TextEncoder().encode(JSON.stringify(body));
  const timestamp = Math.floor(Date.now() / 1_000);
  return reread(new NextRequest('https://peek.example/api/inbound/reread', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-peek-signature': `t=${timestamp},v1=${await sign(secret, timestamp, recipient, raw)}` },
    body: raw,
  }), none);
}

describe('a kept email read again', () => {
  it('previews the carrier in ParcelDelivery metadata and imports it on apply', async () => {
    const db = kept(readFileSync(new URL('./fixtures/hm-parcellab-budbee.eml', import.meta.url)), 1);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({
      applied: false, numbers: [{ carrier: 'budbee', outcome: 'new' }],
    });
    expect(db.create).not.toHaveBeenCalled();
    expect(await (await posted({ id: 7, apply: true })).json()).toMatchObject({
      applied: true, numbers: [{ carrier: 'budbee', outcome: 'added' }],
    });
    expect(db.create).toHaveBeenCalledExactlyOnceWith(userId, '1704000000007', 'H&M', 'budbee', null, null);
  });

  it('says what an email would add, by carrier and without its numbers, and adds nothing in a dry run', async () => {
    const db = kept(shipped, 72);
    const response = await posted({ id: 7 });
    expect(response.status).toBe(200);
    const report = await response.json();
    expect(report).toEqual({ id: 7, hoursOld: 72, read: 'shipping', numbers: [{ carrier: 'ups', confidence: 'high', outcome: 'new' }],
      redirects: 0, applied: false, held: 'dry-run' });
    expect(JSON.stringify(report)).not.toContain(UPS);
    for (const write of [db.create, db.claim, db.claimMail, db.claimReceived, db.record, db.keep, db.announce, db.update]) expect(write).not.toHaveBeenCalled();
  });

  it('adds nothing from an email a day old or older, and only says what it would add', async () => {
    const db = kept(shipped, 24);
    const report = await (await posted({ id: 7, apply: true })).json();
    expect(report).toMatchObject({ applied: false, held: 'too-old', numbers: [{ carrier: 'ups', outcome: 'new' }] });
    expect(db.create).not.toHaveBeenCalled();
    expect(db.record).not.toHaveBeenCalled();
  });

  it('adds the parcels of an email under a day old, as it would have when it came, without spending an email allowance again', async () => {
    const db = kept(shipped, 23.9);
    const report = await (await posted({ id: 7, apply: true })).json();
    expect(report).toEqual({ id: 7, hoursOld: 23.9, read: 'shipping', numbers: [{ carrier: 'ups', outcome: 'added' }], redirects: 0,
      applied: true, result: 'added' });
    expect(db.create).toHaveBeenCalledWith(userId, UPS, 'Example Shop', 'ups', null, null);
    expect(db.claim).toHaveBeenCalledOnce();
    expect(db.announce).toHaveBeenCalledWith(userId, [`new-${UPS}`]);
    expect(db.record).toHaveBeenCalledWith(userId, 'added', 1, null, 'Example Shop');
    for (const spent of [db.claimReceived, db.claimMail, db.keep]) expect(spent).not.toHaveBeenCalled();
  });

  it('changes nothing for parcels the account follows already, and notes nothing in the log', async () => {
    const db = kept(shipped, 2, [UPS]);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'ups', outcome: 'followed' }] });
    const report = await (await posted({ id: 7, apply: true })).json();
    expect(report).toMatchObject({ applied: true, result: 'known', numbers: [{ carrier: 'ups', outcome: 'known' }] });
    expect(db.create).not.toHaveBeenCalled();
    expect(db.record).not.toHaveBeenCalled();
  });

  it('says a number whose parcel its reader deleted for good is not added again, and adds none', async () => {
    const db = kept(shipped, 2, [], [UPS]);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'ups', outcome: 'deleted' }] });
    const report = await (await posted({ id: 7, apply: true })).json();
    expect(report).toMatchObject({ applied: true, result: 'deleted', numbers: [{ carrier: 'ups', outcome: 'deleted' }] });
    expect(db.create).not.toHaveBeenCalled();
    expect(db.record).not.toHaveBeenCalled();
  });

  it('says a number its reader deleted and then forwarded by hand is new', async () => {
    kept(mail('Alex Example <alex@example.com>', 'Fwd: Shipped', `From: Example Shop <orders@example-shop.test>\nYour parcel ${UPS} is on its way.`), 2, [], [UPS]);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'ups', outcome: 'new' }] });
  });

  it('says so too of a number whose other number in the carrier\'s email was deleted', async () => {
    const db = kept(mail('GLS <noreply@gls-pakete.de>', 'Dein Paket ist unterwegs',
      'Dein GLS Paket ist unterwegs.\nSendungsnummer\n52817394603 ( ) (Z7KQRT48)\nVersender\nExample Shop'), 2, [], ['Z7KQRT48']);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'gls-de', outcome: 'deleted' }] });
    expect(db.create).not.toHaveBeenCalled();
  });

  it('says a doubtful code whose carrier showed another shipment is not added again, and adds none', async () => {
    const db = kept(readFileSync(new URL('./fixtures/golden-emails/shop-carrier-line.eml', import.meta.url)), 2);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'unknown', outcome: 'new', toVerify: true }] });
    db.contradicted.mockImplementation(async (_, numbers) => new Set(numbers));
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'unknown', outcome: 'contradicted' }] });
    const report = await (await posted({ id: 7, apply: true })).json();
    expect(report).toMatchObject({ applied: true, result: 'none', numbers: [{ carrier: 'unknown', outcome: 'refused' }] });
    expect(db.create).not.toHaveBeenCalled();
    expect(db.record).not.toHaveBeenCalled();
  });

  it('says whether a carrier that needs the postcode gets the email\'s, or its owner is asked', async () => {
    const forwarded = (...signature: string[]) => mail('"Example Design" <info@example-design.test>', 'Fwd: Your shipment', [
      'See below.', ...signature, '---------- Forwarded message ---------', 'From: Example Wholesale <orders@example-wholesale.test>',
      `Your goods have shipped: https://gls-group.eu/BE/nl/pakket-volgen?match=${GLS}`,
    ].join('\n'));
    kept(forwarded('Example Design BV', 'Voorbeeldstraat 12 - 8500 Kortrijk (BE)'), 72);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'gls-de', outcome: 'new', postcode: 'email' }] });
    vi.restoreAllMocks();
    kept(forwarded('Example Design BV'), 72);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ numbers: [{ carrier: 'gls-de', outcome: 'new', postcode: 'asked' }] });
    vi.restoreAllMocks();
    const db = kept(forwarded('Example Design BV'), 1);
    expect(await (await posted({ id: 7, apply: true })).json()).toMatchObject({ applied: true, numbers: [{ carrier: 'gls-de', outcome: 'added', postcode: 'asked' }] });
    expect(db.create).toHaveBeenCalledWith(userId, GLS, 'Example Wholesale', 'unknown', null, null);
  });

  it('reads an email that tells of a delivery as adding nothing', async () => {
    const db = kept(mail('"Example Shop" <orders@example-shop.test>', 'Your order was delivered', `Parcel ${UPS} was delivered.`), 2);
    expect(await (await posted({ id: 7 })).json()).toMatchObject({ read: 'delivered', numbers: [{ carrier: 'ups', outcome: 'not added' }] });
    expect(await (await posted({ id: 7, apply: true })).json()).toMatchObject({ applied: true, result: 'delivered' });
    expect(db.create).not.toHaveBeenCalled();
  });

  it('answers only a request signed for re-reading, about an email it keeps', async () => {
    const db = kept(shipped, 2);
    expect((await posted({ id: 7, apply: true }, { secret: 'another-synthetic-secret-0123456789abcdef' })).status).toBe(401);
    expect((await posted({ id: 7, apply: true }, { recipient: 'add+abcdefghijklmnop@in.example.com' })).status).toBe(401);
    expect(db.read).not.toHaveBeenCalled();
    for (const body of [{}, { id: '7' }, { id: 0 }, { id: 1.5 }, { id: 7, apply: 'yes' }]) expect((await posted(body)).status).toBe(400);
    expect((await posted({ id: 8 })).status).toBe(404);
    expect(db.create).not.toHaveBeenCalled();
  });
});
