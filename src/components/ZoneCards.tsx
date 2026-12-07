import { Pressable, View, type ImageSourcePropType } from 'react-native';
import { useTranslation } from 'react-i18next';

import { TRAINING_ZONES, type TrainingZone } from '../lib/trainingZones';
import { font, radius, spacing, useColors } from '../theme';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

/* Static requires: each photo is a frame of an own exercise video (assets/zones/). 384 px is enough for the cards. */
const PHOTOS: Record<TrainingZone, ImageSourcePropType> = {
  legs: require('../../assets/zones/legs@384.webp'),
  glutes: require('../../assets/zones/glutes@384.webp'),
  back: require('../../assets/zones/back@384.webp'),
  chest: require('../../assets/zones/chest@384.webp'),
  core: require('../../assets/zones/core@384.webp'),
  arms: require('../../assets/zones/arms@384.webp'),
};

/** The 2×3 grid of body-zone photo cards of «Entrenar». */
export function ZoneCards({ counts, onSelect }: { counts: Record<TrainingZone, number>; onSelect: (zone: TrainingZone) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
      {TRAINING_ZONES.map((zone) => {
        const name = t(`workout.zone.${zone}`);
        const count = t('workout.zoneCount', { count: counts[zone] });
        return (
          <Pressable
            key={zone}
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${count}`}
            onPress={() => onSelect(zone)}
            style={({ pressed }) => ({
              width: '47.5%',
              flexGrow: 1,
              minHeight: 48,
              borderRadius: radius.lg,
              overflow: 'hidden',
              backgroundColor: c.surface,
              borderWidth: 1,
              borderColor: c.border,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <View style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: c.surfaceAlt }}>
              <ScreenImage resizeMethod="resize" source={PHOTOS[zone]} accessible={false} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
            </View>
            <View style={{ padding: spacing.md, gap: 2 }}>
              <Text
                style={{
                  color: c.text,
                  fontSize: font.body,
                  fontWeight: '700',
                }}
              >
                {name}
              </Text>
              <Text style={{ color: c.textMuted, fontSize: font.small }}>{count}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
