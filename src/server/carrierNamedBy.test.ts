import { describe, expect, it } from 'vitest';
import { carrierNamedBy } from './carrierNamedBy';

describe('carrierNamedBy', () => {
  it('keeps the words Add sends, and only them', () => {
    expect(carrierNamedBy('format', 'ups')).toBe('format');
    expect(carrierNamedBy('recognized', 'gls-de')).toBe('recognized');
    expect(carrierNamedBy('reader', 'dpd')).toBe('reader');
    expect(carrierNamedBy('guess', 'ups')).toBeNull();
    expect(carrierNamedBy(1, 'ups')).toBeNull();
    expect(carrierNamedBy(undefined, 'ups')).toBeNull();
  });

  it('says nobody named an unknown carrier, and nothing of a carrier said to be named by nobody', () => {
    expect(carrierNamedBy('format', 'unknown')).toBe('none');
    expect(carrierNamedBy('none', 'unknown')).toBe('none');
    expect(carrierNamedBy('none', 'ups')).toBeNull();
    expect(carrierNamedBy(undefined, 'unknown')).toBeNull();
  });
});
