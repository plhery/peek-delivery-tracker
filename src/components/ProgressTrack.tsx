import { CORE_STAGES, stageMeta } from '../lib/stages';
import { stageLabel, useI18n } from '../i18n';
import type { Stage } from '../types';

/**
 * Six little steps from "tracked" to "delivered", filled up to the
 * parcel's current position, and dashed on to the stage a carrier's route
 * written in advance reaches (`written`, `writtenAheadStep`): no real scan.
 * A parcel on its way back to its sender (`returning`) stops where it was,
 * in a return's colour; `sentBack` words it (`wasSentBack`), as `toPoint` words a round to a shop or a locker
 * (`goesToPickupPoint`).
 */
export function ProgressTrack({ stage, written, returning = false, sentBack = false, toPoint = false }: { stage: Stage | null; written?: Stage | null; returning?: boolean; sentBack?: boolean; toPoint?: boolean }) {
  const { t } = useI18n();
  const meta = stage ? stageMeta(stage) : null;
  const position = meta?.progress ?? -1;
  const reach = written ? stageMeta(written).progress : -1;
  const label = meta
    ? t('progress.step', {
      step: position + 1,
      total: CORE_STAGES.length,
      stage: sentBack ? t('stage.sent_back') : returning ? t('stage.returning') : toPoint ? t('stage.to_pickup_point') : stageLabel(t, stage!),
    })
    : t('progress.empty');

  return (
    <div
      className={`progress-track${meta ? ` progress-track--${returning ? 'warn' : meta.tone}` : ''}`}
      role="img"
      aria-label={label}
    >
      {CORE_STAGES.map((coreStage, i) => (
        <span
          key={coreStage}
          className={`progress-track__dot${
            i <= position ? ' progress-track__dot--filled' : i <= reach ? ' progress-track__dot--written' : ''
          }${i === position ? ' progress-track__dot--current' : ''}`}
        />
      ))}
    </div>
  );
}
