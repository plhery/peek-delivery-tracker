import 'server-only';

import type { Locale } from '../../lib/locale';

/**
 * Not "once your return is received" nor "once you've sent it back", which a shop's rules say before any return: the
 * words that open such a clause in each language, then the article some put before "your". The clause goes on past the
 * end of a line (`LINE_END`): "Gdy tylko" above "Twój zwrot został przyjęty".
 */
const notYet = (words: string, article = '') => String.raw`(?<!(?:${words})(?:\s+\.)?\s+${article})`;
const NOT_YET = notYet('once|when|after|until|if|as');
const NOT_YET_FR = notYet(String.raw`des\s+que|lorsque|quand|une\s+fois(?:\s+que)?|apres\s+que|si|tant\s+que`);
const NOT_YET_ES = notYet(String.raw`una\s+vez(?:\s+que)?|cuando|en\s+cuanto|tan\s+pronto\s+como|despues\s+de\s+que|si`);
const NOT_YET_IT = notYet(String.raw`una\s+volta\s+che|quando|non\s+appena|appena|dopo\s+che|se`, String.raw`(?:il\s+)?`);
const NOT_YET_PT = notYet(String.raw`assim\s+que|quando|logo\s+que|depois\s+que|uma\s+vez\s+que|se`, String.raw`(?:a\s+)?`);
const NOT_YET_PL = notYet(String.raw`gdy(?:\s+tylko)?|kiedy|jak\s+tylko|po\s+tym\s+jak|jesli|jezeli`, String.raw`(?:twoj\s+)?`);
const NOT_YET_RU = notYet(String.raw`как\s+только|когда|после\s+того\s+как|если`, String.raw`(?:ваш\s+)?`);
const NOT_YET_UK = notYet(String.raw`як\s+тільки|коли|після\s+того\s+як|якщо`, String.raw`(?:ваше\s+)?`);
const NOT_YET_NL = notYet('zodra|als|wanneer|nadat|indien|tot');

/**
 * Whether an email tells its reader of a parcel they sent: a marketplace's or a parcel shop's notice to a seller
 * ("on its way to the buyer", "thanks for dropping off your parcel", "you sold an item", "your shipping label is
 * attached"), or a shop's or a carrier's notice of a return the reader sends back ("your return has been received",
 * "here's your return label"). Peek still follows such a parcel, and its name says the reader sent it (`sentName`).
 *
 * Only words that speak to the sender count, in the subject and the email's opening, before the footers that explain
 * a marketplace's rules to everyone. A buyer's email speaks of the seller, of "buyer protection" ("Käuferschutz",
 * "Ochrona Kupującego") or of a parcel "dropped off" at a pickup point for them, and none of that counts. Nor do its
 * words about returns: "free returns", "use the enclosed label for your return", a parcel going back to its sender
 * when it could not be delivered ("retour afzender", "zwrot do nadawcy"), a refund ("zwrot pieniędzy", "возврат
 * денег"), or French "votre retour", which is also feedback. A return counts only once the email says what became of
 * it. Accents and case count for nothing.
 */
const PHRASES: readonly string[] = [
  // en
  String.raw`to\s+(?:the|your)\s+buyer|(?:for\s+)?your\s+buyer`,
  String.raw`thanks?\s+(?:you\s+)?for\s+dropping\s+(?:it\s+)?off`,
  String.raw`${NOT_YET}you(?:'ve|\s+have)?\s+(?:just\s+)?(?:dropped\s+(?:it\s+)?off|sent|shipped|sold)`,
  String.raw`your\s+outgoing\s+(?:parcel|package|shipment)`,
  // A marketplace's label for the seller to send with: "Your shipping label is attached", "Here's your postage label".
  String.raw`your\s+(?:shipping|postage|prepaid(?:\s+shipping)?)\s+label\s+(?:is|has\s+been|was)\s+(?:attached|ready|below|created|purchased)`,
  String.raw`here(?:'s|\s+is)\s+your\s+(?:shipping|postage|prepaid(?:\s+shipping)?)\s+label`,
  // fr
  String.raw`(?:a|vers|chez)\s+(?:l'|ton\s+|votre\s+)acheteu(?:r|se)`,
  String.raw`(?:ton|votre)\s+acheteu(?:r|se)`,
  String.raw`${NOT_YET_FR}(?:tu\s+as|vous\s+avez)\s+(?:bien\s+)?(?:envoye|expedie|depose|vendu)`,
  String.raw`d'avoir\s+(?:depose|envoye|expedie)`,
  // A carrier's receipt for a parcel handed in: "Preuve de dépôt de votre colis". Not a bare "preuve de dépôt", which
  // a buyer's email asks of the seller.
  String.raw`(?:preuve|justificatif|recepisse|recu|bordereau)\s+de\s+depot\s+(?:de|pour)\s+(?:votre|ton)\s+(?:colis|envoi|paquet)`,
  // de
  String.raw`(?:an\s+(?:den|deinen|ihren)|zum|zu\s+(?:deinem|ihrem))\s+kaufer`,
  String.raw`(?:an\s+(?:die|deine|ihre)|zur|zu\s+(?:deiner|ihrer))\s+kauferin`,
  String.raw`(?:dein(?:e|em|en)?|ihr(?:e|em|en)?)\s+kaufer(?:in)?`,
  String.raw`(?:du\s+hast|sie\s+haben)\s+(?:\S+\s+){0,6}?(?:abgegeben|verschickt|versendet|versandt|eingeliefert|verkauft)`,
  String.raw`danke\s+fur\s+(?:die|deine|ihre)\s+(?:abgabe|einlieferung)`,
  // A carrier's receipt for a parcel handed in, which only its sender gets: "Einlieferungsbeleg für Ihre Sendung".
  String.raw`einlieferungs(?:beleg|bestatigung|quittung)|abgabe(?:beleg|bestatigung|quittung)`,
  // es
  String.raw`(?:enviad[oa]|entregad[oa]|camino)\s+(?:al|a\s+tu|a\s+su|hacia\s+(?:el|tu))\s+comprador(?:a)?`,
  String.raw`tu\s+comprador(?:a)?`,
  String.raw`${NOT_YET_ES}has\s+(?:enviado|depositado|vendido)`,
  // it
  String.raw`(?:all'\s*|al\s+(?:tuo|suo)\s+|verso\s+l'\s*)acquirente`,
  String.raw`(?:il\s+)?tuo\s+acquirente`,
  String.raw`${NOT_YET_IT}hai\s+(?:spedito|inviato|venduto)`,
  // pt
  String.raw`(?:enviad[oa]|entregue|caminho)\s+(?:ao|para\s+o|do)\s+comprador(?:a)?`,
  String.raw`(?:teu|seu)\s+comprador(?:a)?`,
  String.raw`${NOT_YET_PT}(?:enviaste|vendeste|voce\s+(?:enviou|vendeu))`,
  // pl
  String.raw`do\s+kupujac(?:ego|ej)`,
  String.raw`twoje(?:go|mu)?\s+kupujac(?:ego|ej|emu)?|twoj\s+kupujacy`,
  String.raw`${NOT_YET_PL}(?:wysłał|nadał|sprzedał)(?:es|as)`,
  // ru
  String.raw`покупателю`,
  String.raw`ваш\s+покупатель`,
  String.raw`${NOT_YET_RU}вы\s+(?:отправили|продали)`,
  // uk
  String.raw`покупцеві|покупцю|до\s+(?:вашого\s+)?покупця`,
  String.raw`ваш\s+покупець`,
  String.raw`${NOT_YET_UK}ви\s+(?:відправили|продали)`,
  // nl
  String.raw`(?:naar|aan)\s+(?:de|je|uw)\s+koper`,
  String.raw`(?:je|uw)\s+koper`,
  String.raw`${NOT_YET_NL}je\s+hebt\s+(?:\S+\s+){0,4}?(?:verzonden|verstuurd|verkocht|afgegeven)`,
];
/** German puts the verb second: "Nach Eingang Ihrer Rücksendung erhalten Sie den Kaufpreis zurück" is no return received. */
const NO_VERB_AFTER = String.raw`(?!\s+(?:sie|du|ihr|wir|ist|sind|wurde|worden|wird|werden|hat|haben)(?![\p{L}\p{N}]))`;
/** A return the reader sends back, once the email says what became of it: registered, dropped off, on its way, received. */
const RETURNS: readonly string[] = [
  // en
  String.raw`${NOT_YET}your\s+return(?:\s+(?:parcel|package|shipment|item|items|order|request))?\s+(?:(?:has\s+been|was|is)\s+(?:received|registered|dropped\s+off|accepted|approved|processed|delivered|scanned|refunded|confirmed|created|booked|picked\s+up|collected|on\s+its\s+way|in\s+transit|being\s+(?:processed|checked|inspected))|has\s+(?:arrived|reached))`,
  String.raw`${NOT_YET}we(?:'ve|\s+have)?\s+received\s+your\s+return`,
  String.raw`thanks?\s+(?:you\s+)?for\s+(?:your|the)\s+return`,
  String.raw`here(?:'s|\s+is)\s+your\s+return\s+label|your\s+return\s+label\s+is\s+ready`,
  String.raw`return\s+(?:received|registered|confirmed|dropped\s+off|approved)`,
  // fr
  String.raw`${NOT_YET_FR}(?:ton|votre)\s+(?:colis\s+(?:de\s+)?)?retour\s+(?:a\s+(?:bien\s+)?ete\s+|est\s+(?:bien\s+)?)(?:enregistre|recu|depose|valide|accepte|confirme|arrive|pris\s+en\s+charge|rembourse|en\s+(?:route|chemin|cours\s+d'acheminement))`,
  String.raw`${NOT_YET_FR}nous\s+avons\s+(?:bien\s+)?recu\s+(?:ton|votre)\s+(?:colis\s+(?:de\s+)?)?retour`,
  String.raw`${NOT_YET_FR}(?:ta|votre)\s+demande\s+de\s+retour\s+(?:a\s+(?:bien\s+)?ete|est)\s+(?:enregistree|acceptee|validee|confirmee|approuvee)`,
  String.raw`voici\s+(?:ton|votre)\s+etiquette\s+(?:de\s+)?retour`,
  String.raw`retour\s+(?:enregistre|confirme|valide|accepte)`,
  // de
  String.raw`(?:deine|ihre)\s+(?:retoure|rucksendung)\s+(?:ist|wurde)\s+(?:\S+\s+){0,4}?(?:eingegangen|angekommen|erhalten|registriert|angemeldet|bestatigt|abgegeben|unterwegs|auf\s+dem\s+weg|bearbeitet|gepruft)`,
  String.raw`wir\s+haben\s+(?:deine|ihre)\s+(?:retoure|rucksendung)\s+(?:\S+\s+){0,2}?erhalten`,
  String.raw`danke\s+fur\s+(?:deine|ihre)\s+(?:retoure|rucksendung)`,
  String.raw`hier\s+ist\s+(?:dein|ihr)\s+(?:retouren|rucksende)(?:etikett|label|schein)`,
  String.raw`(?:retoure|rucksendung)\s+(?:erhalten|eingegangen|angemeldet|registriert|bestatigt)${NO_VERB_AFTER}`,
  // es
  String.raw`${NOT_YET_ES}(?:tu|su)\s+devolucion\s+(?:ha\s+sido|se\s+ha|fue|esta\s+(?:en\s+camino|registrada|confirmada|aceptada|aprobada))`,
  String.raw`${NOT_YET_ES}(?:hemos\s+recibido|gracias\s+por)\s+(?:tu|su)\s+devolucion`,
  String.raw`aqui\s+tienes\s+(?:tu|la)\s+etiqueta\s+de\s+devolucion`,
  String.raw`devolucion\s+(?:registrada|recibida|confirmada|aceptada|aprobada)`,
  // it
  String.raw`${NOT_YET_IT}(?:il\s+)?tuo\s+reso\s+(?:e\s+stato|e\s+in\s+viaggio|e\s+arrivato)`,
  String.raw`${NOT_YET_IT}(?:abbiamo\s+ricevuto|grazie\s+per)\s+il\s+tuo\s+reso`,
  String.raw`ecco\s+la\s+tua\s+etichetta\s+di\s+reso`,
  String.raw`reso\s+(?:registrato|ricevuto|confermato|accettato|approvato)`,
  // pt
  String.raw`${NOT_YET_PT}(?:tua|sua)\s+devolucao\s+(?:foi|esta\s+(?:a\s+caminho|em\s+transito|registada|registrada|confirmada|aprovada|aceite|aceita))`,
  String.raw`${NOT_YET_PT}(?:recebemos|obrigad[oa]\s+pela)\s+(?:a\s+)?(?:tua|sua)\s+devolucao`,
  String.raw`devolucao\s+(?:registada|registrada|recebida|confirmada|aprovada|aceite|aceita)`,
  // pl
  String.raw`${NOT_YET_PL}twoj\s+zwrot\s+(?:zosta[łl]|jest\s+w\s+drodze|dotar[łl])`,
  String.raw`${NOT_YET_PL}(?:otrzymalismy|dziekujemy\s+za)\s+(?:twoj\s+)?zwrot(?!\s+(?:pieniedzy|srodkow|kosztow|platnosci))`,
  String.raw`paczka\s+zwrotna\s+(?:zosta[łl]a|jest|dotar[łl]a)`,
  String.raw`oto\s+(?:twoja\s+)?etykieta\s+zwrotna`,
  String.raw`${NOT_YET_PL}zwrot\s+(?:zosta[łl]\s+)?(?:przyjety|zarejestrowany|potwierdzony|nadany|odebrany)`,
  // ru
  String.raw`${NOT_YET_RU}ваш\s+возврат\s+(?:оформлен|принят|зарегистрирован|получен|в\s+пути|доставлен)`,
  String.raw`${NOT_YET_RU}(?:мы\s+получили|спасибо\s+за)\s+(?:ваш\s+)?возврат(?!\s+(?:денег|средств))`,
  String.raw`${NOT_YET_RU}возврат\s+(?:оформлен|принят|зарегистрирован|получен)`,
  // uk
  String.raw`${NOT_YET_UK}ваше\s+повернення\s+(?:оформлено|прийнято|зареєстровано|отримано|[ву]\s+дорозі|доставлено)`,
  String.raw`${NOT_YET_UK}(?:ми\s+отримали|дякуємо\s+за)\s+(?:ваше\s+)?повернення(?!\s+(?:коштів|грошей))`,
  String.raw`${NOT_YET_UK}повернення\s+(?:оформлено|прийнято|зареєстровано|отримано)`,
  // nl
  String.raw`${NOT_YET_NL}(?:je|uw)\s+(?:retour|retourzending|retourpakket)\s+(?:is|werd|wordt)\s+(?:\S+\s+){0,3}?(?:ontvangen|aangemeld|geregistreerd|bevestigd|onderweg|afgegeven|verwerkt|goedgekeurd)`,
  String.raw`${NOT_YET_NL}wij?\s+hebben\s+(?:je|uw)\s+(?:retour|retourzending|retourpakket)\s+(?:\S+\s+){0,2}?ontvangen`,
  String.raw`bedankt\s+voor\s+(?:je|uw)\s+(?:retour|retourzending)`,
  String.raw`(?:retour|retourzending)\s+(?:aangemeld|ontvangen|geregistreerd|bevestigd)`,
];
/** Chinese has no spaces: its phrases count wherever they stand. */
const UNSPACED: readonly string[] = [
  '给买家', '你的买家', '您的买家', '你已寄出', '您已寄出', '你寄出的', '您寄出的',
  '您的退货已', '你的退货已', '已收到您的退货', '已收到你的退货', '退货已寄出', '退货包裹已', '感谢您的退货',
];

/** How much of the email's text is read: its opening, before the footers. */
const OPENING = 2_000;

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’ʼ`´]/g, "'");
const SENT_BY_READER = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${[...PHRASES, ...RETURNS].map(fold).join('|')})(?![\\p{L}\\p{N}])|${UNSPACED.join('|')}`,
  'iu',
);

/**
 * A line that ends before the next one begins, as a heading does, not where a long one wraps or goes on in a small
 * letter: "Example For You" above "Shipped by Example" says nothing the reader did.
 */
const LINE_END = /^(.{0,39})\n(?![^\S\n]*\p{Ll})/gmu;

/** Whether an email's subject or its text, which begins with the subject, tells its reader of a parcel they sent. */
export function sentByReader(subject: string, text: string): boolean {
  const opening = text.slice(0, OPENING);
  const body = opening.startsWith(`${subject}\n`) ? opening.slice(subject.length) : opening;
  return [subject, body.replace(LINE_END, '$1 .\n')].some((said) => SENT_BY_READER.test(fold(said)));
}

/** What a name says before the usual one, in the reader's language, for a parcel they sent. */
const SENT_NAME: Record<Locale, string> = {
  en: '(you sent) {{name}}',
  de: '(von dir verschickt) {{name}}',
  fr: '(envoyé par toi) {{name}}',
  it: '(spedito da te) {{name}}',
  es: '(enviado por ti) {{name}}',
  pt: '(enviada por ti) {{name}}',
  'pt-br': '(enviada por você) {{name}}',
  pl: '(wysłana przez ciebie) {{name}}',
  ru: '(вы отправили) {{name}}',
  zh: '（你寄出的）{{name}}',
  uk: '(ви надіслали) {{name}}',
};

/**
 * The name of a parcel the reader sent: the usual name after a few words that say so, in the language the account
 * last used. At most 80 characters, as every parcel's name, the usual name cut short first.
 */
export function sentName(locale: Locale, name: string): string {
  const [before, after] = SENT_NAME[locale].split('{{name}}') as [string, string];
  const room = 80 - [...before].length - [...after].length;
  const kept = [...name.trim()].slice(0, Math.max(0, room)).join('').trim();
  return `${before}${kept}${after}`.trim();
}
