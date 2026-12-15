import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { addWorkoutSet, deleteWorkoutSet, listWorkoutSets, type WorkoutSet, type WorkoutSource } from '../db/repo';
import { currentLocale } from '../i18n';
import { getAccountTransitionVersion, isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
import { todayKey } from '../lib/dates';
import { formatNumber } from '../lib/format';
import type { OwnExercise } from '../lib/ownExercises';
import { weightUnit } from '../lib/units';
import { MAX_SETS_PER_DAY } from '../lib/validate';
import { displayKg, groupSets, timedInputToSeconds, timedUnit, timedValue } from '../lib/workoutDisplay';
import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
import { isNewRecord, lastSession, MAX_KG, MAX_REPS, setInputProblem, validateSetInput } from '../lib/workoutLog';
import { useApp } from '../store/app';
import { spacing, type, useColors } from '../theme';
import { useKeyboardReveal } from './keyboardReveal';
import { Text } from './typography';
import { EdPanel } from './edSubScreen';
import { Button, ErrorNote, Field, IconButton, Loading, SectionTitle } from './ui';

/** What one set holds: weight and reps, or a time for the timed exercises. */
type SetValues = { kg: number | null; reps: number | null; seconds: number | null };

export type SetLogSaved = { id: number; date: string; setNo: number; records: string[] };
export type SetLogDeleted = { id: number; date: string };

/**
 * The set log of one exercise: the last session's sets, today's sets and the form to log another. Used by
 * «Entrenar» (workout-exercise) and by a routine (routine-run). The weight is typed and shown in the person's unit
 * (pounds when imperial) and stored in kg.
 */
export function SetLog({ exercise, source, onSaved, onDeleted }: {
  exercise: OwnExercise;
  source: WorkoutSource;
  onSaved?: (saved: SetLogSaved) => void;
  onDeleted?: (deleted: SetLogDeleted) => void;
}) {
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
  const [loadError, setLoadError] = useState<'owner' | 'load' | null>(null);
  const [saving, setSaving] = useState(false);
  const owner = useRef<string | null>(null);
  const verified = useRef(false);
  const ownerEpoch = useRef<number | null>(null);
  const generation = useRef(0);
  const reading = useRef(0);
  const operation = useRef<symbol | null>(null);
  const [weightText, setWeightText] = useState('');
  const [repsText, setRepsText] = useState('');
  const [timeText, setTimeText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [savedNo, setSavedNo] = useState<number | null>(null);
  const [records, setRecords] = useState<string[]>([]);
  // Typed values or a save in flight when a profile switch begins: they are dropped (they may belong to the previous
  // profile), and the form says so once it is back instead of coming back silently empty.
  const [switchNotice, setSwitchNotice] = useState(false);
  const hasDraft = useRef(false);
  // QA encargo 46: on a `Screen keyboardReveal`, the fields and «Anotar serie» are scrolled above the keyboard when one of
  // the fields is focused (the focused row first when they do not all fit). Outside one, null: nothing changes.
  const keyboardReveal = useKeyboardReveal();
  const formRef = useRef<View>(null);
  const fieldsRef = useRef<View>(null);
  const revealForm = () => keyboardReveal?.reveal(formRef, fieldsRef);
  const releaseForm = () => keyboardReveal?.release(formRef);
  useEffect(() => {
    hasDraft.current = Boolean(weightText || repsText || timeText) || saving;
  }, [weightText, repsText, timeText, saving]);

  const invalidate = useCallback(() => {
    operation.current = null;
    ++generation.current;
    ++reading.current;
  }, []);

  const clearPrivate = useCallback(() => {
    owner.current = null;
    ownerEpoch.current = null;
    verified.current = false;
    invalidate();
    setSets(null);
    setLoadError(null);
    setSaving(false);
    setWeightText('');
    setRepsText('');
    setTimeText('');
    setInputError(null);
    setSavedNo(null);
    setRecords([]);
  }, [invalidate]);

  const load = useCallback(async () => {
    if (isAccountTransitioning()) return;
    const epoch = getAccountTransitionVersion();
    if (ownerEpoch.current !== null && ownerEpoch.current !== epoch) clearPrivate();
    const seq = ++reading.current;
    const current = () => seq === reading.current && epoch === getAccountTransitionVersion() && !isAccountTransitioning();
    let ownerResolved = false;
    try {
      const active = await getWorkoutJournalOwner();
      if (!current()) return;
      if (!active) { verified.current = false; setLoadError('owner'); return; }
      if (owner.current && owner.current !== active) {
        clearPrivate();
        setLoadError('owner');
        return;
      }
      ownerResolved = true;
      const rows = await listWorkoutSets(id);
      if (!current()) return;
      owner.current = active;
      verified.current = true;
      ownerEpoch.current = epoch;
      setToday(todayKey());
      setSets(rows.filter((row) => row.ownerAppUserId === active));
      setLoadError(null);
    } catch (error) {
      if (!current()) return;
      const unavailable = error instanceof Error && error.message === 'workout_owner_unavailable';
      if (!ownerResolved || unavailable) verified.current = false;
      setLoadError(verified.current ? 'load' : 'owner');
    }
  }, [id, clearPrivate]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  useEffect(() => {
    const unsubscribe = subscribeAccountTransition((phase) => {
      if (phase === 'begin') {
        if (hasDraft.current || operation.current) setSwitchNotice(true);
        clearPrivate();
      } else void load();
    });
    return () => {
      invalidate();
      unsubscribe();
    };
  }, [clearPrivate, invalidate, load]);

  const ownerNote = t('workout.ownerUnavailable');
  if (!sets || loadError === 'owner') {
    return loadError
      ? <ErrorNote text={loadError === 'owner' ? ownerNote : t('common.loadError')} onRetry={() => void load()} retryLabel={t('common.retry')} />
      : <Loading />;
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

  const stillCurrent = (ticket: number, epoch: number, expectedOwner: string) =>
    generation.current === ticket && getAccountTransitionVersion() === epoch && !isAccountTransitioning() && owner.current === expectedOwner;

  const add = async () => {
    const expectedOwner = owner.current;
    if (!expectedOwner || !verified.current || ownerEpoch.current !== getAccountTransitionVersion() || operation.current || isAccountTransitioning()) return;
    const ticket = generation.current;
    const epoch = getAccountTransitionVersion();
    // The day is read now, at saving: the set goes to the day it is logged, even after midnight.
    const day = todayKey();
    const input = readInput();
    if (!input) {
      if (timed) setInputError(t('workout.timedError'));
      else {
        const problem = setInputProblem(weightText, repsText, unit);
        setInputError(problem === 'reps' ? t('workout.repsRangeError', { max: MAX_REPS }) : problem === 'kg' ? t('workout.weightRangeError', { max: unit === 'lb' ? Math.floor(MAX_KG / 0.45359237) : MAX_KG, unit }) : t('workout.inputError'));
      }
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
    setSwitchNotice(false);
    const flags = isNewRecord(input, sets);
    const won = [
      flags.kg && t('workout.recordKg'),
      flags.reps && t('workout.recordReps'),
      flags.oneRm && t('workout.recordOneRm'),
      flags.seconds && t('workout.recordTime'),
    ].filter((x): x is string => Boolean(x));
    const pending = Symbol();
    operation.current = pending;
    setSaving(true);
    setSavedNo(null);
    setRecords([]);
    try {
      const savedId = await addWorkoutSet({ date: day, exercise: id, setNo, ...input, source }, expectedOwner);
      if (!stillCurrent(ticket, epoch, expectedOwner)) return;
      setWeightText('');
      setRepsText('');
      setTimeText('');
      setSavedNo(setNo);
      setRecords(won);
      await load();
      if (!stillCurrent(ticket, epoch, expectedOwner)) return;
      touchData();
      onSaved?.({ id: savedId, date: day, setNo, records: won });
    } catch (error) {
      if (!stillCurrent(ticket, epoch, expectedOwner)) return;
      // The profile could not be verified (or is no longer the one the form was opened for): the typed values stay.
      const ownerProblem = error instanceof Error && ['workout_owner_unavailable', 'workout_owner_changed', 'workout_owner_transition'].includes(error.message);
      setInputError(ownerProblem ? ownerNote : t('workout.saveError'));
    } finally {
      if (operation.current === pending) { operation.current = null; setSaving(false); }
    }
  };

  const remove = (s: WorkoutSet) => {
    const expectedOwner = owner.current;
    const ticket = generation.current;
    const epoch = getAccountTransitionVersion();
    if (!expectedOwner || !verified.current || ownerEpoch.current !== epoch || s.ownerAppUserId !== expectedOwner || !stillCurrent(ticket, epoch, expectedOwner)) return;
    Alert.alert(t('workout.deleteConfirm'), t('workout.setNo', { n: s.setNo }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          if (!verified.current || !stillCurrent(ticket, epoch, expectedOwner)) return;
          try {
            await deleteWorkoutSet(s.id, expectedOwner);
            if (!stillCurrent(ticket, epoch, expectedOwner)) return;
            onDeleted?.({ id: s.id, date: s.date });
            await load();
            if (stillCurrent(ticket, epoch, expectedOwner)) touchData();
          } catch {
            if (stillCurrent(ticket, epoch, expectedOwner)) setInputError(t('workout.saveError'));
          }
        },
      },
    ]);
  };

  return (
    <>
      {loadError && <ErrorNote text={t('common.loadError')} onRetry={() => void load()} retryLabel={t('common.retry')} />}
      <EdPanel style={{ gap: spacing.sm }}>
        <SectionTitle>{t('workout.lastTime')}</SectionTitle>
        {previous.length === 0 ? (
          <Text style={{ color: c.edMuted, ...type.caption }}>{t('workout.lastTimeNone')}</Text>
        ) : (
          <Text accessibilityLabel={t('workout.lastTime')} style={{ color: c.edMuted, ...type.body }}>
            {groupSets(previous)
              .map((g) => (g.count > 1 ? t('workout.group', { count: g.count, line: setLine(g) }) : setLine(g)))
              .join(' · ')}
          </Text>
        )}
      </EdPanel>

      <EdPanel style={{ gap: spacing.sm }}>
        <SectionTitle>{t('workout.today')}</SectionTitle>
        {todaySets.length === 0 ? (
          <Text style={{ color: c.edMuted, ...type.caption }}>{t('workout.todayNone')}</Text>
        ) : (
          todaySets.map((s) => (
            <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: c.text, ...type.bodyStrong }}>{`${t('workout.setNo', { n: s.setNo })}: ${setLine(s)}`}</Text>
              </View>
              <IconButton icon="trash-outline" label={t('workout.deleteA11y', { n: s.setNo })} onPress={() => remove(s)} />
            </View>
          ))
        )}
      </EdPanel>

      <EdPanel style={{ gap: spacing.md }}>
        <SectionTitle>{t('workout.addSet')}</SectionTitle>
        {/* From the fields to the button: what is kept above the keyboard (same gap as the card's, so nothing moves). */}
        <View ref={formRef} testID="set-log-form" collapsable={false} style={{ gap: spacing.md }}>
        {timed ? (
          <View ref={fieldsRef} testID="set-log-fields" collapsable={false}>
          <Field
            label={timed === 'minutes' ? t('workout.minutesLabel') : t('workout.secondsLabel')}
            value={timeText}
            onChangeText={setTimeText}
            editable={!saving}
            keyboardType="number-pad"
            inputMode="numeric"
            accessibilityLabel={timed === 'minutes' ? t('workout.minutesLabel') : t('workout.secondsLabel')}
            onFocus={revealForm}
            onBlur={releaseForm}
          />
          </View>
        ) : (
          <View ref={fieldsRef} testID="set-log-fields" collapsable={false} style={{ flexDirection: 'row', gap: spacing.md }}>
            <Field
              containerStyle={{ flex: 1 }}
              label={t('workout.weightLabel', { unit })}
              value={weightText}
              onChangeText={setWeightText}
              editable={!saving}
              keyboardType="decimal-pad"
              inputMode="decimal"
              accessibilityLabel={t('workout.weightLabel', { unit })}
              onFocus={revealForm}
              onBlur={releaseForm}
            />
            <Field
              containerStyle={{ flex: 1 }}
              label={t('workout.repsLabel')}
              value={repsText}
              onChangeText={setRepsText}
              editable={!saving}
              keyboardType="number-pad"
              inputMode="numeric"
              accessibilityLabel={t('workout.repsLabel')}
              onFocus={revealForm}
              onBlur={releaseForm}
            />
          </View>
        )}
        {switchNotice && inputError === null && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.danger, ...type.label }}>
            {t('workout.draftClearedBySwitch')}
          </Text>
        )}
        {inputError !== null && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.danger, ...type.label }}>
            {inputError}
          </Text>
        )}
        <Button title={t('workout.addSet')} icon="add" loading={saving} onPress={() => void add()} />
        </View>
        {savedNo !== null && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.success, ...type.label }}>
            {t('workout.saved', { n: savedNo })}
          </Text>
        )}
        {records.length > 0 && (
          <View accessibilityLiveRegion="polite" style={{ gap: spacing.xs }}>
            <Text style={{ color: c.primary, ...type.bodyStrong }}>{t('workout.recordTitle')}</Text>
            {records.map((r) => (
              <Text key={r} style={{ color: c.text, ...type.bodySmall }}>{`• ${r}`}</Text>
            ))}
          </View>
        )}
      </EdPanel>
    </>
  );
}
