import type { Metadata } from 'next';
import { connection } from 'next/server';
import { ParcelClientApplication } from '../../../src/ParcelClientApplication';
import { emailConfigured } from '../../../src/server/email/config';
import { openedCard } from '../../../src/server/openedParcel';
import { parcelLinkMetadata } from '../../../src/server/parcelLinkMetadata';
import { isParcelLinkId } from '../../../src/server/publicParcels';
import { appGuideLinks } from '../../../src/server/guideLinks';
import { requestLanguage } from '../../../src/server/requestLocale';

/** The link's preview: its status and carrier, read as a viewer and without opening the link. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return parcelLinkMetadata((await params).id);
}

/**
 * A parcel's own page. The server sends the parcel's card with it to a browser
 * that opens it, as someone holding only the link sees it (`openedCard`), and
 * the same page for every other address: only the preview above then says what
 * a link shows. The parcel itself is read by the browser, from the API.
 */
export default async function ParcelLinkPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const words = await requestLanguage();
  // A malformed id is not echoed into the page; the browser reads its own address and shows the link as unavailable.
  const card = await openedCard(id, words.initialLocale);
  return <ParcelClientApplication sentCard={card} parcelLinkId={isParcelLinkId(id) ? id : 'unavailable'} deliveryEmails={emailConfigured()} {...words} initialGuides={appGuideLinks(words.initialLocale)} />;
}
