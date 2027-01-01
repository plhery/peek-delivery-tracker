import 'server-only';

import { DateTime } from 'luxon';
import en from '../../../shared/locales/en.json';
import { emailSettings, undeliverableAddress, type EmailSettings } from '../email/config';
import { deliveryEmail } from '../email/deliveryEmails';
import { emailHtml, emailText, type EmailWords } from '../email/html';
import { openTransport, type EmailTransport } from '../email/transport';
import { captureOperationalError, logOperationalEvent } from '../observability';
import { privacyAddress, sourceUrl } from '../siteSettings';
import { SHOP_ACCOUNT_PATH } from '../../developers/paths';
import type { ShopApiStore, ShopWarnings } from './store';

/** What Peek writes to a shop: that its pack runs low, and that its server has not answered for a day. In English, as its pages are. */

/** What `left` is worth at the pace of the last days that had any, in words; null when they say nothing. */
export function paceWords(left: number, usage: readonly { registered: number }[]): string | null {
  const first = usage.findIndex((day) => day.registered > 0);
  if (first < 0 || left <= 0) return null;
  const days = usage.slice(first);
  const days_left = Math.floor(left / (days.reduce((sum, day) => sum + day.registered, 0) / days.length));
  if (days_left < 1) return 'less than a day';
  if (days_left === 1) return 'about a day';
  return days_left <= 60 ? `about ${days_left} days` : null;
}

interface ShopEmail { subject: string; title: string; sentence: string; more: string; button: string; path: string }

export function lowPackEmail(left: number, pace: string | null): ShopEmail {
  const parcels = `${left.toLocaleString('en-GB')} ${left === 1 ? 'parcel' : 'parcels'} left`;
  return {
    subject: `${parcels} in your pack`, title: parcels,
    sentence: pace ? `At your usual pace, that's ${pace}.` : 'Your pack is nearly used up.',
    more: 'At zero, new parcels are turned away. The ones on their way carry on.',
    button: 'See your packs', path: `${SHOP_ACCOUNT_PATH}/packs`,
  };
}

export function silentServerEmail(address: string, since: string): ShopEmail {
  const url = new URL(address);
  const at = DateTime.fromISO(since, { zone: 'utc' }).setLocale('en-GB').toFormat('cccc d LLLL \'at\' HH:mm');
  return {
    subject: 'Your server isn\'t answering Peek', title: 'Your server isn\'t answering',
    sentence: `Peek has been calling ${url.host}${url.pathname === '/' ? '' : url.pathname} since ${at} UTC without an answer.`,
    more: 'Peek tries each call again for three days. After that, you can send the last week again yourself.',
    button: 'See what\'s waiting', path: `${SHOP_ACCOUNT_PATH}/callbacks`,
  };
}

function words(email: ShopEmail, origin: string): EmailWords {
  const privacy = privacyAddress();
  const journeyUrl = new URL(email.path, origin).href;
  return {
    lang: 'en', subject: email.subject, brand: en['app.title'], tagline: 'Tracker API', title: email.title, shop: null, sentence: email.sentence,
    collectBy: email.more, place: null, cardAlt: null, button: email.button, footer: 'You get this because your shop follows its parcels with Peek.',
    footerOff: '', footerAlerts: '', privacy: en['auth.privacyLink'], source: 'GitHub', textJourney: `${email.button}: ${journeyUrl}`, textOff: '', journeyUrl,
    offUrl: journeyUrl, privacyUrl: privacy && new URL(privacy, origin).href, sourceUrl: sourceUrl(),
  };
}

/** Writes to the shops that are due a word. One that cannot be written to is left alone: its pages say the same. */
export async function sendShopWarnings(store: ShopApiStore, { settings = emailSettings(), open = openTransport, now = new Date() }: {
  settings?: EmailSettings | null; open?: (settings: EmailSettings) => EmailTransport; now?: Date;
} = {}): Promise<number> {
  const due: ShopWarnings = await store.warnings();
  if (!settings || (!due.low.length && !due.silent.length)) return 0;
  const emails: { kind: string; userId: string; email: ShopEmail }[] = due.silent.map((shop) => ({
    kind: 'silent', userId: shop.user_id, email: silentServerEmail(shop.callback_url, shop.callback_failing_since),
  }));
  for (const shop of due.low) {
    const usage = await store.usage(shop.id, new Date(now.getTime() - 14 * 86_400_000).toISOString().slice(0, 10));
    emails.push({ kind: 'low', userId: shop.user_id, email: lowPackEmail(shop.left, paceWords(shop.left, usage)) });
  }
  const transport = open(settings);
  let sent = 0;
  try {
    for (const { kind, userId, email } of emails) {
      try {
        const account = await store.service.getAuthAccount(userId);
        if (!account?.email || undeliverableAddress(settings, account.email, account.emailConfirmed === true)) continue;
        const said = words(email, settings.origin);
        await transport.send(deliveryEmail(account.email, { subject: said.subject, html: emailHtml(said), text: emailText(said), card: null } as Parameters<typeof deliveryEmail>[1], ''));
        sent += 1;
        logOperationalEvent('shop_api_email_sent', { kind });
      } catch (error) {
        captureOperationalError(error, { component: 'shop-api', operation: `email_${kind}` });
      }
    }
  } finally {
    transport.close();
  }
  return sent;
}
