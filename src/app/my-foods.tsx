import { router, Stack, useFocusEffect } from 'expo-router';
import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, type ListRenderItemInfo } from 'react-native';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import type { EmptyObject } from '../components/approvedObjects';
import { EdBackBar, EdSubTitle } from '../components/edSubScreen';
import { CardRow, ListScreen } from '../components/ListScreen';
import { Button, Card, EmptyState, ErrorNote, ListRow, SectionTitle, type IconName } from '../components/ui';
import { listCustomFoods, listRecipes, type CustomFood, type Recipe } from '../db/repo';
import { useApp } from '../store/app';
import { currentLocale } from '../i18n';
import { loadKeepingData } from '../lib/loadGuard';
import { recipePerServing } from '../lib/foods';
import { formatNumber } from '../lib/format';
import type { Locale } from '../lib/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, useColors } from '../theme';

// Both sections share one virtualized list: titles, empty cards and card rows are cells.
type Row =
  | { kind: 'title'; key: string; text: string; first: boolean }
  | { kind: 'empty'; key: string; icon: IconName; text: string; object?: EmptyObject }
  | { kind: 'recipe'; key: string; id: number; name: string; kcal: number; grams: number; first: boolean; last: boolean }
  | { kind: 'food'; key: string; food: CustomFood; first: boolean; last: boolean };

const keyExtractor = (row: Row) => row.key;

export default function MyFoodsScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [foods, setFoods] = useState<CustomFood[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  /** Reading the foods and recipes failed: say so instead of «none yet», and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    void loadKeepingData(
      () => Promise.all([listCustomFoods(), listRecipes()]),
      ([f, r]) => {
        setFoods(f);
        setRecipes(r);
      },
      setLoadError,
    );
  }, []);
  useFocusEffect(load);

  // Per-serving totals are computed once per load, not on every render of a row.
  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [{ kind: 'title', key: 'title:recipes', text: t('add.recipeTag'), first: true }];
    if (recipes.length === 0 && !loadError) out.push({ kind: 'empty', key: 'empty:recipes', icon: 'book-outline', text: t('add.emptyRecipes'), object: TANDA3_OBJECTS.inv37.empty });
    recipes.forEach((r, i) => {
      const perServing = recipePerServing(r);
      out.push({
        kind: 'recipe',
        key: `recipe:${r.id}`,
        id: r.id,
        name: r.name,
        kcal: perServing.kcal,
        grams: perServing.grams,
        first: i === 0,
        last: i === recipes.length - 1,
      });
    });
    out.push({ kind: 'title', key: 'title:foods', text: t('add.tabs.mine'), first: false });
    if (foods.length === 0 && !loadError) out.push({ kind: 'empty', key: 'empty:foods', icon: 'create-outline', text: t('add.emptyMine'), object: TANDA3_OBJECTS.inv50.empty });
    foods.forEach((f, i) => out.push({ kind: 'food', key: `food:${f.id}`, food: f, first: i === 0, last: i === foods.length - 1 }));
    return out;
  }, [recipes, foods, loadError, t]);

  const renderItem = useCallback(
    ({ item: row }: ListRenderItemInfo<Row>) => {
      switch (row.kind) {
        case 'title':
          return (
            <View style={{ paddingTop: row.first ? 0 : spacing.lg, paddingBottom: spacing.lg }}>
              <SectionTitle>{row.text}</SectionTitle>
            </View>
          );
        case 'empty':
          return (
            <Card style={{ paddingVertical: spacing.xs }}>
              <EmptyState icon={row.icon} text={row.text} object={row.object} />
            </Card>
          );
        case 'recipe':
          return <RecipeRow id={row.id} name={row.name} kcal={row.kcal} grams={row.grams} first={row.first} last={row.last} locale={locale} />;
        case 'food':
          return <CustomFoodRow food={row.food} first={row.first} last={row.last} locale={locale} />;
      }
    },
    [locale],
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground, paddingTop: insets.top }}>
      <Stack.Screen options={{ headerShown: false }} />
      <EdBackBar fallback="/settings" />
    <ListScreen
      data={rows}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      initialNumToRender={14}
      ListHeaderComponent={
        <View style={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
          <EdSubTitle title={t('settings.myFoods')} />
          {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Button title={t('add.create')} icon="create-outline" small style={{ flex: 1 }} onPress={() => router.push('/custom-food')} />
            <Button title={t('add.createRecipe')} icon="book-outline" small variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/recipe')} />
          </View>
        </View>
      }
    />
    </View>
  );
}

const RecipeRow = memo(function RecipeRow({
  id,
  name,
  kcal,
  grams,
  first,
  last,
  locale,
}: {
  id: number;
  name: string;
  kcal: number;
  grams: number;
  first: boolean;
  last: boolean;
  locale: Locale;
}) {
  const { t } = useTranslation();
  const hideNumbers = useApp((s) => s.hideNumbers);
  return (
    <CardRow first={first} last={last}>
      <ListRow
        title={name}
        subtitle={hideNumbers ? `${t('recipe.perServing')}: ${formatNumber(grams, locale)} g` : `${t('recipe.perServing')}: ${formatNumber(kcal, locale)} kcal · ${formatNumber(grams, locale)} g`}
        chevron
        onPress={() => router.push({ pathname: '/recipe', params: { id: String(id) } })}
      />
    </CardRow>
  );
});

const CustomFoodRow = memo(function CustomFoodRow({ food, first, last, locale }: { food: CustomFood; first: boolean; last: boolean; locale: Locale }) {
  const hideNumbers = useApp((s) => s.hideNumbers);
  return (
    <CardRow first={first} last={last}>
      <ListRow
        title={food.name}
        subtitle={`${food.servingLabel}${hideNumbers ? '' : ` · ${formatNumber(food.kcal, locale)} kcal`}${food.brand ? ` · ${food.brand}` : ''}`}
        chevron
        onPress={() => router.push({ pathname: '/custom-food', params: { id: String(food.id) } })}
      />
    </CardRow>
  );
});
