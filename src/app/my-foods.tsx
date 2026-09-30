import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button, Card, Divider, EmptyState, ListRow, Screen, SectionTitle } from '../components/ui';
import { listCustomFoods, listRecipes, type CustomFood, type Recipe } from '../db/repo';
import { currentLocale } from '../i18n';
import { recipeTotalGrams } from '../lib/foods';
import { formatNumber } from '../lib/format';
import { sumTotals } from '../lib/nutrition';
import { spacing } from '../theme';

export default function MyFoodsScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const [foods, setFoods] = useState<CustomFood[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([listCustomFoods(), listRecipes()]).then(([f, r]) => {
        setFoods(f);
        setRecipes(r);
      });
    }, []),
  );

  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Button title={t('add.create')} icon="create-outline" small style={{ flex: 1 }} onPress={() => router.push('/custom-food')} />
        <Button title={t('add.createRecipe')} icon="book-outline" small variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/recipe')} />
      </View>

      <SectionTitle>{t('add.recipeTag')}</SectionTitle>
      <Card style={{ paddingVertical: spacing.xs }}>
        {recipes.length === 0 ? (
          <EmptyState icon="book-outline" text={t('add.emptyMine')} />
        ) : (
          recipes.map((r, i) => {
            const totals = sumTotals(r.items);
            const perServing = totals.kcal / Math.max(r.servings, 1);
            return (
              <View key={r.id}>
                {i > 0 && <Divider />}
                <ListRow
                  title={r.name}
                  subtitle={`${t('recipe.perServing')}: ${formatNumber(perServing, locale)} kcal · ${formatNumber(recipeTotalGrams(r) / Math.max(r.servings, 1), locale)} g`}
                  chevron
                  onPress={() => router.push({ pathname: '/recipe', params: { id: String(r.id) } })}
                />
              </View>
            );
          })
        )}
      </Card>

      <SectionTitle>{t('add.tabs.mine')}</SectionTitle>
      <Card style={{ paddingVertical: spacing.xs }}>
        {foods.length === 0 ? (
          <EmptyState icon="create-outline" text={t('add.emptyMine')} />
        ) : (
          foods.map((f, i) => (
            <View key={f.id}>
              {i > 0 && <Divider />}
              <ListRow
                title={f.name}
                subtitle={`${f.servingLabel} · ${formatNumber(f.kcal, locale)} kcal${f.brand ? ` · ${f.brand}` : ''}`}
                chevron
                onPress={() => router.push({ pathname: '/custom-food', params: { id: String(f.id) } })}
              />
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}
