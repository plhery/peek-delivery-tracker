import passportData from '../../shared/passport.json';

/** The stamps' glyphs, by name. Its own module, so a seal draws without the passport's scan places. */
export const STAMP_GLYPHS: Record<string, string> = passportData.glyphs;
