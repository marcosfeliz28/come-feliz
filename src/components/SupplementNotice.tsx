import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { font, radius, spacing, useColors } from '../theme';
import { Text } from './typography';

/**
 * The medical notice for the supplement screens. One line is always visible; «Ver aviso completo»
 * unfolds the whole text (25 Nov 2026 plan: the notice is folded, never shortened or removed). Text and
 * icon carry the message; the color is only the background.
 */
export function SupplementNotice() {
  const { t } = useTranslation();
  const c = useColors();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: spacing.xs, backgroundColor: c.primarySoft, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs, borderWidth: 1, borderColor: c.border }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
        <Ionicons name="alert-circle-outline" size={24} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={{ flex: 1, color: c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.45), fontWeight: '600' }}>{t('supplements.noticeShort')}</Text>
      </View>
      {open ? (
        <View style={{ gap: spacing.sm, paddingLeft: 24 + spacing.md }} accessibilityLiveRegion="polite">
          <Text style={{ color: c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.45) }}>{t('supplements.notice')}</Text>
          <Text style={{ color: c.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.45) }}>{t('supplements.reviewNotice')}</Text>
        </View>
      ) : null}
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={open ? t('supplements.noticeLessA11y') : t('supplements.noticeMoreA11y')}
        style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start', paddingLeft: 24 + spacing.md, opacity: pressed ? 0.6 : 1 })}
      >
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700', textDecorationLine: 'underline' }}>{open ? t('supplements.noticeLess') : t('supplements.noticeMore')}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
      </Pressable>
    </View>
  );
}
