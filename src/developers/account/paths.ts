import { SHOP_ACCOUNT_PATH, SHOP_DOCS_PATH } from '../paths';

export const PARCELS_PATH = `${SHOP_ACCOUNT_PATH}/parcels`;
export const CALLBACKS_PATH = `${SHOP_ACCOUNT_PATH}/callbacks`;
export const PACKS_PATH = `${SHOP_ACCOUNT_PATH}/packs`;
export const HOW_TO_SEND = `${SHOP_DOCS_PATH}#send`;
export const HOW_TO_ANSWER = `${SHOP_DOCS_PATH}#missing`;

/** Where a shop writes to Peek. Only the page in the browser writes it: the network in front of the site rewrites an address it finds in a page's HTML. */
export const WRITE_TO = 'hello@peektracker.com';
export const writeTo = (subject: string) => `mailto:${WRITE_TO}?subject=${encodeURIComponent(subject)}`;
