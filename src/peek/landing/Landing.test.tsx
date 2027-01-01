import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { Site } from '../../lib/site';
import { UPSTREAM_SOURCE } from '../../lib/source';
import { SiteProvider } from '../../SiteContext';
import { PEEK_SITE, renderOnPeek } from '../../test/site';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, loadMessages, type Locale } from '../../i18n';
import { holdPromptForTest, resetInstallPrompt } from '../../lib/installPrompt';
import { servingGuides } from '../../test/guidePages';
import { scroll, stubIntersections } from '../../test/intersections';
import '../../test/parcelCode';
import { PeekSessionProvider } from '../session';
import { reviewsFor } from './appReviews';
import { resetShown, SHOWN_AFTER_MS } from './counts';
import { Landing } from './Landing';
import { OTHER_SITES } from './links';
import { LandingFooter } from './Who';
import { SCAN_MS } from './useJourneyStory';

// The map and the cards have their own tests; here they show what the sections hand them.
vi.mock('./JourneyMap', () => ({ default: ({ scan }: { scan: number }) => <div data-testid="journey-map">scan {scan}</div> }));
vi.mock('./SampleList', () => ({ default: () => <div data-testid="sample-list" /> }));

const onSignIn = vi.fn();
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const FDROID = 'https://f-droid.org/packages/com.plhery.peekdeliverytracker/';
const card = () => document.querySelector<HTMLElement>('.landing-journey')!;
const journey = () => screen.getByRole('img', { name: 'A parcel’s journey, scan by scan' });
/** What the card says now: the line that shows among those that take turns. */
const showing = (selector: string) => document.querySelector(`${selector}[data-on]`)!.textContent;
const pass = (milliseconds: number) => act(() => { vi.advanceTimersByTime(milliseconds); });
const questions = () => screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
/** A wrapper for Peek's own site with more of its settings said, and its guides served. */
const peekWith = (site: Partial<Site>) => ({ children }: { children: ReactNode }) => servingGuides({ children: <SiteProvider site={{ ...PEEK_SITE, ...site }}>{children}</SiteProvider> });
function motion(reduced: boolean) {
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: reduced && query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
}

beforeEach(() => {
  vi.clearAllMocks();
  stubIntersections();
  motion(false);
  resetShown();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); history.replaceState(null, '', '/'); });

describe('Landing', () => {
  it('asks the visitor’s next questions, in order, and answers each in words', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    expect(questions()).toEqual(['Will I know when it moves?', 'When will it really arrive?', 'Is it any good?', 'Following more than one?', 'Who’s behind Peek?']);
    const moves = screen.getByRole('region', { name: 'Will I know when it moves?' });
    expect(within(moves).getAllByRole('listitem').map((item) => item.textContent))
      .toEqual(['Checked up to every 10 min', 'Up to every 2 min on delivery day', 'Peek AI estimates the hour']);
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
    expect(screen.getByRole('region', { name: 'Following more than one?' })).not.toHaveTextContent(/e-?mail/i);
    unmount();
    renderOnPeek(<PeekSessionProvider value={{ account: 'visitor', signIn: vi.fn(), deliveryEmails: true }}><Landing onSignIn={onSignIn} /></PeekSessionProvider>);
    expect(benefits()).toEqual(['One list, the next parcel on its map', 'Notifications for the steps you choose', 'An email when it arrives', 'A passport of deliveries']);
    expect(screen.getByText('A short email when a parcel is ready for pickup, before its last day to collect, and when it’s delivered, to the address you sign in with. Only if you turn it on.')).toBeVisible();
  });

  it('answers when it will really arrive with Peek AI: what it adds in words, and three of its sheets as a picture', () => {
    // The sheets are timed from the day the page is read.
    vi.useFakeTimers({ now: new Date(2026, 2, 10, 9), toFake: ['Date'] });
    render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({}) });
    const estimate = screen.getByRole('region', { name: 'When will it really arrive?' });
    expect(estimate).toHaveTextContent('Carriers give a date, or none. Peek AI adds its own estimate when it has a strong hint: an hour, a likelier day, or “not today”.');
    expect(within(estimate).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Right at least 7 times in 10', 'Learned from the parcels Peek has followed']);
    expect(within(estimate).getByRole('link', { name: 'About Peek AI' })).toHaveAttribute('href', expect.stringMatching(/^\/guides\/[a-z-]+$/));
    // An hour, a day sooner than the carrier's, and a day that will not happen: the words above say what they show.
    const picture = estimate.querySelector<HTMLElement>('.landing-ai__picture')!;
    expect(picture).toHaveAttribute('aria-hidden', 'true');
    expect([...picture.querySelectorAll('.peeks-preview__text > strong')].map((heading) => heading.textContent))
      .toEqual(['Likely by 16:00', 'Maybe sooner, from tomorrow', 'Today is unlikely']);
    expect([...picture.querySelectorAll('.peeks-preview__detail')].map((detail) => detail.textContent))
      .toEqual(['Royal Mail names no hour', 'Royal Mail says Fri 13 Mar', 'Royal Mail says today']);
    expect(picture.querySelectorAll('.peek-ai-strip')).toHaveLength(3);
    expect(picture).toHaveTextContent('This one went out at 08:12.');
  });

  it('shows what people say of the iPhone app in their own words: three reviews under a question, the next three with who is behind it', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    const by = (region: HTMLElement) => [...region.querySelectorAll('figcaption')].map((caption) => caption.textContent);
    const reviews = screen.getByRole('region', { name: 'Is it any good?' });
    expect(by(reviews)).toEqual(['b1ob · United Kingdom', 'andersonozin · Brazil', 'rk7410 · Norway']);
    expect(within(reviews).getAllByRole('img', { name: '5 out of 5' })).toHaveLength(3);
    expect(within(reviews).getByText('The BEST parcel tracker')).toBeVisible();
    expect(within(reviews).getByRole('link', { name: 'More reviews on the App Store' })).toHaveAttribute('href', expect.stringContaining('&ct=web-reviews&'));
    const who = screen.getByRole('region', { name: 'Who’s behind Peek?' });
    expect(by(who)).toEqual(['stuckonadream · Canada', 'CupCakeArmy · Germany', 'Elis.24 · Italy']);
    // One written in another language than the page's says which, for a screen reader's voice.
    expect(within(who).getByText(/^App per monitorare le consegne/)).toHaveAttribute('lang', 'it');
    expect(within(who).getByText(/^The only parcel tracker anyone will ever need/)).not.toHaveAttribute('lang');
    // No rating is stated until the site knows one.
    expect(document.querySelector('.landing-reviews__rating, .landing-rating')).toBeNull();
  });

  it('reads the reviews in the reader’s language first, then in English, each once', () => {
    expect(reviewsFor('fr').map((review) => review.lang)).toEqual(['fr', 'fr', 'en', 'en', 'en', 'en', 'en', 'it', 'pt']);
    expect(reviewsFor('pt-br').slice(0, 2).map((review) => review.by)).toEqual(['budegass', 'b1ob']);
    expect(reviewsFor('en').map((review) => review.by)).toEqual(reviewsFor('zh').map((review) => review.by));
    expect(new Set(reviewsFor('it').map((review) => review.by)).size).toBe(9);
  });

  it('states the App Store’s rating where the site knows it, as the reader writes numbers: over the reviews and in the apps’ card', async () => {
    const english = render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ appStoreRating: 4.8 }) });
    const stated = document.querySelector('.landing-reviews__rating')!;
    expect(stated).toHaveTextContent('4.8 out of 5 on the App Store');
    // The stars are filled as far as the rating goes.
    expect(stated.querySelector('.landing-stars__on')).toHaveStyle({ width: '96%' });
    const line = screen.getByRole('link', { name: '4.8 on the App Store' });
    expect(line).toHaveAttribute('href', expect.stringContaining('&ct=web-more-rating&'));
    expect(line.closest('.landing-apps')).not.toBeNull();
    english.unmount();

    render(<I18nProvider initialLocale="fr" initialMessages={await loadMessages('fr')}><Landing onSignIn={onSignIn} /></I18nProvider>, { wrapper: peekWith({ appStoreRating: 4.8 }) });
    expect(screen.getByRole('link', { name: '4,8 sur l’App Store' })).toBeInTheDocument();
    expect([...document.querySelectorAll('.landing-reviews figcaption')].map((caption) => caption.textContent?.split(' · ')[0])).toEqual(['LS_MTR', 'TheLewlew', 'b1ob']);
  });

  it('keeps the reviews to the app they were written about: another site’s app has its rating alone', () => {
    render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ appStore: { id: '1234567890', providerToken: null }, appStoreRating: 4.6 }) });
    expect(questions()).not.toContain('Is it any good?');
    expect(document.querySelector('.landing-review')).toBeNull();
    expect(screen.getByRole('link', { name: '4.6 on the App Store' })).toHaveAttribute('href', expect.stringContaining('id1234567890'));
  });

  it('says how parcels reach the list without pasting each number, where the site offers it: a forwarded email, an assistant, the shops', async () => {
    const auto = () => screen.getByRole('region', { name: 'Do I have to paste every number?' });
    const counted = vi.spyOn(await import('../../lib/analytics'), 'trackAction');
    const all = render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ assistants: true, emailImport: true, shopImport: ['amazon', 'temu', 'shein'] }) });
    expect(auto()).toHaveTextContent('No: forward the shipping email, leave it to your assistant, or connect the shops you buy from in the Peek app.');
    // Three cards side by side, Import from shops last.
    expect(within(auto()).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent))
      .toEqual(['Forward the shipping email', 'Ask Claude, ChatGPT or Gemini', 'Import from the shops you buy from']);
    expect(auto().querySelector('.landing-auto__cards')).toHaveAttribute('data-ways', '3');
    const shops = auto().querySelector<HTMLElement>('.landing-auto__card[data-part=auto-shops]')!;
    expect(shops.parentElement?.lastElementChild).toBe(shops);
    // The shops in the reader's language, with the engine's own commas.
    expect(shops.querySelector('p')).toHaveTextContent(/^Connect Amazon, Temu,? or Shein in the Peek app: it finds the parcels in your orders and adds each new one by itself\. Peek never sees your password\.$/);
    // The web reads no shop: the apps' links, the same on every device, each counted by its app.
    expect(within(shops).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['iPhone app', expect.stringMatching(/^https:\/\/apps\.apple\.com\/.*[?&]ct=web-auto-shops&mt=8$/)],
      ['Android app', expect.stringMatching(/^(https:\/\/play\.google\.com\/|\/android$)/)],
      ['Mac app', expect.stringMatching(/[?&]ct=web-auto-shops&mt=12$/)],
    ]);
    counted.mockClear();
    const stay = (event: Event) => event.preventDefault();
    document.addEventListener('click', stay);
    for (const link of within(shops).getAllByRole('link')) fireEvent.click(link);
    document.removeEventListener('click', stay);
    expect(counted.mock.calls).toEqual(['iphone', 'android', 'mac'].map((app) => ['landing-open', undefined, 'auto-shops', app]));
    // Its picture is the app's Import from shops on a phone: the first shop connected, the others to connect, and between
    // them the notification that Peek added the first one's parcels.
    const phone = shops.querySelector<HTMLElement>('.landing-auto__picture')!;
    expect(phone).toHaveAttribute('aria-hidden', 'true');
    expect(phone.querySelector('.landing-shops__title')).toHaveTextContent('Import from shops');
    expect([...phone.querySelectorAll('.landing-shops__list li')].map((row) => row.textContent))
      .toEqual(['Amazon2 in Peek · read just now', 'TemuConnect', 'SheinConnect']);
    expect(phone.querySelector('.landing-note')).toHaveTextContent('Import from shopsnowPeek added 2 parcels from Amazon');
    all.unmount();

    // A site with no app offers no shop, and one whose apps import from none neither.
    const noApp = render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ appStore: null, android: null, assistants: true, emailImport: true, shopImport: ['amazon'] }) });
    expect(within(auto()).queryByRole('heading', { name: 'Import from the shops you buy from' })).not.toBeInTheDocument();
    expect(auto()).toHaveTextContent('Not with an account: forward the shipping email, or leave it to your assistant.');
    noApp.unmount();
    // The shops alone, or with one other way, in words of their own.
    const alone = render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ shopImport: ['amazon'] }) });
    expect(auto()).toHaveTextContent('No: connect the shops you buy from in the Peek app, and it adds your parcels by itself.');
    expect(within(auto()).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(['Import from the shops you buy from']);
    expect(auto().querySelector('.landing-auto__cards')).toHaveAttribute('data-ways', '1');
    // One shop has nothing more to connect.
    expect(auto().querySelectorAll('.landing-shops__list li')).toHaveLength(1);
    alone.unmount();
    const withEmail = render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ emailImport: true, shopImport: ['amazon'] }) });
    expect(auto()).toHaveTextContent('No: forward the shipping email, or connect the shops you buy from in the Peek app.');
    expect(auto().querySelector('.landing-auto__cards')).toHaveAttribute('data-ways', '2');
    withEmail.unmount();
    render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ assistants: true, shopImport: ['amazon'] }) });
    expect(auto()).toHaveTextContent('No: leave it to your assistant, or connect the shops you buy from in the Peek app.');
  });

  it('says how parcels reach the list without pasting each number, where the server offers it: a forwarded email, an assistant', () => {
    const auto = () => screen.getByRole('region', { name: 'Do I have to paste every number?' });
    const both = render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ assistants: true, emailImport: true }) });
    // After the reviews, before the list an account keeps.
    expect(questions()).toEqual([
      'Will I know when it moves?', 'When will it really arrive?', 'Is it any good?', 'Do I have to paste every number?', 'Following more than one?', 'Who’s behind Peek?',
    ]);
    expect(auto()).toHaveTextContent('Not with an account: forward the shipping email, or leave it to your assistant.');
    expect(within(auto()).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(['Forward the shipping email', 'Ask Claude, ChatGPT or Gemini']);
    expect(within(auto()).getByText(/Peek never connects to your mailbox\.$/)).toBeVisible();
    expect(within(auto()).getByRole('link', { name: 'How it works' })).toHaveAttribute('href', expect.stringMatching(/^\/guides\/[a-z-]+$/));
    expect(within(auto()).getByRole('link', { name: 'Connect an assistant' })).toHaveAttribute('href', '/assistants');
    // The pictures show what the words say: a screen reader passes them.
    const pictures = [...auto().querySelectorAll('.landing-auto__picture')];
    expect(pictures.map((picture) => picture.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
    expect(pictures[0]).toHaveTextContent('Your new trainers are on their way with DHL. Tracking number: 1234567899');
    expect(pictures[1]).toHaveTextContent('What’s arriving this week?');
    // Each is read after its words, and stands in a browser's window: the email in its tab, an assistant in each of three.
    expect(pictures.map((picture) => picture.parentElement?.lastElementChild === picture)).toEqual([true, true]);
    expect(pictures.map((picture) => [...picture.querySelectorAll('.landing-window__tabs li')].map((tab) => tab.textContent))).toEqual([['Your order has shipped'], ['Claude', 'ChatGPT', 'Gemini']]);
    expect(pictures[0].querySelector('.landing-note')).toHaveTextContent('Added from your emailnowExample Shop · DHL');
    expect(auto().querySelector('.landing-auto__cards')).toHaveAttribute('data-ways', '2');
    both.unmount();

    // One way alone takes the section, in words of its own.
    const email = render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ emailImport: true }) });
    expect(auto()).toHaveTextContent('Not with an account: forward the shipping email and Peek adds the parcel.');
    expect(within(auto()).getAllByRole('heading', { level: 3 })).toHaveLength(1);
    expect(within(auto()).queryByRole('link', { name: 'Connect an assistant' })).not.toBeInTheDocument();
    expect(auto().querySelector('.landing-auto__cards')).toHaveAttribute('data-ways', '1');
    email.unmount();
    render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ assistants: true }) });
    expect(auto()).toHaveTextContent('Not with an account: your assistant can add them for you.');
    expect(within(auto()).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(['Ask Claude, ChatGPT or Gemini']);
  });

  it('says nothing of a shop, an email or an assistant that the site does not offer', () => {
    render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({}) });
    expect(questions()).not.toContain('Do I have to paste every number?');
    expect(document.querySelector('.landing-auto')).toBeNull();
  });

  it('lets what starts below the screen rise as it is scrolled to, each card by itself', () => {
    render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ appStoreRating: 4.8, assistants: true, emailImport: true, shopImport: ['amazon'] }) });
    const rising = [...document.querySelectorAll<HTMLElement>('.landing-rise')];
    // Three sheets, three reviews, three ways to add a parcel, three more reviews.
    expect(rising.map((element) => element.className.split(' ').find((name) => /^landing-(?!rise)/.test(name)))).toEqual([
      'landing-ai__sheet', 'landing-ai__sheet', 'landing-ai__sheet', 'landing-review', 'landing-review', 'landing-review',
      'landing-auto__card', 'landing-auto__card', 'landing-auto__card', 'landing-review', 'landing-review', 'landing-review',
    ]);
    for (const element of rising) expect(element).not.toHaveAttribute('data-rise');
    // Below the screen it waits, and goes when it comes into view; its neighbour still waits.
    scroll(rising[0], 0);
    scroll(rising[1], 0);
    expect(rising.slice(0, 2).map((element) => element.dataset.rise)).toEqual(['wait', 'wait']);
    scroll(rising[0], .3);
    expect(rising.slice(0, 2).map((element) => element.dataset.rise)).toEqual(['go', 'wait']);
    // What was on screen from the start never hides.
    scroll(rising[3], 1);
    expect(rising[3]).not.toHaveAttribute('data-rise');
    // The rating's stars fill when its line comes into view.
    const stated = document.querySelector<HTMLElement>('.landing-reviews__rating')!;
    scroll(stated, 0);
    expect(stated).toHaveAttribute('data-rise', 'wait');
    scroll(stated, 1);
    expect(stated).toHaveAttribute('data-rise', 'go');
  });

  it('counts each part once it has stayed on screen for a second, once a page load, and each new link as it is followed', async () => {
    const counted = vi.spyOn(await import('../../lib/analytics'), 'trackAction');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const everything = peekWith({ appStoreRating: 4.8, assistants: true, emailImport: true, shopImport: ['amazon'] });
    const view = render(<Landing onSignIn={onSignIn} />, { wrapper: everything });
    const title = (name: string) => screen.getByRole('heading', { level: 2, name });
    // A section counts by its title, after a second on screen.
    scroll(title('When will it really arrive?'), 1);
    pass(SHOWN_AFTER_MS - 1);
    expect(counted).not.toHaveBeenCalled();
    pass(1);
    expect(counted.mock.calls).toEqual([['landing-view', undefined, 'estimate']]);
    // One scrolled past within the second was not shown, nor one of which a sliver shows.
    scroll(title('Is it any good?'), 1);
    pass(SHOWN_AFTER_MS / 2);
    scroll(title('Is it any good?'), 0);
    pass(SHOWN_AFTER_MS);
    scroll(title('Is it any good?'), .3);
    pass(SHOWN_AFTER_MS);
    expect(counted).toHaveBeenCalledOnce();
    // Each part under its own name: the sections, the three ways to add a parcel, the rating under the apps' buttons.
    const cards = [...document.querySelectorAll('.landing-auto__card')];
    const parts = [
      title('Will I know when it moves?'), title('Is it any good?'), cards[2], cards[0], cards[1], title('Following more than one?'),
      screen.getByRole('link', { name: '4.8 on the App Store' }), title('Who’s behind Peek?'),
    ];
    for (const part of parts) scroll(part, 1);
    pass(SHOWN_AFTER_MS);
    expect(counted.mock.calls.slice(1)).toEqual(['moves', 'reviews', 'auto-shops', 'auto-email', 'auto-assistant', 'more', 'more-rating', 'who'].map((part) => ['landing-view', undefined, part]));
    // Shown is counted once: nothing watches a part any more.
    for (const part of parts) scroll(part, 1);
    pass(SHOWN_AFTER_MS);
    expect(counted).toHaveBeenCalledTimes(9);

    // The links the parts lead out by; the test stays on its page.
    counted.mockClear();
    const stay = (event: Event) => event.preventDefault();
    document.addEventListener('click', stay);
    for (const name of ['About Peek AI', 'More reviews on the App Store', 'How it works', 'Connect an assistant', '4.8 on the App Store'])
      fireEvent.click(screen.getByRole('link', { name }));
    document.removeEventListener('click', stay);
    expect(counted.mock.calls).toEqual(['estimate', 'reviews', 'auto-email', 'auto-assistant', 'more-rating'].map((part) => ['landing-open', undefined, part]));

    // The landing opened again in the same page load, as after a look at the sample parcel, shows nothing new.
    counted.mockClear();
    view.unmount();
    render(<Landing onSignIn={onSignIn} />, { wrapper: everything });
    scroll(title('When will it really arrive?'), 1);
    pass(SHOWN_AFTER_MS);
    expect(counted).not.toHaveBeenCalled();
  });

  it('keeps everything in place for a reader who asked for less motion', () => {
    motion(true);
    render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ appStoreRating: 4.8, assistants: true, emailImport: true }) });
    const rising = [...document.querySelectorAll<HTMLElement>('.landing-rise, .landing-reviews__rating')];
    for (const element of rising) scroll(element, 0);
    for (const element of rising) expect(element).not.toHaveAttribute('data-rise');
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

  it('offers the apps where the answer names the phone and after the list, each link counted under its own campaign', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    expect(screen.getByRole('link', { name: 'iPhone app' })).toHaveAttribute('href', 'https://apps.apple.com/app/apple-store/id6823615370?pt=129628155&ct=web-more&mt=8');
    // "your phone" leads to `/app`, which sends each phone on to its own app (the App Store counts it as `web-moves`).
    const phone = screen.getByRole('link', { name: 'your phone' });
    expect(phone).toHaveAttribute('href', '/app?utm_source=landing-moves');
    expect(phone.parentElement).toHaveTextContent(/Peek notifies you when it matters, on your phone or in your browser\.$/);
    // A computer is shown one code to scan, for either phone, in the card that holds the apps.
    const card = screen.getByText('Get the app').closest('.landing-apps')!;
    expect(card).toContainElement(screen.getByRole('link', { name: 'iPhone app' }));
    expect(card.querySelector('.landing-apps__code')).toHaveAttribute('src', '/landing/app-qr.svg');
    expect(document.querySelectorAll('.landing-apps__code')).toHaveLength(1);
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
    expect(screen.getByRole('link', { name: 'your phone' })).toBeInTheDocument();
    expect(document.querySelector('.landing-apps__code')).not.toBeNull();
    computer.unmount();
    const agent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    try {
      render(<><Landing onSignIn={onSignIn} /><LandingFooter /></>, { wrapper: held });
      expect(screen.queryByRole('link', { name: /iPhone/ })).not.toBeInTheDocument();
      expect(document.querySelector('.landing-apps__code, a[href*="apps.apple.com"]')).toBeNull();
      expect(screen.getByText(/Peek notifies you when it matters, on your phone or in your browser\.$/)).toBeInTheDocument();
      expect(screen.getAllByRole('link', { name: 'Android app' })).toHaveLength(2);
    } finally {
      agent.mockRestore();
    }
  });

  it('offers the Android app beside the iPhone app, both in the same ink, the Android one through the closed test\'s steps', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    const android = screen.getByRole('link', { name: 'Android app' });
    const iphone = screen.getByRole('link', { name: 'iPhone app' });
    expect(android).toHaveAttribute('href', '/android');
    expect(android.parentElement).toBe(iphone.parentElement);
    expect(android.parentElement).toHaveClass('landing-apps__buttons');
    // Neither takes its platform's colour: the card gives both the same ink.
    expect([iphone.className, android.className]).toEqual(['button', 'button']);
    // The steps say what the early access takes, once the link is followed.
    expect(screen.queryByText(/early access/)).not.toBeInTheDocument();
  });

  it('lists every app on every device, the phones’ then the computers’, F-Droid a link in the foot alone, with the App Store’s rating and the robot’s credit', () => {
    const agent = vi.spyOn(navigator, 'userAgent', 'get');
    const listed = () => [...document.querySelectorAll('.landing-apps__buttons a, .landing-apps__buttons button')].map((app) => app.textContent);
    const footed = () => within(screen.getByRole('contentinfo')).getAllByRole('link').filter((link) => / app$|^F-Droid$/.test(link.textContent ?? '')).map((link) => link.textContent);
    try {
      for (const userAgent of [IPHONE, ANDROID, MAC, WINDOWS]) {
        agent.mockReturnValue(userAgent);
        const view = render(<><Landing onSignIn={onSignIn} /><LandingFooter /></>, { wrapper: peekWith({ appStoreRating: 4.8 }) });
        expect(listed(), userAgent).toEqual(['iPhone app', 'Android app', 'Mac app', 'Windows app']);
        expect(footed(), userAgent).toEqual(['iPhone app', 'Android app', 'Mac app', 'Windows app', 'F-Droid']);
        expect(document.querySelector('.landing-apps .landing-rating')).not.toBeNull();
        expect(screen.getByText(/The Android robot/)).toBeInTheDocument();
        view.unmount();
      }
    } finally {
      agent.mockRestore();
    }
  });

  it('links each app at its store, the Windows one at the Microsoft Store, each counted as shown and followed', async () => {
    const counted = vi.spyOn(await import('../../lib/analytics'), 'trackAction');
    renderOnPeek(<><Landing onSignIn={onSignIn} /><LandingFooter /></>);
    const buttons = document.querySelector<HTMLElement>('.landing-apps__buttons')!;
    expect(within(buttons).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['iPhone app', 'https://apps.apple.com/app/apple-store/id6823615370?pt=129628155&ct=web-more&mt=8'],
      ['Android app', '/android'],
      ['Mac app', 'https://apps.apple.com/app/apple-store/id6823615370?pt=129628155&ct=web-more&mt=12'],
      ['Windows app', 'https://apps.microsoft.com/detail/9MWQCVHZZBLQ?mode=direct&cid=web-landing'],
    ]);
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'Mac app' })).toHaveAttribute('href', expect.stringContaining('&ct=web-footer&mt=12'));
    expect(within(footer).getByRole('link', { name: 'Windows app' })).toHaveAttribute('href', 'https://apps.microsoft.com/detail/9MWQCVHZZBLQ?mode=direct&cid=web-footer');
    // F-Droid is a link in the foot, no button in the card.
    expect(within(footer).getByRole('link', { name: 'F-Droid' })).toHaveAttribute('href', FDROID);
    expect(within(buttons).queryByRole('link', { name: 'F-Droid' })).not.toBeInTheDocument();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    scroll(buttons, 1);
    scroll(footer, 1);
    pass(SHOWN_AFTER_MS);
    expect(counted.mock.calls.filter(([name]) => name === 'store-app-view')).toEqual([
      ...['iphone', 'android', 'mac', 'windows'].map((app) => ['store-app-view', undefined, 'landing', app]),
      ...['iphone', 'android', 'mac', 'windows', 'fdroid'].map((app) => ['store-app-view', undefined, 'footer', app]),
    ]);
    for (const link of [
      within(buttons).getByRole('link', { name: 'Mac app' }),
      within(footer).getByRole('link', { name: 'Windows app' }), within(footer).getByRole('link', { name: 'F-Droid' }),
    ]) {
      link.addEventListener('click', (event) => event.preventDefault());
      fireEvent.click(link);
    }
    expect(counted.mock.calls.filter(([name]) => name === 'store-app-open')).toEqual([
      ['store-app-open', undefined, 'landing', 'mac'],
      ['store-app-open', undefined, 'footer', 'windows'], ['store-app-open', undefined, 'footer', 'fdroid'],
    ]);
    // Off Windows, the Store's page is no offer to install Peek on this computer.
    expect(counted.mock.calls.filter(([name]) => name.startsWith('computer-app'))).toEqual([]);
  });

  it('offers Windows its app from the Microsoft Store, or with the browser’s prompt where the site has no listing', async () => {
    const counted = vi.spyOn(await import('../../lib/analytics'), 'trackAction');
    const userAgent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(WINDOWS);
    try {
      const view = renderOnPeek(<Landing onSignIn={onSignIn} />);
      // The Store wins over the browser's prompt.
      act(() => holdPromptForTest({ prompt: vi.fn(async () => {}), userChoice: Promise.resolve({ outcome: 'dismissed' as const }) }));
      const store = screen.getByRole('link', { name: 'Windows app' });
      expect(store).toHaveAttribute('href', 'https://apps.microsoft.com/detail/9MWQCVHZZBLQ?mode=direct&cid=web-landing');
      expect(screen.getByRole('link', { name: 'iPhone app' })).toBeInTheDocument();
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      scroll(store, 1);
      scroll(store.parentElement!, 1);
      pass(SHOWN_AFTER_MS);
      expect(counted.mock.calls).toEqual([
        ['computer-app-view', undefined, 'landing'],
        ...['iphone', 'android', 'mac', 'windows'].map((app) => ['store-app-view', undefined, 'landing', app]),
      ]);
      store.addEventListener('click', (event) => event.preventDefault());
      fireEvent.click(store);
      expect(counted.mock.calls.slice(-2)).toEqual([['computer-app-store', undefined, 'landing'], ['store-app-open', undefined, 'landing', 'windows']]);
      view.unmount();
      act(() => resetInstallPrompt());
      render(<Landing onSignIn={onSignIn} />, { wrapper: peekWith({ microsoftStore: undefined }) });
      // Without a listing, no Windows app until the browser holds its prompt; the others stay.
      expect(screen.queryByRole('button', { name: 'Windows app' })).not.toBeInTheDocument();
      const prompt = { prompt: vi.fn(async () => {}), userChoice: Promise.resolve({ outcome: 'dismissed' as const }) };
      act(() => holdPromptForTest(prompt));
      expect(screen.getByRole('link', { name: 'iPhone app' })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Windows app' }));
      expect(prompt.prompt).toHaveBeenCalledOnce();
    } finally {
      act(() => resetInstallPrompt());
      userAgent.mockRestore();
    }
  });

  it('ends with the name, the privacy notice, the apps, the code, a way to donate and the language', () => {
    renderOnPeek(<LandingFooter />);
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('Peek · Universal Parcel Tracker');
    expect(within(footer).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy.html');
    expect(within(footer).getByRole('link', { name: 'iPhone app' })).toHaveAttribute('href', expect.stringContaining('&ct=web-footer&'));
    expect(within(footer).getByRole('link', { name: 'Android app' })).toHaveAttribute('href', '/android');
    expect(within(footer).getByRole('link', { name: 'GitHub' })).toHaveAttribute('target', '_blank');
    expect(within(footer).getByRole('combobox', { name: 'Language' })).toHaveValue('en');
  });

  it('links a way to donate after the code, counted once as shown and each time it is followed', async () => {
    const counted = vi.spyOn(await import('../../lib/analytics'), 'trackAction');
    renderOnPeek(<LandingFooter />);
    const donate = within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Donate' });
    expect(donate).toHaveAttribute('href', 'https://paypal.me/paullouis');
    expect(donate).toHaveAttribute('target', '_blank');
    expect(donate.previousElementSibling).toHaveTextContent('GitHub');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    scroll(donate, 1);
    pass(SHOWN_AFTER_MS);
    scroll(donate, 0);
    scroll(donate, 1);
    pass(SHOWN_AFTER_MS);
    donate.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(donate);
    expect(counted.mock.calls.filter(([name]) => name.startsWith('donate'))).toEqual([['donate-view', undefined, 'landing'], ['donate-open', undefined, 'landing']]);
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
    const polish = renderOnPeek(<I18nProvider initialLocale="pl" initialMessages={await loadMessages('pl')}><LandingFooter /></I18nProvider>);
    expect(maker()).toHaveTextContent(/^Od twórcy X Horoscope, UnfollowMonkey i ScootRadar$/);
    expect(sites().map((link) => link.getAttribute('href'))).toEqual([
      'https://x-horoscope.com/pl/x', 'https://unfollow-monkey.com/pl', 'https://scootradar.com',
    ]);
    polish.unmount();

    // Chinese writes no space between the first two names: each is still a link of its own.
    renderOnPeek(<I18nProvider initialLocale="zh" initialMessages={await loadMessages('zh')}><LandingFooter /></I18nProvider>);
    expect(maker()).toHaveTextContent(/^由 X Horoscope、UnfollowMonkey 和 ScootRadar 的作者打造$/);
    expect(sites().map((link) => link.parentElement?.textContent)).toEqual(['X Horoscope、', 'UnfollowMonkey', 'ScootRadar']);
  });

  it('names no author, no documents and no app on a site whose settings set none, and links the code where it comes from', () => {
    const landing = render(<Landing onSignIn={onSignIn} />);
    expect(screen.queryByRole('link', { name: /iPhone/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Android app' })).not.toBeInTheDocument();
    expect(screen.getByText(/Peek notifies you when it matters, on your phone or in your browser\.$/)).toBeInTheDocument();
    expect(document.querySelector('.landing-apps')).toBeNull();
    expect(screen.queryByRole('link', { name: '@plhery on X' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View on GitHub' })).toHaveAttribute('href', UPSTREAM_SOURCE);
    // Nor a rating, reviews of an app that is not its own, or what only an operator's settings open.
    expect(questions()).toEqual(['Will I know when it moves?', 'When will it really arrive?', 'Following more than one?', 'Who’s behind Peek?']);
    expect(document.querySelector('.landing-review, .landing-stars, .landing-auto')).toBeNull();
    expect(screen.queryByRole('link', { name: 'About Peek AI' })).not.toBeInTheDocument();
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

  it('draws Peek AI’s sheets on the server on a day of its own, so the page it sends is the same every day', () => {
    vi.useFakeTimers({ now: new Date(2026, 2, 10, 9), toFake: ['Date'] });
    const sent = renderToString(<Landing onSignIn={onSignIn} />);
    expect(sent).toContain('Likely by 16:00');
    expect(sent).toContain('Wed 14');
    vi.setSystemTime(new Date(2026, 7, 30, 22));
    expect(renderToString(<Landing onSignIn={onSignIn} />)).toBe(sent);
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
    // The carrier names the day; the hour is Peek AI's.
    expect(showing('.landing-stack > div')).toBe('Out for deliverytoday·Peek AIlikely by 15:00');
    expect(document.querySelector('.landing-stack > [data-on] .peek-ai-phrase')).toHaveTextContent('Peek AIlikely by 15:00');
    expect(showing('.landing-ping')).toContain('New trainers · today');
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
    expect(card()).toHaveAttribute('data-paused');
    vi.restoreAllMocks();
  });

  it('keeps the live dot, the map’s pulse and Pip still while none of the card shows, and the list’s Pip and pulses while none of its picture does', () => {
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    const phone = document.querySelector<HTMLElement>('.landing-phone')!;
    expect(card()).toHaveAttribute('data-paused');
    expect(phone).toHaveAttribute('data-paused');
    // A sliver is enough for them, though the story waits for more of the card.
    scroll(card(), .1);
    expect(card()).not.toHaveAttribute('data-paused');
    scroll(phone, .1);
    expect(phone).not.toHaveAttribute('data-paused');
    scroll(card(), 0);
    expect(card()).toHaveAttribute('data-paused');
    expect(phone).not.toHaveAttribute('data-paused');
    scroll(phone, 0);
    expect(phone).toHaveAttribute('data-paused');
  });

  it('shows someone who asked for less motion the parcel on its last mile, and never moves', () => {
    motion(true);
    renderOnPeek(<Landing onSignIn={onSignIn} />);
    scroll(card(), 1);
    expect(journey()).toHaveAttribute('data-scan', '2');
    expect(showing('.landing-stack > div')).toBe('Out for deliverytoday·Peek AIlikely by 15:00');
    expect(showing('.landing-ping')).toContain('Out for delivery');
    pass(10 * SCAN_MS);
    expect(journey()).toHaveAttribute('data-scan', '2');
    expect(vi.getTimerCount()).toBe(0);
  });
});
