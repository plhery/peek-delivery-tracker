import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { getNotificationPreferences, saveNotificationPreferences, type NotificationPreferences } from '../lib/pushNotifications';
import { loadNotificationPreferences } from '../store/notificationPreferences';
import { devicePostcode, devicePostcodeHeaders } from '../lib/devicePostcode';
import { DeliveryPostcodeSetting, DevicePostcodeSetting } from './DeliveryPostcodeSetting';

vi.mock('../lib/pushNotifications', () => ({ getNotificationPreferences: vi.fn(), saveNotificationPreferences: vi.fn() }));
vi.mock('../lib/analytics', () => ({ trackAction: vi.fn() }));

// A city centre's postcode, not anyone's address.
const SAVED: NotificationPreferences = {
  enabledStages: ['delivered'], quietHoursStart: null, quietHoursEnd: null, timezone: 'Europe/Zurich', deliveryPostcode: null,
};
const session = () => ({ userId: 'user-1', getAccessToken: vi.fn().mockResolvedValue('token') });
const postcode = () => screen.getByRole('textbox', { name: 'Delivery postcode' }) as HTMLInputElement;
const country = () => screen.getByRole('combobox', { name: 'Delivery country' }) as HTMLSelectElement;
const save = () => screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
const saveShown = () => screen.queryByRole('button', { name: 'Save' });

beforeEach(() => {
  vi.mocked(getNotificationPreferences).mockReset().mockResolvedValue(SAVED);
  vi.mocked(saveNotificationPreferences).mockReset().mockImplementation(async (preferences) => ({ ...SAVED, ...preferences }));
  vi.mocked(trackAction).mockReset();
});

async function shown(saved: NotificationPreferences = SAVED) {
  vi.mocked(getNotificationPreferences).mockResolvedValue(saved);
  const auth = session();
  render(<DeliveryPostcodeSetting apiAuth={auth} />);
  await act(async () => { await loadNotificationPreferences(auth); });
  return auth;
}

describe('the delivery postcode in Settings', () => {
  it('saves a postcode with its country, as carriers print it, and counts the row and the save', async () => {
    const auth = await shown();
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('delivery-postcode-shown');
    expect(saveShown()).toBeNull();
    expect(screen.queryByRole('button', { name: 'Forget this postcode' })).toBeNull();

    fireEvent.change(country(), { target: { value: 'GB' } });
    expect(postcode().placeholder).toBeTruthy();
    fireEvent.change(postcode(), { target: { value: ' sw1a   1aa ' } });
    await act(async () => { fireEvent.click(save()); });

    expect(saveNotificationPreferences).toHaveBeenCalledWith(
      expect.objectContaining({ deliveryPostcode: { postcode: 'SW1A 1AA', country: 'GB' } }), auth);
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Postcode saved'));
    expect(postcode().value).toBe('SW1A 1AA');
    expect(trackAction).toHaveBeenLastCalledWith('delivery-postcode-save');
    // Saved: nothing new to save, and the ✕ in Save's place forgets it.
    expect(saveShown()).toBeNull();
    expect(screen.getByRole('button', { name: 'Forget this postcode' })).toBeTruthy();
    fireEvent.change(postcode(), { target: { value: 'SW1A 2AA' } });
    expect(save().disabled).toBe(false);
    expect(screen.queryByRole('button', { name: 'Forget this postcode' })).toBeNull();
  });

  it('takes the country only one of which writes such a postcode, over the one chosen', async () => {
    const auth = await shown();
    fireEvent.change(country(), { target: { value: 'GB' } });
    fireEvent.change(postcode(), { target: { value: '1234-567' } });
    expect(country().value).toBe('PT');
    await act(async () => { fireEvent.click(save()); });
    expect(saveNotificationPreferences).toHaveBeenCalledWith(
      expect.objectContaining({ deliveryPostcode: { postcode: '1234-567', country: 'PT' } }), auth);
  });

  it('starts from the saved postcode and forgets it', async () => {
    const auth = await shown({ ...SAVED, deliveryPostcode: { postcode: '8001', country: 'CH' } });
    await waitFor(() => expect(postcode().value).toBe('8001'));
    expect(country().value).toBe('CH');

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Forget this postcode' })); });

    expect(saveNotificationPreferences).toHaveBeenCalledWith(expect.objectContaining({ deliveryPostcode: null }), auth);
    await waitFor(() => expect(postcode().value).toBe(''));
    expect(trackAction).toHaveBeenLastCalledWith('delivery-postcode-clear');
    expect(screen.queryByRole('button', { name: 'Forget this postcode' })).toBeNull();
  });

  it('says what a postcode looks like before sending one that is not, and says when a save fails', async () => {
    await shown();
    fireEvent.change(country(), { target: { value: 'CH' } });
    fireEvent.change(postcode(), { target: { value: 'ABC' } });
    await act(async () => { fireEvent.click(save()); });
    expect(screen.getByRole('alert').textContent).toMatch(/^Enter a postcode, such as .+\.$/);
    expect(saveNotificationPreferences).not.toHaveBeenCalled();

    vi.mocked(saveNotificationPreferences).mockRejectedValue(new Error('offline'));
    fireEvent.change(postcode(), { target: { value: '8001' } });
    await act(async () => { fireEvent.click(save()); });
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Couldn’t save your preferences. Try again.'));
    expect(trackAction).not.toHaveBeenCalledWith('delivery-postcode-save');
  });

  it('keeps a guest’s postcode on this device, never with the server, and counts its row as an account’s', async () => {
    window.localStorage.clear();
    render(<DevicePostcodeSetting />);
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('delivery-postcode-shown');
    fireEvent.change(country(), { target: { value: 'NL' } });
    fireEvent.change(postcode(), { target: { value: ' 2511  cv ' } });
    await act(async () => { fireEvent.click(save()); });
    expect(devicePostcode()).toEqual({ postcode: '2511 CV', country: 'NL' });
    expect(screen.getByRole('status').textContent).toBe('Postcode saved');
    expect(trackAction).toHaveBeenLastCalledWith('delivery-postcode-save');
    expect(saveNotificationPreferences).not.toHaveBeenCalled();

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Forget this postcode' })); });
    expect(devicePostcode()).toBeNull();
    // Forgotten, the next requests tell the link so.
    expect(devicePostcodeHeaders()).toEqual({ 'X-Peek-Postcode': 'none' });
    expect(postcode().value).toBe('');
    expect(trackAction).toHaveBeenLastCalledWith('delivery-postcode-clear');
    window.localStorage.clear();
  });
});
