import type { Access } from './access';
import type { Tier } from './types';

/**
 * The i18n key of what the person has, for «Tu plan» (Ajustes) and the Versión completa screen: the Versión completa (both
 * Avanzadas, bought or included by a running plan), Macros Avanzada, a retired tier (Básico, Plus, Coach: QA/test data
 * only) or «Gratis».
 */
export function accessLabelKey(access: Pick<Access, 'macrosAdvanced' | 'trainingAdvanced'>, legacyTier: Tier): string {
  if (access.macrosAdvanced && access.trainingAdvanced) return 'tiers.completa';
  if (access.macrosAdvanced && legacyTier === 'free') return 'tiers.macrosAvanzada';
  if (access.trainingAdvanced && legacyTier === 'free') return 'tiers.rutinaAvanzada';
  return `tiers.${legacyTier}`;
}
