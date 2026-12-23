import type { LookupState, LookupTrouble, Survey } from './machine';

// What the door's lookup is without the carrier catalog: the door stands on it until the code that reads the field is
// fetched (`doorCode`).

/** The door's lookup before anything is typed. */
export function initialLookup(text = '', region: string | null = null, dialling = region): LookupState {
  return {
    text, settled: text, intent: 'none', pick: null, carrier: 'auto', completing: null, hint: null, inputs: {}, countries: {}, region, dialling, asked: null, answer: null,
    asTyped: null, raised: false, offered: null, job: null, trouble: null, paste: null, halted: 0,
  };
}

/** What `survey` finds in an empty field, wherever the device is (`machine.test.ts`). */
export const RESTING_SURVEY: Survey = {
  reading: { match: { trackingNumber: '', carrier: 'unknown', confidence: 'none', candidates: [], preferred: [], source: 'none' }, numbers: [], order: null },
  several: [], match: null, normalized: '', nothing: false, order: null, typo: null, pickup: false, placeholder: false, onDevice: null, amazon: false,
  account: null, check: { status: 'idle' }, carrier: 'unknown', source: 'none', certain: false, suggested: null, suggestedBy: null, inputCarrier: 'unknown',
  fields: [], answered: false, postcodeCountry: null, postcodeCountries: [], missing: null, input: () => '', inputsKey: 'unknown', address: null, remembered: null, ask: null, askTyped: null, need: 'number',
};

/** "0:42", the way a countdown is read. */
export function countdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Seconds left on the countdown, never less than one while it runs. */
export function secondsLeft(trouble: LookupTrouble | null, now: number): number {
  return trouble?.kind === 'burst' ? Math.max(0, Math.ceil((trouble.until - now) / 1_000)) : 0;
}
