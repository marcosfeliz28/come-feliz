import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '../components/typography';

import { MacrosLockedScreen, useMacrosAdvanced } from '../components/MacrosLock';
import { Button, Card, Chip, IconButton, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { PROTEIN_MEAL_MAX, PROTEIN_STEP, SPLIT_SUGGESTIONS, splitTotal, stepMeal, suggestSplit, type ProteinSplit, type SplitSuggestion } from '../lib/proteinSplit';
import { MEAL_TYPES } from '../lib/types';
import { useApp } from '../store/app';
import { font, spacing, type, useColors } from '../theme';

/**
 * «Proteína por comida» (Avanzado, improvement 19): the person decides how much of the day's protein
 * goes in each meal. A few ideas fill the meals in one tap; any meal can then be moved by 5 g. It is a
 * guide only: the day's protein goal doesn't change.
 */
export default function ProteinSplitScreen() {
  // Macros Avanzada (audit E4): checked here, not only by the rows on Hoy, Metas and the meal screen.
  return useMacrosAdvanced() ? <ProteinSplitEditor /> : <ProteinSplitLocked />;
}

/**
 * Without Macros Avanzada: the locked state and, if the person had set a split before, that split read-only (what they
 * already have stays viewable, §7.24) with the option to turn it off.
 */
function ProteinSplitLocked() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const saved = useApp((s) => s.proteinSplit);
  const setProteinSplit = useApp((s) => s.setProteinSplit);
  const hideNumbers = useApp((s) => s.hideNumbers);
  return (
    <MacrosLockedScreen feature="proteinSplit">
      {saved && (
        <Card style={{ gap: spacing.sm }}>
          <Text accessibilityRole="header" style={{ color: c.text, ...type.subtitle }}>
            {t('proteinSplit.savedTitle')}
          </Text>
          {!hideNumbers &&
            MEAL_TYPES.map((meal) => {
              const name = t(`meals.${meal}`);
              return (
                <Text key={meal} accessibilityLabel={t('proteinSplit.mealA11y', { meal: name, grams: formatNumber(saved[meal], locale) })} style={{ color: c.text, ...type.body }}>
                  {`${name}: ${formatNumber(saved[meal], locale)} g`}
                </Text>
              );
            })}
          <Button title={t('proteinSplit.turnOff')} variant="ghost" icon="close" onPress={() => void setProteinSplit(null).then(() => router.back())} />
        </Card>
      )}
    </MacrosLockedScreen>
  );
}

function ProteinSplitEditor() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const goals = useApp((s) => s.goals);
  const saved = useApp((s) => s.proteinSplit);
  const setProteinSplit = useApp((s) => s.setProteinSplit);
  const goal = Math.round(goals?.protein ?? 0);
  const [split, setSplit] = useState<ProteinSplit>(() => saved ?? suggestSplit('balanced', goal));
  const [saving, setSaving] = useState(false);

  const total = splitTotal(split);
  const n = (v: number) => formatNumber(v, locale);

  const save = async () => {
    setSaving(true);
    try {
      await setProteinSplit(split);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const turnOff = async () => {
    await setProteinSplit(null);
    router.back();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('proteinSplit.eyebrow')} title={t('proteinSplit.title')} subtitle={t('proteinSplit.subtitle')} />

      <View style={{ gap: spacing.md }}>
        <SectionTitle>{t('proteinSplit.ideas')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {(Object.keys(SPLIT_SUGGESTIONS) as SplitSuggestion[]).map((kind) => {
            const idea = suggestSplit(kind, goal);
            return (
              <Chip
                key={kind}
                tone="strong"
                label={t(`proteinSplit.suggestion.${kind}`)}
                selected={MEAL_TYPES.every((m) => idea[m] === split[m])}
                onPress={() => setSplit(idea)}
              />
            );
          })}
        </View>
      </View>

      <Card style={{ paddingVertical: spacing.xs }}>
        {MEAL_TYPES.map((meal, i) => {
          const name = t(`meals.${meal}`);
          return (
            <View
              key={meal}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
                minHeight: 56,
                borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                borderTopColor: c.border,
              }}
            >
              <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
              <IconButton
                icon="remove-circle-outline"
                label={t('proteinSplit.less', { meal: name, step: PROTEIN_STEP })}
                onPress={() => setSplit((s) => stepMeal(s, meal, -PROTEIN_STEP))}
                disabled={split[meal] <= 0}
              />
              <Text
                accessibilityLabel={t('proteinSplit.mealA11y', { meal: name, grams: n(split[meal]) })}
                style={{ minWidth: 64, textAlign: 'center', color: c.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}
              >
                {`${n(split[meal])} g`}
              </Text>
              <IconButton
                icon="add-circle-outline"
                label={t('proteinSplit.more', { meal: name, step: PROTEIN_STEP })}
                onPress={() => setSplit((s) => stepMeal(s, meal, PROTEIN_STEP))}
                disabled={split[meal] >= PROTEIN_MEAL_MAX}
              />
            </View>
          );
        })}
      </Card>

      <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
        {total === goal ? t('proteinSplit.totalMatches', { total: n(total) }) : t('proteinSplit.total', { total: n(total), goal: n(goal) })}
      </Text>
      <Small>{t('proteinSplit.note')}</Small>

      <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} disabled={total <= 0} />
      {saved && <Button title={t('proteinSplit.turnOff')} variant="ghost" icon="close" onPress={turnOff} />}
    </Screen>
  );
}
