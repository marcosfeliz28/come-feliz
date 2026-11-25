import type { ColorValue } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

/**
 * The tab bar icons of H1 (ChatGPT, 25 November 2026; assets/ui/h1/tabs/*.svg, viewBox 24, no text).
 * The delivered active and inactive files only differ in color, so one drawing takes the tab's tint.
 * «Registrar» (the round button in the middle) keeps its own button, see LogTabButton.
 */
export type TabIconName = 'hoy' | 'progreso' | 'coach' | 'ajustes';

export function TabIcon({ name, color, size = 24 }: { name: TabIconName; color: ColorValue; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <G fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        {name === 'hoy' && (
          <>
            <Circle cx={12} cy={12} r={8} />
            <Path d="M12 8v8M8 12h8" />
          </>
        )}
        {name === 'progreso' && <Path d="M5 19v-5m5 5V9m5 10V5m4 14v-8" />}
        {name === 'coach' && (
          <>
            <Path d="M4 5h16v11H9l-5 4V5Z" />
            <Path d="M8 9h8m-8 3h5" />
          </>
        )}
        {name === 'ajustes' && (
          <>
            <Circle cx={12} cy={12} r={3} />
            <Path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
          </>
        )}
      </G>
    </Svg>
  );
}
