import type { ColorValue } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { decorativeSvgProps } from '../lib/decorativeSvg';

/**
 * The tab bar icons, v2 (ChatGPT, approved 26 Nov 2026; assets/ui/revision-editorial-2026-11-26/tipo-nav-v2/iconos/*.svg,
 * viewBox 24, no text). One outline per tab, the same shape in both states: the active one is drawn at 2.3 and the inactive
 * at 1.8, in the tab's tint, so the state does not rely on color alone. Calendar (Hoy), bars with a trend line (Progreso),
 * conversation with a person (Coach), gear (Ajustes) and plus (Registrar, inside its round button).
 */
export type TabIconName = 'hoy' | 'progreso' | 'coach' | 'ajustes' | 'registrar';

function Shape({ name }: { name: TabIconName }) {
  switch (name) {
    case 'hoy':
      return (
        <>
          <Rect x={3} y={4.5} width={18} height={16.5} rx={3} />
          <Path d="M7.5 2.5v4M16.5 2.5v4M3 9.5h18" />
          <Path d="M7.5 13.5h3v3h-3zM14 13.5h3v3h-3z" />
        </>
      );
    case 'progreso':
      return (
        <>
          <Path d="M3 20.5h18" />
          <Rect x={4.5} y={13} width={3} height={7.5} rx={1} />
          <Rect x={10.5} y={9} width={3} height={11.5} rx={1} />
          <Rect x={16.5} y={4.5} width={3} height={16} rx={1} />
          <Path d="m5 10 6-5 4 2 4-4" />
        </>
      );
    case 'coach':
      return (
        <>
          <Path d="M4 4.5h16v13H9.5L4 21v-16.5Z" />
          <Circle cx={12} cy={9} r={2.1} />
          <Path d="M8.2 15c.45-1.7 1.8-2.6 3.8-2.6s3.35.9 3.8 2.6" />
        </>
      );
    case 'ajustes':
      return (
        <>
          <Path d="M10.2 2.5h3.6l.55 2.1 1.8.75 1.9-1.1 2.55 2.55-1.1 1.9.75 1.8 2.1.55v3.6l-2.1.55-.75 1.8 1.1 1.9-2.55 2.55-1.9-1.1-1.8.75-.55 2.1h-3.6l-.55-2.1-1.8-.75-1.9 1.1-2.55-2.55 1.1-1.9-.75-1.8-2.1-.55v-3.6l2.1-.55.75-1.8-1.1-1.9 2.55-2.55 1.9 1.1 1.8-.75.55-2.1Z" />
          <Circle cx={12} cy={12} r={3} />
        </>
      );
    case 'registrar':
      return <Path d="M12 4v16M4 12h16" />;
  }
}

export function TabIcon({
  name,
  color,
  size = 24,
  focused = false,
}: {
  name: TabIconName;
  color: ColorValue;
  size?: number;
  focused?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...decorativeSvgProps} fill="none" stroke={color} strokeWidth={focused ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <Shape name={name} />
    </Svg>
  );
}
