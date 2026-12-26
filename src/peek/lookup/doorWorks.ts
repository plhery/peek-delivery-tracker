import '../../cascade';
// What the front door reads the field and draws its answers with, the carrier catalog among it (`doorCode`): nothing but
// that fetch imports this file.
export { CarrierPickerSheet } from '../../components/CarrierPickerSheet';
export { shopLinkReader } from '../../components/shopLink/useShopLinkReading';
export { carrierChoiceSections, carrierChoiceTags, shapeCarrier, usedCarrierIds } from '../../lib/carrierPicker';
export { carrierInfo, formatTrackingNumber, isCatalogCarrier, normalizeTrackingNumber } from '../../lib/carriers';
export { deviceCountry, deviceRegion } from '../../lib/postcodeExample';
export { postcodeStore, rememberPostcode } from '../../lib/postcodeMemory';
export { LookupFeedback } from './LookupFeedback';
export { lookupStep, startsDeviceParcel, survey, unanswered } from './machine';
export { looksLikeNumber } from './reading';
