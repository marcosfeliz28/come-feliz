import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';

import { type, useColors } from '../theme';
import { Text } from './typography';

/**
 * L3-24: one line for whoever has no credit card, shown only next to the buy button of a published product (Macros Avanzada,
 * the 30-photo pack). Each platform names only its own store (Apple 2.3.10: no other mobile platform in the iPhone app), and
 * it never mentions paying outside the store. Nothing on the web or any other platform.
 */
export function noCardKey(os: string): 'premium.noCardIos' | 'premium.noCardAndroid' | null {
  if (os === 'ios') return 'premium.noCardIos';
  if (os === 'android') return 'premium.noCardAndroid';
  return null;
}

export function NoCardNote() {
  const { t } = useTranslation();
  const c = useColors();
  const key = noCardKey(Platform.OS);
  if (!key) return null;
  return <Text style={{ color: c.textMuted, ...type.bodySmall }}>{t(key)}</Text>;
}
