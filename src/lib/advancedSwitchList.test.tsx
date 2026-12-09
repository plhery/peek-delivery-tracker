import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import analytics from '../../shared/analytics.json';
import en from '../../shared/locales/en.json';
import { AdvancedSettings } from '../components/AdvancedSettings';
import { ADVANCED_SWITCHES, advancedSwitchEvent } from './advancedSwitchList';

describe('the advanced switches', () => {
  it('are each declared with a name, the switch they need before them, their words and their events', () => {
    const names = ADVANCED_SWITCHES.map((item) => item.name);
    expect(new Set(names).size).toBe(names.length);
    ADVANCED_SWITCHES.forEach((item, index) => {
      expect(item.name).toMatch(/^[a-z][a-zA-Z0-9]{1,39}$/);
      if (item.requires) expect(names.slice(0, index)).toContain(item.requires);
      expect(en).toHaveProperty([`advanced.${item.name}`]);
      expect(en).toHaveProperty([`advanced.${item.name}Hint`]);
      expect(analytics.actions).toContain(advancedSwitchEvent(item.name, true));
      expect(analytics.actions).toContain(advancedSwitchEvent(item.name, false));
    });
  });

  it('name their events in kebab case', () => {
    expect(advancedSwitchEvent('lastScanLocation', true)).toBe('advanced-last-scan-location-on');
    expect(advancedSwitchEvent('lastScanLocation', false)).toBe('advanced-last-scan-location-off');
  });

  it('leave the section out while none is declared', () => {
    const { container } = render(<AdvancedSettings />);
    expect(ADVANCED_SWITCHES.length > 0 || container.innerHTML === '').toBe(true);
  });
});
