import { useEffect } from 'react';
import type { ApiAuth } from '../lib/apiClient';
import { turnOnDeliveryEmail } from '../store/notificationPreferences';
import { useParcels } from '../store/ParcelsContext';
import type { ParcelRepo } from '../types';
import { sendKeptFiles } from './keptNotes';
import { offerAgain } from './parcel/deviceParcels';
import { keepPendingInDemo, keepPendingParcel, takeDoubtfulKeep } from './pending';

/**
 * Stands inside the deliveries of someone who just signed in: the parcel
 * they asked to keep as a visitor joins the account, and the list reloads
 * with it. Signing in for the delivery email switches it on with the parcel.
 * One asked for before another sign-in than theirs, "Bring these parcels too?"
 * asks about instead (BringAlong.tsx).
 */
export function KeepPendingParcel({ auth }: { auth: ApiAuth }) {
  const { retryLoad } = useParcels();
  useEffect(() => {
    const doubtful = takeDoubtfulKeep(auth.userId);
    if (doubtful) offerAgain(doubtful);
    void keepPendingParcel(auth, () => turnOnDeliveryEmail(auth)).then((outcome) => {
      if (outcome?.outcome === 'kept' || outcome?.outcome === 'already') void retryLoad();
    }).finally(() => {
      // The files of notes kept in the account go after them, those that waited since an earlier visit too.
      void sendKeptFiles(auth).then(({ sent }) => { if (sent) void retryLoad(); }, () => undefined);
    });
  }, [auth, retryLoad]);
  return null;
}

/** The demo's counterpart: entering the demo brings the parcel to keep into the demo deliveries. */
export function KeepPendingInDemo({ repo }: { repo: ParcelRepo }) {
  const { retryLoad } = useParcels();
  useEffect(() => {
    void keepPendingInDemo(repo).then((outcome) => {
      if (outcome?.outcome === 'kept') void retryLoad();
    });
  }, [repo, retryLoad]);
  return null;
}
