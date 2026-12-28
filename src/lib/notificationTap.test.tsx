import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { trackAction } = vi.hoisted(() => ({ trackAction: vi.fn() }));
vi.mock('./analytics', () => ({ trackAction }));

import { answerNotificationTaps, NOTIFICATION_ASK, NOTIFICATION_OPEN, useTappedParcels } from './notificationTap';

const PARCEL = `${window.location.origin}/?parcel=package-1&opened=push-delivery`;
const LINK = `${window.location.origin}/p/k7Qm2xHd9RtW?opened=push-link`;

describe('a notification tapped while Peek is open', () => {
  let worker: EventTarget;
  let stop: () => void;

  beforeEach(() => {
    worker = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker });
    stop = answerNotificationTaps();
  });
  afterEach(() => {
    stop();
    delete (navigator as { serviceWorker?: unknown }).serviceWorker;
    window.history.replaceState(null, '', '/');
    document.body.innerHTML = '';
    trackAction.mockReset();
  });

  /** What the window answers the worker that asks for `url`; undefined when it says nothing. */
  function ask(url: unknown): unknown {
    const answers: unknown[] = [];
    const event = new MessageEvent('message', { data: { type: NOTIFICATION_ASK, url } });
    Object.defineProperty(event, 'ports', { value: [{ postMessage: (answer: unknown) => { answers.push(answer); } }] });
    worker.dispatchEvent(event);
    return answers[0];
  }
  const tell = (url: string) => act(() => { worker.dispatchEvent(new MessageEvent('message', { data: { type: NOTIFICATION_OPEN, url } })); });

  function deliveries(listed = ['package-1']) {
    const open = vi.fn();
    const hook = renderHook(({ here }) => useTappedParcels(here ? { lists: (id) => listed.includes(id), open } : null), { initialProps: { here: true } });
    return { open, ...hook };
  }

  it('is opened by the account’s deliveries when their list has its parcel, and counted once', () => {
    const { open } = deliveries();
    expect(ask(PARCEL)).toBe(true);
    // The question alone opens and counts nothing.
    expect(open).not.toHaveBeenCalled();
    expect(trackAction).not.toHaveBeenCalled();
    tell(PARCEL);
    expect(open).toHaveBeenCalledExactlyOnceWith('package-1');
    expect(trackAction.mock.calls).toEqual([['notification-open', undefined, 'delivery']]);
  });

  it('loads the address for a parcel the list doesn’t have, as another account’s, and where the deliveries aren’t shown', () => {
    expect(ask(PARCEL)).toBe(false);
    const { open, unmount } = deliveries(['package-2']);
    expect(ask(PARCEL)).toBe(false);
    tell(PARCEL);
    expect(open).not.toHaveBeenCalled();
    expect(trackAction).not.toHaveBeenCalled();
    unmount();
    const own = deliveries();
    own.rerender({ here: false });
    expect(ask(PARCEL)).toBe(false);
  });

  it('has nothing to open on the page of that very parcel, and loads another’s', () => {
    window.history.replaceState(null, '', '/p/k7Qm2xHd9RtW#n=Lamp');
    expect(ask(LINK)).toBe(true);
    tell(LINK);
    expect(trackAction.mock.calls).toEqual([['notification-open', undefined, 'link']]);
    expect(window.location.hash).toBe('#n=Lamp');
    expect(ask(LINK.replace('RtW', 'RtX'))).toBe(false);
    window.history.replaceState(null, '', '/');
    expect(ask(LINK)).toBe(false);
  });

  it('closes a bubble that would stay over the parcel', () => {
    const bubble = document.createElement('div');
    const hidePopover = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'hidePopover', { configurable: true, value: hidePopover });
    const find = vi.spyOn(document, 'querySelectorAll').mockReturnValue([bubble] as unknown as NodeListOf<Element>);
    const { open } = deliveries();
    tell(PARCEL);
    expect(find).toHaveBeenCalledExactlyOnceWith(':popover-open');
    expect(hidePopover.mock.contexts).toEqual([bubble]);
    expect(open).toHaveBeenCalledOnce();
    find.mockRestore();
    delete (HTMLElement.prototype as { hidePopover?: unknown }).hidePopover;
  });

  it('loads any other address, and any under a browser’s own dialog', () => {
    deliveries();
    expect(ask(`${window.location.origin}/?view=friends&friend=friend-7`)).toBe(false);
    expect(ask(`${window.location.origin}/`)).toBe(false);
    expect(ask('https://elsewhere.example/?parcel=package-1')).toBe(false);
    expect(ask(undefined)).toBeUndefined();
    document.body.innerHTML = '<dialog open>The year</dialog>';
    expect(ask(PARCEL)).toBe(false);
  });
});
