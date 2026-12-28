import 'server-only';

/**
 * Whether an email's subject says its parcel was delivered, in the eleven languages of the mail filter
 * (shared/email-filter.json). Such an email comes once the parcel is there, too late for following it to help.
 *
 * Only the past counts. "Will be delivered", "wird zugestellt" and "sera livré" speak of a parcel still on its way,
 * "could not be delivered" and "nicht zugestellt" of one that is not there, and "delivered in 2 days" is a promise. A
 * parcel delivered to a pickup point or a locker waits to be collected, so it counts as on its way too, and so does a
 * subject that also says the parcel shipped, arrives today or the order was confirmed ("Shipped – delivered by DPD",
 * "Arriving today – delivered by DPD"), or that names the courier it was delivered to ("consegnato al corriere"). A
 * subject that says less than that is read as on its way: adding a delivered parcel costs less than missing one. A
 * post's notice may name the delivery as done rather than the parcel as delivered ("Distribution effectuée: colis de …").
 *
 * A parcel its reader collected is there too: a carrier may thank them for it ("Thanks for collecting your parcel"),
 * name it as done ("Retrait effectué: colis de …") or say it of the parcel ("Votre colis a été retiré"). The pickup point
 * such a subject names is where it was collected, not where it waits.
 *
 * Those other words are read in the language the subject says "delivered" in, and the names of pickup networks and
 * points in any: a shop called "Oficina" or "Collection" in a German subject is no pickup point.
 */

interface Wording {
  /** The words that say the parcel arrived. */
  done: string;
  /** The words that say the reader collected it, where the language has some that can't be a courier's collection from the sender. */
  collected?: string;
  /** Words before them, in the same part of the subject, that make them a future, a promise or a failure. */
  before: string;
  /** Words after them, in the same part of the subject, that do the same. */
  after: string;
  /** Places a parcel is collected from, in this language's words. */
  pickup: string;
  /** Words anywhere in the subject that say the parcel is still on its way, or that the order was only confirmed. */
  transit: string;
}

/**
 * Whom a shop hands a parcel to on the day it ships, in the words it says "delivered" in: "consegnato al corriere",
 * "entregado a SEUR". A name goes with its language's "to" alone: "delivered by DHL" is the parcel at the reader's door.
 */
const CARRIERS = String.raw`(?:dhl|dpd|gls|ups|usps|fedex|tnt|hermes|evri|royal\s+mail|brt|sda|poste\s+italiane|seur|mrw|correos|ctt|correios|postnl|bpost|inpost|colissimo|chronopost|mondial\s+relay)`;
const AN_DEN_BOTEN = String.raw`an\s+(?:${CARRIERS}|(?:(?:den|die|das|unseren?|einen?)\s+)?(?:kurier\p{L}*|versanddienst\p{L}*|versandpartner|paketdienst\p{L}*|spedition|transporteur|transportunternehmen|post))`;
const AAN_DE_BEZORGER = String.raw`aan\s+(?:${CARRIERS}|(?:(?:de|onze|een)\s+)?(?:bezorger|bezorgdienst|vervoerder|koerier\p{L}*|transporteur))`;
/** Russian's and Ukrainian's together: both say "вручен", so a subject in one is read in both. */
const HANDED_IN_CYRILLIC = String.raw`курьеру|перевозчику|транспортной\s+компании|в\s+(?:службу\s+доставки|сортировочн\p{L}*)|на\s+(?:склад|сортировк\p{L}*)|кур['’ʼ]?єр(?:у|ові)|перевізник(?:у|ові)|транспортній\s+компанії|до\s+(?:служби\s+доставки|сортувальн\p{L}*)|на\s+(?:сортуванн\p{L}*)`;

const WORDINGS: Record<string, Wording> = {
  en: {
    done: String.raw`delivered|delivery\s+(?:completed|successful)`,
    // "Has been collected" alone may be a courier's collection from the sender.
    collected: String.raw`thanks?\s+(?:you\s+)?for\s+collecting|you(?:['’]ve|\s+have)\s+collected(?!\s+\d+\s+(?:points?|stamps?|coins?|rewards?))`,
    before: String.raw`will|would|shall|should|could|can|cannot|may|might|must|to|be|being|not|never|yet|soon|almost|\p{L}+n['’]t|expected|estimated|scheduled|get|gets|getting|want|wants|choose|how`,
    after: String.raw`in\s+\d+\p{L}*|within|between|before|by\s+\d+\p{L}*|tomorrow|next|free|fast|quickly|(?:on\s+)?(?:mon|tues|wednes|thurs|fri|satur|sun)day|to\s+(?:(?:the|our|your|a)\s+)?(?:couriers?|carriers?|(?:delivery|shipping)\s+(?:partner|company|service)|${CARRIERS})`,
    pickup: String.raw`ready\s+to\s+collect|collection|post\s+office|depot`,
    transit: String.raw`shipped|dispatched|on\s+(?:its|the)\s+way|in\s+transit|out\s+for\s+delivery|order\s+confirm\p{L}*|arriving|arrives|coming\s+(?:today|tomorrow)|due\s+(?:today|tomorrow|on)`,
  },
  de: {
    done: String.raw`zugestellt|geliefert|ausgeliefert|zustellung\s+erfolgt|zustellung\s+erfolgreich|abgelegt|liegt\s+am\s+(?:gew[üu]nschten\s+|vereinbarten\s+)?ablageort`,
    before: String.raw`wird|werden|wirst|würde|soll|sollte|sollen|kann|konnte|könnte|können|nicht|kein|keine|nie|bald|voraussichtlich|morgen|kostenlos|schnell|${AN_DEN_BOTEN}`,
    after: String.raw`werden|in\s+\d+\p{L}*|innerhalb|zwischen|morgen|bis|${AN_DEN_BOTEN}`,
    pickup: String.raw`filiale|postfiliale|paketstation|abholung|paketbox`,
    transit: String.raw`unterwegs|versandt|verschickt|versendet|in\s+zustellung|auf\s+dem\s+weg|bestellbestätigung|bestellung\s+bestätigt|kommt\s+(?:heute|morgen)`,
  },
  fr: {
    done: String.raw`livrée?s?|distribuée?s?|(?:livraison|distribution)\s+(?:effectu[ée]e|r[ée]ussie)`,
    // "Retiré" of a parcel or an order alone: a listing or an item that was "retiré" is withdrawn, and a parcel someone
    // else than its reader "retiré", or at the sender's, is on its way.
    collected: String.raw`retrait\s+effectu[ée]e?|(?<=(?<!\p{L})(?:colis|paquets?|envois?|commandes?)(?!\p{L}).*)(?<!(?<!\p{L})(?:articles?|produits?|références?|soi(?:t|ent)|aucune?|t-(?:il|elle)s?)(?!\p{L}).*)retirée?s?(?!.*(?<!\p{L})(?:(?:expéditeur|vendeu(?:r|se)|entrepôt|tournée|vente)(?!\p{L})|par\s+(?!vos\s+soins|vous(?!\p{L})|l['’]achet|l[ea]\s+destinataire)))`,
    before: String.raw`sera|seront|serait|va|vont|être|non|pas|jamais|doit|doivent|devrait|peut|pourra|bientôt|prochainement`,
    after: String.raw`en\s+\d+\p{L}*|sous\s+\d+\p{L}*|demain|entre|d['’]ici|gratuitement|offerte?|(?:au|à\s+(?:la|notre|votre))\s+(?:transporteur|coursier|poste)|(?:à|chez)\s+${CARRIERS}`,
    pickup: String.raw`relais|consigne|bureau\s+de\s+poste|casier|point\s+colis`,
    transit: String.raw`expédiée?s?|en\s+cours\s+de\s+livraison|en\s+cours\s+d['’]acheminement|en\s+route|en\s+chemin|commande\s+confirmée|confirmation\s+de\s+(?:votre\s+)?commande|arrive(?:nt)?\s+(?:aujourd['’]hui|demain)|arrivera|arriveront`,
  },
  it: {
    done: String.raw`consegnat[oaie]|recapitat[oaie]|(?:consegna|distribuzione)\s+effettuata`,
    before: String.raw`sarà|saranno|verrà|verranno|viene|vengono|non|essere|può|potrebbe|deve|dovrebbe|presto|domani`,
    after: String.raw`in\s+\d+\p{L}*|entro|tra|fra|domani|gratis|gratuitamente|al\s+(?:nostro\s+)?(?:corriere|vettore|trasportatore)|allo\s+spedizioniere|a(?:lle)?\s+${CARRIERS}`,
    pickup: String.raw`ufficio\s+postale|punto\s+poste|edicola|tabaccheria`,
    transit: String.raw`spedit[oaie]|in\s+consegna|in\s+transito|in\s+viaggio|ordine\s+confermato|conferma\s+(?:dell['’]\s*|d['’]\s*)ordine|arriva(?:no)?\s+(?:oggi|domani)|arriverà|arriveranno|in\s+arrivo`,
  },
  es: {
    done: String.raw`entregad[oa]s?|entrega\s+(?:realizada|efectuada|completada)`,
    before: String.raw`será|serán|sería|va|van|ser|siendo|no|puede|podrá|debe|debería|pronto|mañana`,
    after: String.raw`en\s+\d+\p{L}*|entre|mañana|gratis|antes|a(?:l|\s+la|\s+nuestr[oa])\s+(?:transportista|repartidor|mensajer[oa]|mensajería|courier|(?:agencia|empresa)\s+de\s+(?:transportes?|mensajería))|a\s+${CARRIERS}`,
    pickup: String.raw`punto\s+pack|oficina|taquilla|consigna`,
    transit: String.raw`enviad[oa]s?|en\s+reparto|en\s+camino|en\s+tránsito|pedido\s+confirmado|confirmación\s+(?:de(?:l)?\s+)?pedido|llega(?:n)?\s+(?:hoy|mañana)|llegará|llegarán`,
  },
  pt: {
    done: String.raw`entregues?|entrega\s+(?:efetuada|realizada|conclu[íi]da)`,
    before: String.raw`será|serão|seria|vai|vão|ser|sendo|não|pode|poderá|deve|deverá|breve|amanhã`,
    after: String.raw`em\s+\d+\p{L}*|entre|amanhã|grátis|até|(?:à|ao|aos)\s+(?:noss[oa]\s+)?(?:transportadora?|estafeta|courier|empresa\s+de\s+transportes?|${CARRIERS})`,
    pickup: String.raw`cacifo|loja|ag[eê]ncia`,
    transit: String.raw`enviad[oa]s?|expedid[oa]s?|em\s+trânsito|a\s+caminho|em\s+distribuição|saiu\s+para\s+entrega|pedido\s+confirmado|chega(?:m)?\s+(?:hoje|amanhã)|chegará|chegarão`,
  },
  nl: {
    done: String.raw`bezorgd|geleverd|afgeleverd`,
    before: String.raw`wordt|worden|zal|zullen|zou|kan|kon|konden|moet|niet|geen|nooit|binnenkort|morgen|gratis|${AAN_DE_BEZORGER}`,
    after: String.raw`worden|wordt|in\s+\d+\p{L}*|binnen|tussen|morgen|${AAN_DE_BEZORGER}`,
    pickup: String.raw`servicepunt|pakketpunt|postnl-punt|pakketautomaat`,
    transit: String.raw`verzonden|onderweg|verstuurd|bestelling\s+bevestigd|orderbevestiging`,
  },
  pl: {
    done: String.raw`doręczon[aye]|doręczono|dostarczon[aye]|dostarczono`,
    before: String.raw`zostanie|zostaną|będzie|będą|nie|zostać|może|mogła|mógł|ma|mają|wkrótce|powinna|powinien|jutro`,
    after: String.raw`w\s+\d+\p{L}*|w\s+ciągu|jutro|między|do\s+\d+\p{L}*|do\s+(?:sortowni|kuriera|przewoźnika|magazynu|centrum\s+logistycznego|${CARRIERS})`,
    pickup: String.raw`automat\p{L}*|punkt\p{L}*|odbioru|placówk\p{L}*`,
    transit: String.raw`wysłan[aeyo]|w\s+drodze|nadan[aeyo]|potwierdzenie\s+zamówienia`,
  },
  ru: {
    done: String.raw`доставлен[аоы]?|вручен[аоы]?|вручён`,
    before: String.raw`будет|будут|не|быть|может|могут|скоро|должен|должна|должно|завтра`,
    after: String.raw`за\s+\d+\p{L}*|в\s+течение|завтра|через|до\s+\d+\p{L}*|${HANDED_IN_CYRILLIC}`,
    pickup: String.raw`пункт\p{L}*|постамат\p{L}*|почтомат\p{L}*|пвз|отделени\p{L}*|выдач\p{L}*`,
    transit: String.raw`отправлен[аоы]?|в\s+пути|передан[аоы]?\s+в\s+доставку|подтвержд\p{L}*`,
  },
  uk: {
    done: String.raw`доставлен(?:[аоіе]|ий)?|вручен(?:[аоіе]|ий)?`,
    before: String.raw`буде|будуть|не|бути|може|можуть|скоро|незабаром|має|мають|повинна|повинен|завтра`,
    after: String.raw`за\s+\d+\p{L}*|протягом|завтра|через|до\s+\d+\p{L}*|${HANDED_IN_CYRILLIC}`,
    pickup: String.raw`пункт\p{L}*|поштомат\p{L}*|відділенн\p{L}*|видач\p{L}*`,
    transit: String.raw`відправлен(?:[аоі]|ий)|надіслан(?:[аоі]|ий)|[ву]\s+дорозі|передан(?:[аоі]|ий)\s+(?:кур\p{L}*|на\s+доставку)|підтвердж\p{L}*`,
  },
};

/**
 * Pickup networks' names and the words for them that every language borrows ("in die Packstation", "au locker", "en el
 * punto pick-up", "do Paczkomatu"), and each language's own word for a pickup point, which means nothing else in another.
 */
const PICKUP_NAMES = String.raw`pick[ -]?up|lockers?|parcel\s?shop|paketshop|packstation|access\s+point|service\s?point|amazon\s+hub|hub\s+counter|relay|fermopoint|citypaq|payshop|paczkoma\p{L}*`
  + String.raw`|abhol(?:station|punkt|ort)|points?\s+(?:de\s+)?(?:retrait|collecte|relais)|punto\s+(?:di\s+)?ritiro|punto\s+(?:de\s+)?recogida`
  + String.raw`|ponto\s+(?:de\s+)?(?:recolha|retirada|coleta)|(?:afhaal|ophaal)(?:punt|locatie)|punk(?:t|tu|cie)\s+odbioru|(?:utlämnings|upphämtnings)(?:ställe|plats)`;

/** Chinese writes no spaces: "已签收" and "派送成功" say it arrived, and nothing before them in their part may say otherwise. */
const CHINESE = {
  done: /已(?:签收|送达|妥投|投递)|(?:签收|妥投|投递|派送|配送)成功|配送完成/u,
  before: /未|待|将|即将|预计|无法|不能|没有/u,
  pickup: /驿站|自提|快递柜|代收点|丰巢|取件|服务站|自取|提货/u,
  transit: /已发货|运输中|派送中|配送中|已揽收/u,
};

/** A word of the list, not part of a longer one. */
const words = (list: string) => new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${list})(?![\p{L}\p{N}])`, 'iu');
const PICKUP_NAMED = words(PICKUP_NAMES);

/** Whether a text in any language names a pickup network, its lockers or a pickup point (`PICKUP_NAMES`): "Zugestellt an Amazon Locker". */
export const namesPickupNetwork = (text: string): boolean => PICKUP_NAMED.test(text);

/** Every place a subject says one of the words, each a word of the list as above. */
const everyWord = (list: string) => new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${list})(?![\p{L}\p{N}])`, 'giu');

const READ = Object.values(WORDINGS).map((wording) => ({
  done: everyWord(wording.done),
  collected: wording.collected ? everyWord(wording.collected) : null,
  before: words(wording.before),
  after: words(wording.after),
  pickup: words(wording.pickup),
  transit: words(wording.transit),
}));

/** A subject's parts: "Delivered: your order" is two, and so is "Shipped! Delivered in 2 days". A time's colon parts nothing. */
const PARTS = /[!?;|•·，。！？：；]|[.:](?!\d)|\s[-–—]\s/u;
/** How much of a subject is read: a subject says what it says in its first words. */
const MOST_SUBJECT_LENGTH = 300;

export function deliveredSubject(subject: string): boolean {
  const text = subject.slice(0, MOST_SUBJECT_LENGTH);
  const parts = text.split(PARTS);
  const says = (list: RegExp, { before, after }: (typeof READ)[number]) => parts.some((part) => [...part.matchAll(list)].some((found) =>
    !before.test(part.slice(0, found.index)) && !after.test(part.slice(found.index + found[0].length))));
  if (READ.some((wording) => wording.collected && !wording.transit.test(text) && says(wording.collected, wording))) return true;

  const written = READ.filter(({ done }) => text.search(done) >= 0);
  if (PICKUP_NAMED.test(text) || written.some(({ pickup, transit }) => pickup.test(text) || transit.test(text))) return false;
  if (CHINESE.pickup.test(text) || CHINESE.transit.test(text)) return false;
  return written.some((wording) => says(wording.done, wording)) || parts.some((part) => {
    const chinese = CHINESE.done.exec(part);
    return chinese !== null && !CHINESE.before.test(part.slice(0, chinese.index));
  });
}
