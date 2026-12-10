import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';
import { Text } from '../components/typography';

import { FoodArt } from '../components/FoodArt';
import { PlateCard } from '../components/PlateCard';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { ED, EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Button, EmptyState, IconButton, SectionTitle, Segmented, Small } from '../components/ui';
import { addEntries } from '../db/repo';
import { currentLocale } from '../i18n';
import { formatDateLong, formatNumber } from '../lib/format';
import { todayRoute } from '../lib/diaryNavigation';
import { foodArtFor } from '../lib/foodArt';
import { foodPhotoFor } from '../lib/foodPhotoMatch';
import { PLATE_DRAFT_MAX, plateDraftView, plateEntries } from '../lib/plateDraft';
import { MEAL_TYPES, type MealType } from '../lib/types';
import { useApp } from '../store/app';
import { usePlateDraft } from '../store/plateDraft';
import { radius, spacing, type, useColors } from '../theme';

const NBSP = ' ';

/** The day under the title; a day that cannot be formatted (a damaged link or draft) is left out instead of failing the screen. */
function dateLabel(date: string, locale: ReturnType<typeof currentLocale>): string | undefined {
  if (!date) return undefined;
  try {
    return formatDateLong(date, locale);
  } catch {
    return undefined;
  }
}

/**
 * «Arma tu plato» (improvement 4): the foods of one meal put together before saving, with the total and
 * the Plato Come Feliz card. Nothing reaches the diary until «Guardar»; then every food is saved at once
 * (all or nothing) and Today offers to undo exactly those entries.
 */
export default function PlateScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const { meal, date, items, remove, clear, setMeal } = usePlateDraft();
  const touchData = useApp((s) => s.touchData);
  const setUndo = useApp((s) => s.setUndo);
  const hideNumbers = useApp((s) => s.hideNumbers);
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const view = useMemo(() => {
    try {
      return plateDraftView(items);
    } catch (error) {
      console.warn('Plate not summarised', error);
      return plateDraftView([]);
    }
  }, [items]);
  const n = (v: number) => formatNumber(v, locale);
  const mealName = t(`meals.${meal}`);

  const addFood = () => router.push({ pathname: '/add', params: { meal, date, mode: 'plate' } });

  const save = async () => {
    if (items.length === 0 || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const ids = await addEntries(plateEntries(items, meal, date));
      touchData();
      setUndo({ message: t('plateBuilder.saved', { count: ids.length, meal: mealName }), ids });
      clear();
      router.dismissTo(todayRoute(date));
    } catch (error) {
      console.warn('Plate not saved', error);
      Alert.alert(t('plateBuilder.saveError'));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const discard = () => {
    if (items.length === 0) return router.back();
    Alert.alert(t('plateBuilder.discardConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('plateBuilder.discard'),
        style: 'destructive',
        onPress: () => {
          clear();
          router.back();
        },
      },
    ]);
  };

  return (
    <EdSubScreen eyebrow={t('plateBuilder.eyebrow')} title={t('plateBuilder.title', { meal: mealName })} subtitle={dateLabel(date, locale)}>
      {/* The meal of the plate can be changed before saving (point 77); it starts as the one of this time of day. */}
      <Segmented<MealType> value={meal} onChange={setMeal} snug options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
      <Small>{t('plateBuilder.intro')}</Small>

      {items.length === 0 ? (
        <EmptyState icon="restaurant-outline" object={HIGGSFIELD_EMPTY.emptyPlate} text={t('plateBuilder.empty')} />
      ) : (
        <>
          {!hideNumbers && (
            <View
              accessible
              accessibilityLabel={t('meal.totalsA11y', { kcal: n(view.totals.kcal), protein: n(view.totals.protein), carbs: n(view.totals.carbs), fat: n(view.totals.fat) })}
              style={{ backgroundColor: c.edCard, borderRadius: ED.cardRadius, borderWidth: 1, borderColor: c.edBorder, padding: ED.pad, gap: spacing.sm }}
            >
              <Text style={{ color: c.text, ...type.body, lineHeight: type.numLg.lineHeight, fontVariant: ['tabular-nums'] }}>
                <Text style={{ ...type.numLg, fontWeight: '700' }}>{n(view.totals.kcal)}</Text>
                {`${NBSP}${t('common.kcal')}`}
              </Text>
              <Small>{t('plateBuilder.macros', { protein: n(view.totals.protein), carbs: n(view.totals.carbs), fat: n(view.totals.fat) })}</Small>
            </View>
          )}

          {view.plate && <PlateCard plate={view.plate} />}

          <EdCard style={{ paddingVertical: spacing.xs }}>
            <View style={{ paddingTop: spacing.md }}>
              <SectionTitle>{t('meal.foods', { count: items.length })}</SectionTitle>
            </View>
            {items.map((e, i) => (
              <View
                key={`${e.foodKey}-${i}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, paddingVertical: spacing.sm, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.edBorder }}
              >
                <FoodArt kind={foodArtFor({ name: e.name, group: e.group })} photo={foodPhotoFor(e.foodKey)} width={48} rounded={radius.md} />
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text style={{ color: c.text, ...type.bodyStrong }}>{e.name}</Text>
                  <Text style={{ color: c.textMuted, ...type.caption }}>
                    {e.quantity === 1 ? e.servingLabel : `${formatNumber(e.quantity, locale, 2)} × ${e.servingLabel}`}
                    {hideNumbers ? '' : ` · ${n(e.kcal)}${NBSP}${t('common.kcal')}`}
                  </Text>
                </View>
                <IconButton icon="close-circle-outline" label={t('plateBuilder.remove', { name: e.name })} onPress={() => remove(i)} />
              </View>
            ))}
          </EdCard>
        </>
      )}

      <View style={{ gap: spacing.sm }}>
        {items.length < PLATE_DRAFT_MAX ? (
          <Button title={t('plateBuilder.add')} variant={items.length ? 'secondary' : 'primary'} icon="add" onPress={addFood} style={{ borderRadius: radius.lg }} />
        ) : (
          <Small>{t('plateBuilder.full', { max: PLATE_DRAFT_MAX })}</Small>
        )}
        {items.length > 0 && (
          <Button title={t('plateBuilder.save', { meal: mealName })} icon="checkmark" onPress={save} loading={saving} style={{ borderRadius: radius.lg }} />
        )}
        <Button title={items.length ? t('plateBuilder.discard') : t('common.cancel')} variant="ghost" onPress={discard} />
      </View>
    </EdSubScreen>
  );
}
