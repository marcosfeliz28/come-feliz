import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View, type ListRenderItemInfo } from 'react-native';

import { ListScreen } from '../components/ListScreen';
import { Button, Chip, EmptyState, Field, Loading, Segmented, Small, type IconName } from '../components/ui';
import { LOCAL_FOODS } from '../data/foods-latam';
import { getEntriesForDate } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatNumber } from '../lib/format';
import { isMealType, suggestedMeal } from '../lib/meals';
import { remainingToday, suggestFoods, type Suggestion } from '../lib/suggest';
import { MEAL_TYPES, type FoodCategory, type LogEntry, type MacroTotals, type MealType } from '../lib/types';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

/**
 * «¿Qué como ahora?» (improvement 22): foods from the app's list whose usual serving fits in what is
 * left today. Search and kind of food filter that real list; tapping one opens the food screen,
 * where the serving is reviewed (and can be changed) before anything is logged.
 */

/** One icon per kind of food, from the same icon set as the rest of the app (no photos yet). */
const CATEGORY_ICONS: Record<FoodCategory, IconName> = {
  dominican: 'restaurant-outline',
  latin: 'earth-outline',
  protein: 'egg-outline',
  vegetable: 'leaf-outline',
  fruit: 'nutrition-outline',
  grain: 'basket-outline',
  dairy: 'cube-outline',
  snack: 'fast-food-outline',
  drink: 'cafe-outline',
  sweet: 'ice-cream-outline',
  fat: 'water-outline',
  other: 'ellipse-outline',
};

const keyExtractor = (s: Suggestion) => s.key;
/** Keeps a number and its unit on the same line. */
const NBSP = '\u00A0';

export default function WhatToEatScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ date?: string; meal?: string }>();
  const date = params.date ?? todayKey();
  const goals = useApp((s) => s.goals);

  const [entries, setEntries] = useState<LogEntry[] | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | null>(null);
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());

  // Read the day again when coming back from the food screen: something may have been logged.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getEntriesForDate(date).then((e) => {
        if (alive) setEntries(e);
      });
      return () => {
        alive = false;
      };
    }, [date]),
  );

  const remaining = useMemo(
    () => remainingToday({ kcal: goals?.kcal ?? 2000, protein: goals?.protein ?? 0, carbs: goals?.carbs ?? 0, fat: goals?.fat ?? 0 }, entries ?? []),
    [goals, entries],
  );
  // Every kind that has something that fits; a chosen kind that no longer has anything goes back to all.
  const categories = useMemo(() => suggestFoods(LOCAL_FOODS, remaining, locale).categories, [remaining, locale]);
  const activeCategory = category && categories.includes(category) ? category : null;
  const result = useMemo(
    () => suggestFoods(LOCAL_FOODS, remaining, locale, { query, category: activeCategory }),
    [remaining, locale, query, activeCategory],
  );

  const open = useCallback((s: Suggestion) => router.push({ pathname: '/food', params: { key: s.key, meal, date } }), [meal, date]);
  const renderItem = useCallback(({ item }: ListRenderItemInfo<Suggestion>) => <SuggestionRow item={item} onOpen={open} />, [open]);

  if (!entries) return <Loading />;

  const goalReached = !(remaining.kcal > 0);
  const kcalLeft = formatNumber(Math.max(0, remaining.kcal), locale);
  const trimmed = query.trim();
  const label = (text: string) => <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '700' }}>{text}</Text>;

  const header = (
    <View style={{ gap: spacing.lg, marginBottom: spacing.md }}>
      <LeftCard remaining={remaining} />
      {!goalReached && (
        <>
          <Field
            value={query}
            onChangeText={setQuery}
            placeholder={t('whatToEat.searchPlaceholder')}
            accessibilityLabel={t('whatToEat.search')}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          <View style={{ gap: spacing.sm }}>
            {label(t('whatToEat.logTo'))}
            <Segmented<MealType> value={meal} onChange={setMeal} options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
          </View>
          {categories.length > 0 && (
            <View style={{ gap: spacing.sm }}>
              {label(t('whatToEat.kind'))}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                <Chip label={t('whatToEat.categories.all')} selected={!activeCategory} onPress={() => setCategory(null)} />
                {categories.map((cat) => (
                  <Chip
                    key={cat}
                    icon={CATEGORY_ICONS[cat]}
                    label={t(`whatToEat.categories.${cat}`)}
                    selected={activeCategory === cat}
                    onPress={() => setCategory(cat)}
                  />
                ))}
              </ScrollView>
            </View>
          )}
          <Small>{`${t(result.order === 'protein' ? 'whatToEat.orderProtein' : 'whatToEat.orderLight')} ${t('whatToEat.servingNote')}`}</Small>
        </>
      )}
    </View>
  );

  const empty = goalReached ? (
    <View style={{ gap: spacing.md }}>
      <EmptyState icon="checkmark-circle-outline" text={t('whatToEat.goalReached')} />
      <Button title={t('whatToEat.logSomething')} variant="secondary" icon="add" onPress={() => router.push({ pathname: '/add', params: { meal, date } })} />
    </View>
  ) : (
    <View style={{ gap: spacing.md }}>
      <EmptyState icon="search" text={trimmed ? t('whatToEat.noneQuery', { query: trimmed, kcal: kcalLeft }) : t('whatToEat.noneFit', { kcal: kcalLeft })} />
      <Button
        title={trimmed ? t('whatToEat.searchAll', { query: trimmed }) : t('whatToEat.logSomething')}
        variant="secondary"
        icon={trimmed ? 'search' : 'add'}
        onPress={() => router.push({ pathname: '/add', params: trimmed ? { meal, date, q: trimmed } : { meal, date } })}
      />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen options={{ title: t('whatToEat.title') }} />
      <ListScreen
        data={result.items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={result.items.length > 0 ? <Small style={{ textAlign: 'center', marginTop: spacing.md }}>{t('whatToEat.source')}</Small> : null}
      />
    </View>
  );
}

/** What is left today: calories big, the three macros in words ("de más" when over, not only a color). */
function LeftCard({ remaining }: { remaining: MacroTotals }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const macro = (key: 'protein' | 'carbs' | 'fat') => {
    const v = Math.round(remaining[key]);
    const over = v < 0;
    return (
      <View key={key} style={{ flexGrow: 1, flexBasis: 90, gap: 2 }}>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{t(`macros.${key}`)}</Text>
        <Text style={{ color: over ? c.warningText : c.text, fontSize: font.body, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
          {over ? t('whatToEat.over', { amount: -v }) : t('whatToEat.left', { amount: v })}
        </Text>
      </View>
    );
  };
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        padding: spacing.lg,
        gap: spacing.md,
      }}
    >
      <Text style={{ color: c.textMuted, fontSize: font.small + 1 }}>{t('whatToEat.youHave')}</Text>
      <Text style={{ color: c.text, fontSize: font.hero, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
        {formatNumber(Math.max(0, remaining.kcal), locale)} <Text style={{ fontSize: font.body, fontWeight: '600', color: c.textMuted }}>{t('common.kcal')}</Text>
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>{(['protein', 'carbs', 'fat'] as const).map(macro)}</View>
    </View>
  );
}

const SuggestionRow = memo(function SuggestionRow({ item, onOpen }: { item: Suggestion; onOpen: (s: Suggestion) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const n = (v: number) => formatNumber(v, locale);
  return (
    <Pressable
      onPress={() => onOpen(item)}
      accessibilityRole="button"
      accessibilityLabel={t('whatToEat.itemA11y', { name: item.name, serving: item.servingLabel, kcal: n(item.kcal), protein: n(item.protein) })}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
        backgroundColor: c.surface,
        borderRadius: radius.lg,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ width: 52, height: 52, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={CATEGORY_ICONS[item.category]} size={26} color={c.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{`${item.servingLabel} · ${n(item.grams)}${NBSP}g`}</Text>
        <Text style={{ color: c.text, fontSize: font.small, fontVariant: ['tabular-nums'] }}>
          <Text style={{ fontSize: font.body, fontWeight: '800' }}>{n(item.kcal)}</Text>
          {`${NBSP}${t('common.kcal')} · ${t('macros.proteinShort')}${NBSP}`}
          <Text style={{ fontWeight: '700' }}>{`${n(item.protein)}${NBSP}g`}</Text>
          {` · ${t('macros.carbsShort')}${NBSP}${n(item.carbs)}${NBSP}g · ${t('macros.fatShort')}${NBSP}${n(item.fat)}${NBSP}g`}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 }}>
          <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '700' }}>{t('whatToEat.viewPortion')}</Text>
          <Ionicons name="chevron-forward" size={14} color={c.primary} />
        </View>
      </View>
    </Pressable>
  );
});
