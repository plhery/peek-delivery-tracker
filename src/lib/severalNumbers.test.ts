import { describe, expect, it } from 'vitest';
import rules from '../../shared/reading.json';
import { severalNumbers } from './severalNumbers';

describe('the numbers Add offers from one text', () => {
  // The iPhone's and Android's Add replay the same examples.
  it.each(rules.several)('lists what Add adds together: $text', (example) => {
    const country = 'country' in example ? example.country! : null;
    expect(severalNumbers(example.text, country).map(({ normalized, match }) => ({ number: normalized, carrier: match.carrier })))
      .toEqual('add' in example ? example.add : example.numbers);
  });
});
