import type { JsonObject } from './types';

/** Where the scraper says, on the scan itself and whatever its stage, that a return starts or goes on, or was called off. */
export const RETURN_STATE = 'return_state';
export type ReturnState = 'under_way' | 'called_off';

export const isReturnState = (value: unknown): value is ReturnState => value === 'under_way' || value === 'called_off';

export function returnState(scan: JsonObject): ReturnState | null {
  const said = scan[RETURN_STATE];
  return isReturnState(said) ? said : null;
}
