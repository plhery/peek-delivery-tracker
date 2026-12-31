import { readdirSync, readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { parcelNumbersInText } from '../parcelsFromText';
import { carriersOfAddress } from './carrierSender';
import { readInboundMail } from './mail';
import { mailReading, readText } from './receive';
import { fromNoParcelSender, SENDERS, senderEntry } from './senders';
import { shortCodeVerdict } from './shortCodes';

const sent = (from: string, origin = from) => fromNoParcelSender({ from, origin });

describe('a sender whose emails are never about a parcel', () => {
  it('is Uber, at its own domain or any subdomain, in any case', () => {
    expect(sent('noreply@uber.com')).toBe(true);
    expect(sent('uber@em.uber.com')).toBe(true);
    expect(sent('receipts@Mail.Uber.com')).toBe(true);
  });

  it('is the forwarded sender of an email forwarded by hand, not the reader who forwards it', () => {
    expect(sent('alex@example.test', 'noreply@uber.com')).toBe(true);
    expect(sent('noreply@uber.com', 'orders@example-bakery.test')).toBe(false);
    // A forward whose forwarded part names no address is the reader's.
    expect(sent('alex@example.test', '')).toBe(false);
  });

  it('is not a shop delivering through Uber Direct, nor a domain that only ends in the same letters', () => {
    expect(sent('orders@example-bakery.test')).toBe(false);
    expect(sent('news@notuber.com')).toBe(false);
    expect(sent('news@uber.com.example.test')).toBe(false);
    expect(sent('')).toBe(false);
  });
});

describe('a sender named under any ending', () => {
  const entry = (from: string) => senderEntry({ from, origin: from })?.id ?? null;

  it('is its site under any country’s ending, and its subdomains', () => {
    expect(entry('shipment-tracking@amazon.de')).toBe('amazon');
    expect(entry('shipment-tracking@amazon.co.uk')).toBe('amazon');
    expect(entry('order-update@amazon.com.br')).toBe('amazon');
    expect(entry('auto-confirm@em.amazon.fr')).toBe('amazon');
  });

  it('is not another site that holds its name', () => {
    expect(entry('orders@amazon-parts.example.test')).toBeNull();
    expect(entry('orders@amazon.example.test')).toBeNull();
    expect(entry('orders@notamazon.com')).toBeNull();
  });
});

// Golden emails: synthetic, with made-up shops and codes in real shapes (src/server/fixtures/golden-emails). Each backs
// a sender's entry (shared/email-senders.json) or one of the doubt ladder's rows and vetoes, and says how it is read.
const GOLDEN_DIRECTORY = new URL('../fixtures/golden-emails/', import.meta.url);
interface Golden {
  /** The sender's entry it backs, the ladder's row and reason, or the known shop it is marked with (receive.ts). */
  backs: string;
  /** How it is read: ignored unread, or for its numbers. */
  read: 'ignored' | 'read';
  /** The numbers it gives. */
  numbers: string[];
  /** What the doubt ladder says of its doubtful code: row, outcome and reason. */
  ladder: string | null;
}
const GOLDEN: Record<string, Golden> = {
  'uber-receipt.eml': { backs: 'uber', read: 'ignored', numbers: [], ladder: null },
  'nextdoor-digest.eml': { backs: 'nextdoor', read: 'ignored', numbers: [], ladder: null },
  'amazon-shipped.eml': { backs: 'amazon', read: 'read', numbers: [], ladder: '0 refused sender' },
  'shop-carrier-line.eml': { backs: 'row 3', read: 'read', numbers: [], ladder: '3 added tracking_label' },
  'shop-carrier-slot.eml': { backs: 'row 2', read: 'read', numbers: [], ladder: '2 added label_line' },
  'courier-named-in-text.eml': { backs: 'row 4', read: 'read', numbers: [], ladder: '4 would_check carrier_in_text' },
  'locker-pickup-code.eml': { backs: 'veto pickup_code', read: 'read', numbers: [], ladder: '0 refused pickup_code' },
  'order-number-twin.eml': { backs: 'veto other_label', read: 'read', numbers: [], ladder: '0 refused other_label' },
  'code-beside-carrier-number.eml': { backs: 'veto other_read', read: 'read', numbers: ['1Z999AA10123456784'], ladder: '0 refused other_read' },
  'several-codes.eml': { backs: 'veto several', read: 'read', numbers: [], ladder: '0 refused several' },
  'preorder-shipment-number.eml': { backs: 'veto short_digits', read: 'read', numbers: [], ladder: '0 refused short_digits' },
  'temu-shipped.eml': { backs: 'shop temu', read: 'read', numbers: ['1Z999AA10123456784'], ladder: null },
};

describe('the senders’ dictionary', () => {
  it('names each sender once, with a verdict, what its emails are, what backs it and a golden email', () => {
    const ids = SENDERS.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    const domains = SENDERS.flatMap(({ domains = [] }) => domains);
    const names = SENDERS.flatMap(({ names = [] }) => names);
    expect(new Set(domains).size).toBe(domains.length);
    expect(new Set(names).size).toBe(names.length);
    for (const entry of SENDERS) {
      expect(entry.id, entry.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(['ignore', 'never'], entry.id).toContain(entry.verdict);
      expect((entry.domains?.length ?? 0) + (entry.names?.length ?? 0), entry.id).toBeGreaterThan(0);
      for (const domain of entry.domains ?? []) expect(domain, entry.id).toMatch(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/);
      for (const name of entry.names ?? []) expect(name, entry.id).toMatch(/^[a-z0-9-]{3,}$/);
      expect(entry.why.trim().length, entry.id).toBeGreaterThan(20);
      expect(entry.evidence.trim().length, entry.id).toBeGreaterThan(10);
      expect(entry.golden.length, entry.id).toBeGreaterThan(0);
      for (const file of entry.golden) expect(GOLDEN[file]?.backs, `${entry.id}: ${file}`).toBe(entry.id);
    }
  });

  it('names no carrier: a carrier’s own emails are read as its', () => {
    for (const entry of SENDERS) {
      for (const domain of entry.domains ?? []) expect(carriersOfAddress(`notice@${domain}`), entry.id).toEqual([]);
      for (const name of entry.names ?? []) {
        for (const ending of ['com', 'de', 'fr', 'co.uk']) expect(carriersOfAddress(`notice@${name}.${ending}`), entry.id).toEqual([]);
      }
    }
  });

  it('has each golden email listed once, and each listed one there', () => {
    expect(readdirSync(GOLDEN_DIRECTORY).filter((file) => file.endsWith('.eml')).sort()).toEqual(Object.keys(GOLDEN).sort());
  });
});

describe('golden emails', () => {
  beforeAll(() => {
    vi.stubGlobal('fetch', async () => { throw new Error('A golden email is read without the network'); });
  });
  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it.each(Object.entries(GOLDEN))('%s reads as it always has', async (file, golden) => {
    const raw = new Uint8Array(readFileSync(new URL(file, GOLDEN_DIRECTORY)));
    const mail = await readInboundMail(raw, (address) => address.endsWith('@in.example.com'));
    if (fromNoParcelSender(mail)) {
      expect({ read: 'ignored' }).toEqual({ read: golden.read });
      return;
    }
    const reading = mailReading(mail);
    const { numbers } = await parcelNumbersInText('5b000000-0000-4000-a000-000000000001', readText(mail, reading), reading.carriers);
    const read = numbers.map(({ normalized }) => normalized);
    const ladder = shortCodeVerdict(mail, reading, read);
    expect({ read: 'read', numbers: read, ladder: ladder && `${ladder.row} ${ladder.outcome} ${ladder.reason}` })
      .toEqual({ read: golden.read, numbers: golden.numbers, ladder: golden.ladder });
  });
});
