import { useI18n } from '../i18n';
import { peekAiStrip, peekAiStripSpoken, type PeekAiWording } from '../lib/peekAi';
import type { PeekAi } from '../types';

// Peek AI's drawings and its strip of days: what the landing shows of it, in a module of its own that needs no carrier catalog.

/** Peek AI's sparkle. */
export function PeekAiSparkle() {
  return <svg className="peek-ai-sparkle" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M10 2.5c.5 4.6 2.4 6.5 7 7-4.6.5-6.5 2.4-7 7-.5-4.6-2.4-6.5-7-7 4.6-.5 6.5-2.4 7-7Zm8.5 11c.3 2.3 1.2 3.2 3.5 3.5-2.3.3-3.2 1.2-3.5 3.5-.3-2.3-1.2-3.2-3.5-3.5 2.3-.3 3.2-1.2 3.5-3.5Z" />
  </svg>;
}

/** "✦ Peek AI" in a pill a shade darker than what it sits on, then its words: Peek's, never the carrier's. */
export function PeekAiPhrase({ words, className = '' }: { words: string; className?: string }) {
  const { t } = useI18n();
  return <span className={`peek-ai-phrase ${className}`}>
    <span className="peek-ai-sig"><PeekAiSparkle />{t('peekAi.name')}</span>
    <span className="peek-ai-phrase__words">{words}</span>
  </span>;
}

/**
 * Peek AI's doubt on the carrier's date, after it: its sparkle and a "?" in its pill. `label` says it in words
 * ("Peek AI: maybe after that day") to a screen reader and on hovering it.
 */
export function PeekAiDoubt({ label }: { label: string }) {
  return <span className="peek-ai-sig peek-ai-doubt" role="img" aria-label={label} title={label}><PeekAiSparkle />?</span>;
}

export const line = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const BULB = 'M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3ZM9.5 20h5';
const CHART = 'M4 19V5m0 14h16M8 15v-3m4 3V8m4 7v-5';

/** The sheet's drawing beside why Peek AI thinks so. */
export const PeekAiWhyGlyph = () => line(BULB);
/** The sheet's drawing beside how often it is right. */
export const PeekAiRecordGlyph = () => line(CHART);

/** The days Peek AI expects, each shaded by its chance, the carrier's date ringed; or, out for delivery, the hours. */
export function PeekAiStrip({ ai, carrier, wording }: { ai: PeekAi; carrier: string; wording: PeekAiWording }) {
  const { t } = wording;
  const strip = peekAiStrip(ai, wording);
  if (!strip) return null;
  // Its shades and ring say how likely each day is and which is the carrier's: a screen reader hears them in words.
  // The landing draws the strip on the server too: a weekday and a list's commas are the engine's own (Intl), and a
  // browser may write them differently.
  return <div className="peek-ai-strip">
    <p className="sr-only" suppressHydrationWarning>{peekAiStripSpoken(strip, carrier, wording)}</p>
    <div className="peek-ai-strip__cells" aria-hidden="true">
      {strip.cells.map((cell) => <span key={cell.key} data-level={cell.level} data-carrier={cell.carrier || undefined} data-past={cell.past || undefined}>
        {cell.over && <span suppressHydrationWarning>{cell.over}</span>}<b>{cell.main}</b>
      </span>)}
    </div>
    <div className="peek-ai-strip__key" aria-hidden="true">
      <span>{t('peekAi.sheet.lessLikely')}<span className="peek-ai-strip__scale">{[1, 2, 3, 4].map((level) => <i key={level} data-level={level} />)}</span>{t('peekAi.sheet.moreLikely')}</span>
      {strip.cells.some((cell) => cell.carrier) && <span><i data-carrier="" />{t('peekAi.sheet.carrierDate', { carrier })}</span>}
    </div>
  </div>;
}
