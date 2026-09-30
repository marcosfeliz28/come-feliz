import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { defaultServing, nutrientsForGrams } from '../lib/nutrition';
import type { FoodItem } from '../lib/types';
import { font, spacing, useColors } from '../theme';
import { Badge } from './ui';

export function FoodRow({ item, onPress }: { item: FoodItem; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const serving = defaultServing(item);
  const kcal = nutrientsForGrams(item.per100g, serving.grams).kcal;
  const tag =
    item.source === 'recipe' ? t('add.recipeTag') : item.source === 'custom' ? t('add.customTag') : item.source === 'ai' ? t('add.aiTag') : null;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, opacity: pressed ? 0.6 : 1 })}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Text style={{ color: c.text, fontSize: font.body, flexShrink: 1 }} numberOfLines={2}>
            {item.name}
          </Text>
          {tag && <Badge label={tag} />}
        </View>
        <Text style={{ color: c.textMuted, fontSize: font.small }} numberOfLines={1}>
          {[item.brand, serving.label].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <Text style={{ color: c.text, fontWeight: '600', fontSize: font.body }}>
        {formatNumber(kcal, locale)} <Text style={{ color: c.textMuted, fontWeight: '400', fontSize: font.small }}>{t('common.kcal')}</Text>
      </Text>
    </Pressable>
  );
}
