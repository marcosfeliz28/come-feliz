import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { font, radius, spacing, useColors } from '../theme';
import { Text } from './typography';

/**
 * The medical notice for the supplement screens: always visible, never dismissed. Text and icon
 * carry the message; the color is only the background.
 */
export function SupplementNotice() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View
      accessible
      style={{ flexDirection: 'row', gap: spacing.md, backgroundColor: c.primarySoft, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: c.primary }}
    >
      <Ionicons name="alert-circle-outline" size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
      <View style={{ flex: 1, gap: spacing.sm }}>
        <Text style={{ color: c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.45), fontWeight: '600' }}>{t('supplements.notice')}</Text>
        <Text style={{ color: c.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.45) }}>{t('supplements.reviewNotice')}</Text>
      </View>
    </View>
  );
}
