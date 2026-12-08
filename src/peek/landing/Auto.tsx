import { useRef, type ReactNode } from 'react';
import { assistantsPath } from '../../assistants/paths';
import { Icon } from '../../components/Icon';
import { PeekAiSparkle } from '../../components/PeekAiParts';
import { PeekMark } from '../../components/PeekMark';
import { useGuidePages } from '../../guides/GuidePagesContext';
import { useGuideHref } from '../../guides/GuideLinks';
import { useI18n, type MessageKey } from '../../i18n';
import type { LandingPart } from '../../lib/analytics';
import { useSite } from '../../SiteContext';
import { landingCarrier, type LandingCarrierId } from './carriers';
import { followed, useShown } from './counts';
import { JOURNEY_CARRIER } from './journey';
import { useRise } from './useLive';
import './Auto.css';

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

/**
 * One way a parcel reaches the list by itself: the words first, under a drawing on a phone and over a picture of it on
 * a wide screen. `part` is the name it is counted under.
 */
function Way({ part, picture, icon, title, tag, body, link }: {
  part: LandingPart; picture: ReactNode; icon: ReactNode; title: string; tag: string; body: string; link: { href: string; label: string } | null;
}) {
  const card = useRef<HTMLElement>(null);
  const rise = useRise(card);
  useShown(card, part);
  return <article ref={card} className="landing-auto__card landing-rise" data-rise={rise}>
    <span className="landing-benefits__icon landing-auto__icon" aria-hidden="true">{icon}</span>
    <h3>{title}<em className="landing-beta">{tag}</em></h3>
    <p>{body}</p>
    {link && <a href={link.href} onClick={() => followed(part)}>{link.label}</a>}
    {/* Nothing in the picture is pressed, and the words over it say what it shows. */}
    <div className="landing-auto__picture" aria-hidden="true">{picture}</div>
  </article>;
}

/**
 * "Do I have to paste every number?": the two ways a parcel reaches the list by itself, a forwarded shipping email and
 * an assistant. Each shows only where every account may use it (`emailImportForAll`, `assistantsForAll`); a site with
 * neither has no such section.
 */
export function Auto() {
  const { t, locale } = useI18n();
  const { emailImportForAll: email = false, assistantsForAll: assistants = false } = useSite();
  const guides = useGuidePages();
  const href = useGuideHref('add-parcels-by-email');
  if (!email && !assistants) return null;
  const guide = guides ? href : null;
  return <section id={AUTO_ID} tabIndex={-1} className="landing-section landing-auto" aria-labelledby="landing-auto-title">
    <div className="landing-auto__intro">
      <h2 id="landing-auto-title">{t('landing.auto.title')}</h2>
      <p>{t(email && assistants ? 'landing.auto.body' : email ? 'landing.auto.bodyEmail' : 'landing.auto.bodyAssistant')}</p>
    </div>
    <div className="landing-auto__cards" data-alone={!(email && assistants) || undefined}>
      {email && <Way part="auto-email" picture={<MailPicture />} icon={<Icon name="mail" />} title={t('landing.auto.email.title')} tag={t('inbox.experimental')}
        body={t('landing.auto.email.body')} link={guide ? { href: guide, label: t('landing.auto.email.more') } : null} />}
      {assistants && <Way part="auto-assistant" picture={<ChatPicture />} icon={<PeekAiSparkle />} title={t('landing.auto.assistant.title')} tag={t('assistants.experimental')}
        body={t('landing.auto.assistant.body')} link={{ href: assistantsPath(locale), label: t('landing.auto.assistant.more') }} />}
    </div>
  </section>;
}
