// What opens over the deliveries or beside them: a parcel's page, the sheet that adds one, an order's page, the
// passport and friends. The deliveries draw without this file and fetch it once they have (`accountScreensCode`).
import * as pages from 'universal-parcel-scraper/pages';
import { everyCarrierPages } from './lib/carrierPagesCode';

export { AddParcelSheet } from './components/AddParcelSheet';
export { Friends } from './components/Friends';
export { OrderPage } from './components/orders/OrderPage';
export { ParcelDetail } from './components/ParcelDetail';
export { Passport } from './components/Passport';

// Any of the deliveries may open here, with links to its carrier's own pages.
everyCarrierPages.provide(pages);
