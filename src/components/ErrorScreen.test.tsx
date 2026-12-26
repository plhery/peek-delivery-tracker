import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { reportCaughtError } from '../lib/errorReports';
import { ErrorScreen } from './ErrorScreen';

vi.mock('../lib/errorReports', () => ({ reportCaughtError: vi.fn() }));
vi.mock('../lib/analytics', () => ({ trackAction: vi.fn() }));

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
  sessionStorage.clear();
});

describe('the error screen', () => {
  it('reloads the page by itself for a script that did not arrive, and shows nothing meanwhile', () => {
    const reload = vi.fn();
    const reset = vi.fn();
    const view = render(<ErrorScreen error={gone} reset={reset} reload={reload} />);
    expect(reload).toHaveBeenCalledOnce();
    expect(view.container).toBeEmptyDOMElement();
    expect(reportCaughtError).not.toHaveBeenCalled();
    expect(cause()).toBe('error-screen');
    expect(trackAction).not.toHaveBeenCalled();
    // Drawn again, it asks for no second reload.
    view.rerender(<ErrorScreen error={gone} reset={reset} reload={reload} />);
    expect(reload).toHaveBeenCalledOnce();
    expect(view.container).toBeEmptyDOMElement();
  });

  it('comes when the tab reloaded for its scripts within the minute, and its button reloads the page', async () => {
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
    const reload = vi.fn();
    const reset = vi.fn();
    render(<ErrorScreen error={gone} reset={reset} reload={reload} />);
    expect(title()).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
    expect(trackAction).toHaveBeenCalledExactlyOnceWith('code-error-shown');
    expect(cause()).toBeUndefined();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reload).toHaveBeenCalledOnce();
    expect(reset).not.toHaveBeenCalled();
    expect(cause()).toBe('error-button');
  });

  it('comes, without a reload, on a device that is offline', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const reload = vi.fn();
    render(<ErrorScreen error={gone} reset={vi.fn()} reload={reload} />);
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
    const view = render(<ErrorScreen error={gone} reset={vi.fn()} reload={vi.fn()} />);
    act(() => { vi.advanceTimersByTime(4_900); });
    expect(view.container).toBeEmptyDOMElement();
    act(() => { vi.advanceTimersByTime(200); });
    expect(title()).toBeInTheDocument();
  });

  it('reports any other error, and its button draws the page again', async () => {
    const error = new TypeError('x is not a function');
    const reload = vi.fn();
    const reset = vi.fn();
    render(<ErrorScreen error={error} reset={reset} reload={reload} />);
    expect(title()).toBeInTheDocument();
    expect(reportCaughtError).toHaveBeenCalledWith(error);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledOnce();
    expect(reload).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(RELOADED_AT)).toBeNull();
    expect(cause()).toBeUndefined();
    expect(trackAction).not.toHaveBeenCalled();
  });
});
