import 'server-only';

import declared from '../../../shared/email-senders.json';
import { site } from './carrierSender';
import type { InboundMail } from './mail';

/**
 * What Peek knows of a sender's emails (shared/email-senders.json), each entry backed by kept emails and by synthetic
 * golden emails (golden/, read by senders.test.ts):
 *
 * - `ignore`: they are about no parcel a carrier follows, and are ignored unread.
 * - `never`: a short or shapeless code in them is never a parcel's, whatever its label: the doubt ladder refuses it
 *   (shortCodes.ts). A number in a carrier's shape is still read.
 */
export type SenderVerdict = 'ignore' | 'never';

export interface SenderEntry {
  id: string;
  /** Domains it writes from, with their subdomains: "uber.com". */
  domains?: string[];
  /** Names it writes from under any ending: "amazon" for amazon.de and amazon.co.uk alike. */
  names?: string[];
  verdict: SenderVerdict;
  /** What its emails are, and so why the verdict. */
  why: string;
  /** What backs it: kept emails, counted, or a public source. */
  evidence: string;
  /** Its golden emails' files. */
  golden: string[];
}

export const SENDERS: readonly SenderEntry[] = (declared as { senders: SenderEntry[] }).senders;

/** The entry of whoever wrote the email: its forwarded sender when it was forwarded by hand. Null for most. */
export function senderEntry(mail: Pick<InboundMail, 'from' | 'origin'>): SenderEntry | null {
  const domain = ((mail.origin || mail.from).split('@')[1] ?? '').toLowerCase();
  if (!domain) return null;
  const name = site(domain)?.name;
  return SENDERS.find((entry) => entry.domains?.some((ours) => domain === ours || domain.endsWith(`.${ours}`))
    || (name !== undefined && entry.names?.includes(name))) ?? null;
}

/** Whether the email was written by a sender whose emails are never about a parcel: forwarded by hand, by its forwarded sender. */
export function fromNoParcelSender(mail: Pick<InboundMail, 'from' | 'origin'>): boolean {
  return senderEntry(mail)?.verdict === 'ignore';
}
