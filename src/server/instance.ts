import 'server-only';

import type { AuthConfig } from '../auth/AuthContext';
import type { ApiInstanceResponse } from '../generated/apiContract';
import type { CompositePushNotificationService } from './push';
import { peekAiOffered } from './peekAi';
import { accountRemindersOn, parcelFeedbackOn, siteName } from './siteSettings';

/**
 * The version of the API this server speaks. Raise it when the apps start to rely on something an older server
 * lacks: an app set to another server refuses one whose version is lower than it needs.
 */
export const INSTANCE_API_VERSION = 1;

/**
 * What an app set to this server needs to know before it signs in or registers for alerts: where the server's
 * Supabase is, the sign-in methods its page offers, and which apps it can send alerts to; and how its pages ask: whether
 * a parcel's page asks if it got the parcel right, and whether the invitation to an account holds and comes back; and whether it
 * offers Peek AI, so an app on a server with no model hides its switches. All of it is public already:
 * the page carries the Supabase values and sign-in methods, `/api/push/config` the VAPID key, and the bundle ID and
 * Firebase project are in the apps themselves.
 */
export function instanceDescription(
  auth: AuthConfig | null,
  push: CompositePushNotificationService | null,
  env: NodeJS.ProcessEnv = process.env,
): ApiInstanceResponse {
  return {
    apiVersion: INSTANCE_API_VERSION,
    name: siteName(env),
    auth: auth && {
      supabaseUrl: auth.url,
      publishableKey: auth.publishableKey,
      email: auth.emailOtpEnabled,
      google: auth.googleEnabled,
      apple: auth.appleEnabled,
      oidc: auth.oidc ? { provider: auth.oidc.provider, name: auth.oidc.name } : null,
    },
    push: {
      vapidPublicKey: push?.web?.publicKey ?? null,
      apnsBundleId: push?.native?.bundleId ?? null,
      fcmProjectId: push?.fcm?.fcm.projectId ?? null,
    },
    parcelFeedback: parcelFeedbackOn(env),
    accountReminders: accountRemindersOn(env),
    peekAi: peekAiOffered(),
  };
}
