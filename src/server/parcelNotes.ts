import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';
import type { ApiEmailNote, ApiPackageFile, ApiPackageFileType } from '../generated/apiContract';
import { isRecord, type JsonObject } from './types';

/**
 * A parcel's private note: its text and up to five photos or PDFs, read by its owner alone (migration
 * 20261125200000_parcel_notes). Only the owner's own reads embed it (`SupabaseUserClient`): the service role's reads,
 * and so links, passports, e-mails, notifications and previews, never select it. A file's bytes are served through
 * an address this server signs for its owner (`/api/files/{id}`), which stays the same for a quarter of an hour so
 * caches can keep it, and lasts until the next quarter has passed too.
 */

/**
 * What the owner's own reads embed beside a parcel's columns: the note's text, the files' details, and what the
 * emails said (migration 20261128190000_email_notes), which the owner's policy hides once removed.
 */
export const NOTE_EMBED = 'package_notes(body),package_files(id,name,content_type,size,width,height,created_at),package_email_notes(note)';
/**
 * What an assistant reads of a parcel's note: its text, the files' ids, names, types and sizes, and what the emails said, which the
 * service role reads whether removed or not, so `assistantNote` leaves a removed one out.
 */
export const ASSISTANT_NOTE_EMBED = 'package_notes(body),package_files(id,name,content_type,size,created_at),package_email_notes(note,removed)';

export const PACKAGE_FILE_TYPES: readonly ApiPackageFileType[] = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export const MAX_NOTE_LENGTH = 1_000;
export const MAX_FILE_BYTES = 10_485_760;
export const MAX_PARCEL_FILES = 5;
export const MAX_FILE_NAME_LENGTH = 120;

const QUARTER_HOUR_SECONDS = 900;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type FileVariant = 'full' | 'thumb';

/** The signing key, derived from the service-role key and kept apart from its other uses by a label. */
function signingKey(): Buffer | null {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
  return secret ? createHmac('sha256', secret).update('package-files-v1').digest() : null;
}

function signature(key: Buffer, fileId: string, ownerId: string, variant: FileVariant, expires: number): Buffer {
  return createHmac('sha256', key).update(`${fileId.toLowerCase()}.${ownerId.toLowerCase()}.${variant}.${expires}`).digest();
}

/** When an address made now expires, in Unix seconds: the next quarter hour's end, a quarter hour after it begins. */
export function fileAddressExpiry(now = Date.now()): number {
  return Math.ceil(now / 1_000 / QUARTER_HOUR_SECONDS) * QUARTER_HOUR_SECONDS + QUARTER_HOUR_SECONDS;
}

/** The address a file of `ownerId` is read at until `expires`; null without the service-role key to sign it. */
export function signedFileAddress(fileId: string, ownerId: string, variant: FileVariant, expires: number): string | null {
  const key = signingKey();
  if (!key) return null;
  const mac = signature(key, fileId, ownerId, variant, expires).toString('base64url');
  return `/api/files/${fileId.toLowerCase()}?v=${variant}&e=${expires}&s=${mac}`;
}

/** Whether this server signed the address for the file's owner and it has not expired. */
export function validFileSignature(
  fileId: string, ownerId: string, variant: FileVariant, expires: number, given: string, now = Date.now(),
): boolean {
  const key = signingKey();
  if (!key || !Number.isSafeInteger(expires) || expires * 1_000 <= now || !/^[A-Za-z0-9_-]{43}$/.test(given)) return false;
  const mac = Buffer.from(given, 'base64url');
  const expected = signature(key, fileId, ownerId, variant, expires);
  return mac.length === expected.length && timingSafeEqual(mac, expected);
}

function noteText(value: unknown): string | null {
  const stored = Array.isArray(value) ? value[0] : value;
  return isRecord(stored) && typeof stored.body === 'string' && stored.body.trim() ? stored.body : null;
}

function storedFiles(value: unknown): JsonObject[] {
  return (Array.isArray(value) ? value.filter(isRecord) : [])
    .filter((file) => typeof file.id === 'string' && PACKAGE_FILE_TYPES.includes(file.content_type as ApiPackageFileType))
    .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)) || String(a.id).localeCompare(String(b.id)));
}

function isoTime(value: unknown): string {
  const time = new Date(typeof value === 'string' ? value : 0);
  return Number.isFinite(time.getTime()) ? time.toISOString() : new Date(0).toISOString();
}

function positive(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null;
}

/** A stored file as its owner is served it, with addresses signed until `expires`; null when they cannot be signed. */
export function servedFile(file: JsonObject, ownerId: string, expires = fileAddressExpiry()): ApiPackageFile | null {
  const id = String(file.id);
  const type = file.content_type as ApiPackageFileType;
  const url = signedFileAddress(id, ownerId, 'full', expires);
  if (!url) return null;
  const width = positive(file.width);
  const height = positive(file.height);
  return {
    id,
    name: String(file.name ?? ''),
    content_type: type,
    size: positive(file.size) ?? 1,
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
    created_at: isoTime(file.created_at),
    url,
    thumbnail_url: type === 'application/pdf' ? null : signedFileAddress(id, ownerId, 'thumb', expires),
    expires_at: new Date(expires * 1_000).toISOString(),
  };
}

/**
 * A stored note from emails as the owner is served it: only what has a known shape, or null when nothing does. The day
 * an email expected the parcel goes once its carrier gives a day of its own, or it is delivered (`carrierSaid`).
 */
export function servedEmailNote(value: unknown, carrierSaid = false): ApiEmailNote | null {
  const stored = Array.isArray(value) ? value[0] : value;
  const note = isRecord(stored) && isRecord(stored.note) ? stored.note : null;
  if (!note) return null;
  const text = (field: unknown, most: number) => (typeof field === 'string' && field.trim() && field.length <= most ? field : null);
  const items = (Array.isArray(note.items) ? note.items.filter(isRecord) : []).slice(0, 8).flatMap((item) => {
    const name = text(item.name, 120);
    const quantity = positive(item.quantity);
    const variant = text(item.variant, 60);
    return name && quantity && quantity < 1000 ? [{ name, quantity, ...(variant ? { variant } : {}) }] : [];
  });
  const order = text(note.order, 40);
  const pickupCode = text(note.pickupCode, 20);
  const returnCode = text(note.returnCode, 20);
  const returnDays = positive(note.returnDays);
  const expectedDay = !carrierSaid && typeof note.expectedDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(note.expectedDay) ? note.expectedDay : null;
  const served: ApiEmailNote = {
    items,
    ...(order ? { order } : {}),
    ...(pickupCode ? { pickup_code: pickupCode } : {}),
    ...(returnDays && returnDays <= 365 ? { return_days: returnDays } : {}),
    ...(returnCode ? { return_code: returnCode } : {}),
    ...(expectedDay ? { expected_day: expectedDay } : {}),
  };
  // As the inbox keeps it (`saysSomething`): the days to return alone, or an order number alone, are no note.
  return items.length || served.pickup_code || served.return_code || served.expected_day || (served.order && served.return_days) ? served : null;
}

/**
 * The owner's parcel row with its note (`note`), files (`files`, oldest first) and what the emails said
 * (`email_note`) in place of the embedded rows, each left out when there is none. Without the owner's id (`ownerId`)
 * no address can be signed: the files are left out, the text kept.
 */
export function withOwnerNote(row: JsonObject, ownerId: string | null, now = Date.now()): JsonObject {
  if (!('package_notes' in row) && !('package_files' in row) && !('package_email_notes' in row)) return row;
  const { package_notes: storedNote, package_files: stored, package_email_notes: storedEmailNote, ...parcel } = row;
  const note = noteText(storedNote);
  const emailNote = servedEmailNote(storedEmailNote, Boolean(parcel.expected_delivery) || parcel.current_stage === 'delivered');
  const expires = fileAddressExpiry(now);
  const files = ownerId && UUID.test(ownerId)
    ? storedFiles(stored).flatMap((file) => servedFile(file, ownerId, expires) ?? [])
    : [];
  return { ...parcel, ...(note ? { note } : {}), ...(files.length ? { files } : {}), ...(emailNote ? { email_note: emailNote } : {}) };
}

/** A served parcel as the account export gives it: its note, and its files' names, types, sizes and dates, no addresses. */
export function withExportedNote(row: JsonObject): JsonObject {
  if (!Array.isArray(row.files)) return row;
  return {
    ...row,
    files: row.files.filter(isRecord).map((file) => ({
      name: file.name, content_type: file.content_type, size: file.size, created_at: file.created_at,
    })),
  };
}

/** What the emails said of a parcel as an assistant is told it: the owner's block, in the tools' camelCase. */
export interface AssistantEmailNote {
  items: Array<{ name: string; quantity: number; variant?: string }>;
  order?: string;
  pickupCode?: string;
  returnDays?: number;
  returnCode?: string;
}

/** What an assistant is told of a parcel's note, read with `ASSISTANT_NOTE_EMBED`. */
export interface AssistantNote {
  note: string | null;
  files: Array<{ id: string; name: string; type: ApiPackageFileType; size: number }>;
  emailNote: AssistantEmailNote | null;
}

function assistantEmailNote(value: unknown): AssistantEmailNote | null {
  const stored = Array.isArray(value) ? value[0] : value;
  // The owner's policy hides a removed block; the service role's read must too.
  // An assistant is told no expected day: the parcel's own date is the carrier's.
  const served = isRecord(stored) && stored.removed !== true ? servedEmailNote(stored, true) : null;
  if (!served) return null;
  return {
    items: served.items,
    ...(served.order ? { order: served.order } : {}),
    ...(served.pickup_code ? { pickupCode: served.pickup_code } : {}),
    ...(served.return_days ? { returnDays: served.return_days } : {}),
    ...(served.return_code ? { returnCode: served.return_code } : {}),
  };
}

export function assistantNote(row: JsonObject): AssistantNote {
  return {
    note: noteText(row.package_notes),
    files: (Array.isArray(row.package_files) ? row.package_files.filter(isRecord) : [])
      .filter((file) => typeof file.id === 'string' && typeof file.name === 'string'
        && PACKAGE_FILE_TYPES.includes(file.content_type as ApiPackageFileType))
      .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
      .map((file) => ({ id: String(file.id), name: String(file.name), type: file.content_type as ApiPackageFileType, size: Number(file.size) })),
    emailNote: assistantEmailNote(row.package_email_notes),
  };
}

/** Whether a row read with a note's embed has one: text (never blank once stored) or a file. */
export function hasNote(row: JsonObject): boolean {
  const note = Array.isArray(row.package_notes) ? row.package_notes[0] : row.package_notes;
  return isRecord(note) || (Array.isArray(row.package_files) && row.package_files.length > 0);
}
