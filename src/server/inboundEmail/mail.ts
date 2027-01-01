import 'server-only';

import { decodeHTMLStrict } from 'entities';
import PostalMime, { type Address, type Email } from 'postal-mime';
import { carriedLink, shopTrackingLink, type ShopTrackingLink } from 'universal-parcel-scraper';
import { isDeliveryEmailLink } from '../email/config';
import { trackingNumbersInText } from '../parcelsFromText';
import { MOST_SHOP_LINKS } from '../shopLinks';
import type { InboundConfirmation } from '../supabase';
import { carrierLink, site } from './carrierSender';
import { parcelDeliveryData, type ParcelDeliveryData } from './parcelDelivery';
import { parseHtml } from './parseHtml';
import { isRoleName, personalAddress, withoutReplyNote } from './shopName';

/** What Peek keeps from an email: the text to read numbers from, which it drops after, and who sent it. */
export interface InboundMail {
  /** The shop or sender that wrote the email, as the parcels it names are labelled. Empty when it has none. */
  sender: string;
  /** The address the email is from, in lower case. Empty when it has none. */
  from: string;
  /**
   * The address of who wrote it, in lower case: `from`, or the forwarded message's own sender when the email was
   * forwarded by hand. Empty when the forwarded part names nobody's address.
   */
  origin: string;
  /**
   * When it was sent, as its Date header says, in ISO 8601. Null when it has none, and for a message forwarded by hand,
   * whose date is the forward's: the shop wrote it some time before.
   */
  sentAt: string | null;
  /** Whether it was forwarded by hand: it holds another sender's message, or its subject or the reader's mail app says so. */
  forwardedByHand: boolean;
  /**
   * Whether the reader sent it to a Peek address themselves: they forwarded or wrote it, and nothing in it says a rule
   * did (`sentByRule`). Outlook's rules forward a message as a person does, so `forwardedByHand` holds for theirs too.
   */
  sentByHand: boolean;
  /** The subject, as far as it is read. */
  subject: string;
  /** The subject, the body as text, and the links of its HTML, one per line. */
  text: string;
  /** What its schema.org ParcelDelivery data says of the numbers it gives: their carrier, order and shop. */
  parcelDelivery: ParcelDeliveryData;
  /**
   * Its links to a carrier's site or a shop's tracking platform (`shopTrackingLink`: parcelLab's delivery-status.com),
   * as `text` holds them: all that is read of an email whose subject names no shipping word.
   */
  trackingLinks: string[];
  /**
   * Its mailing tool's click redirects whose words read like tracking ("Track your parcel"), when it has no link
   * to a carrier's site or a shop's tracking platform of its own: Peek follows them to that link (`shopTrackingLink`).
   */
  redirectLinks: ShopTrackingLink[];
  /** Gmail or iCloud asking to confirm that it may forward to the address, with its code and link when they are there. */
  confirmation: InboundConfirmation | null;
  /** A mail service's notice that a rule now forwards the reader's emails (`forwardingNotice`): the forwarding works. */
  forwarding: boolean;
  /**
   * A reply to one of the server's own delivery emails, which it quotes with its link (`isDeliveryEmailLink`): it says
   * what a reader wrote to the site, whatever its subject says of the parcel.
   */
  ownReply: boolean;
  /**
   * Whether the reader wrote it: a message of their own to a Peek address, written in a mail app or from a mail
   * service's address, marked as a forward or giving its numbers alone, in which no other sender was found. Its sender
   * is the reader, who names no shop.
   */
  byReader: boolean;
  /**
   * Whether it may be there to give Peek numbers, though its subject names no parcel: that is empty or a number itself,
   * its text opens with a number, or the reader typed it to a Peek address, no mark of a forward or a reply in any
   * language before its subject.
   */
  numbersHanded: boolean;
}

/** The longest label a parcel takes. */
const LABEL_LENGTH = 80;
/**
 * How much of an email is read, in UTF-16 units: a shipping email's HTML is far smaller, and every pattern below runs
 * on bounded text so that no email can hold the server up.
 */
const MOST_HTML_LENGTH = 400_000;
const MOST_SUBJECT_LENGTH = 1_000;
/** A forwarded message's From line is near its top, and short. */
const MOST_FORWARD_LINES = 300;
const MOST_LINE_LENGTH = 300;
const MOST_LINKS = 100;
const MOST_LINK_LENGTH = 2_000;
/** A link's words are a button's or a line's: "Track your parcel", "Sendung verfolgen". */
const MOST_LINK_WORDS = 120;
/**
 * How the text read for numbers is shared, within the reading's own bound (`MOST_TEXT_LENGTH`). The body is read
 * without its links' addresses, which take the links' share: a shop's email holds dozens, each of hundreds of
 * characters, which would push its tracking number out of the body's share.
 */
const BODY_SHARE = 12_000;
const LINKS_SHARE = 3_000;
const GMAIL_FORWARDING = 'forwarding-noreply@google.com';
/** Who sends the code iCloud asks for before a rule may forward to an address. */
const ICLOUD_CODE_SENDER = 'noreply@apple.com';
/** How much of iCloud's email is kept to show: it holds a code and a few lines. */
const MOST_CONFIRMATION_TEXT = 2_000;
/** Who writes iCloud's notices: Apple itself, not a reader at icloud.com. */
const FORWARDING_SERVICE = /^[^@]+@(?:[a-z0-9-]+\.)*apple\.com$/;
const ADDRESS = /[^\s<>()@“”"]{1,64}@[^\s<>()@“”"]{1,255}/g;
/** Hosts Gmail's confirmation link may lead to: a link to anywhere else is never shown. */
const GMAIL_CONFIRMATION_HOSTS = new Set(['mail-settings.google.com', 'mail.google.com', 'isolated.mail.google.com']);
/** Subject prefixes a mail app puts on a message forwarded by hand, in the languages Peek speaks and a few more. */
const FORWARDED_SUBJECT = /^\s*(?:fwd?|fw|tr|wg|rv|enc|i|vs|vb|vl|doorst|pd|пер|переслать|转发|轉寄)\s*:/i;
/** The marks before a subject, a forward's or a reply's in any language ("Fwd:", "VB:", "Re: Fwd:"). */
const SUBJECT_MARKS = /^(?:\s*\p{L}{1,12}\s*[:：])+/u;
/** What a mail app writes for a subject left empty, in the languages Peek speaks and a few more. */
const NO_SUBJECT = new RegExp(String.raw`^\P{L}*(?:${[
  'no subject', '(?:kein|ohne) betreff', '(?:sans|aucun|pas d.)\\s?(?:objet|sujet)', '(?:nessun|senza) oggetto', 'sin asunto', 'sem assunto',
  '(?:geen|zonder) onderwerp', '(?:brak|bez) tematu', '(?:без|нет) темы', 'без теми', '[无無]主[题題旨]', '(?:inget|utan) ämne', '(?:intet|uden|uten|ingen) emne',
].join('|')})\P{L}*$`, 'iu');
const FROM_LABEL = 'from|von|de|da|van|od|от|från|fra|lähettäjä|发件人|寄件者';
/** The line a forwarded message's own sender is on, below the forward's marker. */
const FORWARDED_FROM = new RegExp(String.raw`^[\s>*]*(?:${FROM_LABEL})\s*:([^]*)$`, 'i');
const SUBJECT_LABEL = 'subject|betreff|objet|onderwerp|oggetto|asunto|assunto|temat|předmět|тема|ämne|emne|aihe|主题|主旨';
/** The forwarded message's own subject line, among the headers a mail app writes under its From line. */
const FORWARDED_HEADER_SUBJECT = new RegExp(String.raw`^[\s>*]*(?:${SUBJECT_LABEL})\s*:([^]*)$`, 'i');
/** Those headers: From, Date or Sent, To, Cc and Subject, in any order. */
const FORWARDED_HEADER_LINES = 6;
/**
 * The forward's marker with those headers on its own line, as Yahoo's apps write the text part: "----- Forwarded
 * Message ----- From: "Example Shop" <orders@example-shop.com> To: … Subject: …". A From without an address in angle
 * brackets is left as it stands: the next one is its To's, the reader's own.
 */
const HEADERS_BESIDE_MARKER = new RegExp(
  String.raw`((?<!-)-{2,10}[^\n-]{3,60}-{2,10})[^\S\n]*((?:${FROM_LABEL})[^\S\n]*:(?:[^\S\n]{0,5}"[^"\n]{0,200}"[^\S\n]{0,5}|[^\n<":]{0,200})<[^\s<>@]{1,64}@[^\s<>@]{1,255}>)((?:(?!--)[^\n])*)`, 'gi',
);
const SUBJECT_BESIDE = new RegExp(String.raw`[^\S\n](?=(?:${SUBJECT_LABEL})[^\S\n]*:)`, 'i');
/**
 * The line a mail app quotes a forwarded message under when it forwards it as a reply quotes one, with no From line:
 * when, then who wrote it ("On Sat, Dec 19, 2026 at 9:52 PM Example Shop <notice@example-shop.com> wrote:", "Le … à
 * 21:52, Example Shop <…> a écrit :", "Am … um 21:52 Uhr schrieb Example Shop <…>:"). The writer's words, which may
 * hold brackets of their own ("Example Shop (UK)", "Example Shop <orders@example-shop.com> [via Relay]"), and address,
 * and the verb after them, when it comes there.
 */
const QUOTED_SENDER = /^[\s>*]*(?:on|le|el|il|em|am|op)\s+(.{4,200}?)\s*[<([]{1,2}\s*(?:mailto:)?([^\s<>()[\]@]+@[^\s<>()[\]@]+)\s*[>)\]]{1,2}\s*(wrote|a\s+écrit|escribió|ha\s+scritto|escreveu)?\s*:\s*$/i;
/** The verb that comes before the writer's name instead, in German and Dutch. */
const QUOTED_SENDER_VERB = /\b(?:schrieb|schreef)\b/i;
/** What comes before the writer's name on that line: its date's commas, its time with its zone, and that verb. */
const QUOTED_SENDER_BEFORE = /,|\b(?:schrieb|schreef)\b|\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?:\s*[ap]\.?\s?m\b\.?)?(?:\s*uhr\b)?(?:\s*(?:gmt|utc)(?:[+-]\d{1,2}(?::?\d{2})?)?)?/i;
/**
 * The line some mail apps open a message forwarded whole with, under its own subject: its date and time, on a 24- or
 * 12-hour clock, then its sender ("22.11.2026 17:43:04 Example Shop <notice@example-shop.com>:"), or its address alone
 * when the message named none ("22.11.2026 17:43:04 notice@example-shop.com:"). The date is the phone's own medium one,
 * its month in digits or in letters ("Nov 22, 2026", "22 nov. 2026", "22 de nov. de 2026", "22 нояб. 2026 г."), or the
 * moment as software writes it ("2026-11-22T16:43:04Z").
 */
const DATED_SENDER = new RegExp(String.raw`^[\s>*]*(?:${[
  String.raw`\d{1,2}[./-]\d{1,2}[./-]\d{2,4}`,
  String.raw`\d{4}[/-]\d{1,2}[/-]\d{1,2}`,
  String.raw`\d{4}年\d{1,2}月\d{1,2}日`,
  String.raw`\p{L}{3,10}\.?\s\d{1,2},?\s\d{4}`,
  String.raw`\d{1,2}\.?\s(?:de\s)?\p{L}{3,10}\.?\s(?:de\s)?\d{4}(?:\s\p{L}\.)?`,
].join('|')})(?:[,\s]+|T)\d{1,2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:\s*[AaPp]\.?[Mm]\.?|Z|\s?[+-]\d{2}:?\d{2})?\s+(\S.*<[^\s<>]+@[^\s<>]+>|[^\s<>@:]+@[^\s<>@:]+)\s*:\s*$`, 'u');
/** That line opens the forwarded message: it is among the body's first lines with words. */
const DATED_SENDER_LINES = 3;
/**
 * A mail app that writes an email by hand, as its X-Mailer or User-Agent names it. Shops and carriers send theirs with
 * mailing tools that name none of these.
 */
const MAIL_APP = /^(?:i(?:Phone|Pad) Mail|Apple Mail|Microsoft Outlook|Microsoft Windows (?:Live )?Mail|Outlook for (?:iOS|Android)|K-9 Mail|Roundcube Webmail|eM Client|Mailspring|Postbox|Airmail|Canary Mail|Spark|BlueMail|Mailbird|Evolution|Claws Mail|Mutt)\b|(?:Thunderbird|Betterbird)\//i;
/** The headers a mail service adds to a message a rule forwards. */
const RULE_HEADERS = new Set(['x-forwarded-for', 'x-forwarded-to', 'x-ms-exchange-inbox-rules-loop']);
/** The Message-ID's host Gmail's web page and apps give an email a person writes there: they send no X-Mailer. */
const GMAIL_WRITTEN = /@mail\.gmail\.com>?$/i;
/** Parts of a sender's domain that name the mail system rather than the shop, as one letter does ("t.example.com"). */
const MAIL_SUBDOMAINS = /^(?:[a-z]\d?|mail|email|em|info|news|newsletter|notify|notifications?|noreply|no-reply|delivery|shipping|track|tracking|orders?|mailer|bounce|post)$/i;

/**
 * Characters that show nothing: a marketing email pads its preview line with thousands of them, soft hyphens and
 * zero-width marks between spaces, which would use up the share of the body that is read.
 */
const INVISIBLE = /[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;
/** The text without its invisible characters, and each run of spaces they leave, of any width (U+2007, U+3000), as one space. */
const withoutPadding = (text: string) => text.replace(INVISIBLE, '').replace(/[^\S\n\r\u2028\u2029]{2,}/g, ' ');

/**
 * The text with HTML's entities written out, as the labels are read: a mailing tool writes a French email's accents
 * as `&eacute;`. Only an entity that ends with `;` counts, so that an address in the text keeps its `&section=`, and
 * the wider spaces become plain ones.
 */
const decodeEntities = (text: string) => decodeHTMLStrict(text).replace(/[\u2002\u2003\u2009]/g, ' ');

/**
 * The HTML without its comments and the elements that hold no text to read, each found by a search that never looks
 * back, so that one left open drops the rest instead of being searched for again from every later opening.
 */
function withoutHiddenParts(html: string): string {
  const lower = html.toLowerCase();
  const opening = /<!--|<(head|script|style|title)\b/gi;
  let kept = '';
  let at = 0;
  for (let found = opening.exec(html); found; found = opening.exec(html)) {
    kept += `${html.slice(at, found.index)} `;
    const closing = found[1] ? lower.indexOf(`</${found[1].toLowerCase()}`, opening.lastIndex) : lower.indexOf('-->', opening.lastIndex);
    if (closing < 0) return kept;
    const end = found[1] ? lower.indexOf('>', closing) : closing + 2;
    if (end < 0) return kept;
    at = end + 1;
    opening.lastIndex = at;
  }
  return kept + html.slice(at);
}

/**
 * The HTML's text, a line per block and a row of a table on one line, so that a number stays on the line of the words
 * that name it, as `numbersInText` reads them. A tag ends at the first `<` or `>`, which keeps each search short.
 */
export function htmlText(html: string): string {
  return decodeEntities(withoutHiddenParts(html.slice(0, MOST_HTML_LENGTH))
    .replace(/<\s*br\b[^<>]*>/gi, '\n')
    .replace(/<\/\s*(p|div|tr|li|h[1-6]|table|tbody|thead|section|article|blockquote|center)\s*>/gi, '\n')
    .replace(/<\/\s*t[dh]\s*>/gi, ' ')
    .replace(/<[^<>]*>/g, ' '))
    .replace(/[ \t\f\v ]+/g, ' ')
    .replace(/ *\n[\s]*/g, '\n')
    .trim();
}

/**
 * A web address in plain text, bare or between angle brackets: a mail app that writes an HTML email's text, as Gmail
 * does for one forwarded by hand, puts each link's address after its words ("Suivre mon colis <https://…>").
 */
const TEXT_LINK = /<?https?:\/\/[^\s<>"]+>?/gi;

/**
 * The words a plain text writes a link after: on its line ("Suivre mon colis <https://…>"), else on the line above
 * when the link stands alone on its own.
 */
function wordsBefore(text: string, at: number): string {
  // Its line's start is looked for no further back than a long link: a text on one line may hold thousands of links.
  const from = Math.max(0, at - MOST_LINK_LENGTH);
  const newline = text.slice(from, at).lastIndexOf('\n');
  const start = from + newline + 1;
  const line = text.slice(Math.max(start, at - MOST_LINK_WORDS), at).replace(TEXT_LINK, ' ');
  if (/\p{L}/u.test(line) || newline < 0) return line.trim();
  const above = text.slice(Math.max(0, start - 1 - MOST_LINK_WORDS), start - 1);
  return above.slice(above.lastIndexOf('\n') + 1).replace(TEXT_LINK, ' ').trim();
}

/** Each link's words, those of all the places it is written. */
function addWords(links: Map<string, string>, link: string, words: string): void {
  const known = links.get(link);
  const said = words.replace(/\s+/g, ' ').trim();
  links.set(link, known && said ? `${known} · ${said}`.slice(0, MOST_LINK_WORDS * 2) : known || said);
}

/** The plain text with a space for each address it writes, and those addresses with their words, as `htmlLinks` keeps them. */
function withoutAddresses(text: string): { text: string; links: Map<string, string> } {
  const links = new Map<string, string>();
  const rest = text.replace(TEXT_LINK, (found, at: number) => {
    const link = found.replace(/^<|>$/g, '');
    if (link.length <= MOST_LINK_LENGTH && (links.has(link) || links.size < MOST_LINKS)) addWords(links, link, wordsBefore(text, at));
    return ' ';
  });
  return { text: rest, links };
}

/**
 * The addresses the HTML links to, decoded, in the order written, each with its words: its text, an image's
 * description and its own title. A carrier's link names its number; a mailing tool's redirect is followed only when
 * its words read like tracking.
 */
export function htmlLinks(html: string): Map<string, string> {
  const links = new Map<string, string>();
  let open: { link: string; words: string } | null = null;
  const close = () => {
    if (open) addWords(links, open.link, open.words);
    open = null;
  };
  parseHtml(html.slice(0, MOST_HTML_LENGTH), {
    onopentag(name, attributes) {
      if (name === 'a') {
        close();
        const link = attributes.href?.trim();
        if (link && /^https?:\/\//i.test(link) && link.length <= MOST_LINK_LENGTH) {
          open = { link, words: [attributes.title, attributes['aria-label']].filter(Boolean).join(' ') };
          addWords(links, link, '');
        }
      } else if (open && name === 'img' && attributes.alt) {
        open.words += ` ${attributes.alt}`;
      }
    },
    ontext(text) {
      if (open && open.words.length < MOST_LINK_WORDS) open.words += text;
    },
    onclosetag(name) {
      if (name === 'a') close();
    },
  }, () => links.size >= MOST_LINKS);
  close();
  return links;
}

function mailbox(address: Address | undefined): { name: string; address: string } | null {
  if (!address) return null;
  if (address.group) return address.group[0] ?? null;
  return { name: address.name, address: address.address };
}

/** A name for an address that has none: its domain without the mail system's own part, as `amazon.co.uk`. */
function domainName(address: string): string {
  const domain = address.split('@')[1]?.toLowerCase() ?? '';
  const labels = domain.split('.').filter(Boolean);
  const own = site(domain)?.domain.split('.').length ?? 2;
  while (labels.length > own && MAIL_SUBDOMAINS.test(labels[0]!)) labels.shift();
  return labels.join('.');
}

function cleanLabel(name: string): string {
  const words = name.slice(0, MOST_LINE_LENGTH)
    .replace(/["“”«»]/g, '')
    // "Example Shop via Example Group", "Example Shop (via Alex Example)", "[via Alex]": the sender, not who passed it on.
    .replace(/\s+[([]?via\s+.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  return [...withoutReplyNote(words)].slice(0, LABEL_LENGTH).join('').trim();
}

/**
 * The name an address's display name gives, else its domain's. A mail app shows an address in place of a missing name
 * ("no-reply@example.com <no-reply@example.com>"), and some shops only their mailbox's part ("Customer Support"): that
 * is no name either, and its domain stands for the shop.
 */
function senderName(name: string, address: string): string {
  const label = cleanLabel(name);
  const shown = /^(?:mailto:)?([^\s@<>]+@[^\s@<>]+\.[^\s@<>]+)$/i.exec(label)?.[1];
  if (shown) return domainName(shown);
  return (isRoleName(label) && domainName(address)) || label || domainName(address);
}

/**
 * A display name an alias service writes the sender's address into, sending from an address of its own: "Example Shop -
 * orders(a)example-shop.com", "Example Shop 'orders at example-shop.com'" or "Example Shop <orders@example-shop.com>
 * [via Relay]", or the address alone.
 */
const ALIASED_NAMES = [
  /^\s*["“]?(?:(.*?)\s+-\s+)?([^\s@()<>"]+)\(a\)([a-z0-9-]+(?:\.[a-z0-9-]+)+)["”]?\s*$/i,
  /^\s*["“]?(?:(.*?)\s+)?['‘]([^\s@'‘’()<>"]+) at ([a-z0-9-]+(?:\.[a-z0-9-]+)+)['’]["”]?\s*$/i,
  /^\s*["“]?(?:(.*?)\s+)?<?([^\s@()<>"]+)@([a-z0-9-]+(?:\.[a-z0-9-]+)+)>?\s+\[via\s[^[\]]+\]["”]?\s*$/i,
];

/** The sender an alias service passed the email on for (`ALIASED_NAMES`), else the name and address as they are. */
function unaliased(name: string, address: string): { name: string; address: string } {
  const line = name.slice(0, MOST_LINE_LENGTH);
  for (const pattern of ALIASED_NAMES) {
    const found = pattern.exec(line);
    if (found) return { name: found[1] ?? '', address: `${found[2]}@${found[3]}` };
  }
  return { name, address };
}

/**
 * "Name <address>" or a bare address, as a forwarded message's From line writes it. Gmail's plain text marks the name
 * bold with stars ("From: *Example Shop* <orders@example-shop.com>"), which are no part of it.
 */
function senderOfLine(line: string): { name: string; address: string } {
  const value = line.slice(0, MOST_LINE_LENGTH).replace(/^[\s*]+|[\s*]+$/g, '');
  const named = /^(.*?)\s*[<[]\s*(?:mailto:)?([^\s<>[\]]+@[^\s<>[\]]+)\s*[>\]]\s*$/.exec(value);
  if (named) {
    const { name, address } = unaliased(named[1]!.replace(/^[\s*]+|[\s*]+$/g, ''), named[2]!);
    return { name: senderName(name, address), address: address.toLowerCase() };
  }
  const bare = /^[^\s@]+@[^\s@]+$/.exec(value.trim());
  return bare ? { name: domainName(bare[0]), address: bare[0].toLowerCase() } : { name: cleanLabel(value), address: '' };
}

/**
 * The writer a forward's quote line names (`QUOTED_SENDER`), a line wrapped onto a second or a third read as one: the
 * words after its date and time, and its address.
 */
function quotedSender(line: string): { name: string; address: string } | null {
  const found = QUOTED_SENDER.exec(line.slice(0, MOST_LINE_LENGTH));
  if (!found || !(found[3] || QUOTED_SENDER_VERB.test(found[1]!))) return null;
  const name = found[1]!.split(QUOTED_SENDER_BEFORE).at(-1)!.trim();
  return senderOfLine(name ? `${name} <${found[2]!}>` : found[2]!);
}

/** A forward's headers, each on its own line where its text runs them on beside the marker (`HEADERS_BESIDE_MARKER`). */
function headersApart(text: string): string {
  return text.replace(HEADERS_BESIDE_MARKER, (_, marker: string, from: string, others: string) =>
    ['', marker, from, others.trim().replace(SUBJECT_BESIDE, '\n')].join('\n').trimEnd());
}

/** Whether the forwarded message whose From line is at `index` was itself a forward, by its own subject line. */
function forwardedAgain(lines: readonly string[], index: number): boolean {
  for (const line of lines.slice(index + 1, index + FORWARDED_HEADER_LINES)) {
    if (!line.trim()) return false;
    const subject = FORWARDED_HEADER_SUBJECT.exec(line.slice(0, MOST_LINE_LENGTH));
    if (subject) return FORWARDED_SUBJECT.test(subject[1]!);
  }
  return false;
}

/**
 * Who wrote the email. Forwarding by a rule keeps the shop's own From; forwarding by hand puts the forwarder there
 * and the shop's on the first From line of the forwarded part, which is read instead. A forward of a forward names
 * the person who forwarded it first there, with a forward's subject below: the next From line down is read, the
 * shop's. Some mail apps forward a message whole under its own subject, opened by a line with its date and sender:
 * that sender is read too, unless it is the forwarder's own address. An alias service's From stands for the sender
 * its display name writes (`unaliased`).
 */
function senderOf(email: Email, text: string): { name: string; address: string } {
  if (FORWARDED_SUBJECT.test((email.subject ?? '').slice(0, MOST_SUBJECT_LENGTH))) {
    const lines = headersApart(text).split('\n', MOST_FORWARD_LINES);
    let outer: { name: string; address: string } | null = null;
    for (const [index, line] of lines.entries()) {
      const found = FORWARDED_FROM.exec(line.slice(0, MOST_LINE_LENGTH));
      if (!found) continue;
      const sender = senderOfLine(found[1]!);
      if (!sender.name) continue;
      if (!forwardedAgain(lines, index)) return sender;
      outer ??= sender;
    }
    if (outer) return outer;
    const own = mailbox(email.from)?.address.trim().toLowerCase();
    for (const [index, line] of lines.entries()) {
      const [next = '', last = ''] = lines.slice(index + 1, index + 3);
      const sender = quotedSender(line) ?? quotedSender(`${line} ${next}`) ?? quotedSender(`${line} ${next} ${last}`);
      if (sender?.name && sender.address !== own) return sender;
    }
  }
  const from = mailbox(email.from);
  const opening = text.split('\n', MOST_FORWARD_LINES).filter((line) => line.trim()).slice(0, DATED_SENDER_LINES);
  for (const line of opening) {
    const found = DATED_SENDER.exec(line.slice(0, MOST_LINE_LENGTH));
    if (!found) continue;
    const sender = senderOfLine(found[1]!);
    if (sender.name && sender.address !== from?.address.trim().toLowerCase()) return sender;
  }
  if (!from) return { name: '', address: '' };
  const { name, address } = unaliased(from.name, from.address);
  return { name: senderName(name, address), address: address.trim().toLowerCase() };
}

/** The link as stored, written the one way the database takes: on Google's mail hosts, with no user or port. */
function googleLink(candidate: string): string | null {
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'https:' || !GMAIL_CONFIRMATION_HOSTS.has(url.hostname) || url.username || url.password || url.port) return null;
    return url.href.length <= 1_000 ? url.href : null;
  } catch {
    return null;
  }
}

/** Gmail's request to confirm forwarding: its code, from the subject or the body, and its link, if on Google. */
function gmailConfirmation(email: Email, text: string, links: string[]): InboundConfirmation | null {
  if (mailbox(email.from)?.address.toLowerCase() !== GMAIL_FORWARDING) return null;
  const code = /\(#(\d{6,12})\)/.exec((email.subject ?? '').slice(0, MOST_SUBJECT_LENGTH))?.[1] ?? /(?:^|\D)(\d{9})(?:\D|$)/.exec(text)?.[1] ?? null;
  const candidates = [...links, ...(text.match(/https:\/\/[^\s<>"')]{1,2000}/g) ?? [])];
  let link: string | null = null;
  for (const candidate of candidates) {
    link = googleLink(candidate);
    if (link) break;
  }
  return code || link ? { service: 'gmail', code, link, text: null } : null;
}

/**
 * Whether Cloudflare, which receives the emails, found that the domain in its From header sent it: the verdict it writes
 * above every other header, where a sender's own copy can't come first. What such an email says may be shown as that
 * sender's word.
 */
function sentByDomain(email: Email, domain: string): boolean {
  const verdict = email.headers.find(({ key }) => key === 'authentication-results')?.value ?? '';
  const [server = '', ...results] = verdict.slice(0, 4_000).split(';').map((result) => result.trim().toLowerCase());
  const dmarc = results.find((result) => result.startsWith('dmarc='))?.split(/\s+/) ?? [];
  return server === 'mx.cloudflare.net' && dmarc[0] === 'dmarc=pass' && dmarc.includes(`header.from=${domain}`);
}

/** The one six-digit code a text gives, written together or in two halves ("246 810"); null for none, or for several. */
function sixDigits(text: string): string | null {
  for (const written of [/(?<![\d.,/-])\d{6}(?![\d/-]|[.,]\d)/g, /(?<!\d|\d[ -])\d{3}[ -]\d{3}(?!\d|[ -]\d)/g]) {
    const codes = new Set((text.match(written) ?? []).map((code) => code.replace(/\D/g, '')));
    if (codes.size) return codes.size === 1 ? [...codes][0]! : null;
  }
  return null;
}

/**
 * The code iCloud emails to an address before a rule may forward to it, for the owner to enter on iCloud.com, with what
 * the email says: its words are the reader's only way to the code when it isn't the one six-digit number there.
 */
function icloudConfirmation(email: Email, from: string, text: string, inbox: (address: string) => boolean): InboundConfirmation | null {
  if (from !== ICLOUD_CODE_SENDER || !sentByDomain(email, 'apple.com')) return null;
  const said = text.replace(TEXT_LINK, ' ').trim();
  const code = sixDigits(said);
  if (!said || (!code && !recipients(email).some(inbox))) return null;
  return { service: 'icloud', code, link: null, text: said.slice(0, MOST_CONFIRMATION_TEXT) };
}

/**
 * iCloud's notice of a new mail rule, one for each rule, which the rule forwards as its subject holds the word it looks
 * for. It is known by Apple's address, and the reader's and the one it forwards to in its subject, which hold in any
 * language.
 */
function forwardingNotice(from: string, subject: string): boolean {
  return FORWARDING_SERVICE.test(from) && (subject.match(ADDRESS) ?? []).length === 2;
}

/** How much of an email is searched for its own From header: a header block is far shorter. */
const MOST_HEADER_BYTES = 65_536;

/**
 * The address in the email's own From header, in lower case, read from its header block alone so that nothing
 * else is parsed; empty when there is none. Its display name is left aside.
 */
export function headerFromAddress(raw: Uint8Array): string {
  const head = new TextDecoder('latin1').decode(raw.subarray(0, MOST_HEADER_BYTES));
  const end = head.search(/\r?\n\r?\n/);
  // A header can go on over several lines, each next one starting with a space.
  const lines = (end < 0 ? head : head.slice(0, end)).replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/);
  const value = lines.find((line) => /^from[ \t]*:/i.test(line))?.replace(/^[^:]*:/, '') ?? '';
  const address = /<([^<>\s@]+@[^<>\s@]+)>/.exec(value)?.[1] ?? /(?:^|[\s,])([^\s<>"(),;:@]+@[^\s<>"(),;:@]+)/.exec(value)?.[1] ?? '';
  return address.toLowerCase();
}

/** The addresses it was written to and copied to, in lower case. */
function recipients(email: Email): string[] {
  return [...email.to ?? [], ...email.cc ?? []]
    .flatMap((address) => address.group ?? [address])
    .map((mailbox) => mailbox.address.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * The mailboxes that forwarded it by a rule, as Gmail names each first in an X-Forwarded-For header
 * ("alex@example.com add+…@in.example.com"), in lower case. One that wrote it, as a reply its owner copies to
 * themselves, is the reader's.
 */
function forwardingMailboxes(email: Email): string[] {
  return email.headers
    .filter(({ key }) => key === 'x-forwarded-for')
    .flatMap(({ value }) => /^\s*<?([^\s<>@]+@[^\s<>@]+?)>?(?:\s|$)/.exec(value.slice(0, MOST_LINE_LENGTH))?.[1]?.toLowerCase() ?? []);
}

/**
 * Whether a rule sent it on, by its own headers: one forwarded or answered by itself says so in Auto-Submitted, as
 * Outlook's rules do, and Gmail and other services name the mailbox that forwarded it.
 */
function sentByRule(email: Email): boolean {
  return email.headers.some(({ key, value }) => RULE_HEADERS.has(key)
    || (key === 'auto-submitted' && !/^\s*no\s*(?:$|[;(])/i.test(value.slice(0, MOST_LINE_LENGTH))));
}

/** Whether a mail app wrote it by hand (`MAIL_APP`), or Gmail's web or app did (`GMAIL_WRITTEN`). */
function writtenInMailApp(email: Email): boolean {
  return GMAIL_WRITTEN.test(email.messageId?.trim().slice(0, MOST_LINE_LENGTH) ?? '')
    || email.headers.some(({ key, value }) => (key === 'x-mailer' || key === 'user-agent') && MAIL_APP.test(value.trim().slice(0, MOST_LINE_LENGTH)));
}

/** Whether a subject says nothing of its email: empty but for its marks, or a mail app's words for an empty one. */
function saysNothing(subject: string): boolean {
  const said = subject.replace(SUBJECT_MARKS, '');
  return !/[^\p{P}\p{Z}\s]/u.test(said) || NO_SUBJECT.test(said);
}

/** Whether a line holds tracking numbers and nothing else. */
function numbersAlone(line: string): boolean {
  if (line.length > MOST_LINE_LENGTH) return false;
  let left = line.toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (!/\d/.test(left)) return false;
  for (const { normalized } of trackingNumbersInText(line)) left = left.replace(normalized, '');
  return !left;
}

/** Whether a link is one of Airmee's short links, `airm.ee/<code>`, which the scraper's carriedLink reads. */
function airmeeShortLink(link: string): boolean {
  try {
    return new URL(link.trim()).hostname.toLowerCase() === 'airm.ee';
  } catch {
    return false;
  }
}

/**
 * The email's text that is read: its text part, else its HTML's text. A text part may say no more than "open this email in
 * your browser": when it names no parcel, nor does a link (`linked`), and the HTML's text does, the HTML's is read.
 */
function bodyText(plain: string | null, html: string, linked: boolean): string {
  const fromHtml = () => withoutPadding(htmlText(html));
  if (!plain) return fromHtml();
  const text = withoutPadding(plain);
  if (linked || !html || trackingNumbersInText(text.slice(0, BODY_SHARE)).length) return text;
  const shown = fromHtml();
  return trackingNumbersInText(shown.slice(0, BODY_SHARE)).length ? shown : text;
}

/**
 * Reads a raw email (MIME); its attachments are never opened. `inbox` says whether an address is a Peek address: an
 * email written to one by hand, or forwarded to it with no other sender found, is the reader's own (`byReader`), as
 * is one the mailbox that forwards to Peek by a rule wrote itself. `onAirmeeShortLink` hears of each Airmee short
 * link it holds, `read` when the scraper reads the parcel page it opens and `unread` when it reads none, as Airmee
 * changing its links' format would make them; never of the link itself, whose last characters open the delivery.
 */
export async function readInboundMail(raw: Uint8Array, inbox: (address: string) => boolean = () => false,
  onAirmeeShortLink?: (outcome: 'read' | 'unread') => void): Promise<InboundMail> {
  const email = await PostalMime.parse(raw, { attachmentEncoding: 'arraybuffer', maxPartCount: 500, maxNestingDepth: 32 });
  const html = email.html ?? '';
  // A mailing tool may write HTML's entities into the plain part too.
  const plain = email.text?.trim() ? withoutAddresses(decodeEntities(email.text.slice(0, MOST_HTML_LENGTH))) : null;
  const written = htmlLinks(html);
  for (const [link, said] of plain?.links ?? []) addWords(written, link, said);
  // A link that writes the address it opens into itself, as Amazon SES' and DHL eCommerce's `/lnk/` links do, is read
  // as that address, with its words (the scraper's carriedLink): a carrier's link there names its parcel, words or not.
  const words = new Map<string, string>();
  for (const [link, said] of written) {
    const carried = carriedLink(link);
    if (onAirmeeShortLink && airmeeShortLink(link)) onAirmeeShortLink(carried ? 'read' : 'unread');
    addWords(words, carried ?? link, said);
  }
  const links = [...words.keys()];
  const read: string[] = [];
  let room = LINKS_SHARE;
  // A link to a carrier's site names the parcel's number, as a link to the shop's tracking page names its parcels
  // (shopTrackingLink): those are read first, before the shop's other links.
  const carriers = new Set(links.filter((link) => carrierLink(link) || shopTrackingLink(link)));
  // A mailing tool's redirect, followed only for want of a link of the shop's or the carrier's own: following one counts
  // as the reader's click.
  const redirects = carriers.size ? [] : links
    .map((link) => shopTrackingLink(link, words.get(link) ?? ''))
    .filter((link): link is ShopTrackingLink => link?.platform === 'redirect')
    .slice(0, MOST_SHOP_LINKS);
  for (const link of [...carriers, ...links.filter((link) => !carriers.has(link))]) {
    if (link.length >= room) continue;
    read.push(link);
    room -= link.length + 1;
  }
  const subject = (email.subject ?? '').slice(0, MOST_SUBJECT_LENGTH);
  const body = bodyText(plain?.text ?? null, html, carriers.size > 0);
  const text = [subject, body.slice(0, BODY_SHARE), ...read].join('\n');
  const sender = senderOf(email, body);
  const from = mailbox(email.from)?.address.trim().toLowerCase() ?? '';
  const own = Boolean(from) && sender.address === from;
  const addressed = recipients(email).some(inbox);
  const toPeek = own && addressed;
  const givesNumbers = saysNothing(subject) || numbersAlone(subject.replace(SUBJECT_MARKS, ''))
    || numbersAlone(body.slice(0, BODY_SHARE).split('\n').find((line) => line.trim()) ?? '');
  const typed = toPeek && (writtenInMailApp(email) || personalAddress(from));
  const byReader = (toPeek && (givesNumbers || typed || FORWARDED_SUBJECT.test(subject)))
    || (own && forwardingMailboxes(email).includes(from));
  const forwardedByHand = byReader || sender.address !== from || FORWARDED_SUBJECT.test(subject);
  const sentAt = Date.parse(email.date ?? '');
  return {
    sender: sender.name,
    from,
    origin: sender.address,
    sentAt: Number.isFinite(sentAt) && !forwardedByHand ? new Date(sentAt).toISOString() : null,
    forwardedByHand,
    sentByHand: forwardedByHand && addressed && !sentByRule(email),
    subject,
    text,
    parcelDelivery: parcelDeliveryData(html.slice(0, MOST_HTML_LENGTH)),
    trackingLinks: read.filter((link) => carriers.has(link)),
    redirectLinks: redirects,
    confirmation: gmailConfirmation(email, body, links) ?? icloudConfirmation(email, from, body, inbox),
    forwarding: forwardingNotice(from, subject),
    ownReply: Boolean(email.inReplyTo || email.references) && !FORWARDED_SUBJECT.test(subject) && links.some((link) => isDeliveryEmailLink(link)),
    byReader,
    numbersHanded: givesNumbers || (typed && !SUBJECT_MARKS.test(subject)),
  };
}
