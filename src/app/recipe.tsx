import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Text, View } from 'react-native';

import { Button, Card, Divider, EmptyState, Field, IconButton, Screen, SectionTitle, Small } from '../components/ui';
import { deleteRecipe, getRecipe, saveRecipe } from '../db/repo';
import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { sumTotals } from '../lib/nutrition';
import { parseDecimal } from '../lib/units';
import { useRecipeDraft } from '../store/recipeDraft';
import { font, spacing, useColors } from '../theme';

export default function RecipeScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const routeParams = useLocalSearchParams<{ id?: string; meal?: string; date?: string }>();
  // Captured once: returning here from the ingredient picker (router.dismissTo) resets the route params.
  const [params] = useState(routeParams);
  const editingId = params.id ? Number(params.id) : undefined;
  const draft = useRecipeDraft();
  const [servingsText, setServingsText] = useState('1');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  // Initialize the draft once; it survives while ingredients are picked on other screens.
  useEffect(() => {
    const { start } = useRecipeDraft.getState();
    if (editingId) {
      getRecipe(editingId).then((r) => {
        if (r) {
          start(r);
          setServingsText(String(r.servings));
        }
      });
    } else {
      start();
    }
  }, [editingId]);

  const servings = parseDecimal(servingsText);
  const validServings = Number.isFinite(servings) && servings > 0 && servings <= 100;
  const totals = sumTotals(draft.items);
  const totalGrams = draft.items.reduce((s, i) => s + i.grams, 0);
  const per = validServings ? servings : 1;
  const nameError = submitted && !draft.name.trim() ? t('common.required') : null;

  const save = async () => {
    setSubmitted(true);
    if (!draft.name.trim() || !validServings || draft.items.length === 0) return;
    setSaving(true);
    try {
      const id = await saveRecipe({ id: draft.id, name: draft.name.trim(), servings, items: draft.items });
      if (!editingId && params.meal) {
        router.replace({ pathname: '/food', params: { key: `recipe:${id}`, meal: params.meal, date: params.date } });
      } else {
        router.back();
      }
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
          await deleteRecipe(editingId);
          router.back();
        },
      },
    ]);
  };

  const f = (n: number, d = 0) => formatNumber(n, locale, d);

  return (
    <Screen>
      <Stack.Screen options={{ title: editingId ? t('recipe.titleEdit') : t('recipe.titleNew') }} />
      <Card style={{ gap: spacing.md }}>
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
            setServingsText(v);
            const n = parseDecimal(v);
            if (Number.isFinite(n) && n > 0) draft.update({ servings: n });
          }}
          keyboardType="decimal-pad"
          error={validServings ? null : t('common.invalidNumber')}
        />
      </Card>

      <SectionTitle>{t('recipe.ingredients')}</SectionTitle>
      <Card>
        {draft.items.length === 0 ? (
          <EmptyState icon="nutrition-outline" text={t('recipe.noIngredients')} />
        ) : (
          draft.items.map((item, i) => (
            <View key={`${item.foodKey}-${i}`}>
              {i > 0 && <Divider />}
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontSize: font.body }} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Small>{`${f(item.grams)} g · ${f(item.kcal)} kcal`}</Small>
                </View>
                <IconButton icon="close-circle-outline" label={t('common.delete')} color={c.textMuted} onPress={() => draft.removeItem(i)} />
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
      </Card>

      {draft.items.length > 0 && (
        <Card style={{ gap: spacing.sm }}>
          <Text style={{ color: c.text, fontWeight: '700', fontSize: font.body }}>{t('recipe.perServing')}</Text>
          <Text style={{ color: c.primary, fontWeight: '800', fontSize: font.title }}>
            {f(totals.kcal / per)} kcal · {f(totalGrams / per)} g
          </Text>
          <Small>{`${t('macros.protein')} ${f(totals.protein / per, 1)} g · ${t('macros.carbs')} ${f(totals.carbs / per, 1)} g · ${t('macros.fat')} ${f(totals.fat / per, 1)} g`}</Small>
          <Small>{`${t('recipe.total', { grams: f(totalGrams) })}: ${f(totals.kcal)} kcal`}</Small>
        </Card>
      )}

      <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} disabled={draft.items.length === 0} />
      {editingId ? <Button title={t('common.delete')} variant="ghost" icon="trash-outline" onPress={remove} /> : null}
    </Screen>
  );
}
