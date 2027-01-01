/** Where the code comes from: the source a site links when its own settings name no other (`SOURCE_URL`). */
export const UPSTREAM_SOURCE = 'https://github.com/plhery/peek-delivery-tracker';

/** How each carrier is read: the library the app and the tracking API ask carriers with. */
export const SCRAPER_SOURCE = 'https://github.com/plhery/universal-parcel-scraper';

/** The page on running the code on a server of one's own, assistants included, in the source at `source`. */
export function selfHostingGuide(source: string): string {
  return `${source}/blob/main/docs/DEPLOYMENT.md`;
}
