import {
  apiRoute,
  json,
  requireService,
  requireUser,
  requireUserClient,
} from '../../../../src/server/api';

import { withoutEventSources } from '../../../../src/server/eventPlaces';
import { friendsRPC, friendsSnapshot } from '../../../../src/server/friends';
import { inboundEmailConfigured, inboxAddress } from '../../../../src/server/inboundEmail/settings';
import { withExportedNote } from '../../../../src/server/parcelNotes';
import { accountOrders } from '../../../../src/server/parcelOrders';
import { accountShopWaits } from '../../../../src/server/shopWaits';
import { savedDeliveryPostcode } from '../../../../src/server/validation';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const GET = apiRoute(async (context) => {
  const user = requireUser(context);
  const client = requireUserClient(context);
  const snapshot = friendsSnapshot(await friendsRPC(client));
  const preferences = await client.getNotificationPreferences();
  const mailbox = await requireService(context).inboundMailbox(user.id);
  const assistants = await requireService(context).assistantGrants(user.id);
  const inboundEmail = inboundEmailConfigured();
  return json({
    exportedAt: new Date().toISOString(),
    // When its apps last read its parcels is the server's to read: the account's own token cannot.
    account: { id: user.id, email: user.email, lastOpenedAt: await requireService(context).accountLastOpened(user.id) },
    friends: { profile: snapshot.profile, connections: snapshot.friends.map(({ id, nickname }) => ({ id, nickname })) },
    // The delivery postcode saved in Settings, which Peek gives the account's parcels that ask for one.
    deliveryPostcode: savedDeliveryPostcode(preferences),
    // The choice about the delivery email, and each email that was sent: for which parcel, and when.
    deliveryEmails: {
      enabled: typeof preferences.email_on_delivery === 'boolean' ? preferences.email_on_delivery : null,
      sent: await client.listDeliveryEmails(),
    },
    // The address for adding parcels by email, and what its last email did; never an email itself.
    addByEmail: mailbox && (({ token, ...rest }) => ({ address: inboundEmail ? inboxAddress(inboundEmail, token) : token, ...rest }))(mailbox),
    // The assistants connected to the account and its personal tokens; their tokens are kept only as digests.
    assistants,
    // The two numbers an email named for one package, kept with the parcel that follows it.
    twinNumbers: await requireService(context).twinNumbers(user.id),
    // The shops the account waits for to ship. Their links, which open the order's page, stay on the server.
    shopWaits: await accountShopWaits(requireService(context), user.id),
    // The orders the account keeps without a tracking number yet, archived ones too, with their names and notes.
    orders: await accountOrders(requireService(context), user.id, { archived: true }),
    // Each parcel's private note, and its files' names, types, sizes and dates: their bytes are read in the app.
    packages: (await client.listPackages(true)).map((row) => withExportedNote(withoutEventSources(row))),
  }, 200, {
    'Content-Disposition': 'attachment; filename="peek-export.json"',
  });
}, { serviceRequired: true });
