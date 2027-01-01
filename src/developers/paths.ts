/** The addresses of the pages on the tracking API for shops (docs/SHOP_API.md). */
export const SHOP_API_PATH = '/developers';
export const SHOP_DOCS_PATH = `${SHOP_API_PATH}/docs`;
export const SHOP_CARRIERS_PATH = `${SHOP_API_PATH}/carriers`;
export const SHOP_ACCOUNT_PATH = `${SHOP_API_PATH}/account`;

/** Whether an address is one of these pages'. */
export function isShopApiPage(pathname: string): boolean {
  return pathname === SHOP_API_PATH || pathname.startsWith(`${SHOP_API_PATH}/`);
}
