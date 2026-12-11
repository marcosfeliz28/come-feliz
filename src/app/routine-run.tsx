import { TANDA3_OBJECTS } from '../components/approvedObjects';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, AppState, useWindowDimensions, View } from 'react-native';

import { ExerciseThumb } from '../components/ExerciseThumb';
import { OwnExerciseMedia } from '../components/OwnExerciseMedia';
import { SetLog } from '../components/SetLog';
import { TrainingRunBridgeLauncher } from '../components/TrainingRunBridgeLauncher';
import { EdPanel, EdSubLoading, EdSubScreen, EdSubTitle } from '../components/edSubScreen';
import { Text } from '../components/typography';
import { Button, EmptyState, ErrorNote, SectionTitle, Small } from '../components/ui';
import { listWorkoutSetsForDate, type WorkoutSet } from '../db/repo';
import { isAccountIdentityEpochCurrent } from '../lib/accountIdentityEpoch';
import { getActiveAppUserId } from '../lib/accountState';
import { currentLocale } from '../i18n';
import { loadKeepingData } from '../lib/loadGuard';
import { applyReminders, reminderTexts } from '../lib/notifications';
import { clearRoutineRun, loadRoutineRun, saveRoutineRun, setRestClockShowing } from '../lib/restTimer';
import { canonicalOwnId, ownExercise } from '../lib/ownExercises';
import { readPersonalRoutinesForUi } from '../lib/personalRoutineUi';
import { availableItems, type Routine, type RoutineItem, unavailableItems } from '../lib/routines';
import { useAccountEpochVersion } from '../lib/useAccountEpochVersion';
import { useApp } from '../store/app';
import { DENSITY, spacing, type, useColors } from '../theme';

/** What the person records in one routine: the records beaten, with the exercise they belong to. */
type RunRecord = { name: string; text: string };

/** The target of an item in words: «3 series de 10 reps», «2 series de 30 s», «3 series». */
function TargetLine({ item }: { item: RoutineItem }) {
  const { t } = useTranslation();
  const count = item.sets;
  if (item.seconds !== undefined) return <>{t('routines.run.targetWith', { count, value: t('workout.timeSeconds', { n: item.seconds }) })}</>;
  if (item.reps !== undefined) return <>{t('routines.run.targetWith', { count, value: t('workout.reps', { count: item.reps }) })}</>;
  return <>{t('routines.run.targetSets', { count })}</>;
}

/**
 * «Empezar» a routine: its exercises in order. On each one, the last session and the set log (SetLog, the same as
 * «Entrenar», with source `free`). An exercise that is no longer in the library is skipped, with a notice. At the end,
 * the sets logged in this run (since it started) and the records beaten in it.
 */
export default function RoutineRunScreen() {
  const version = useAccountEpochVersion();
  return version === null ? <EdSubLoading fallback="/routines" /> : <RoutineRunForAccount key={version} version={version} />;
}

function RoutineRunForAccount({ version }: { version: number }) {
  const { width } = useWindowDimensions();
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';

  const [routine, setRoutine] = useState<Routine | null | undefined>(undefined);
  const [index, setIndex] = useState(0);
  const [records, setRecords] = useState<RunRecord[]>([]);
  const [finished, setFinished] = useState(false);
  const [daySets, setDaySets] = useState<WorkoutSet[] | null>(null);
  // Only successful SetLog writes from this mounted run are part of its summary.
  const runSets = useRef(new Map<number, { step: number; date: string }>());
  const [summaryStepById, setSummaryStepById] = useState<ReadonlyMap<number, number>>(() => new Map());
  const [techniqueOpen, setTechniqueOpen] = useState(false);
  const [restUntil, setRestUntil] = useState<number | null>(null);
  const runCopy = {
    open: t('trainingCopy.techniqueOpen'),
    close: t('trainingCopy.techniqueClose'),
    saved: t('trainingCopy.setsLogged'),
    rest: t('trainingCopy.rest'),
    skip: t('trainingCopy.skipRest'),
    more: t('trainingCopy.extendRest'),
    ended: t('trainingCopy.restDone'),
  };
  /** Reading the routine failed (not «it does not exist»): the note offers to try again. */
  const [loadError, setLoadError] = useState(false);
  const alive = useRef(true);
  const load = useCallback(() => {
    void loadKeepingData(readPersonalRoutinesForUi, (list) => setRoutine(list.find((r) => r.id === id) ?? null), setLoadError, () => alive.current && isAccountIdentityEpochCurrent({ version }));
  }, [id, version]);
  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  // L2-05: where the run is (the exercise and the end of the rest) is kept on this phone, so closing the app and opening it
  // again comes back to the same set and the same end of the rest (src/lib/restTimer.ts). While a rest is ahead the reminder
  // planning adds its notice; changing the rest plans again, so «Saltar» cancels it.
  const runOwner = useRef<string | null | undefined>(undefined);
  const [runReady, setRunReady] = useState(false);
  const routineId = routine?.id ?? null;
  const stepCount = routine ? availableItems(routine.items).length : 0;
  useEffect(() => {
    if (!routineId || runReady) return;
    let active = true;
    (async () => {
      const owner = await Promise.resolve()
        .then(() => getActiveAppUserId())
        .catch(() => null);
      const run = await loadRoutineRun(owner, routineId, Date.now());
      if (!active || !alive.current || !isAccountIdentityEpochCurrent({ version })) return;
      runOwner.current = owner;
      if (run) {
        setIndex(Math.min(run.index, Math.max(0, stepCount - 1)));
        // The sets saved before closing count again here and in the summary.
        for (const set of run.sets) runSets.current.set(set.id, { step: set.step, date: set.date });
        setSummaryStepById(new Map(run.sets.map((set) => [set.id, set.step])));
        // A rest already over is not brought back (sanitizeRoutineRun): reopening late never vibrates.
        if (run.restUntil !== null) setRestUntil(run.restUntil);
      }
      setRunReady(true);
    })();
    return () => {
      active = false;
    };
  }, [routineId, stepCount, runReady, version]);
  const replanned = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (!runReady || !routineId || runOwner.current === undefined) return;
    const replan = () => {
      if (replanned.current === (finished ? null : restUntil)) return;
      replanned.current = finished ? null : restUntil;
      void applyReminders(useApp.getState().reminders, reminderTexts(t)).catch(() => undefined);
    };
    if (finished) {
      void clearRoutineRun().then(replan);
      return;
    }
    const sets = [...runSets.current].map(([id, set]) => ({ id, step: set.step, date: set.date }));
    void saveRoutineRun({ owner: runOwner.current, routineId, index, restUntil, at: Date.now(), sets }).then(replan);
  }, [runReady, routineId, index, restUntil, finished, summaryStepById, t]);

  // The day's sets for the summary, read when the run ends. A failed read is not «0 sets done».
  const [setsError, setSetsError] = useState(false);
  const loadSets = useCallback(() => {
    const tracked = new Map(runSets.current);
    void loadKeepingData(async () => {
      const dates = [...new Set([...tracked.values()].map((set) => set.date))];
      const rows = (await Promise.all(dates.map((date) => listWorkoutSetsForDate(date)))).flat();
      return rows.filter((set) => tracked.get(set.id)?.date === set.date);
    }, setDaySets, setSetsError, () => alive.current && isAccountIdentityEpochCurrent({ version }));
  }, [version]);
  useEffect(() => {
    if (finished) loadSets();
  }, [finished, loadSets]);

  if (loadError && routine === undefined) {
    return (
      <EdSubScreen dense fallback="/routines" gap={DENSITY.section}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </EdSubScreen>
    );
  }
  if (routine === undefined) return <EdSubLoading fallback="/routines" />;
  if (routine === null) {
    return (
      <EdSubScreen dense fallback="/routines" gap={DENSITY.section}>
        <EmptyState icon="list-outline" object={TANDA3_OBJECTS.inv15.empty} text={t('routines.notFound')} />
      </EdSubScreen>
    );
  }

  // The exercises that can be done now, in order; the others are skipped with a notice.
  const steps = availableItems(routine.items);
  const skipped = unavailableItems(routine.items).length;
  const skippedNotice = skipped > 0 ? <Small>{t('routines.run.skipped', { count: skipped })}</Small> : null;

  if (finished) {
    return (
      <EdSubScreen dense fallback="/routines" gap={DENSITY.section}>
        <EdSubTitle eyebrow={t('routines.run.eyebrow')} title={t('routines.run.doneTitle')} subtitle={t('routines.run.doneIntro', { name: routine.name })} />

        <EdPanel style={{ gap: spacing.sm }}>
          <SectionTitle>{t('routines.run.setsToday')}</SectionTitle>
          {setsError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={loadSets} />}
          {!setsError && steps.map((item, i) => {
            const name = ownExercise(item.exercise)?.name[locale] ?? item.exercise;
            const done = (daySets ?? []).filter((set) => summaryStepById.get(set.id) === i).length;
            return (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <ExerciseThumb id={item.exercise} />
                <Text style={{ flex: 1, color: c.text, ...type.body }}>{`${name}: ${t('routines.run.doneOf', { done, total: item.sets })}`}</Text>
              </View>
            );
          })}
          {skippedNotice}
        </EdPanel>

        <EdPanel style={{ gap: spacing.sm }}>
          <SectionTitle>{t('workout.recordTitle')}</SectionTitle>
          {records.length === 0 ? (
            <Small>{t('routines.run.noRecords')}</Small>
          ) : (
            records.map((r, i) => (
              <Text key={i} style={{ color: c.text, ...type.body }}>{`• ${r.name}: ${r.text}`}</Text>
            ))
          )}
        </EdPanel>

        <Button title={t('routines.run.back')} variant="secondary" icon="list-outline" onPress={() => router.replace('/routines')} />
      </EdSubScreen>
    );
  }

  const item = steps[index];
  const exercise = item ? ownExercise(item.exercise) : undefined;
  if (!item || !exercise) {
    return (
      <EdSubScreen dense fallback="/routines" gap={DENSITY.section}>
        <EdSubTitle eyebrow={t('routines.run.eyebrow')} title={routine.name} />
        <EmptyState icon="list-outline" object={TANDA3_OBJECTS.inv15.empty} text={t('routines.run.allUnavailable')} />
        {skippedNotice}
        <Button title={t('routines.run.back')} variant="secondary" icon="list-outline" onPress={() => router.replace('/routines')} />
      </EdSubScreen>
    );
  }

  const last = index === steps.length - 1;
  const savedHere = [...summaryStepById.values()].filter((step) => step === index).length;

  return (
    <EdSubScreen
      dense
      fallback="/routines"
      gap={DENSITY.section}
      contentStyle={width < 360 ? { gap: spacing.md } : undefined}
      eyebrow={t('routines.run.step', { n: index + 1, total: steps.length })}
      title={exercise.name[locale]}
      subtitle={routine.name}
    >
      <TrainingRunBridgeLauncher />
      {skippedNotice}

      <EdPanel style={{ backgroundColor: c.edTile, borderLeftWidth: 4, borderLeftColor: c.heading }}>
        <Text style={{ color: c.text, ...type.subtitle }}>
          <TargetLine item={item} />
        </Text>
      </EdPanel>

      <Small>{`${runCopy.saved}: ${savedHere} / ${item.sets}`}</Small>
      {restUntil !== null && <RoutineRestClock restUntil={restUntil} labels={runCopy}
        onExtend={() => setRestUntil((until) => until === null ? null : Math.max(Date.now(), until) + 15000)}
        onSkip={() => setRestUntil(null)} />}

      <Button title={techniqueOpen ? runCopy.close : runCopy.open} variant="secondary" icon="information-circle-outline"
        onPress={() => setTechniqueOpen((open) => !open)} />
      {techniqueOpen && (
        <>
          <OwnExerciseMedia key={`media-${index}-${item.exercise}`} id={exercise.id} label={exercise.name[locale]} />
          <Button title={t('areas.training.explore.details')} variant="secondary" icon="information-circle-outline"
            onPress={() => router.push({ pathname: '/workout-exercise', params: { id: canonicalOwnId(exercise.id), source: 'free', exerciseIds: [...new Set(steps.map((step) => canonicalOwnId(step.exercise)))].join(',') } })} />
        </>
      )}

      <SetLog
        key={`${index}-${item.exercise}`}
        exercise={exercise}
        source="free"
        onSaved={({ id: savedId, date, records: won }) => {
          if (!alive.current || !isAccountIdentityEpochCurrent({ version }) || runSets.current.has(savedId)) return;
          runSets.current.set(savedId, { step: index, date });
          setSummaryStepById((ids) => new Map(ids).set(savedId, index));
          setRestUntil(Date.now() + 60000);
          if (won.length) setRecords((list) => [...list, ...won.map((text) => ({ name: exercise.name[locale], text }))]);
        }}
        onDeleted={({ id: deletedId }) => {
          if (!alive.current || !isAccountIdentityEpochCurrent({ version }) || !runSets.current.delete(deletedId)) return;
          setSummaryStepById((ids) => {
            if (!ids.has(deletedId)) return ids;
            const next = new Map(ids);
            next.delete(deletedId);
            return next;
          });
        }}
      />

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Button title={t('routines.run.prev')} variant="secondary" icon="arrow-back-outline" disabled={index === 0} onPress={() => { setTechniqueOpen(false); setRestUntil(null); setIndex((i) => i - 1); }} />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            title={last ? t('routines.run.finish') : t('routines.run.next')}
            icon={last ? 'checkmark-outline' : 'arrow-forward-outline'}
            onPress={() => {
              setTechniqueOpen(false);
              setRestUntil(null);
              if (last) setFinished(true);
              else setIndex((i) => i + 1);
            }}
          />
        </View>
      </View>
    </EdSubScreen>
  );
}

/** A zero reached later than this (the app was in the background) is not vibrated: the notice already told the person. */
const REST_VIBRATE_WINDOW_MS = 2000;
/** How long past 0 the clock still counts as showing, for the notice delivered at that moment (src/lib/notifications.ts). */
const REST_NOTICE_GRACE_MS = 5000;

/** Only this subtree redraws on the second boundary, never the series editor. */
function RoutineRestClock({ restUntil, labels, onExtend, onSkip }: {
  restUntil: number;
  labels: { rest: string; more: string; skip: string; ended: string };
  onExtend: () => void;
  onSkip: () => void;
}) {
  const c = useColors();
  const [now, setNow] = useState(() => Date.now());
  const restSeconds = Math.max(0, Math.ceil((restUntil - now) / 1000));
  const restDoneLabel = useRef(labels.ended);
  useEffect(() => { restDoneLabel.current = labels.ended; }, [labels.ended]);
  const announcedDeadline = useRef<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => { if (timer !== undefined) clearTimeout(timer); };
    let grace: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      const left = restUntil - current;
      // The flag stays up a little past 0, when the notice is delivered, so it shows no banner over the clock's own signal.
      setRestClockShowing(left > -REST_NOTICE_GRACE_MS);
      if (left <= 0 && left > -REST_NOTICE_GRACE_MS && grace === undefined) grace = setTimeout(() => setRestClockShowing(false), REST_NOTICE_GRACE_MS + left);
      if (left > 0) {
        timer = setTimeout(tick, left % 1000 || 1000);
      } else if (announcedDeadline.current !== restUntil) {
        announcedDeadline.current = restUntil;
        AccessibilityInfo.announceForAccessibility(restDoneLabel.current);
        // L2-05: one vibration at 0, only when 0 is reached now (not when coming back long after: the notice already went).
        if (current - restUntil < REST_VIBRATE_WINDOW_MS) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      }
    };
    const subscription = AppState.addEventListener('change', (state) => {
      stop();
      if (state === 'active') tick();
    });
    if (AppState.currentState === 'active' || AppState.currentState == null) tick();
    return () => { stop(); if (grace !== undefined) clearTimeout(grace); subscription.remove(); setRestClockShowing(false); };
  }, [restUntil]);


  if (restSeconds === 0) return null;
  return (
    <EdPanel style={{ gap: spacing.sm }}>
      <Text accessibilityRole="header" style={{ color: c.heading, ...type.heading }}>
        {`${labels.rest} · ${Math.floor(restSeconds / 60)}:${String(restSeconds % 60).padStart(2, '0')}`}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Button title="+15 s" accessibilityLabel={labels.more} variant="secondary"
          onPress={onExtend} />
        <Button title={labels.skip} variant="secondary" onPress={onSkip} />
      </View>
    </EdPanel>
  );
}
