import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { addWorkoutSet, deleteWorkoutSet, listWorkoutSets, type WorkoutSet, type WorkoutSource } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatNumber } from '../lib/format';
import type { OwnExercise } from '../lib/ownExercises';
import { weightUnit } from '../lib/units';
import { MAX_SETS_PER_DAY } from '../lib/validate';
import { displayKg, groupSets, timedInputToSeconds, timedUnit, timedValue } from '../lib/workoutDisplay';
import { isNewRecord, lastSession, validateSetInput } from '../lib/workoutLog';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';
import { Text } from './typography';
import { Button, Card, ErrorNote, Field, IconButton, Loading, SectionTitle } from './ui';

/** What one set holds: weight and reps, or a time for the timed exercises. */
type SetValues = { kg: number | null; reps: number | null; seconds: number | null };

export type SetLogSaved = { setNo: number; records: string[] };

/**
 * The set log of one exercise: the last session's sets, today's sets and the form to log another. Used by
 * «Entrenar» (workout-exercise) and by a routine (routine-run). The weight is typed and shown in the person's unit
 * (pounds when imperial) and stored in kg.
 */
export function SetLog({ exercise, source, onSaved }: { exercise: OwnExercise; source: WorkoutSource; onSaved?: (saved: SetLogSaved) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const units = useApp((s) => s.profile?.units ?? 'metric');
  const touchData = useApp((s) => s.touchData);
  const id = exercise.id;
  const unit = weightUnit(units);
  // Exercises done for a time (plank, jumping jack, walk) have one field instead of weight and reps.
  const timed = timedUnit(id);

  const [sets, setSets] = useState<WorkoutSet[] | null>(null);
  // The day shown as «Hoy»: read again on every load, so a screen left open past midnight follows the new day.
  const [today, setToday] = useState(todayKey);
  const [loadError, setLoadError] = useState(false);
  const [weightText, setWeightText] = useState('');
  const [repsText, setRepsText] = useState('');
  const [timeText, setTimeText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [savedNo, setSavedNo] = useState<number | null>(null);
  const [records, setRecords] = useState<string[]>([]);

  const load = useCallback(() => {
    setToday(todayKey());
    return listWorkoutSets(id)
      .then((rows) => {
        setSets(rows);
        setLoadError(false);
      })
      .catch((error) => {
        console.warn('Workout sets not loaded', error);
        setLoadError(true);
      });
  }, [id]);

  // Loads again each time the screen comes back into focus (also after a midnight spent in another screen).
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (!sets) {
    return loadError ? <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} /> : <Loading />;
  }

  const todaySets = sets.filter((s) => s.date === today);
  const previous = lastSession(sets, today);

  const formatWeight = (kg: number) => `${formatNumber(displayKg(kg, units), locale, 1)} ${unit}`;
  // A time in the exercise's unit: «45 s», «20 min».
  const timeLabel = (seconds: number) => {
    const u = timed ?? 'seconds';
    return t(u === 'minutes' ? 'workout.timeMinutes' : 'workout.timeSeconds', { n: timedValue(seconds, u) });
  };
  // Reps and weight in one phrase: «10 reps con 20 kg», «10 reps», «20 kg»; a timed set shows its time.
  const setLine = (s: Pick<WorkoutSet, 'kg' | 'reps' | 'seconds'>) => {
    if (s.seconds !== null) return timeLabel(s.seconds);
    const repsPart = s.reps === null ? null : t('workout.reps', { count: s.reps });
    const weightPart = s.kg === null ? null : formatWeight(s.kg);
    if (repsPart && weightPart) return `${repsPart} ${t('workout.with')} ${weightPart}`;
    return repsPart ?? weightPart ?? '—';
  };

  /** The values typed in the form, checked for this exercise; null when they are not valid. */
  const readInput = (): SetValues | null => {
    if (timed) {
      const seconds = timedInputToSeconds(timeText, timed);
      return seconds === null ? null : { kg: null, reps: null, seconds };
    }
    const input = validateSetInput(weightText, repsText, unit);
    return input && { kg: input.kg, reps: input.reps, seconds: null };
  };

  const add = async () => {
    // The day is read now, at saving: the set goes to the day it is logged, even after midnight.
    const day = todayKey();
    const input = readInput();
    if (!input) {
      setInputError(timed ? t('workout.timedError') : t('workout.inputError'));
      setSavedNo(null);
      setRecords([]);
      return;
    }
    // Number after the highest set of this day: the same as count + 1 unless a set was deleted before.
    const setNo = sets.filter((s) => s.date === day).reduce((max, s) => Math.max(max, s.setNo), 0) + 1;
    if (setNo > MAX_SETS_PER_DAY) {
      setInputError(t('workout.dayLimit', { max: MAX_SETS_PER_DAY }));
      setSavedNo(null);
      setRecords([]);
      return;
    }
    setInputError(null);
    const flags = isNewRecord(input, sets);
    const won = [
      flags.kg && t('workout.recordKg'),
      flags.reps && t('workout.recordReps'),
      flags.oneRm && t('workout.recordOneRm'),
      flags.seconds && t('workout.recordTime'),
    ].filter((x): x is string => Boolean(x));
    try {
      await addWorkoutSet({ date: day, exercise: id, setNo, ...input, source });
      setWeightText('');
      setRepsText('');
      setTimeText('');
      setSavedNo(setNo);
      setRecords(won);
      await load();
      touchData();
      onSaved?.({ setNo, records: won });
    } catch (error) {
      console.warn('Workout set not saved', error);
      Alert.alert(t('workout.saveError'));
    }
  };

  const remove = (s: WorkoutSet) =>
    Alert.alert(t('workout.deleteConfirm'), t('workout.setNo', { n: s.setNo }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          deleteWorkoutSet(s.id)
            .then(load)
            .then(() => touchData())
            .catch((error) => {
              console.warn('Workout set not deleted', error);
              Alert.alert(t('workout.saveError'));
            });
        },
      },
    ]);

  return (
    <>
      <Card style={{ gap: spacing.sm }}>
        <SectionTitle>{t('workout.lastTime')}</SectionTitle>
        {previous.length === 0 ? (
          <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('workout.lastTimeNone')}</Text>
        ) : (
          <Text accessibilityLabel={t('workout.lastTime')} style={{ color: c.textMuted, fontSize: font.body }}>
            {groupSets(previous)
              .map((g) => (g.count > 1 ? t('workout.group', { count: g.count, line: setLine(g) }) : setLine(g)))
              .join(' · ')}
          </Text>
        )}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <SectionTitle>{t('workout.today')}</SectionTitle>
        {todaySets.length === 0 ? (
          <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('workout.todayNone')}</Text>
        ) : (
          todaySets.map((s) => (
            <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{`${t('workout.setNo', { n: s.setNo })}: ${setLine(s)}`}</Text>
              </View>
              <IconButton icon="trash-outline" label={t('workout.deleteA11y', { n: s.setNo })} onPress={() => remove(s)} />
            </View>
          ))
        )}
      </Card>

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('workout.addSet')}</SectionTitle>
        {timed ? (
          <Field
            label={timed === 'minutes' ? t('workout.minutesLabel') : t('workout.secondsLabel')}
            value={timeText}
            onChangeText={setTimeText}
            keyboardType="number-pad"
            inputMode="numeric"
            accessibilityLabel={timed === 'minutes' ? t('workout.minutesLabel') : t('workout.secondsLabel')}
          />
        ) : (
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Field
              containerStyle={{ flex: 1 }}
              label={t('workout.weightLabel', { unit })}
              value={weightText}
              onChangeText={setWeightText}
              keyboardType="decimal-pad"
              inputMode="decimal"
              accessibilityLabel={t('workout.weightLabel', { unit })}
            />
            <Field
              containerStyle={{ flex: 1 }}
              label={t('workout.repsLabel')}
              value={repsText}
              onChangeText={setRepsText}
              keyboardType="number-pad"
              inputMode="numeric"
              accessibilityLabel={t('workout.repsLabel')}
            />
          </View>
        )}
        {inputError !== null && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small, fontWeight: '600' }}>
            {inputError}
          </Text>
        )}
        <Button title={t('workout.addSet')} icon="add" onPress={() => void add()} />
        {savedNo !== null && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.success, fontSize: font.small, fontWeight: '600' }}>
            {t('workout.saved', { n: savedNo })}
          </Text>
        )}
        {records.length > 0 && (
          <View accessibilityLiveRegion="polite" style={{ gap: spacing.xs }}>
            <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '700' }}>{t('workout.recordTitle')}</Text>
            {records.map((r) => (
              <Text key={r} style={{ color: c.text, fontSize: font.small }}>{`• ${r}`}</Text>
            ))}
          </View>
        )}
      </Card>
    </>
  );
}
