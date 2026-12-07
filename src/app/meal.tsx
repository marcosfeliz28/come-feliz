import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/typography';

import { MacroBar, MacroSplit } from '../components/charts';
import { FoodArt } from '../components/FoodArt';
import { LightDot, lightWords } from '../components/FoodLight';
import { MicrosCard } from '../components/MicrosCard';
import { PlateCard } from '../components/PlateCard';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { Button, Card, EmptyState, ErrorNote, Loading, PageHeader, Screen, SectionTitle, Small, useTextScale, WordFitText } from '../components/ui';
import { getEntriesForDate, getRecipe } from '../db/repo';
import { currentLocale } from '../i18n';
import { dateParam } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { formatDateLong, formatNumber } from '../lib/format';
import { foodArtFor } from '../lib/foodArt';
import { foodPhotoFor } from '../lib/foodPhotoMatch';
import { evaluateFood, plateOf, recipePlateItems, type FoodGroup, type PlateItem } from '../lib/foodQuality';
import { resolveFood } from '../lib/foods';
import { isMealType } from '../lib/meals';
import { menuText, whatsappShareUrl } from '../lib/menuShare';
import { macroEnergyShare, sumTotals } from '../lib/nutrition';
import type { FoodItem, LogEntry } from '../lib/types';
import { useAdvanced, useApp } from '../store/app';
import { font, radius, spacing, typeSize, useColors } from '../theme';

/**
 * «Tu plato»: one meal of one day. Its foods with their servings (each opens to change or delete
 * it), what the meal adds up to, where its calories come from, and its actions: add a food, copy
 * from another day, save it as a meal. Every number is the sum of what was logged.
 */

const NBSP = ' ';

type RecipeParts = { name: string; items: { grams: number; group: FoodGroup | null; liquid?: boolean }[] };

/** A recipe's ingredients with their groups (built-in and generic foods; the rest have none). */
async function recipeParts(key: string, locale: ReturnType<typeof currentLocale>): Promise<RecipeParts | null> {
  const recipe = await getRecipe(Number(key.slice('recipe:'.length)));
  if (!recipe) return null;
  const items = await Promise.all(
    recipe.items.map(async (i) => {
      const known = i.foodKey.startsWith('local:') || i.foodKey.startsWith('gen:') ? await resolveFood(i.foodKey, locale, '').catch(() => null) : null;
      return { grams: i.grams, group: known?.quality?.group ?? null, liquid: known?.quality?.liquid };
    }),
  );
  return { name: recipe.name, items };
}

export default function MealScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ date?: string; meal?: string }>();
  const date = dateParam(params.date);
  const meal = isMealType(params.meal) ? params.meal : 'lunch';
  const goals = useApp((s) => s.goals);
  const dataVersion = useApp((s) => s.dataVersion);
  const advanced = useAdvanced();
  const scale = useTextScale();
  const proteinSplit = useApp((s) => s.proteinSplit);
  const [entries, setEntries] = useState<LogEntry[] | null>(null);
  const showFoodLight = useApp((s) => s.showFoodLight);
  // «Ocultar calorías y números»: no calories, macros or protein targets on this screen.
  const hideNumbers = useApp((s) => s.hideNumbers);
  /** Each logged food as it is in the catalog (built-in and generic foods: group and traffic light). */
  const [catalog, setCatalog] = useState<Map<string, FoodItem | null>>(new Map());
  /** Logged recipes, with the group of each ingredient (for the plate: a recipe is split, never guessed). */
  const [recipes, setRecipes] = useState<Map<string, RecipeParts>>(new Map());

  useEffect(() => {
    if (!entries) return;
    let alive = true;
    const keys = [...new Set(entries.map((e) => e.foodKey))].filter((k) => k.startsWith('local:') || k.startsWith('gen:'));
    Promise.all(keys.map(async (k) => [k, await resolveFood(k, locale, '').catch(() => null)] as const)).then((pairs) => {
      if (alive) setCatalog(new Map(pairs));
    });
    const recipeKeys = [...new Set(entries.map((e) => e.foodKey))].filter((k) => k.startsWith('recipe:'));
    Promise.all(recipeKeys.map(async (k) => [k, await recipeParts(k, locale).catch(() => null)] as const)).then((pairs) => {
      if (alive) setRecipes(new Map(pairs.filter((p): p is [string, RecipeParts] => p[1] !== null)));
    });
    return () => {
      alive = false;
    };
  }, [entries, locale]);

  // Read again on focus (after editing a food) and when a copy or an undo changes the diary.
  /** Reading the meal failed: say so, keep what is on screen and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const focused = useRef(false);
  const load = useCallback(() => {
    void loadKeepingData(
      async () => (await getEntriesForDate(date)).filter((e) => e.meal === meal),
      setEntries,
      setLoadError,
      () => focused.current,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dataVersion: reload after copies and undos
  }, [date, meal, dataVersion]);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      load();
      return () => {
        focused.current = false;
      };
    }, [load]),
  );

  if (!entries) {
    return loadError ? (
      <Screen>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </Screen>
    ) : (
      <Loading />
    );
  }

  const name = t(`meals.${meal}`);
  const totals = sumTotals(entries);
  const plate = plateOf(
    entries.flatMap((e): PlateItem[] => {
      const recipe = recipes.get(e.foodKey);
      if (recipe) return recipePlateItems(e.grams, recipe);
      const quality = catalog.get(e.foodKey)?.quality;
      return [{ grams: e.grams, group: quality?.group ?? null, liquid: quality?.liquid }];
    }),
  );
  const lightOf = (e: LogEntry) => {
    const item = showFoodLight ? catalog.get(e.foodKey) : null;
    if (!item) return null;
    const evaluation = evaluateFood(item);
    return evaluation.light ? { light: evaluation.light, words: lightWords(t, evaluation, 'short') } : null;
  };
  const share = macroEnergyShare(totals);
  // Share of the day's goal with one decimal (770 of 2,000 → 38.5 %).
  const ofDay = goals && goals.kcal > 0 ? (totals.kcal / goals.kcal) * 100 : null;
  const n = (v: number, d = 0) => formatNumber(v, locale, d);

  const addFood = () => router.push({ pathname: '/add', params: { meal, date, focus: '1' } });
  const copy = () => router.push({ pathname: '/copy-meal', params: { meal, date } });
  const save = () => router.push({ pathname: '/save-meal', params: { meal, date } });
  const sendMenu = () => {
    const text = menuText(t('meal.menuTitle', { meal: name }), entries, (q, s) => `${formatNumber(q, locale, 2)} × ${s}`);
    Linking.openURL(whatsappShareUrl(text)).catch(() => Alert.alert(t('common.linkFailed')));
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('meal.eyebrow')} title={name} subtitle={formatDateLong(date, locale)} />

      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
      {entries.length === 0 && loadError ? null : entries.length === 0 ? (
        <View style={{ gap: spacing.md }}>
          <EmptyState icon="restaurant-outline" object={HIGGSFIELD_EMPTY.emptyPlate} text={t('meal.empty', { meal: name })} />
          <Button title={t('diary.addTo', { meal: name })} icon="add" onPress={addFood} style={{ borderRadius: radius.lg }} />
          <Button title={t('diary.copyFromDay')} variant="secondary" icon="copy-outline" onPress={copy} style={{ borderRadius: radius.lg }} />
        </View>
      ) : (
        <>
          {/* What the meal adds up to. */}
          {!hideNumbers && (
          <View
            accessible
            accessibilityLabel={t('meal.totalsA11y', { kcal: n(totals.kcal), protein: n(totals.protein), carbs: n(totals.carbs), fat: n(totals.fat) })}
            style={{ backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: spacing.xl - 4, gap: spacing.lg }}
          >
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm }}>
              <Text style={{ color: c.text, fontSize: font.body, fontVariant: ['tabular-nums'] }}>
                <Text style={{ fontSize: typeSize('numLg'), fontWeight: '700', letterSpacing: -0.8 }}>{n(totals.kcal)}</Text>
                {`${NBSP}${t('common.kcal')}`}
              </Text>
              {ofDay !== null && <Small>{t('meal.ofDay', { pct: n(ofDay, 1) })}</Small>}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
              {(
                [
                  ['protein', totals.protein, c.protein],
                  ['carbs', totals.carbs, c.carbs],
                  ['fat', totals.fat, c.fat],
                ] as const
              ).map(([key, value, color]) => (
                // The name on its own line (so «Carbohidratos» never runs into «Grasa»), the colour by the amount.
                <View key={key} style={{ flexGrow: 1, flexBasis: Math.round(84 * scale), minWidth: 0, gap: 2 }}>
                  <WordFitText text={t(`macros.${key}`)} style={{ color: c.textMuted, fontSize: font.meta }} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
                    <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{`${n(value)}${NBSP}g`}</Text>
                  </View>
                </View>
              ))}
            </View>
            {/* Point 87: the bar comes with its names and shares in words (the legend), not only three colors. */}
            {totals.kcal > 0 && (
              <View style={{ gap: spacing.sm }}>
                <Small>{t('meal.caloriesFrom')}</Small>
                <MacroSplit
                  protein={share.protein}
                  carbs={share.carbs}
                  fat={share.fat}
                  labels={{ protein: t('macros.protein'), carbs: t('macros.carbs'), fat: t('macros.fat') }}
                />
              </View>
            )}
          </View>
          )}

          {/* Plato Come Feliz (improvement 21): the meal by parts, by the grams logged. */}
          {plate && <PlateCard plate={plate} />}

          {/* The foods, each one editable. */}
          <Card style={{ paddingVertical: spacing.xs }}>
            <View style={{ paddingTop: spacing.md }}>
              <SectionTitle>{t('meal.foodsIn', { count: entries.length, meal: t(`meal.in.${meal}`) })}</SectionTitle>
            </View>
            {entries.map((e, i) => (
              <Pressable
                key={e.id}
                onPress={() => router.push({ pathname: '/food', params: { entryId: String(e.id) } })}
                accessibilityRole="button"
                accessibilityLabel={
                  (hideNumbers
                    ? `${e.name}, ${e.quantity === 1 ? e.servingLabel : `${n(e.quantity, 2)} × ${e.servingLabel}`}`
                    : t('meal.foodA11y', {
                        name: e.name,
                        serving: e.quantity === 1 ? e.servingLabel : `${n(e.quantity, 2)} × ${e.servingLabel}`,
                        kcal: n(e.kcal),
                        protein: n(e.protein),
                      })) + (lightOf(e) ? `. ${lightOf(e)!.words}` : '')
                }
                accessibilityHint={t('diary.editEntryHint')}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.md,
                  minHeight: 64,
                  paddingVertical: spacing.sm,
                  borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                  borderTopColor: c.border,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <FoodArt kind={foodArtFor({ name: e.name, group: catalog.get(e.foodKey)?.quality?.group })} photo={foodPhotoFor(e.foodKey)} width={52} rounded={radius.md} />
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{e.name}</Text>
                  <Text style={{ color: c.textMuted, fontSize: font.small }}>
                    {e.quantity === 1 ? e.servingLabel : `${n(e.quantity, 2)} × ${e.servingLabel}`}
                    {` · ${n(e.grams)}${NBSP}g`}
                    {e.brand ? ` · ${e.brand}` : ''}
                  </Text>
                  {lightOf(e) && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <LightDot light={lightOf(e)!.light} />
                      <Text style={{ color: c.textMuted, fontSize: font.small }}>{lightOf(e)!.words}</Text>
                    </View>
                  )}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  {!hideNumbers && (
                    <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                      {n(e.kcal)}
                      <Text style={{ fontWeight: '400', color: c.textMuted, fontSize: font.small }}>{`${NBSP}${t('common.kcal')}`}</Text>
                    </Text>
                  )}
                  <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
                </View>
              </Pressable>
            ))}
          </Card>

          {/* Avanzado: this meal's protein against the person's own split (or a way to set one). */}
          {advanced && !hideNumbers &&
            (proteinSplit && proteinSplit[meal] > 0 ? (
              <Card style={{ gap: spacing.sm }}>
                <MacroBar label={t('proteinSplit.mealTitle')} value={totals.protein} goal={proteinSplit[meal]} color={c.protein} />
                <Pressable onPress={() => router.push('/protein-split')} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
                  <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '700' }}>{t('proteinSplit.change')}</Text>
                </Pressable>
              </Card>
            ) : (
              <Button title={t('proteinSplit.setUp')} variant="secondary" icon="barbell-outline" onPress={() => router.push('/protein-split')} />
            ))}

          {advanced && <MicrosCard entries={entries} title={t('micros.mealTitle')} />}

          <View style={{ gap: spacing.sm }}>
            <Button title={t('diary.addTo', { meal: name })} icon="add" onPress={addFood} style={{ borderRadius: radius.lg }} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button title={t('diary.saveAsMeal')} variant="secondary" icon="bookmark-outline" onPress={save} style={{ flexGrow: 1, borderRadius: radius.lg }} />
              <Button title={t('diary.copyFromDay')} variant="secondary" icon="copy-outline" onPress={copy} style={{ flexGrow: 1, borderRadius: radius.lg }} />
            </View>
            <Button title={t('meal.sendMenu')} variant="ghost" icon="logo-whatsapp" onPress={sendMenu} />
          </View>
          <Small>{t('meal.note')}</Small>
        </>
      )}
    </Screen>
  );
}
