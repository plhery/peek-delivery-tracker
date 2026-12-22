import 'server-only';

import { isRecord, type JsonObject } from './types';

/**
 * Words a carrier writes where the name of who took the parcel goes, and which name nobody: that no signature was asked
 * for or that one is on file (FedEx, UPS), that the driver left it, or a plain yes. A value without a letter is none either.
 */
const NOBODY = /^(?:(?:no )?signature(?: (?:not|on|release|required|waived)\b.*)?|(?:driver )?release(?:d)?|on file|delivered|yes|no|ok|none|null|unknown|n\/?a|x+)$/;

/** Those that say the recipient took it in person: "Self" (Yanwen, iMile), "Recipient" (J&T Express), 本人 (STO, Yunda). */
const RECIPIENT = /^(?:self|(?:the |individual )?recipient|receiver|consignee|addressee|本人(?:签收)?|收件人(?:本人)?)$/;

/**
 * A stored row as the apps read who took the parcel: `signed_by` names a person or a place as its carrier wrote it, or is
 * left out where its words name nobody, and `signed_by_recipient` says the recipient took it, which the apps word in the
 * reader's language. The stored row keeps the carrier's words.
 */
export function withReceivedBy(row: JsonObject): JsonObject {
  const data = isRecord(row.carrier_data) ? row.carrier_data : null;
  if (typeof data?.signed_by !== 'string') return row;
  const words = data.signed_by.trim().toLowerCase().replace(/[\s.]+$/, '');
  const recipient = RECIPIENT.test(words);
  if (!recipient && /\p{L}/u.test(words) && !NOBODY.test(words)) return row;
  const rest = { ...data };
  delete rest.signed_by;
  return { ...row, carrier_data: recipient ? { ...rest, signed_by_recipient: true } : rest };
}
