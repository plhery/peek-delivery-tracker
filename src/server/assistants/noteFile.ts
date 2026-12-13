import 'server-only';

import type { ApiPackageFileType } from '../../generated/apiContract';
import { HttpError } from '../api';
import { fileSizeRefusal, fileTypeRefusal, packageFileName, sniffedFileType } from '../parcelFiles';
import { MAX_FILE_BYTES } from '../parcelNotes';
import { NonPublicAddressError } from '../publicAddress';
import { publicFetcher } from '../publicFetch';

/**
 * A photo or PDF an assistant adds to a parcel's note. ChatGPT hands a file the user gave in the chat as a download
 * link that lasts a few minutes (`openai/fileParams`); another assistant may give a public https link to one. Peek
 * downloads it as it fetches the links readers bring (publicFetch.ts): from the public internet only, at most 10 MB,
 * within 20 s. Its type is the one its first bytes show, whatever the link says; its name the one given, else the
 * link's last segment, cleaned as an upload's name is (`packageFileName`).
 */

const DOWNLOAD_TIMEOUT_MS = 20_000;
const fileFetch = publicFetcher(undefined, undefined, { mostBytes: MAX_FILE_BYTES });

export interface DownloadedFile {
  bytes: Uint8Array;
  type: ApiPackageFileType;
  name: string;
}

function linkName(url: URL): string {
  const last = url.pathname.split('/').filter(Boolean).pop() ?? '';
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

/** The file at `link`, or an HttpError that says why Peek can't keep it. */
export async function downloadedFile(link: string, name: string | undefined, fetcher: typeof fetch = fileFetch): Promise<DownloadedFile> {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    throw new HttpError(400, 'The file\'s link is not a web address');
  }
  if (url.protocol !== 'https:') throw new HttpError(400, 'Give the file as an https link');
  let response: Response;
  try {
    response = await fetcher(url, {
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
      headers: { accept: 'image/jpeg,image/png,image/webp,application/pdf' },
    });
  } catch (error) {
    if (error instanceof NonPublicAddressError) throw new HttpError(400, 'Peek downloads files from public links only', undefined, { cause: error });
    throw new HttpError(502, 'Peek could not download the file: try again', undefined, { cause: error });
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw new HttpError(502, `The file's link answered ${response.status}. A link to a file shared in the chat lasts a few `
      + 'minutes: give the file again');
  }
  if (Number(response.headers.get('content-length') ?? 0) > MAX_FILE_BYTES) {
    await response.body?.cancel().catch(() => undefined);
    throw fileSizeRefusal();
  }
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await response.arrayBuffer());
  } catch (error) {
    if (error instanceof RangeError) throw fileSizeRefusal(error);
    throw new HttpError(502, 'Peek could not download the file: try again', undefined, { cause: error });
  }
  if (bytes.byteLength > MAX_FILE_BYTES) throw fileSizeRefusal();
  const type = sniffedFileType(bytes);
  if (!type) throw fileTypeRefusal();
  return { bytes, type, name: packageFileName(encodeURIComponent(name?.trim() || linkName(url)), type)! };
}
