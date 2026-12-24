import type { CarrierId, ImportCharges } from '../types';
import type { Translate } from './messages';
import { formatNumber } from './units';

/** The line a parcel's import charges read as, and whether they can still be paid online. */
export interface ImportChargesLine {
  text: string;
  payableOnline: boolean;
}

/** The sites a carrier's charges are paid on: an address anywhere else is never shown as one to pay at. */
const PAYMENT_SITES: Readonly<Record<string, CarrierId>> = { 'www.laposte.fr': 'la-poste' };

/**
 * The carrier's own page for paying the charges online, while they are owed (`payment_url`). It names the parcel's
 * number, so it shows only where the number does.
 */
export function paymentPage(charges: { paid?: unknown; payment_url?: unknown } | undefined): { url: string; carrier: CarrierId } | null {
  if (!charges || charges.paid === true || typeof charges.payment_url !== 'string' || !URL.canParse(charges.payment_url)) return null;
  const { protocol, host, username, password, href } = new URL(charges.payment_url);
  const carrier = Object.hasOwn(PAYMENT_SITES, host) ? PAYMENT_SITES[host] : undefined;
  return protocol === 'https:' && !username && !password && carrier ? { url: href, carrier } : null;
}

/**
 * What importing the parcel costs: customs with the carrier's fee on delivery,
 * and its lower online price while it can still be paid that way. Paid charges
 * say so and keep their prices. None when the carrier lists neither an amount
 * nor a payment.
 */
export function importChargesLine(
  charges: ImportCharges | undefined,
  delivered: boolean,
  t: Translate,
  languageTag: string,
): ImportChargesLine | null {
  if (!charges) return null;
  const paid = charges.paid === true;
  const customs = charges.customs ?? 0;
  const amount = charges.customs === undefined && charges.carrier_fee === undefined ? undefined : customs + (charges.carrier_fee ?? 0);
  const lower = amount === undefined || charges.carrier_fee_online === undefined ? undefined : customs + charges.carrier_fee_online;
  // Once delivered, unpaid charges were settled at the door or not at all: the online price no longer applies.
  const online = lower !== undefined && lower < amount! && (paid || !delivered) ? lower : undefined;
  const money = (value: number) => formatNumber(value, languageTag, { style: 'currency', currency: charges.currency });
  if (paid) {
    const text = amount === undefined ? t('detail.importChargesPaid')
      : online === undefined ? t('detail.importChargesPaidAmount', { amount: money(amount) })
        : t('detail.importChargesPaidAmounts', { amount: money(amount), online: money(online) });
    return { text, payableOnline: false };
  }
  if (amount === undefined) return null;
  return online === undefined ? { text: money(amount), payableOnline: false }
    : { text: t('detail.importChargesOnline', { amount: money(amount), online: money(online) }), payableOnline: true };
}
