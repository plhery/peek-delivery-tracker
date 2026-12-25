import { describe, expect, it } from 'vitest';
import rules from '../../shared/reading.json';
import { isPicked, readNumber, severalNumbers, textPastOffered, withChoice, type SeveralChoices } from './severalNumbers';

describe('the numbers Add offers from one text', () => {
  // The iPhone's and Android's Add replay the same examples.
  it.each(rules.several)('lists what Add adds together: $text', (example) => {
    const country = 'country' in example ? example.country! : null;
    const offered = severalNumbers(example.text, country);
    expect(offered.map(({ normalized, match }) => ({ number: normalized, carrier: match.carrier }))).toEqual('add' in example ? example.add : example.numbers);
    // Every one of them ticked, unless the example says which.
    expect(offered.filter((number) => isPicked(number, new Map())).map(({ normalized }) => normalized))
      .toEqual('ticked' in example ? example.ticked : offered.map(({ normalized }) => normalized));
  });

  it('reads a number a label prints in two halves whole where a carrier claims it so', () => {
    expect(readNumber('Tracking number: H100384756 1029384700')).toMatchObject({ trackingNumber: 'H100384756 1029384700', carrier: 'hermes-de', confidence: 'high' });
    expect(severalNumbers('Tracking number: H100384756 1029384700', null)).toEqual([]);
  });

  it('never ticks a number printed in two halves beside one of them', () => {
    const [whole, first, second] = severalNumbers('384756102938 384756102949', null);
    const ticked = (choices: SeveralChoices) => [whole!, first!, second!].map((number) => isPicked(number, choices));
    const halves = withChoice(withChoice(new Map(), first!, true), second!, true);
    expect(ticked(halves)).toEqual([false, true, true]);
    expect(ticked(withChoice(halves, whole!, true))).toEqual([true, false, false]);
    expect(ticked(withChoice(withChoice(halves, whole!, true), second!, true))).toEqual([false, false, true]);
    expect(ticked(withChoice(halves, second!, false))).toEqual([false, true, false]);
  });

  it.each(rules.past)('leaves in the field what it did not offer: $why', (example) => {
    expect(textPastOffered(example.text, 'country' in example ? example.country! : null)).toBe(example.left);
  });

  it('comes to the last of a long list ten at a time, each once', () => {
    const numbers = Array.from({ length: 34 }, (_, index) => `0000000000${1000 + index}`);
    const offered: string[][] = [];
    for (let text = numbers.join('\n'); text; text = textPastOffered(text, null)) offered.push(severalNumbers(text, null).map(({ normalized }) => normalized));
    expect(offered.map((each) => each.length)).toEqual([10, 10, 10, 4]);
    expect(offered.flat()).toEqual(numbers);
  });
});
