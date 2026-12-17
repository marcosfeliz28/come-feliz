import { FEATURES } from '../config';
import { exerciseZones, type ZoneRole } from '../data/zoneRoles';
import { BODY_ZONES } from './bodyMap21';
import type { Locale } from './types';

const names = new Map(BODY_ZONES.map((area) => [area.regionId, area]));
const labels = {
  directo: { es: 'Directo', en: 'Direct' },
  indirecto: { es: 'Indirecto', en: 'Indirect' },
};

/** A role belongs to a particular region. Never infer a target from an exercise's broad catalog category. */
export function zoneRoleLabel(id: string, locale: Locale, regionId?: string): string {
  if (!FEATURES.plansPreview) return '';
  const groups: Record<ZoneRole, string[]> = { directo: [], indirecto: [] };
  for (const entry of exerciseZones(id)) {
    if (regionId && entry.regionId !== regionId) continue;
    const name = names.get(entry.regionId)?.[locale];
    if (name) groups[entry.rol].push(name);
  }
  const roles = ['directo', 'indirecto'] as const;
  return roles.filter((role) => groups[role].length)
    .map((role) => labels[role][locale] + ' · ' + groups[role].join(', ')).join('\n');
}
