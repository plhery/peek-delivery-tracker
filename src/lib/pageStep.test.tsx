import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePageStep } from './pageStep';

/** The browser's Back, as jsdom leaves it to the test: the state goes back and the event is sent. */
function back(state: unknown) {
  window.history.replaceState(state, '');
  window.dispatchEvent(new PopStateEvent('popstate', { state }));
}

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('usePageStep', () => {
  it('puts a step in the history as a page opens, keeping what the state held, and one step for several pages', () => {
    window.history.replaceState({ __NA: true, parcel: 'p1' }, '');
    const push = vi.spyOn(window.history, 'pushState');
    const { result } = renderHook(() => usePageStep<string>());
    expect(result.current[0]).toBeNull();
    act(() => result.current[1]('order'));
    expect(result.current[0]).toBe('order');
    expect(push).toHaveBeenCalledOnce();
    expect(window.history.state).toMatchObject({ __NA: true, parcel: 'p1', peekPageStep: expect.any(String) });
    // The page changes in place: Back still takes one press.
    act(() => result.current[1]('wait'));
    expect(result.current[0]).toBe('wait');
    expect(push).toHaveBeenCalledOnce();
  });

  it('closes the page when the browser goes back, without going back again', () => {
    const before = { __NA: true };
    window.history.replaceState(before, '');
    const goBack = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const { result } = renderHook(() => usePageStep<string>());
    act(() => result.current[1]('order'));
    act(() => back(before));
    expect(result.current[0]).toBeNull();
    expect(goBack).not.toHaveBeenCalled();
    // Closing what is already closed takes no step.
    act(() => result.current[2]());
    expect(goBack).not.toHaveBeenCalled();
  });

  it('takes its step back when the page is closed by its own Back', () => {
    const goBack = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const { result } = renderHook(() => usePageStep<string>());
    act(() => result.current[1]('order'));
    act(() => result.current[2]());
    expect(result.current[0]).toBeNull();
    expect(goBack).toHaveBeenCalledOnce();
  });

  it('leaves the history alone when another step was pushed over its own', () => {
    const goBack = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const { result } = renderHook(() => usePageStep<string>());
    act(() => result.current[1]('order'));
    // A parcel's page opened over the order's, as when its number already follows a parcel: it keeps the state.
    window.history.pushState(window.history.state, '', '?parcel=p2');
    act(() => result.current[2]());
    expect(result.current[0]).toBeNull();
    expect(goBack).not.toHaveBeenCalled();
  });

  it('tells when the browser has taken the step back, for what moves on to another address next', async () => {
    window.history.replaceState({ door: true }, '', '/');
    const { result } = renderHook(() => usePageStep<string>());
    act(() => result.current[1]('order'));
    expect(window.history.state).toMatchObject({ door: true, peekPageStep: expect.any(String) });
    await act(() => result.current[3]());
    expect(result.current[0]).toBeNull();
    expect(window.history.state).toEqual({ door: true });
    // With no step of its own to take, it does not wait.
    await act(() => result.current[3]());
    expect(window.history.state).toEqual({ door: true });
  });

  it('keeps the page open through a history event that leaves its step in place', () => {
    const { result } = renderHook(() => usePageStep<string>());
    act(() => result.current[1]('order'));
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state })); });
    expect(result.current[0]).toBe('order');
  });
});
