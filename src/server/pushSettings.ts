import 'server-only';

import webpush from 'web-push';
import { SettingError } from './settingError';

/** The Web Push, APNs and FCM settings, each value empty when unset. */
export interface PushSettings {
  web: { publicKey: string; privateKey: string; subject: string };
  apns: { teamId: string; keyId: string; privateKey: string; bundleId: string };
  fcm: { projectId: string; clientEmail: string; privateKey: string };
}

/**
 * Whether push services accept this subject: a mailto: address, or an https: URL other than localhost, which web-push
 * only warns about and Apple refuses.
 */
function sendsAs(subject: string): boolean {
  try {
    const url = new URL(subject);
    return url.protocol === 'mailto:' || (url.protocol === 'https:' && !/(?:^|\.)localhost$/i.test(url.hostname));
  } catch {
    return false;
  }
}

/** Reads the push settings, refusing a channel set in part or a Web Push sender push services refuse. */
export function pushSettings(env: NodeJS.ProcessEnv = process.env): PushSettings {
  const web = {
    publicKey: env.VAPID_PUBLIC_KEY?.trim() ?? '',
    privateKey: env.VAPID_PRIVATE_KEY?.trim() ?? '',
    // Push services ask who sends: the site itself, unless a contact is set.
    subject: env.VAPID_SUBJECT?.trim() || env.CANONICAL_ORIGIN?.trim() || '',
  };
  const apns = {
    teamId: env.APNS_TEAM_ID?.trim() ?? '',
    keyId: env.APNS_KEY_ID?.trim() ?? '',
    privateKey: env.APNS_PRIVATE_KEY?.trim() ?? '',
    bundleId: env.APNS_BUNDLE_ID?.trim() ?? '',
  };
  const fcm = {
    projectId: env.FCM_PROJECT_ID?.trim() ?? '',
    clientEmail: env.FCM_CLIENT_EMAIL?.trim() ?? '',
    privateKey: env.FCM_PRIVATE_KEY?.trim() ?? '',
  };
  if (Boolean(web.publicKey) !== Boolean(web.privateKey)) {
    throw new SettingError('VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be configured together');
  }
  if (web.publicKey && !web.subject) {
    throw new SettingError('VAPID_SUBJECT or CANONICAL_ORIGIN must name who sends Web Push');
  }
  // A site served over HTTP or on localhost names a contact instead.
  if (web.publicKey && !sendsAs(web.subject)) {
    throw new SettingError('VAPID_SUBJECT, or CANONICAL_ORIGIN when it is unset, must be a mailto: address or an https: URL other than localhost');
  }
  if (Object.values(apns).some(Boolean) && !Object.values(apns).every(Boolean)) {
    throw new SettingError('APNS_TEAM_ID, APNS_KEY_ID, APNS_PRIVATE_KEY and APNS_BUNDLE_ID are all required');
  }
  if (Object.values(fcm).some(Boolean) && !Object.values(fcm).every(Boolean)) {
    throw new SettingError('FCM_PROJECT_ID, FCM_CLIENT_EMAIL and FCM_PRIVATE_KEY are all required');
  }
  return { web, apns, fcm };
}

/** Refuses a VAPID key pair web-push cannot sign with, by signing once as it would. */
export function checkVapidKeys(web: PushSettings['web']): void {
  if (!web.publicKey || !web.privateKey) return;
  try {
    webpush.getVapidHeaders('https://push.example.test', web.subject, web.publicKey, web.privateKey, 'aes128gcm');
  } catch (error) {
    throw new SettingError('VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be a VAPID key pair in URL-safe base64', { cause: error });
  }
}
