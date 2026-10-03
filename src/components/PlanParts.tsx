import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { Card, SectionTitle, type IconName } from './ui';
import { Text } from './typography';
import { font, spacing, useColors } from '../theme';

/** A titled list of short lines, each with its icon (what a product includes, excludes or needs). */
export function BulletCard({ title, items, icon }: { title: string; items: string[]; icon: IconName }) {
  const c = useColors();
  return (
    <View style={{ gap: spacing.sm }}>
      <SectionTitle>{title}</SectionTitle>
      <Card style={{ gap: spacing.md }}>
        {items.map((item) => (
          <View key={item} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
            <Ionicons name={icon} size={20} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
            <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{item}</Text>
          </View>
        ))}
      </Card>
    </View>
  );
}

/** A checkbox with its sentence (a consent that must be ticked to go on). */
export function CheckLine({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44, paddingVertical: spacing.xs }}
    >
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={c.primary} />
      <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{label}</Text>
    </Pressable>
  );
}
