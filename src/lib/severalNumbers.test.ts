import { describe, expect, it } from 'vitest';
import rules from '../../shared/reading.json';
import { severalNumbers, textPastOffered } from './severalNumbers';

describe('the numbers Add offers from one text', () => {
  // The iPhone's and Android's Add replay the same examples.
  it.each(rules.several)('lists what Add adds together: $text', (example) => {
    const country = 'country' in example ? example.country! : null;
    expect(severalNumbers(example.text, country).map(({ normalized, match }) => ({ number: normalized, carrier: match.carrier })))
      .toEqual('add' in example ? example.add : example.numbers);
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
