import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Share, View } from 'react-native';

import { Text } from '../components/typography';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { Button, Card, Chip, EmptyState, ErrorNote, Field, Loading, PageHeader, Screen, SectionTitle, Segmented, Small } from '../components/ui';
import {
  adoptUnownedWorkoutSets,
  deleteWorkoutSet,
  listUnownedWorkoutSets,
  listWorkoutSets,
  undoWorkoutSetAdoption,
  updateWorkoutSet,
  type WorkoutSet,
} from '../db/repo';
import { currentLocale } from '../i18n';
import { isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
import { MUSCLE_INFO } from '../lib/muscles';
import { canAdoptUnownedWorkoutSets } from '../lib/legacyWorkoutSets';
import { historyMuscles, historyYears, workoutDays } from '../lib/sw15RoutineHistory';
import { formatDateLong, formatNumber } from '../lib/format';
import { CHALLENGE_EQUIVALENTS, ownExercise, ownExercises, type OwnExercise } from '../lib/ownExercises';
import { weightUnit } from '../lib/units';
import { displayKg, timedInputToSeconds, timedUnit, timedValue } from '../lib/workoutDisplay';
import { personalRecords, validateSetInput, type PersonalRecords } from '../lib/workoutLog';
import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

type Row = { exercise: OwnExercise; sets: WorkoutSet[]; records: PersonalRecords };
/** What «Series anteriores de este teléfono» says after adding them to the profile or undoing it. */
type LegacyResult = { kind: 'adopted' | 'undone' | 'nothing'; count: number };

/**
 * «Mis récords»: the best marks of every exercise that has sets. The one-rep max is an estimate (Epley), and the
 * screen says so.
 */
export default function RecordsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const units = useApp((s) => s.profile?.units ?? 'metric');
  const unit = weightUnit(units);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  const es = locale === 'es';
  const advanced = useApp((s) => s.mode === 'advanced');
  const touchData = useApp((s) => s.touchData);
  const [tab, setTab] = useState<'dates' | 'muscles' | 'records'>(() => advanced ? 'dates' : 'records');
  const [year, setYear] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ set: WorkoutSet; weight: string; reps: string; time: string } | null>(null);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [owner, setOwner] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const generation = useRef(0);
  const mutation = useRef<symbol | null>(null);
  const [shareError, setShareError] = useState(false);
  // Sets from before profiles (no owner): read-only, apart, never in the profile's records unless added explicitly.
  const [legacy, setLegacy] = useState<WorkoutSet[]>([]);
  const [canAdopt, setCanAdopt] = useState(false);
  const [legacyOpen, setLegacyOpen] = useState(false);
  const [adoptConfirm, setAdoptConfirm] = useState(false);
  const [legacyResult, setLegacyResult] = useState<LegacyResult | null>(null);
  const [legacyError, setLegacyError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (isAccountTransitioning()) return;
    const ticket = ++generation.current;
    try {
      const activeOwner = await getWorkoutJournalOwner();
      if (!activeOwner) {
        const unowned = await listUnownedWorkoutSets();
        if (ticket === generation.current) { setOwner(null); setRows([]); setLegacy(unowned); setCanAdopt(false); setFailed(false); }
        return;
      }
      const withSets: Row[] = [];
      // SQLite startup and operation queues have historically failed on many concurrent reads on SDK 57.
      for (const exercise of ownExercises()) {
        if (ticket !== generation.current) return;
        const sets = await listWorkoutSets(exercise.id);
        const priorId = CHALLENGE_EQUIVALENTS[exercise.id];
        if (priorId) sets.push(...await listWorkoutSets(priorId));
        const owned = sets.filter((set) => set.ownerAppUserId === activeOwner);
        if (owned.length > 0) withSets.push({ exercise, sets: owned, records: personalRecords(owned) });
      }
      if (ticket !== generation.current) return;
      const unowned = await listUnownedWorkoutSets();
      const adoptable = unowned.length > 0 && await canAdoptUnownedWorkoutSets(activeOwner);
      if ((await getWorkoutJournalOwner()) !== activeOwner || ticket !== generation.current) return;
      setOwner(activeOwner);
      setLegacy(unowned);
      setCanAdopt(adoptable);
      setRows(withSets.sort((a, b) => a.exercise.name[locale].localeCompare(b.exercise.name[locale], locale)));
      setFailed(false);
    } catch (error) {
      console.warn('Records not loaded', error);
      if (ticket === generation.current) setFailed(true);
    }
  }, [locale]);

  useFocusEffect(
    useCallback(() => {
      void load();
      const unsubscribe = subscribeAccountTransition((phase) => {
        mutation.current = null;
        ++generation.current;
        setOwner(null);
        setRows(null);
        setEdit(null);
        setEditBusy(false);
        setEditError(null);
        setDeleteId(null);
        setExpanded(null);
        setLegacy([]);
        setCanAdopt(false);
        setLegacyOpen(false);
        setAdoptConfirm(false);
        setLegacyResult(null);
        setLegacyError(null);
        if (phase === 'end') void load();
      });
      return () => { ++generation.current; unsubscribe(); };
    }, [load]),
  );

  if (failed) {
    return (
      <Screen>
        <Stack.Screen options={{ title: '' }} />
        <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />
      </Screen>
    );
  }
  if (!rows) return <Loading />;

  const n = (v: number) => formatNumber(v, locale, 1);
  const repsText = (reps: number) => t('workout.reps', { count: reps });
  // A best time in the exercise's unit: «45 s», «20 min».
  const timeText = (seconds: number, exerciseId: string) => {
    const u = timedUnit(exerciseId) ?? 'seconds';
    return t(u === 'minutes' ? 'workout.timeMinutes' : 'workout.timeSeconds', { n: timedValue(seconds, u) });
  };

  const visibleTab = !advanced && tab === 'muscles' ? 'dates' : tab;
  const allSets = rows.flatMap(({ sets }) => sets);
  const years = historyYears(allSets);
  const dates = workoutDays(allSets, year);
  const byMuscle = historyMuscles(allSets, year);
  const legacyDays = workoutDays(legacy, null);
  const canChange = (set: WorkoutSet) => Boolean(owner && set.ownerAppUserId === owner && !isAccountTransitioning());
  const startEdit = (set: WorkoutSet) => {
    if (!canChange(set)) return;
    setDeleteId(null);
    const timed = timedUnit(ownExercise(set.exercise)?.id ?? set.exercise) ?? 'seconds';
    setEdit({
      set,
      weight: set.kg === null ? '' : String(displayKg(set.kg, units)),
      reps: set.reps === null ? '' : String(set.reps),
      time: set.seconds === null ? '' : String(timedValue(set.seconds, timed)),
    });
    setEditError(null);
  };
  const saveEdit = async () => {
    if (!edit || mutation.current || !canChange(edit.set)) return;
    const ticket = generation.current;
    const id = ownExercise(edit.set.exercise)?.id ?? edit.set.exercise;
    const seconds = timedInputToSeconds(edit.time, timedUnit(id) ?? 'seconds');
    const weights = validateSetInput(edit.weight, edit.reps, unit);
    const patch = edit.set.seconds !== null ? (seconds === null ? null : { seconds }) : weights;
    if (patch === null) {
      setEditError(es ? 'Revisa los valores de la serie.' : 'Check the set values.');
      return;
    }
    const operation = Symbol();
    mutation.current = operation;
    setEditBusy(true);
    try {
      if ((await getWorkoutJournalOwner()) !== edit.set.ownerAppUserId || ticket !== generation.current) return;
      if (edit.set.seconds !== null) {
        if (seconds !== edit.set.seconds) await updateWorkoutSet(edit.set.id, { seconds }, edit.set.ownerAppUserId ?? undefined);
      } else {
        // Do not round-trip the stored kilograms through a rounded display value unless the field changed.
        const initialWeight = edit.set.kg === null ? '' : String(displayKg(edit.set.kg, units));
        if (weights) await updateWorkoutSet(edit.set.id, {
          ...(edit.weight === initialWeight ? {} : { kg: weights.kg }),
          ...(weights.reps === edit.set.reps ? {} : { reps: weights.reps }),
        }, edit.set.ownerAppUserId ?? undefined);
      }
      if (ticket !== generation.current) return;
      setEdit(null);
      touchData();
      await load();
    } catch {
      if (ticket === generation.current) setEditError(es ? 'No se guardaron los cambios. Vuelve a intentarlo.' : 'Changes were not saved. Try again.');
    } finally {
      if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
    }
  };
  const confirmDelete = async (set: WorkoutSet) => {
    if (mutation.current || deleteId !== set.id || !canChange(set)) return;
    const ticket = generation.current;
    const operation = Symbol();
    mutation.current = operation;
    setEditBusy(true);
    try {
      if ((await getWorkoutJournalOwner()) !== set.ownerAppUserId || ticket !== generation.current) return;
      await deleteWorkoutSet(set.id, set.ownerAppUserId ?? undefined);
      if (ticket !== generation.current) return;
      setDeleteId(null);
      touchData();
      await load();
    } catch {
      if (ticket === generation.current) setEditError(es ? 'No se pudo eliminar la serie.' : 'Could not delete the set.');
    } finally {
      if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
    }
  };
  const adoptLegacy = async () => {
    const activeOwner = owner;
    if (mutation.current || !activeOwner || !canAdopt || legacy.length === 0 || isAccountTransitioning()) return;
    const ticket = generation.current;
    const operation = Symbol();
    mutation.current = operation;
    setEditBusy(true);
    setLegacyError(null);
    try {
      if ((await getWorkoutJournalOwner()) !== activeOwner || ticket !== generation.current) return;
      // The guard is checked again right before the write, not only when the screen loaded.
      if (!(await canAdoptUnownedWorkoutSets(activeOwner))) {
        if (ticket !== generation.current) return;
        setCanAdopt(false);
        setAdoptConfirm(false);
        return;
      }
      const ids = await adoptUnownedWorkoutSets(legacy.map((set) => set.id), activeOwner);
      if (ticket !== generation.current) return;
      setAdoptConfirm(false);
      setLegacyOpen(false);
      setLegacyResult(ids.length > 0 ? { kind: 'adopted', count: ids.length } : { kind: 'nothing', count: 0 });
      touchData();
      await load();
    } catch {
      if (ticket === generation.current) setLegacyError(t('workout.records.legacy.adoptError'));
    } finally {
      if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
    }
  };
  const undoAdoption = async () => {
    const activeOwner = owner;
    if (mutation.current || !activeOwner || legacyResult?.kind !== 'adopted' || isAccountTransitioning()) return;
    const ticket = generation.current;
    const operation = Symbol();
    mutation.current = operation;
    setEditBusy(true);
    setLegacyError(null);
    try {
      if ((await getWorkoutJournalOwner()) !== activeOwner || ticket !== generation.current) return;
      const count = await undoWorkoutSetAdoption(activeOwner);
      if (ticket !== generation.current) return;
      resetSeriesControls();
      setLegacyResult({ kind: 'undone', count });
      touchData();
      await load();
    } catch {
      if (ticket === generation.current) setLegacyError(t('workout.records.legacy.undoError'));
    } finally {
      if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
    }
  };
  const resetSeriesControls = () => { setEdit(null); setDeleteId(null); setEditError(null); };
  const setLine = (set: WorkoutSet) => {
    const id = ownExercise(set.exercise)?.id ?? set.exercise;
    return [
      set.kg !== null ? n(displayKg(set.kg, units)) + ' ' + unit : null,
      set.reps !== null ? repsText(set.reps) : null,
      set.seconds !== null ? timeText(set.seconds, id) : null,
    ].filter(Boolean).join(' · ');
  };
  const shareDate = async (date: string, sets: WorkoutSet[]) => {
    setShareError(false);
    const message = [formatDateLong(date, locale), ...sets.map((set) =>
      (ownExercise(set.exercise)?.name[locale] ?? set.exercise) + ' · ' + setLine(set))].join('\n');
    try {
      await Share.share({ message });
    } catch {
      setShareError(true);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader title={advanced ? (es ? 'Historial de entrenamiento' : 'Workout history') : t('workout.myRecords')} />
      <Small>{t('workout.records.legacySetsNotice')}</Small>
      {(legacy.length > 0 || legacyResult !== null) && (
        <Card style={{ gap: spacing.sm, borderLeftWidth: 4, borderLeftColor: c.textMuted }}>
          {legacy.length > 0 && (
            <>
              <SectionTitle>{t('workout.records.legacy.title')}</SectionTitle>
              <Small>{t('workout.records.legacy.intro')}</Small>
              <Text style={{ color: c.text, fontSize: font.body }}>{t('workout.records.legacy.count', { count: legacy.length })}</Text>
              <Button small variant="secondary" icon={legacyOpen ? 'chevron-up-outline' : 'chevron-down-outline'}
                title={t(legacyOpen ? 'workout.records.legacy.hide' : 'workout.records.legacy.show')}
                accessibilityLabel={t(legacyOpen ? 'workout.records.legacy.hide' : 'workout.records.legacy.show')}
                onPress={() => setLegacyOpen(!legacyOpen)} />
              {legacyOpen && legacyDays.map(([date, sets]) => (
                <View key={date} style={{ gap: spacing.xs }}>
                  <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{formatDateLong(date, locale)}</Text>
                  {sets.map((set) => (
                    <Small key={set.id}>
                      {(ownExercise(set.exercise)?.name[locale] ?? set.exercise) + ' · ' + t('workout.setNo', { n: set.setNo }) + ' · ' + setLine(set)}
                    </Small>
                  ))}
                </View>
              ))}
              {canAdopt && owner ? (
                adoptConfirm ? (
                  <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
                    <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>
                      {t('workout.records.legacy.confirmTitle', { count: legacy.length })}
                    </Text>
                    <Small>{t('workout.records.legacy.confirmBody')}</Small>
                    <Button title={t('workout.records.legacy.confirm')} disabled={editBusy}
                      accessibilityLabel={t('workout.records.legacy.confirmA11y', { count: legacy.length })}
                      onPress={() => void adoptLegacy()} />
                    <Button title={t('common.cancel')} variant="secondary" disabled={editBusy}
                      accessibilityLabel={t('workout.records.legacy.cancelA11y')}
                      onPress={() => setAdoptConfirm(false)} />
                  </View>
                ) : (
                  <Button title={t('workout.records.legacy.adopt')} icon="person-add-outline" variant="secondary" disabled={editBusy}
                    accessibilityLabel={t('workout.records.legacy.adoptA11y', { count: legacy.length })}
                    onPress={() => { setLegacyResult(null); setLegacyError(null); setAdoptConfirm(true); }} />
                )
              ) : (
                <Small>{t('workout.records.legacy.readOnly')}</Small>
              )}
            </>
          )}
          {legacyResult && (
            <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.body }}>
              {legacyResult.kind === 'nothing'
                ? t('workout.records.legacy.nothingLeft')
                : t(legacyResult.kind === 'adopted' ? 'workout.records.legacy.adopted' : 'workout.records.legacy.undone', { count: legacyResult.count })}
            </Text>
          )}
          {legacyResult?.kind === 'adopted' && (
            <Button title={t('workout.records.legacy.undo')} icon="arrow-undo-outline" variant="secondary" disabled={editBusy}
              accessibilityLabel={t('workout.records.legacy.undoA11y')}
              onPress={() => void undoAdoption()} />
          )}
          {legacyError && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{legacyError}</Text>}
        </Card>
      )}
      <Segmented
        value={visibleTab}
        onChange={(next) => { setTab(next); setExpanded(null); resetSeriesControls(); }}
        options={[
          { value: 'dates' as const, label: es ? 'Series por fecha' : 'Sets by date' },
          ...(advanced ? [{ value: 'muscles' as const, label: es ? 'Músculos' : 'Muscles' }] : []),
          { value: 'records' as const, label: es ? 'Récords' : 'Records' },
        ]}
      />
      {visibleTab !== 'records' && (
        <>
          <Button title={es ? 'Registrar entrenamiento' : 'Log workout'} icon="add" onPress={() => router.push('/workout')} />
          {years.length > 0 && (
            <>
              <SectionTitle>{es ? 'Año' : 'Year'}</SectionTitle>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                <Chip label={es ? 'Todos los años' : 'All years'} onPress={() => { setYear(null); resetSeriesControls(); }} selected={year === null} />
                {years.map((value) => (
                  <Chip key={value} label={value} onPress={() => { setYear(value); resetSeriesControls(); }} selected={year === value} />
                ))}
              </View>
            </>
          )}
          {shareError && <Small>{es ? 'No se pudo abrir la opción para compartir.' : 'Could not open sharing.'}</Small>}
          {visibleTab === 'dates' ? (
            dates.length === 0 ? <EmptyState icon="calendar-outline" text={es ? 'No hay entrenamientos en estas fechas.' : 'No workouts on these dates.'} /> : (
              dates.map(([date, sets]) => (
                <Card key={date} style={{ gap: spacing.sm }}>
                  <Button title={formatDateLong(date, locale)} variant="secondary" icon="calendar-outline"
                    onPress={() => { setExpanded(expanded === date ? null : date); resetSeriesControls(); }} />
                  <Small>{sets.length + (es ? ' series' : ' sets')}</Small>
                  {expanded === date && (
                    <>
                      <Button title={es ? 'Compartir día' : 'Share day'} variant="secondary" icon="share-outline" onPress={() => void shareDate(date, sets)} />
                      {sets.map((set) => {
                        const name = ownExercise(set.exercise)?.name[locale] ?? set.exercise;
                        const timed = timedUnit(ownExercise(set.exercise)?.id ?? set.exercise) ?? 'seconds';
                        return (
                          <View key={set.id} style={{ gap: spacing.sm }}>
                            <Text style={{ color: c.text, fontSize: font.body }}>{name + ' · ' + t('workout.setNo', { n: set.setNo })}</Text>
                            <Small>{setLine(set)}</Small>
                            {canChange(set) && (
                              <>
                                <Button small title={es ? 'Editar serie' : 'Edit set'} icon="create-outline" variant="secondary" disabled={editBusy} onPress={() => startEdit(set)} />
                                <Button small title={es ? 'Eliminar serie' : 'Delete set'} icon="trash-outline" variant="secondary" disabled={editBusy}
                                  onPress={() => { resetSeriesControls(); setDeleteId(set.id); }} />
                                {deleteId === set.id && (
                                  <>
                                    <Small>{t('workout.deleteConfirm')}</Small>
                                    {editError && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{editError}</Text>}
                                    <Button title={t('common.delete')} disabled={editBusy} onPress={() => void confirmDelete(set)} />
                                    <Button title={t('common.cancel')} disabled={editBusy} variant="secondary" onPress={resetSeriesControls} />
                                  </>
                                )}
                              </>
                            )}
                            {edit?.set.id === set.id && (
                              <>
                                {set.seconds !== null ? (
                                  <Field label={t(timed === 'minutes' ? 'workout.minutesLabel' : 'workout.secondsLabel')}
                                    keyboardType="number-pad" value={edit.time} editable={!editBusy} onChangeText={(time) => setEdit({ ...edit, time })} />
                                ) : (
                                  <>
                                    <Field label={t('workout.weightLabel', { unit })} keyboardType="decimal-pad"
                                      value={edit.weight} editable={!editBusy} onChangeText={(weight) => setEdit({ ...edit, weight })} />
                                    <Field label={t('workout.repsLabel')} keyboardType="number-pad"
                                      value={edit.reps} editable={!editBusy} onChangeText={(reps) => setEdit({ ...edit, reps })} />
                                  </>
                                )}
                                {editError && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{editError}</Text>}
                                <Button title={es ? 'Guardar cambios' : 'Save changes'} disabled={editBusy} onPress={() => void saveEdit()} />
                                <Button title={t('common.cancel')} disabled={editBusy} variant="secondary" onPress={() => setEdit(null)} />
                              </>
                            )}
                          </View>
                        );
                      })}
                    </>
                  )}
                </Card>
              ))
            )
          ) : (
            byMuscle.length === 0 ? <EmptyState icon="body-outline" text={es ? 'No hay series con músculos identificados.' : 'No sets have identified muscles.'} /> : (
              byMuscle.map(([muscle, sets]) => (
                <Card key={muscle} style={{ gap: spacing.sm }}>
                  <SectionTitle>{MUSCLE_INFO[muscle].technical[locale]}</SectionTitle>
                  <Small>{sets.length + (es ? ' series' : ' sets')}</Small>
                  {[...new Set(sets.map(({ exercise }) => ownExercise(exercise)?.id ?? exercise))].map((id) => (
                    <Button key={id} title={ownExercise(id)?.name[locale] ?? id} variant="secondary"
                      onPress={() => router.push({ pathname: '/workout-exercise', params: { id } })} />
                  ))}
                </Card>
              ))
            )
          )}
        </>
      )}
      {visibleTab === 'records' && (
        <>

          {advanced && <Button title={t('compareRecords.open')} variant="secondary" icon="swap-horizontal-outline" onPress={() => router.push('/records-compare')} />}
          <Button title={t('routines.title')} variant="secondary" icon="list-outline" onPress={() => router.push('/routines')} />

          {rows.length === 0 ? (
            <EmptyState icon="trophy-outline" object={HIGGSFIELD_EMPTY.records} text={t('workout.records.empty')} />
          ) : (
            rows.map(({ exercise, records }) => {
              const name = exercise.name[locale];
              const kg = records.bestKg;
              const reps = records.bestReps;
              const oneRm = records.bestOneRm;
              const time = records.bestSeconds;
              // The values as text, used both on the card and in the screen reader label (the label replaces the
              // card's content for assistive tech, so it has to say everything the card shows).
              const weightValue = kg
                ? kg.reps === null
                  ? t('workout.records.weightOnly', { weight: n(displayKg(kg.kg, units)), unit })
                  : t('workout.records.weightReps', { weight: n(displayKg(kg.kg, units)), unit, reps: repsText(kg.reps) })
                : null;
              const repsValue = reps
                ? reps.kg === null
                  ? repsText(reps.reps)
                  : t('workout.records.repsWith', { reps: repsText(reps.reps), weight: n(displayKg(reps.kg, units)), unit })
                : null;
              const oneRmValue = oneRm ? `${n(displayKg(oneRm.value, units))} ${unit}` : null;
              const timeValue = time ? timeText(time.seconds, exercise.id) : null;
              const label = [
                name,
                weightValue && `${t('workout.records.bestWeight')}: ${weightValue}`,
                repsValue && `${t('workout.records.bestReps')}: ${repsValue}`,
                oneRmValue && `${t('workout.records.oneRm')}: ${oneRmValue}`,
                timeValue && `${t('workout.records.bestTime')}: ${timeValue}`,
              ]
                .filter((x): x is string => Boolean(x))
                .join('. ');
              return (
                <Pressable
                  key={exercise.id}
                  onPress={() => router.push({ pathname: '/workout-exercise', params: { id: exercise.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, minHeight: 48 })}
                >
                  <Card style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.sm }}>
                    <View style={{ gap: 2 }}>
                      <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{name}</Text>
                      <Small>{t(`workout.zone.${exercise.zone}`)}</Small>
                    </View>
                    {kg && (
                      <View style={{ gap: 2 }}>
                        <Text style={{ color: c.text, fontSize: font.body }}>
                          <Text style={{ fontWeight: '700' }}>{`${t('workout.records.bestWeight')}: `}</Text>
                          {weightValue}
                        </Text>
                        <Small>{t('workout.records.onDate', { date: formatDateLong(kg.date, locale) })}</Small>
                      </View>
                    )}
                    {reps && (
                      <View style={{ gap: 2 }}>
                        <Text style={{ color: c.text, fontSize: font.body }}>
                          <Text style={{ fontWeight: '700' }}>{`${t('workout.records.bestReps')}: `}</Text>
                          {repsValue}
                        </Text>
                        <Small>{t('workout.records.onDate', { date: formatDateLong(reps.date, locale) })}</Small>
                      </View>
                    )}
                    {oneRm && (
                      <View style={{ gap: 2 }}>
                        <Text style={{ color: c.text, fontSize: font.body }}>
                          <Text style={{ fontWeight: '700' }}>{`${t('workout.records.oneRm')}: `}</Text>
                          {oneRmValue}
                        </Text>
                        <Small>{t('workout.records.onDate', { date: formatDateLong(oneRm.date, locale) })}</Small>
                      </View>
                    )}
                    {time && (
                      <View style={{ gap: 2 }}>
                        <Text style={{ color: c.text, fontSize: font.body }}>
                          <Text style={{ fontWeight: '700' }}>{`${t('workout.records.bestTime')}: `}</Text>
                          {timeValue}
                        </Text>
                        <Small>{t('workout.records.onDate', { date: formatDateLong(time.date, locale) })}</Small>
                      </View>
                    )}
                  </Card>
                </Pressable>
              );
            })
          )}

          {rows.length > 0 && <Small>{t('workout.records.oneRmNote')}</Small>}
        </>
      )}
    </Screen>
  );
}
