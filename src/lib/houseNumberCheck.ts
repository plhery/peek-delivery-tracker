import { useState } from 'react';
import { requirementSatisfied, type FormRequirement } from './carriers';

/**
 * Whether the house number typed is one no address has, which keeps a sheet's button off: `wrong` once its field was
 * left with it, so that nothing is said while it is typed.
 */
export function useHouseNumberCheck(requirements: readonly FormRequirement[], value: string): { wrong: boolean; onBlur: () => void } {
  const [left, setLeft] = useState<string>();
  const asked = requirements.find(({ field }) => field === 'houseNumber');
  return { wrong: left === value && Boolean(asked && value.trim() && !requirementSatisfied(asked, value)), onBlur: () => setLeft(value) };
}
