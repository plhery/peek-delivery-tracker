import { analyticsConfiguration } from './src/server/analytics';
import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { assistantsPathLanguage } from './src/assistants/paths';
import { carrierDestination, namesNoCarrier } from './src/carriers/pageAddresses';
import { carrierPageLanguage, carrierPathLanguage } from './src/carriers/paths';
import { isShopApiPage } from './src/developers/paths';
import { guideIdDestination, namesNoGuide } from './src/guides/guideLookup';
import { guidePathLanguage } from './src/guides/paths';
import { APPEARANCE_BOOTSTRAP } from './src/lib/appearanceConfig';
import { CARRIER_HANDOFF_BOOTSTRAP } from './src/lib/carrierHandoffConfig';
import { DOOR_BOOTSTRAP } from './src/lib/doorWaitConfig';
import { isPageOnlyLanguage, LOCALE_COOKIE, PAGE_LANGUAGE_HEADER, pathLanguage } from './src/lib/locale';
import { MAIL_LINK_BOOTSTRAP } from './src/lib/mailLinkConfig';
import { PHONE_APP_PATH, phoneAppDestination, phoneAppSource } from './src/lib/phoneApp';
import { LEGAL_PAGE_PATHS } from './src/lib/site';
import { PREPAINT_BOOTSTRAP } from './src/peek/earlyRead';
import { TRACK_PATH, trackPathMeant, trackPathNumber } from './src/peek/trackAddress';
import { assistantsConfigured } from './src/server/assistants/settings';
import { guidePagesOn } from './src/server/guideSettings';
import { pageSupabaseOrigins } from './src/server/runtime';
import { shopApiMode } from './src/server/shopApi/settings';
import { legacyHostRedirect } from './src/server/siteHosts';
import { androidStoreApp, appStoreApp, appStoreHeldBackVersions, legalPagesOn } from './src/server/siteSettings';
import { webMcpOriginTrialToken } from './src/server/webMcp';

// The app and the static documents (the privacy notice, the terms, the help page and the accessibility page, where the
// site serves them) use this exact, fixed prepaint script.
const appearanceScriptHash = createHash('sha256').update(APPEARANCE_BOOTSTRAP).digest('base64');
// The app's second prepaint script: who is about to see the landing, and the first request of a parcel's address.
const prepaintScriptHash = createHash('sha256').update(PREPAINT_BOOTSTRAP).digest('base64');
// The script above a carrier's page's box, and a guide's number checker, until the page is live.
const carrierHandoffScriptHash = createHash('sha256').update(CARRIER_HANDOFF_BOOTSTRAP).digest('base64');
// The script behind the landing's field, which shows what such a box handed over, until the page is live too.
const doorScriptHash = createHash('sha256').update(DOOR_BOOTSTRAP).digest('base64');
// The static documents' own script: it writes their scrambled addresses back.
const mailLinkScriptHash = createHash('sha256').update(MAIL_LINK_BOOTSTRAP).digest('base64');

export function proxy(request: NextRequest) {
  // A page opened on a host the site has left continues at the same address on its new one.
  const moved = legacyHostRedirect({
    method: request.method,
    headers: request.headers,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
  });
  // Never stored: the answer depends on who asks, and a later change of hosts must take effect at once.
  if (moved) return NextResponse.redirect(moved, { status: 308, headers: { 'Cache-Control': 'private, no-store' } });

  // The apps name a guide by its id, which leads to its slug in the address's language.
  const pages = guidePagesOn();
  const guide = pages && guideIdDestination(request.nextUrl.pathname);
  if (guide) return NextResponse.redirect(new URL(guide, request.url), { status: 308 });
  // A carrier named by its id or another language's slug leads to its page in the address's language, else in English.
  const carrier = pages && carrierDestination(request.nextUrl.pathname);
  if (carrier) return NextResponse.redirect(new URL(carrier, request.url), { status: 308 });

  // The landing's code to scan sends a phone on to its own app; the page at `/app` is for anyone else. While the site
  // lists versions of the iPhone app to hold back (`APP_STORE_HELD_BACK`), the page answers an iPhone or an iPad too:
  // it alone knows which version the App Store has live. A site without an iPhone app has no such code, and the
  // address is its 404 page.
  const appStore = appStoreApp();
  if (request.nextUrl.pathname === PHONE_APP_PATH && appStore) {
    const source = phoneAppSource(request.nextUrl.searchParams.get('utm_source'));
    const iPhoneApp = appStoreHeldBackVersions().length === 0 ? appStore : null;
    const destination = phoneAppDestination({ appStore: iPhoneApp, android: androidStoreApp() }, request.headers.get('user-agent') ?? '', source);
    // Never stored either: the answer depends on the phone that asks.
    if (destination) {
      return NextResponse.redirect(new URL(destination, request.url), { status: 302, headers: { 'Cache-Control': 'private, no-store', Vary: 'User-Agent' } });
    }
  }

  // A number named in an address people and assistants guess, such as `/zh/track/<number>` or `/tracking/<number>`, is
  // answered as `/track/<number>` is.
  const track = trackPathMeant(request.nextUrl.pathname);
  if (track) return NextResponse.rewrite(new URL(`${track}${request.nextUrl.search}`, request.url));

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const isDevelopment = process.env.NODE_ENV === 'development';
  const analyticsOrigin = analyticsConfiguration()?.endpoint;
  const connectSources = [...(analyticsOrigin ? [new URL(analyticsOrigin).origin] : []), "'self'", ...pageSupabaseOrigins()].join(' ');
  const contentSecurityPolicy = `
    default-src 'self';
    base-uri 'none';
    connect-src ${connectSources};
    font-src 'self';
    form-action 'self';
    frame-src https://challenges.cloudflare.com;
    frame-ancestors 'none';
    img-src 'self' blob: data:;
    manifest-src 'self';
    object-src 'none';
    script-src 'self' 'nonce-${nonce}' 'sha256-${appearanceScriptHash}' 'sha256-${prepaintScriptHash}' 'sha256-${mailLinkScriptHash}' 'sha256-${carrierHandoffScriptHash}' 'sha256-${doorScriptHash}' 'strict-dynamic'${isDevelopment ? " 'unsafe-eval'" : ''};
    style-src 'self' 'unsafe-inline';
    style-src-attr 'unsafe-inline';
    style-src-elem 'self' ${isDevelopment ? "'unsafe-inline'" : `'nonce-${nonce}'`};
    worker-src 'self';
  `.replace(/\s{2,}/g, ' ').trim();

  // A language address such as `/de`, and a guides or carriers address such as `/de/guides/…` or `/carriers/…`
  // (English), is in its own language, whatever the browser prefers: the page is rendered as if that language had
  // been chosen, and so is the page on connecting an assistant (`/assistants`, `/de/assistants`). A carrier's page in a
  // language with pages alone, such as `/fi/carriers/…`, is in English around its text. Only the request the page
  // reads says so. The browser's own cookie is not written, and no other address reads anything a client could not
  // already choose.
  const { pathname } = request.nextUrl;
  const assistants = assistantsPathLanguage(pathname);
  // The pages on the API for shops are in English alone.
  const shops = isShopApiPage(pathname);
  const language = pathLanguage(pathname) ?? guidePathLanguage(pathname) ?? carrierPathLanguage(pathname) ?? assistants ?? (shops ? 'en' : null);
  if (language) request.cookies.set(LOCALE_COOKIE, language);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', contentSecurityPolicy);
  // An address below a language's guides that names none of them is the site's 404 page, written whole by the
  // server, and so is one below its carriers that names no carrier written in that language, every guides and
  // carriers address on a site that serves none (`GUIDE_PAGES`), the page on connecting an assistant where none
  // can connect, those on the API for shops where it is off, `/app` on a site without an iPhone app, `/track/<text>`
  // where the text is no number's, and the operator's documents on a site that serves none (`LEGAL_PAGES`).
  const missing = (pages ? namesNoGuide(pathname) || namesNoCarrier(pathname) : guidePathLanguage(pathname) !== null || carrierPageLanguage(pathname) !== null)
    || (assistants !== null && !assistantsConfigured())
    || (pathname === PHONE_APP_PATH && !appStore)
    || (shops && shopApiMode() === 'off')
    || (pathname.startsWith(`${TRACK_PATH}/`) && !trackPathNumber(pathname))
    || (LEGAL_PAGE_PATHS.includes(pathname) && !legalPagesOn());
  // A carrier's page in a language with pages alone declares its text's language for the whole document, and the
  // page learns which from here alone: a client's own header is never passed on.
  const written = carrierPageLanguage(pathname);
  requestHeaders.delete(PAGE_LANGUAGE_HEADER);
  if (isPageOnlyLanguage(written) && !missing) requestHeaders.set(PAGE_LANGUAGE_HEADER, written);
  const response = missing
    ? NextResponse.rewrite(new URL('/_not-found', request.url), { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', contentSecurityPolicy);
  response.headers.set('Cache-Control', 'private, no-store');
  // Chrome's origin trial for WebMCP, while the site has a token: an agent in the browser calls the page's assistant
  // functions (pageTools.ts).
  const originTrial = webMcpOriginTrialToken();
  if (originTrial) response.headers.set('Origin-Trial', originTrial);
  return response;
}

export const config = {
  matcher: [
    {
      // The example email is not a page of the app: it answers with a policy and a lifetime of its own.
      // Nor are the files written for crawlers and other sites' checks, which every host answers itself, the IndexNow key's among them.
      // Nor are the map's tiles, the trucks' liveries and the Windows widget's template and pictures, which are kept like
      // the scripts, nor the guides' pictures, nor what assistants call from their servers, nor the client documents Peek
      // reads back from its own address, nor what shops call from theirs (`/v1/`).
      source: '/((?!api|health|_next/static|_next/image|icons|widgets|atlas|liveries|guide-pictures|sw\\.js|push-sw\\.js|og(?:-[a-z]{2}(?:-[a-z]{2})?)?\\.png|favicon\\.ico|robots\\.txt|llms\\.txt|sitemap\\.xml|[0-9a-f]{32}\\.txt|\\.well-known/(?:apple-app-site-association|assetlinks\\.json|windows-app-web-link|oauth-|openai-apps-challenge|poppy\\.json)|mcp|v1/|oauth/(?:token|register|revoke|clients/)|email/example).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
    // A language address, the guides, the carriers' pages and the page on connecting an assistant are always answered
    // from here, a prefetch too: this is where the page learns its language.
    { source: '/:language(de|fr|it|es|pt|pt-br|pl|ru|zh|uk)' },
    { source: '/guides/:path*' },
    { source: '/:language(de|fr|it|es|pt|pl)/guides/:path*' },
    { source: '/carriers/:path*' },
    { source: '/:language(de|fr|it|es|pt|pt-br|pl|ru|zh|uk)/carriers/:path*' },
    { source: '/assistants' },
    { source: '/developers/:path*' },
    { source: '/:language(de|fr|it|es|pt|pt-br|pl|ru|zh|uk)/assistants' },
    // The languages with pages alone (`PAGE_ONLY_LANGUAGES`), written out: the matcher is read before the app runs.
    { source: '/:language(nl|sv|da|nb|fi|cs|sk|hu|ro|bg|el|hr|sl|lt|lv|et|sr)/carriers/:path*' },
  ],
};
