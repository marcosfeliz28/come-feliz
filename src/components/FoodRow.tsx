import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { foodArtFor } from '../lib/foodArt';
import { foodPhotoFor } from '../lib/foodPhotoMatch';
import { shouldStackFoodKcal } from '../lib/foodRowLayout';
import { evaluateFood } from '../lib/foodQuality';
import { formatNumber } from '../lib/format';
import { defaultServing, nutrientsForGrams } from '../lib/nutrition';
import type { FoodItem } from '../lib/types';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';
import { FoodArt } from './FoodArt';
import { LightDot, lightWords } from './FoodLight';
import { Badge, useTextScale } from './ui';

/**
 * A food in a list (search, recent, favorites): a drawing of its kind (or the product's photo), name,
 * reference portion with its grams and where it comes from, and the calories of that portion. The
 * whole row opens the food; the arrow says so.
 */
export function FoodRow({ item, onPress }: { item: FoodItem; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const { width } = useWindowDimensions();
  const stackKcal = shouldStackFoodKcal(width, useTextScale());
  const serving = defaultServing(item);
  const kcal = nutrientsForGrams(item.per100g, serving.grams).kcal;
  const showFoodLight = useApp((s) => s.showFoodLight);
  const hideNumbers = useApp((s) => s.hideNumbers);
  const evaluation = showFoodLight ? evaluateFood(item) : null;
  const light = evaluation?.light ?? null;
  const lightText = evaluation && light ? lightWords(t, evaluation, 'short') : '';
  const tag =
    item.source === 'recipe' ? t('add.recipeTag') : item.source === 'custom' ? t('add.customTag') : item.source === 'ai' ? t('add.aiTag') : null;
  // «1 huevo (50 g)», without repeating the grams when the portion is already in grams.
  const portion = /\bg$/.test(serving.label.trim()) ? serving.label : `${serving.label} (${formatNumber(serving.grams, locale)} g)`;
  const origin = tag ? null : t(`add.origin.${item.source}`);
  // L3-01: rice, beans and starchy roots say whether the record is raw or cooked (they weigh very differently).
  const cookLabel = item.cookState ? t(`add.cookState.${item.cookState}`) : null;
  const details = [item.brand, portion, origin].filter(Boolean).join(' · ');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[`${item.name}${tag ? `, ${tag}` : ''}${cookLabel ? `, ${cookLabel}` : ''}`, details, hideNumbers ? '' : `${formatNumber(kcal, locale)} ${t('common.kcal')}`, lightText].filter(Boolean).join('. ')}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 72, paddingVertical: spacing.sm, opacity: pressed ? 0.6 : 1 })}
    >
      <FoodArt kind={foodArtFor({ name: item.name, group: item.quality?.group })} photo={foodPhotoFor(item.key)} photoUri={item.imageUrl} width={52} rounded={radius.md} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', flexShrink: 1 }} numberOfLines={3}>
            {item.name}
          </Text>
          {tag && <Badge label={tag} />}
          {cookLabel && <Badge label={cookLabel} color={c.text} />}
        </View>
        <Text style={{ color: c.textMuted, fontSize: font.meta }} numberOfLines={2}>
          {details}
        </Text>
        {!hideNumbers && stackKcal && (
          <Text style={{ color: c.text, fontWeight: '600', fontSize: font.body, fontVariant: ['tabular-nums'] }}>
            {formatNumber(kcal, locale)} <Text style={{ color: c.textMuted, fontWeight: '400', fontSize: font.small }}>{t('common.kcal')}</Text>
          </Text>
        )}
        {light && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <LightDot light={light} />
            <Text style={{ color: c.textMuted, fontSize: font.meta }}>{lightText}</Text>
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
        {!hideNumbers && !stackKcal && (
          <Text style={{ color: c.text, fontWeight: '600', fontSize: font.body, fontVariant: ['tabular-nums'] }}>
            {formatNumber(kcal, locale)} <Text style={{ color: c.textMuted, fontWeight: '400', fontSize: font.small }}>{t('common.kcal')}</Text>
          </Text>
        )}
        <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
      </View>
    </Pressable>
  );
}
