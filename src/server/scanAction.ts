import { RECIPIENT_ACTIONS, recipientAction, type RecipientAction } from 'universal-parcel-scraper';
import { remembered } from './remembered';
import type { JsonObject } from './types';

const actionAsked = remembered((description: string | null) => recipientAction(description));

/**
 * What a scan asks its recipient to do: as the scraper flagged it when the scan was stored, which
 * a carrier's own code can set too (UPS), or, for a row stored before the flag, as its words say.
 */
export function scanAction(event: JsonObject): RecipientAction | undefined {
  return RECIPIENT_ACTIONS.find((action) => action === event.recipient_action)
    ?? actionAsked(typeof event.description === 'string' ? event.description : null) ?? undefined;
}
