/**
 * The phone numbers in a carrier page's text, for `PhoneNumber` to call. It would rather miss one than offer to call
 * something else: a number counts with its country code, or in a shape few other numbers have, and never where the
 * words before it say it is a fax, takes messages alone, or names a company in a register.
 */

export interface PhoneMatch {
  /** Where the number starts in the text. */
  index: number;
  /** The number as the page writes it. */
  text: string;
  /** The number as a phone dials it: digits, after a `+` where the page gives the country code. */
  dial: string;
}

/** What stands between the digits of a phone number: one space, dash, dot or slash. */
const GAP = '[ \\u00a0\\u202f\\u2011\\u2013./-]?';
const SHAPES = [
  // +44 121 275 0500, +49 (0)228 90243514, +1 (787) 469-5811
  `\\+\\d{1,3}${GAP}(?:\\(\\d{1,5}\\)${GAP})?\\d(?:${GAP}\\d){4,13}`,
  // 0121 275 0500, 01 79 51 74 25, 070/222 222, (03) 3180-700
  `0\\d{0,5}[ \\u00a0\\u202f\\u2011/-]\\d(?:${GAP}\\d){5,9}`,
  `\\(0\\d{1,4}\\)${GAP}\\d(?:${GAP}\\d){5,8}`,
  // 1-800-387-9335, 1 (800) 387-9335, (888) 899-1255
  `(?:1[ \\u00a0\\u202f\\u2011-])?\\([2-9]\\d{2}\\)[ \\u00a0\\u202f\\u2011-]?\\d{3}[\\u2011-]\\d{4}`,
  '1[ \\u00a0\\u202f\\u2011-][2-9]\\d{2}[ \\u00a0\\u202f\\u2011-]\\d{3}[ \\u00a0\\u202f\\u2011-]\\d{4}',
  // 1300 327 892, 400-021-5600, 800 278 708, 900 841 352
  '1[38]00[ \\u00a0-]\\d{3}[ \\u00a0-]\\d{3}',
  '400-\\d{3,4}-\\d{3,4}',
  '[89]00[ \\u00a0\\u202f-]\\d{3}[ \\u00a0\\u202f-]\\d{3}',
];
const PHONE = new RegExp(`(?<![\\p{L}\\d+.,/$€£#*-]|\\d[ \\u00a0\\u202f])(?:${SHAPES.join('|')})(?![\\p{L}\\d%@*]|${GAP}\\d)`, 'gu');
/** Eight digits written as a day: 04.11.2024. */
const DAY = /^\d{1,2}[./-]\d{1,2}[./-](?:19|20)\d{2}$/;
/** The first digits of three numbers beside each other: 050/093/044. */
const PREFIXES = /^\d{3}\/\d{3}\/\d{3}$/;
/** Words that say, right before a number, that nobody answers it: with no other number in between. */
const NO_CALL = /(?:fax|faks|传真|傳真|факс|φαξ|whatsapp|sms|смс|短信|\btext\b|\bqq|\btty\b|\b(?:abn|acn|siren|siret|rcs|krs|nip|vat|dot|mc|cnpj|cep)\b|p\.? ?o\.? box|regist)[^\d+]{0,50}$/i;

/** The phone numbers in `text`, in order; `before` is what the same sentence says before it. */
export function phoneNumbers(text: string, before = ''): PhoneMatch[] {
  const found: PhoneMatch[] = [];
  for (const { 0: number, index } of text.matchAll(PHONE)) {
    if (DAY.test(number) || PREFIXES.test(number) || NO_CALL.test((before + text.slice(0, index)).slice(-80))) continue;
    // Someone calling from abroad leaves out the 0 in brackets: +44 (0)333, +61 (02).
    const digits = (number.startsWith('+') ? number.replace('(0', '(') : number).replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) continue;
    found.push({ index, text: number, dial: `${number.startsWith('+') ? '+' : ''}${digits}` });
  }
  return found;
}
