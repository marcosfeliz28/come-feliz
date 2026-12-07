import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '../typography';
import { radius, spacing, typeSize, useColors } from '../../theme';
import type { IconName } from '../ui';

export type MacrosAreaNavItem<T extends string> = { id: T; label: string; icon: IconName };

/** Navigation local to Macros. It never reuses global tabs or destinations from other areas. */
export function MacrosAreaNav<T extends string>({ items, value, onChange }: { items: readonly MacrosAreaNavItem<T>[]; value: T; onChange: (value: T) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    // Tabs for screen readers (point 87): «Resultado, pestaña, seleccionada».
    <View
      accessibilityRole="tablist"
      accessibilityLabel={t('macrosArea.sections')}
      style={{ flexDirection: 'row', gap: spacing.xs, padding: spacing.xs, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.id)}
            style={({ pressed }) => ({
              flex: 1,
              minWidth: 0,
              minHeight: 48,
              paddingHorizontal: spacing.xs,
              paddingVertical: spacing.sm,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              borderRadius: radius.md,
              backgroundColor: active ? c.primary : 'transparent',
              opacity: pressed ? 0.78 : 1,
            })}
          >
            <Ionicons name={item.icon} size={18} color={active ? c.onPrimary : c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
            <Text numberOfLines={1} style={{ color: active ? c.onPrimary : c.textMuted, fontSize: typeSize('caption'), fontWeight: '700' }}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
