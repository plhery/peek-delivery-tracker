import { describe, expect, it } from 'vitest';
import { fromNoParcelSender } from './noParcelSender';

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
