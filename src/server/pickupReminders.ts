import 'server-only';
import { DateTime, IANAZone } from 'luxon';
import type { DeliveryEmailService } from './email/deliveryEmails';
import { logOperationalEvent } from './observability';
import { pickupReminderNotification, type PushSummary } from './push';
import { QueuedPushService, QueuedPushWorker, type PushTransports } from './queuedPush';
import type { PickupReminderReader } from './supabase';
import { deliveryClock, isTrackingSyncDue } from './trackingSync';
import type { JsonObject } from './types';

/** The hour a reader is reminded at, the day before the last one, on their clock, and the hour it is too late to be. */
const REMIND_AT = 10;
const REMIND_UNTIL = 20;
/** A parcel's carrier is asked again from this long before the reminder, */
const ASK_AHEAD_MS = 30 * 60_000;
/** its answer that the parcel still waits holds this long, */
const ANSWER_HOLDS_MS = 45 * 60_000;
/** and one that gave none is asked again after this long. */
const ASK_AGAIN_MS = 30 * 60_000;

/**
 * Whether the reminder goes out by email too. While it does not, an account that would get one gets nothing, and is
 * still kept as due one (`metrics.last_days_to_collect`, `email_unsent`): none of those is sent once it does.
 */
const REMINDS_BY_EMAIL: boolean = false;

/** When a reader is reminded of a parcel's last day to collect. Times in ms. */
export interface ReminderTimes {
  /** When its carrier may be asked again, when the reminder is due, and when it is too late to be queued. */
  askFrom: number;
  from: number;
  until: number;
  /** When the last day begins, and the reminder is over. */
  lastDayBegins: number;
}

/**
 * When to remind a reader of `lastDay` on the clock of `zone`, or null for one with nothing to be reminded of: the
 * parcel reached its pickup point with a day or less to collect it, or the reader began to follow it once the reminder
 * was due, and has just read its last day.
 */
export function reminderTimes(reader: Pick<PickupReminderReader, 'lastDay' | 'joinedAt' | 'readyAt'>, zone: string | DateTime['zone']): ReminderTimes | null {
  const last = DateTime.fromISO(reader.lastDay, { zone }).startOf('day');
  if (!last.isValid) return null;
  const before = last.minus({ days: 1 });
  const from = before.set({ hour: REMIND_AT }).toMillis();
  if (reader.readyAt !== null && reader.readyAt >= before.toMillis()) return null;
  if (reader.joinedAt !== null && reader.joinedAt >= from) return null;
  return { askFrom: from - ASK_AHEAD_MS, from, until: before.set({ hour: REMIND_UNTIL }).toMillis(), lastDayBegins: last.toMillis() };
}

/**
 * "Last day to collect is tomorrow": one reminder per parcel and reader, at 10:00 the day before on the reader's clock,
 * or the delivery's for a reader who sent none. An account that gets its pickups as notifications gets a notification,
 * else an email when it asked for the emails about its parcels; a parcel link's alert gets a notification
 * (`pickup_reminder_channel`, `link_alert_reminds`).
 *
 * The parcel's carrier is asked again just before, and only its own answer that the parcel still waits, less than 45
 * minutes old, sends the reminder: a parcel collected since, or whose carrier does not answer, gives none. One that
 * answers again by 20:00 still does. The database keeps who was reminded, so nobody is told twice, whatever the last
 * day becomes.
 */
export class PickupReminderService extends QueuedPushService {
  /** The emails about parcels, or null for a server that sends none. */
  emails: Pick<DeliveryEmailService, 'remind'> | null = null;
  remindsByEmail = REMINDS_BY_EMAIL;
  /** Starts the checks just queued. */
  wakeSync: () => void = () => undefined;
  now: () => number = Date.now;

  protected claim({ web, native, fcm, unifiedpush, inbox }: PushTransports) {
    return this.client.claimPickupReminderPush(web, native, fcm, unifiedpush, inbox);
  }
  protected finish(id: string, lease: string, success: boolean) { return this.client.finishPickupReminderPush(id, lease, success); }
  protected notification(row: JsonObject) { return pickupReminderNotification(row, this.now()); }

  /** Queues the reminders due now, then sends those queued: a part that fails leaves the others to do their work. */
  override async dispatch(): Promise<PushSummary> {
    const [queued] = await Promise.allSettled([this.queueDue()]);
    const [sent, emailed] = await Promise.allSettled([super.dispatch(), this.remindsByEmail ? this.emails?.remind() : undefined]);
    for (const part of [queued, sent, emailed]) if (part.status === 'rejected') throw part.reason;
    return (sent as PromiseFulfilledResult<PushSummary>).value;
  }

  private async queueDue(): Promise<void> {
    const now = this.now();
    const counts = { push: 0, email: 0, asked: 0 };
    const parcels = new Map<string, Promise<JsonObject | null>>();
    const parcel = (id: string) => {
      const known = parcels.get(id) ?? this.client.getPackage(id);
      parcels.set(id, known);
      return known;
    };
    const asked = new Set<string>();
    const failures: unknown[] = [];
    for (const reader of await this.client.pickupReminderReaders(this.emails !== null)) {
      try {
        const zone = reader.timezone && IANAZone.isValidZone(reader.timezone) ? reader.timezone : null;
        const row = zone ? null : await parcel(reader.packageId);
        if (!zone && !row) continue;
        const times = reminderTimes(reader, zone ?? deliveryClock(row!));
        if (!times || now < times.askFrom || now >= times.until) continue;
        if (reader.answeredAt !== null && reader.answeredAt >= now - ANSWER_HOLDS_MS) {
          if (now < times.from) continue;
          const channel = await this.client.queuePickupReminder(reader, new Date(times.lastDayBegins), this.emails !== null);
          if (channel) counts[channel] += 1;
          continue;
        }
        if (asked.has(reader.packageId) || (reader.askedAt !== null && reader.askedAt > now - ASK_AGAIN_MS)) continue;
        // A carrier whose own limit, or a failure, puts its next check off is not asked sooner for a reminder.
        const checked = await parcel(reader.packageId);
        if (!checked || !isTrackingSyncDue(checked, new Date(now))) continue;
        asked.add(reader.packageId);
        const { queued } = await this.client.enqueueSyncJob({ userId: reader.userId, packageId: reader.packageId, reason: 'reminder' });
        if (queued) counts.asked += 1;
      } catch (error) {
        failures.push(error);
      }
    }
    if (counts.asked) this.wakeSync();
    if (counts.push || counts.email || counts.asked) logOperationalEvent('pickup_reminders_queued', counts);
    if (failures.length) throw failures[0];
  }
}

/** Looks every minute for a parcel to remind someone of. */
export class PickupReminderWorker extends QueuedPushWorker {
  constructor(service: Pick<QueuedPushService, 'dispatch'>) { super(service, 'pickup-reminders', 'pickup_reminder_failed', 60_000); }
}
