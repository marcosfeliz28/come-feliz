import { Platform } from 'react-native';

/**
 * Props that hide a purely decorative `<Svg>` from assistive tech.
 * react-native-svg forwards unknown props to the DOM `<svg>` on web, so `accessible={false}` there makes
 * React warn («Received `false` for a non-boolean attribute `accessible`»); web uses `aria-hidden`.
 */
export const decorativeSvgProps = (
  Platform.OS === 'web' ? { 'aria-hidden': true } : { accessible: false }
) as { accessible?: boolean };
