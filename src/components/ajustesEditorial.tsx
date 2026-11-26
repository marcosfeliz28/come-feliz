import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { font, useColors } from '../theme';
import { DisplayText, ED, EdCard, PhotoReserve } from './editorial';
import { Text } from './typography';

/** The band that holds ChatGPT's photo of «Ajustes» (phone, glass and notebook): reserved until it is delivered as a separate file. */
export function SettingsPhotoBand() {
  const c = useColors();
  return (
    <View style={{ height: 190, borderRadius: ED.photoRadius, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder }}>
      <PhotoReserve />
    </View>
  );
}

/** A section: its serif title in mint and a card with its rows. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      <DisplayText accessibilityRole="header" style={{ color: c.edMint, fontSize: 28, paddingHorizontal: 10 }}>
        {title}
      </DisplayText>
      <EdCard style={{ paddingVertical: 4, paddingHorizontal: 12 }}>{children}</EdCard>
    </View>
  );
}

/** A row that opens something: icon, title, chevron (48+ tall). */
export function SettingsRow({
  icon,
  title,
  onPress,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onPress: () => void;
  last?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => ({
        minHeight: 64,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: c.edBorder,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={icon} size={28} color={c.text} />
      <Text style={{ flex: 1, color: c.text, fontSize: font.large }}>{title}</Text>
      <Ionicons name="chevron-forward" size={24} color={c.text} />
    </Pressable>
  );
}

/**
 * A row with a switch that only shows a setting the phone owns (reduce motion, dark appearance): the app follows the phone,
 * so the switch is read-only and the row says where it is changed. The state is also said in words for screen readers.
 */
export function SystemSettingRow({
  icon,
  title,
  hint,
  on,
  stateLabel,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  hint: string;
  on: boolean;
  stateLabel: string;
  last?: boolean;
}) {
  const c = useColors();
  return (
    <View
      accessible
      accessibilityLabel={`${title}: ${stateLabel}. ${hint}`}
      accessibilityRole="text"
      style={{ minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: c.edBorder }}
    >
      <Ionicons name={icon} size={28} color={c.text} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.large }}>{title}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{hint}</Text>
      </View>
      <Switch
        value={on}
        disabled
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        trackColor={{ true: c.edMint, false: c.edTile }}
        thumbColor={c.edCream}
      />
    </View>
  );
}
