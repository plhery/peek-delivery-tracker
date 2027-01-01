import type { Metadata } from 'next';
import { Frame } from '../../../src/developers/account/Frame';
import { PageWords } from '../../../src/PageWords';
import { siteName } from '../../../src/server/siteSettings';

/** A shop's own pages: signed in, never indexed, and never told to another site as a referrer. */
export function generateMetadata(): Metadata {
  return { title: { template: `%s, ${siteName()}`, default: `Overview, ${siteName()}` }, robots: { index: false, follow: false }, referrer: 'no-referrer' };
}

/** They share one frame, which keeps the sign-in and the shop from one tab to the next. They are in English, as the API is. */
export default function ShopAccountLayout({ children }: LayoutProps<'/developers/account'>) {
  return <PageWords locale="en"><Frame>{children}</Frame></PageWords>;
}
