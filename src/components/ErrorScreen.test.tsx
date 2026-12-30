import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { reportCaughtError } from '../lib/errorReports';
import { newestBuildReady } from '../lib/newestBuild';
import { ErrorScreen } from './ErrorScreen';

vi.mock('../lib/errorReports', () => ({ reportCaughtError: vi.fn() }));
vi.mock('../lib/analytics', () => ({ trackAction: vi.fn() }));
vi.mock('../lib/newestBuild', () => ({ newestBuildReady: vi.fn(async () => undefined) }));

const RELOADED_AT = 'sdt.code-reload.v1';
/** Why the page reloaded, for the page the reload brings to count. */
const cause = () => sessionStorage.getItem('sdt.code-reload.cause')?.split(' ')[1];
const gone = Object.assign(new Error('Failed to load chunk /_next/static/chunks/1k9lti2t11_nt.js from module 964893'), { name: 'ChunkLoadError' });
const title = () => screen.queryByRole('heading', { name: 'Something went wrong.' });

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.mocked(reportCaughtError).mockClear();
  vi.mocked(trackAction).mockClear();
  vi.mocked(newestBuildReady).mockClear();
  sessionStorage.clear();
});

describe('the error screen', () => {
  it('reloads the page by itself for a script that did not arrive, and shows nothing meanwhile', () => {
    const reload = vi.fn();
    const view = render(<ErrorScreen error={gone} reload={reload} />);
    expect(reload).toHaveBeenCalledOnce();
    expect(view.container).toBeEmptyDOMElement();
    expect(reportCaughtError).not.toHaveBeenCalled();
    expect(cause()).toBe('error-screen');
    expect(trackAction).not.toHaveBeenCalled();
    // Drawn again, it asks for no second reload.
    view.rerender(<ErrorScreen error={gone} reload={reload} />);
    expect(reload).toHaveBeenCalledOnce();
    expect(view.container).toBeEmptyDOMElement();
  });

  it('comes when the tab reloaded for its scripts within the minute, and its button reloads the page', async () => {
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
    const reload = vi.fn();
    render(<ErrorScreen error={gone} reload={reload} />);
    expect(title()).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('code-error-shown');
    expect(cause()).toBeUndefined();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reload).toHaveBeenCalledOnce();
    expect(cause()).toBe('error-button');
  });

  it('comes, without a reload, on a device that is offline', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const reload = vi.fn();
    render(<ErrorScreen error={gone} reload={reload} />);
    expect(title()).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(RELOADED_AT)).toBeNull();
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('code-error-shown');
    // Back online, the page reloads by itself, once.
    fireEvent(window, new Event('online'));
    expect(cause()).toBe('error-screen');
    fireEvent(window, new Event('online'));
    expect(reload).toHaveBeenCalledOnce();
  });

  it('comes when the reload does not', () => {
    vi.useFakeTimers();
    const view = render(<ErrorScreen error={gone} reload={vi.fn()} />);
    act(() => { vi.advanceTimersByTime(4_900); });
    expect(view.container).toBeEmptyDOMElement();
    act(() => { vi.advanceTimersByTime(200); });
    expect(title()).toBeInTheDocument();
  });

  it('reports any other error, and reloads the page only when asked to', async () => {
    const error = new TypeError('x is not a function');
    const reload = vi.fn();
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const view = render(<ErrorScreen error={error} reload={reload} />);
    expect(title()).toBeInTheDocument();
    expect(reportCaughtError).toHaveBeenCalledWith(error);
    // Nothing that reloads the page by itself for a missing script does here.
    online.mockReturnValue(true);
    fireEvent(window, new Event('online'));
    view.rerender(<ErrorScreen error={error} reload={reload} />);
    expect(reload).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reload).toHaveBeenCalledOnce();
    // It is no reload for a script a deployment took away, and counts as none.
    expect(sessionStorage.getItem(RELOADED_AT)).toBeNull();
    expect(cause()).toBeUndefined();
    expect(trackAction).not.toHaveBeenCalled();
  });

  it('reloads once the update on its way has taken over, however often it is asked', async () => {
    let ready = () => {};
    vi.mocked(newestBuildReady).mockReturnValueOnce(new Promise((resolve) => { ready = resolve; }));
    const reload = vi.fn();
    render(<ErrorScreen error={new TypeError('x is not a function')} reload={reload} />);
    const button = screen.getByRole('button', { name: 'Try again' });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(button).toBeDisabled();
    expect(reload).not.toHaveBeenCalled();
    await act(async () => { ready(); });
    expect(reload).toHaveBeenCalledOnce();
    expect(newestBuildReady).toHaveBeenCalledOnce();
    // Stopped by the reader, the reload leaves them the screen and its button.
    expect(button).toBeEnabled();
  });
});
