import { readWidgetPictureFile } from '../../../../src/lib/widgetPictures';
import { drawWidgetPicture } from '../../../../src/server/widgetPictures';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * A picture of the Windows widget (src/lib/widgetPictures.ts). A name under its current key never changes, so the
 * board, a browser and the edge keep it for good; one under an older key goes to its current name, and any other
 * name is not found.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }): Promise<Response> {
  const { file } = await params;
  const read = readWidgetPictureFile(file);
  if (!read) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  if (read.file !== file) {
    return new Response(null, { status: 302, headers: { Location: read.file, 'Cache-Control': 'public, max-age=3600' } });
  }
  const png = await drawWidgetPicture(read.picture);
  return new Response(png, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
