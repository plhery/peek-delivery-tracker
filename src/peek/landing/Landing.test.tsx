import { act, render, screen, within } from '@testing-library/react';
import { UPSTREAM_SOURCE } from '../../lib/source';
import { SiteProvider } from '../../SiteContext';
import { PEEK_SITE, renderOnPeek } from '../../test/site';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, loadMessages, type Locale } from '../../i18n';
import { scroll, stubIntersections } from '../../test/intersections';
import { PeekSessionProvider } from '../session';
import { Landing } from './Landing';
import { OTHER_SITES } from './links';
import { LandingFooter } from './Who';
import { SCAN_MS } from './useJourneyStory';

// The map and the cards have their own tests; here they show what the sections hand them.
vi.mock('./JourneyMap', () => ({ default: ({ scan }: { scan: number }) => <div data-testid="journey-map">scan {scan}</div> }));
vi.mock('./SampleList', () => ({ default: () => <div data-testid="sample-list" /> }));

const onSignIn = vi.fn();
const card = () => document.querySelector<HTMLElement>('.landing-journey')!;
const journey = () => screen.getByRole('img', { name: 'A parcel’s journey, scan by scan' });
/** What the card says now: the line that shows among those that take turns. */
const showing = (selector: string) => document.querySelector(`${selector}[data-on]`)!.textContent;
const pass = (milliseconds: number) => act(() => { vi.advanceTimersByTime(milliseconds); });
function motion(reduced: boolean) {
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: reduced && query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
}

beforeEach(() => {
  vi.clearAllMocks();
  stubIntersections();
  motion(false);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); history.replaceState(null, '', '/'); });

describe('Landing', () => {
  it('asks the visitor’s next three questions, in order, and answers each in words', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Will I know when it moves?', 'Following more than one?', 'Who’s behind Peek?',
    ]);
    const moves = screen.getByRole('region', { name: 'Will I know when it moves?' });
    expect(within(moves).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Checked up to every 10 min', 'Every 2 min on delivery day']);
    const more = screen.getByRole('region', { name: 'Following more than one?' });
    expect(within(more).getAllByRole('listitem')).toHaveLength(3);
    expect(within(more).getByText('Notifications for the steps you choose')).toBeVisible();
    const who = screen.getByRole('region', { name: 'Who’s behind Peek?' });
    expect(within(who).getAllByRole('listitem').map((item) => item.querySelector('strong')!.textContent))
      .toEqual(['Open source', 'No account needed', 'Forgets on its own']);
    expect(within(who).getByText('Without an account, a parcel is forgotten 30 days after it arrives.')).toBeVisible();
    expect(within(who).getByRole('link', { name: 'View on GitHub' })).toHaveAttribute('href', 'https://github.com/plhery/peek-delivery-tracker');
    // Who makes it: the author's account, named in words for a screen reader.
    const author = within(who).getByRole('link', { name: '@plhery on X' });
    expect(author).toHaveAttribute('href', 'https://x.com/plhery');
    expect(author).toHaveAttribute('rel', 'noopener noreferrer');
    expect(author).toHaveTextContent('@plhery');
  });

  it('says an account gets an email on delivery only where the server sends one', () => {
    const benefits = () => within(screen.getByRole('region', { name: 'Following more than one?' })).getAllByRole('listitem')
      .map((item) => item.querySelector('strong')!.textContent);
    const { unmount } = renderOnPeek(<Landing onSignIn={onSignIn} />);
    expect(benefits()).toHaveLength(3);
    expect(document.body).not.toHaveTextContent(/e-?mail/i);
    unmount();
    renderOnPeek(<PeekSessionProvider value={{ account: 'visitor', signIn: vi.fn(), deliveryEmails: true }}><Landing onSignIn={onSignIn} /></PeekSessionProvider>);
    expect(benefits()).toEqual(['One list, the next one on its map', 'Notifications for the steps you choose', 'An email when it arrives', 'A passport of deliveries']);
    expect(screen.getByText('A short email when a parcel is ready for pickup or delivered, to the address you sign in with. Only if you turn it on.')).toBeVisible();
  });

  it('keeps the moving pictures out of a screen reader’s way', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    // The journey is one image with a name; its pings, the phone and the passport are for the eye only.
    expect(journey()).toBeVisible();
    expect(document.querySelector('.landing-pings')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector('.landing-phone')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector('.landing-list')).toBeDisabled();
    expect(document.querySelector('.landing-passport')).toHaveAttribute('aria-hidden', 'true');
    expect(within(document.querySelector<HTMLElement>('.landing-phone')!).queryByRole('button')).toBeNull();
  });

  it('opens sign-in from the section that says why, under a name of its own', async () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Sign in to keep them all' }));
    expect(onSignIn).toHaveBeenCalledOnce();
  });

  it('offers the demo deliveries beside signing in, at their own address', async () => {
    const arrived = vi.fn();
    window.addEventListener('popstate', arrived);
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    const demo = within(screen.getByRole('region', { name: 'Following more than one?' })).getByRole('link', { name: 'Try the demo' });
    expect(demo).toHaveAttribute('href', '/demo');
    await userEvent.setup().click(demo);
    // The page opens the demo itself: Back returns to the landing.
    expect(location.pathname).toBe('/demo');
    expect(arrived).toHaveBeenCalledOnce();
    expect(onSignIn).not.toHaveBeenCalled();
    window.removeEventListener('popstate', arrived);
  });

  it('offers the iPhone app where the answer names it and after the list, each link counted under its own campaign', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    expect(screen.getByRole('link', { name: 'iPhone app' })).toHaveAttribute('href', 'https://apps.apple.com/app/apple-store/id6823615370?pt=129628155&ct=web-more&mt=8');
    const iphone = screen.getByRole('link', { name: 'your iPhone' });
    expect(iphone).toHaveAttribute('href', expect.stringContaining('&ct=web-moves&'));
    expect(iphone.parentElement).toHaveTextContent(/Peek notifies you when it matters, on your iPhone or in your browser\.$/);
    // A computer is shown one code to scan, for either phone.
    const code = screen.getByText('Scan with your phone').closest('.landing-qr');
    expect(code).toHaveTextContent('Opens Peek for your phone, iPhone or Android.');
    expect(code?.querySelector('img')).toHaveAttribute('src', '/landing/app-qr.svg');
    expect(document.querySelectorAll('.landing-qr')).toHaveLength(1);
  });

  it('holds the iPhone app back from an iPhone or an iPad while the site does, still offering it to a computer and the Android app to all', () => {
    const held = ({ children }: { children: ReactNode }) => <SiteProvider site={{ ...PEEK_SITE, appStoreHeldBack: true }}>{children}</SiteProvider>;
    // The page as the server sends it leads no one to the App Store.
    const sent = renderToString(held({ children: <><Landing onSignIn={onSignIn} /><LandingFooter /></> }));
    expect(sent).not.toContain('apps.apple.com');
    expect(sent).toContain('href="/android"');
    // A computer gets it as soon as the page runs.
    const computer = render(<><Landing onSignIn={onSignIn} /><LandingFooter /></>, { wrapper: held });
    expect(screen.getAllByRole('link', { name: 'iPhone app' })).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'your iPhone' })).toBeInTheDocument();
    expect(document.querySelector('.landing-qr')).not.toBeNull();
    computer.unmount();
    const agent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1');
    try {
      render(<><Landing onSignIn={onSignIn} /><LandingFooter /></>, { wrapper: held });
      expect(screen.queryByRole('link', { name: /iPhone/ })).not.toBeInTheDocument();
      expect(document.querySelector('.landing-qr, .landing-more__actions .button--apple, a[href*="apps.apple.com"]')).toBeNull();
      expect(screen.getByText(/Peek notifies you when it matters, on your iPhone or in your browser\.$/)).toBeInTheDocument();
      expect(screen.getAllByRole('link', { name: 'Android app' })).toHaveLength(2);
    } finally {
      agent.mockRestore();
    }
  });

  it('offers the Android app beside the iPhone app, each in its platform\'s colour, the Android one through the closed test\'s steps', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    const android = screen.getByRole('link', { name: 'Android app' });
    const iphone = screen.getByRole('link', { name: 'iPhone app' });
    expect(android).toHaveAttribute('href', '/android');
    expect(android.parentElement).toBe(iphone.parentElement);
    expect([iphone.className, android.className]).toEqual(['button button--apple', 'button button--android']);
    // The steps say what the early access takes, once the link is followed.
    expect(screen.queryByText(/early access/)).not.toBeInTheDocument();
  });

  it('ends with the name, the privacy notice, the iPhone and Android apps, the code and the language', () => {
    renderOnPeek(<LandingFooter />);
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('Peek · Universal Parcel Tracker');
    expect(within(footer).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy.html');
    expect(within(footer).getByRole('link', { name: 'iPhone app' })).toHaveAttribute('href', expect.stringContaining('&ct=web-footer&'));
    expect(within(footer).getByRole('link', { name: 'Android app' })).toHaveAttribute('href', '/android');
    expect(within(footer).getByRole('link', { name: 'GitHub' })).toHaveAttribute('target', '_blank');
    expect(within(footer).getByRole('combobox', { name: 'Language' })).toHaveValue('en');
  });

  it('names what else its author makes after its links, each at its address for the reader’s language, and credits the Android robot last', async () => {
    const maker = () => screen.getByRole('contentinfo').querySelector<HTMLElement>('.landing-footer__maker')!;
    const sites = () => within(maker()).getAllByRole('link');
    const english = renderOnPeek(<LandingFooter />);
    expect(maker()).toHaveTextContent(/^By the creator of X Horoscope, UnfollowMonkey and ScootRadar$/);
    const credit = screen.getByRole('contentinfo').lastElementChild;
    expect(credit).toHaveTextContent(/^The Android robot is adapted from work by Google, shared under CC BY 3\.0\.$/);
    expect(within(credit as HTMLElement).getByRole('link', { name: 'CC BY 3.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/3.0/');
    expect(credit?.previousElementSibling).toBe(maker());
    expect(sites().map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['X Horoscope', 'https://x-horoscope.com/en/x'], ['UnfollowMonkey', 'https://unfollow-monkey.com/en'], ['ScootRadar', 'https://scootradar.com'],
    ]);
    // Followed links that open beside the page and tell the site where the visit came from.
    for (const link of sites()) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener');
    }
    english.unmount();

    const french = renderOnPeek(<I18nProvider initialLocale="fr" initialMessages={await loadMessages('fr')}><LandingFooter /></I18nProvider>);
    expect(maker()).toHaveTextContent(/^Par le créateur de X Horoscope, d’UnfollowMonkey et de ScootRadar$/);
    expect(sites().map((link) => link.getAttribute('href'))).toEqual([
      'https://x-horoscope.com/fr/x', 'https://unfollow-monkey.com/fr', 'https://scootradar.com/fr',
    ]);
    // A name keeps what touches it on its line: the comma after it, the "d’" before it.
    expect(sites().map((link) => link.parentElement?.textContent)).toEqual(['X Horoscope,', 'd’UnfollowMonkey', 'ScootRadar']);
    french.unmount();

    // ScootRadar has no Polish: its English page is linked, at its bare domain.
    renderOnPeek(<I18nProvider initialLocale="pl" initialMessages={await loadMessages('pl')}><LandingFooter /></I18nProvider>);
    expect(maker()).toHaveTextContent(/^Od twórcy X Horoscope, UnfollowMonkey i ScootRadar$/);
    expect(sites().map((link) => link.getAttribute('href'))).toEqual([
      'https://x-horoscope.com/pl/x', 'https://unfollow-monkey.com/pl', 'https://scootradar.com',
    ]);
  });

  it('names no author, no documents and no app on a site whose settings set none, and links the code where it comes from', () => {
    const landing = render(<Landing onSignIn={onSignIn} />);
    expect(screen.queryByRole('link', { name: /iPhone/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Android app' })).not.toBeInTheDocument();
    expect(screen.getByText(/Peek notifies you when it matters, on your iPhone or in your browser\.$/)).toBeInTheDocument();
    expect(document.querySelector('.landing-qr, .landing-more__actions .button--apple')).toBeNull();
    expect(screen.queryByRole('link', { name: '@plhery on X' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View on GitHub' })).toHaveAttribute('href', UPSTREAM_SOURCE);
    landing.unmount();

    render(<LandingFooter />);
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getAllByRole('link').map((link) => link.textContent)).toEqual(['GitHub']);
    expect(within(footer).getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', UPSTREAM_SOURCE);
    expect(footer.querySelector('.landing-footer__maker, .landing-footer__credit')).toBeNull();
  });

  it('links the other sites in the language they have nearest the reader’s, else in English', () => {
    const addresses = (locale: Locale) => Object.values(OTHER_SITES).map((site) => site.address(locale));
    expect(addresses('pt-br')).toEqual(['https://x-horoscope.com/pt/x', 'https://unfollow-monkey.com/pt', 'https://scootradar.com/pt']);
    expect(addresses('zh')).toEqual(['https://x-horoscope.com/zh/x', 'https://unfollow-monkey.com/en', 'https://scootradar.com']);
    expect(addresses('ru')).toEqual(['https://x-horoscope.com/en/x', 'https://unfollow-monkey.com/en', 'https://scootradar.com']);
  });

  it('moves a language’s address with the language chosen at its foot, to where the landing is in English for this reader', async () => {
    const user = userEvent.setup();
    const choose = (language: string) => user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), language);
    const foot = (account: 'visitor' | 'checking' | 'signed-in') => renderOnPeek(<PeekSessionProvider value={{ account, signIn: vi.fn() }}><LandingFooter /></PeekSessionProvider>);

    // A visitor: English is at `/`, the landing for them.
    history.replaceState(null, '', '/de');
    const visitor = foot('visitor');
    await choose('fr');
    expect(location.pathname).toBe('/fr');
    await choose('en');
    expect(location.pathname).toBe('/');
    visitor.unmount();

    // Someone signed in has their deliveries at `/`, and a browser with the demo open has the demo there.
    history.replaceState(null, '', '/pl');
    const signedIn = foot('signed-in');
    await choose('en');
    expect(location.pathname).toBe('/home');
    signedIn.unmount();

    localStorage.setItem('sdt.web.experience.v1', 'demo');
    history.replaceState(null, '', '/it');
    foot('visitor');
    await choose('en');
    expect(location.pathname).toBe('/home');
  });

  it('draws its words on the server, and none of the map or the cards', () => {
    const html = renderToString(<Landing onSignIn={onSignIn} />);
    expect(html).toContain('Will I know when it moves?');
    expect(html).toContain('In transit');
    expect(html).toContain('Collected by DHL');
    expect(html).not.toContain('journey-map');
    expect(html).not.toContain('sample-list');
  });

  it('loads the map and the cards only when their sections come near', async () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    expect(screen.queryByTestId('journey-map')).not.toBeInTheDocument();
    expect(screen.queryByTestId('sample-list')).not.toBeInTheDocument();
    scroll(card(), .1);
    expect(await screen.findByTestId('journey-map')).toHaveTextContent('scan 0');
    expect(screen.queryByTestId('sample-list')).not.toBeInTheDocument();
    scroll(document.querySelector('.landing-phone')!, .1);
    expect(await screen.findByTestId('sample-list')).toBeInTheDocument();
  });
});

describe('Landing: the journey', () => {
  beforeEach(() => { vi.useFakeTimers(); });

  it('tells four scans while its card is on screen: the headline, the step and the ping change together', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    expect(showing('.landing-stack > div')).toBe('In transitArrives in 2 days');
    expect(showing('.landing-ping')).toContain('Collected by DHL');
    expect(showing('.landing-ping')).toContain('New trainers · Hamburg, 17:48');
    // Off screen, nothing moves.
    pass(4 * SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '0');

    scroll(card(), .6);
    pass(SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '1');
    expect(showing('.landing-stack > div')).toBe('Cleared customsArrives tomorrow');
    expect(showing('.landing-ping')).toContain('New trainers · Basel, 23:05');
    pass(SCAN_MS);
    expect(showing('.landing-stack > div')).toBe('Out for deliverytoday, 13:00–17:00');
    expect(showing('.landing-ping')).toContain('New trainers · today, 13:00–17:00');
    expect(document.querySelector('.landing-journey__live')).toHaveAttribute('data-pulse');
    expect(document.querySelector('.landing-stamp--new')).not.toHaveAttribute('data-landed');

    // Delivered: the pulse stops, and a stamp lands in the passport.
    pass(SCAN_MS);
    expect(showing('.landing-stack > div')).toBe('DeliveredLeft in your letterbox at 14:12');
    expect(showing('.landing-ping')).toContain('New trainers · in your letterbox, 14:12');
    expect(document.querySelector('.landing-journey__live')).not.toHaveAttribute('data-pulse');
    expect(document.querySelector('.landing-stamp--new')).toHaveAttribute('data-landed');
    expect(document.querySelectorAll('.landing-journey .progress-track__dot--filled')).toHaveLength(6);

    // Then the story starts over.
    pass(SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '0');
    expect(document.querySelector('.landing-stamp--new')).not.toHaveAttribute('data-landed');
  });

  it('waits until a good part of the card shows, and holds when it leaves', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    scroll(card(), .1);
    pass(2 * SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '0');
    scroll(card(), .5);
    pass(SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '1');
    scroll(card(), 0);
    pass(5 * SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '1');
  });

  it('holds in a background tab', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    scroll(card(), 1);
    pass(SCAN_MS);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    pass(5 * SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '1');
    vi.restoreAllMocks();
  });

  it('shows someone who asked for less motion the parcel on its last mile, and never moves', () => {
    motion(true);
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    scroll(card(), 1);
    expect(journey()).toHaveAttribute('data-scan', '2');
    expect(showing('.landing-stack > div')).toBe('Out for deliverytoday, 13:00–17:00');
    expect(showing('.landing-ping')).toContain('Out for delivery');
    pass(10 * SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '2');
    expect(vi.getTimerCount()).toBe(0);
  });
});
