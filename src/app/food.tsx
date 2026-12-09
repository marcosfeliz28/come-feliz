import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '../components/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FoodArt, hasFoodPhoto } from '../components/FoodArt';
import { Body, Button, Card, EmptyState, ErrorNote, Field, IconButton, InfoNote, Loading, Screen, SectionTitle, Segmented, Small, SubHeading, useTextScale, WordFitText } from '../components/ui';
import {
  addEntry,
  cacheFood,
  type CustomPortion,
  deleteCustomPortion,
  deleteEntry,
  getEntry,
  isFavorite,
  listCustomPortions,
  type NewEntry,
  saveCustomPortion,
  setFavorite,
  updateEntry,
} from '../db/repo';
import { currentLocale } from '../i18n';
import { dateParam } from '../lib/dates';
import { todayRoute } from '../lib/diaryNavigation';
import { parseReference } from '../lib/dataSources';
import { foodArtFor } from '../lib/foodArt';
import { foodPhotoFor, type FoodPhotoMatch } from '../lib/foodPhotoMatch';
import { entryToItem, resolveFood } from '../lib/foods';
import { formatNumber, formatPortion } from '../lib/format';
import { openPage } from '../lib/links';
import { isMealType, suggestedMeal } from '../lib/meals';
import { hasOtherEnergy, microsForGrams, nutrientsForGrams } from '../lib/nutrition';
import { MEAL_TYPES, type FoodItem, type LogEntry, type MealType } from '../lib/types';
import { parseDecimal } from '../lib/units';
import { CUSTOM_PORTION_LIMITS, withinBackupLimit } from '../lib/validate';
import { useAddSession } from '../store/addSession';
import { useApp } from '../store/app';
import { usePlateDraft } from '../store/plateDraft';
import { useRecipeDraft } from '../store/recipeDraft';
import { font, radius, screenPadding, spacing, useColors } from '../theme';
import { FoodLightCard } from '../components/FoodLight';
import { evaluateFood } from '../lib/foodQuality';
import { ScreenImage } from '../components/ScreenImage';

export default function FoodScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  // `from=add`: opened from the food search, which stays open for the next food of the meal (point 70).
  const params = useLocalSearchParams<{ key?: string; entryId?: string; meal?: string; date?: string; mode?: string; from?: string }>();
  const recipeMode = params.mode === 'recipe';
  /** «Arma tu plato»: the food goes to the plate being put together, in the plate's meal. */
  const plateMode = params.mode === 'plate' && !params.entryId;
  const touchData = useApp((s) => s.touchData);
  const setUndo = useApp((s) => s.setUndo);
  const showFoodLight = useApp((s) => s.showFoodLight);
  // «Ocultar calorías y números»: no calories or macros of the food (the portion picker stays).
  const hideNumbers = useApp((s) => s.hideNumbers);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  /** A save in progress: a second tap (before the screen updates) doesn't log the food twice. */
  const savingRef = useRef(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const addRecipeItem = useRecipeDraft((s) => s.addItem);
  const addPlateItem = usePlateDraft((s) => s.add);

  const [loading, setLoading] = useState(true);
  /** Reading the food failed (not «it does not exist»): the note offers to read it again. */
  const [loadError, setLoadError] = useState(false);
  const [loadTick, setLoadTick] = useState(0);
  const [food, setFood] = useState<FoodItem | null>(null);
  const [entry, setEntry] = useState<LogEntry | null>(null);
  const [servingIndex, setServingIndex] = useState(0);
  const [quantityText, setQuantityText] = useState('1');
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());
  const [favorite, setFav] = useState(false);
  /** The food as it is now in the catalog (null when it no longer exists). */
  const [catalogFood, setCatalogFood] = useState<FoodItem | null>(null);
  const [saving, setSaving] = useState(false);
  /** The user's own household portions of this food ("1 cucharón de mi casa"), and the add form. */
  const [portions, setPortions] = useState<CustomPortion[]>([]);
  const [portionForm, setPortionForm] = useState<{ label: string; grams: string } | null>(null);
  /** The amount as shown when an entry was opened, to tell whether it was changed. */
  const loggedQuantityText = useRef<string | null>(null);

  useEffect(() => {
    if (food) listCustomPortions(food.key).then(setPortions).catch(() => {}); // keep the built-in portions if the saved ones cannot be read
  }, [food]);

  useEffect(() => {
    (async () => {
      const servingLabel = t('food.servingLabel');
      setLoadError(false);
      /** True once the food is on screen: a later read that fails (e.g. the favorite heart) must not hide it. */
      let foodShown = false;
      try {
      if (params.entryId) {
        const e = await getEntry(Number(params.entryId));
        if (e) {
          // Nutrition comes from what was logged (the snapshot), so editing an old entry never
          // rewrites its calories with today's version of the food or recipe.
          const snapshot = entryToItem(e);
          const current = await resolveFood(e.foodKey, locale, servingLabel);
          const labels = new Set(snapshot.servings.map((sv) => sv.label));
          const item = {
            ...snapshot,
            source: current?.source ?? snapshot.source,
            imageUrl: current?.imageUrl,
            // The logged serving comes first; other servings of the food are offered too.
            servings: [...snapshot.servings, ...(current?.servings ?? []).filter((sv) => !labels.has(sv.label))],
          };
          const idx = 0;
          setEntry(e);
          setCatalogFood(current);
          setFood(item);
          foodShown = true;
          setServingIndex(idx);
          const shown = String(Math.round(e.quantity * 100) / 100);
          loggedQuantityText.current = shown;
          setQuantityText(shown);
          setMeal(e.meal);
          setFav(await isFavorite(item.key));
        }
      } else if (params.key) {
        const item = await resolveFood(params.key, locale, servingLabel);
        setCatalogFood(item);
        setFood(item);
        foodShown = true;
        if (item) setFav(await isFavorite(item.key));
      }
      } catch (error) {
        // E.g. the bundled food list can't be opened: say so, with «Reintentar», instead of loading forever or «not found».
        console.warn('Food could not be loaded', error);
        if (!foodShown) setLoadError(true);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.entryId, params.key, loadTick]);

  const quantity = parseDecimal(quantityText);
  const validQty = Number.isFinite(quantity) && quantity > 0 && quantity <= 100;
  const servings = useMemo(() => {
    if (!food) return [];
    const labels = new Set(food.servings.map((s) => s.label));
    return [...food.servings, ...portions.filter((p) => !labels.has(p.label)).map((p) => ({ label: p.label, grams: p.grams }))];
  }, [food, portions]);
  const serving = servings[servingIndex];
  const customPortion = portions.find((p) => p.label === serving?.label && !food?.servings.some((s) => s.label === p.label)) ?? null;
  const grams = serving && validQty ? serving.grams * quantity : 0;
  const totals = useMemo(() => (food ? nutrientsForGrams(food.per100g, grams) : null), [food, grams]);
  // Whatever the diary saves must also fit in a backup: a huge amount of a dense food is refused here.
  const fitsBackup = !food || !totals || withinBackupLimit([grams, totals.kcal, totals.protein, totals.carbs, totals.fat, ...Object.values(microsForGrams(food.per100g, grams))]);

  // With no color too: the card says why (missing data, added sugar, no group…).
  const lightEvaluation = showFoodLight && catalogFood ? evaluateFood(catalogFood) : null;

  if (loading) return <Loading />;
  if (loadError) {
    return (
      <Screen>
        <ErrorNote
          text={t('common.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => {
            setLoading(true);
            setLoadTick((n) => n + 1);
          }}
        />
      </Screen>
    );
  }
  if (!food || !serving || !totals) {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" text={t('food.notFound')} />
      </Screen>
    );
  }

  const toggleFavorite = async () => {
    const next = !favorite;
    setFav(next);
    // Favorites keep the current version of the food, never an old entry's snapshot.
    await setFavorite(catalogFood ?? food, next);
  };

  const buildEntry = (): NewEntry => {
    // Editing an entry without touching its portion or amount (e.g. moving it to another meal) keeps its
    // logged values exactly: no rounding of the amount, no recalculation from a rebuilt food.
    if (entry && servingIndex === 0 && quantityText === loggedQuantityText.current) {
      const { id: _id, createdAt: _createdAt, ...logged } = entry;
      return { ...logged, meal };
    }
    return {
    date: entry?.date ?? dateParam(params.date),
    meal,
    foodKey: food.key,
    name: food.name,
    brand: food.brand ?? null,
    grams,
    servingLabel: serving.label,
    quantity,
    kcal: totals.kcal,
    protein: totals.protein,
    carbs: totals.carbs,
    fat: totals.fat,
    ...microsForGrams(food.per100g, grams),
    };
  };

  const save = async () => {
    if (!validQty || !fitsBackup || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      if (recipeMode) {
        addRecipeItem({ foodKey: food.key, name: food.name, grams, ...totals });
        router.dismissTo('/recipe');
        return;
      }
      if (plateMode) {
        if (!food.fromEntry && (food.source === 'brand' || food.source === 'off' || food.source === 'ai')) await cacheFood(food);
        const quality = catalogFood?.quality;
        addPlateItem({ ...buildEntry(), group: quality?.group ?? null, liquid: quality?.liquid });
        router.dismissTo('/plate');
        return;
      }
      // Network foods are cached so they can be logged again offline. Not when editing an old entry:
      // its snapshot would overwrite the current version of the product.
      if (!entry && !food.fromEntry && (food.source === 'brand' || food.source === 'off' || food.source === 'ai')) await cacheFood(food);
      if (entry) {
        await updateEntry(entry.id, buildEntry());
        touchData();
        router.back();
      } else {
        const saved = buildEntry();
        const id = await addEntry(saved);
        touchData();
        if (params.from === 'add') {
          // Back to the search of the same meal, which confirms it and offers «Añadir otro» or «Listo» (→ Hoy with Deshacer).
          useAddSession.getState().record({ id, name: food.name, meal: saved.meal, date: saved.date, portion: formatPortion(saved.quantity, saved.servingLabel, locale) });
          if (router.canGoBack()) router.back();
          else router.replace({ pathname: '/add', params: { meal: saved.meal, date: saved.date } });
          return;
        }
        // Back to Today (on the same day), with a confirmation that can undo exactly this entry.
        setUndo({ message: t('food.addedTo', { portion: formatPortion(saved.quantity, saved.servingLabel, locale), name: food.name, meal: t(`meals.${meal}`) }), ids: [id] });
        router.dismissTo(todayRoute(params.date));
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const remove = () => {
    if (!entry) return;
    Alert.alert(t('food.deleteEntryConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(entry.id);
          touchData();
          router.back();
        },
      },
    ]);
  };

  const step = (delta: number) => {
    const q = validQty ? quantity : 1;
    const next = Math.max(0.25, Math.round((q + delta) * 4) / 4);
    setQuantityText(String(next));
  };

  const f1 = (n: number) => formatNumber(n, locale, 1);

  const missingMicros = (['fiber', 'sugar', 'sodium'] as const).filter((k) => food.per100g[k] === undefined);
  const footerPad = Math.max(insets.bottom, spacing.md);
  const pad = screenPadding(width);
  const heroWidth = Math.min(width - pad * 2, 720);
  // The app's photo only for foods reviewed for it; a product's own photo comes first.
  const photo = food.imageUrl ? null : foodPhotoFor(food.key);
  const shownPhoto = hasFoodPhoto(photo) ? photo : null;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
    <Screen>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <IconButton icon={favorite ? 'heart' : 'heart-outline'} color={c.primary} label={t(favorite ? 'whatToEat.removeFavorite' : 'whatToEat.addFavorite', { name: food.name })} onPress={toggleFavorite} />
          ),
        }}
      />
      {/* The product's own photo, the app's photo or a drawing of the kind of food: never its portion. */}
      {food.imageUrl ? (
        <ScreenImage resizeMethod="resize" source={{ uri: food.imageUrl }} accessible={false} resizeMode="contain" style={{ width: '100%', height: 168, borderRadius: radius.xl, backgroundColor: c.surface }} />
      ) : (
        <View style={{ gap: spacing.xs }}>
          <FoodArt kind={foodArtFor({ name: food.name, group: catalogFood?.quality?.group })} photo={photo} width={heroWidth} height={150} rounded={radius.xl} />
          {/* Every photo says under it that it is illustrative (the owner's rule); one of another food of the group also says which. */}
          {/* The kind's photo (when the food has no reviewed one) is illustrative too: the note is always there. */}
          <Small>
            {shownPhoto?.group
              ? t('foodPhoto.groupNote', { group: t(`foodPhoto.group.${shownPhoto.group}`), shows: t(`foodPhoto.shows.${shownPhoto.kind}`) })
              : t('foodPhoto.note')}
          </Small>
        </View>
      )}
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm }}>
          <View style={{ flex: 1, minWidth: 180, gap: 4 }}>
            {!recipeMode && (
              <Text style={{ color: c.textMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: 1.4, textTransform: 'uppercase' }}>
                {entry ? t('food.eyebrowEdit') : t('food.eyebrowReview')}
              </Text>
            )}
            <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.page, fontWeight: '600', letterSpacing: -0.3 }}>
              {food.name}
            </Text>
            {food.brand ? <Body muted>{food.brand}</Body> : null}
          </View>
          <Pressable
            onPress={() => setSourceOpen((o) => !o)}
            accessibilityRole="button"
            accessibilityState={{ expanded: sourceOpen }}
            accessibilityLabel={t('food.sourceButtonA11y')}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              minHeight: 48,
              paddingHorizontal: spacing.md,
              borderRadius: radius.pill,
              backgroundColor: c.primarySoft,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '600' }}>{t('food.sourceButton')}</Text>
            <Ionicons name={sourceOpen ? 'chevron-up' : 'chevron-down'} size={16} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          </Pressable>
        </View>
        {sourceOpen && <SourcePanel food={food} photo={shownPhoto} />}
        {food.imageUrl && food.source === 'off' ? <Small>{t('food.offPhotoCredit')}</Small> : null}
      </View>

      {/* «Comparar con otro alimento» (improvement 3): only for a food of the catalog, not while editing an entry. */}
      {!recipeMode && !plateMode && !entry && catalogFood && (
        <Button
          title={t('compareFoods.start')}
          variant="secondary"
          icon="git-compare-outline"
          onPress={() => router.push({ pathname: '/add', params: { mode: 'compare', a: catalogFood.key } })}
        />
      )}

      {/* Portion, amount and meal straight on the page, as on board 2. */}
      <View style={{ gap: spacing.md }}>
        {/* The titles of this screen share one style: SubHeading, as «Comida» (QA 55). */}
        <SubHeading>{t('food.serving')}</SubHeading>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {servings.map((s, i) => {
            const active = i === servingIndex;
            return (
              <Pressable
                key={`${s.label}-${i}`}
                onPress={() => setServingIndex(i)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                // react-native-web 0.21 does not turn accessibilityState into aria-checked, so say it directly.
                aria-checked={active}
                style={{
                  minHeight: 48,
                  // A long portion name wraps inside the chip instead of running off the screen at 320.
                  maxWidth: '100%',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  justifyContent: 'center',
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  borderWidth: 1.5,
                  borderColor: active ? c.primary : c.border,
                  backgroundColor: active ? c.primarySoft : c.surface,
                }}
              >
                {/* The chosen portion shows a check as well as the color, so it reads without color. */}
                {active ? <Ionicons name="checkmark" size={20} color={c.text} accessibilityElementsHidden importantForAccessibility="no" /> : null}
                <Text style={{ flexShrink: 1, color: c.text, fontSize: font.body, fontWeight: active ? '600' : '500' }}>
                  {s.label}
                  {s.label !== '100 g' ? <Text style={{ color: c.textMuted }}> · {formatNumber(s.grams, locale)}{' '}g</Text> : null}
                </Text>
              </Pressable>
            );
          })}
          {portionForm === null && (
            <Pressable
              onPress={() => setPortionForm({ label: '', grams: '' })}
              accessibilityRole="button"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}
            >
              <Ionicons name="add" size={18} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={{ color: c.primary, fontWeight: '600' }}>{t('portions.add')}</Text>
            </Pressable>
          )}
        </View>
        {customPortion && portionForm === null && (
          <Pressable
            onPress={() =>
              Alert.alert(t('portions.deleteConfirm', { label: customPortion.label }), undefined, [
                { text: t('common.cancel'), style: 'cancel' },
                {
                  text: t('common.delete'),
                  style: 'destructive',
                  onPress: async () => {
                    await deleteCustomPortion(customPortion.id);
                    setServingIndex(0);
                    setPortions(await listCustomPortions(food.key));
                  },
                },
              ])
            }
            accessibilityRole="button"
            style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}
          >
            <Small style={{ color: c.danger }}>{t('portions.delete', { label: customPortion.label })}</Small>
          </Pressable>
        )}
        {portionForm && (
          <PortionForm
            form={portionForm}
            taken={food.servings.map((x) => x.label)}
            onChange={setPortionForm}
            onCancel={() => setPortionForm(null)}
            onSave={async (label, grams) => {
              try {
                await saveCustomPortion(food.key, label, grams);
              } catch {
                Alert.alert(t('common.error'), t('portions.saveError'));
                return;
              }
              const list = await listCustomPortions(food.key);
              setPortions(list);
              setPortionForm(null);
              const labels = new Set(food.servings.map((x) => x.label));
              const own = list.filter((p) => !labels.has(p.label)).findIndex((p) => p.label === label);
              setServingIndex(food.servings.length + Math.max(0, own));
            }}
          />
        )}

        <SubHeading>{t('food.quantity')}</SubHeading>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md }}>
          <Field
            accessibilityLabel={t('food.quantity')}
            value={quantityText}
            onChangeText={setQuantityText}
            keyboardType="decimal-pad"
            error={!validQty ? t('common.invalidNumber') : !fitsBackup ? t('food.quantityTooLarge') : null}
            containerStyle={{ flex: 1 }}
            selectTextOnFocus
          />
          <IconButton icon="remove-circle-outline" size={36} label={t('food.decrease')} onPress={() => step(-0.5)} />
          <IconButton icon="add-circle" size={36} label={t('food.increase')} onPress={() => step(0.5)} />
        </View>

        {!recipeMode && !plateMode && (
          <>
            <SubHeading>{t('food.meal')}</SubHeading>
            <Segmented<MealType> value={meal} onChange={setMeal} options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
          </>
        )}
      </View>

      {/* The traffic light of the food as it is in the catalog (improvement 24), below the portion so the main task comes first (point 82). */}
      {lightEvaluation && <FoodLightCard evaluation={lightEvaluation} />}

      {food.missing && food.missing.length > 0 && (
        <Card style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', borderColor: c.warning }}>
          <Ionicons name="warning-outline" size={22} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
          <Small style={{ flex: 1 }}>{t('food.incomplete', { fields: food.missing.map((m) => t(`macros.${m}`)).join(', ') })}</Small>
        </Card>
      )}

      {!hideNumbers && (
      <Card style={{ gap: spacing.md }}>
        <SectionTitle right={<Small>{t('food.forAmount', { grams: formatNumber(grams, locale) })}</Small>}>
          {t('food.nutrition')}
        </SectionTitle>
        <Text style={{ color: c.primary, fontSize: font.hero, fontWeight: '700' }}>
          {formatNumber(totals.kcal, locale)} <Text style={{ fontSize: font.body, color: c.textMuted }}>{t('common.kcal')}</Text>
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md }}>
          {/* A macro the product has no data for says «Sin dato», not «0 g» (point 69). */}
          <Macro first label={t('macros.protein')} value={food.missing?.includes('protein') ? t('micros.noData') : `${f1(totals.protein)} g`} />
          <Macro label={t('macros.carbs')} value={food.missing?.includes('carbs') ? t('micros.noData') : `${f1(totals.carbs)} g`} />
          <Macro label={t('macros.fat')} value={food.missing?.includes('fat') ? t('micros.noData') : `${f1(totals.fat)} g`} />
        </View>
        {/* Calories that no macro explains (alcohol, mostly): they count in the day's calories, not in the macros. */}
        {hasOtherEnergy(food) && <Small>{t('food.otherEnergy')}</Small>}
        {(food.per100g.fiber !== undefined || food.per100g.sugar !== undefined || food.per100g.sodium !== undefined) && (
          <View style={{ gap: 4 }}>
            {food.per100g.fiber !== undefined && <Small>{`${t('macros.fiber')}: ${f1((food.per100g.fiber * grams) / 100)} g`}</Small>}
            {food.per100g.sugar !== undefined && <Small>{`${t('macros.sugar')}: ${f1((food.per100g.sugar * grams) / 100)} g`}</Small>}
            {food.per100g.sodium !== undefined && (
              <Small>{`${t('macros.sodium')}: ${formatNumber((food.per100g.sodium * grams) / 100, locale)} mg`}</Small>
            )}
          </View>
        )}
        {/* What this food has no data for, inside the card (as on board 2). */}
        {missingMicros.length > 0 && (
          <InfoNote title={t('food.partialTitle')} text={t('food.partialText', { fields: missingMicros.map((m) => t(`macros.${m}`).toLowerCase()).join(', ') })} />
        )}
      </Card>
      )}

      {entry && <Button title={t('food.deleteEntry')} variant="ghost" icon="trash-outline" onPress={remove} />}
    </Screen>
    {/* Fixed at the bottom, above the keyboard and the phone's home bar. */}
    <View
      style={{
        paddingHorizontal: pad,
        paddingTop: spacing.md,
        paddingBottom: footerPad,
        backgroundColor: c.background,
        borderTopWidth: 1,
        borderTopColor: c.border,
      }}
    >
      <Button
        title={recipeMode ? t('food.addToRecipe') : plateMode ? t('plateBuilder.addToPlate') : entry ? t('food.update') : t('food.addToMeal', { meal: t(`meals.${meal}`) })}
        icon={entry ? 'checkmark' : 'add'}
        onPress={save}
        loading={saving}
        disabled={!validQty || !fitsBackup}
        style={{ alignSelf: 'center', width: '100%', maxWidth: 720 }}
      />
    </View>
    </KeyboardAvoidingView>
  );
}

/** One macro: its name over its amount, the three split by thin lines (as on board 2). */
function Macro({ label, value, first = false }: { label: string; value: string; first?: boolean }) {
  const c = useColors();
  const scale = useTextScale();
  return (
    <View
      style={{
        flexGrow: 1,
        flexBasis: Math.round(92 * scale),
        gap: 2,
        paddingLeft: first ? 0 : spacing.md,
        borderLeftWidth: first ? 0 : StyleSheet.hairlineWidth,
        borderLeftColor: c.border,
      }}
    >
      <WordFitText text={label} style={{ color: c.textMuted, fontSize: font.meta }} />
      <Text style={{ color: c.text, fontWeight: '600', fontSize: font.large }}>{value}</Text>
    </View>
  );
}

/**
 * «Ver fuente»: where the values come from (with the official record's page when there is one),
 * what they are measured on, and their limits. Only what the app knows; nothing is guessed.
 */
function SourcePanel({ food, photo }: { food: FoodItem; photo: FoodPhotoMatch | null }) {
  const { t } = useTranslation();
  const c = useColors();
  const reference = parseReference(food.reference);
  const row = (label: string, value: string) => (
    <View style={{ gap: 2 }}>
      <Text style={{ color: c.textMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' }}>{label}</Text>
      <Text style={{ color: c.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.45) }}>{value}</Text>
    </View>
  );
  return (
    <View style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.surfaceAlt }}>
      {row(t('food.sourceBase'), t(`food.source.${food.source}`))}
      {reference && (
        <View style={{ gap: 2 }}>
          {row(t('food.sourceRecord'), t('food.reference', { table: reference.table, id: reference.id }))}
          {reference.url ? (
            <Pressable onPress={() => openPage(reference.url as string)} accessibilityRole="link" style={{ minHeight: 48, justifyContent: 'center' }}>
              <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '600', textDecorationLine: 'underline' }}>{t('food.sourceOpen')}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
      {food.source === 'generic' && row(t('food.sourceVersion'), t('food.sourceVersionUsda'))}
      {row(t('food.sourcePrep'), t(`food.prep.${food.source}`))}
      {row(t('food.sourceLimits'), t('food.sourceLimitsText'))}
      {photo &&
        row(
          t('food.sourcePicture'),
          photo.group ? t('foodPhoto.groupNote', { group: t(`foodPhoto.group.${photo.group}`), shows: t(`foodPhoto.shows.${photo.kind}`) }) : t('foodPhoto.note'),
        )}
    </View>
  );
}

/** Form to add a household portion of this food: its name and how much it weighs. */
function PortionForm({
  form,
  taken,
  onChange,
  onCancel,
  onSave,
}: {
  form: { label: string; grams: string };
  /** The food's own portion names: a household portion can't reuse one (it would be hidden). */
  taken: readonly string[];
  onChange: (form: { label: string; grams: string }) => void;
  onCancel: () => void;
  onSave: (label: string, grams: number) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const label = form.label.trim();
  const grams = parseDecimal(form.grams);
  const gramsOk = Number.isFinite(grams) && grams >= CUSTOM_PORTION_LIMITS.grams.min && grams <= CUSTOM_PORTION_LIMITS.grams.max;
  const clash = taken.some((x) => x.toLocaleLowerCase() === label.toLocaleLowerCase());
  const valid = label.length > 0 && label.length <= CUSTOM_PORTION_LIMITS.label && !clash && gramsOk;
  return (
    <View style={{ gap: spacing.sm }}>
      <Small>{t('portions.hint')}</Small>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Field
          label={t('portions.name')}
          value={form.label}
          onChangeText={(v) => onChange({ ...form, label: v })}
          placeholder={t('portions.namePlaceholder')}
          maxLength={CUSTOM_PORTION_LIMITS.label}
          containerStyle={{ flex: 2 }}
          error={clash ? t('portions.taken') : null}
        />
        <Field
          label={t('portions.grams')}
          value={form.grams}
          onChangeText={(v) => onChange({ ...form, grams: v })}
          keyboardType="decimal-pad"
          suffix="g"
          containerStyle={{ flex: 1 }}
          error={form.grams.trim() && !gramsOk ? t('common.invalidNumber') : null}
        />
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Button title={t('common.cancel')} variant="ghost" small onPress={onCancel} style={{ flex: 1 }} />
        <Button
          title={t('portions.save')}
          small
          loading={saving}
          disabled={!valid || saving}
          style={{ flex: 1 }}
          onPress={async () => {
            setSaving(true);
            try {
              await onSave(label, Math.round(grams * 10) / 10);
            } finally {
              setSaving(false);
            }
          }}
        />
      </View>
    </View>
  );
}
