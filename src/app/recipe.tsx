import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, View } from 'react-native';
import { Text } from '../components/typography';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Button, Divider, EmptyState, ErrorNote, Field, IconButton, SectionTitle, Small } from '../components/ui';
import { deleteRecipe, getRecipe, saveRecipe } from '../db/repo';
import i18n, { currentLocale } from '../i18n';
import { recipePerServing, recipeTotalGrams } from '../lib/foods';
import { formatNumber } from '../lib/format';
import { loadKeepingData } from '../lib/loadGuard';
import { sumTotals } from '../lib/nutrition';
import { parseDecimal } from '../lib/units';
import { isValidCookedGrams, isValidServings } from '../lib/validate';
import { discardSavedRecipeDraft, loadSavedRecipeDraft, useRecipeDraft } from '../store/recipeDraft';
import { useApp } from '../store/app';
import { spacing, type, useColors } from '../theme';

export default function RecipeScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const hideNumbers = useApp((s) => s.hideNumbers);
  const routeParams = useLocalSearchParams<{ id?: string; meal?: string; date?: string }>();
  // Captured once: returning here from the ingredient picker (router.dismissTo) resets the route params.
  const [params] = useState(routeParams);
  const editingId = params.id ? Number(params.id) : undefined;
  const draft = useRecipeDraft();
  const servingsText = draft.servingsText;
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  /** The recipe being edited no longer exists: nothing is shown, so a stale draft can't overwrite another one. */
  const [notFound, setNotFound] = useState(false);

  /** Reading the recipe (or its saved draft) failed: only the note is shown, never a blank form that could be saved over it. */
  const [loadError, setLoadError] = useState(false);
  const alive = useRef(true);

  // Initialize the draft once; it survives while ingredients are picked on other screens.
  // If the app was closed with unsaved changes to this recipe, offer to continue them.
  const init = useCallback(() => {
    void loadKeepingData(
      () => Promise.all([editingId ? getRecipe(editingId) : Promise.resolve(null), loadSavedRecipeDraft(editingId)]),
      ([recipe, saved]) => {
        if (editingId && !recipe) {
          setNotFound(true);
          return;
        }
        const { start, resume } = useRecipeDraft.getState();
        start(recipe ?? undefined);
        if (!saved) return;
        const title = i18n.t('recipe.resumeTitle');
        const body = i18n.t('recipe.resumeBody');
        if (Platform.OS === 'web') {
          if (window.confirm(`${title}\n\n${body}`)) resume(saved);
          else discardSavedRecipeDraft(editingId);
          return;
        }
        Alert.alert(
          title,
          body,
          [
            { text: i18n.t('recipe.discard'), style: 'destructive', onPress: () => discardSavedRecipeDraft(editingId) },
            { text: i18n.t('recipe.resume'), onPress: () => resume(saved) },
          ],
          { cancelable: false },
        );
      },
      setLoadError,
      () => alive.current,
    );
  }, [editingId]);
  useEffect(() => {
    alive.current = true;
    init();
    return () => {
      alive.current = false;
    };
  }, [init]);

  const servings = parseDecimal(servingsText);
  // Same rules everywhere a recipe is used (src/lib/validate.ts): any number of servings above 0.
  const validServings = isValidServings(servings);
  const cookedText = draft.cookedGramsText.trim();
  const cookedGrams = cookedText === '' ? null : parseDecimal(cookedText);
  const validCooked = cookedGrams === null || isValidCookedGrams(cookedGrams);
  const totals = sumTotals(draft.items);
  const rawGrams = recipeTotalGrams(draft);
  const perServing = recipePerServing({
    items: draft.items,
    servings: validServings ? servings : 1,
    cookedGrams: validCooked ? cookedGrams : null,
  });
  const nameError = submitted && !draft.name.trim() ? t('common.required') : null;

  // Ask before leaving with unsaved changes (back button, swipe, or the header arrow).
  const navigation = useNavigation();
  const leaving = useRef(false);
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (leaving.current || !useRecipeDraft.getState().dirty) return;
        e.preventDefault();
        Alert.alert(t('recipe.discardTitle'), undefined, [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('recipe.discard'),
            style: 'destructive',
            onPress: () => {
              leaving.current = true;
              discardSavedRecipeDraft(editingId);
              navigation.dispatch(e.data.action);
            },
          },
        ]);
      }),
    [navigation, t, editingId],
  );

  const save = async () => {
    setSubmitted(true);
    if (!draft.name.trim() || !validServings || !validCooked || draft.items.length === 0) return;
    setSaving(true);
    leaving.current = true;
    try {
      const id = await saveRecipe({ id: draft.id, name: draft.name.trim(), servings, cookedGrams, items: draft.items });
      await discardSavedRecipeDraft(editingId);
      if (!editingId && params.meal) {
        router.replace({ pathname: '/food', params: { key: `recipe:${id}`, meal: params.meal, date: params.date } });
      } else {
        router.back();
      }
    } catch (e) {
      leaving.current = false;
      throw e;
    } finally {
      setSaving(false);
    }
  };

  const remove = () => {
    if (!editingId) return;
    Alert.alert(t('recipe.deleteConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          leaving.current = true;
          await deleteRecipe(editingId);
          await discardSavedRecipeDraft(editingId);
          router.back();
        },
      },
    ]);
  };

  const f = (n: number, d = 0) => formatNumber(n, locale, d);

  if (loadError) {
    return (
      <EdSubScreen title={editingId ? t('recipe.titleEdit') : t('recipe.titleNew')}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={init} />
      </EdSubScreen>
    );
  }

  if (notFound) {
    return (
      <EdSubScreen title={t('recipe.titleEdit')}>
        <EmptyState icon="alert-circle-outline" text={t('food.notFound')} />
      </EdSubScreen>
    );
  }

  return (
    <EdSubScreen title={editingId ? t('recipe.titleEdit') : t('recipe.titleNew')}>
      <EdCard style={{ gap: spacing.md }}>
        <Field
          label={t('recipe.name')}
          value={draft.name}
          onChangeText={(name) => draft.update({ name })}
          placeholder={t('recipe.namePlaceholder')}
          error={nameError}
        />
        <Field
          label={t('recipe.servings')}
          value={servingsText}
          onChangeText={(v) => {
            const n = parseDecimal(v);
            draft.update(isValidServings(n) ? { servingsText: v, servings: n } : { servingsText: v });
          }}
          keyboardType="decimal-pad"
          error={validServings ? null : t('common.invalidNumber')}
        />
        <Field
          label={`${t('recipe.cookedGrams')} (${t('common.optional')})`}
          value={draft.cookedGramsText}
          onChangeText={(v) => draft.update({ cookedGramsText: v })}
          keyboardType="decimal-pad"
          suffix="g"
          placeholder={rawGrams > 0 ? String(Math.round(rawGrams)) : undefined}
          error={validCooked ? null : t('common.invalidNumber')}
        />
        <Small>{t('recipe.cookedHint')}</Small>
      </EdCard>

      <SectionTitle>{t('recipe.ingredients')}</SectionTitle>
      <EdCard>
        {draft.items.length === 0 ? (
          <EmptyState icon="nutrition-outline" object={TANDA3_OBJECTS.inv51.empty} text={t('recipe.noIngredients')} />
        ) : (
          draft.items.map((item, i) => (
            <View key={`${item.foodKey}-${i}`}>
              {i > 0 && <Divider />}
              <View
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, ...type.body }} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Small>{hideNumbers ? `${f(item.grams)} g` : `${f(item.grams)} g · ${f(item.kcal)} kcal`}</Small>
                </View>
                <IconButton
                  icon="close-circle-outline"
                  label={t('common.delete')}
                  color={c.textMuted}
                  onPress={() => draft.removeItem(i)}
                />
              </View>
            </View>
          ))
        )}
        <Button
          title={t('recipe.addIngredient')}
          icon="add"
          variant="secondary"
          small
          style={{ marginTop: spacing.sm }}
          onPress={() => router.push({ pathname: '/add', params: { mode: 'recipe' } })}
        />
      </EdCard>

      {draft.items.length > 0 && (
        <EdCard style={{ gap: spacing.sm }}>
          <Text style={{ color: c.text, ...type.bodyStrong }}>{t('recipe.perServing')}</Text>
          <Text style={{ color: c.primary, ...type.numMd }}>
            {hideNumbers ? `${f(perServing.grams)} g` : `${f(perServing.kcal)} kcal · ${f(perServing.grams)} g`}
          </Text>
          {!hideNumbers && <Small>{`${t('macros.protein')} ${f(perServing.protein, 1)} g · ${t('macros.carbs')} ${f(perServing.carbs, 1)} g · ${t('macros.fat')} ${f(perServing.fat, 1)} g`}</Small>}
          {!hideNumbers && <Small>{`${t('recipe.total', { grams: f(rawGrams) })}: ${f(totals.kcal)} kcal`}</Small>}
          {cookedGrams !== null && validCooked && <Small>{t('recipe.cookedTotal', { grams: f(cookedGrams) })}</Small>}
        </EdCard>
      )}

      <Button
        title={t('common.save')}
        icon="checkmark"
        onPress={save}
        loading={saving}
        disabled={draft.items.length === 0}
      />
      {editingId ? <Button title={t('common.delete')} variant="ghost" icon="trash-outline" onPress={remove} /> : null}
    </EdSubScreen>
  );
}
