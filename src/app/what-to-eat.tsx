import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View, type ListRenderItemInfo } from 'react-native';

import { ListScreen } from '../components/ListScreen';
import { Eyebrow } from '../components/today';
import { Button, Chip, EmptyState, Field, Loading, Small, type IconName } from '../components/ui';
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
 * left today. Search and kind of food filter that real list; each idea opens its food screen, where
 * the serving is reviewed (and can be changed) before anything is logged.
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

/** Fish and seafood, and eggs, get their own icon; other protein foods (meats) a plate. */
const FISH = /pescado|at[uú]n|tilapia|salm[oó]n|camar[oó]n|sardina|bacalao|ceviche|mariscos|\bfish\b|tuna|shrimp|\bcod\b|salmon|sardine/i;
const EGG = /huevo|\bclara\b|\begg/i;
function ideaIcon(item: Suggestion): IconName {
  if (FISH.test(item.name)) return 'fish-outline';
  if (EGG.test(item.name)) return 'egg-outline';
  return item.category === 'protein' ? 'restaurant-outline' : CATEGORY_ICONS[item.category];
}

/** Keeps a number and its unit on the same line. */
const NBSP = ' ';
const keyExtractor = (s: Suggestion) => s.key;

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
    () => suggestFoods(LOCAL_FOODS, remaining, locale, { query, category: activeCategory, limit: 20 }),
    [remaining, locale, query, activeCategory],
  );

  const open = useCallback((s: Suggestion) => router.push({ pathname: '/food', params: { key: s.key, meal, date } }), [meal, date]);
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Suggestion>) => (index === 0 ? <FeaturedIdea item={item} onOpen={open} /> : <IdeaRow item={item} onOpen={open} />),
    [open],
  );

  if (!entries) return <Loading />;

  const goalReached = !(remaining.kcal > 0);
  const kcalLeft = formatNumber(Math.max(0, remaining.kcal), locale);
  const trimmed = query.trim();
  const searchElsewhere = () => router.push({ pathname: '/add', params: trimmed ? { meal, date, q: trimmed } : { meal, date } });
  const label = (text: string) => <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{text}</Text>;

  const header = (
    <View style={{ gap: spacing.lg, marginBottom: spacing.md }}>
      <View style={{ gap: 6 }}>
        <Eyebrow>{t('whatToEat.eyebrow')}</Eyebrow>
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.hero - 4, fontWeight: '800', letterSpacing: -1 }}>
          {t('whatToEat.title')}
        </Text>
        <Text style={{ color: c.textMuted, fontSize: font.body }}>{t('whatToEat.subtitle', { meal: t(`whatToEat.for.${meal}`) })}</Text>
      </View>
      <BudgetCard remaining={remaining} />
      {!goalReached && (
        <>
          <Field
            label={t('whatToEat.search')}
            value={query}
            onChangeText={setQuery}
            placeholder={t('whatToEat.searchPlaceholder')}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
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
          <View style={{ gap: spacing.sm }}>
            {label(t('whatToEat.logTo'))}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {MEAL_TYPES.map((m) => (
                <Chip key={m} tone="strong" label={t(`meals.${m}`)} selected={meal === m} onPress={() => setMeal(m)} />
              ))}
            </View>
          </View>
          <Small>{`${t(result.order === 'protein' ? 'whatToEat.orderProtein' : 'whatToEat.orderLight')} ${t('whatToEat.servingNote')}`}</Small>
        </>
      )}
    </View>
  );

  const empty = goalReached ? (
    <EmptyState icon="checkmark-circle-outline" text={t('whatToEat.goalReached')} />
  ) : (
    <View style={{ gap: spacing.md }}>
      <EmptyState icon="search" text={trimmed ? t('whatToEat.noneQuery', { query: trimmed, kcal: kcalLeft }) : t('whatToEat.noneFit', { kcal: kcalLeft })} />
      {trimmed ? <Button title={t('whatToEat.searchAll', { query: trimmed })} variant="secondary" icon="search" onPress={searchElsewhere} /> : null}
    </View>
  );

  const footer = (
    <View style={{ gap: spacing.md, marginTop: spacing.md }}>
      <Small>{t('whatToEat.preferencesNote')}</Small>
      <Button title={t('whatToEat.searchOther')} variant="secondary" icon="search" onPress={searchElsewhere} style={{ borderRadius: radius.lg }} />
      {result.items.length > 0 && <Small style={{ textAlign: 'center' }}>{t('whatToEat.source')}</Small>}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen options={{ title: '' }} />
      <ListScreen
        data={result.items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
      />
    </View>
  );
}

/** What is left today: calories first; the macros left fold out (said in words when over). */
function BudgetCard({ remaining }: { remaining: MacroTotals }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const [showMacros, setShowMacros] = useState(false);
  const macro = (key: 'protein' | 'carbs' | 'fat') => {
    const v = Math.round(remaining[key]);
    const over = v < 0;
    return (
      <View key={key} style={{ flexGrow: 1, flexBasis: 90, gap: 2 }}>
        <Text style={{ color: c.onInverseMuted, fontSize: font.small }}>{t(`macros.${key}`)}</Text>
        <Text style={{ color: c.onInverse, fontSize: font.body, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
          {over ? t('whatToEat.over', { amount: -v }) : t('whatToEat.left', { amount: v })}
        </Text>
      </View>
    );
  };
  return (
    <View style={{ backgroundColor: c.inverse, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.onInverseMuted, fontSize: font.small }}>{t('whatToEat.fromToday')}</Text>
          <Text style={{ color: c.onInverse, fontSize: font.small + 2, fontVariant: ['tabular-nums'] }}>
            <Text style={{ fontSize: font.title + 6, fontWeight: '800' }}>{formatNumber(Math.max(0, remaining.kcal), locale)}</Text>
            {`${NBSP}${t('diary.remainingKcal')}`}
          </Text>
        </View>
        <Ionicons name="sparkles-outline" size={24} color={c.onInverse} />
      </View>
      <Pressable
        onPress={() => setShowMacros((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: showMacros }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={{ color: c.onInverse, fontSize: font.small + 1, fontWeight: '700' }}>{t(showMacros ? 'whatToEat.hideMacros' : 'whatToEat.showMacros')}</Text>
        <Ionicons name={showMacros ? 'chevron-up' : 'chevron-down'} size={16} color={c.onInverse} />
      </Pressable>
      {showMacros && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>{(['protein', 'carbs', 'fat'] as const).map(macro)}</View>}
    </View>
  );
}

function useIdeaText(item: Suggestion) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const n = (v: number) => formatNumber(v, locale);
  return {
    serving: `${item.servingLabel} · ${n(item.grams)}${NBSP}g`,
    kcal: `${n(item.kcal)}${NBSP}${t('common.kcal')}`,
    protein: t('whatToEat.protein', { amount: `${n(item.protein)}${NBSP}g` }),
    a11y: t('whatToEat.itemA11y', { name: item.name, serving: item.servingLabel, kcal: n(item.kcal), protein: n(item.protein) }),
  };
}

function IdeaIcon({ item, size }: { item: Suggestion; size: number }) {
  const c = useColors();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: radius.lg, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name={ideaIcon(item)} size={Math.round(size * 0.45)} color={c.primary} />
    </View>
  );
}

/** The first idea, bigger, with its main button. */
const FeaturedIdea = memo(function FeaturedIdea({ item, onOpen }: { item: Suggestion; onOpen: (s: Suggestion) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const text = useIdeaText(item);
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        padding: spacing.lg,
        gap: spacing.md,
        marginBottom: spacing.md,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <IdeaIcon item={item} size={64} />
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Eyebrow>{t('whatToEat.firstIdea')}</Eyebrow>
          <Text style={{ color: c.text, fontSize: font.large + 2, fontWeight: '800', letterSpacing: -0.3 }}>{item.name}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }}>{text.serving}</Text>
        </View>
      </View>
      <Text style={{ color: c.textMuted, fontSize: font.small + 1, fontVariant: ['tabular-nums'] }}>
        <Text style={{ color: c.primary, fontSize: font.large, fontWeight: '800' }}>{text.kcal}</Text>
        {` · ${text.protein}`}
      </Text>
      <Button title={t('whatToEat.viewAndAdjust')} icon="arrow-forward" onPress={() => onOpen(item)} accessibilityLabel={text.a11y} style={{ borderRadius: radius.lg }} />
    </View>
  );
});

/** Every other idea, compact, with a text button. */
const IdeaRow = memo(function IdeaRow({ item, onOpen }: { item: Suggestion; onOpen: (s: Suggestion) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const text = useIdeaText(item);
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
      }}
    >
      <IdeaIcon item={item} size={56} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '800' }}>{item.name}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{text.serving}</Text>
        <Text style={{ color: c.text, fontSize: font.small, fontVariant: ['tabular-nums'] }}>{`${text.kcal} · ${text.protein}`}</Text>
        <Pressable
          onPress={() => onOpen(item)}
          accessibilityRole="button"
          accessibilityLabel={text.a11y}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 48, alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{t('whatToEat.viewPortion')}</Text>
          <Ionicons name="chevron-forward" size={16} color={c.primary} />
        </Pressable>
      </View>
    </View>
  );
});
