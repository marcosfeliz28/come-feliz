import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from './typography';

import type { FoodEvaluation, Light } from '../lib/foodQuality';
import { font, radius, spacing, type, useColors, type Colors } from '../theme';

/**
 * The traffic light of a food (improvement 24, experimental criterion): a colored dot always next to
 * its words, so the color is never the only signal; with no color, one short line with the reason (L3-16). Rules and the order
 * they apply in: src/lib/foodQuality.ts (evaluateFood).
 */

export function lightColor(c: Colors, light: Light): string {
  return light === 'green' ? c.lightGreen : light === 'yellow' ? c.lightYellow : light === 'orange' ? c.lightOrange : c.lightRed;
}

/** The words of a light: alcohol has its own message, whatever its color. */
export function lightWords(t: TFunction, e: Pick<FoodEvaluation, 'light' | 'rule'>, size: 'short' | 'long'): string {
  if (e.rule === 'alcohol') return t(size === 'short' ? 'light.alcoholShort' : 'light.alcohol');
  return e.light ? t(`light.${size}.${e.light}`) : '';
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

/** Translate the engine's explanation without deriving rules again in the UI. */
function reasonDetail(t: TFunction, reason: FoodEvaluation['reason']): string | null {
  switch (reason.kind) {
    case 'missing':
      return t(reason.detailKey, { list: reason.nutrients.map((k) => t(`light.nutrient.${k}`)).join(', ') });
    case 'range':
      return t(reason.detailKey, { worst: t(`light.short.${reason.colors[0]}`), best: t(`light.short.${reason.colors[1]}`) });
    case 'color':
      return t(reason.key);
    case 'noColor':
      return reason.detailKey ? t(reason.detailKey) : null;
  }
}

/** The light with its full words, the rule that set it and how it is decided (the food's screen). */
export function FoodLightCard({ evaluation: e }: { evaluation: FoodEvaluation }) {
  const { t } = useTranslation();
  const c = useColors();
  const title = e.reason.kind === 'color' ? lightWords(t, e, 'long') : t(e.reason.key);
  const detail = reasonDetail(t, e.reason);
  // Plain words only: the NRF index and the criterion's version stay in the code and the review workbook (point 82).
  const how = t('light.how');
  // L3-16 (DS-073): no color is one short line with the reason, not an empty colored card. The screen reader also hears the
  // longer explanation.
  if (!e.light) {
    return (
      <Text
        testID="food-light-none"
        accessibilityLabel={[`${t('light.title')}: ${title}.`, detail].filter(Boolean).join(' ')}
        style={{ color: c.textMuted, ...type.bodySmall }}
      >
        {`${t('light.title')} · ${title}`}
      </Text>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={[`${t('light.title')}: ${title}.`, detail, how].filter(Boolean).join(' ')}
      style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
    >
      <View style={{ marginTop: 4 }}>
        <LightDot light={e.light} size={14} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
        {detail ? <Text style={{ color: c.text, fontSize: font.small }}>{detail}</Text> : null}
        <Text style={{ color: c.textMuted, fontSize: font.meta }}>{how}</Text>
      </View>
    </View>
  );
}
