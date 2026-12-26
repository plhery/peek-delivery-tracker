import { downloadAccountExport } from '../../lib/account';
import { trackAction } from '../../lib/analytics';
import { fromShop } from '../../lib/shops';
import type { ApiParcelOrder } from '../../generated/apiContract';
import type { ParcelWithEvents } from '../../types';
import type { DeviceOrder } from '../deviceOrders';
import { deviceNoteFiles, deviceNoteFilesOf, loadDeviceNoteFiles, type DeviceNoteFile } from '../noteFiles';
import type { RecentParcel } from '../recents';
import { parcelLinkURL } from '../route';

export interface DeviceExport {
  exportedAt: string;
  mode: 'device';
  packages: Array<Omit<ParcelWithEvents, 'note' | 'files'> & { link: string; archivedAt?: string; note?: string; files?: ExportedFile[] }>;
  /** The orders waiting for a tracking number, as an account's file lists its own: its fields, without the id. */
  orders?: Array<Omit<ApiParcelOrder, 'id'>>;
}

/** A note's file as the export lists it: what it is, without its bytes. */
export interface ExportedFile { name: string; type: string; size: number; added: string }

/**
 * The parcels on this device as the apps write a guest's file: each as last shown, with its name, the shop it came
 * from (`fromShop`, as a parcel names it), its link, when it was archived, and its private note with its files' names,
 * then the orders still waiting for a number, each with its shop, the day it was ordered and its stage, under the
 * names an account's file gives them. The owner keys stay out: a file passed around would let anyone forget the
 * lookups or keep them. So does what the carrier tells of the recipient, which no link shows.
 */
export function deviceExport(
  recents: readonly RecentParcel[], now = new Date(), origin = window.location.origin, files: readonly DeviceNoteFile[] = [],
  orders: readonly DeviceOrder[] = [],
): DeviceExport {
  return {
    exportedAt: now.toISOString(),
    mode: 'device',
    packages: recents.map((recent) => {
      const kept = deviceNoteFilesOf(files, recent.id);
      const shop = fromShop(recent.shop);
      // A link's answer never carries a private note: the device's own is added after.
      const shown: Omit<ParcelWithEvents, 'note' | 'files'> = recent.snapshot.parcel;
      return {
        ...shown,
        // What the carrier tells of the recipient is for the parcel's page alone: the file leaves it out.
        receiverName: undefined, receiverAddress: undefined, signedBy: undefined, signedByRecipient: undefined,
        label: recent.name ?? recent.snapshot.parcel.label,
        ...(shop ? { fromShop: shop } : {}),
        link: parcelLinkURL(recent.id, origin),
        ...(recent.archivedAt ? { archivedAt: recent.archivedAt } : {}),
        ...(recent.note ? { note: recent.note } : {}),
        ...(kept.length ? { files: kept.map((file) => ({ name: file.name, type: file.type, size: file.size, added: file.created })) } : {}),
      };
    }),
    ...(orders.length ? { orders: orders.map(exportedOrder) } : {}),
  };
}

/** An order as an account's file writes it: what it does not know is left out. */
function exportedOrder(order: DeviceOrder): Omit<ApiParcelOrder, 'id'> {
  const shop = fromShop(order.shop);
  return {
    label: order.name, note: order.note ?? null, created_at: order.createdAt,
    ...(shop ? { from_shop: shop } : {}),
    ...(order.orderedOn ? { ordered_on: order.orderedOn } : {}),
    ...(order.stage ? { stage: order.stage, ...(order.stageAt ? { stage_at: order.stageAt } : {}) } : {}),
  };
}

export async function downloadDeviceExport(recents: readonly RecentParcel[], orders: readonly DeviceOrder[] = []): Promise<void> {
  await loadDeviceNoteFiles();
  downloadAccountExport(deviceExport(recents, new Date(), window.location.origin, deviceNoteFiles(), orders));
  trackAction('account-export', 'success');
}
