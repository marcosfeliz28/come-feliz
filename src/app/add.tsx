import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { FoodRow } from '../components/FoodRow';
import { Divider, EmptyState, Field, Segmented, Small, type IconName } from '../components/ui';
import { LOCAL_FOODS } from '../data/foods-latam';
import { getRecentEntries, listCustomFoods, listRecipes } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { customFoodToItem, entryToItem, listFavoriteFoods, recipeToItem, rememberFood } from '../lib/foods';
import { isMealType } from '../lib/meals';
import { searchProducts } from '../lib/openfoodfacts';
import { searchItems, searchLocalFoods } from '../lib/search';
import type { FoodItem } from '../lib/types';
import { font, radius, spacing, useColors } from '../theme';

type Tab = 'search' | 'recent' | 'favorites' | 'mine';

export default function AddScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ meal?: string; date?: string; mode?: string }>();
  const meal = isMealType(params.meal) ? params.meal : 'snack';
  const date = params.date ?? todayKey();
  const recipeMode = params.mode === 'recipe';

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('recent');
  const [recent, setRecent] = useState<FoodItem[]>([]);
  const [favorites, setFavorites] = useState<FoodItem[]>([]);
  const [mine, setMine] = useState<FoodItem[]>([]);
  const [online, setOnline] = useState<{ query: string; items: FoodItem[] } | null>(null);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const servingLabel = t('food.servingLabel');

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [entries, favs, customs, recipes] = await Promise.all([
          getRecentEntries(),
          listFavoriteFoods(locale, servingLabel),
          listCustomFoods(),
          listRecipes(),
        ]);
        setRecent(entries.filter((e) => !recipeMode || !e.foodKey.startsWith('recipe:')).map(entryToItem));
        setFavorites(favs.filter((f) => !recipeMode || f.source !== 'recipe'));
        setMine([
          ...customs.map(customFoodToItem),
          ...(recipeMode ? [] : recipes.filter((r) => r.items.length > 0).map((r) => recipeToItem(r, servingLabel))),
        ]);
      })();
    }, [locale, servingLabel, recipeMode]),
  );

  useEffect(() => () => abortRef.current?.abort(), []);

  const trimmed = query.trim();
  const searching = trimmed.length >= 2;

  const localResults = useMemo(() => (searching ? searchLocalFoods(LOCAL_FOODS, trimmed, locale) : []), [searching, trimmed, locale]);
  const mineResults = useMemo(() => (searching ? searchItems(mine, trimmed) : []), [searching, trimmed, mine]);

  const searchOnline = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setOnlineLoading(true);
    setOnlineError(false);
    try {
      const items = await searchProducts(trimmed, locale, servingLabel, controller.signal);
      setOnline({ query: trimmed, items });
    } catch (e) {
      if (!controller.signal.aborted) setOnlineError(true);
    } finally {
      if (!controller.signal.aborted) setOnlineLoading(false);
    }
  };

  const open = (item: FoodItem) => {
    rememberFood(item);
    router.push({ pathname: '/food', params: { key: item.key, meal, date, mode: recipeMode ? 'recipe' : 'log' } });
  };

  const actions: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: 'barcode-outline', label: t('add.scan'), onPress: () => router.push({ pathname: '/scan', params: { meal, date, mode: recipeMode ? 'recipe' : 'log' } }) },
    ...(recipeMode
      ? []
      : [{ icon: 'camera' as IconName, label: t('add.photo'), onPress: () => router.push({ pathname: '/photo', params: { meal, date } }) }]),
    { icon: 'create-outline', label: t('add.create'), onPress: () => router.push({ pathname: '/custom-food', params: recipeMode ? { mode: 'recipe' } : { meal, date } }) },
    ...(recipeMode
      ? []
      : [{ icon: 'book-outline' as IconName, label: t('add.createRecipe'), onPress: () => router.push({ pathname: '/recipe', params: { meal, date } }) }]),
  ];

  const list = (items: FoodItem[], empty: string, icon: IconName) =>
    items.length === 0 ? (
      <EmptyState icon={icon} text={empty} />
    ) : (
      items.map((item, i) => (
        <View key={item.key}>
          {i > 0 && <Divider />}
          <FoodRow item={item} onPress={() => open(item)} />
        </View>
      ))
    );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen options={{ title: recipeMode ? t('add.titleRecipe') : t('add.titleLog', { meal: t(`meals.${meal}`) }) }} />
      <View style={{ padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.sm }}>
        <Field
          value={query}
          onChangeText={(q) => {
            setQuery(q);
            if (q.trim().length >= 2) setTab('search');
          }}
          placeholder={t('add.searchPlaceholder')}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
          onSubmitEditing={() => searching && searchOnline()}
          accessibilityLabel={t('add.searchPlaceholder')}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {actions.map((a) => (
            <Pressable
              key={a.label}
              onPress={a.onPress}
              accessibilityRole="button"
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
                borderRadius: radius.pill,
                backgroundColor: c.primarySoft,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Ionicons name={a.icon} size={18} color={c.primary} />
              <Text style={{ color: c.text, fontWeight: '600', fontSize: font.small + 1 }}>{a.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
        {!searching && (
          <Segmented<Tab>
            value={tab === 'search' ? 'recent' : tab}
            onChange={setTab}
            options={[
              { value: 'recent', label: t('add.tabs.recent') },
              { value: 'favorites', label: t('add.tabs.favorites') },
              { value: 'mine', label: t('add.tabs.mine') },
            ]}
          />
        )}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl * 2 }} keyboardShouldPersistTaps="handled">
        {searching ? (
          <>
            {mineResults.length > 0 && (
              <>
                <SectionLabel text={t('add.myResults')} />
                {list(mineResults, '', 'search')}
              </>
            )}
            {localResults.length > 0 && (
              <>
                <SectionLabel text={t('add.localResults')} />
                {list(localResults, '', 'search')}
              </>
            )}
            {mineResults.length === 0 && localResults.length === 0 && !online?.items.length && (
              <EmptyState icon="search" text={t('add.noResults', { query: trimmed })} />
            )}

            <SectionLabel text={t('add.onlineResults')} />
            {online?.query === trimmed ? (
              online.items.length === 0 ? (
                <Small>{t('add.noOnlineResults')}</Small>
              ) : (
                list(online.items, '', 'search')
              )
            ) : onlineLoading ? (
              <ActivityIndicator color={c.primary} style={{ marginVertical: spacing.lg }} />
            ) : (
              <Pressable
                onPress={searchOnline}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.sm,
                  paddingVertical: spacing.md,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Ionicons name="globe-outline" size={20} color={c.primary} />
                <Text style={{ color: c.primary, fontWeight: '600', fontSize: font.body, flex: 1 }}>
                  {t('add.searchOnline', { query: trimmed })}
                </Text>
              </Pressable>
            )}
            {onlineError && <Small style={{ color: c.danger }}>{t('add.networkError')}</Small>}
          </>
        ) : tab === 'favorites' ? (
          list(favorites, t('add.emptyFavorites'), 'star-outline')
        ) : tab === 'mine' ? (
          list(mine, t('add.emptyMine'), 'create-outline')
        ) : (
          list(recent, t('add.emptyRecent'), 'time-outline')
        )}
        {query.trim().length === 1 && <Small>{t('add.typeToSearch')}</Small>}
      </ScrollView>
    </View>
  );
}

function SectionLabel({ text }: { text: string }) {
  const c = useColors();
  return (
    <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '700', textTransform: 'uppercase', marginTop: spacing.lg, marginBottom: spacing.xs }}>
      {text}
    </Text>
  );
}
