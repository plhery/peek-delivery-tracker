import 'server-only';

/**
 * Whether an email's subject confirms an order, in the eleven languages of the mail filter (shared/email-filter.json):
 * "Order #1001 confirmed", "Thank you for your order", "Bestellbestätigung". Such an email comes before the parcel ships,
 * so its mailing tool's "Track your order" leads to the order, not yet to a parcel: following it would count as the
 * reader's click for nothing. A subject that also says the parcel shipped, is on its way, arrives, waits to be
 * collected or was delivered, or names the parcel or its tracking, is left to the email's links.
 */

interface Wording {
  /** The words that confirm an order. */
  confirmed: string;
  /** Words that say more than that: the parcel is under way or there. */
  underWay: string;
}

/** An order's number after its word: "Order 10000001", "Order #1001", "Bestellung Nr. 1001", "Заказ №1001". */
const NUMBER = String.raw`(?:(?:(?:#|n[°ºo]\.?|nr\.?|№)\s*)?[\p{L}-]*\d[\w-]*\s+)`;

const WORDINGS: Record<string, Wording> = {
  en: {
    confirmed: String.raw`order\s+confirm\p{L}*|confirm(?:ation\s+of|ing)\s+your\s+order|order\s+${NUMBER}?(?:is\s+|was\s+|has\s+been\s+)?(?:confirmed|received|placed|accepted|processed)|thanks?\s+(?:you\s+)?for\s+(?:your|the)\s+(?:order|purchase)|we(?:['’]ve|\s+have)?\s+(?:got|received)\s+your\s+order`,
    underWay: String.raw`ship\p{L}*|dispatch\p{L}*|sent|on\s+(?:its|the)\s+way|in\s+transit|out\s+for\s+delivery|deliver\p{L}*|track\p{L}*|arriv\p{L}*|pick[\s-]?up|collect\p{L}*|parcels?|packages?`,
  },
  de: {
    confirmed: String.raw`bestellbestätigung|auftragsbestätigung|bestellung\s+${NUMBER}?(?:ist\s+|wurde\s+)?(?:bestätigt|eingegangen|erhalten|angenommen)|(?:danke|vielen\s+dank)\s+für\s+(?:deine|ihre|eure)\s+bestellung|wir\s+haben\s+(?:deine|ihre|eure)\s+bestellung\s+erhalten`,
    underWay: String.raw`versandt|versendet|verschickt|versand\p{L}*|unterwegs|auf\s+dem\s+weg|zugestellt|geliefert|zustellung|sendung\p{L}*|paket\p{L}*|abhol\p{L}*`,
  },
  fr: {
    confirmed: String.raw`confirmation\s+de\s+(?:votre\s+|ta\s+)?commande|commande\s+${NUMBER}?(?:est\s+|a\s+été\s+)?(?:confirmée|reçue|enregistrée|validée|acceptée)|merci\s+pour\s+(?:votre|ta)\s+commande|nous\s+avons\s+(?:bien\s+)?reçu\s+(?:votre|ta)\s+commande`,
    underWay: String.raw`expédiée?s?|envoyée?s?|en\s+route|en\s+chemin|en\s+cours\s+de\s+livraison|livrée?s?|livraison|colis|suivi|retrait|relais`,
  },
  it: {
    confirmed: String.raw`conferma\s+(?:dell['’]\s*|d['’]\s*|di\s+)ordine|ordine\s+${NUMBER}?(?:è\s+stato\s+)?(?:confermato|ricevuto)|grazie\s+per\s+(?:il\s+tuo\s+|il\s+suo\s+|l['’]\s*)ordine|abbiamo\s+ricevuto\s+il\s+(?:tuo|suo)\s+ordine`,
    underWay: String.raw`spedit[oaie]|spedizione|in\s+consegna|in\s+transito|in\s+viaggio|in\s+arrivo|consegnat[oaie]|pacco|tracciamento|ritiro`,
  },
  es: {
    confirmed: String.raw`confirmación\s+(?:de(?:l)?\s+)?(?:tu\s+|su\s+)?pedido|pedido\s+${NUMBER}?(?:ha\s+sido\s+)?(?:confirmado|recibido|realizado)|gracias\s+por\s+(?:tu|su)\s+(?:pedido|compra)|hemos\s+recibido\s+(?:tu|su)\s+pedido`,
    underWay: String.raw`enviad[oa]s?|envío|en\s+camino|en\s+reparto|en\s+tránsito|entregad[oa]s?|paquete|seguimiento|recogida`,
  },
  pt: {
    confirmed: String.raw`confirmação\s+(?:d[oa]\s+|de\s+)?(?:seu\s+|sua\s+)?(?:pedido|encomenda)|(?:pedido|encomenda)\s+${NUMBER}?(?:foi\s+)?(?:confirmad[oa]|recebid[oa])|obrigad[oa]\s+pel[oa]\s+(?:seu\s+|sua\s+)?(?:pedido|encomenda|compra)|recebemos\s+(?:o\s+seu\s+|a\s+sua\s+|seu\s+|sua\s+)?(?:pedido|encomenda)`,
    underWay: String.raw`enviad[oa]s?|expedid[oa]s?|a\s+caminho|em\s+trânsito|em\s+distribuição|entregues?|saiu\s+para\s+entrega|rastreio|rastreamento|levantamento`,
  },
  nl: {
    confirmed: String.raw`orderbevestiging|bestelbevestiging|bestelling\s+${NUMBER}?(?:is\s+)?(?:bevestigd|ontvangen|geplaatst)|bedankt\s+voor\s+(?:je|jouw|uw)\s+bestelling|we\s+hebben\s+(?:je|jouw|uw)\s+bestelling\s+ontvangen`,
    underWay: String.raw`verzonden|onderweg|verstuurd|bezorg\p{L}*|geleverd|pakket\p{L}*|zending|track\p{L}*|afhaal\p{L}*`,
  },
  pl: {
    confirmed: String.raw`potwierdzenie\s+zamówienia|zamówienie\s+${NUMBER}?(?:zostało\s+)?(?:przyjęte|złożone|potwierdzone|zarejestrowane)|dziękujemy\s+za\s+(?:twoje\s+|złożenie\s+)?zamówienie`,
    underWay: String.raw`wysłan[aeyo]|nadan[aeyo]|w\s+drodze|doręczon\p{L}*|dostarczon\p{L}*|przesyłk\p{L}*|paczk\p{L}*|odbi\p{L}*`,
  },
  ru: {
    confirmed: String.raw`подтверждение\s+заказа|заказ\s+${NUMBER}?(?:успешно\s+)?(?:оформлен|принят|подтвержд\p{L}*)|спасибо\s+за\s+(?:ваш\s+|твой\s+)?заказ`,
    underWay: String.raw`отправлен\p{L}*|в\s+пути|доставлен\p{L}*|вручен\p{L}*|посылк\p{L}*|отслежива\p{L}*|выдач\p{L}*`,
  },
  uk: {
    confirmed: String.raw`підтвердження\s+замовлення|замовлення\s+${NUMBER}?(?:успішно\s+)?(?:оформлено|прийнято|підтверджено)|дякуємо\s+за\s+(?:ваше\s+|твоє\s+)?замовлення`,
    underWay: String.raw`відправлен\p{L}*|надіслан\p{L}*|[ву]\s+дорозі|доставлен\p{L}*|вручен\p{L}*|посилк\p{L}*|відстеж\p{L}*|видач\p{L}*`,
  },
};

/** Chinese writes no spaces: its words count wherever they stand. */
const CHINESE = {
  confirmed: /订单(?:已)?确认|下单成功|订单已(?:提交|收到)/u,
  underWay: /发货|运输|派送|配送|揽收|签收|物流|快递|取件|自提/u,
};

/** A word of the list, not part of a longer one. */
const words = (list: string) => new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${list})(?![\p{L}\p{N}])`, 'iu');
const READ = Object.values(WORDINGS).map(({ confirmed, underWay }) => ({ confirmed: words(confirmed), underWay: words(underWay) }));
/** How much of a subject is read: a subject says what it says in its first words. */
const MOST_SUBJECT_LENGTH = 300;

export function orderConfirmationSubject(subject: string): boolean {
  const text = subject.slice(0, MOST_SUBJECT_LENGTH);
  if (READ.some(({ underWay }) => underWay.test(text)) || CHINESE.underWay.test(text)) return false;
  return READ.some(({ confirmed }) => confirmed.test(text)) || CHINESE.confirmed.test(text);
}
