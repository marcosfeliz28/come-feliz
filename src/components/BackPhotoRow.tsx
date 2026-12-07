import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View, type TextStyle } from 'react-native';

import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
import type { OwnExercise } from '../lib/ownExercises';
import { ZONE_TILE_BOX } from '../lib/zoneTileLayout';
import { edType, useColors } from '../theme';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

/**
 * Entrenar V2.1 (Espalda): a one-column row with the approved photo beside the name and the gear (entrenar-lista-v2_1.css).
 * Photo 104 x 100 (90 x 90 at 320), whole image (contain), name 17/20, gear 16/20, row >= 121 (110 at 320), light and dark.
 */
const V21_PHOTO_BG = '#C7AF9A';
/** The mockup wraps a name at word breaks (no hyphenation); a word wider than the column still breaks instead of overflowing. */
const ROW_NAME_WRAP: TextStyle = { ...({ overflowWrap: 'break-word' } as TextStyle) };

export function BackPhotoRow({ exercise, locale, first, compact }: { exercise: OwnExercise; locale: 'es' | 'en'; first: boolean; compact: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const [focused, setFocused] = useState(false);
  const name = exercise.name[locale];
  const gear = t(`workout.gear.${exercise.gear}`);
  const pose = t(`editorial.backPose.${exercise.id}`);
  // Density (owner, Dec 2026): photo 84 x 80 (was 104 x 100) and the row 96 (was 121); 72 / 88 at 320.
  const photoW = compact ? 76 : 84;
  const photoH = compact ? 72 : 80;
  const focusRing = focused
    ? ({ outlineStyle: 'solid', outlineWidth: 3, outlineColor: c.edPeach, outlineOffset: -4 } as object)
    : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${gear}. ${pose}`}
      onPress={() => router.push({ pathname: '/workout-exercise', params: { id: exercise.id } })}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => ({
        ...ZONE_TILE_BOX,
        flexDirection: 'row',
        alignItems: 'center',
        gap: compact ? 9 : 11,
        minHeight: compact ? 88 : 96,
        paddingVertical: compact ? 6 : 7,
        paddingHorizontal: compact ? 10 : 13,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: c.edBorder,
        borderRadius: focused ? 12 : 0,
        backgroundColor: pressed ? c.edTile : 'transparent',
        ...focusRing,
      })}
    >
      <View
        accessible={false}
        style={{ width: photoW, height: photoH, borderRadius: 11, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder, backgroundColor: V21_PHOTO_BG, alignItems: 'center', justifyContent: 'center' }}
      >
        <ScreenImage resizeMethod="resize" source={ESPALDA_V21_THUMBS[exercise.id]!} accessible accessibilityLabel={pose} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
      </View>
      <View style={{ flex: 1, flexShrink: 1, minWidth: 0 }}>
        <Text {...({ lang: locale } as object)} style={[{ color: c.text }, edType('label'), { fontSize: 17, lineHeight: 20, fontWeight: '700', flexShrink: 1, minWidth: 0 }, ROW_NAME_WRAP]}>{name}</Text>
        <Text style={[{ color: c.edMuted, marginTop: 5 }, edType('label'), { fontSize: 16, lineHeight: 20 }]}>{gear}</Text>
      </View>
      <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ color: c.edPeach, fontSize: 25, lineHeight: 28 }}>›</Text>
    </Pressable>
  );
}
