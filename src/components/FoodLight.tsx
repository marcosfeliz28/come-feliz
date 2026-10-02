import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from './typography';

import type { Light } from '../lib/foodQuality';
import { font, radius, spacing, useColors, type Colors } from '../theme';

/**
 * The traffic light of a food (improvement 24): a colored dot always next to its words, so the color
 * is never the only signal. Rules: src/lib/foodQuality.ts.
 */

export function lightColor(c: Colors, light: Light): string {
  return light === 'green' ? c.lightGreen : light === 'yellow' ? c.lightYellow : light === 'orange' ? c.lightOrange : c.lightRed;
}

/** A small dot for lists; the row's screen-reader label carries the words. */
export function LightDot({ light, size = 10 }: { light: Light; size?: number }) {
  const c = useColors();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: lightColor(c, light) }}
    />
  );
}

/** The light with its full words and how it is decided (the food's screen). */
export function FoodLightCard({ light }: { light: Light }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View
      accessible
      accessibilityLabel={`${t('light.title')}: ${t(`light.long.${light}`)}`}
      style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
    >
      <View style={{ marginTop: 4 }}>
        <LightDot light={light} size={14} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t(`light.long.${light}`)}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('light.how')}</Text>
      </View>
    </View>
  );
}
