// The catalog, which names any carrier of the device's parcels (carrierAnswers.ts).
import '../lib/carriers';
import { registerPageTools, type PageToolSource, type PageToolWords } from '../lib/pageTools';
import type { ParcelWithEvents } from '../types';
import { askAdd } from './askedAdd';
import { isParcelLinkId, maskedNumber } from './linkModel';
import { deviceListReadAt, refreshDeviceParcels } from './lookup/deviceList';
import { deviceRecents, type RecentParcel } from './recents';
import { closeParcelLink, openParcelLink, parcelLinkIdFromPath } from './route';

/**
 * A guest's parcels for the page's assistant functions (pageTools.ts): the lookups this browser keeps, which Peek's
 * server MCP can't reach. PeekRoot fetches this once the browser has WebMCP: it reads the carrier catalog, which the
 * landing starts without.
 */

/** A parcel of this device as the deliveries' list has it: by its link, under the name this device gave it. */
export function deviceParcel({ id, name, archivedAt, snapshot: { parcel, numberHint } }: RecentParcel): ParcelWithEvents {
  return {
    ...parcel,
    id,
    label: name ?? '',
    archivedAt,
    // A link that masks its number shows its ends, as the list does.
    trackingNumber: parcel.trackingNumber || (numberHint ? maskedNumber(numberHint) : ''),
  };
}

const deviceSource: PageToolSource = {
  demo: false,
  readAt: () => deviceListReadAt(deviceRecents()),
  reread: (signal) => refreshDeviceParcels(deviceRecents(), signal),
  parcels: () => deviceRecents().map(deviceParcel),
  isId: isParcelLinkId,
  open: (id) => openParcelLink(id),
  // The door's field is the guest's Add: a parcel's page over it closes, and the number waits there to be tracked.
  add: (text) => {
    askAdd(text);
    if (parcelLinkIdFromPath(window.location.pathname)) closeParcelLink();
  },
};

/** Gives the browser's agent the guest's parcels until `signal` aborts. */
export function registerDevicePageTools(words: PageToolWords, signal: AbortSignal): void {
  registerPageTools(() => deviceSource, words, signal);
}
