import { classifyWording } from 'universal-parcel-scraper';
import { remembered } from './remembered';
import type { JsonObject } from './types';

/** The carrier of a link to one parcel of an Amazon order, whose page has no scans: its one line says when the parcel should come. */
const ORDER_PAGE = 'amazon-order';

/** The stages in which that line is about a delivery still to come. */
const TO_COME: ReadonlySet<string> = new Set(['registered', 'in_transit', 'out_for_delivery']);
/** What a promise reads as by its words: the parcel's way to its reader, or nothing in most languages. */
const ON_ITS_WAY: ReadonlySet<string> = new Set([...TO_COME, 'accepted', 'pending']);

/**
 * How a line that only promises a day begins ("Now arriving tomorrow", "Livraison prévue demain", "Llega el lunes"), or ends
 * where the language says so, without accents. A line in other words may tell what happened, so it is none.
 */
const PROMISE = new RegExp([
  String.raw`^(?:now )?(?:arriving|arrives|expected|estimated)\b`,
  String.raw`^(?:jetzt )?(?:ankunft|kommt|erwartet|(?:neue )?voraussichtliche)\b|^wird\b.*\b(?:ankommen|geliefert|zugestellt)$`,
  String.raw`^(?:livraison|arrivee)(?: desormais| maintenant)? (?:prevue|estimee)\b|^arrive(?:ra)?\b`,
  String.raw`^(?:ahora )?(?:llega(?:ra)?|(?:entrega|llegada) (?:prevista|estimada))\b`,
  String.raw`^(?:ora )?(?:in arrivo|arriv(?:a|era)|(?:consegna|arrivo) (?:previst|stimat)[ao])\b`,
  String.raw`^(?:agora )?(?:chega(?:ra)?|(?:entrega|chegada) (?:prevista|estimada))\b|^novo prazo de entrega\b`,
  String.raw`^komt aan\b|^wordt\b.*\b(?:bezorgd|geleverd)$|^(?:verwachte?|geschatte)\b`,
  String.raw`^(?:anlander|ankommer|levereras|berakna[ds]|forvanta[ds]|forvente[ts])\b`,
  String.raw`^(?:dotrze|przybedzie|przewidywana|szacowana)\b|^dostawa (?:dzis|dzisiaj|jutro|we?|do|\d)\b`,
  String.raw`^tahmini\b|\b(?:geliyor|gelecek|teslim edilecek)$`,
  '(?:届け|到着|配達)予定', '^(?:预计|預計)', '^(?:الوصول|يصل|سيصل)',
].join('|'), 'u');

const onlyPromises = remembered((line: string) => PROMISE.test(line.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().trim())
  && ON_ITS_WAY.has(classifyWording(line, 'pending').stage));

/**
 * Whether a stored step's words are the day Amazon promised when it was stored ("Arriving tomorrow"), not what happened:
 * days later they read as an old promise, while the parcel's estimate follows what Amazon says now.
 */
export function wordedAsPromise(event: JsonObject): boolean {
  return event.observed === true && typeof event.provider_event_id === 'string' && event.provider_event_id.split(':')[0] === ORDER_PAGE
    && typeof event.description === 'string' && TO_COME.has(String(event.stage)) && onlyPromises(event.description);
}
