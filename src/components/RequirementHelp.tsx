import { useI18n } from '../i18n';
import { carrierInfo, requirementHelpKey, type FormRequirement } from '../lib/carriers';
import type { CarrierId } from '../types';

/**
 * The line under a carrier's input in the sheets; none where another field's line speaks for both. A house number no
 * address has (`wrong`, `useHouseNumberCheck`) gets what to type instead.
 */
export function RequirementHelp({ carrier, requirement, wrong = false }: { carrier: CarrierId; requirement: FormRequirement; wrong?: boolean }) {
  const { locale, t } = useI18n();
  if (wrong && requirement.field === 'houseNumber') {
    return <small className="field__help is-attention" role="alert">{t('error.houseNumber')}</small>;
  }
  const help = requirement.help ? requirementHelpKey(carrier, requirement) : null;
  return help && <small className="field__help">{t(help, { carrier: carrierInfo(carrier, locale).name })}</small>;
}
