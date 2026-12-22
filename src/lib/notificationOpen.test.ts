import { afterEach, describe, expect, it, vi } from 'vitest';

const { trackAction } = vi.hoisted(() => ({ trackAction: vi.fn() }));
vi.mock('./analytics', () => ({ trackAction }));

import { countNotificationOpen } from './notificationOpen';

describe('a notification opened in the browser', () => {
  afterEach(() => {
    trackAction.mockReset();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    ['/?parcel=package-1&opened=push-delivery', 'delivery', '/?parcel=package-1'],
    ['/p/k7Qm2xHd9RtW?opened=push-link', 'link', '/p/k7Qm2xHd9RtW'],
    ['/?parcel=package-1&opened=push-email-added', 'email-added', '/?parcel=package-1'],
    ['/?parcel=package-1&opened=push-assistant-added', 'assistant-added', '/?parcel=package-1'],
    ['/?parcel=package-1&opened=push-pickup-reminder', 'pickup-reminder', '/?parcel=package-1'],
    ['/?view=friends&friend=friend-7&opened=push-friend#top', 'friend', '/?view=friends&friend=friend-7#top'],
  ])('counts %s once, by its kind, and leaves the address without the mark', (address, kind, left) => {
    window.history.replaceState({ kept: true }, '', address);
    countNotificationOpen();
    countNotificationOpen();
    expect(trackAction.mock.calls).toEqual([['notification-open', undefined, kind]]);
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe(left);
    expect(window.history.state).toEqual({ kept: true });
  });

  it.each([
    ['/?parcel=package-1&opened=widget-parcel', 'parcel', '/?parcel=package-1'],
    ['/?opened=widget-home', 'home', '/'],
  ])('counts a tap on the Widgets Board widget (%s) as the widget’s', (address, spot, left) => {
    window.history.replaceState(null, '', address);
    countNotificationOpen();
    expect(trackAction.mock.calls).toEqual([['widget-open', undefined, spot]]);
    expect(`${window.location.pathname}${window.location.search}`).toBe(left);
  });

  it.each(['push-test', 'delivery', 'push-', '', 'widget-'])('drops a mark of no kind it knows (%j) without counting', (mark) => {
    window.history.replaceState(null, '', `/?parcel=package-1&opened=${mark}`);
    countNotificationOpen();
    expect(trackAction).not.toHaveBeenCalled();
    expect(window.location.search).toBe('?parcel=package-1');
  });

  it('leaves an address without the mark alone', () => {
    window.history.replaceState(null, '', '/?parcel=package-1');
    const replace = vi.spyOn(window.history, 'replaceState');
    countNotificationOpen();
    expect(trackAction).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    replace.mockRestore();
  });
});
