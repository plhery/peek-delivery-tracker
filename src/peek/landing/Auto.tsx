import { useRef, type ReactNode } from 'react';
import { assistantsPath } from '../../assistants/paths';
import { PlatformTruck } from '../../components/CarrierMark';
import { Icon } from '../../components/Icon';
import { PeekAiSparkle } from '../../components/PeekAiParts';
import { PeekMark } from '../../components/PeekMark';
import { useGuidePages } from '../../guides/GuidePagesContext';
import { useGuideHref } from '../../guides/GuideLinks';
import { useI18n, type MessageKey } from '../../i18n';
import type { LandingPart } from '../../lib/analytics';
import { androidAppLink } from '../../lib/androidTest';
import { appStoreLink } from '../../lib/appStore';
import { shopPlatformBrand } from '../../lib/carrierBrand';
import { SHOPS, type ShopId } from '../../lib/shops';
import type { StoreApp } from '../../lib/storeApps';
import { useAppStore, useSite } from '../../SiteContext';
import { landingCarrier, type LandingCarrierId } from './carriers';
import { followed, useShown } from './counts';
import { JOURNEY_CARRIER } from './journey';
import { STORE_APP_LABEL } from './storeApps';
import { useRise } from './useLive';

/** The section's name in the page's address: the hero's third pill leads here. */
export const AUTO_ID = 'landing-auto';

/** The fictional number the field above shows itself with. */
const NUMBER = '1234567899';
/** The parcels of the list below, as an assistant would tell of them: the soonest first. */
const ARRIVING: readonly { name: MessageKey; status: MessageKey; carrier: LandingCarrierId }[] = [
  { name: 'landing.parcel.lamp', status: 'landing.journey.tomorrow', carrier: 'gls-de' },
  { name: 'landing.parcel.vinyl', status: 'landing.journey.inTwoDays', carrier: 'ups' },
  { name: 'landing.parcel.gift', status: 'stage.customs', carrier: 'swiss-post' },
];

/**
 * A browser's window around a picture, so it reads as a screen: the bar with its tabs, the first of them open, then
 * the page. It reaches past the picture's foot, which cuts it.
 */
function Window({ tabs, children }: { tabs: readonly { name: string; icon?: ReactNode }[]; children: ReactNode }) {
  return <div className="landing-window">
    <div className="landing-window__bar">
      <span className="landing-window__dots"><i /><i /><i /></span>
      <ul className="landing-window__tabs">
        {tabs.map(({ name, icon }, index) => <li key={name} data-open={index === 0 || undefined}>{icon}<span>{name}</span></li>)}
      </ul>
    </div>
    <div className="landing-window__page">{children}</div>
  </div>;
}

/**
 * The journey's parcel again: its shipping email, forwarded, open in the reader's webmail, and the notification that
 * it was added, over the rest of the email.
 */
function MailPicture() {
  const { t, locale } = useI18n();
  const carrier = landingCarrier(JOURNEY_CARRIER, locale).name;
  const shop = t('landing.auto.mail.shop');
  const subject = t('landing.auto.mail.subject');
  const [before, after] = t('landing.auto.mail.text', { carrier }).split('{{number}}');
  return <Window tabs={[{ name: subject, icon: <Icon name="mail" /> }]}>
    <div className="landing-mail">
      <div className="landing-mail__head">
        <span className="landing-mail__avatar">{shop.charAt(0)}</span>
        <span><strong>{shop}</strong><small>{t('landing.auto.mail.forwarded')}</small></span>
      </div>
      <strong className="landing-mail__subject">{subject}</strong>
      <p>{before}<mark>{NUMBER}</mark>{after}</p>
      {/* What the shop ordered goes on with: a picture of the order and its lines, without words. */}
      <span className="landing-mail__rest"><i /><span><i /><i /></span></span>
      <div className="landing-note">
        <PeekMark size={34} />
        <span>
          <span><strong>{t('landing.auto.mail.added')}</strong><small>{t('landing.ping.now')}</small></span>
          <span>{shop} · {carrier}</span>
        </span>
      </div>
    </div>
  </Window>;
}

/** How many parcels the picture's first shop has in Peek, which the notification says Peek added. */
const FROM_FIRST_SHOP = 2;

/** A shop's row in Import from shops: its truck and its name in its colours, a line under it, and what ends the row. */
function ShopRow({ shop, detail, children }: { shop: ShopId; detail?: string; children: ReactNode }) {
  return <li style={shopPlatformBrand(shop).style}>
    <PlatformTruck platform={shop} />
    <span><b>{SHOPS[shop]}</b>{detail && <small>{detail}</small>}</span>
    {children}
  </li>;
}

/**
 * Import from shops in the app, on a phone: the site's shops, the first connected with its parcels in Peek and the
 * others to connect, and between them the notification that Peek added the first one's parcels.
 */
function ShopsPicture({ shops }: { shops: readonly ShopId[] }) {
  const { t } = useI18n();
  const [first, ...more] = shops;
  return <div className="landing-device">
    <div className="landing-device__screen">
      <strong className="landing-shops__title">{t('shopImport.title')}</strong>
      <span className="landing-shops__group">{t('shopImport.connected')}</span>
      <ul className="landing-shops__list">
        <ShopRow shop={first} detail={t('shopImport.rowInPeek', { count: FROM_FIRST_SHOP, age: t('time.justNow') })}><Icon name="chevron" /></ShopRow>
      </ul>
      <div className="landing-note">
        <PeekMark size={34} />
        <span>
          <span><strong>{t('shopImport.title')}</strong><small>{t('landing.ping.now')}</small></span>
          <span>{t('shopImport.addedLine.many', { count: FROM_FIRST_SHOP, shop: SHOPS[first] })}</span>
        </span>
      </div>
      {more.length > 0 && <>
        <span className="landing-shops__group">{t('shopImport.moreShops')}</span>
        <ul className="landing-shops__list">
          {more.map((shop) => <ShopRow key={shop} shop={shop}><span className="landing-shops__connect">{t('shopImport.connect')}</span></ShopRow>)}
        </ul>
      </>}
    </div>
  </div>;
}

/** The three assistants, each in a tab of the window. */
const ASSISTANTS = [{ name: 'Claude' }, { name: 'ChatGPT' }, { name: 'Gemini' }];

/** A question to an assistant, and what it answers from Peek. */
function ChatPicture() {
  const { t, locale } = useI18n();
  return <Window tabs={ASSISTANTS}>
    <div className="landing-chat">
      <div className="landing-chat__you">{t('landing.auto.chat.ask')}</div>
      <div className="landing-chat__it">
        <span className="landing-chat__tool"><PeekMark size={16} />{t('app.title')}</span>
        <p>{t('landing.auto.chat.answer')}</p>
        <ul>
          {ARRIVING.map(({ name, status, carrier }) => <li key={name}><b>{t(name)}</b><span>{t(status)} · {landingCarrier(carrier, locale).name}</span></li>)}
        </ul>
      </div>
    </div>
  </Window>;
}

/** A way's link: where it leads, its words, and the app it leads to where it leads to one, in a tab of its own. */
type WayLink = { href: string; label: string; app?: StoreApp };

/**
 * One way a parcel reaches the list by itself: the words first, under a drawing on a phone and over a picture of it on
 * a wide screen, or beside it where the card is `wide`. `part` is the name it is counted under.
 */
function Way({ part, picture, icon, title, body, links, wide }: {
  part: LandingPart; picture: ReactNode; icon: ReactNode; title: string; body: string; links: readonly WayLink[]; wide?: boolean;
}) {
  const card = useRef<HTMLElement>(null);
  const rise = useRise(card);
  useShown(card, part);
  return <article ref={card} className="landing-auto__card landing-rise" data-wide={wide || undefined} data-rise={rise}>
    <span className="landing-benefits__icon landing-auto__icon" aria-hidden="true">{icon}</span>
    <h3>{title}</h3>
    {/* A list of shops is the engine's own (Intl.ListFormat): a browser may write it differently from the server. */}
    <p suppressHydrationWarning>{body}</p>
    {links.length > 0 && <span className="landing-auto__links">
      {links.map(({ href, label, app }) => app
        ? <a key={app} href={href} target={href.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer" onClick={() => followed(part, app)}>{label}</a>
        : <a key={href} href={href} onClick={() => followed(part)}>{label}</a>)}
    </span>}
    {/* Nothing in the picture is pressed, and the words over it say what it shows. */}
    <div className="landing-auto__picture" aria-hidden="true">{picture}</div>
  </article>;
}

/** What the section says under its title, by the ways it shows: an email, an assistant, the shops. */
function intro(email: boolean, assistants: boolean, shops: boolean): MessageKey {
  if (shops) return email && assistants ? 'landing.auto.bodyAll' : email ? 'landing.auto.bodyShopsEmail' : assistants ? 'landing.auto.bodyShopsAssistant' : 'landing.auto.bodyShops';
  return email && assistants ? 'landing.auto.body' : email ? 'landing.auto.bodyEmail' : 'landing.auto.bodyAssistant';
}

/**
 * "Do I have to paste every number?": the ways a parcel reaches the list by itself. A forwarded shipping email and an
 * assistant, side by side, where the server offers them (`emailImport`, `assistants`), first, as the hero's pill on
 * assistants leads here; under them Import from shops, in the apps, across the section, where the apps import from a
 * shop and the site has an app (`shopImport`), as Add's Shops does. A site with none has no such section. The apps'
 * links are the same on every device, as the landing's card of apps: whoever reads here may hold the app on another.
 */
export function Auto() {
  const { t, locale, languageTag } = useI18n();
  const site = useSite();
  const { emailImport: email = false, assistants = false } = site;
  const appStore = useAppStore();
  const android = androidAppLink(site.android);
  const guides = useGuidePages();
  const href = useGuideHref('add-parcels-by-email');
  const apps: WayLink[] = [
    ...appStore ? [{ app: 'iphone' as const, href: appStoreLink(appStore, 'web-auto-shops') }] : [],
    ...android ? [{ app: 'android' as const, href: android }] : [],
    ...appStore ? [{ app: 'mac' as const, href: appStoreLink(appStore, 'web-auto-shops', true) }] : [],
  ].map((link) => ({ ...link, label: t(STORE_APP_LABEL[link.app]) }));
  const shops = apps.length > 0 ? site.shopImport ?? [] : [];
  if (!shops.length && !email && !assistants) return null;
  const guide = guides ? href : null;
  return <section id={AUTO_ID} tabIndex={-1} className="landing-section landing-auto" aria-labelledby="landing-auto-title">
    <div className="landing-auto__intro">
      <h2 id="landing-auto-title">{t('landing.auto.title')}</h2>
      <p>{t(intro(email, assistants, shops.length > 0))}</p>
    </div>
    <div className="landing-auto__ways">
      {(email || assistants) && <div className="landing-auto__cards" data-alone={!(email && assistants) || undefined}>
        {email && <Way part="auto-email" picture={<MailPicture />} icon={<Icon name="mail" />} title={t('landing.auto.email.title')}
          body={t('landing.auto.email.body')} links={guide ? [{ href: guide, label: t('landing.auto.email.more') }] : []} />}
        {assistants && <Way part="auto-assistant" picture={<ChatPicture />} icon={<PeekAiSparkle />} title={t('landing.auto.assistant.title')}
          body={t('landing.auto.assistant.body')} links={[{ href: assistantsPath(locale), label: t('landing.auto.assistant.more') }]} />}
      </div>}
      {shops.length > 0 && <Way part="auto-shops" wide picture={<ShopsPicture shops={shops} />} icon={<Icon name="storefront" />} title={t('landing.auto.shops.title')}
        body={t('landing.auto.shops.body', { shops: new Intl.ListFormat(languageTag, { type: 'disjunction' }).format(shops.map((shop) => SHOPS[shop])) })} links={apps} />}
    </div>
  </section>;
}
