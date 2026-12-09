import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COUNTED_LISTINGS } from '../assistants/setups';
import { GuideAnalytics } from './GuideAnalytics';

const mocks = vi.hoisted(() => ({ track: vi.fn(), screen: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({
  ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track, trackScreen: mocks.screen, startAnalytics: vi.fn(),
}));

/** The IntersectionObservers the page made, which the test tells when a link comes into view. */
const observers: Array<{ callback: IntersectionObserverCallback; watched: Element[] }> = [];
function inView(target: Element, isIntersecting = true) {
  for (const observer of observers.filter(({ watched }) => watched.includes(target))) {
    observer.callback([{ target, isIntersecting } as unknown as IntersectionObserverEntry], {} as IntersectionObserver);
  }
}

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal('IntersectionObserver', class {
    private readonly entry: { callback: IntersectionObserverCallback; watched: Element[] };
    constructor(callback: IntersectionObserverCallback) { this.entry = { callback, watched: [] }; observers.push(this.entry); }
    observe(target: Element) { this.entry.watched.push(target); }
    disconnect() { this.entry.watched = []; }
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

const chatgpt = 'https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31';

describe('a guides page', () => {
  it('counts ChatGPT’s listing as Settings does: shown once it comes into view, and followed', () => {
    expect(COUNTED_LISTINGS).toEqual([{ href: chatgpt, event: 'chatgpt-listing' }]);
    render(<main>
      <a href="https://claude.ai/directory/peek-parcel-tracker">Claude’s directory</a>
      <a href={chatgpt}>ChatGPT’s plugin directory</a>
      <a href={chatgpt}>Peek Parcel Tracker</a>
      <GuideAnalytics screen="guides/en/ai-assistants" listings={COUNTED_LISTINGS} />
    </main>);
    expect(mocks.screen).toHaveBeenCalledWith('guides/en/ai-assistants', 'anonymous');
    const [first, second] = screen.getAllByRole('link', { name: /ChatGPT|Peek Parcel Tracker/ });
    inView(screen.getByRole('link', { name: 'Claude’s directory' }));
    inView(first!, false);
    expect(mocks.track).not.toHaveBeenCalled();
    // Two links to it on the page count it shown once.
    inView(first!);
    inView(second!);
    expect(mocks.track.mock.calls).toEqual([['chatgpt-listing-shown']]);
    fireEvent.click(second!);
    fireEvent.click(screen.getByRole('link', { name: 'Claude’s directory' }));
    expect(mocks.track.mock.calls).toEqual([['chatgpt-listing-shown'], ['chatgpt-listing-open']]);
  });

  it('counts nothing more where it links to no listing Peek counts', () => {
    render(<main><a href="https://example.test/">Elsewhere</a><GuideAnalytics screen="guides/en/customs" listings={COUNTED_LISTINGS} /></main>);
    expect(observers.flatMap(({ watched }) => watched)).toEqual([]);
    fireEvent.click(screen.getByRole('link', { name: 'Elsewhere' }));
    expect(mocks.track).not.toHaveBeenCalled();
  });
});
