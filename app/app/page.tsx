import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';
import { PhoneAppScreen } from '../../src/components/PhoneAppScreen';
import { guideAddresses } from '../../src/guides/guideAddresses';
import { translateMessage } from '../../src/lib/messages';
import { iPhoneAppDestination, namesIPhoneOrIPad, phoneAppSource } from '../../src/lib/phoneApp';
import { PageWords } from '../../src/PageWords';
import { appStoreHeldBack } from '../../src/server/appStoreRelease';
import { guidePagesOn } from '../../src/server/guideSettings';
import { messagesFor, requestLocale } from '../../src/server/requestLocale';
import { appStoreApp } from '../../src/server/siteSettings';

/** An address for the code to scan only: never indexed. */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await requestLocale();
  const messages = messagesFor(locale);
  return {
    title: `${translateMessage(locale, 'app.title', undefined, messages)} — ${translateMessage(locale, 'phoneApp.title', undefined, messages)}`,
    robots: { index: false, follow: false },
  };
}

/**
 * The landing's code to scan, for whoever the proxy did not send on to an app: a computer, or an iPad that says it is a
 * Mac. An iPhone or an iPad the proxy leaves here, while the site lists versions to hold back, goes on from here: to the
 * App Store, or to the home page while the App Store's live version is one of them. Not found on a site without an
 * iPhone app, which shows no such code.
 */
export default async function PhoneAppPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  await connection();
  const app = appStoreApp();
  if (!app) notFound();
  const source = phoneAppSource((await searchParams).utm_source);
  if (namesIPhoneOrIPad((await headers()).get('user-agent') ?? '')) redirect(iPhoneAppDestination(app, appStoreHeldBack(), source));
  const guides = guidePagesOn() ? { iphone: guideAddresses('iphone-app'), android: guideAddresses('android-app') } : undefined;
  return <PageWords locale={await requestLocale()}><PhoneAppScreen source={source} guides={guides} /></PageWords>;
}
