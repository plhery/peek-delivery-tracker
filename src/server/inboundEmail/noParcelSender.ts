import type { InboundMail } from './mail';

/**
 * Domains whose emails are never about a parcel a carrier follows: Uber's (rides, Uber Eats and Uber One receipts).
 * Their click-tracking links hold long tokens that read as tracking numbers. A shop that delivers through Uber Direct
 * writes from its own domain, and its emails are read as any shop's.
 */
const NO_PARCEL_DOMAINS = ['uber.com'];

/** Whether the email was written at one of those domains or a subdomain: forwarded by hand, by its forwarded sender. */
export function fromNoParcelSender(mail: Pick<InboundMail, 'from' | 'origin'>): boolean {
  const domain = ((mail.origin || mail.from).split('@')[1] ?? '').toLowerCase();
  return NO_PARCEL_DOMAINS.some((ours) => domain === ours || domain.endsWith(`.${ours}`));
}
