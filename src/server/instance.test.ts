import { generateKeyPairSync, type KeyObject } from 'node:crypto';
import { NextRequest } from 'next/server';
import webpush from 'web-push';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import contract from '../../contracts/openapi.json';
import { GET } from '../../app/api/public/instance/route';
import { INSTANCE_API_VERSION, instanceDescription } from './instance';
import { keepPeekAiModel } from './peekAi';
import {
  CompositePushNotificationService,
  FcmPushNotificationService,
  NativePushNotificationService,
  WebPushNotificationService,
} from './push';

const siteAuth = vi.hoisted(() => ({ siteAuthConfig: null as unknown }));
vi.mock('../auth/siteAuth', () => siteAuth);

const auth = {
  url: 'https://supabase.example',
  publishableKey: 'sb_publishable_example',
  googleEnabled: true,
  appleEnabled: false,
  emailOtpEnabled: true,
  oidc: { provider: 'custom:company' as const, name: 'Company' },
};
const vapid = webpush.generateVAPIDKeys();
const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;
const pem = (key: KeyObject) => key.export({ type: 'pkcs8', format: 'pem' }).toString();

const ask = (ip = '198.51.100.40') => GET(new NextRequest('https://peek.example/api/public/instance', {
  headers: { 'x-real-ip': ip },
}), { params: Promise.resolve({}) });

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://database.example');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'public-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
  vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
  for (const name of ['VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'VAPID_SUBJECT', 'APNS_TEAM_ID', 'APNS_KEY_ID',
    'APNS_PRIVATE_KEY', 'APNS_BUNDLE_ID', 'FCM_PROJECT_ID', 'FCM_CLIENT_EMAIL', 'FCM_PRIVATE_KEY', 'SITE_NAME']) {
    vi.stubEnv(name, '');
  }
  siteAuth.siteAuthConfig = null;
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it('tells an app the sign-in the page offers and the apps the server sends alerts to', () => {
  const apns = pem(generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey);
  const fcm = pem(generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey);
  const push = new CompositePushNotificationService(
    new WebPushNotificationService({} as never, vapid.publicKey, vapid.privateKey, 'mailto:peek@example.com'),
    new NativePushNotificationService({} as never, 'TEAM', 'KEY', apns, 'com.example.parcels'),
    null,
    null,
    new FcmPushNotificationService({} as never, 'parcels-example', 'sender@parcels-example.iam.gserviceaccount.com', fcm),
  );
  expect(instanceDescription(auth, push, env({ SITE_NAME: 'Parcels' }))).toEqual({
    apiVersion: INSTANCE_API_VERSION,
    name: 'Parcels',
    auth: {
      supabaseUrl: 'https://supabase.example',
      publishableKey: 'sb_publishable_example',
      email: true,
      google: true,
      apple: false,
      oidc: { provider: 'custom:company', name: 'Company' },
    },
    push: { vapidPublicKey: vapid.publicKey, apnsBundleId: 'com.example.parcels', fcmProjectId: 'parcels-example' },
    parcelFeedback: false,
    accountReminders: false,
    peekAi: false,
  });
  // Without OpenID Connect, and on a server with no sign-in and no alerts.
  expect(instanceDescription({ ...auth, oidc: undefined }, null, env({})).auth?.oidc).toBeNull();
  expect(instanceDescription(null, null, env({}))).toEqual({
    apiVersion: INSTANCE_API_VERSION,
    name: 'Parcel Tracker',
    auth: null,
    push: { vapidPublicKey: null, apnsBundleId: null, fcmProjectId: null },
    parcelFeedback: false,
    accountReminders: false,
    peekAi: false,
  });
});

it('tells an app whether a parcel asks if it got it right, and whether the invitation to an account comes back', () => {
  expect(instanceDescription(null, null, env({ PARCEL_FEEDBACK: 'on' }))).toMatchObject({ parcelFeedback: true, accountReminders: false });
  expect(instanceDescription(null, null, env({ ACCOUNT_REMINDERS: 'on' }))).toMatchObject({ parcelFeedback: false, accountReminders: true });
  expect(instanceDescription(null, null, env({ PARCEL_FEEDBACK: 'yes', ACCOUNT_REMINDERS: 'off' }))).toMatchObject({ parcelFeedback: false, accountReminders: false });
});

it('tells an app whether the server offers Peek AI: only while a model is loaded, or not known yet', async () => {
  // No model and no database to ask: none.
  expect(instanceDescription(null, null, env({})).peekAi).toBe(false);
  vi.useFakeTimers();
  const latestPeekAiModelVersion = vi.fn(() => new Promise<string | null>(() => undefined));
  const stop = keepPeekAiModel({ latestPeekAiModelVersion, peekAiModel: vi.fn() }, { every: 1000 });
  // Its database hasn't answered yet: the switches stay through a start.
  expect(instanceDescription(null, null, env({})).peekAi).toBe(true);
  latestPeekAiModelVersion.mockImplementation(() => Promise.resolve(null));
  await vi.advanceTimersByTimeAsync(1000);
  expect(instanceDescription(null, null, env({})).peekAi).toBe(false);
  stop();
  vi.useRealTimers();
});

it('answers without sign-in, with what the contract lists', async () => {
  siteAuth.siteAuthConfig = auth;
  vi.stubEnv('VAPID_PUBLIC_KEY', vapid.publicKey);
  vi.stubEnv('VAPID_PRIVATE_KEY', vapid.privateKey);
  vi.stubEnv('VAPID_SUBJECT', 'mailto:peek@example.com');
  const response = await ask();
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body).toMatchObject({ apiVersion: INSTANCE_API_VERSION, auth: { supabaseUrl: 'https://supabase.example', google: true },
    push: { vapidPublicKey: vapid.publicKey, apnsBundleId: null, fcmProjectId: null } });
  const schemas = contract.components.schemas;
  expect(Object.keys(body).sort()).toEqual(Object.keys(schemas.InstanceResponse.properties).sort());
  expect(Object.keys(body.auth).sort()).toEqual([...schemas.InstanceAuth.required].sort());
  expect(Object.keys(body.push).sort()).toEqual([...schemas.InstanceResponse.properties.push.required].sort());
  expect(contract.paths['/api/public/instance'].get.security).toEqual([]);
});

it('answers runtime sign-in settings on a generic image built without NEXT_PUBLIC_SUPABASE_URL', async () => {
  siteAuth.siteAuthConfig = null;
  vi.stubEnv('SUPABASE_URL', 'http://supabase.internal:8000');
  vi.stubEnv('SUPABASE_PUBLIC_URL', 'https://auth.example.com');
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_runtime_example');
  vi.stubEnv('AUTH_EMAIL_OTP_ENABLED', 'false');
  vi.stubEnv('AUTH_OIDC_PROVIDER', 'custom:authentik');
  vi.stubEnv('AUTH_OIDC_NAME', 'Authentik');
  const response = await ask('198.51.100.41');
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    auth: {
      supabaseUrl: 'https://auth.example.com',
      publishableKey: 'sb_runtime_example',
      email: false,
      google: false,
      apple: false,
      oidc: { provider: 'custom:authentik', name: 'Authentik' },
    },
  });
});

it('limits how often one network asks', async () => {
  const answers = [];
  for (let count = 0; count < 61; count += 1) answers.push((await ask('203.0.113.77')).status);
  expect(answers.slice(0, 60).every((status) => status === 200)).toBe(true);
  expect(answers[60]).toBe(429);
});
