import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { EdCard } from '../components/editorial';
import { EdLoading, EdSubScreen } from '../components/edSubScreen';
import { Button, Chip, EmptyState, ErrorNote, Field, IconButton, SectionTitle, Small, SwitchRow } from '../components/ui';
import { kvGet, kvSet } from '../db/repo';
import { todayKey } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { addHabit, HABIT_LIMITS, HABIT_PRESETS, HABITS_KV, isDone, removeHabit, sanitizeHabits, toggleHabit, weekCount, type Habit, type HabitsState } from '../lib/habits';
import { useApp } from '../store/app';
import { spacing } from '../theme';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** «Hábitos diarios» (improvement 10): yes/no ticks for today. No points, no penalties. Only on this phone. */
export default function HabitsScreen() {
  const { t } = useTranslation();
  const touchData = useApp((s) => s.touchData);
  const [state, setState] = useState<HabitsState | null>(null);
  const [text, setText] = useState('');
  const today = todayKey();

  /** Reading the habits failed. They are NOT shown as «none»: the next save would write over the real ones. */
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    void loadKeepingData(() => kvGet<unknown>(HABITS_KV), (raw) => setState(sanitizeHabits(raw)), setLoadError);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (!state) {
    return loadError ? (
      <EdSubScreen eyebrow={t('habits.eyebrow')} title={t('habits.title')} subtitle={t('habits.intro')}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </EdSubScreen>
    ) : (
      <EdLoading title={t('habits.title')} />
    );
  }

  const save = async (next: HabitsState) => {
    setState(next);
    try {
      await kvSet(HABITS_KV, next);
      touchData();
    } catch (error) {
      console.warn('Habits not saved', error);
      Alert.alert(t('habits.saveError'));
    }
  };
  const label = (h: Habit) => (h.preset ? t(`habits.preset.${h.preset}`) : (h.name ?? ''));
  const full = state.habits.length >= HABIT_LIMITS.habits;
  const unused = HABIT_PRESETS.filter((p) => !state.habits.some((h) => h.preset === p));

  return (
    <EdSubScreen eyebrow={t('habits.eyebrow')} title={t('habits.title')} subtitle={t('habits.intro')}>

      {state.habits.length === 0 ? (
        <EmptyState icon="checkbox-outline" object={TANDA3_OBJECTS.inv52.empty} text={t('habits.empty')} />
      ) : (
        <EdCard style={{ paddingVertical: spacing.xs }}>
          {state.habits.map((h) => (
            <View key={h.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <SwitchRow title={label(h)} subtitle={t('habits.week', { count: weekCount(state, h.id, today) })} value={isDone(state, h.id, today)} onValueChange={() => void save(toggleHabit(state, h.id, today))} />
              </View>
              <IconButton icon="trash-outline" label={t('habits.removeA11y', { what: label(h) })} onPress={() => Alert.alert(t('habits.removeConfirm'), label(h), [{ text: t('common.cancel'), style: 'cancel' }, { text: t('common.delete'), style: 'destructive', onPress: () => void save(removeHabit(state, h.id)) }])} />
            </View>
          ))}
        </EdCard>
      )}

      {!full && (
        <EdCard style={{ gap: spacing.md }}>
          <SectionTitle>{t('habits.addTitle')}</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {unused.map((p) => (
              <Chip key={p} label={t(`habits.preset.${p}`)} kind="action" selected={false} onPress={() => void save(addHabit(state, { id: newId(), preset: p }))} />
            ))}
          </View>
          <Field value={text} onChangeText={setText} placeholder={t('habits.ownPlaceholder')} maxLength={HABIT_LIMITS.nameChars} accessibilityLabel={t('habits.ownLabel')} />
          <Button title={t('habits.addOwn')} variant="secondary" icon="add" disabled={!text.trim()} onPress={() => { void save(addHabit(state, { id: newId(), name: text.trim() })); setText(''); }} />
        </EdCard>
      )}
      <Small>{t('habits.privacy')}</Small>
    </EdSubScreen>
  );
}
