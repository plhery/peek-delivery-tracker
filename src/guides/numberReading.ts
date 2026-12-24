import type { CarrierId } from 'universal-parcel-scraper';
import { carrierPath } from '../carriers/paths';
import { CARRIER_LINKS } from '../generated/carriers';
import { carrierInfo } from '../lib/carriers';
import type { Locale } from '../lib/locale';
import { checkDigitTrouble, readText, type CheckDigitTrouble, type OrderShop } from '../peek/lookup/reading';

/** A carrier a number's shape points to, by its id in the scraper's catalog, with its page where the guide's language has one. */
export interface ShapeCarrier { id: string; name: string; color: string | null; page?: string }

/** One number read out of the text, and whose its shape says it is. */
export interface CheckedNumber {
  number: string;
  /** The one carrier the shape proves, or the ones it fits. */
  carriers: ShapeCarrier[];
  certain: boolean;
  /** A postal number whose check digit does not add up. */
  typo: CheckDigitTrouble | null;
}

/** What the guide's checker shows for a text: its numbers, or whose order number it is instead. */
export interface NumberCheck { numbers: CheckedNumber[]; order: OrderShop | null }

const named = (id: CarrierId, locale: Locale): ShapeCarrier => {
  const page = CARRIER_LINKS[locale].find((link) => link.catalog === id);
  if (page) return { id, name: page.name, color: page.color, page: carrierPath(locale, page.slug) };
  const info = carrierInfo(id);
  return { id, name: info?.name ?? id, color: info?.color ?? null };
};

/**
 * Reads a text as the landing's field does, a number, a link or a whole message, and says of each number
 * which carrier its shape belongs to. Nothing is looked up: this is the shape alone.
 */
export function checkNumber(text: string, locale: Locale): NumberCheck {
  const reading = readText(text);
  const matches = reading.numbers.length ? reading.numbers.map(({ match }) => match) : reading.match.trackingNumber ? [reading.match] : [];
  return {
    order: reading.order,
    numbers: matches.map((match) => {
      const certain = match.confidence === 'high' && match.carrier !== 'unknown';
      return {
        number: match.trackingNumber,
        carriers: (certain ? [match.carrier] : match.candidates).map((id) => named(id, locale)),
        certain,
        typo: checkDigitTrouble(match.trackingNumber),
      };
    }),
  };
}
