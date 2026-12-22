import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { READ_MS, readPart, SectionReads } from './SectionReads';

const fetched = vi.fn();
let visibility: DocumentVisibilityState = 'visible';

function page() {
  return render(
    <article className="guide">
      <div className="guide-body guide-lead"><p>The answer.</p></div>
      <div className="guide-body"><h2>Numbers</h2><p>One.</p><h2>Statuses</h2><p>Two.</p></div>
      <SectionReads page="example-post" language="fr" />
    </article>,
  );
}
const hide = () => act(() => { visibility = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); });
const sent = () => fetched.mock.calls.map(([url, init]) => [url, JSON.parse(init.body)]);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] });
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
  fetched.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetched);
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('the count of a carrier page’s parts read', () => {
  it('sends the page opened and each part held in view long enough, once, as the reader hides the page', () => {
    // In the test's window every heading sits at the top: the last section is the one in view.
    const { unmount } = page();
    act(() => { vi.advanceTimersByTime(READ_MS + 1_000); });
    hide();
    expect(sent()).toEqual([['/api/public/page-reads', { page: 'example-post', language: 'fr', sections: [0, 3] }]]);
    expect(fetched.mock.calls[0][1]).toMatchObject({ method: 'POST', keepalive: true, credentials: 'omit' });
    // Back on the page, nothing new read: leaving sends nothing more.
    visibility = 'visible';
    unmount();
    expect(fetched).toHaveBeenCalledTimes(1);
  });

  it('counts a part glanced at for less than its time as the page opened alone', () => {
    page();
    act(() => { vi.advanceTimersByTime(READ_MS - 1_000); });
    hide();
    expect(sent()).toEqual([['/api/public/page-reads', { page: 'example-post', language: 'fr', sections: [0] }]]);
  });

  it('sends nothing for a reader who turned usage analytics off', () => {
    localStorage.setItem('sdt.analytics.enabled', 'false');
    page();
    act(() => { vi.advanceTimersByTime(READ_MS * 2); });
    hide();
    expect(fetched).not.toHaveBeenCalled();
  });
});

describe('the part of a carrier page being read', () => {
  it('is the lead until a heading reaches the reading band, then the last heading in it', () => {
    expect(readPart([500, 1200, 2000], 1000)).toBe(1);
    expect(readPart([400, 1200, 2000], 1000)).toBe(2);
    expect(readPart([-900, 100, 900], 1000)).toBe(3);
    expect(readPart([-3000, -2000, -500], 1000)).toBe(4);
    expect(readPart([], 1000)).toBe(1);
  });
});
