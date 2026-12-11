/** Where the code comes from: the source a site links when its own settings name no other (`SOURCE_URL`). */
export const UPSTREAM_SOURCE = 'https://github.com/plhery/peek-delivery-tracker';

/** The page on running the code on a server of one's own, assistants included, in the source at `source`. */
export function selfHostingGuide(source: string): string {
  return `${source}/blob/main/docs/DEPLOYMENT.md`;
}
