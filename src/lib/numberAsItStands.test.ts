import { describe, expect, it } from 'vitest';
import { numberAsItStands } from './numberAsItStands';

// Made-up numbers in their carriers' shapes.
const SWISS_POST = '99.34.123456.78901234';
const S10 = 'RR123436785FI';

describe('numberAsItStands', () => {
  it('takes a number and nothing else, with the carrier its shape names', () => {
    expect(numberAsItStands(SWISS_POST, 'CH')).toEqual({ trackingNumber: SWISS_POST, carrier: 'swiss-post' });
    expect(numberAsItStands(`  ${S10}\n`, null)).toEqual({ trackingNumber: S10, carrier: 'intl-post' });
    expect(numberAsItStands('1Z999AA10123456784', 'US')).toEqual({ trackingNumber: '1Z999AA10123456784', carrier: 'ups' });
  });

  it('takes a number no carrier is told from, which Peek finds the carrier of', () => {
    expect(numberAsItStands('01505012345678', 'DE')).toEqual({ trackingNumber: '01505012345678', carrier: 'unknown' });
  });

  it('leaves a link or a message to Add, which reads the number out of it', () => {
    expect(numberAsItStands('https://service.post.ch/ekp-web/ui/entry/search/993412345678901234', 'CH')).toBeNull();
    expect(numberAsItStands(`Your parcel is on its way: ${S10}`, 'FI')).toBeNull();
  });

  it('leaves to Add what Add has something to say about', () => {
    // Amazon's own numbers are followed inside Amazon.
    expect(numberAsItStands('TBA123456789012', 'US')).toBeNull();
    // A row of digits typed as an example.
    expect(numberAsItStands('123456789012', 'CH')).toBeNull();
    expect(numberAsItStands('123456', 'CH')).toBeNull();
  });

  it('takes nothing from an empty field or from words', () => {
    expect(numberAsItStands('', 'CH')).toBeNull();
    expect(numberAsItStands('   ', 'CH')).toBeNull();
    expect(numberAsItStands('hello', 'CH')).toBeNull();
  });
});
