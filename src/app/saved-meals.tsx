import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';
import { Text } from '../components/typography';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Body, Button, EmptyState, ErrorNote, IconButton, Small } from '../components/ui';
import { deleteSavedMeal, listSavedMeals, logSavedMeal, type SavedMeal } from '../db/repo';
import { currentLocale } from '../i18n';
import { dateParam } from '../lib/dates';
import { todayRoute } from '../lib/diaryNavigation';
import { loadKeepingData } from '../lib/loadGuard';
import { formatNumber } from '../lib/format';
import { isMealType } from '../lib/meals';
import { useApp } from '../store/app';
import { spacing, type, useColors } from '../theme';

/**
 * Improvement 14: meals saved with a name ("mi desayuno de siempre"), logged whole with one tap into
 * the chosen meal and day. The Today screen offers to undo it.
 */
export default function SavedMealsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const hideNumbers = useApp((s) => s.hideNumbers);
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const meal = isMealType(params.meal) ? params.meal : 'breakfast';
  const date = dateParam(params.date);
  const setUndo = useApp((s) => s.setUndo);
  const touchData = useApp((s) => s.touchData);
  const [meals, setMeals] = useState<SavedMeal[] | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  /** Reading the saved meals failed: say so instead of «none saved», and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const reload = useCallback(() => {
    void loadKeepingData(listSavedMeals, setMeals, setLoadError);
  }, []);
  useFocusEffect(reload);

  const busyRef = useRef(false);
  const log = async (saved: SavedMeal) => {
    // The ref stops a second tap before the next render (point 84); `busy` only drives the spinner.
    if (busy || busyRef.current) return;
    busyRef.current = true;
    setBusy(saved.id);
    try {
      const ids = await logSavedMeal(saved.id, date, meal);
      setUndo({ message: t('savedMeals.done', { name: saved.name, meal: t(`meals.${meal}`) }), ids });
      touchData();
      router.dismissTo(todayRoute(date));
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  };

  const remove = (saved: SavedMeal) =>
    Alert.alert(t('savedMeals.deleteConfirm', { name: saved.name }), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteSavedMeal(saved.id);
          reload();
        },
      },
    ]);

  return (
    <EdSubScreen title={t('savedMeals.title')}>
      <Small>{t('savedMeals.hint', { meal: t(`meals.${meal}`) })}</Small>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
      {meals !== null && meals.length === 0 && !loadError && <EmptyState icon="bookmark-outline" object={TANDA3_OBJECTS.inv09.empty} text={t('savedMeals.empty')} />}
      {meals?.map((saved) => (
        <EdCard key={saved.id} style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons name="bookmark" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
            <Text style={{ flex: 1, color: c.text, ...type.subtitle }}>{saved.name}</Text>
            {!hideNumbers && (
              <Text style={{ color: c.text, ...type.bodyStrong }}>
                {formatNumber(saved.kcal, locale)} {t('common.kcal')}
              </Text>
            )}
            <IconButton icon="trash-outline" label={t('savedMeals.delete', { name: saved.name })} color={c.danger} onPress={() => remove(saved)} />
          </View>
          <Body muted>{saved.items.map((i) => i.name).join(' · ')}</Body>
          <Button
            title={t('savedMeals.log', { meal: t(`meals.${meal}`) })}
            icon="add"
            small
            loading={busy === saved.id}
            disabled={!!busy || saved.items.length === 0}
            onPress={() => log(saved)}
          />
        </EdCard>
      ))}
    </EdSubScreen>
  );
}
