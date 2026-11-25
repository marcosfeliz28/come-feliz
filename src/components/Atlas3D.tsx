import { Small } from './ui';
import type { AtlasSelection } from '../lib/atlas3dSelection';
export function Atlas3D({ locale }: { locale: 'es' | 'en'; selected: AtlasSelection | null; onSelect: (id: AtlasSelection) => void }) {
  return <Small>{locale === 'es' ? 'El atlas 3D se puede probar en la app móvil o abriendo la vista previa adjunta.' : 'Test the 3D atlas in the mobile app or open the included preview.'}</Small>;
}