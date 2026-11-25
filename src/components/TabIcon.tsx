import type { ColorValue } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

/**
 * The tab bar icons of H1 (ChatGPT, 25 November 2026; assets/ui/h1/tabs/*.svg, viewBox 24, no text).
 * Active = the filled silhouette from `<name>-active.svg`; inactive = the outline from `<name>-inactive.svg`
 * (stroke 1.6). The shape, the mass and the color change, so the state does not rely on color alone.
 * Both take the tab's tint. In the active Coach glyph the two text lines are cut out of the bubble
 * (even-odd) instead of drawn in a fixed color, so they work on light and dark bars.
 * «Registrar» (the round button in the middle) keeps its own button, see LogTabButton.
 */
export type TabIconName = 'hoy' | 'progreso' | 'coach' | 'ajustes';

const COACH_ACTIVE =
  'M3 4h18v13H9.4L3 21.5V4Z M7.5 7.6h9a.9.9 0 0 1 0 1.8h-9a.9.9 0 0 1 0-1.8Z M7.5 11.6h6a.9.9 0 0 1 0 1.8h-6a.9.9 0 0 1 0-1.8Z';

function Active({ name, color }: { name: TabIconName; color: ColorValue }) {
  switch (name) {
    case 'hoy':
      return (
        <Path
          fill={color}
          fillRule="evenodd"
          d="M12 2.8 21.5 11v9.5h-7.2v-6h-4.6v6H2.5V11L12 2.8Zm0 3L5.2 11.7v6.1H7v-6h10v6h1.8v-6.1L12 5.8Z"
        />
      );
    case 'progreso':
      return (
        <>
          <Rect x={3.5} y={13} width={3.5} height={7.5} rx={1.5} fill={color} />
          <Rect x={8.5} y={8} width={3.5} height={12.5} rx={1.5} fill={color} />
          <Rect x={13.5} y={3.5} width={3.5} height={17} rx={1.5} fill={color} />
          <Rect x={18.5} y={10} width={2.5} height={10.5} rx={1.25} fill={color} />
        </>
      );
    case 'coach':
      return <Path fill={color} fillRule="evenodd" d={COACH_ACTIVE} />;
    case 'ajustes':
      return (
        <Path
          fill={color}
          fillRule="evenodd"
          d="M10.4 2h3.2l.7 2.2c.6.2 1.1.4 1.6.7l2-1.1 2.3 2.3-1.1 2c.3.5.5 1 .7 1.6l2.2.7v3.2l-2.2.7c-.2.6-.4 1.1-.7 1.6l1.1 2-2.3 2.3-2-1.1c-.5.3-1 .5-1.6.7l-.7 2.2h-3.2l-.7-2.2c-.6-.2-1.1-.4-1.6-.7l-2 1.1-2.3-2.3 1.1-2c-.3-.5-.5-1-.7-1.6L2 13.6v-3.2l2.2-.7c.2-.6.4-1.1.7-1.6l-1.1-2 2.3-2.3 2 1.1c.5-.3 1-.5 1.6-.7L10.4 2ZM12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Z"
        />
      );
  }
}

function Inactive({ name, color }: { name: TabIconName; color: ColorValue }) {
  const line = { fill: 'none', stroke: color, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (name) {
    case 'hoy':
      return <Path {...line} d="M3.5 11.3 12 4l8.5 7.3v8.2H14v-5h-4v5H3.5z" />;
    case 'progreso':
      return <Path {...line} d="M5 19v-5m5 5V9m5 10V5m4 14v-8" />;
    case 'coach':
      return (
        <>
          <Path {...line} d="M4 5h16v11H9l-5 4V5Z" />
          <Path {...line} d="M8 9h8m-8 3h5" />
        </>
      );
    case 'ajustes':
      return (
        <>
          <Path {...line} d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
          <Path {...line} d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
        </>
      );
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
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      {focused ? <Active name={name} color={color} /> : <Inactive name={name} color={color} />}
    </Svg>
  );
}
