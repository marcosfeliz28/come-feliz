import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View, type ListRenderItemInfo } from 'react-native';
import { Text } from '../components/typography';

import { FoodArt } from '../components/FoodArt';
import { ListScreen } from '../components/ListScreen';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { Button, Chip, EmptyState, ErrorNote, Field, InfoNote, Loading, PageHeader, Screen, Small, type IconName } from '../components/ui';
import { LOCAL_FOODS } from '../data/foods-latam';
import { getEntriesForDate, kvGet, kvSet, listFavoriteKeys, listFoodUseCounts, setFavorite } from '../db/repo';
import { currentLocale } from '../i18n';
import { dateParam } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { foodArtFor } from '../lib/foodArt';
import { foodPhotoFor } from '../lib/foodPhotoMatch';
import { formatNumber } from '../lib/format';
import { isMealType } from '../lib/meals';
import { mealSlotAt } from '../lib/mealSlots';
import { localFoodToItem } from '../lib/search';
import { isSuggestionSort, remainingToday, suggestFoods, SUGGESTION_SORTS, type Suggestion, type SuggestionSort } from '../lib/suggest';
import { MEAL_TYPES, type FoodCategory, type LogEntry, type MacroTotals, type MealType } from '../lib/types';
import { useApp } from '../store/app';
import { font, palettes, radius, spacing, typeSize, useColors } from '../theme';

/**
 * «¿Qué como ahora?» (improvement 22): foods from the app's list whose usual serving fits in what is
 * left today. Search and kind of food filter that real list; each idea opens its food screen, where
 * the serving is reviewed (and can be changed) before anything is logged.
 */

/** One icon per kind of food in the filter chips. */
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

/** Keeps a number and its unit on the same line. */
const NBSP = ' ';
const keyExtractor = (s: Suggestion) => s.key;
/** Ideas shown before «Explorar ideas» (board 3 shows two or three). */
const SHOWN = 3;
/** The heart sits on a light circle over the photo in both themes, so it keeps the light theme's brand color (5.4:1 on white). */
const HEART = palettes.light.primary;

export default function WhatToEatScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ date?: string; meal?: string }>();
  const date = dateParam(params.date);
  const goals = useApp((s) => s.goals);
  // «Ocultar calorías y números»: no calories left, calories or protein per idea.
  const hideNumbers = useApp((s) => s.hideNumbers);

  const [entries, setEntries] = useState<LogEntry[] | null>(null);
  const [query, setQuery] = useState('');
  /** A kind of food, or only the person's favorites (the same list as the heart on a food's screen). */
  const [category, setCategory] = useState<FoodCategory | 'favorites' | null>(null);
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
  // Point 81: by the clock (breakfast 5:00–10:30, lunch 11:30–15:00, dinner 18:00–21:30, else a snack); the ideas follow the chosen meal.
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : mealSlotAt());
  /** What to see first (kept on this phone between visits; food from here until chosen, as on board 3) and how often each food was logged. */
  const [sort, setSortState] = useState<SuggestionSort>('local');
  const [uses, setUses] = useState<Map<string, number>>(new Map());
  const setSort = (next: SuggestionSort) => {
    setSortState(next);
    kvSet('ideasSort', next).catch(() => {});
  };

  // Read the day again when coming back from the food screen: something may have been logged.
  /** Reading the day failed: the ideas depend on what is left today, so say so (with «Reintentar») instead of spinning. */
  const [loadError, setLoadError] = useState(false);
  const focused = useRef(false);
  const loadDay = useCallback(() => {
    void loadKeepingData(() => getEntriesForDate(date), setEntries, setLoadError, () => focused.current);
  }, [date]);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      focused.current = true;
      loadDay();
      Promise.all([listFoodUseCounts(), kvGet<unknown>('ideasSort'), listFavoriteKeys()])
        .then(([counts, saved, favs]) => {
          if (!alive) return;
          setUses(counts);
          if (isSuggestionSort(saved)) setSortState(saved);
          setFavorites(new Set(favs));
        })
        .catch(() => {});
      return () => {
        alive = false;
        focused.current = false;
      };
    }, [loadDay]),
  );

  const remaining = useMemo(
    () => remainingToday({ kcal: goals?.kcal ?? 2000, protein: goals?.protein ?? 0, carbs: goals?.carbs ?? 0, fat: goals?.fat ?? 0 }, entries ?? []),
    [goals, entries],
  );
  // Every kind that has something that fits (and the favorites, when one fits); a chosen one that no longer has anything goes back to all.
  const { categories, hasFavorites } = useMemo(() => suggestFoods(LOCAL_FOODS, remaining, locale, { favorites, meal }), [remaining, locale, favorites, meal]);
  const onlyFavorites = category === 'favorites' && hasFavorites;
  const activeCategory = category && category !== 'favorites' && categories.includes(category) ? category : null;
  const result = useMemo(
    () => suggestFoods(LOCAL_FOODS, remaining, locale, { query, category: activeCategory, limit: 20, sort, uses, favorites, onlyFavorites, meal }),
    [remaining, locale, query, activeCategory, sort, uses, favorites, onlyFavorites, meal],
  );

  const open = useCallback((s: Suggestion) => router.push({ pathname: '/food', params: { key: s.key, meal, date } }), [meal, date]);
  /** The heart on an idea: the same favorite as on the food's screen, saved on this phone. */
  const toggleFavorite = useCallback(
    (s: Suggestion) => {
      const local = LOCAL_FOODS.find((f) => `local:${f.id}` === s.key);
      if (!local) return;
      const next = !favorites.has(s.key);
      const update = (on: boolean) =>
        setFavorites((prev) => {
          const copy = new Set(prev);
          if (on) copy.add(s.key);
          else copy.delete(s.key);
          return copy;
        });
      update(next);
      setFavorite(localFoodToItem(local, locale), next).catch(() => update(!next));
    },
    [favorites, locale],
  );
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Suggestion>) => <IdeaCard item={item} onOpen={open} favorite={favorites.has(item.key)} onToggleFavorite={toggleFavorite} />,
    [open, favorites, toggleFavorite],
  );
  /** Board 3 shows a few ideas; «Explorar ideas» opens the rest, what is left today and the order. */
  const [explore, setExplore] = useState(false);

  if (!entries) {
    return loadError ? (
      <Screen>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={loadDay} />
      </Screen>
    ) : (
      <Loading />
    );
  }

  const goalReached = !(remaining.kcal > 0);
  const kcalLeft = formatNumber(Math.max(0, remaining.kcal), locale);
  const trimmed = query.trim();
  const searchElsewhere = () => router.push({ pathname: '/add', params: trimmed ? { meal, date, q: trimmed } : { meal, date } });
  const label = (text: string) => <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{text}</Text>;

  const header = (
    <View style={{ gap: spacing.lg, marginBottom: spacing.md }}>
      <PageHeader title={t('whatToEat.title')} subtitle={t('whatToEat.subtitle', { meal: t(`whatToEat.for.${meal}`) })} />
      {(explore || goalReached) && !hideNumbers && <BudgetCard remaining={remaining} />}
      {!goalReached && (
        <>
          <Field
            accessibilityLabel={t('whatToEat.search')}
            value={query}
            onChangeText={setQuery}
            placeholder={t('whatToEat.searchPlaceholder')}
            returnKeyType="search"
            autoCorrect={false}
            icon="search"
          />
          {categories.length > 0 && (
            <View style={{ gap: spacing.sm }}>
              {label(t('whatToEat.kind'))}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                <Chip label={t('whatToEat.categories.all')} selected={!activeCategory && !onlyFavorites} onPress={() => setCategory(null)} />
                {hasFavorites && (
                  <Chip icon="heart" label={t('whatToEat.favorites')} selected={onlyFavorites} onPress={() => setCategory('favorites')} />
                )}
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
          {/* One row each, scrolling sideways, so the ideas start sooner. */}
          <View style={{ gap: spacing.sm }}>
            {label(t('whatToEat.logTo'))}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
              {MEAL_TYPES.map((m) => (
                <Chip key={m} tone="strong" label={t(`meals.${m}`)} selected={meal === m} onPress={() => setMeal(m)} />
              ))}
            </ScrollView>
          </View>
          {explore && (
          <>
          <View style={{ gap: spacing.sm }}>
            {label(t('whatToEat.sortLabel'))}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
              {SUGGESTION_SORTS.map((o) => (
                <Chip key={o} label={t(`whatToEat.sort.${o}`)} selected={sort === o} onPress={() => setSort(o)} />
              ))}
            </ScrollView>
          </View>
          <Small>
            {`${
              sort === 'usual'
                ? t('whatToEat.orderUsual')
                : sort === 'local'
                  ? t('whatToEat.orderLocal')
                  : t(result.order === 'protein' ? 'whatToEat.orderProtein' : 'whatToEat.orderLight')
            } ${t('whatToEat.servingNote')}`}
          </Small>
          </>
          )}
        </>
      )}
    </View>
  );

  const empty = goalReached ? (
    <EmptyState icon="checkmark-circle-outline" object={HIGGSFIELD_EMPTY.whatToEat} text={t('whatToEat.goalReached')} />
  ) : (
    <View style={{ gap: spacing.md }}>
      <EmptyState icon="search" text={
          hideNumbers
            ? trimmed
              ? t('whatToEat.noneQueryHidden', { query: trimmed })
              : t('whatToEat.noneFitHidden')
            : trimmed
              ? t('whatToEat.noneQuery', { query: trimmed, kcal: kcalLeft })
              : t('whatToEat.noneFit', { kcal: kcalLeft })
        } />
      {trimmed ? <Button title={t('whatToEat.searchAll', { query: trimmed })} variant="secondary" icon="search" onPress={searchElsewhere} /> : null}
    </View>
  );

  const footer = (
    <View style={{ gap: spacing.md, marginTop: spacing.md }}>
      {!goalReached && result.items.length > SHOWN && (
        <Button
          title={t(explore ? 'whatToEat.exploreLess' : 'whatToEat.explore')}
          icon={explore ? 'chevron-up' : 'options-outline'}
          onPress={() => setExplore((v) => !v)}
          style={{ minHeight: 56 }}
        />
      )}
      <InfoNote tone="peach" icon="restaurant-outline" title={t('whatToEat.portionTitle')} text={t('whatToEat.portionText')} />
      <Small>{t('foodPhoto.ideasNote')}</Small>
      <Small>{t('whatToEat.preferencesNote')}</Small>
      <Button title={t('whatToEat.searchOther')} variant="secondary" icon="search" onPress={searchElsewhere} style={{ borderRadius: radius.lg }} />
      {result.items.length > 0 && <Small style={{ textAlign: 'center' }}>{t('whatToEat.source')}</Small>}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen options={{ title: '' }} />
      <ListScreen
        data={explore ? result.items : result.items.slice(0, SHOWN)}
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
        <Text style={{ color: c.onInverseMuted, fontSize: font.meta }}>{t(`macros.${key}`)}</Text>
        <Text style={{ color: c.onInverse, fontSize: font.body, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
          {over ? t('whatToEat.over', { amount: -v }) : t('whatToEat.left', { amount: v })}
        </Text>
      </View>
    );
  };
  return (
    <View style={{ backgroundColor: c.inverse, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.onInverseMuted, fontSize: font.meta }}>{t('whatToEat.fromToday')}</Text>
          <Text style={{ color: c.onInverse, fontSize: typeSize('body'), fontVariant: ['tabular-nums'] }}>
            <Text style={{ fontSize: typeSize('numLg'), fontWeight: '700' }}>{formatNumber(Math.max(0, remaining.kcal), locale)}</Text>
            {`${NBSP}${t('diary.remainingKcal')}`}
          </Text>
        </View>
        <Ionicons name="sparkles-outline" size={24} color={c.onInverse} accessibilityElementsHidden importantForAccessibility="no" />
      </View>
      <Pressable
        onPress={() => setShowMacros((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: showMacros }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={{ color: c.onInverse, fontSize: typeSize('label'), fontWeight: '600' }}>{t(showMacros ? 'whatToEat.hideMacros' : 'whatToEat.showMacros')}</Text>
        <Ionicons name={showMacros ? 'chevron-up' : 'chevron-down'} size={16} color={c.onInverse} accessibilityElementsHidden importantForAccessibility="no" />
      </Pressable>
      {showMacros && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>{(['protein', 'carbs', 'fat'] as const).map(macro)}</View>}
    </View>
  );
}

function useIdeaText(item: Suggestion) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const n = (v: number) => formatNumber(v, locale);
  const hideNumbers = useApp((s) => s.hideNumbers);
  return {
    hideNumbers,
    serving: `${item.servingLabel} · ${n(item.grams)}${NBSP}g`,
    kcal: `${n(item.kcal)}${NBSP}${t('common.kcal')}`,
    protein: t('whatToEat.protein', { amount: `${n(item.protein)}${NBSP}g` }),
    a11y: hideNumbers
      ? t('whatToEat.itemA11yHidden', { name: item.name, serving: item.servingLabel })
      : t('whatToEat.itemA11y', { name: item.name, serving: item.servingLabel, kcal: n(item.kcal), protein: n(item.protein) }),
  };
}

/**
 * One idea as on board 3: its picture on the left, name, portion and calories, and under them a
 * strip that says where it is from. The whole card opens the food to choose the portion.
 */
const IdeaCard = memo(function IdeaCard({
  item,
  onOpen,
  favorite,
  onToggleFavorite,
}: {
  item: Suggestion;
  onOpen: (s: Suggestion) => void;
  favorite: boolean;
  onToggleFavorite: (s: Suggestion) => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const text = useIdeaText(item);
  const local = item.category === 'dominican' || item.category === 'latin';
  return (
    <View style={{ marginBottom: spacing.md, backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border }}>
      <Pressable
        onPress={() => onOpen(item)}
        accessibilityRole="button"
        accessibilityLabel={text.a11y}
        accessibilityHint={t('whatToEat.viewPortion')}
        style={({ pressed }) => ({ padding: spacing.sm, gap: spacing.sm, borderRadius: radius.xl, opacity: pressed ? 0.75 : 1 })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          {/* At the top, so the heart button over it stays on the photo when the name takes several lines. */}
          <FoodArt kind={foodArtFor({ name: item.name })} photo={foodPhotoFor(item.key)} width={128} height={92} rounded={radius.lg} style={{ alignSelf: 'flex-start' }} />
          <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
            <Text style={{ color: c.text, fontSize: typeSize('subtitle'), fontWeight: '600' }}>{item.name}</Text>
            <Text style={{ color: c.textMuted, fontSize: font.meta }}>{text.serving}</Text>
            {!text.hideNumbers && <Text style={{ color: c.textMuted, fontSize: font.meta, fontVariant: ['tabular-nums'] }}>{`${text.kcal} · ${text.protein}`}</Text>}
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
          <Ionicons name="bulb-outline" size={16} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={{ flex: 1, color: c.text, fontSize: font.small }}>
            {local ? `${t('diary.ideasEyebrow')} · ${t(`whatToEat.categories.${item.category}`)}` : t(`whatToEat.categories.${item.category}`)}
          </Text>
        </View>
      </Pressable>
      {/* Beside the card's button, not inside it: two separate buttons for screen readers. */}
      <Pressable
        onPress={() => onToggleFavorite(item)}
        accessibilityRole="button"
        // The label says what a tap does («Quitar … de favoritos»), so it is not also announced as pressed.
        accessibilityLabel={t(favorite ? 'whatToEat.removeFavorite' : 'whatToEat.addFavorite', { name: item.name })}
        // A 48 dp target (point 87; the web measures the box, not hitSlop) with the same 36 dp light circle drawn inside it.
        style={({ pressed }) => ({
          position: 'absolute',
          top: spacing.sm - 2,
          left: spacing.sm - 2,
          width: 48,
          height: 48,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)' }}>
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color={HEART} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
      </Pressable>
    </View>
  );
});
