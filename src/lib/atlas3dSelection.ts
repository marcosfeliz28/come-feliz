export const ATLAS_SELECTIONS = {
  pectorales: { zone: 'chest', es: 'Pectorales', en: 'Pectorals' },
  deltoides: { zone: 'shoulders', es: 'Deltoides', en: 'Deltoids' },
  antebrazos: { zone: 'arms', es: 'Antebrazos', en: 'Forearms', term: ['antebrazo', 'forearm'] },
  pantorrillas: { zone: 'calves', es: 'Pantorrillas', en: 'Calves' },
  arms: { zone: 'arms', es: 'Brazos', en: 'Upper arms' },
  back: { zone: 'back', es: 'Espalda', en: 'Back' },
  core: { zone: 'core', es: 'Abdomen', en: 'Abdominals' },
  gluteos: { zone: 'glutes', es: 'Glúteos', en: 'Glutes' },
  cuadriceps: { zone: 'legs', es: 'Cuádriceps', en: 'Quadriceps', term: ['cuadricep', 'quadricep'] },
  isquiotibiales: { zone: 'legs', es: 'Isquiotibiales', en: 'Hamstrings', term: ['isquiotibial', 'hamstring', 'femoral'] },
} as const;
export type AtlasSelection = keyof typeof ATLAS_SELECTIONS;
type AtlasEvent = { kind: 'ready' } | { kind: 'error' } | { kind: 'muscle'; id: AtlasSelection };
export function parseAtlasEvent(raw: string): AtlasEvent | null {
  if (raw.length > 128) return null;
  try {
    const obj = JSON.parse(raw);
    if (obj?.kind === 'ready') return { kind: 'ready' };
    if (obj?.kind === 'error') return { kind: 'error' };
    if (obj?.kind === 'muscle' && typeof obj.id === 'string' && Object.prototype.hasOwnProperty.call(ATLAS_SELECTIONS, obj.id)) return { kind: 'muscle', id: obj.id };
  } catch { return null; }
  return null;
}
export function atlasMatches(id: AtlasSelection | null, muscles: string[]): boolean {
  if (id === null) return true;
  const spec = ATLAS_SELECTIONS[id];
  if (!('term' in spec)) return true;
  const names = muscles.join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return spec.term.some((word) => names.includes(word));
}