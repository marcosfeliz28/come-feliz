import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, View } from 'react-native';
import { Text } from '../components/typography';

import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Button, ErrorNote, Field, SubHeading } from '../components/ui';
import { getEntriesForDate, saveMeal } from '../db/repo';
import { useApp } from '../store/app';
import { currentLocale } from '../i18n';
import { dateParam } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { formatNumber } from '../lib/format';
import { isMealType } from '../lib/meals';
import type { LogEntry } from '../lib/types';
import { spacing, type, useColors } from '../theme';

const MAX_NAME = 60;

/** Saves the foods of a meal (all or some) as a named meal to log again in one go (improvement 14). */
export default function SaveMealScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const hideNumbers = useApp((s) => s.hideNumbers);
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const meal = isMealType(params.meal) ? params.meal : 'breakfast';
  const date = dateParam(params.date);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const [name, setName] = useState(() => t('saveMeal.defaultName', { meal: t(`meals.${meal}`) }));
  const [saving, setSaving] = useState(false);

  /** Reading the meal failed: say so instead of an empty list, and keep the name that was typed. */
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    void loadKeepingData(
      async () => (await getEntriesForDate(date)).filter((e) => e.meal === meal),
      (own) => {
        setEntries(own);
        setChosen(new Set(own.map((e) => e.id)));
      },
      setLoadError,
    );
  }, [date, meal]);
  useFocusEffect(load);

  const toggle = (id: number) =>
    setChosen((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const trimmed = name.trim();
  const picked = entries.filter((e) => chosen.has(e.id));
  const valid = trimmed.length > 0 && trimmed.length <= MAX_NAME && picked.length > 0;

  const save = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      await saveMeal(trimmed, picked);
      Alert.alert(t('saveMeal.done', { name: trimmed }), t('saveMeal.doneHint'));
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <EdSubScreen title={t('saveMeal.title')}>
      <Field
        label={t('saveMeal.name')}
        value={name}
        onChangeText={setName}
        maxLength={MAX_NAME}
        error={trimmed.length === 0 ? t('saveMeal.nameRequired') : null}
      />
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
      {/* The question over the foods to choose (owner, 8 Dec 2026): a sub-heading, not a grey note. */}
      <SubHeading>{t('saveMeal.pick')}</SubHeading>
      <EdCard style={{ paddingVertical: spacing.xs }}>
        {entries.map((e) => {
          const on = chosen.has(e.id);
          return (
            <Pressable
              key={e.id}
              onPress={() => toggle(e.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              aria-checked={on}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}
            >
              <Ionicons name={on ? 'checkbox' : 'square-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, ...type.body }}>{e.name}</Text>
                <Text style={{ color: c.textMuted, ...type.caption }}>{e.servingLabel}</Text>
              </View>
              {!hideNumbers && <Text style={{ color: c.text, ...type.body }}>{formatNumber(e.kcal, locale)}</Text>}
            </Pressable>
          );
        })}
      </EdCard>
      <Button title={t('saveMeal.save', { count: picked.length })} icon="bookmark" onPress={save} loading={saving} disabled={!valid} />
    </EdSubScreen>
  );
}
