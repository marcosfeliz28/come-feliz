import { Ionicons } from '@expo/vector-icons';
import { Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';

import { relief } from '../lib/relief';
import type { WinKind } from '../lib/wins';
import { radius, spacing, typeSize, useColors, useIsLight } from '../theme';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

/** The achievement photos (assets/wins/sha256.json). Decorative: the label names the achievement. */
const PHOTOS: Record<Exclude<WinKind, 'other'>, ImageSourcePropType> = {
  sleep: require('../../assets/wins/sleep.webp') as ImageSourcePropType,
  energy: require('../../assets/wins/energy.webp') as ImageSourcePropType,
  clothes: require('../../assets/wins/clothes.webp') as ImageSourcePropType,
  stairs: require('../../assets/wins/stairs.webp') as ImageSourcePropType,
  mood: require('../../assets/wins/mood.webp') as ImageSourcePropType,
  cooking: require('../../assets/wins/cooking.webp') as ImageSourcePropType,
  water: require('../../assets/wins/water.webp') as ImageSourcePropType,
  strength: require('../../assets/wins/strength.webp') as ImageSourcePropType,
};

/** One achievement to tap: its photo over its name, two per row; with large text, one per row. */
export function WinTile({ kind, label, selected, onPress, accessibilityLabel }: { kind: Exclude<WinKind, 'other'>; label: string; selected: boolean; onPress: () => void; accessibilityLabel: string }) {
  const c = useColors();
  const light = useIsLight();
  const wide = useWindowDimensions().fontScale > 1.3;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({
        width: wide ? '100%' : '48%',
        borderRadius: radius.lg,
        borderWidth: 2,
        borderColor: selected ? c.success : c.border,
        backgroundColor: c.surface,
        ...relief(selected ? 'forest' : 'neutral', pressed, light),
      })}
    >
      <ScreenImage resizeMethod="resize" source={PHOTOS[kind]} resizeMode="cover" accessible={false} accessibilityElementsHidden importantForAccessibility="no" style={{ width: '100%', height: 'auto', aspectRatio: 1, borderTopLeftRadius: radius.lg - 2, borderTopRightRadius: radius.lg - 2 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, minHeight: 56 }}>
        {selected && <Ionicons name="checkmark-circle" size={20} color={c.success} accessibilityElementsHidden importantForAccessibility="no" />}
        <Text style={{ flex: 1, color: c.text, fontSize: typeSize('label'), fontWeight: selected ? '600' : '500' }}>{label}</Text>
      </View>
    </Pressable>
  );
}
