import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  countdown,
  initialLookup,
  lookupStep,
  RESTING_SURVEY,
  secondsLeft,
  startsDeviceParcel,
  survey,
  unanswered,
  type DeviceParcel,
  type LookupEvent,
  type LookupState,
} from './machine';
import type { CarrierId } from '../../types';
import { mistypedNumber } from './reading';
import type { GivenPostcode } from '../../lib/postcodeMemory';

// Every number here is fictional.
const UPS = '1ZDEMO202600000001';
const SHARED = '01234564890123'; // A shape several carriers use: the carriers are asked.
const EXPRESS = '0000000046'; // Ten digits: DHL Express shares this shape with other carriers.
const SHAPELESS = 'DEMO447120'; // No carrier's shape: nobody can be asked.
const AMAZON = 'TBA123476789012';
const TYPO = 'LX1234367B5DE';
const PICKUP = '204617'; // Six digits: a locker's or a pickup point's code.

function run(
  events: LookupEvent[],
  device: readonly DeviceParcel[] = [],
  from: LookupState = initialLookup(),
  postcodes: readonly GivenPostcode[] = [],
): LookupState {
  return events.reduce((state, event) => lookupStep(state, event, device, postcodes), from);
}
const typed = (text: string): LookupEvent => ({ type: 'edit', text, via: 'typing' });
const pasted = (text: string): LookupEvent => ({ type: 'edit', text, via: 'paste' });
const track: LookupEvent = { type: 'submit' };
const rested = (text: string): LookupEvent => ({ type: 'pause', text });

describe('an empty field', () => {
  it('is what the door shows before the code that reads it is here', () => {
    const postcodes: GivenPostcode[] = [{ carrier: 'dpd', postcode: '8001' }];
    for (const [region, dialling] of [[null, null], ['CH', 'CH'], ['US', 'US'], ['DE', 'FR']] as const) {
      const { input, ...found } = survey(initialLookup('', region, dialling), [{ id: 'p1', number: UPS, carrier: 'ups' }], postcodes);
      const { input: restingInput, ...resting } = RESTING_SURVEY;
      expect(found).toEqual(resting);
      expect(input('dpdPostcode')).toBe(restingInput('dpdPostcode'));
    }
  });
});

describe('going on', () => {
  it('accepts the printed examples in the GLS US and CTTYEX guides', () => {
    const examples = (carrier: string) => Array.from(readFileSync(`content/carriers/${carrier}/en.md`, 'utf8')
      .matchAll(/^\| `([^`]+)` \|/gm), (match) => match[1]!);
    for (const printed of examples('gls-us').slice(0, 2)) {
      const state = run([pasted(printed)]);
      expect(survey(state)).toMatchObject({ placeholder: false, ask: printed.toUpperCase().replaceAll(' ', '') });
    }
    const short = examples('cttyex')[1]!;
    expect(survey(run([pasted(short)]))).toMatchObject({ placeholder: false });
    expect(mistypedNumber(short)).toEqual({ kind: 'mistyped', carrier: 'cttyex', change: 'missing' });
  });

  it('waits for Track when the number was typed, however certain the carrier', () => {
    const state = run([typed(UPS), rested(UPS)]);
    expect(state.job).toBeNull();
    expect(survey(state)).toMatchObject({ carrier: 'ups', source: 'shape', certain: true, need: null });
    expect(run([track], [], state).job).toEqual({ type: 'lookup', carrier: 'ups', input: { trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' } });
  });

  it('goes straight on after a paste when the carrier is certain and nothing else is needed', () => {
    expect(run([pasted(`Your parcel ${UPS} is on its way`)]).job).toEqual({ type: 'lookup', carrier: 'ups', input: { trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' } });
    expect(run([pasted('https://www.dhl.com/ch-en/home/tracking.html?tracking-id=1234577899')]).job)
      .toMatchObject({ input: { trackingNumber: '1234577899', carrier: 'dhl' } });
  });

  it('sends the number and the carrier and nothing else', () => {
    const { job } = run([pasted('99.34.123456.78901234')]);
    expect(job).toEqual({ type: 'lookup', carrier: 'swiss-post', input: { trackingNumber: '993412345678901234', carrier: 'swiss-post', carrierFrom: 'format' } });
  });

  it('sends a Tiui folio with its hyphens, which Tiui needs, and the same shape under another carrier without them', () => {
    const typing = run([typed('24-61-7035')]);
    expect(run([{ type: 'choose', carrier: 'tiui' }, track], [], typing).job)
      .toEqual({ type: 'lookup', carrier: 'tiui', input: { trackingNumber: '24-61-7035', carrier: 'tiui', carrierFrom: 'reader' } });
    expect(run([{ type: 'choose', carrier: 'seino' }, track], [], typing).job)
      .toMatchObject({ input: { trackingNumber: '24617035', carrier: 'seino' } });
  });

  it('does nothing while a lookup is on its way', () => {
    const opening = run([pasted(UPS)]);
    expect(run([track, typed('other'), pasted('1ZDEMO202600000002'), { type: 'choose', carrier: 'dhl' }], [], opening)).toBe(opening);
    expect(run([{ type: 'done' }], [], opening)).toMatchObject({ job: null, text: UPS });
  });
});

describe('asking the carriers', () => {
  it.each([
    ['CE123436785FI', 'posti', ['posti', 'chronopost']],
    ['RA123436785IR', 'chronopost', ['chronopost']],
  ] as const)('confirms the postal fallback %s through its direct carrier before continuing a paste', (number, carrier, asked) => {
    const waiting = run([pasted(number)]);
    expect(waiting.job).toBeNull();
    expect(survey(waiting)).toMatchObject({ ask: number, carrier: 'intl-post', certain: false,
      check: { status: 'asking', asked: [] }, need: 'wait' });
    const found = run([{ type: 'answer', answer: { trackingNumber: number, carrier, asked: [...asked] } }], [], waiting);
    expect(found.job).toEqual({ type: 'lookup', carrier, input: { trackingNumber: number, carrier, carrierFrom: 'recognized' } });
  });

  it('keeps the postal fallback and manual choices when direct recognition finds nothing', () => {
    const number = 'CE123436785FI';
    const waiting = run([pasted(number)]);
    const none = run([{ type: 'answer', answer: { trackingNumber: number, carrier: 'intl-post', asked: ['posti', 'chronopost'] } }], [], waiting);
    expect(none.job).toEqual({ type: 'lookup', carrier: 'intl-post', input: { trackingNumber: number, carrier: 'intl-post', carrierFrom: 'format' } });
    expect(survey(none)).toMatchObject({ carrier: 'intl-post', certain: false, check: { status: 'none' } });
    const chosen = run([{ type: 'choose', carrier: 'ups' }, track], [], waiting);
    expect(chosen.job).toEqual({ type: 'lookup', carrier: 'ups', input: { trackingNumber: number, carrier: 'ups', carrierFrom: 'reader' } });
  });

  it('asks the carrier whose page handed the number over about a number of no known shape', () => {
    const handed = run([{ type: 'hint', carrier: 'mtscn' }, pasted(SHAPELESS)]);
    expect(handed.hint).toBe('mtscn');
    expect(survey(handed)).toMatchObject({ ask: SHAPELESS, check: { status: 'asking', asked: [] } });
    // A number whose shape names its carrier still needs nobody asked.
    expect(survey(run([{ type: 'hint', carrier: 'mtscn' }, pasted(UPS)])).ask).toBeNull();
  });

  it('asks on a paste, on leaving the field and on Track, never on a keystroke or a pause', () => {
    const typing = run([typed(SHARED), rested(SHARED)]);
    expect(survey(typing)).toMatchObject({ ask: null, check: { status: 'idle' } });
    expect(survey(run([{ type: 'blur' }], [], typing)).ask).toBe(SHARED);
    expect(survey(run([track], [], typing))).toMatchObject({ ask: SHARED, need: 'wait' });
    const paste = run([pasted(SHARED)]);
    expect(survey(paste)).toMatchObject({ ask: SHARED, check: { status: 'asking', asked: [] } });
    // A number of no known shape has nobody to ask.
    expect(survey(run([pasted(SHAPELESS)])).ask).toBeNull();
    // The number goes as typed too: an R+L PRO number is told by its dash.
    expect(survey(run([pasted('31415926-5')]))).toMatchObject({ ask: '314159265', askTyped: '31415926-5' });
  });

  it('goes on by itself when a carrier has the pasted parcel', () => {
    const asking = run([pasted(SHARED)]);
    expect(asking.job).toBeNull();
    expect(asking.intent).toBe('paste');
    // The carrier found needs nothing: straight on.
    const found = run([{ type: 'answer', answer: { trackingNumber: SHARED, carrier: 'seur', asked: ['dpd', 'seur'] } }], [], asking);
    expect(found.job).toEqual({ type: 'lookup', carrier: 'seur', input: { trackingNumber: SHARED, carrier: 'seur', carrierFrom: 'recognized' } });
  });

  it('says the check named a carrier the visitor then took, and the visitor named any other', () => {
    const found = run([typed(SHARED), { type: 'blur' }, { type: 'answer', answer: { trackingNumber: SHARED, carrier: 'seur', asked: ['dpd', 'seur'] } }]);
    expect(run([{ type: 'choose', carrier: 'seur' }, track], [], found).job).toMatchObject({ input: { carrier: 'seur', carrierFrom: 'recognized' } });
    expect(run([{ type: 'choose', carrier: 'dpd' }, track], [], found).job).toMatchObject({ input: { carrier: 'dpd', carrierFrom: 'reader' } });
  });

  it('continues a paste into universal discovery when no carrier knows the number', () => {
    const asking = run([pasted(SHARED)]);
    const none = run([{ type: 'answer', answer: { trackingNumber: SHARED, carrier: 'unknown', asked: ['dpd', 'seur'], unanswered: [] } }], [], asking);
    expect(none.intent).toBe('none');
    expect(survey(none)).toMatchObject({ check: { status: 'none' }, certain: false, need: null });
    expect(none.job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: SHARED, carrierFrom: 'none' } });
  });

  it.each(['unknown', 'failed'] as const)('looks up a pasted Express-shaped number after %s recognition', (outcome) => {
    const waiting = run([pasted(`DHL Express tracking: ${EXPRESS}`)]);
    expect(waiting).toMatchObject({ job: null, intent: 'paste' });
    const answer = outcome === 'unknown'
      ? { trackingNumber: EXPRESS, carrier: 'unknown' as const, asked: ['dhl-express' as const] }
      : unanswered(EXPRESS);
    const found = run([{ type: 'answer', answer }], [], waiting);
    expect(found.job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: EXPRESS, carrierFrom: 'none' } });
  });

  it('keeps a typed unconfirmed number for Track after recognition', () => {
    const asking = run([typed(EXPRESS), { type: 'blur' }]);
    const found = run([{ type: 'answer', answer: unanswered(EXPRESS) }], [], asking);
    expect(found.job).toBeNull();
    expect(run([track], [], found).job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: EXPRESS, carrierFrom: 'none' } });
  });

  it('looks up a pasted number with no recognition candidates', () => {
    const found = run([pasted(SHAPELESS)]);
    expect(survey(found).ask).toBeNull();
    expect(found.job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: SHAPELESS, carrierFrom: 'none' } });
  });

  it('holds a Track until the carriers answer, and degrades quietly when they do not', () => {
    const waiting = run([typed(SHARED), track]);
    expect(waiting).toMatchObject({ job: null, intent: 'track' });
    const refused = run([{ type: 'answer', answer: unanswered(SHARED) }], [], waiting);
    expect(survey({ ...refused, job: null }).check.status).toBe('failed');
    expect(refused.job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: SHARED, carrierFrom: 'none' } });
    // An answer about another number is not this number's answer.
    expect(run([{ type: 'answer', answer: { trackingNumber: '99999994999999', carrier: 'dpd' } }], [], waiting)).toBe(waiting);
  });

  it('drops a pending Track when the text changes', () => {
    const waiting = run([typed(SHARED), track]);
    const edited = run([typed(`${SHARED}4`)], [], waiting);
    expect(edited.intent).toBe('none');
    expect(run([{ type: 'answer', answer: { trackingNumber: SHARED, carrier: 'seur' } }], [], edited).job).toBeNull();
  });

  it('lets the visitor choose when several carriers know the number', () => {
    const several = run([pasted(SHARED), { type: 'answer', answer: { trackingNumber: SHARED, carrier: 'unknown', recognized: ['dpd', 'seur'], asked: ['dpd', 'seur'] } }]);
    expect(several.job).toBeNull();
    expect(survey(several)).toMatchObject({ check: { status: 'several', carriers: ['dpd', 'seur'] }, need: 'carrier' });
    // Track without a choice stays put and leads to the choice.
    const pressed = run([track], [], several);
    expect(pressed.job).toBeNull();
    expect(pressed.halted).toBe(several.halted + 1);
    const chosen = run([{ type: 'choose', carrier: 'seur' }], [], several);
    expect(survey(chosen)).toMatchObject({ carrier: 'seur', source: 'chosen', need: null });
    expect(run([track], [], chosen).job).toMatchObject({ input: { trackingNumber: SHARED, carrier: 'seur' } });
  });

  it('asks nobody once a carrier is chosen by hand, and does not wait for an answer', () => {
    const chosen = run([typed(SHARED), { type: 'choose', carrier: 'seur' }, track]);
    expect(chosen.job).toMatchObject({ input: { trackingNumber: SHARED, carrier: 'seur' } });
    expect(survey({ ...chosen, job: null })).toMatchObject({ ask: null, check: { status: 'idle' } });
  });

  it('forgets a carrier chosen by hand when the number changes', () => {
    const chosen = run([typed(SHAPELESS), { type: 'choose', carrier: 'dhl' }]);
    expect(survey(chosen)).toMatchObject({ carrier: 'dhl', source: 'chosen' });
    expect(run([typed(`${SHAPELESS}9`)], [], chosen).carrier).toBe('auto');
    // The same number, written differently, keeps it.
    expect(run([typed(` ${SHAPELESS} `)], [], chosen).carrier).toBe('dhl');
  });
});

describe('input edge cases', () => {
  it('says that a text holds no number once typing rests, or at once on Track', () => {
    const typing = run([typed('hello there')]);
    expect(survey(typing).nothing).toBe(false);
    expect(survey(run([rested('hello there')], [], typing))).toMatchObject({ nothing: true, need: 'number' });
    const pressed = run([track], [], typing);
    expect(survey(pressed).nothing).toBe(true);
    expect(pressed.job).toBeNull();
    // An empty field has nothing to say until Track is pressed.
    expect(survey(initialLookup()).nothing).toBe(false);
    expect(survey(run([track])).nothing).toBe(false);
    // The notice goes as soon as a number appears.
    expect(survey(run([typed('hello 1ZDEMO202600000001')], [], pressed)).nothing).toBe(false);
    expect(survey(run([pasted('Thanks for your order!')])).nothing).toBe(true);
  });

  it('lists several numbers, tracks the first unless another is picked, and never picks for a paste', () => {
    const text = `UPS ${UPS}\nUPS 1ZDEMO202600000029\nSwiss Post 99.34.123456.78901234`;
    const state = run([pasted(text)]);
    expect(state.job).toBeNull();
    expect(survey(state).several.map(({ normalized }) => normalized)).toEqual([UPS, '1ZDEMO202600000029', '993412345678901234']);
    expect(survey(state)).toMatchObject({ normalized: UPS, carrier: 'ups' });
    expect(run([track], [], state).job).toMatchObject({ input: { trackingNumber: UPS, carrier: 'ups' } });
    const picked = run([{ type: 'pick', number: '993412345678901234' }], [], state);
    expect(picked.job).toBeNull();
    expect(run([track], [], picked).job).toMatchObject({ input: { trackingNumber: '993412345678901234', carrier: 'swiss-post' } });
    // A pick that is no longer in the text is dropped.
    expect(run([typed(`UPS ${UPS}\nUPS 1ZDEMO202600000029`)], [], picked).pick).toBeNull();
  });

  it('asks what a text sent before it could be read leaves open, and says at once what stops it', () => {
    const sent = (text: string) => run([{ type: 'edit', text, via: 'sent' }]);
    expect(sent(UPS).job).toMatchObject({ type: 'lookup', carrier: 'ups' });
    // Track pressed with these in view would answer them.
    expect(sent(TYPO)).toMatchObject({ job: null, raised: true, halted: 1 });
    expect(survey(sent(TYPO)).typo).not.toBeNull();
    expect(sent(`${UPS} and 00340434161094042557`)).toMatchObject({ job: null, raised: true, halted: 1 });
  });

  it('asks about a check digit that does not add up, with the likely number', () => {
    const typing = run([typed(TYPO)]);
    expect(survey(typing).typo).toBeNull();
    const shown = run([rested(TYPO)], [], typing);
    expect(survey(shown)).toMatchObject({ typo: { suggestion: 'LX123436785DE' }, need: 'typo' });
    // A paste shows the question at once and does not go on.
    expect(run([pasted(TYPO)])).toMatchObject({ job: null, intent: 'none' });
    expect(survey(run([pasted(TYPO)])).typo).not.toBeNull();
  });

  it('shows the question on a first Track and tracks as typed on the second', () => {
    const first = run([typed(TYPO), track]);
    expect(first.job).toBeNull();
    expect(survey(first).typo).not.toBeNull();
    const second = run([track], [], first);
    expect(second.asTyped).toBe(TYPO);
    expect(second.job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: TYPO, carrierFrom: 'none' } });
  });

  it('tracks a number as typed when asked to, and the suggestion when that is taken', () => {
    const shown = run([typed(TYPO), rested(TYPO)]);
    expect(run([{ type: 'asTyped' }], [], shown).job).toMatchObject({ input: { trackingNumber: TYPO } });
    // The suggestion arrives like a paste: its carrier is certain, so it goes straight on.
    expect(run([pasted('LX123436785DE')], [], shown).job).toMatchObject({ input: { trackingNumber: 'LX123436785DE', carrier: 'dhl' } });
  });

  it('holds an Amazon order number back', () => {
    const typing = run([typed('302-4571983-2294617')]);
    expect(survey(typing)).toMatchObject({ order: null, match: null, need: 'order' });
    expect(survey(run([rested('302-4571983-2294617')], [], typing)).order).toBe('amazon');
    const pressed = run([track], [], typing);
    expect(survey(pressed)).toMatchObject({ order: 'amazon', nothing: false });
    expect(pressed.job).toBeNull();
    expect(run([pasted('302-4571983-2294617')]).job).toBeNull();
  });

  it('holds a Shein order number back, and says it is Shein’s', () => {
    const state = run([pasted('GSH0A1B2C3D4E5F'), track]);
    expect(survey(state)).toMatchObject({ order: 'shein', match: null, need: 'order', nothing: false });
    expect(state.job).toBeNull();
  });

  it('holds a Shopee order number back, and says it is Shopee’s', () => {
    const state = run([pasted('261025ABCD1234'), track]);
    expect(survey(state)).toMatchObject({ order: 'shopee', match: null, need: 'order', nothing: false });
    expect(state.job).toBeNull();
  });

  it('holds a Temu order number back, and says it is Temu’s', () => {
    const state = run([pasted('PO-000-00000000000000000'), track]);
    expect(survey(state)).toMatchObject({ order: 'temu', match: null, need: 'order', nothing: false });
    expect(state.job).toBeNull();
  });

  it('holds a Mercado Libre order number back, and says it is Mercado Libre’s', () => {
    const state = run([pasted('2000012345678901'), track]);
    expect(survey(state)).toMatchObject({ order: 'mercadolibre', match: null, need: 'order', nothing: false });
    expect(state.job).toBeNull();
  });

  it('holds a pickup code back, unless a carrier is picked by hand', () => {
    const typing = run([typed(PICKUP)]);
    // Six digits may be the start of a longer number: the notice waits for the text to rest.
    expect(survey(typing)).toMatchObject({ pickup: false, need: 'code', ask: null });
    expect(survey(run([rested(PICKUP)], [], typing)).pickup).toBe(true);
    expect(survey(run([typed(`${PICKUP}78901`), rested(`${PICKUP}78901`)])).pickup).toBe(false);
    const pressed = run([track], [], typing);
    expect(survey(pressed)).toMatchObject({ pickup: true, nothing: false });
    expect(pressed.job).toBeNull();
    expect(run([pasted('204 617')]).job).toBeNull();
    const chosen = run([{ type: 'choose', carrier: 'pannon-xp' }, track], [], typing);
    expect(survey(chosen).pickup).toBe(false);
    expect(chosen.job).toEqual({ type: 'lookup', carrier: 'pannon-xp', input: { trackingNumber: PICKUP, carrier: 'pannon-xp', carrierFrom: 'reader' } });
  });

  it('holds a placeholder such as the demo number back, under any carrier, and asks nobody about it', () => {
    const typing = run([typed('123EXAMPLE')]);
    expect(survey(typing)).toMatchObject({ placeholder: false, need: 'code', ask: null });
    expect(survey(run([rested('123EXAMPLE')], [], typing))).toMatchObject({ placeholder: true, pickup: false, ask: null });
    const pressed = run([track], [], typing);
    expect(survey(pressed)).toMatchObject({ placeholder: true, nothing: false });
    expect(pressed.job).toBeNull();
    const chosen = run([{ type: 'choose', carrier: 'nacex' }, track], [], typing);
    expect(survey(chosen)).toMatchObject({ placeholder: true, need: 'code' });
    expect(chosen.job).toBeNull();
  });

  it("holds a mobile number as dialled in the device's country back as a placeholder", () => {
    const phone = '0981 000 001';
    const home = run([typed(phone), rested(phone)], [], initialLookup('', null, 'PY'));
    expect(survey(home)).toMatchObject({ placeholder: true, need: 'code', ask: null });
    expect(run([track], [], home).job).toBeNull();
    // Dialled elsewhere, the same digits may be a tracking number.
    expect(survey(run([typed(phone), rested(phone)], [], initialLookup('', null, 'CH')))).toMatchObject({ placeholder: false });
  });
});

describe('what a carrier asks for', () => {
  const GLS = 'gls-ch';

  it('asks for a required postcode before the lookup, and sends it only to that carrier', () => {
    const chosen = run([typed(SHARED), { type: 'choose', carrier: GLS }]);
    expect(survey(chosen)).toMatchObject({ need: 'input', fields: [{ field: 'dpdPostcode' }], missing: { field: 'dpdPostcode' } });
    const refused = run([track], [], chosen);
    expect(refused.job).toBeNull();
    expect(refused.trouble).toEqual({ kind: 'validation', message: 'error.postcode' });
    const filled = run([{ type: 'fill', carrier: GLS, field: 'dpdPostcode', value: '8004' }], [], refused);
    expect(filled.trouble).toBeNull();
    expect(run([track], [], filled).job).toEqual({ type: 'lookup', carrier: GLS, input: { trackingNumber: SHARED, carrier: GLS, dpdPostcode: '8004', carrierFrom: 'reader' } });
    // Another carrier never sees it.
    const other = run([{ type: 'choose', carrier: 'seur' }, track], [], filled);
    expect(other.job).toMatchObject({ input: { trackingNumber: SHARED, carrier: 'seur' } });
    expect(other.job).not.toHaveProperty('input.dpdPostcode');
  });

  it('refuses a postcode that cannot be one', () => {
    const state = run([typed(SHARED), { type: 'choose', carrier: GLS }, { type: 'fill', carrier: GLS, field: 'dpdPostcode', value: '80' }, track]);
    expect(state).toMatchObject({ job: null, trouble: { kind: 'validation', message: 'error.postcode' } });
  });

  it('offers an optional postcode once: a paste stops for it, a Track made before it showed stops once', () => {
    const answer: LookupEvent = { type: 'answer', answer: { trackingNumber: SHARED, carrier: 'dpd', asked: ['dpd'] } };
    // Pasted: the carrier turns out to offer an input, so the visitor is asked first.
    const pasting = run([pasted(SHARED), answer]);
    expect(pasting.job).toBeNull();
    expect(survey(pasting)).toMatchObject({ carrier: 'dpd', source: 'found', fields: [{ field: 'dpdPostcode', optional: true }], need: null });
    // With the field in front of them, Track goes on without it.
    expect(run([track], [], pasting).job).toEqual({ type: 'lookup', carrier: 'dpd', input: { trackingNumber: SHARED, carrier: 'dpd', carrierFrom: 'recognized' } });
    // Typed: Track was pressed before the field existed.
    const pressed = run([typed(SHARED), track, answer]);
    expect(pressed.job).toBeNull();
    expect(pressed.offered).toBe(`dpd:${SHARED}`);
    const filled = run([{ type: 'fill', carrier: 'dpd', field: 'dpdPostcode', value: '8004' }, track], [], pressed);
    expect(filled.job).toMatchObject({ input: { trackingNumber: SHARED, carrier: 'dpd', dpdPostcode: '8004' } });
  });
});

describe('the country of a postcode', () => {
  const POSTNL = '3SABCD826405193';
  const chosen = (from?: LookupState) => run([typed(POSTNL), { type: 'choose', carrier: 'spring-gds' }], [], from);

  it('starts on the device’s country when the carrier takes a postcode from it, otherwise the carrier’s own', () => {
    expect(survey(chosen())).toMatchObject({ postcodeCountry: 'NL', fields: [{ field: 'dpdPostcode', placeholder: '1234 AB' }] });
    expect(survey(chosen(initialLookup('', 'BE')))).toMatchObject({ postcodeCountry: 'BE', fields: [{ placeholder: '1000' }] });
  });

  it('takes a postcode from the country named beside it, and sends that country with it', () => {
    const refused = run([{ type: 'fill', carrier: 'spring-gds', field: 'dpdPostcode', value: '1000' }, track], [], chosen());
    expect(refused).toMatchObject({ job: null, trouble: { kind: 'validation', message: 'error.postcode' } });
    const belgian = run([{ type: 'country', carrier: 'spring-gds', country: 'BE' }], [], refused);
    expect(belgian.trouble).toBeNull();
    expect(survey(belgian)).toMatchObject({ postcodeCountry: 'BE', fields: [{ placeholder: '1000' }], missing: null });
    expect(run([track], [], belgian).job).toEqual({ type: 'lookup', carrier: 'spring-gds',
      input: { trackingNumber: POSTNL, carrier: 'spring-gds', dpdPostcode: '1000', dpdPostcodeCountry: 'BE', carrierFrom: 'reader' } });
    // The carrier's own country goes without one.
    const dutch = run([{ type: 'country', carrier: 'spring-gds', country: 'NL' },
      { type: 'fill', carrier: 'spring-gds', field: 'dpdPostcode', value: '1012 AB' }, track], [], belgian);
    expect(dutch.job).toEqual({ type: 'lookup', carrier: 'spring-gds',
      input: { trackingNumber: POSTNL, carrier: 'spring-gds', dpdPostcode: '1012 AB', carrierFrom: 'reader' } });
  });
});

describe('a carrier that may have the number', () => {
  const SHEIN = 'E25010100000001'; // A SHEIN shape: Paack may have it, and answers only with the delivery postcode.
  const answer: LookupEvent = { type: 'answer', answer: { trackingNumber: SHEIN, carrier: 'unknown', inputSuggested: { carrier: 'paack', field: 'dpdPostcode' } } };

  it('offers its postcode, optional, and names the carrier only with the postcode', () => {
    const pasting = run([pasted(SHEIN), answer]);
    expect(pasting.job).toBeNull();
    expect(survey(pasting)).toMatchObject({ carrier: 'unknown', source: 'none', suggested: 'paack', inputCarrier: 'paack',
      fields: [{ field: 'dpdPostcode', optional: true }], missing: null, need: null });
    expect(pasting.offered).toBe(`paack:${SHEIN}`);
    // Without the postcode the lookup goes on as before; with it, it names the carrier.
    expect(run([track], [], pasting).job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: SHEIN, carrierFrom: 'none' } });
    const filled = run([{ type: 'fill', carrier: 'paack', field: 'dpdPostcode', value: '1201' }, track], [], pasting);
    expect(filled.job).toEqual({ type: 'lookup', carrier: 'paack', input: { trackingNumber: SHEIN, carrier: 'paack', dpdPostcode: '1201', carrierFrom: 'recognized' } });
  });

  it('offers the postcode DHL asked for, any country\'s, though its catalog entry lists none', () => {
    const number = '00340434161094000001';
    const pasting = run([pasted(number), { type: 'answer', answer: { trackingNumber: number, carrier: 'unknown', inputSuggested: { carrier: 'dhl', field: 'dpdPostcode' } } }]);
    expect(survey(pasting)).toMatchObject({ suggested: 'dhl', fields: [{ field: 'dpdPostcode', optional: true }], missing: null });
    const filled = run([{ type: 'fill', carrier: 'dhl', field: 'dpdPostcode', value: '1011 AB' }, track], [], pasting);
    expect(filled.job).toMatchObject({ type: 'lookup', carrier: 'dhl', input: { trackingNumber: number, carrier: 'dhl', dpdPostcode: '1011 AB' } });
  });

  it('gives way to a carrier chosen by hand, and offers nothing without a suggestion', () => {
    const pasting = run([pasted(SHEIN), answer]);
    expect(survey(run([{ type: 'choose', carrier: 'gls-es' }], [], pasting))).toMatchObject({ suggested: null, carrier: 'gls-es' });
    const unknown = run([pasted(SHEIN), { type: 'answer', answer: { trackingNumber: SHEIN, carrier: 'unknown' } }]);
    expect(survey(unknown)).toMatchObject({ suggested: null, fields: [] });
    expect(unknown.job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: SHEIN, carrierFrom: 'none' } });
  });
});

describe('a carrier that shows the number with the phone’s digits', () => {
  // JT and 13 digits fit J&T and J&T China; J&T China's tracker cannot confirm a number without the phone's digits.
  const JT = 'JT0805136742918';
  const answer: LookupEvent = { type: 'answer', answer: { trackingNumber: JT, carrier: 'unknown', asked: ['j-and-t'] } };

  it('offers its field, optional, and names the carrier only with the digits', () => {
    const pasting = run([pasted(JT), answer]);
    expect(pasting.job).toBeNull();
    expect(survey(pasting)).toMatchObject({ carrier: 'unknown', source: 'none', suggested: 'j-and-t-cn', suggestedBy: 'shape',
      inputCarrier: 'j-and-t-cn', fields: [{ field: 'phoneDigits', optional: true }], missing: null, need: null });
    expect(run([track], [], pasting).job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: JT, carrierFrom: 'none' } });
    const filled = run([{ type: 'fill', carrier: 'j-and-t-cn', field: 'phoneDigits', value: '0123' }, track], [], pasting);
    expect(filled.job).toEqual({ type: 'lookup', carrier: 'j-and-t-cn', input: { trackingNumber: JT, carrier: 'j-and-t-cn', phoneDigits: '0123', carrierFrom: 'format' } });
  });

  it('offers the carrier the server names for the digits over the one the shape points to', () => {
    // Synthetic: the server's word decides, even for a carrier the app's catalog would not pick.
    const named = run([pasted(JT), { type: 'answer', answer: { trackingNumber: JT, carrier: 'unknown', asked: ['j-and-t'],
      inputSuggested: { carrier: 'j-and-t-mx', field: 'phoneDigits' } } }]);
    expect(survey(named)).toMatchObject({ suggested: 'j-and-t-mx', suggestedBy: 'found', inputCarrier: 'j-and-t-mx',
      fields: [{ field: 'phoneDigits', optional: true }] });
    // The server named it: the lookup says so.
    expect(run([{ type: 'fill', carrier: 'j-and-t-mx', field: 'phoneDigits', value: '0123' }, track], [], named).job)
      .toMatchObject({ input: { carrier: 'j-and-t-mx', carrierFrom: 'recognized' } });
  });

  it('asks nothing once a carrier knows the number, or for a carrier chosen by hand', () => {
    const known = run([pasted(JT), { type: 'answer', answer: { trackingNumber: JT, carrier: 'j-and-t', asked: ['j-and-t'] } }]);
    expect(survey(known)).toMatchObject({ suggested: null, carrier: 'j-and-t', fields: [] });
    const chosen = run([{ type: 'choose', carrier: 'j-and-t' }], [], run([pasted(JT), answer]));
    expect(survey(chosen)).toMatchObject({ suggested: null, carrier: 'j-and-t', fields: [] });
  });
});

describe('a Mondial Relay link that names the shop', () => {
  // Made-up brand and number.
  const branded = 'https://www.mondialrelay.fr/suivi-de-colis?codeMarque=ZZ&numeroExpedition=40283715';

  it('stands for the postcode of an 8-digit number, even one typed before', () => {
    const job = { type: 'lookup', carrier: 'mondial-relay',
      input: { trackingNumber: '40283715', carrier: 'mondial-relay', trackingUrl: branded, carrierFrom: 'format' } };
    expect(run([pasted(branded)]).job).toEqual(job);
    const before = run([typed('40283715'), { type: 'choose', carrier: 'mondial-relay' }, { type: 'fill', carrier: 'mondial-relay', field: 'dpdPostcode', value: '75001' }]);
    expect(run([{ type: 'choose', carrier: 'auto' }, pasted(branded)], [], before).job).toEqual(job);
  });

  it('still asks for the postcode without the shop', () => {
    const plain = run([pasted('https://www.mondialrelay.fr/suivi-de-colis?numeroExpedition=40283715')]);
    expect(plain.job).toBeNull();
    expect(survey(plain).fields.map(({ field }) => field)).toEqual(['dpdPostcode']);
  });
});

describe('a carrier that shows the parcel only with its delivery postcode and house number', () => {
  // Made-up numbers: a barcode that ends in 49 and the postcode it is for, and a reference in a shipper's link.
  const BARCODE = '123456789012345674910115';
  const REF = '9000000001';
  const link = (query: string) => `https://www.trans-o-flex.com/sendungsverfolgung/tracking?${query}`;
  const fill = (field: 'dpdPostcode' | 'houseNumber', value: string): LookupEvent => ({ type: 'fill', carrier: 'trans-o-flex', field, value });

  it('offers the house number of a barcode nobody knew, and names the carrier only with it', () => {
    const pasting = run([pasted(BARCODE), { type: 'answer', answer: { trackingNumber: BARCODE, carrier: 'unknown', asked: ['inpost'] } }]);
    expect(survey(pasting)).toMatchObject({ carrier: 'unknown', suggested: 'trans-o-flex', suggestedBy: 'shape', inputCarrier: 'trans-o-flex',
      fields: [{ field: 'houseNumber', optional: true }], missing: null, need: null });
    expect(run([track], [], pasting).job).toEqual({ type: 'lookup', carrier: 'unknown', input: { trackingNumber: BARCODE, carrierFrom: 'none' } });
    expect(run([fill('houseNumber', '12a'), track], [], pasting).job).toEqual({ type: 'lookup', carrier: 'trans-o-flex', houseNumber: true,
      input: { trackingNumber: BARCODE, carrier: 'trans-o-flex', deliveryAddress: { houseNumber: '12a' }, carrierFrom: 'format' } });
  });

  it('asks a chosen carrier’s number for both, one never without the other', () => {
    const chosen = run([typed(REF), { type: 'choose', carrier: 'trans-o-flex' }]);
    expect(survey(chosen).fields.map(({ field, optional }) => [field, optional])).toEqual([['dpdPostcode', true], ['houseNumber', true]]);
    const half = run([fill('dpdPostcode', '10115'), track], [], chosen);
    expect(half).toMatchObject({ job: null, trouble: { kind: 'validation', message: 'error.houseNumber' } });
    expect(run([fill('houseNumber', '12a'), track], [], chosen)).toMatchObject({ job: null, trouble: { kind: 'validation', message: 'error.postcode' } });
    expect(run([fill('houseNumber', '12a'), track], [], half).job).toEqual({ type: 'lookup', carrier: 'trans-o-flex', houseNumber: true,
      input: { trackingNumber: REF, carrier: 'trans-o-flex', deliveryAddress: { postcode: '10115', houseNumber: '12a' }, carrierFrom: 'reader' } });
  });

  it('asks nothing for a link that carries the address, and starts from the postcode of one that lacks the house number', () => {
    const complete = link(`ref=${BARCODE}&type=barcode&zip=10115&streetno=12a`);
    expect(run([pasted(complete)]).job).toEqual({ type: 'lookup', carrier: 'trans-o-flex',
      input: { trackingNumber: BARCODE, carrier: 'trans-o-flex', trackingUrl: complete, carrierFrom: 'format' } });
    const lacking = run([pasted(link(`ref=${REF}&type=ref&zip=10115`))]);
    expect(lacking.job).toBeNull();
    expect(survey(lacking)).toMatchObject({ fields: [{ field: 'dpdPostcode' }, { field: 'houseNumber' }], need: null });
    expect(survey(lacking).input('dpdPostcode')).toBe('10115');
    expect(run([fill('houseNumber', '7'), track], [], lacking).job).toMatchObject({
      input: { deliveryAddress: { postcode: '10115', houseNumber: '7' } }, houseNumber: true });
  });

  it('never sends a pasted link with an address typed before it', () => {
    const before = run([typed(REF), { type: 'choose', carrier: 'trans-o-flex' }, fill('dpdPostcode', '10115'), fill('houseNumber', '12')]);
    const complete = link('ref=9000000002&type=ref&zip=80331&streetno=5');
    expect(run([pasted(complete)], [], before).job).toMatchObject({ type: 'lookup', input: { trackingNumber: '9000000002', trackingUrl: complete } });
    // Nor starts the fields of one that lacks the house number from it.
    const lacking = run([pasted(link('ref=9000000002&type=ref&zip=80331'))], [], before);
    expect([survey(lacking).input('dpdPostcode'), survey(lacking).input('houseNumber')]).toEqual(['80331', '']);
    // A house number typed and emptied again there leaves the link to go as it came.
    expect(run([fill('houseNumber', '5'), fill('houseNumber', ''), track], [], lacking).job)
      .toMatchObject({ input: { trackingUrl: link('ref=9000000002&type=ref&zip=80331') } });
  });
});

describe('a postcode this device gave before', () => {
  const GLS = 'gls-ch';
  const choose = (carrier: CarrierId, postcodes: readonly GivenPostcode[]) =>
    run([typed(SHARED), { type: 'choose', carrier }], [], initialLookup(), postcodes);

  it('fills a required postcode in, and the visitor can still change or clear it', () => {
    const postcodes = [{ carrier: 'dpd', postcode: '8004' }] as const;
    const chosen = choose(GLS, postcodes);
    expect(survey(chosen, [], postcodes)).toMatchObject({ need: null, missing: null, remembered: { postcode: '8004' } });
    expect(survey(chosen, [], postcodes).input('dpdPostcode')).toBe('8004');
    expect(run([track], [], chosen, postcodes).job)
      .toEqual({ type: 'lookup', carrier: GLS, input: { trackingNumber: SHARED, carrier: GLS, dpdPostcode: '8004', carrierFrom: 'reader' } });
    const cleared = run([{ type: 'fill', carrier: GLS, field: 'dpdPostcode', value: '' }], [], chosen, postcodes);
    expect(survey(cleared, [], postcodes)).toMatchObject({ need: 'input', missing: { field: 'dpdPostcode' } });
  });

  it('leaves an optional one empty, for the visitor to use', () => {
    const postcodes = [{ carrier: GLS, postcode: '8004' }] as const;
    const chosen = choose('dpd', postcodes);
    expect(survey(chosen, [], postcodes)).toMatchObject({ remembered: { postcode: '8004' } });
    expect(survey(chosen, [], postcodes).input('dpdPostcode')).toBe('');
    expect(run([track], [], chosen, postcodes).job).toEqual({ type: 'lookup', carrier: 'dpd', input: { trackingNumber: SHARED, carrier: 'dpd', carrierFrom: 'reader' } });
  });

  it("prefers the same carrier's, and skips one the field does not take", () => {
    const glsField = (postcodes: GivenPostcode[]) => survey(choose(GLS, postcodes), [], postcodes);
    expect(glsField([{ carrier: 'dpd', postcode: '8004' }, { carrier: GLS, postcode: '1200' }]).input('dpdPostcode')).toBe('1200');
    // A French postcode never fills a Swiss carrier's four digits.
    expect(glsField([{ carrier: 'dpd', postcode: '75001' }])).toMatchObject({ remembered: null, missing: { field: 'dpdPostcode' } });
    expect(glsField([{ carrier: 'dpd', postcode: '75001' }, { carrier: 'dpd', postcode: '8004' }]).input('dpdPostcode')).toBe('8004');
  });

  it('gives way to the one the pasted link holds, until the visitor types one', () => {
    // Made-up numbers and postcodes: Packs needs the postcode, Trunkrs shows the parcel only with it.
    const PACKS = 'https://www.packs.nl/tracktrace?zendingnr=40283715&postcode=1234AB';
    const postcodes = [{ carrier: 'packs', postcode: '1011 CD' }] as const;
    // Nothing is left to ask, so a paste goes on.
    const linked = run([pasted(PACKS)], [], initialLookup(), postcodes);
    expect(survey(linked, [], postcodes)).toMatchObject({ carrier: 'packs', need: null, missing: null });
    expect(survey(linked, [], postcodes).input('dpdPostcode')).toBe('1234AB');
    expect(linked.job).toMatchObject({ input: { trackingNumber: '40283715', carrier: 'packs', dpdPostcode: '1234AB' } });
    const optional = 'https://parcel.trunkrs.nl/400000001/1234AB';
    expect(run([pasted(optional)]).job).toMatchObject({ input: { trackingNumber: '400000001', carrier: 'trunkrs', dpdPostcode: '1234AB' } });

    // One typed over it is the visitor's own, seen before the lookup goes.
    const own = run([typed(PACKS), { type: 'fill', carrier: 'packs', field: 'dpdPostcode', value: '2000 EF' }], [], initialLookup(), postcodes);
    expect(survey(own, [], postcodes).input('dpdPostcode')).toBe('2000 EF');
    const another = run([typed(PACKS.replace('40283715', '40283716').replace('1234AB', '5678GH'))], [], own, postcodes);
    expect(survey(another, [], postcodes).input('dpdPostcode')).toBe('2000 EF');

    // Never from the text around a link, from a link that holds none, or for another carrier.
    for (const text of ['https://www.packs.nl/tracktrace?zendingnr=40283715 1234AB Exampletown', 'Packs 40283715, 1234AB']) {
      expect(survey(run([typed(text), { type: 'choose', carrier: 'packs' }])).input('dpdPostcode')).toBe('');
    }
    expect(survey(run([typed(PACKS), { type: 'choose', carrier: 'transmission' }])).input('dpdPostcode')).toBe('');
    // One the carrier's field does not take is left out.
    expect(survey(run([typed(PACKS.replace('1234AB', 'ZZ11ZZ'))]))).toMatchObject({ missing: { field: 'dpdPostcode' } });
  });

  it('brings the country it was given from, and names it with the postcode', () => {
    const MONDIAL = '40283715'; // Mondial Relay's eight digits need the postcode, from any country.
    const postcodes = [{ carrier: 'spring-gds', postcode: '1000', country: 'BE' }] as const;
    const chosen = run([typed(MONDIAL), { type: 'choose', carrier: 'mondial-relay' }], [], initialLookup('', 'FR'), postcodes);
    expect(survey(chosen, [], postcodes)).toMatchObject({ postcodeCountry: 'BE', remembered: { postcode: '1000', country: 'BE' }, missing: null });
    expect(run([track], [], chosen, postcodes).job).toEqual({ type: 'lookup', carrier: 'mondial-relay',
      input: { trackingNumber: MONDIAL, carrier: 'mondial-relay', dpdPostcode: '1000', dpdPostcodeCountry: 'BE', carrierFrom: 'reader' } });
    // Another country named beside it leaves it out.
    const french = run([{ type: 'country', carrier: 'mondial-relay', country: 'FR' }], [], chosen, postcodes);
    expect(survey(french, [], postcodes)).toMatchObject({ postcodeCountry: 'FR', remembered: null, missing: { field: 'dpdPostcode' } });
    // An optional field offers it with its country, and starts on the device's until it is used.
    const postnl = run([typed('3SABCD826405193'), { type: 'choose', carrier: 'spring-gds' }], [], initialLookup('', 'FR'), postcodes);
    expect(survey(postnl, [], postcodes)).toMatchObject({ postcodeCountry: 'FR', remembered: { postcode: '1000', country: 'BE' } });
    expect(survey(postnl, [], postcodes).input('dpdPostcode')).toBe('');
  });

  it('is never sent with a carrier that asks for no postcode', () => {
    const postcodes = [{ carrier: 'dpd', postcode: '8004' }] as const;
    expect(run([pasted(UPS)], [], initialLookup(), postcodes).job)
      .toEqual({ type: 'lookup', carrier: 'ups', input: { trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' } });
  });
});

describe('a number this device already follows', () => {
  const device: DeviceParcel[] = [{ id: 'k7Qm2xHd9RtW', number: UPS, carrier: 'ups' }];

  it('opens its link instead of spending a lookup', () => {
    expect(run([pasted(`1Z DEMO 2026 0000 0001`)], device).job).toEqual({ type: 'open', id: 'k7Qm2xHd9RtW' });
    const typing = run([typed(UPS)], device);
    expect(survey(typing, device)).toMatchObject({ source: 'device', onDevice: device[0], ask: null, fields: [] });
    expect(run([track], device, typing).job).toEqual({ type: 'open', id: 'k7Qm2xHd9RtW' });
  });

  it('looks up again when another carrier is chosen for the number', () => {
    const state = run([typed(UPS), { type: 'choose', carrier: 'dhl' }, track], device);
    expect(state.job).toMatchObject({ type: 'lookup', input: { trackingNumber: UPS, carrier: 'dhl' } });
  });

  it('looks up again the parcel whose own page asks its carrier for more, for as long as that carrier is chosen', () => {
    const own = { type: 'choose', carrier: 'ups', completing: 'k7Qm2xHd9RtW' } as const;
    const completing = run([typed(UPS), own], device);
    expect(survey(completing, device)).toMatchObject({ onDevice: null, source: 'chosen', carrier: 'ups' });
    expect(run([track], device, completing).job).toMatchObject({ type: 'lookup', input: { trackingNumber: UPS, carrier: 'ups' } });
    // The same carrier picked again, or after automatic detection or another number, still asks.
    const again = { type: 'choose', carrier: 'ups' } as const;
    expect(survey(run([again], device, completing), device).onDevice).toBeNull();
    for (const away of [[{ type: 'choose', carrier: 'auto' }], [typed('DEMO4471205'), typed(UPS)]] as const) {
      const left = run([...away], device, completing);
      expect(survey(left, device).onDevice).toEqual(device[0]);
      expect(survey(run([again], device, left), device).onDevice).toBeNull();
    }
  });

  it('does not question the check digit of a number it already follows', () => {
    const known: DeviceParcel[] = [{ id: 'm3Np8sVz4KcY', number: TYPO, carrier: 'unknown' }];
    expect(survey(run([typed(TYPO), rested(TYPO)], known), known)).toMatchObject({ typo: null, source: 'device' });
    expect(run([pasted(TYPO)], known).job).toEqual({ type: 'open', id: 'm3Np8sVz4KcY' });
  });

  it('tells the start of a number it follows, which is most likely that number typed again', () => {
    expect(startsDeviceParcel(UPS.slice(0, 8), device)).toBe(true);
    expect(startsDeviceParcel(UPS, device)).toBe(false);
    expect(startsDeviceParcel(SHARED, device)).toBe(false);
    expect(startsDeviceParcel(UPS.slice(0, 8), [])).toBe(false);
  });

  it('needs no carrier to open a number nobody recognises', () => {
    const known: DeviceParcel[] = [{ id: 'm3Np8sVz4KcY', number: SHAPELESS, carrier: 'gls-ch' }];
    expect(run([pasted(SHAPELESS)], known).job).toEqual({ type: 'open', id: 'm3Np8sVz4KcY' });
  });
});

describe('Amazon numbers', () => {
  it('checks whether Amazon Shipping tracks the parcel publicly before any lookup', () => {
    const waiting = run([typed(AMAZON), track]);
    expect(waiting.job).toBeNull();
    expect(survey(waiting)).toMatchObject({ amazon: true, account: 'checking', ask: AMAZON, need: 'wait' });
    const confirmed = run([{ type: 'answer', answer: { trackingNumber: AMAZON, carrier: 'amazon-shipping', amazonShippingStatus: 'available' } }], [], waiting);
    expect(confirmed.job).toEqual({ type: 'lookup', carrier: 'amazon-shipping', input: { trackingNumber: AMAZON, carrier: 'amazon-shipping', carrierFrom: 'recognized' } });
  });

  it("asks Amazon's tracker nothing about a placeholder in Amazon's shape", () => {
    const pressed = run([typed('UK1234567890'), track]);
    expect(survey(pressed)).toMatchObject({ placeholder: true, need: 'code', account: null, ask: null });
    expect(pressed.job).toBeNull();
  });

  it('sends the visitor to their Amazon account when the parcel is not public', () => {
    const state = run([pasted(AMAZON), { type: 'answer', answer: { trackingNumber: AMAZON, carrier: 'amazon-logistics', amazonShippingStatus: 'not-found' } }]);
    expect(state.job).toBeNull();
    expect(survey(state)).toMatchObject({ account: 'required', need: 'account', carrier: 'amazon-logistics', certain: false });
    expect(run([track], [], state).job).toBeNull();
  });

  it('offers to check again when Amazon gave no answer', () => {
    const state = run([pasted(AMAZON), { type: 'answer', answer: unanswered(AMAZON) }]);
    expect(survey(state)).toMatchObject({ account: 'unavailable', ask: null });
    const again = run([{ type: 'recheck' }], [], state);
    expect(survey(again)).toMatchObject({ account: 'checking', ask: AMAZON });
  });

  it('holds back a carrier chosen by hand that only the Amazon account can track', () => {
    const state = run([typed(SHAPELESS), { type: 'choose', carrier: 'amazon-logistics' }, track]);
    expect(survey(state).account).toBe('required');
    expect(state.job).toBeNull();
  });
});

describe('trouble', () => {
  const opening = run([typed(UPS), track]);

  it('counts a burst limit down and refuses Track meanwhile', () => {
    const limited = run([{ type: 'failed', trouble: { kind: 'burst', until: 42_000 } }], [], opening);
    expect(limited).toMatchObject({ job: null, text: UPS, trouble: { kind: 'burst' } });
    expect(secondsLeft(limited.trouble, 0)).toBe(42);
    expect(secondsLeft(limited.trouble, 41_001)).toBe(1);
    expect(secondsLeft(limited.trouble, 42_000)).toBe(0);
    expect(secondsLeft(limited.trouble, 99_000)).toBe(0);
    expect(countdown(42)).toBe('0:42');
    expect(countdown(125)).toBe('2:05');
    expect(run([track], [], limited)).toBe(limited);
    // Editing or pasting does not get around the wait.
    expect(run([typed('1ZDEMO202600000002'), pasted(UPS)], [], limited)).toMatchObject({ job: null, trouble: { kind: 'burst' } });
    const cooled = run([{ type: 'cooled' }], [], limited);
    expect(cooled.trouble).toBeNull();
    expect(run([track], [], cooled).job).toMatchObject({ type: 'lookup' });
  });

  it('keeps the day’s refusal through an edit, and lets Track ask again', () => {
    const refused = run([{ type: 'failed', trouble: { kind: 'daily' } }], [], opening);
    expect(secondsLeft(refused.trouble, 0)).toBe(0);
    expect(run([typed('1ZDEMO202600000002')], [], refused).trouble).toEqual({ kind: 'daily' });
    expect(run([track], [], refused)).toMatchObject({ trouble: null, job: { type: 'lookup' } });
  });

  it('loses nothing from the field when offline or when the service fails, and clears with the next edit', () => {
    for (const kind of ['offline', 'unanswered', 'server'] as const) {
      const failed = run([{ type: 'failed', trouble: { kind } }], [], opening);
      expect(failed).toMatchObject({ job: null, text: UPS, trouble: { kind } });
      expect(run([track], [], failed).job).toMatchObject({ type: 'lookup' });
      expect(run([typed(`${UPS} `)], [], failed).trouble).toBeNull();
    }
    for (const kind of ['offline', 'unanswered'] as const) {
      const lost = run([{ type: 'failed', trouble: { kind } }], [], opening);
      expect(run([{ type: 'online' }], [], lost).trouble).toBeNull();
    }
    expect(run([{ type: 'online' }], [], opening)).toBe(opening);
  });

  it('shows what the server refused about the input', () => {
    const refused = run([{ type: 'failed', trouble: { kind: 'validation', message: 'error.trackingNumber' } }], [], opening);
    expect(refused.trouble).toEqual({ kind: 'validation', message: 'error.trackingNumber' });
    expect(run([typed('1ZDEMO202600000002')], [], refused).trouble).toBeNull();
  });

  it('goes on with the lookup a browser check stopped, once the check passes late', () => {
    const stopped = run([{ type: 'failed', trouble: { kind: 'verification', reason: 'timeout' } }], [], opening);
    expect(stopped).toMatchObject({ job: null, trouble: { kind: 'verification', reason: 'timeout' } });
    expect(run([{ type: 'checked' }], [], stopped)).toMatchObject({ job: opening.job, trouble: null, text: UPS });
  });

  it('looks nothing up after a late check once the reader is at something else', () => {
    const stopped = run([{ type: 'failed', trouble: { kind: 'verification' } }], [], opening);
    for (const next of [
      run([typed('1ZDEMO202600000002')], [], stopped),
      run([typed(`${UPS}0`), typed(UPS)], [], stopped),
      run([typed('')], [], stopped),
      run([{ type: 'choose', carrier: 'dhl' }], [], stopped),
      run([track], [], stopped),
      opening,
      run([{ type: 'failed', trouble: { kind: 'server' } }], [], opening),
      initialLookup(),
    ]) expect(run([{ type: 'checked' }], [], next)).toBe(next);
    // The number is on this device by then: its parcel is opened with Track.
    expect(run([{ type: 'checked' }], [{ id: 'p1', number: UPS, carrier: 'ups' }], stopped)).toBe(stopped);
  });

  it('notes why Paste could not paste until the field changes', () => {
    const blocked = run([{ type: 'pasteFailed', reason: 'blocked' }]);
    expect(blocked.paste).toBe('blocked');
    expect(run([typed('1')], [], blocked).paste).toBeNull();
    expect(run([{ type: 'pasteFailed', reason: 'empty' }]).paste).toBe('empty');
  });
});
