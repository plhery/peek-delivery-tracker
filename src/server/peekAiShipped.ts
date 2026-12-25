import 'server-only';

import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * The Peek AI model that comes with the code (`models/peek-ai.json`), for a server whose database stores none: trained
 * as Peek's own is, on the parcels Peek's server has followed, but it holds a status code, a wording or a place only
 * when at least ten parcels of at least three different accounts or devices had it, and its counts only as round
 * figures. Null on a copy that took the file out. `outputFileTracingIncludes` in `next.config.ts` ships it: left to
 * find it here, the build would ship the whole project (`turbopackIgnore`).
 */
export async function shippedPeekAiModel(file = path.join(process.cwd(), 'models', 'peek-ai.json')): Promise<unknown> {
  try {
    return JSON.parse(await readFile(/* turbopackIgnore: true */ file, 'utf8')) as unknown;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}
