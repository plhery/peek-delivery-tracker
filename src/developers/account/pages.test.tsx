import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteProvider } from '../../SiteContext';
import { PEEK_SITE } from '../../test/site';
import type { Stage } from '../../types';
import type { ApiParcel, ListedParcel, RouteScan, Shop, ShopAccount, ShopCallbackSettings, ShopCallEntry, ShopKey, ShopParcelPage, TrialAnswer } from '../types';
import { Callbacks } from './Callbacks';
import { Frame } from './Frame';
import { Home } from './Home';
import { Packs } from './Packs';
import { ParcelPage } from './ParcelPage';
import { Parcels } from './Parcels';

const mocks = vi.hoisted(() => ({
  auth: {} as Record<string, unknown>,
  path: '/developers/account',
  replace: vi.fn(),
  screens: vi.fn(),
}));
vi.mock('../../auth/AuthContext', () => ({ AuthProvider: ({ children }: { children: ReactNode }) => children, useAuth: () => mocks.auth }));
vi.mock('next/navigation', async (original) => ({ ...await original<typeof import('next/navigation')>(), usePathname: () => mocks.path, useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('../../lib/analytics', async (original) => ({ ...await original<typeof import('../../lib/analytics')>(), trackScreen: mocks.screens, startAnalytics: vi.fn(async () => {}) }));

const USER = 'aaaaaaaa-0000-4000-8000-000000000001';
const TEST_KEY = 'peek_test_testtesttesttesttesttest';
const DAY = 86_400_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const ahead = (ms: number) => ago(-ms);

const testKey: ShopKey = { id: 'test', mode: 'test', hint: 'ABCD', key: TEST_KEY, createdAt: ago(DAY), lastUsedAt: null };
const liveKey = (id: string, hint: string): ShopKey => ({ id, mode: 'live', hint, key: null, createdAt: ago(DAY), lastUsedAt: null });
const free = { id: 'free', source: 'free' as const, parcels: 50, left: 50, priceCents: null, currency: null, createdAt: ago(DAY), expiresAt: ahead(300 * DAY), refundedAt: null };
const callback: ShopCallbackSettings = { url: 'https://shop.example/peek', answeredAt: ago(3_600_000), failingSince: null, nextTryAt: null, triesUntil: null, waiting: 0, oldSecretUntil: null };
const newShop: Shop = { left: 50, low: false, pace: null, keys: [testKey], live: false, callback: null, parcels: { following: 0, needs: 0, ended: 0 }, callsToday: { made: 0, failed: 0 }, packs: [free] };
const runningShop: Shop = { ...newShop, left: 412, live: true, keys: [liveKey('live', 'w7Pb'), testKey], callback, parcels: { following: 1, needs: 0, ended: 0 } };

function listed(parcel: Partial<ApiParcel>, more: Partial<ListedParcel> = {}): ListedParcel {
  return {
    carrierName: null, askedBy: null, ...more,
    parcel: {
      id: 'pcl_1', number: 'JD014600003RQ7TEST', reference: 'order-1042', label: null, status: 'pending', carrier: null, carriers: [], needs: [], expected: null, expected_from: null,
      pickup_point: null, pickup_until: null, scan: null, scans: [], ended: null, version: 1, test: false, created_at: ago(DAY), updated_at: ago(DAY), last_checked_at: ago(60_000), last_answer_at: null, ...parcel,
    },
  };
}
const call = (more: Partial<ShopCallEntry> = {}): ShopCallEntry => ({
  id: 'msg_1', parcelId: 'pcl_1', reference: 'order-1042', number: 'JD014600003RQ7TEST', type: 'parcel.updated', status: 'out_for_delivery', carrier: 'dhl', needs: [], text: 'Out for delivery', ended: null,
  state: 'answered', attempts: 1, createdAt: ago(60_000), triedAt: ago(60_000), nextTryAt: null, answer: 204, error: null, ms: 80, ...more,
});

/** Peek's side: what it holds, and what it was asked. A test changes it as the server would. */
let server: {
  account: ShopAccount;
  parcels: ListedParcel[];
  page: ShopParcelPage | null;
  calls: ShopCallEntry[];
  trial: TrialAnswer;
  recentSignIn: boolean;
  /** Answers in place of the rest, for one address. */
  refuses: Record<string, [number, object]>;
  asked: { what: string; body?: unknown }[];
};
const shopNow = () => server.account.shop!;
const change = (shop: Partial<Shop>) => { server.account = { ...server.account, shop: { ...shopNow(), ...shop } }; };
const asked = (what: string) => server.asked.filter((one) => one.what === what);

function answer(method: string, path: string, query: URLSearchParams, body: Record<string, unknown>): [number, object | null] {
  const what = `${method} ${path}`;
  if (server.refuses[what]) return server.refuses[what];
  if (what === 'GET ') return [200, server.account];
  if (what === 'POST ') { server.account = { ...server.account, shop: newShop }; return [200, server.account]; }
  if (what === 'POST /keys') {
    if (body.mode === 'live' && !server.recentSignIn) return [401, { error: 'Sign in again to make a live key.', code: 'recent_sign_in' }];
    const count = shopNow().keys.length;
    change({ keys: [...shopNow().keys, liveKey(`live-${count}`, 'NEW1')], live: true });
    return [200, { key: 'peek_live_shown_once_NEW1', made: shopNow().keys.at(-1)! }];
  }
  if (path.startsWith('/keys/')) { change({ keys: shopNow().keys.filter((key) => key.id !== path.slice(6)) }); return [204, null]; }
  if (what === 'PUT /callback') {
    change({ callback: body.url ? { ...callback, url: String(body.url), answeredAt: null } : null });
    return [200, { url: body.url, secret: body.url ? 'whsec_secret' : null }];
  }
  if (what === 'POST /callback/trial') {
    if (server.trial.ok) change({ callback: { ...shopNow().callback!, answeredAt: ago(0) } });
    return [200, server.trial];
  }
  if (path === '/callback/secret') return [200, { secret: method === 'POST' ? 'whsec_another' : 'whsec_secret', oldSecretUntil: null }];
  if (what === 'GET /parcels') {
    const search = query.get('search');
    return [200, { parcels: server.parcels.filter(({ parcel }) => (!search || parcel.number.includes(search)) && (query.get('filter') !== 'needs' || parcel.needs.length)), next: null }];
  }
  if (what === 'POST /parcels') {
    const sent = listed({ id: 'pcl_test', number: String(body.number), reference: String(body.reference ?? ''), test: true, last_checked_at: null });
    server.parcels = [sent];
    server.page = { ...sent, calls: [], route: [] };
    return [200, sent];
  }
  if (what.startsWith('GET /parcels/')) return server.page ? [200, server.page] : [404, { error: 'No such parcel.' }];
  if (what.startsWith('PATCH /parcels/')) return [200, server.parcels[0]!];
  if (what.startsWith('DELETE /parcels/')) return [204, null];
  if (what === 'GET /calls') return [200, { calls: query.get('unanswered') ? server.calls.filter((one) => one.state !== 'answered') : server.calls }];
  if (what === 'POST /calls') return [200, { again: 1 }];
  throw new Error(`Nobody answers ${what}`);
}

const scan = (status: Stage, text: string, name: string): RouteScan => ({ at: ago(60_000), status, text, place: { name, country: 'DE', precision: 'city', latitude: 53.55, longitude: 10 } });
/** The test parcel's story goes on, as far as `scans`. */
function journey(scans: RouteScan[], ended: ApiParcel['ended'] = null) {
  const last = scans.at(-1)!;
  const sent = listed({ id: 'pcl_test', number: 'PEEK-TEST-JOURNEY', test: true, carrier: 'dhl', status: last.status, ended });
  server.parcels = [sent];
  server.page = { ...sent, calls: [], route: scans };
}

const open = (page: ReactNode) => render(<SiteProvider site={PEEK_SITE}><Frame>{page}</Frame></SiteProvider>);
const button = (name: string | RegExp) => screen.findByRole('button', { name });
const user = () => userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTimeAsync(ms) });

let hidden = false;
const look = (away: boolean) => act(() => { hidden = away; document.dispatchEvent(new Event('visibilitychange')); });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  hidden = false;
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => (hidden ? 'hidden' : 'visible'));
  mocks.path = '/developers/account';
  mocks.replace.mockReset();
  mocks.screens.mockReset();
  mocks.auth = {
    status: 'authenticated', user: { id: USER, email: 'shop@shop.example' }, getAccessToken: async () => 'token', signal: new AbortController().signal, signOut: vi.fn(async () => {}),
    googleEnabled: false, appleEnabled: false, emailOtpEnabled: true, oidcName: null, sendCode: vi.fn(async () => {}), verifyCode: vi.fn(async () => { server.recentSignIn = true; }),
  };
  server = {
    account: { allowed: true, shop: runningShop, apiUrl: 'https://peek.example/v1', onSale: false },
    parcels: [], page: null, calls: [], trial: { ok: true, status: 200, ms: 214, error: null }, recentSignIn: true, refuses: {}, asked: [],
  };
  vi.stubGlobal('fetch', vi.fn(async (input: string, init: RequestInit) => {
    const url = new URL(input, 'https://peek.example');
    const path = url.pathname.replace('/api/developers', '');
    const body = init.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
    server.asked.push({ what: `${init.method} ${path}`, body });
    const [status, said] = answer(init.method!, path, url.searchParams, body);
    return said ? Response.json(said, { status }) : new Response(null, { status });
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('who gets in', () => {
  it('asks a visitor to sign in, and reads nothing before', async () => {
    mocks.auth = { ...mocks.auth, status: 'signed-out', user: null };
    open(<Home />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
    expect(server.asked).toEqual([]);
  });

  it('tells an account that isn’t invited how to write to Peek, and sets nothing up', async () => {
    server.account = { allowed: false, shop: null, apiUrl: 'https://peek.example/v1', onSale: false };
    open(<Home />);
    expect(await screen.findByRole('heading', { level: 1, name: 'It isn’t open yet' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'hello@peektracker.com' })).toHaveAttribute('href', expect.stringMatching(/^mailto:hello@peektracker\.com/));
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(asked('POST ')).toEqual([]);
    // Counted after the page is drawn.
    await waitFor(() => expect(mocks.screens.mock.calls).toEqual([['developers/account/closed', 'account']]));
  });

  it('sets up the shop of an account that may use the API the first time its pages open', async () => {
    server.account = { ...server.account, shop: null };
    open(<Home />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Set up your shop' })).toBeVisible();
    expect(asked('POST ')).toHaveLength(1);
    await waitFor(() => expect(mocks.screens).toHaveBeenCalledWith('developers/account/set-up', 'account'));
  });
});

describe('the set-up', () => {
  beforeEach(() => { server.account = { ...server.account, shop: newShop }; });

  it('goes from the test key to the live one, which shows once', async () => {
    const { click, type, clear } = user();
    const first = open(<Home />);
    // One line to paste, with the shop's own key and the API's own address.
    expect(await screen.findByRole('heading', { name: 'Send a test parcel' })).toBeVisible();
    const line = screen.getByLabelText('The command that sends a test parcel');
    expect(line).toHaveTextContent('curl https://peek.example/v1/parcels');
    expect(line).toHaveTextContent(`Authorization: Bearer ${TEST_KEY}`);
    expect(line).toHaveTextContent('"number": "PEEK-TEST-JOURNEY"');
    expect(screen.getByText('Peek is waiting for it')).toBeVisible();

    // The parcel arrives while one watches, sent from a terminal.
    journey([scan('in_transit', 'Collected from the shop', 'Hamburg')]);
    expect(await screen.findByRole('heading', { name: 'There it is' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Delivered' })).toBeDisabled();
    journey([scan('in_transit', 'Collected from the shop', 'Hamburg'), scan('in_transit', 'Cleared customs', 'Basel'), scan('out_for_delivery', 'With the courier', 'Zürich'), scan('delivered', 'Left in your letterbox', 'Zürich')], 'delivered');
    expect(await screen.findByText('Left in your letterbox, Zürich')).toBeVisible();
    await click(screen.getByRole('button', { name: 'Through customs' }));
    expect(screen.getByText('Cleared customs, Basel')).toBeVisible();
    await click(screen.getByRole('button', { name: 'Next' }));

    // Where Peek calls: a wrong address is told by what its server said.
    expect(screen.getByRole('heading', { name: 'Where should Peek call?' })).toHaveFocus();
    server.trial = { ok: false, status: 405, ms: 90, error: null };
    const address = screen.getByRole('textbox', { name: 'Callback address' });
    await type(address, 'https://shop.example/');
    await click(screen.getByRole('button', { name: 'Send a test' }));
    const wrong = await screen.findByRole('alert');
    expect(wrong).toHaveTextContent('Your server answered 405');
    expect(wrong).toHaveTextContent('it takes no POST at /.');
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
    server.trial = { ok: true, status: 200, ms: 214, error: null };
    await clear(address);
    await type(address, 'https://shop.example/peek');
    await click(screen.getByRole('button', { name: 'Send a test' }));
    expect(await screen.findByText('Your server answered 200')).toBeVisible();
    expect(await screen.findByText('whsec_secret')).toBeVisible();
    await click(screen.getByRole('button', { name: 'Next' }));

    // The live key, once.
    expect(screen.getByRole('heading', { name: 'Ready for real parcels?' })).toHaveFocus();
    await click(screen.getByRole('button', { name: 'Make a live key' }));
    expect(await screen.findByText('peek_live_shown_once_NEW1')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'Set up your shop' })).toBeVisible();
    await click(screen.getByRole('button', { name: 'I’ve copied it' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
    expect(screen.queryByText('peek_live_shown_once_NEW1')).not.toBeInTheDocument();
    first.unmount();
    open(<Home />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
    expect(screen.queryByText('peek_live_shown_once_NEW1')).not.toBeInTheDocument();
  });

  it('sends the test parcel itself when asked to', async () => {
    open(<Home />);
    await user().click(await button('Send it for me'));
    expect(asked('POST /parcels')[0]!.body).toMatchObject({ number: 'PEEK-TEST-JOURNEY' });
    expect(await screen.findByText('It’s on its way')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Send it for me' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Send a test parcel' })).toHaveFocus();
  });

  it('is taken up again where it was left, by this browser and by another', async () => {
    journey([scan('in_transit', 'Collected from the shop', 'Hamburg')], 'silent');
    const first = open(<Home />);
    await user().click(await button('Next'));
    expect(screen.getByRole('heading', { name: 'Where should Peek call?' })).toBeVisible();
    first.unmount();
    const second = open(<Home />);
    expect(await screen.findByRole('heading', { name: 'Where should Peek call?' })).toBeVisible();
    second.unmount();

    // Another browser has no note of its own, and goes on from what the shop has.
    window.localStorage.clear();
    change({ callback });
    open(<Home />);
    expect(await screen.findByRole('heading', { name: 'Where should Peek call?' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Callback address' })).toHaveValue('https://shop.example/peek');
  });

  it('goes on without a callback for a shop that asks Peek itself, and drops an address that never answered', async () => {
    change({ callback: { ...callback, answeredAt: null } });
    open(<Home />);
    await user().click(await button('I’d rather ask Peek myself'));
    expect(await screen.findByRole('heading', { name: 'Ready for real parcels?' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'You ask Peek, done' })).toBeVisible();
    expect(asked('PUT /callback').map(({ body }) => body)).toEqual([{ url: null }]);
  });

  it('can be left for the pages themselves', async () => {
    change({ callback });
    window.localStorage.setItem('sdt.web.shopSetUp.v1', JSON.stringify({ userId: USER, seen: true, calls: 'called' }));
    const first = open(<Home />);
    await user().click(await button('Look around first'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
    first.unmount();
    open(<Home />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
  });

  it('asks for the sign-in again before a live key when it is an old one, then goes on', async () => {
    const { click, type } = user();
    server.recentSignIn = false;
    window.localStorage.setItem('sdt.web.shopSetUp.v1', JSON.stringify({ userId: USER, seen: true, calls: 'asks' }));
    open(<Home />);
    await click(await button('Make a live key'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in again' })).toBeVisible();
    expect(mocks.auth.signOut).not.toHaveBeenCalled();
    await click(screen.getByRole('button', { name: 'Email me a code' }));
    await type(await screen.findByLabelText('Sign-in code'), '123456');
    await click(screen.getByRole('button', { name: 'Sign in again' }));
    expect(await screen.findByText('peek_live_shown_once_NEW1')).toBeVisible();
    expect(mocks.auth.verifyCode).toHaveBeenCalledWith('shop@shop.example', '123456');
    expect(asked('POST /keys')).toHaveLength(2);
  });

  it('comes back to where it was when the sign-in is given up', async () => {
    server.recentSignIn = false;
    window.localStorage.setItem('sdt.web.shopSetUp.v1', JSON.stringify({ userId: USER, seen: true, calls: 'asks' }));
    open(<Home />);
    await user().click(await button('Make a live key'));
    await user().click(await button('Cancel'));
    expect(await screen.findByRole('heading', { name: 'Ready for real parcels?' })).toBeVisible();
    expect(asked('POST /keys')).toHaveLength(1);
  });
});

describe('a parcel that needs a hand', () => {
  const needs = (need: ApiParcel['needs'][number], more: Partial<ListedParcel> = {}) => {
    server.parcels = [listed({ needs: [need], carriers: need === 'carrier' ? [] : ['gls-de'] }, more)];
    change({ parcels: { following: 1, needs: 1, ended: 0 } });
  };

  it('says who asks for a postcode, keeps the question open while it is refused, and sends it', async () => {
    const { click, type, clear } = user();
    needs('postcode', { askedBy: 'GLS' });
    open(<Home />);
    expect(await screen.findByRole('heading', { name: 'One parcel needs a hand' })).toBeVisible();
    await click(await button(/Postcode needed/));
    const dialog = screen.getByRole('dialog', { name: 'Where is order-1042 going?' });
    expect(dialog).toHaveTextContent('GLS only tells someone who knows the postcode.');
    const field = within(dialog).getByLabelText('Delivery postcode');
    expect(field).toHaveFocus();
    server.refuses['PATCH /parcels/pcl_1'] = [422, { error: 'A postcode has digits in it.', code: 'invalid_postcode', field: 'postcode' }];
    await type(field, 'abc');
    await click(within(dialog).getByRole('button', { name: 'Ask GLS' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('A postcode has digits in it.');
    server.refuses = {};
    await clear(field);
    await type(field, '8001');
    await click(within(dialog).getByRole('button', { name: 'Ask GLS' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(asked('PATCH /parcels/pcl_1').at(-1)!.body).toEqual({ postcode: '8001' });
  });

  it('asks for the last four digits of the recipient’s phone number', async () => {
    const { click, type } = user();
    needs('phone_last4', { askedBy: 'DPD Switzerland' });
    open(<Home />);
    await click(await button(/Phone digits needed/));
    const dialog = screen.getByRole('dialog', { name: 'Whose phone is on order-1042?' });
    expect(dialog).toHaveTextContent('DPD Switzerland only tells someone who knows the recipient’s phone number.');
    await type(within(dialog).getByLabelText('Last four digits'), '4512');
    await click(within(dialog).getByRole('button', { name: 'Ask DPD Switzerland' }));
    await waitFor(() => expect(asked('PATCH /parcels/pcl_1').at(-1)?.body).toEqual({ phone_last4: '4512' }));
  });

  it('asks which carrier has a number nobody knows, from every carrier Peek reads', async () => {
    // The picker lists thousands of carriers over a few frames: in real time, as its own tests.
    vi.useRealTimers();
    const { click, paste } = userEvent.setup();
    needs('carrier');
    open(<Home />);
    await click(await button(/Carrier needed/));
    const dialog = screen.getByRole('dialog', { name: 'Who has order-1042?' });
    expect(within(dialog).getByRole('button', { name: 'Ask the carrier' })).toBeDisabled();
    await click(within(dialog).getByRole('button', { name: /Choose it/ }));
    await click(await screen.findByRole('combobox', { name: 'Search carriers' }));
    await paste('chronopost');
    await click(await screen.findByRole('option', { name: 'Chronopost' }));
    await click(await button('Ask Chronopost'));
    await waitFor(() => expect(asked('PATCH /parcels/pcl_1').at(-1)?.body).toEqual({ carrier: 'chronopost' }));
  });
});

describe('replacing the live key', () => {
  it('makes a second one, shows it once, and both work until the old one is turned off', async () => {
    const { click } = user();
    open(<Home />);
    await click(await button('Replace the live key'));
    expect(screen.getByRole('dialog', { name: 'Replace the live key?' })).toHaveTextContent('Both work until you turn the old one off');
    await click(screen.getByRole('button', { name: 'Make the new key' }));
    const made = await screen.findByRole('dialog', { name: 'Your new live key' });
    expect(made).toHaveTextContent('peek_live_shown_once_NEW1');
    // A key that shows once stays until it is said to be copied.
    await user().keyboard('{Escape}');
    expect(made).toBeVisible();
    await click(screen.getByRole('button', { name: 'I’ve copied it' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.queryByText('peek_live_shown_once_NEW1')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Turn off the live key ending in NEW1' })).toBeVisible();
    await click(screen.getByRole('button', { name: 'Turn off the live key ending in w7Pb' }));
    await click(screen.getByRole('button', { name: 'Turn it off' }));
    expect(await button('Replace the live key')).toBeVisible();
    expect(asked('DELETE /keys/live')).toHaveLength(1);
  });

  it('turns a stolen key off at once', async () => {
    const { click } = user();
    open(<Home />);
    await click(await button('Replace the live key'));
    await click(screen.getByRole('button', { name: 'Someone has my key. Turn it off now' }));
    expect(await screen.findByRole('dialog', { name: 'That key is off' })).toBeVisible();
    expect(asked('DELETE /keys/live')).toHaveLength(1);
    expect(asked('POST /keys')).toEqual([]);
    await click(screen.getByRole('button', { name: 'Make the new key' }));
    expect(await screen.findByRole('dialog', { name: 'Your new live key' })).toBeVisible();
  });
});

describe('a server that gives no answer', () => {
  beforeEach(() => {
    change({ callback: { ...callback, failingSince: ago(3 * 3_600_000), nextTryAt: ahead(50 * 60_000), triesUntil: ahead(2 * DAY), waiting: 1 } });
    server.calls = [call({ state: 'waiting', attempts: 4, answer: 503, nextTryAt: ahead(50 * 60_000) })];
  });

  it('is told on the overview', async () => {
    open(<Home />);
    expect(await screen.findByText(/^No answer since /)).toBeVisible();
  });

  it('is told over the calls, which can be tried now, all or one', async () => {
    const { click } = user();
    mocks.path = '/developers/account/callbacks';
    open(<Callbacks />);
    expect(await screen.findByRole('heading', { name: /^Your server hasn’t answered since / })).toBeVisible();
    expect(screen.getByText(/^Peek tries again .+, and keeps trying until .+\.$/)).toBeVisible();
    await click(screen.getByRole('button', { name: 'Try now' }));
    await click(await button('Send the call about order-1042 again'));
    await waitFor(() => expect(asked('POST /calls').map(({ body }) => body)).toEqual([{}, { call: 'msg_1' }]));
  });
});

describe('the other tabs', () => {
  it('shows a shop without parcels how to send one, and takes one typed in', async () => {
    const { click, type } = user();
    mocks.path = '/developers/account/parcels';
    open(<Parcels />);
    expect(await screen.findByRole('heading', { name: 'No parcels yet' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'How to send one' })).toBeVisible();
    await click(screen.getByRole('button', { name: 'Type one in' }));
    await type(screen.getByLabelText('Tracking number'), 'PEEK-TEST-PICKUP');
    await click(screen.getByRole('button', { name: 'Follow it' }));
    expect(await screen.findByText('Test')).toBeVisible();
    expect(asked('POST /parcels')[0]!.body).toMatchObject({ number: 'PEEK-TEST-PICKUP' });
  });

  it('shows one parcel as its JSON, and stops following it once that is confirmed', async () => {
    const { click } = user();
    const one = listed({ status: 'out_for_delivery', carrier: 'dhl' }, { carrierName: 'DHL' });
    server.page = { ...one, calls: [call()], route: [] };
    mocks.path = '/developers/account/parcels/pcl_1';
    open(<ParcelPage id="pcl_1" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'order-1042' })).toBeVisible();
    await click(screen.getByRole('button', { name: 'The JSON' }));
    expect(screen.getByLabelText('The parcel as JSON')).toHaveTextContent('"number": "JD014600003RQ7TEST"');
    await click(screen.getByRole('button', { name: 'Stop following' }));
    expect(asked('DELETE /parcels/pcl_1')).toEqual([]);
    await click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Stop following' }));
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/developers/account/parcels'));
    expect(asked('DELETE /parcels/pcl_1')).toHaveLength(1);
    await waitFor(() => expect(mocks.screens).toHaveBeenCalledWith('developers/account/parcel', 'account'));
  });

  it('sells no pack before packs are on sale, and has a button for each from then on', async () => {
    mocks.path = '/developers/account/packs';
    const first = open(<Packs />);
    expect(await screen.findByRole('link', { name: 'hello@peektracker.com' })).toBeVisible();
    expect(screen.getByText(/^Packs go on sale soon\./)).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Buy/ })).not.toBeInTheDocument();
    first.unmount();
    server.account = { ...server.account, onSale: true };
    open(<Packs />);
    expect((await screen.findAllByRole('button', { name: /^Buy/ })).map(({ textContent }) => textContent)).toEqual(['Buy 500', 'Buy 2,000', 'Buy 10,000']);
  });
});

describe('a page kept up to date', () => {
  const reads = () => asked('GET /parcels').length;

  it('reads a list again while a test parcel is under way, and stops while the tab is hidden', async () => {
    mocks.path = '/developers/account/parcels';
    server.parcels = [listed({ test: true, status: 'in_transit', carrier: 'dhl' })];
    open(<Parcels />);
    expect(await screen.findByText('In transit')).toBeVisible();
    const before = reads();
    await act(() => vi.advanceTimersByTimeAsync(9_000));
    const moving = reads();
    expect(moving).toBeGreaterThan(before);

    look(true);
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(reads()).toBe(moving);

    // Looked at again, it reads at once. Once the parcel has ended, no more.
    server.parcels = [listed({ test: true, status: 'delivered', carrier: 'dhl', ended: 'delivered' })];
    look(false);
    expect(await screen.findByText('Delivered')).toBeVisible();
    const settled = reads();
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(reads()).toBe(settled);
  });

  it('asks nothing again where nothing moves', async () => {
    server.parcels = [listed({ status: 'in_transit', carrier: 'dhl' })];
    open(<Home />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
    await act(() => vi.advanceTimersByTimeAsync(1_000));
    const before = server.asked.length;
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(server.asked).toHaveLength(before);
  });
});
