import type { Metadata } from 'next';
import { connection } from 'next/server';
import { ParcelClientApplication } from '../../src/ParcelClientApplication';
import { SAMPLE_LINK_ID } from '../../src/peek/sample';
import { emailConfigured } from '../../src/server/email/config';
import { sampleLinkMetadata } from '../../src/server/parcelLinkMetadata';
import { appGuideLinks } from '../../src/server/guideLinks';
import { requestLanguage } from '../../src/server/requestLocale';

/** The sample's preview: a parcel's picture, noted as made up. */
export async function generateMetadata(): Promise<Metadata> {
  return sampleLinkMetadata();
}

/** The sample parcel, for anyone: a made-up parcel on a parcel page, told by the browser alone. */
export default async function SamplePage() {
  await connection();
  const words = await requestLanguage();
  return <ParcelClientApplication parcelLinkId={SAMPLE_LINK_ID} deliveryEmails={emailConfigured()} {...words} initialGuides={appGuideLinks(words.initialLocale)} />;
}
