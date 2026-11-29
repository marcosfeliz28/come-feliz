import type { ViewStyle } from 'react-native';

/**
 * 2.5D relief of the controls, from the sheet Marcos approved on 29 Nov 2026
 * (assets/ui/fase1-calidad-global/sistema-visual.html): a short lip under the face; pressed, the face moves down into it.
 * `primary` is terracotta, `neutral` cream (secondary buttons, chips), `forest` the dark selected face, `off` disabled.
 */
const LIPS = {
  light: { primary: '#81301f', neutral: '#c3b6a5', forest: '#0c271f', off: '#bdb5aa' },
  dark: { primary: '#B97C68', neutral: '#071d17', forest: '#739486', off: '#071b15' },
} as const;

export type ReliefKind = keyof (typeof LIPS)['light'];

export function relief(kind: ReliefKind, pressed: boolean, light: boolean): ViewStyle {
  const lip = LIPS[light ? 'light' : 'dark'][kind];
  // transform is always an array: toggling it to undefined crashes the Android dev build.
  return { boxShadow: `0px ${pressed ? 1 : 4}px 0px ${lip}`, transform: [{ translateY: pressed ? 3 : 0 }], marginBottom: 4 };
}
