import 'server-only';

import { site } from './carrierSender';

/**
 * A carrier's email names the shop it carries for, in its subject ("Colis de Example Shop livré", "Paket von
 * Example Shop ist unterwegs", "Your Example Shop shipment is on its way"), in its first sentence ("Ihre Sendung
 * von Example Shop ist unterwegs") or beside the number ("Sendungsnummer 1234567890 von Example Shop wurde
 * zugestellt", "Absender: Example Shop"). That name is the parcel's, where the
 * carrier's own mailbox name ("noreply", "Info") says nothing.
 */

/** How much of a line can be a name. */
const MOST_NAME_LENGTH = 80;
const MOST_NAME_WORDS = 6;
/** How much of an email's text is searched for the shop: the line that names it is near the top. */
const MOST_TEXT_LENGTH = 6_000;

const PARCEL_WORDS = String.raw`colis|paquet|envoi|commande|livraison|paket|p[aä]ckchen|sendung|lieferung|zustellung|bestellung`
  + String.raw`|parcel|package|shipment|delivery|order|pacco|spedizione|ordine|paquete|env[ií]o|pedido|encomenda|pakket|zending|bestelling`
  + String.raw`|przesy[lł]ka|paczka|leverans|f[öo]rs[äa]ndelse|best[äa]llning`;
const FROM_WORDS = String.raw`de\s+la\s+part\s+de|de\s+chez|de|von|vom\s+auftraggeber|vom|from|da|di|del|van|od|från`;
const SENDER_LABELS = String.raw`absender|versender|auftraggeber|exp[eé]diteur|sender|shipper|mittente|remitente|remetente|afzender|nadawca`;
const YOUR_WORDS = String.raw`your|ihre?|votre|il\s+tuo|la\s+tua|tu|uw|deine?`;
/** "Colis de X", "Paket von X", "Zustellung von X", "leverans från X". */
const PARCEL_FROM = new RegExp(String.raw`(?<![\p{L}])(?:${PARCEL_WORDS})\s+(?:${FROM_WORDS})\s+(?!\s)(.{1,${MOST_NAME_LENGTH}})`, 'giu');
/** "Your X shipment", "Ihre X-Sendung". */
const YOUR_PARCEL = new RegExp(String.raw`(?<![\p{L}])(?:${YOUR_WORDS})\s+(?!\s)(.{1,${MOST_NAME_LENGTH}}?)[\s-]+(?:${PARCEL_WORDS})(?![\p{L}])`, 'giu');
/**
 * The space before a name in an email's text: a line break where the text wraps, but no blank line. A blank line ends
 * a paragraph, and what starts the next one is no name ("Questions about your parcel", then "When will my parcel
 * arrive?" under it). One way only to read a run of spaces: two runs side by side, with the break between them left
 * out, tried every split of a long one and held the server for seconds.
 */
const SAME_PARAGRAPH = String.raw`(?=\s)[^\S\n]*(?:\n[^\S\n]*)?`;
/** "Ihre Sendung von X ist unterwegs": in the email's text only a parcel called yours names its shop. */
const YOUR_PARCEL_FROM = new RegExp(String.raw`(?<![\p{L}])(?:${YOUR_WORDS})\s+(?:${PARCEL_WORDS})\s+(?:${FROM_WORDS})${SAME_PARAGRAPH}(?!\s)(.{1,${MOST_NAME_LENGTH}})`, 'giu');
/** "1234567890 von X wurde zugestellt": the shop right after the parcel's number. */
const NUMBER_FROM = new RegExp(String.raw`\d{6,}\s+(?:${FROM_WORDS})${SAME_PARAGRAPH}(?!\s)(.{1,${MOST_NAME_LENGTH}})`, 'giu');
/**
 * "Votre colis X n° 12345678901234 est en route": the shop between the parcel and its number sign. Only "n°": before
 * "Nr." or "number" stands the number's own name ("Ihre Sendung Waybill Nr.").
 */
const YOUR_PARCEL_NUMBER = new RegExp(String.raw`(?<![\p{L}])(?:${YOUR_WORDS})\s+(?:${PARCEL_WORDS})${SAME_PARAGRAPH}(?!\s)(.{1,${MOST_NAME_LENGTH}}?)`
  + String.raw`\s+n[°º]\s*\p{N}`, 'giu');
/**
 * "Votre colis Example est en chemin": the shop right after the parcel the text calls yours, before what the parcel
 * does. No digit between them: "Your shipment number 123 is on its way" names nobody.
 */
const YOUR_PARCEL_DOES = new RegExp(String.raw`(?<![\p{L}])(?:${YOUR_WORDS})\s+(?:${PARCEL_WORDS})${SAME_PARAGRAPH}(?!\s)([^\d\n]{1,${MOST_NAME_LENGTH}}?)`
  + String.raw`${SAME_PARAGRAPH}(?:est|sera|a|n['’]a|arrive|arrivera|is|was|will|has|ist|wird|wurde|kommt|hat|è|sarà|ha|está|será|foi|wordt|komt)(?![\p{L}])`, 'giu');
/**
 * "Unser Kunde X hat uns einen Transport angekündigt", "Our customer X has given us a parcel for you": the shipper, whom
 * the carrier calls its customer. English writes its service desk and its own pages so too ("Our Customer Service has
 * your parcel"), so there the customer has to have given or told the carrier something.
 */
const OUR_CUSTOMER = new RegExp(String.raw`(?<![\p{L}])(?:(?:unsere?\s+kund(?:e|in)|notre\s+cliente?|onze\s+klant|nostro\s+cliente|nuestro\s+cliente)`
  + String.raw`${SAME_PARAGRAPH}(?!\s)(.{1,${MOST_NAME_LENGTH}}?)${SAME_PARAGRAPH}(?:hat|nous|heeft|ci|nos)`
  + String.raw`|our\s+customer${SAME_PARAGRAPH}(?!\s|(?:service|support|care)(?![\p{L}]))(.{1,${MOST_NAME_LENGTH}}?)${SAME_PARAGRAPH}has\s+\p{L}+\s+us)(?![\p{L}])`, 'giu');
/**
 * "You receive this shipment from:", "U ontvangt deze zending van:", with the shop after the colon or on the next line:
 * a shipping tool's email says so for the shop it sends for. The colon makes it a label: without one, the sentence may
 * go on with anything ("You will receive your parcel from Monday").
 */
const RECEIVED_FROM = new RegExp(String.raw`(?<![\p{L}])(?:you(?:['’]re|\s+are)\s+(?:receiving|getting)|you(?:['’]ll|\s+will)?\s+(?:receive|get)`
  + String.raw`|(?:u|je|jij)\s+(?:ontvangt|krijgt)|(?:ontvangt|krijgt)\s+u|(?:ontvang|krijg)\s+je|(?:sie|du)\s+(?:erhalten|erhältst|bekommen|bekommst)|(?:erhalten|bekommen)\s+sie|vous\s+(?:recevez|recevrez|allez\s+recevoir)`
  + String.raw`|ricev(?:i|e|erai|erà)|recib(?:es?|irás?)|receb(?:es?|erás?)|otrzym(?:ujesz|asz)|du\s+(?:får|kommer\s+att\s+få))`
  + String.raw`\s+(?:(?:this|the|an?|deze|dit|een|het|diese|dieses|eine?|ce|cet|cette|une?|quest[oa]|il|la|le|el|est[ea]|o|a|tę|den|denna|det|detta|je|jouw|ditt|din|a\s+sua|o\s+seu|sua|seu|swoj[ąe]|${YOUR_WORDS})\s+)?`
  + String.raw`(?:${PARCEL_WORDS}|paczk[eę]|przesy[lł]k[eę])\s+(?:${FROM_WORDS})\s*:${SAME_PARAGRAPH}(?!\s)(.{1,${MOST_NAME_LENGTH}})`, 'giu');
/** Words before a sender's label that make it a code's, not a name's: "Référence expéditeur", "N° de l'expéditeur". */
const CODE_WORDS = String.raw`r[eé]f[eé]rence|r[eé]f\.?|referenz|referencia|refer[eê]ncia|riferimento|referentie|num[eé]ro|n[°º]|nr\.?|nummer|number`
  + String.raw`|code|codice|c[oó]digo|compte|konto|account|id`;
/** "Absender: X", "vom Auftraggeber X". */
const SENDER_LABEL = new RegExp(String.raw`(?<![\p{L}])(?<!(?<![\p{L}])(?:${CODE_WORDS})\s+(?:(?:de|du|des|del|do|da|van\s+de)\s+)?(?:l['’])?)`
  + String.raw`(?:${SENDER_LABELS})\s*:?\s+(?!\s)(.{1,${MOST_NAME_LENGTH}})`, 'giu');
/**
 * "Versender & Paketnummer: Example Shop 05318264970312", as DPD Germany's notice labels the shipper and the parcel's
 * number together: the name ends where the number starts, which its text part writes straight after it.
 */
const SENDER_AND_NUMBER_LABEL = new RegExp(String.raw`(?<![\p{L}])(?:${SENDER_LABELS})\s*(?:&|\+|/|und|and)\s*`
  + String.raw`(?:paketnummer|sendungsnummer|parcel\s+number|tracking\s+number)\s*:\s*(?!\s)((?:(?!\d{6})[^\n]){1,${MOST_NAME_LENGTH}})`, 'giu');
/**
 * "Package Shipped from: X", as a post's notice labels the shipper its label names. Only with "package" and the colon:
 * in a sentence, "shipped from" is followed by a place. The name stands on the label's line.
 */
const SHIPPED_FROM_LABEL = new RegExp(String.raw`(?<![\p{L}])package\s+shipped\s+from\s*:[^\S\n]*(?!\s)(.{1,${MOST_NAME_LENGTH}})`, 'giu');
/**
 * A service that prints postage for shops, which a post's notice names as the shipper when the label gives no other:
 * "Package Shipped from: Stamps.com", "Auctane ShipStation". The parcel comes from one of its customers. "Shipped with X"
 * says how it was sent, whatever the service.
 */
const POSTAGE_SERVICE = /^(?:shipped(?:\s+(?:with|using)|$)|stamps\.com|endicia|auctane|ship\s?station|ship\s?works|ship\s?engine|shipping\s?easy|pirate\s?ship|(?:go\s?)?shippo|easy\s?post|easyship|pitney\s?bowes)(?![\p{L}\p{N}])/iu;
/** The lines that head the sender's and the recipient's address, each on its own, as FedEx's notices write them. */
const SENDER_LINE = /^(?:from|de|von|da|van|från|fra|od)$/iu;
const RECIPIENT_LINE = /^(?:to|à|a|an|aan|naar|para|till|til|do)$/iu;
/** The lines of a sender's address with its name: at least the name, the street, the town and the country. */
const LEAST_ADDRESS_LINES = 4;
const MOST_ADDRESS_LINES = 8;
/**
 * "From EXAMPLE SHOP", alone on its line, as UPS's notices print the shipper, in capitals and with no colon, over the
 * day of delivery. A code of the shipper's may follow the name ("EXAMPLE SP. Z O.O. 230-1234B"). With a comma, as a
 * place has its country, or over a line that says where the parcel goes, it names nobody.
 */
const FROM_LINE = /^(?:From|Von|De|Da|Van|Od|Från|Fra)\s+(?!\s)([^,:@]{2,80})$/u;
const TO_LINE = /^(?:to|nach|an|à|au|a|al|naar|do|till|til)\s/iu;
/** A warehouse's code, capitals then digits as fulfilment centres are numbered: "TX1", "ONT8". */
const WAREHOUSE_CODE = /^\p{Lu}{1,4}\d{1,3}$/u;
/** A distribution or fulfilment centre and its number at a name's end: "Example DC 4". */
const NUMBERED_CENTRE = /\s(?:R?DC|C?FC|WH)\s?\d{1,3}$/iu;
/** A fulfilment programme's code before it: "FBX". */
const PROGRAMME_CODE = /^\p{Lu}{2,4}$/u;
/**
 * A shop's thanks for an order, which names it: "Thank you for shopping at X", "Thanks for your order from X", "Merci
 * pour votre commande chez X", "Vielen Dank für Ihren Einkauf bei X", "Bedankt voor je bestelling bij X", "Gracias por
 * tu compra en X", "Grazie per il tuo ordine su X", "Obrigado pela sua compra na X", "Dziękujemy za zakupy w sklepie X".
 */
const THANKED = new RegExp(String.raw`(?<![\p{L}])(?:`
  + String.raw`thank(?:s|\s+you)(?:\s+so\s+much|\s+again)?\s+for\s+(?:shopping|ordering|(?:your|the)\s+(?:order|purchase))\s+(?:at|with|from|on)`
  + String.raw`|thank(?:s|\s+you)(?:\s+so\s+much|\s+again)?\s+for\s+choosing`
  + String.raw`|merci\s+(?:beaucoup\s+)?(?:d['’]avoir\s+(?:command[ée]|achet[ée]|fait\s+(?:vos|votre)\s+achats?)|pour\s+votre\s+(?:commande|achat)|de\s+votre\s+(?:commande|achat))\s+(?:chez|sur)`
  + String.raw`|merci\s+(?:beaucoup\s+)?d['’]avoir\s+choisi`
  + String.raw`|(?:vielen\s+|herzlichen\s+)?dank(?:e)?\s+f[üu]r\s+(?:ihren?|deinen?|ihre|deine)\s+(?:einkauf|bestellung)\s+(?:bei|im|auf)`
  + String.raw`|bedankt\s+voor\s+(?:je|jouw|uw)\s+(?:bestelling|aankoop)\s+(?:bij|op)`
  + String.raw`|gracias\s+por\s+(?:comprar|(?:tu|su)\s+(?:compra|pedido))\s+en`
  + String.raw`|grazie\s+per\s+(?:aver\s+acquistato|il\s+(?:tuo|suo)\s+(?:ordine|acquisto)|l['’]acquisto)\s+(?:su|da|presso)`
  + String.raw`|obrigad[oa]\s+(?:por\s+comprar|pela\s+sua\s+(?:compra|encomenda)|pelo\s+seu\s+pedido)\s+(?:na|no|em)`
  + String.raw`|dzi[eę]kujemy\s+za\s+(?:zakupy|zakup|zam[oó]wienie)\s+(?:w|na)(?:\s+sklepie)?`
  + String.raw`)\s+(?!\s)(.{1,${MOST_NAME_LENGTH}})`, 'giu');
/**
 * "Example Shop has chosen bpost for the delivery of your parcel", "Example a choisi bpost pour la livraison de votre
 * colis", "Example heeft bpost gekozen": a carrier's email that opens with the shop, before the carrier's own name.
 */
const SHOP_CHOSE = new RegExp(String.raw`^\s*(?:\p{L}{1,8}\s*:\s*)*(?!\s)([^\n]{1,${MOST_NAME_LENGTH}}?)\s+`
  + String.raw`(?:has\s+chosen|chose|a\s+choisi|koos(?:\s+voor)?|heeft(?:\s+voor)?(?=.*\sgekozen)|hat(?:\s+sich\s+f[üu]r)?(?=.*\s(?:gew[äa]hlt|entschieden))|ha\s+scelto|ha\s+elegido)`
  + String.raw`\s+(?!\s)([^\n]+)`, 'iu');
/** The words that name a sender without saying who it is: "The sender has chosen", "L'expéditeur a choisi". */
const SOME_SENDER = new RegExp(String.raw`^(?:(?:the|le|la|les|der|die|das|de|het|il|el)\s+|l['’]\s?)?`
  + String.raw`(?:${SENDER_LABELS}|shop|store|seller|merchant|retailer|webshop|boutique|marchand|commer[cç]ant|vendeur|h[äa]ndler|verk[äa]ufer|winkel|verkoper|negozio|venditore|tienda|vendedor)$`, 'iu');
/**
 * "Your parcel from example_99 is on its way": a post passes on a marketplace seller's name, one word in small letters.
 * Only in English, and only the words that stand there without naming anybody are left out: in other languages a small
 * word is an adverb ("Paket von heute").
 */
const FROM_HANDLE = /(?<![\p{L}])your\s+(?:parcel|package|shipment|delivery|order)\s+from\s+(\p{Ll}[\p{Ll}\d._-]{2,}[\p{Ll}\d_-])\s+(?:is|was|has|will)(?![\p{L}])/iu;
const NO_HANDLE = new Set(['abroad', 'overseas', 'home', 'work', 'here', 'there', 'earlier', 'yesterday', 'last', 'someone', 'somebody', 'them', 'customs', 'warehouse']);
/** The marks a mail app's text writes around a word in bold or italics: "*Example Shop*", "_Example_". */
const EMPHASIS = /(^|\s)[*_]+(?=\S)|(?<=\S)[*_]+(?=\s|$)/gu;
const A_PARCEL_WORD = new RegExp(`^(?:${PARCEL_WORDS})$`, 'iu');
/** How many places of a text are tried for one wording: the first that names somebody is taken. */
const MOST_TRIES = 12;

/**
 * Where a name ends on its line: at punctuation, a dash set apart, or a sentence's end, which is not the period of
 * "St." or of initials that open the name ("St. Example Store", "J. Sample").
 */
const NAME_END = /[(:,;!?|•·<>]|\s[-–—]\s|(?<!^(?:(?:St|Ste|\p{Lu})\.\s+)*(?:St|Ste|\p{Lu}))\.(?=\s|$)/u;
/** Where a name ends on a line of its own (FROM_LINE), whose periods end short words alone: "EXAMPLE BROS. SHOES". */
const NAME_END_ON_ITS_LINE = /[(:,;!?|•·<>]|\s[-–—]\s/;
/** Small words a name holds between its capitalised ones: "Galeries de Paris", "Marks and Spencer". */
const CONNECTORS = new Set(['de', 'la', 'le', 'du', 'des', 'von', 'der', 'und', 'and', 'et', 'y', 'e', 'di', 'del', 'the', 'of', '&', '+']);
/**
 * Words that follow a name, whatever their capitals: a subject in title case writes "Is On Its Way", and a German sole
 * trader names its owner after the shop ("Example Inh. Alex Sample").
 */
const AFTER_NAME = new Set([
  'is', 'was', 'has', 'will', 'are', 'on', 'out', 'arrives', 'arriving', 'delivered', 'shipped',
  'ist', 'wird', 'wurde', 'wurden', 'hat', 'kommt', 'geht', 'durch', 'unterwegs', 'zugestellt', 'verzögert', 'inh', 'inhaber', 'inhaberin',
  'est', 'sera', 'a', 'arrive', 'livré', 'livrée', 'en', 'è', 'sarà', 'in', 'está', 'será', 'ha', 'foi', 'wordt', 'komt',
]);
/**
 * A first word that names nobody: "Paket von Ihrem Händler", "Colis de votre commande", "von Montag bis Freitag", and a
 * question's, as a help section asks "When will my parcel arrive?" on the line under "Questions about your parcel".
 */
const NOT_A_NAME = new RegExp('^(?:ihr\\p{L}*|dein\\p{L}*|unser\\p{L}*|votre|vos|notre|nos|your|our|einem|einer|un|une|uno|una|an?|uns|ihnen|dir|vous|nous|you|us'
  + '|quand|pourquoi|comment|combien|when|where|why|how|what|wann|warum|wieso|wie|wo|cu[aá]ndo|d[oó]nde|c[oó]mo|quando|perch[eé]'
  + '|wanneer|waarom|hoe|kiedy|dlaczego|gdzie'
  + '|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche'
  + '|monday|tuesday|wednesday|thursday|friday|saturday|sunday|heute|morgen|today|tomorrow)$', 'iu');
/** A company's legal form, which nobody says: "Example Shop AG", "Example S.L.", "Example GmbH & Co. KG". */
const LEGAL_FORMS = new Set([
  'ag', 'gmbh', 'mbh', 'kg', 'ohg', 'ug', 'se', 'ek', 'sa', 'sarl', 'sàrl', 'sas', 'sasu', 'eurl', 'srl', 'spa', 'sl', 'slu',
  'ltd', 'limited', 'llc', 'inc', 'corp', 'co', 'plc', 'bv', 'nv', 'oy', 'ab', 'aps', 'as', 'sro', 'kft', 'doo', '&', '+', 'and', 'und', 'et',
]);

const capital = (word: string) => /^[\p{Lu}\p{N}]/u.test(word);
/** A name starts with a capital letter: a number there is an hour, a count or a price. */
const startsName = (word: string) => /^\p{Lu}/u.test(word) && !NOT_A_NAME.test(word) && !A_PARCEL_WORD.test(word);

const TITLES = ['Dipl\\.-Ing', 'DI', 'MMag', 'Mag', 'Dr', 'Prof', 'Ing', 'Hr', 'Fr', 'Mr', 'Mrs', 'Ms', 'Mme', 'Mlle', 'M', 'Dott', 'Sig', 'Sr', 'Sra'];
/**
 * A title written short before a person's name, which a seller's label may hold ("Versender: Dr. Alex Sample"), in
 * capitals too ("From DR. ALEX SAMPLE"): its period ends no name, and the parcel is called after the name.
 */
const LEADING_TITLES = new RegExp(`^(?:(?:${TITLES.flatMap((title) => [title, title.toUpperCase()]).join('|')})\\.\\s+)+(?=\\p{Lu})`, 'u');

/** The Polish legal form and what follows it, whose periods would end the name in its middle: "Example Sp. z o.o.". */
const POLISH_FORM = /\s+sp\.?\s*z\s*o\.?\s*o(?![\p{L}]).*$/iu;

/** A shop named by its web address, as it writes it, with no "www.": "www.example-shop.com" is "example-shop.com". */
const WEB_ADDRESS = /^(?:www\.)?((?:[\p{L}\p{N}-]+\.)+\p{L}{2,24})$/iu;

/**
 * A name that ends in "!", up to three words, the first capitalised ("Paket von Example mal! ist unterwegs"): a word
 * that follows names right after it, in small letters, shows the "!" is the name's, not a sentence's end.
 */
const NAME_WITH_BANG = /^((?:[^\s!]+[^\S\n]+){0,2}[^\s!]+!)[^\S\n]+(\p{Ll}+)(?![\p{L}])/u;

/** A name ending in "!" at the start of what follows "from", or nothing (NAME_WITH_BANG). */
function nameWithBang(rest: string): string {
  const found = NAME_WITH_BANG.exec(rest);
  if (!found || !AFTER_NAME.has(found[2]!)) return '';
  const words = found[1]!.split(/\s+/);
  const inside = found[1]!.slice(0, -1);
  return startsName(words[0]!) && !NAME_END.test(inside) && !/[.:]/.test(inside)
    && !words.slice(1).some((word) => AFTER_NAME.has(word.replace(/!$/, '').toLowerCase())) ? found[1]! : '';
}

/** A country's or a branch's two capitals before the shop's name, a dash between them: "US - Example". */
const LEADING_CODE = /^\p{Lu}{2}\s+[-–—]\s+(?=\p{Lu})/u;

/**
 * The name after a sender's two-letter code ("Your shipment from US - Example is on the way"), or nothing: the sentence
 * must go on as it does after a name, or end there. A dash after a short name may open anything else.
 */
function nameAfterCode(start: string): string {
  const code = LEADING_CODE.exec(start)?.[0];
  if (!code) return '';
  const rest = start.slice(code.length).replace(/\s+/g, ' ');
  const name = nameAtStart(rest);
  if (!name || AFTER_NAME.has(name.split(' ', 1)[0]!.toLowerCase()) || !rest.startsWith(name)) return '';
  const next = /^(?:\.(?=\s|$)|\s(\p{L}+))/u.exec(rest.slice(name.length));
  return next && (!next[1] || AFTER_NAME.has(next[1].toLowerCase())) ? name : '';
}

/**
 * The name at the start of what follows "from": its capitalised words, and the small words between them, a name that
 * ends in "!" (nameWithBang), or the web address that stands for the shop ("Your shipment from www.example-shop.com is
 * on the way"). `end` is where such a name ends there.
 */
function nameAtStart(rest: string, end = NAME_END): string {
  const start = rest.trim().replace(LEADING_TITLES, '').replace(POLISH_FORM, '');
  const bang = nameWithBang(start);
  if (bang) return bang;
  const coded = nameAfterCode(start);
  if (coded) return coded;
  const all = start.split(end, 1)[0]!.trim().split(/\s+/).filter(Boolean);
  const site = WEB_ADDRESS.exec(all[0] ?? '')?.[1];
  if (site) return site;
  const capitalised = all.length > 0 && startsName(all[0]!);
  if (!capitalised && !(all.length > 0 && smallStart(all))) return '';
  const words = capitalised ? all : untilLegalForm(all);
  const name: string[] = [];
  for (const [index, word] of words.entries()) {
    if (name.length >= MOST_NAME_WORDS) break;
    const lower = word.toLowerCase();
    if (index > 0 && AFTER_NAME.has(lower)) break;
    if (capital(word) || index === 0) name.push(word);
    else if (CONNECTORS.has(lower) && words[index + 1] && capital(words[index + 1]!) && !AFTER_NAME.has(words[index + 1]!.toLowerCase())) name.push(word);
    else break;
  }
  return name.join(' ');
}

/**
 * A company that writes its name's first word in small letters, as the legal form after it shows: "Colis de examplia
 * Werkstatt GmbH" is "examplia Werkstatt". Without that form a word in small letters is no name ("Paket von heute").
 */
function smallStart(words: string[]): boolean {
  const first = words[0]!;
  const name = untilLegalForm(words);
  return /^\p{Ll}/u.test(first) && !NOT_A_NAME.test(first) && !A_PARCEL_WORD.test(first) && !CONNECTORS.has(first.toLowerCase())
    && !AFTER_NAME.has(first.toLowerCase()) && name.length < words.length && name.length < MOST_NAME_WORDS
    && name.slice(1).every((word) => capital(word) || CONNECTORS.has(word.toLowerCase()));
}

/**
 * A name the wording holds on both sides ("Ihre X Sendung"): all its words, which start and end with capitalised ones
 * and may hold small ones between them ("Die schöne Werkstatt"), or nothing. A first word in small letters before
 * capitalised ones is left out: a shop that writes its name that way ("examplia Store Deutschland") is still known by
 * the rest, and a word such as "neue" or "upcoming" is no name ("Ihre neue Example Sendung"). A web address before a
 * dash is the shop, whatever follows it ("Votre colis EXAMPLE.COM - TEST est en transit").
 */
function nameBetween(between: string): string {
  const [first, more] = between.trim().split(/\s+[-–—]\s+/, 2);
  const site = more && WEB_ADDRESS.exec(first!)?.[1];
  if (site) return site;
  const all = untilLegalForm(between.trim().split(/\s+/));
  const small = all.length > 1 && /^\p{Ll}/u.test(all[0]!);
  const words = small ? all.slice(1) : all;
  if (words.length > MOST_NAME_WORDS || NAME_END.test(all.join(' ')) || !startsName(words[0]!) || !capital(words.at(-1)!)) return '';
  // Words that follow a name end it, the small first word too: "Ihre ist Example Sendung" names nobody.
  return (small ? all : all.slice(1)).some((word) => AFTER_NAME.has(word.toLowerCase())) ? '' : words.join(' ');
}

/** A legal form that ends a company's name, written with a capital: "GmbH", "AG", "S.A.R.L.", "Ltd". */
const NAME_ENDING_FORMS = new Set([...LEGAL_FORMS].filter((form) => !CONNECTORS.has(form) && !['co', 'as', 'limited'].includes(form)));

/**
 * The words up to a company's legal form, which ends its name: what follows is its slogan ("Ihre Example GmbH & Co. KG
 * Gutes für Ihr Tier Sendung" names Example). Words with none stay as they are.
 */
function untilLegalForm(words: string[]): string[] {
  const form = words.findIndex((word, index) => index > 0 && capital(word) && NAME_ENDING_FORMS.has(word.replace(/\./g, '').toLowerCase()));
  return form > 0 ? words.slice(0, form) : words;
}

/** Words written in capitals as a name is said: "EXAMPLE SHOP" is "Example Shop", "EXAMPLE.COM" "Example.com", while "IKEA" and "H&M" stay. */
function saidAloud(name: string): string {
  const letters = name.replace(/[^\p{L}]/gu, '');
  if (letters.length <= 4 || letters !== letters.toUpperCase() || letters === letters.toLowerCase()) return name;
  return name.split(' ').map((word, index) => {
    const lower = word.toLowerCase();
    if (index > 0 && CONNECTORS.has(lower)) return lower;
    // A short word that ends with a period is cut short, "ST. EXAMPLE STORE"; without one, in capitals and no connector,
    // it is most likely initials: "ABC Store".
    if (/^\p{L}{2,}\.$/u.test(word)) return word[0]! + lower.slice(1);
    if (word.length <= 3 && !CONNECTORS.has(lower)) return word;
    if (WEB_ADDRESS.test(word)) return lower[0]!.toUpperCase() + lower.slice(1);
    return word.replace(/\p{L}+/gu, (part) => part[0]! + part.slice(1).toLowerCase());
  }).join(' ');
}

/**
 * The name without its trademark signs or legal form, in the capitals it is said with. A name spaced out letter by
 * letter ("E X A M P L E") is its word, whose letters are no connectors.
 */
function tidy(name: string): string {
  const words = name.replace(/[®™©℠]/g, ' ').replace(/\s+sp\.?\s*z\s*o\.?\s*o\.?$/i, '').split(/\s+/).filter(Boolean);
  // "Example USA, Inc." ends its name with a comma before the form, which goes with it.
  while (words.length > 1 && LEGAL_FORMS.has(words.at(-1)!.replace(/[.,/]/g, '').toLowerCase())) {
    words.pop();
    words.push(words.pop()!.replace(/,+$/, ''));
  }
  const spaced = words.length > 2 && words.every((word) => /^\p{L}$/u.test(word));
  return saidAloud(words.join(spaced ? '' : ' ')).replace(/[.\s]+$/, '');
}

/**
 * The first place the wording names somebody. `whole` is for a name that stands between two words of the wording
 * ("Your X shipment"): every word between them must then be the name's.
 */
function named(pattern: RegExp, text: string, whole = false, trim = (name: string) => name): string {
  let tries = 0;
  for (const found of text.matchAll(pattern)) {
    if ((tries += 1) > MOST_TRIES) break;
    const rest = (found[1] ?? found[2])!.replace(EMPHASIS, '$1');
    const name = trim(whole ? nameBetween(rest) : nameAtStart(rest));
    if (!name || !/\p{L}/u.test(name)) continue;
    return tidy(name);
  }
  return '';
}

/**
 * The sender's name at the top of its address, between a line that says only "From" and one that says only "To" ("De",
 * "À"). An address without a name starts with its street, which is no name: it is a line shorter, or holds a number the
 * line under it doesn't.
 */
function namedInAddress(text: string): string {
  const lines = text.split('\n').map((line) => line.replace(EMPHASIS, '$1').trim()).filter(Boolean);
  for (const [index, line] of lines.entries()) {
    if (!SENDER_LINE.test(line)) continue;
    const after = lines.slice(index + 1, index + 2 + MOST_ADDRESS_LINES);
    const address = after.slice(0, Math.max(after.findIndex((next) => RECIPIENT_LINE.test(next)), 0));
    if (address.length < LEAST_ADDRESS_LINES || address.some((part) => part.length > MOST_NAME_LENGTH || /[@:]/.test(part))) continue;
    if (/\d/.test(address[0]!) && !/\d/.test(address[1]!)) continue;
    const name = nameAtStart(address[0]!);
    if (name) return tidy(name);
  }
  return '';
}

/** The shipper alone on its line after "From" (FROM_LINE), up to a legal form written with its period ("EXAMPLE INC. 1234"). */
function namedOnItsLine(text: string): string {
  const lines = text.split('\n').map((line) => line.replace(EMPHASIS, '$1').trim()).filter(Boolean);
  for (const [index, line] of lines.entries()) {
    const rest = FROM_LINE.exec(line)?.[1];
    if (!rest || rest !== rest.toUpperCase() || TO_LINE.test(lines[index + 1] ?? '')) continue;
    const words = rest.split(/\s+/);
    const form = words.findIndex((word, at) => at > 0 && word.endsWith('.') && LEGAL_FORMS.has(word.replace(/\./g, '').toLowerCase()));
    const name = nameAtStart((form > 0 ? words.slice(0, form) : words).join(' '), NAME_END_ON_ITS_LINE);
    if (/\p{L}{2}/u.test(name)) return tidy(withoutWarehouse(name));
  }
  return '';
}

/**
 * A post's notice names a marketplace's fulfilment centre as the shipper: its name, then the warehouse's code and the
 * programme's before it ("Example Market FBX TX1"). The shop is the name without them; a name of nothing but the codes
 * stays as it was.
 */
function withoutWarehouse(name: string): string {
  const words = name.replace(NUMBERED_CENTRE, '').split(' ');
  if (!WAREHOUSE_CODE.test(words.at(-1)!)) return words.join(' ');
  words.pop();
  if (PROGRAMME_CODE.test(words.at(-1) ?? '')) words.pop();
  return words.length ? words.join(' ') : name;
}

/**
 * A shop's own name as its emails sign them, tidied as a name a carrier's email gives: "EXAMPLE® SHOP AG" is
 * "Example Shop", and "Team Example" from example.com is "Example". A name that is only signs and legal forms stays as
 * it was. `origin` is the address that wrote the email.
 */
export function shopNameOf(sender: string, origin = '', text = ''): string {
  // An address of a mail service's without a name is a person's, who is no shop; a role left without an address is nobody's.
  if (isRoleName(sender) || domainOnly(sender, origin) && MAIL_SERVICE_DOMAIN.test(sender.trim())) return '';
  // An address without a name gives only its domain: the shop's thanks in its text say how it calls itself, or else,
  // for a domain the shop didn't write itself ("Example.de" is its own), the domain's name as the text writes it.
  if (text && domainOnly(sender, origin)) {
    const top = text.slice(0, MOST_TEXT_LENGTH);
    const written = named(THANKED, top) || (sender === sender.toLowerCase() ? writtenName(sender, top) : '');
    if (written) return written;
  }
  const shop = withoutTeam(sender, origin);
  return tidy(shop) || shop;
}

/**
 * The domain's name as a word of the shop's text, with its capitals: "example.co" writing "Your Example order" is
 * "Example". Written in small letters only, or as part of a link, an address or a domain ("example.co"), it is no name.
 */
function writtenName(domain: string, text: string): string {
  const name = site(domain)?.name ?? '';
  if (!/^[\p{L}\p{N}]{3,}$/u.test(name)) return '';
  const spellings = new Map<string, number>();
  for (const [word] of text.matchAll(new RegExp(String.raw`(?<![\p{L}\p{N}@./_-])${name}(?![\p{L}\p{N}@/_-]|\.[\p{L}\p{N}])`, 'giu'))) {
    if (word !== word.toLowerCase()) spellings.set(word, (spellings.get(word) ?? 0) + 1);
  }
  // The way most of its words write it, before a heading's capitals.
  const capitals = (word: string) => (word === word.toUpperCase() ? 1 : 0);
  const [best] = [...spellings].sort(([a, many], [b, more]) => capitals(a) - capitals(b) || more - many);
  return best ? tidy(best[0]) : '';
}

/**
 * The domains of the mail services people have their own addresses at, whatever the country ending ("hotmail.fr",
 * "gmx.ch"). Those that are also a shop's or a carrier's own domain ("orange.fr", "laposte.fr") are not among them.
 */
const MAIL_SERVICE_DOMAIN = new RegExp(String.raw`^(?:(?:gmail|googlemail|hotmail|outlook|live|msn|windowslive|yahoo|ymail|rocketmail|aol|gmx|`
  + String.raw`proton|protonmail|yandex|libero|virgilio|tiscali|alice|seznam|bluewin|hispeed|bigpond|rediffmail)(?:\.[a-z]{2,3}){1,2}`
  + String.raw`|(?:icloud|me|mac|mail|inbox|zoho|fastmail|hey|qq|163|126|naver|daum|hanmail)\.com|pm\.me|mail\.ru|web\.de|t-online\.de|posteo\.(?:de|net)`
  + String.raw`|freenet\.de|arcor\.de|laposte\.net|wanadoo\.fr|neuf\.fr|club-internet\.fr|wp\.pl|o2\.pl|onet\.pl|interia\.pl|op\.pl|kpnmail\.nl|ziggo\.nl`
  + String.raw`|telenet\.be|skynet\.be|sapo\.pt|terra\.com\.br|uol\.com\.br|bol\.com\.br)$`, 'i');

/** Whether an address is a person's own, at a mail service (`MAIL_SERVICE_DOMAIN`). */
export const personalAddress = (address: string): boolean => MAIL_SERVICE_DOMAIN.test(address.split('@')[1] ?? '');

/** Whether the sender's name is only the domain of its address, as an address without a name is called. */
export function domainOnly(sender: string, origin: string): boolean {
  const domain = sender.trim().toLowerCase();
  const address = origin.trim().toLowerCase();
  return /^[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+$/u.test(domain) && (address.endsWith(`@${domain}`) || address.endsWith(`.${domain}`));
}

/** A shop's customer service, as its mails sign: "Kundenbetreuung Example", "Example Customer Service". */
const CUSTOMER_SERVICE = String.raw`kunden(?:service|betreuung|dienst|support)|customer\s+(?:service|care|support)|service\s+clients?|service\s+client[eè]le`
  + String.raw`|servizio\s+clienti|atenci[oó]n\s+al\s+cliente|klantenservice|obs[lł]uga\s+klienta`;

/** A shop's mailbox for its shipping emails: "Example Shipping Notifications", "Example-Versandbenachrichtigungen". */
const NOTICE_NAMES = String.raw`(?:(?:shipping|shipment|delivery|dispatch|order|tracking)\s+)?(?:notifications?|updates?|alerts?|confirmations?)`
  + String.raw`|(?:versand|liefer|bestell|sendungs)-?(?:benachrichtigung(?:en)?|best[äa]tigung(?:en)?|info(?:s|rmationen)?|updates?)|benachrichtigung(?:en)?`
  + String.raw`|notifications?\s+(?:d['’]\s?(?:envoi|exp[ée]dition)|de\s+(?:livraison|commande))|notifiche(?:\s+di\s+(?:spedizione|consegna))?|notificaciones(?:\s+de\s+env[ií]o)?`
  + String.raw`|(?:verzend|bestel)(?:meldingen|updates?|bevestiging(?:en)?)|meldingen`;

/**
 * A shop that signs as its team ("Team Example", "The Example Team", "Dein Example-Team", "L'équipe Example"), its
 * customer service ("Kundenbetreuung Example"), its service desk ("Example Service") or its shipping emails' mailbox
 * ("Example Shipping Notifications") is the shop. Only when its address's domain holds the rest of the name and not the
 * team or service word: "Team Example" writing from teamexample.com and "Example Service" from exampleservice.com are
 * shops of those names.
 */
const TEAM_NAMES = [
  /^(?:(?:the|your|dein|ihr|euer|das|het|jouw|uw)\s+)?(.+?)(?:\s+|-)team$/iu,
  /^(?:team|l['’]\s?[ée]quipe(?:\s+de)?|[ée]quipe|equipa|el\s+equipo\s+de|equipo|il\s+team\s+di|zesp[oó][lł])\s+(.+)$/iu,
  new RegExp(String.raw`^(?:${CUSTOMER_SERVICE})(?:\s+(?:von|de|du|di|of))?(?=[\s|:])(.+)$`, 'iu'),
  new RegExp(String.raw`^(.+?)(?:\s+|-)(?:${CUSTOMER_SERVICE})$`, 'iu'),
  /^(.+?)(?:\s+|-)(?:service|support)$/iu,
  new RegExp(String.raw`^(.+?)(?:\s+|-)(?:${NOTICE_NAMES})$`, 'iu'),
];

/** What stands between a shop's name and those words ("Kundenservice | Example", "Example - Customer Service"). */
const NAME_SEPARATORS = /^[\s|:·•,/–—-]+|[\s|:·•,/–—-]+$/gu;

/** A sender's name that is only its mailbox's part: "Customer Support", "Kundenservice", "Order Updates". */
const ROLE_NAME = new RegExp(String.raw`^(?:(?:the|our|your|unser|dein|ihr|notre|votre)\s+)?`
  + String.raw`(?:${CUSTOMER_SERVICE}|${NOTICE_NAMES}|service|support|help\s?desk|info|sales)(?:[\s-]+team)?$`, 'iu');

/** That a mailbox reads no answers, in the languages Peek speaks and a few more, as some senders write into their name. */
const NO_REPLY = String.raw`(?:please\s+)?(?:do[\s-]?not|don['’]?t|no)[\s-]?reply|(?:bitte\s+)?nicht\s+antworten|keine\s+antwort|(?:merci\s+de\s+)?ne\s+pas\s+r[ée]pondre`
  + String.raw`|no\s+responder|non\s+rispondere|n[ãa]o\s+responder?|(?:prosimy\s+)?nie\s+odpowiada[ćc]|niet\s+beantwoorden|не\s+отвечать|не\s+відповідати|请勿回复`;
const ONLY_NO_REPLY = new RegExp(String.raw`^[([]?\s*(?:${NO_REPLY})\s*[)\]]?$`, 'iu');
const NO_REPLY_NOTES = [
  new RegExp(String.raw`^(.*?\S)\s*(?:[([]\s*(?:${NO_REPLY})\s*[)\]]|(?:[-–—|:,]\s*|\s)(?:${NO_REPLY}))$`, 'iu'),
  new RegExp(String.raw`^(?:[([]\s*(?:${NO_REPLY})\s*[)\]]|(?:${NO_REPLY})(?=[\s:|–—-]))[\s:|–—-]*(\S.*)$`, 'iu'),
];

/** The sender's name without the note that nobody reads answers: "Example Shop (Do Not Reply)" is "Example Shop". */
export function withoutReplyNote(name: string): string {
  return ONLY_NO_REPLY.test(name) ? name : NO_REPLY_NOTES.reduce((rest, note) => note.exec(rest)?.[1] ?? rest, name);
}

/** Whether a sender's name says only what its mailbox is for, not who writes: its domain then names the shop. */
export function isRoleName(sender: string): boolean {
  return ROLE_NAME.test(sender.trim()) || ONLY_NO_REPLY.test(sender.trim());
}

function withoutTeam(sender: string, origin: string): string {
  const compact = (text: string) => text.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  // Each part of the domain on its own: a "team." mail subdomain is no part of the shop's name.
  const parts = (origin.split('@')[1] ?? '').split('.').map(compact);
  const whole = compact(sender);
  if (whole && parts.some((part) => part.includes(whole))) return sender;
  for (const pattern of TEAM_NAMES) {
    const rest = pattern.exec(sender.trim())?.[1]?.replace(NAME_SEPARATORS, '') ?? '';
    // A shop that signs with its web address ("example-shop.ch Customer Service") is named by it as written, without
    // "www.": the domain it writes from holds the address's name, whatever its ending.
    const site = WEB_ADDRESS.exec(rest)?.[1];
    const shop = compact(site ? site.split('.')[0]! : rest);
    if (!shop || parts.some((part) => part.includes(`team${shop}`) || part.includes(`${shop}team`))) continue;
    if (parts.some((part) => part.includes(shop))) return site ?? rest;
  }
  return sender;
}

/**
 * eBay passes on what is written to a member's eBay address from its members' domain, under "eBay - <member>": that
 * member's name, never a shop's. A carrier's notice that comes this way names the seller the parcel comes from ("Your
 * parcel from Example Traders is on its way"), and the parcel takes that name; any other takes eBay's. Null for an
 * email from anywhere else.
 */
export function relayedShopName(origin: string, subject: string, text: string): string | null {
  return fromMemberRelay(origin) ? shopNamedIn(subject, text) || 'eBay' : null;
}

/** Whether an email comes through eBay's relay to its members' addresses (`relayedShopName`). */
export function fromMemberRelay(origin: string): boolean {
  return MEMBER_RELAY.test(origin.trim().toLowerCase().split('@')[1] ?? '');
}

const MEMBER_RELAY = /^members\.ebay\.[a-z]{2,3}(?:\.[a-z]{2})?$/;

/** The shop an email's text says its reader receives the parcel from (RECEIVED_FROM), or empty. */
export function shopSentFrom(text: string): string {
  const name = named(RECEIVED_FROM, text.slice(0, MOST_TEXT_LENGTH));
  return POSTAGE_SERVICE.test(name) ? '' : name;
}

/**
 * The shop a carrier's subject says chose the carrier (SHOP_CHOSE), as the subject writes it, small letters too: it
 * stands between the subject's start and the carrier's own name, so all of it is the name.
 */
function shopThatChose(subject: string, own: readonly string[]): string {
  const found = SHOP_CHOSE.exec(subject);
  if (!found || !own.some((carrier) => new RegExp(String.raw`^\P{L}*${carrier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\p{L}\p{N}])`, 'iu').test(found[2]!))) return '';
  const name = found[1]!.replace(EMPHASIS, '$1').trim();
  const words = name.split(/\s+/);
  if (words.length > MOST_NAME_WORDS || !/\p{L}/u.test(name) || NOT_A_NAME.test(words[0]!) || SOME_SENDER.test(name)
    || words.some((word) => A_PARCEL_WORD.test(word)) || /[:;!?|•<>]/.test(name)) return '';
  return WEB_ADDRESS.exec(name)?.[1] ?? tidy(name);
}

/** The marketplace seller a carrier's subject names in small letters (FROM_HANDLE), as it is written. */
function sellersHandle(subject: string): string {
  const word = FROM_HANDLE.exec(subject)?.[1] ?? '';
  return word === word.toLowerCase() && !NO_HANDLE.has(word) && !NOT_A_NAME.test(word) && !A_PARCEL_WORD.test(word)
    && !SOME_SENDER.test(word) ? word : '';
}

/**
 * The shop a carrier's email says it carries for, or empty. `carrierNames` are the carrier's own names, which its
 * emails also write where a shop's would stand ("Your DHL Express shipment"), whole or by their first words ("Your DPD
 * parcel" from DPD Germany).
 */
export function shopNamedIn(subject: string, text: string, carrierNames: readonly string[] = []): string {
  const title = subject.slice(0, 1_000);
  const body = text.slice(0, MOST_TEXT_LENGTH);
  const own = carrierNames.map((name) => name.toLowerCase()).filter(Boolean);
  const candidates = [
    () => shopThatChose(title, own),
    () => named(PARCEL_FROM, title),
    () => named(YOUR_PARCEL, title, true),
    () => named(YOUR_PARCEL_FROM, body),
    () => named(YOUR_PARCEL_NUMBER, body, true),
    () => named(YOUR_PARCEL_DOES, body, true),
    () => named(OUR_CUSTOMER, body, true),
    () => shopSentFrom(body),
    () => named(NUMBER_FROM, body),
    () => named(SENDER_LABEL, body),
    () => named(SENDER_AND_NUMBER_LABEL, body),
    () => named(SHIPPED_FROM_LABEL, body, false, withoutWarehouse),
    () => sellersHandle(title),
    () => namedInAddress(body),
    () => namedOnItsLine(body),
  ];
  for (const candidate of candidates) {
    const name = candidate();
    if (name && !POSTAGE_SERVICE.test(name) && !own.some((carrier) => isCarriersName(name.toLowerCase(), carrier))) return name;
  }
  return '';
}

/**
 * A name is the carrier's when it starts with the carrier's name, or is that name's first words; a web address is when
 * it starts with the name written as one word ("royalmail.com" for Royal Mail).
 */
function isCarriersName(name: string, carrier: string): boolean {
  if (WEB_ADDRESS.test(name) && name.replace(/[^\p{L}\p{N}]/gu, '').startsWith(carrier.replace(/[^\p{L}\p{N}]/gu, ''))) return true;
  return name.startsWith(carrier) || (carrier.startsWith(name) && /^\s/u.test(carrier.slice(name.length)));
}
