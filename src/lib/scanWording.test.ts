import { describe, expect, it } from 'vitest';
import de from '../../shared/locales/de.json';
import en from '../../shared/locales/en.json';
import fr from '../../shared/locales/fr.json';
import zh from '../../shared/locales/zh.json';
import type { TrackingEvent } from '../types';
import { translateMessage, type Messages, type Translate } from './messages';
import type { Locale } from './locale';
import { foreignWording, stepsAbove } from './scanWording';

const MESSAGES: Partial<Record<Locale, unknown>> = { de, en, fr, zh, 'pt-br': en };
const reads = (locale: Locale): Translate => (key, variables) => translateMessage(locale, key, variables, MESSAGES[locale] as Messages);
let made = 0;
const scan = (stage: TrackingEvent['stage'], description: string, more: Partial<TrackingEvent> = {}): TrackingEvent =>
  ({ id: `scan-${++made}`, parcelId: 'parcel', stage, description, occurredAt: '2026-10-02T08:00:00Z', ...more });
const chinese = (stage: TrackingEvent['stage'], more: Partial<TrackingEvent> = {}) => scan(stage, '示例快件已到达示例仓库', { wordingLanguage: 'zh', ...more });
const steps = (locale: Locale, events: TrackingEvent[], sentBack = false) => {
  const named = stepsAbove(events, reads(locale), locale, sentBack);
  return events.map(({ id }) => named.get(id));
};

describe('foreignWording', () => {
  const language = (locale: Locale, event: TrackingEvent) => foreignWording(event, reads(locale), locale);

  it('names the language of a carrier\'s words to a reader of another alone', () => {
    expect(language('fr', chinese('in_transit'))).toBe('zh');
    expect(language('zh', chinese('in_transit'))).toBeUndefined();
    expect(language('pt-br', scan('in_transit', 'Pacote na sua cidade', { wordingLanguage: 'pt' }))).toBeUndefined();
    // Words the server names no language for, such as a town's alone.
    expect(language('fr', scan('in_transit', 'Los Angeles'))).toBeUndefined();
  });

  it('names none for a line that reads in the reader\'s language', () => {
    expect(language('fr', scan('in_transit', 'Item has been collected', { template: { id: 'picked_up', language: 'en' } }))).toBeUndefined();
    expect(language('fr', scan('pending', 'Tracking added', { wordingLanguage: 'en' }))).toBeUndefined();
    expect(language('fr', scan('in_transit', '', { wordingLanguage: 'en' }))).toBeUndefined();
    expect(language('fr', scan('delivered', 'Delivered', { marked: true, wordingLanguage: 'en' }))).toBeUndefined();
  });
});

describe('stepsAbove', () => {
  it('names the step once above scans of one stage that follow each other', () => {
    expect(steps('fr', [chinese('out_for_delivery'), chinese('in_transit'), chinese('in_transit'), chinese('customs'), chinese('in_transit')]))
      .toEqual(['En livraison', 'En transit', undefined, 'À la douane', 'En transit']);
    expect(steps('zh', [chinese('out_for_delivery'), chinese('in_transit')])).toEqual([undefined, undefined]);
  });

  it('says it again below a line of another kind, and not below one that says it', () => {
    const readable = scan('in_transit', 'Item has been collected', { template: { id: 'picked_up', language: 'en' } });
    expect(steps('fr', [chinese('in_transit'), readable, chinese('in_transit')])).toEqual(['En transit', undefined, 'En transit']);
    // A scan without words shows its stage's.
    expect(steps('fr', [scan('in_transit', ''), chinese('in_transit')])).toEqual([undefined, undefined]);
    expect(steps('fr', [scan('in_transit', 'EN TRANSIT', { wordingLanguage: 'es' }), chinese('in_transit')])).toEqual([undefined, undefined]);
  });

  it('names a return of a parcel sent back as its page does, and no step for a notice in no stage', () => {
    expect(steps('de', [chinese('returned')])).toEqual([de['stage.returned']]);
    expect(steps('de', [chinese('returned')], true)).toEqual([de['stage.sent_back']]);
    expect(steps('de', [chinese('pending')])).toEqual([undefined]);
  });
});
