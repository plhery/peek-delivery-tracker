import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getNotificationPreferences, saveNotificationPreferences, type NotificationPreferences } from '../lib/pushNotifications';
import { trackAction } from '../lib/analytics';
import { useAdvancedSwitch } from '../lib/advancedSwitches';
import { loadNotificationPreferences } from '../store/notificationPreferences';
import { AdvancedSettings } from './AdvancedSettings';

// Two switches, the second changing the first, stand in for those a contributor declares.
vi.mock('../../shared/advanced-switches.json', () => ({
  default: { switches: [{ name: 'testPlace' }, { name: 'testTime', requires: 'testPlace' }] },
}));
vi.mock('../lib/pushNotifications', () => ({ getNotificationPreferences: vi.fn(), saveNotificationPreferences: vi.fn() }));
vi.mock('../lib/analytics', () => ({ trackAction: vi.fn() }));

const SAVED: NotificationPreferences = {
  enabledStages: ['delivered'], quietHoursStart: null, quietHoursEnd: null, timezone: 'Europe/Zurich', advanced: { testPlace: false, testTime: false },
};
const session = () => ({ userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') });
// Their words are a contributor's to write: in the order declared.
const place = () => screen.getAllByRole('switch')[0];
const time = () => screen.getAllByRole('switch')[1];

function Shown() {
  return <output>{useAdvancedSwitch('testPlace') ? 'place shown' : 'place hidden'}</output>;
}

beforeEach(() => {
  vi.mocked(getNotificationPreferences).mockReset().mockResolvedValue(SAVED);
  vi.mocked(saveNotificationPreferences).mockReset().mockImplementation(async (preferences) => ({
    ...SAVED, ...preferences, advanced: { ...SAVED.advanced, ...preferences.advanced },
  }));
  vi.mocked(trackAction).mockReset();
});
afterEach(() => window.localStorage.clear());

describe('the advanced section', () => {
  it('holds the declared switches, each off until switched on, and counts each switch', () => {
    render(<><AdvancedSettings /><Shown /></>);
    expect(screen.getByRole('heading', { name: 'Advanced' })).toBeTruthy();
    expect(place().getAttribute('aria-checked')).toBe('false');
    expect(screen.getByText('place hidden')).toBeTruthy();
    // The time changes the place, so it waits for the place to be on.
    expect((time() as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(place());

    expect(place().getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText('place shown')).toBeTruthy();
    expect((time() as HTMLButtonElement).disabled).toBe(false);
    expect(trackAction).toHaveBeenCalledWith('advanced-test-place-on');
    expect(window.localStorage.getItem('peekAdvanced:testPlace')).toBe('on');
    // Without an account, the browser keeps it.
    expect(saveNotificationPreferences).not.toHaveBeenCalled();

    fireEvent.click(place());
    expect(place().getAttribute('aria-checked')).toBe('false');
    expect(trackAction).toHaveBeenLastCalledWith('advanced-test-place-off');
    expect(window.localStorage.getItem('peekAdvanced:testPlace')).toBeNull();
  });

  it('saves an account\'s switch with its other preferences, and takes what the account has on', async () => {
    vi.mocked(getNotificationPreferences).mockResolvedValue({ ...SAVED, advanced: { testPlace: true, testTime: false } });
    const auth = session();
    render(<AdvancedSettings apiAuth={auth} />);
    // The account's preferences, as the settings read them when they open.
    await act(async () => { await loadNotificationPreferences(auth); });
    await waitFor(() => expect(place().getAttribute('aria-checked')).toBe('true'));

    await act(async () => { fireEvent.click(time()); });

    await waitFor(() => expect(saveNotificationPreferences).toHaveBeenCalledWith(
      expect.objectContaining({ advanced: { testTime: true } }), auth,
    ));
    expect(time().getAttribute('aria-checked')).toBe('true');
  });
});
