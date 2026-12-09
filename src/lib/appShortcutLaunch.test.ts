import { beforeEach, describe, expect, it, vi } from 'vitest';
import { takeAppShortcut } from './appShortcutLaunch';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('./analytics', () => ({ trackAction: mocks.track }));

beforeEach(() => { mocks.track.mockReset(); });

describe('a task of the installed app’s icon menu', () => {
  it('is taken once, counted, and dropped from the address', () => {
    history.replaceState({ kept: true }, '', '/?shortcut=paste&lang=fr#top');
    expect(takeAppShortcut()).toBe('paste');
    expect(`${location.pathname}${location.search}${location.hash}`).toBe('/?lang=fr#top');
    expect(history.state).toEqual({ kept: true });
    expect(takeAppShortcut()).toBeNull();
    expect(mocks.track.mock.calls).toEqual([['shortcut-paste']]);
  });

  it('opens nothing, and counts nothing, for a task the app doesn’t have', () => {
    history.replaceState(null, '', '/?shortcut=delete');
    expect(takeAppShortcut()).toBeNull();
    expect(location.search).toBe('');
    history.replaceState(null, '', '/?shortcut=add');
    expect(takeAppShortcut()).toBe('add');
    expect(mocks.track.mock.calls).toEqual([['shortcut-add']]);
  });

  it('counts the Widgets Board widget’s button as the widget’s, not the icon menu’s', () => {
    history.replaceState(null, '', '/?shortcut=add&via=widget');
    expect(takeAppShortcut()).toBe('add');
    expect(location.search).toBe('');
    expect(mocks.track.mock.calls).toEqual([['widget-add']]);
  });
});
