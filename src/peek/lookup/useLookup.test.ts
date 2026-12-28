import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, pendingView, testView } from '../../test/parcelLinks';
import { forgetAllRecents, freezeRecent, rememberParcel } from '../recents';
import * as works from './doorWorks';
import { unanswered } from './machine';
import { RECOGNISE_BEAT_MS, useLookup } from './useLookup';
import { LookupVerificationError } from './verification';

const mocks = vi.hoisted(() => ({ lookup: vi.fn(), detect: vi.fn() }));
vi.mock('../links', async (original) => ({
  ...await original<typeof import('../links')>(),
  lookupParcel: mocks.lookup,
  detectCarrierPublic: mocks.detect,
}));

beforeEach(() => {
  vi.useFakeTimers();
  mocks.lookup.mockResolvedValue({ id: LINK_ID, key: OWNER_KEY, view: pendingView() });
  mocks.detect.mockImplementation((number: string) => Promise.resolve(unanswered(number)));
});
afterEach(() => {
  vi.useRealTimers();
  forgetAllRecents();
});

describe('useLookup', () => {
  it('leaves no hand-over behind when taking the parcel closes the door', async () => {
    // The front door starts over under the parcel's page at once, in the hand-over itself.
    const onTracked = vi.fn(() => view.unmount());
    const view = renderHook(() => useLookup(works, onTracked));
    act(() => {
      view.result.current.send({ type: 'edit', text: '1234577899', via: 'typing' });
      view.result.current.send({ type: 'submit' });
    });
    await act(async () => { await vi.advanceTimersByTimeAsync(RECOGNISE_BEAT_MS); });
    expect(onTracked).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('opens a number the device follows, and looks up one whose copy is no longer updated', async () => {
    const trackingNumber = '1234577899';
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID, parcel: { trackingNumber } }) });
    const track = async () => {
      const onTracked = vi.fn();
      const onOpened = vi.fn();
      const view = renderHook(() => useLookup(works, onTracked, undefined, onOpened));
      act(() => {
        view.result.current.send({ type: 'edit', text: trackingNumber, via: 'typing' });
        view.result.current.send({ type: 'submit' });
      });
      await act(async () => { await vi.advanceTimersByTimeAsync(RECOGNISE_BEAT_MS * 3); });
      view.unmount();
      return { opened: onOpened.mock.calls.length, tracked: onTracked.mock.calls.length };
    };
    expect(await track()).toEqual({ opened: 1, tracked: 0 });
    freezeRecent(OTHER_LINK_ID);
    expect(await track()).toEqual({ opened: 0, tracked: 1 });
  });

  const track = (view: { result: { current: ReturnType<typeof useLookup> } }) => act(async () => {
    view.result.current.send({ type: 'edit', text: '1234577899', via: 'typing' });
    view.result.current.send({ type: 'submit' });
    await vi.advanceTimersByTimeAsync(RECOGNISE_BEAT_MS * 3);
  });

  it('makes no other check for the lookup when its reader just saw one fail', async () => {
    mocks.lookup.mockClear();
    mocks.detect.mockRejectedValueOnce(new LookupVerificationError('timeout', true));
    const view = renderHook(() => useLookup(works, vi.fn()));
    await track(view);
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(view.result.current.state).toMatchObject({ job: null, trouble: { kind: 'verification', reason: 'timeout' } });
    // The reader's own next try is a lookup like any other.
    await act(async () => {
      view.result.current.send({ type: 'submit' });
      await vi.advanceTimersByTimeAsync(RECOGNISE_BEAT_MS * 3);
    });
    expect(mocks.lookup).toHaveBeenCalledOnce();
    view.unmount();
  });

  it('lets the lookup make its own check after one nobody saw', async () => {
    mocks.lookup.mockClear();
    mocks.detect.mockRejectedValueOnce(new LookupVerificationError('widget-600010'));
    const view = renderHook(() => useLookup(works, vi.fn()));
    await track(view);
    expect(mocks.lookup).toHaveBeenCalledOnce();
    view.unmount();
  });
});
