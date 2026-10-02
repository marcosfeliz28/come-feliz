import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Pressable, Text, View } from 'react-native';

import { Body, Button, Card, EmptyState, Field, IconButton, Loading, Screen, Segmented, Small, useTextScale } from '../components/ui';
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
import { todayKey } from '../lib/dates';
import { parseReference } from '../lib/dataSources';
import { entryToItem, resolveFood } from '../lib/foods';
import { formatNumber } from '../lib/format';
import { isMealType } from '../lib/meals';
import { microsForGrams, nutrientsForGrams } from '../lib/nutrition';
import { MEAL_TYPES, type FoodItem, type LogEntry, type MealType } from '../lib/types';
import { parseDecimal } from '../lib/units';
import { CUSTOM_PORTION_LIMITS } from '../lib/validate';
import { useApp } from '../store/app';
import { useRecipeDraft } from '../store/recipeDraft';
import { font, radius, spacing, useColors } from '../theme';
import { FoodLightCard } from '../components/FoodLight';
import { foodLight } from '../lib/foodQuality';

export default function FoodScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ key?: string; entryId?: string; meal?: string; date?: string; mode?: string }>();
  const recipeMode = params.mode === 'recipe';
  const touchData = useApp((s) => s.touchData);
  const showFoodLight = useApp((s) => s.showFoodLight);
  const addRecipeItem = useRecipeDraft((s) => s.addItem);

  const [loading, setLoading] = useState(true);
  const [food, setFood] = useState<FoodItem | null>(null);
  const [entry, setEntry] = useState<LogEntry | null>(null);
  const [servingIndex, setServingIndex] = useState(0);
  const [quantityText, setQuantityText] = useState('1');
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : 'snack');
  const [favorite, setFav] = useState(false);
  /** The food as it is now in the catalog (null when it no longer exists). */
  const [catalogFood, setCatalogFood] = useState<FoodItem | null>(null);
  const [saving, setSaving] = useState(false);
  /** The user's own household portions of this food ("1 cucharón de mi casa"), and the add form. */
  const [portions, setPortions] = useState<CustomPortion[]>([]);
  const [portionForm, setPortionForm] = useState<{ label: string; grams: string } | null>(null);

  useEffect(() => {
    if (food) listCustomPortions(food.key).then(setPortions);
  }, [food]);

  useEffect(() => {
    (async () => {
      const servingLabel = t('food.servingLabel');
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
          setServingIndex(idx);
          setQuantityText(String(Math.round(e.quantity * 100) / 100));
          setMeal(e.meal);
          setFav(await isFavorite(item.key));
        }
      } else if (params.key) {
        const item = await resolveFood(params.key, locale, servingLabel);
        setCatalogFood(item);
        setFood(item);
        if (item) setFav(await isFavorite(item.key));
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.entryId, params.key]);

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

  const light = showFoodLight && catalogFood ? foodLight(catalogFood) : null;

  if (loading) return <Loading />;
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

  const buildEntry = (): NewEntry => ({
    date: entry?.date ?? params.date ?? todayKey(),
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
  });

  const save = async () => {
    if (!validQty) return;
    setSaving(true);
    try {
      if (recipeMode) {
        addRecipeItem({ foodKey: food.key, name: food.name, grams, ...totals });
        router.dismissTo('/recipe');
        return;
      }
      // Network foods are cached so they can be logged again offline. Not when editing an old entry:
      // its snapshot would overwrite the current version of the product.
      if (!entry && (food.source === 'brand' || food.source === 'off' || food.source === 'ai')) await cacheFood(food);
      if (entry) {
        await updateEntry(entry.id, buildEntry());
        touchData();
        router.back();
      } else {
        await addEntry(buildEntry());
        touchData();
        router.dismissTo('/');
      }
    } finally {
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

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <IconButton icon={favorite ? 'star' : 'star-outline'} label={t('food.favorite')} onPress={toggleFavorite} />
          ),
        }}
      />
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        {food.imageUrl ? (
          <Image source={{ uri: food.imageUrl }} accessible={false} style={{ width: 64, height: 64, borderRadius: radius.md, backgroundColor: c.surfaceAlt }} />
        ) : null}
        <View style={{ flex: 1, gap: 4 }}>
          {!recipeMode && (
            <Text style={{ color: c.textMuted, fontSize: font.small - 1, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' }}>
              {entry ? t('food.eyebrowEdit') : t('food.eyebrowReview')}
            </Text>
          )}
          <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.title + 4, fontWeight: '800', letterSpacing: -0.6 }}>
            {food.name}
          </Text>
          {food.brand ? <Body muted>{food.brand}</Body> : null}
          <SourceLine food={food} />
          {food.imageUrl && food.source === 'off' ? <Small>{t('food.offPhotoCredit')}</Small> : null}
        </View>
      </View>

      {/* The traffic light of the food as it is in the catalog (improvement 24). */}
      {light && <FoodLightCard light={light} />}

      <Card style={{ gap: spacing.md }}>
        <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{t('food.serving')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {servings.map((s, i) => {
            const active = i === servingIndex;
            return (
              <Pressable
                key={`${s.label}-${i}`}
                onPress={() => setServingIndex(i)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                style={{
                  minHeight: 44,
                  justifyContent: 'center',
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  borderWidth: 1.5,
                  borderColor: active ? c.primary : c.border,
                  backgroundColor: active ? c.primarySoft : c.surface,
                }}
              >
                <Text style={{ color: c.text, fontWeight: active ? '700' : '500' }}>
                  {s.label}
                  {s.label !== '100 g' ? <Text style={{ color: c.textMuted }}> · {formatNumber(s.grams, locale)} g</Text> : null}
                </Text>
              </Pressable>
            );
          })}
          {portionForm === null && (
            <Pressable
              onPress={() => setPortionForm({ label: '', grams: '' })}
              accessibilityRole="button"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}
            >
              <Ionicons name="add" size={18} color={c.primary} />
              <Text style={{ color: c.primary, fontWeight: '700' }}>{t('portions.add')}</Text>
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

        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md }}>
          <Field
            label={t('food.quantity')}
            value={quantityText}
            onChangeText={setQuantityText}
            keyboardType="decimal-pad"
            error={validQty ? null : t('common.invalidNumber')}
            containerStyle={{ flex: 1 }}
            selectTextOnFocus
          />
          <IconButton icon="remove-circle-outline" size={36} label={t('food.decrease')} onPress={() => step(-0.5)} />
          <IconButton icon="add-circle" size={36} label={t('food.increase')} onPress={() => step(0.5)} />
        </View>

        {!recipeMode && (
          <>
            <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{t('food.meal')}</Text>
            <Segmented<MealType> value={meal} onChange={setMeal} options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
          </>
        )}
      </Card>

      {food.missing && food.missing.length > 0 && (
        <Card style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', borderColor: c.warning }}>
          <Ionicons name="warning-outline" size={22} color={c.warning} />
          <Small style={{ flex: 1 }}>{t('food.incomplete', { fields: food.missing.map((m) => t(`macros.${m}`)).join(', ') })}</Small>
        </Card>
      )}

      <Card style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t('food.nutrition')}</Text>
          <Small>{t('food.forAmount', { grams: formatNumber(grams, locale) })}</Small>
        </View>
        <Text style={{ color: c.primary, fontSize: font.hero, fontWeight: '800' }}>
          {formatNumber(totals.kcal, locale)} <Text style={{ fontSize: font.body, color: c.textMuted }}>{t('common.kcal')}</Text>
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md }}>
          <Macro label={t('macros.protein')} value={`${f1(totals.protein)} g`} color={c.protein} />
          <Macro label={t('macros.carbs')} value={`${f1(totals.carbs)} g`} color={c.carbs} />
          <Macro label={t('macros.fat')} value={`${f1(totals.fat)} g`} color={c.fat} />
        </View>
        {(food.per100g.fiber !== undefined || food.per100g.sugar !== undefined || food.per100g.sodium !== undefined) && (
          <View style={{ gap: 4 }}>
            {food.per100g.fiber !== undefined && <Small>{`${t('macros.fiber')}: ${f1((food.per100g.fiber * grams) / 100)} g`}</Small>}
            {food.per100g.sugar !== undefined && <Small>{`${t('macros.sugar')}: ${f1((food.per100g.sugar * grams) / 100)} g`}</Small>}
            {food.per100g.sodium !== undefined && (
              <Small>{`${t('macros.sodium')}: ${formatNumber((food.per100g.sodium * grams) / 100, locale)} mg`}</Small>
            )}
          </View>
        )}
      </Card>

      <Button
        title={recipeMode ? t('food.addToRecipe') : entry ? t('food.update') : t('food.addToDiary')}
        icon={entry ? 'checkmark' : 'add'}
        onPress={save}
        loading={saving}
        disabled={!validQty}
      />
      {entry && <Button title={t('food.deleteEntry')} variant="ghost" icon="trash-outline" onPress={remove} />}
    </Screen>
  );
}

function Macro({ label, value, color }: { label: string; value: string; color: string }) {
  const c = useColors();
  const scale = useTextScale();
  return (
    <View style={{ alignItems: 'center', flexGrow: 1, flexBasis: Math.round(96 * scale), gap: 2 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text style={{ color: c.text, fontWeight: '700', fontSize: font.body }}>{value}</Text>
      <Text style={{ color: c.textMuted, fontSize: font.small }}>{label}</Text>
    </View>
  );
}

/** Where the values come from; an official record links to its public page. */
function SourceLine({ food }: { food: FoodItem }) {
  const { t } = useTranslation();
  const c = useColors();
  const reference = parseReference(food.reference);
  if (!reference) return <Small>{t(`food.source.${food.source}`)}</Small>;
  const text = t('food.reference', { table: reference.table, id: reference.id });
  if (!reference.url) return <Small>{text}</Small>;
  const url = reference.url;
  return (
    <Pressable onPress={() => WebBrowser.openBrowserAsync(url).catch(() => {})} accessibilityRole="link" hitSlop={6}>
      <Small style={{ color: c.primary, textDecorationLine: 'underline' }}>{text}</Small>
    </Pressable>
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
