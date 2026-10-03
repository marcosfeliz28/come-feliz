import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from './typography';

import type { FoodEvaluation, Light } from '../lib/foodQuality';
import { font, radius, spacing, useColors, type Colors } from '../theme';

/**
 * The traffic light of a food (improvement 24, experimental criterion): a colored dot always next to
 * its words, so the color is never the only signal; with no color, the reason. Rules and the order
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

/** Why there is no color, in words (missing nutrients named; the range when added sugar decides). */
function noColorDetail(t: TFunction, e: FoodEvaluation): string | null {
  switch (e.rule) {
    case 'missingNutrients':
      return t('light.missing', { list: e.missing.map((k) => t(`light.nutrient.${k}`)).join(', ') });
    case 'addedSugarUnknown':
      return e.lightRange ? t('light.sugarRange', { worst: t(`light.short.${e.lightRange[0]}`), best: t(`light.short.${e.lightRange[1]}`) }) : null;
    case 'noGroup':
      return t('light.noGroupHint');
    default:
      return null;
  }
}

/** The light with its full words, the rule that set it and how it is decided (the food's screen). */
export function FoodLightCard({ evaluation: e }: { evaluation: FoodEvaluation }) {
  const { t } = useTranslation();
  const c = useColors();
  const title = e.light ? lightWords(t, e, 'long') : t(`light.none.${e.rule}`);
  const detail = e.light ? (e.rule in RULE_TEXT ? t(`light.rule.${e.rule}`) : null) : noColorDetail(t, e);
  const how = t('light.how', { version: e.version });
  return (
    <View
      accessible
      accessibilityLabel={[`${t('light.title')}: ${title}.`, detail, how].filter(Boolean).join(' ')}
      style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
    >
      <View style={{ marginTop: 4 }}>
        {e.light ? (
          <LightDot light={e.light} size={14} />
        ) : (
          // No color: an empty ring, so nothing reads as a color.
          <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: c.textMuted }} />
        )}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>
        {detail ? <Text style={{ color: c.text, fontSize: font.small }}>{detail}</Text> : null}
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{how}</Text>
      </View>
    </View>
  );
}

/** Rules with their own sentence on the card (light.rule.*). */
const RULE_TEXT = { score: 1, proteinCut: 1, drinkCap: 1, processedCap: 1, treatCap: 1, sweetenedCap: 1, deepFriedCap: 1, alcohol: 1 } as const;
