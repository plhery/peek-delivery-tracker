import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import {
  getNotificationPreferences,
  saveNotificationPreferences,
  type NotificationPreferences,
} from '../lib/pushNotifications';
import { noteToldZone } from '../lib/toldZone';
import { clearApiCache } from './apiRepo';
import {
  loadNotificationPreferences,
  saveEmailOnDelivery,
  saveMarkNewUpdates,
  saveNotificationStages,
  saveShownUnits,
  turnOnDeliveryEmail,
  useDeliveryEmail,
  useNotificationPreferences,
} from './notificationPreferences';

vi.mock('../lib/pushNotifications', () => ({
  getNotificationPreferences: vi.fn(),
  saveNotificationPreferences: vi.fn(),
}));

const SAVED: NotificationPreferences = {
  enabledStages: ['out_for_delivery', 'delivered'],
  quietHoursStart: '22:00',
  quietHoursEnd: '08:00',
  timezone: 'Europe/Zurich',
  emailOnDelivery: null,
  emailAvailable: true,
};
/** The time zone these tests run in. */
const HERE = Intl.DateTimeFormat().resolvedOptions().timeZone;
const session = () => ({ userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') });

beforeEach(() => {
  window.localStorage.clear();
  vi.mocked(getNotificationPreferences).mockReset().mockResolvedValue(SAVED);
  // The server answers with what it kept: the request, over what was stored.
  let stored = { ...SAVED };
  vi.mocked(saveNotificationPreferences).mockReset().mockImplementation(async (patch) => {
    stored = { ...stored, ...patch };
    return stored;
  });
});

describe('the account’s shared notification preferences', () => {
  it('are null until read, then the same copy for every reader of the sign-in', async () => {
    const auth = session();
    const first = renderHook(() => useNotificationPreferences(auth));
    const second = renderHook(() => useNotificationPreferences(auth));
    expect(first.result.current).toBeNull();
    await act(async () => { await loadNotificationPreferences(auth); });
    expect(first.result.current).toEqual(SAVED);
    expect(second.result.current).toBe(first.result.current);
    // Another sign-in, and no account at all, see nothing of it.
    expect(renderHook(() => useNotificationPreferences(session())).result.current).toBeNull();
    expect(renderHook(() => useNotificationPreferences(undefined)).result.current).toBeNull();
  });

  it('are read once per sign-in by the deliveries, however the session object is renewed, and again whenever Settings asks', async () => {
    const signal = new AbortController().signal;
    const auth = { ...session(), signal };
    await Promise.all([loadNotificationPreferences(auth, { once: true }), loadNotificationPreferences(auth, { once: true })]);
    // A token refresh hands the app a new object for the same sign-in.
    const renewed = { ...session(), signal };
    await expect(loadNotificationPreferences(renewed, { once: true })).resolves.toEqual(SAVED);
    expect(getNotificationPreferences).toHaveBeenCalledTimes(1);
    expect(renderHook(() => useNotificationPreferences(renewed)).result.current).toEqual(SAVED);

    vi.mocked(getNotificationPreferences).mockResolvedValue({ ...SAVED, emailOnDelivery: false });
    await expect(loadNotificationPreferences(renewed)).resolves.toMatchObject({ emailOnDelivery: false });
    expect(getNotificationPreferences).toHaveBeenCalledTimes(2);
  });

  it('asks again after a read that failed', async () => {
    const auth = session();
    vi.mocked(getNotificationPreferences).mockRejectedValueOnce(new Error('offline'));
    await expect(loadNotificationPreferences(auth, { once: true })).rejects.toThrow('offline');
    await expect(loadNotificationPreferences(auth, { once: true })).resolves.toEqual(SAVED);
  });

  it('switches the email alone: the events go as last saved, and the copy becomes the server’s answer', async () => {
    const auth = session();
    await loadNotificationPreferences(auth);
    const { result } = renderHook(() => useNotificationPreferences(auth));
    await act(async () => { await saveEmailOnDelivery(true, auth); });
    expect(saveNotificationPreferences).toHaveBeenCalledExactlyOnceWith({ emailOnDelivery: true }, auth);
    expect(result.current).toMatchObject({ emailOnDelivery: true, emailAvailable: true });

    // The server may keep something else than was asked for: its answer is what shows.
    vi.mocked(saveNotificationPreferences).mockResolvedValueOnce({ ...SAVED, emailOnDelivery: true, emailAvailable: false });
    await act(async () => { await saveEmailOnDelivery(false, auth); });
    expect(result.current).toMatchObject({ emailOnDelivery: true, emailAvailable: false });
  });

  it('cannot switch the email before the preferences are read, and keeps the copy when a save fails', async () => {
    const auth = session();
    await expect(saveEmailOnDelivery(true, auth)).rejects.toThrow();
    expect(saveNotificationPreferences).not.toHaveBeenCalled();

    await loadNotificationPreferences(auth);
    vi.mocked(saveNotificationPreferences).mockRejectedValueOnce(new Error('Email is not available for this account'));
    await expect(saveEmailOnDelivery(true, auth)).rejects.toThrow('not available');
    expect(renderHook(() => useNotificationPreferences(auth)).result.current).toEqual(SAVED);
  });

  it('switches the email on for someone who signed in to get it, over an earlier “off”, and only where the server can write', async () => {
    for (const emailOnDelivery of [null, false]) {
      const auth = session();
      vi.mocked(getNotificationPreferences).mockResolvedValueOnce({ ...SAVED, emailOnDelivery });
      await expect(turnOnDeliveryEmail(auth)).resolves.toBe(true);
      expect(saveNotificationPreferences).toHaveBeenLastCalledWith(expect.objectContaining({
        emailOnDelivery: true,
      }), auth);
      expect(renderHook(() => useNotificationPreferences(auth)).result.current).toMatchObject({ emailOnDelivery: true });
    }
    expect(saveNotificationPreferences).toHaveBeenCalledTimes(2);

    // Already on: nothing to save. It reads what this sign-in has read.
    const on = session();
    vi.mocked(getNotificationPreferences).mockResolvedValueOnce({ ...SAVED, emailOnDelivery: true });
    await loadNotificationPreferences(on, { once: true });
    vi.mocked(getNotificationPreferences).mockClear();
    await expect(turnOnDeliveryEmail(on)).resolves.toBe(true);
    expect(getNotificationPreferences).not.toHaveBeenCalled();

    // No email from this server, or none to this account: it stays without.
    vi.mocked(getNotificationPreferences).mockResolvedValueOnce({ ...SAVED, emailAvailable: false });
    await expect(turnOnDeliveryEmail(session())).resolves.toBe(false);
    expect(saveNotificationPreferences).toHaveBeenCalledTimes(2);

    // A save the server did not keep is not reported as on, and a failure is the caller's to hear.
    vi.mocked(saveNotificationPreferences).mockResolvedValueOnce({ ...SAVED, emailOnDelivery: false });
    await expect(turnOnDeliveryEmail(session())).resolves.toBe(false);
    vi.mocked(saveNotificationPreferences).mockRejectedValueOnce(new Error('offline'));
    await expect(turnOnDeliveryEmail(session())).rejects.toThrow('offline');
  });

  it('saves the events without the email choice, so the server keeps it', async () => {
    const auth = session();
    vi.mocked(getNotificationPreferences).mockResolvedValue({ ...SAVED, emailOnDelivery: true });
    await loadNotificationPreferences(auth);
    vi.mocked(saveNotificationPreferences).mockResolvedValueOnce({ ...SAVED, enabledStages: ['delivered'], emailOnDelivery: true });
    await saveNotificationStages(['delivered'], auth);
    const [sent] = vi.mocked(saveNotificationPreferences).mock.calls[0];
    expect(sent).toEqual({ enabledStages: ['delivered'], quietHoursStart: null, quietHoursEnd: null });
    expect(sent).not.toHaveProperty('emailOnDelivery');
    expect(sent).not.toHaveProperty('emailAvailable');
    expect(renderHook(() => useNotificationPreferences(auth)).result.current).toMatchObject({ enabledStages: ['delivered'], emailOnDelivery: true });
  });

  it('switches the mark on new updates alone, reading the preferences first where nothing has', async () => {
    const auth = session();
    await act(async () => { await saveMarkNewUpdates(false, auth); });
    expect(getNotificationPreferences).toHaveBeenCalledTimes(1);
    // The mark goes alone: the server keeps everything else as it has it.
    expect(saveNotificationPreferences).toHaveBeenCalledWith({ markNewUpdates: false }, auth);
    expect(renderHook(() => useNotificationPreferences(auth)).result.current?.markNewUpdates).toBe(false);
    await act(async () => { await saveMarkNewUpdates(true, auth); });
    expect(getNotificationPreferences).toHaveBeenCalledTimes(1);
    expect(renderHook(() => useNotificationPreferences(auth)).result.current?.markNewUpdates).toBe(true);
  });

  it('saves the clock and units the app shows where the account has others, and nothing else', async () => {
    const auth = session();
    noteToldZone(auth.userId, HERE);
    await act(async () => { await expect(saveShownUnits({ clock: '12', distance: 'mi' }, auth)).resolves.toBe(true); });
    expect(getNotificationPreferences).toHaveBeenCalledTimes(1);
    // What differs goes: the server keeps everything else as it has it.
    expect(saveNotificationPreferences).toHaveBeenCalledWith({ clock: '12', distance: 'mi' }, auth);
    expect(renderHook(() => useNotificationPreferences(auth)).result.current).toMatchObject({ clock: '12', distance: 'mi' });
    // What the account has already is not sent again.
    await expect(saveShownUnits({ clock: '12', distance: 'mi' }, auth)).resolves.toBe(false);
    expect(saveNotificationPreferences).toHaveBeenCalledTimes(1);
    await expect(saveShownUnits({ clock: '24', distance: 'mi' }, auth)).resolves.toBe(true);
    expect(saveNotificationPreferences).toHaveBeenLastCalledWith({ clock: '24' }, auth);
    // Changed since on another device: the next read brings it, and the app here sends its own again.
    vi.mocked(getNotificationPreferences).mockResolvedValue({ ...SAVED, clock: '12', distance: 'km' });
    await loadNotificationPreferences(auth);
    await expect(saveShownUnits({ clock: '24', distance: 'mi' }, auth)).resolves.toBe(true);
    expect(saveNotificationPreferences).toHaveBeenCalledTimes(3);

    // A server that does not keep them is asked once per sign-in, not on every render.
    const other = session();
    vi.mocked(getNotificationPreferences).mockResolvedValue(SAVED);
    vi.mocked(saveNotificationPreferences).mockImplementation(async (preferences) => ({ ...SAVED, ...preferences, clock: undefined, distance: undefined }));
    await expect(saveShownUnits({ clock: '12', distance: 'km' }, other)).resolves.toBe(true);
    await expect(saveShownUnits({ clock: '12', distance: 'km' }, other)).resolves.toBe(false);
    expect(saveNotificationPreferences).toHaveBeenCalledTimes(4);
    // A save that failed is tried again at the next chance.
    const failing = session();
    vi.mocked(saveNotificationPreferences).mockRejectedValueOnce(new Error('offline'));
    await expect(saveShownUnits({ clock: '12', distance: 'km' }, failing)).rejects.toThrow('offline');
    await expect(saveShownUnits({ clock: '12', distance: 'km' }, failing)).resolves.toBe(true);
  });

  it('gives the account the browser’s time zone when it changed, and never with another setting', async () => {
    const shown = { clock: '24', distance: 'km' } as const;
    vi.mocked(getNotificationPreferences).mockResolvedValue({ ...SAVED, ...shown });
    vi.mocked(saveNotificationPreferences).mockImplementation(async (patch) => ({ ...SAVED, ...shown, ...patch }));
    const sent = () => vi.mocked(saveNotificationPreferences).mock.calls.map(([patch]) => patch);
    // An account this browser never gave one.
    await expect(saveShownUnits(shown, session())).resolves.toBe(true);
    expect(sent()).toEqual([{ timezone: HERE }]);
    // Given: neither this sign-in nor the next start gives it again, and a switch leaves it out.
    const auth = session();
    await expect(saveShownUnits(shown, auth)).resolves.toBe(false);
    await saveEmailOnDelivery(true, auth);
    expect(sent().slice(1)).toEqual([{ emailOnDelivery: true }]);

    // The reader travels. A save that failed is tried again at the next chance.
    const resolved = Intl.DateTimeFormat().resolvedOptions();
    const zone = vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ ...resolved, timeZone: 'Asia/Tokyo' });
    onTestFinished(() => zone.mockRestore());
    vi.mocked(saveNotificationPreferences).mockRejectedValueOnce(new Error('offline'));
    await expect(saveShownUnits(shown, auth)).rejects.toThrow('offline');
    await expect(saveShownUnits(shown, auth)).resolves.toBe(true);
    await expect(saveShownUnits(shown, auth)).resolves.toBe(false);
    expect(sent().slice(2)).toEqual([{ timezone: 'Asia/Tokyo' }, { timezone: 'Asia/Tokyo' }]);
    // Another account has its own, and the end of a sign-in forgets it.
    await expect(saveShownUnits(shown, { ...session(), userId: 'user-2' })).resolves.toBe(true);
    clearApiCache(window.localStorage, 'user-1');
    await expect(saveShownUnits(shown, session())).resolves.toBe(true);
    expect(sent()).toHaveLength(6);
  });

  describe('the zone given', () => {
    const shown = { clock: '24', distance: 'km' } as const;
    const zone = (timeZone: string) => {
      vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ timeZone } as Intl.ResolvedDateTimeFormatOptions);
    };
    const given = () => vi.mocked(saveNotificationPreferences).mock.calls.map(([patch]) => patch.timezone);
    beforeEach(() => {
      vi.mocked(getNotificationPreferences).mockResolvedValue({ ...SAVED, ...shown });
      vi.mocked(saveNotificationPreferences).mockResolvedValue({ ...SAVED, ...shown });
      onTestFinished(() => { vi.restoreAllMocks(); });
    });

    it('goes once per sign-in where the browser has no room to keep it', async () => {
      noteToldZone('user-1', 'Europe/Zurich');
      vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => { throw new DOMException('Full', 'QuotaExceededError'); });
      zone('Asia/Tokyo');
      const auth = session();
      await expect(saveShownUnits(shown, auth)).resolves.toBe(true);
      await expect(saveShownUnits(shown, auth)).resolves.toBe(false);
      await expect(saveShownUnits(shown, session())).resolves.toBe(true);
      expect(given()).toEqual(['Asia/Tokyo', 'Asia/Tokyo']);
    });

    it('is shared by the tabs: one opened at home gives home’s again after another gave one away', async () => {
      const [first, second] = [session(), session()];
      zone('Europe/Zurich');
      await saveShownUnits(shown, first);
      await saveShownUnits(shown, second);
      zone('Asia/Tokyo');
      await saveShownUnits(shown, second);
      zone('Europe/Zurich');
      await saveShownUnits(shown, first);
      expect(given()).toEqual(['Europe/Zurich', 'Asia/Tokyo', 'Europe/Zurich']);
    });

    it('is none where the browser can’t tell', async () => {
      zone('Etc/Unknown');
      await expect(saveShownUnits(shown, session())).resolves.toBe(false);
      expect(given()).toEqual([]);
    });
  });

  it('does not let a read that began before a save undo it', async () => {
    const auth = session();
    await loadNotificationPreferences(auth);
    let answer!: (preferences: NotificationPreferences) => void;
    vi.mocked(getNotificationPreferences).mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const reading = loadNotificationPreferences(auth);
    await saveEmailOnDelivery(true, auth);
    answer(SAVED);
    await expect(reading).resolves.toMatchObject({ emailOnDelivery: true });
    expect(renderHook(() => useNotificationPreferences(auth)).result.current).toMatchObject({ emailOnDelivery: true });
  });
});

describe('the delivery email of an account', () => {
  const ADDRESS = 'alex@example.com';
  const read = async (preferences: Partial<NotificationPreferences>, address: string | undefined) => {
    const auth = session();
    vi.mocked(getNotificationPreferences).mockResolvedValue({ ...SAVED, ...preferences });
    await loadNotificationPreferences(auth);
    return renderHook(() => useDeliveryEmail(auth, address)).result.current;
  };

  it('is there only when the server can write to the account and the session names the address', async () => {
    expect(await read({ emailOnDelivery: true }, ADDRESS)).toEqual({ address: ADDRESS, choice: true });
    expect(await read({ emailOnDelivery: false }, ADDRESS)).toEqual({ address: ADDRESS, choice: false });
    expect(await read({ emailOnDelivery: null }, ADDRESS)).toEqual({ address: ADDRESS, choice: null });
    expect(await read({ emailAvailable: false, emailOnDelivery: true }, ADDRESS)).toBeNull();
    // A server from before the email says nothing about it.
    expect(await read({ emailAvailable: undefined, emailOnDelivery: undefined }, ADDRESS)).toBeNull();
    expect(await read({}, undefined)).toBeNull();
    // The account menu shows a word in place of a missing address; it is not one.
    expect(await read({}, 'Account')).toBeNull();
    // Nothing shows before the preferences are read, nor without an account.
    expect(renderHook(() => useDeliveryEmail(session(), ADDRESS)).result.current).toBeNull();
    expect(renderHook(() => useDeliveryEmail(undefined, ADDRESS)).result.current).toBeNull();
  });

  it('counts a missing choice as off, never as “never chosen”', async () => {
    expect(await read({ emailOnDelivery: undefined }, ADDRESS)).toEqual({ address: ADDRESS, choice: false });
  });
});
