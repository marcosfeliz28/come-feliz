import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { ExerciseThumb } from '../components/ExerciseThumb';
import { EdPanel, EdSubLoading, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';
import { Button, EmptyState, ErrorNote, Field, IconButton, ListRow, SectionTitle, Small } from '../components/ui';
import { useUnsavedChangesGuard } from '../components/useUnsavedChangesGuard';
import { FEATURES } from '../config';
import { zoneRoleLabel } from '../lib/zoneRoleLabels';
import { currentLocale } from '../i18n';
import { exerciseThumb } from '../lib/exerciseThumb';
import { loadKeepingData } from '../lib/loadGuard';
import { canonicalOwnId, ownExercise, searchOwn } from '../lib/ownExercises';
import { openPersonalRoutineUiSession, savePersonalRoutineUiSession, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
import { draftProblem, addRoutine, moveItem, ROUTINE_LIMITS, type Routine, type RoutineDraft, type RoutineItem, updateRoutine } from '../lib/routines';
import { newRoutineId } from '../lib/routineStore';
import { formSnapshot, isFormDirty, routineDraftSnapshot } from '../lib/unsavedChanges';
import { timedUnit } from '../lib/workoutDisplay';
import { useApp } from '../store/app';
import { DENSITY, spacing, type, useColors } from '../theme';

/**
 * One item as typed: the numbers stay text until the routine is saved, so a half-typed value is shown, not lost.
 * `key` is the item's own id (stable while the list is reordered). `timed` is kept from the stored item: an exercise
 * that left the library can't be looked up, so its kind (seconds or reps) must not change when the routine is saved.
 */
type Draft = { key: string; exercise: string; setsText: string; valueText: string; timed: boolean };

const isTimed = (exercise: string) => timedUnit(exercise) !== null;

const toDraft = (item: RoutineItem): Draft => ({
  key: newRoutineId(),
  exercise: item.exercise,
  setsText: String(item.sets),
  valueText: String(item.seconds ?? item.reps ?? ''),
  timed: item.seconds !== undefined,
});

/** A new item: 3 sets of 10 reps, or 30 seconds for a timed exercise. The person changes them. */
const newDraft = (exercise: string): Draft => ({
  key: newRoutineId(),
  exercise,
  setsText: '3',
  valueText: isTimed(exercise) ? '30' : '10',
  timed: isTimed(exercise),
});

/** Empty text is «not set» (undefined); anything else that is not a whole number is NaN, which the check refuses. */
const whole = (text: string): number | undefined => {
  const raw = text.trim();
  if (raw === '') return undefined;
  return /^\d+$/.test(raw) ? Number(raw) : Number.NaN;
};

const toItem = (d: Draft): RoutineItem => {
  const sets = whole(d.setsText) ?? Number.NaN;
  const value = whole(d.valueText);
  const base: RoutineItem = { exercise: d.exercise, sets };
  if (value === undefined) return base;
  return d.timed ? { ...base, seconds: value } : { ...base, reps: value };
};

/**
 * Editor of one routine («Nueva rutina» or «Editar»): the name, the exercises in order (with sets and reps or seconds,
 * moved up and down, or removed) and the library to add more. `add` puts an exercise in it when the screen opens.
 * An exercise that is no longer in the library is shown as «no disponible», with its notice and a button to remove
 * it: it stays in the routine until the person removes it.
 */
export default function RoutineEditScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const touchData = useApp((s) => s.touchData);
  const params = useLocalSearchParams<{ id?: string; add?: string }>();
  const id = typeof params.id === 'string' ? params.id : null;
  const addId = typeof params.add === 'string' ? params.add : null;

  const [routines, setRoutines] = useState<Routine[] | null>(null);
  const [session, setSession] = useState<PersonalRoutineUiSession | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState('');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [addNotice, setAddNotice] = useState<'duplicate' | 'full' | null>(null);
  const [query, setQuery] = useState('');
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  /** The profile changed while editing: the draft stays visible and is saved only once the same profile is back. */
  const [ownerChanged, setOwnerChanged] = useState(false);
  /**
   * The routine as it opened (an exercise brought with `add` included: it is what the person asked for when opening), null
   * until it is read. Leaving with another name or other exercises asks first (QA encargo 51, punto 3).
   */
  const [baseline, setBaseline] = useState<string | null>(null);
  const { allowLeave } = useUnsavedChangesGuard(isFormDirty(baseline, routineDraftSnapshot(name, drafts)));

  /** Reading the routines failed (not «it does not exist»): only the note is shown, never a blank form to save over it. */
  const [loadError, setLoadError] = useState(false);
  const alive = useRef(true);
  const load = useCallback(() => {
    void loadKeepingData(
      openPersonalRoutineUiSession,
      (opened) => {
        const list = opened.routines;
        setSession(opened);
        const current = id ? list.find((r) => r.id === id) : undefined;
        if (id && !current) {
          setNotFound(true);
          return;
        }
        setRoutines(list);
        setName(current?.name ?? '');
        const existing = (current?.items ?? []).map(toDraft);
        const selected = addId ? ownExercise(addId) : undefined;
        const canonical = selected ? canonicalOwnId(selected.id) : null;
        const alreadyThere = canonical !== null && existing.some((item) => ownExercise(item.exercise) && canonicalOwnId(item.exercise) === canonical);
        const fullForAdd = canonical !== null && existing.length >= ROUTINE_LIMITS.items;
        setAddNotice(alreadyThere ? 'duplicate' : fullForAdd ? 'full' : null);
        const opening = canonical && !alreadyThere && !fullForAdd ? [...existing, newDraft(canonical)] : existing;
        setDrafts(opening);
        setBaseline(formSnapshot(routineDraftSnapshot(current?.name ?? '', opening)));
      },
      setLoadError,
      () => alive.current,
    );
  }, [id, addId]);
  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  if (loadError) {
    return (
      <EdSubScreen dense fallback="/routines" gap={DENSITY.section}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </EdSubScreen>
    );
  }

  if (notFound) {
    return (
      <EdSubScreen dense fallback="/routines" gap={DENSITY.section}>
        <EmptyState icon="list-outline" object={TANDA3_OBJECTS.inv15.empty} text={t('routines.notFound')} />
      </EdSubScreen>
    );
  }
  if (!routines || !session) return <EdSubLoading fallback="/routines" />;

  const items = drafts.length;
  const full = items >= ROUTINE_LIMITS.items;
  const update = (key: string, patch: Partial<Draft>) => setDrafts((list) => list.map((d) => (d.key === key ? { ...d, ...patch } : d)));
  const removeItem = (key: string) => setDrafts((list) => list.filter((d) => d.key !== key));
  const addExercise = (exercise: string) => {
    if (full) {
      setErrorKey('routines.itemsFull');
      return;
    }
    setErrorKey(null);
    // Once per routine, as with `add` on opening. Routines saved with repeats keep them until the person removes one.
    const canonical = canonicalOwnId(exercise);
    const isThere = (list: Draft[]) => list.some((d) => canonicalOwnId(d.exercise) === canonical);
    setAddNotice(isThere(drafts) ? 'duplicate' : null);
    setDrafts((list) => (isThere(list) ? list : [...list, newDraft(exercise)]));
  };

  /** The list after saving this draft into `list`: null when a new routine no longer fits, 'missing' when the edited one is gone. */
  const nextFor = (list: Routine[], draft: RoutineDraft, now: number): Routine[] | null | 'missing' => {
    if (id) return list.some((r) => r.id === id) ? updateRoutine(list, id, draft, now) : 'missing';
    // A new routine past the limit is refused with the same message as the list shows.
    if (list.length >= ROUTINE_LIMITS.routines) return null;
    return addRoutine(list, draft, { id: newRoutineId(), now });
  };

  const save = async () => {
    if (saving) return;
    const draft: RoutineDraft = { name, items: drafts.map(toItem) };
    const problem = draftProblem(draft);
    if (problem) {
      setErrorKey(`routines.problem.${problem}`);
      return;
    }
    let list = routines;
    let current = session;
    if (ownerChanged) {
      // After an account change the draft stays on screen, but it is only saved once the same profile is back.
      let fresh: PersonalRoutineUiSession | null = null;
      try {
        fresh = await openPersonalRoutineUiSession();
      } catch (reopenError) {
        console.warn('Routines not reopened', reopenError);
      }
      if (!alive.current) return;
      if (!fresh || fresh.ownerAppUserId !== session.ownerAppUserId) {
        setErrorKey('routines.ownerChangedDraft');
        return;
      }
      setOwnerChanged(false);
      setSession(fresh);
      setRoutines(fresh.routines);
      list = fresh.routines;
      current = fresh;
    }
    const first = nextFor(list, draft, Date.now());
    if (first === null || first === 'missing') {
      setErrorKey(first === null ? 'routines.problem.full' : 'routines.editedGone');
      return;
    }
    setSaving(true);
    try {
      try {
        await savePersonalRoutineUiSession(current, first);
      } catch (error) {
        console.warn('Routine not saved', error);
        // The permit may be stale (an account change since the editor opened): open the list again, keeping the draft.
        let fresh: PersonalRoutineUiSession | null = null;
        try {
          fresh = await openPersonalRoutineUiSession();
        } catch (reopenError) {
          console.warn('Routines not reopened', reopenError);
        }
        if (!alive.current) return;
        if (!fresh) {
          Alert.alert(t('routines.saveError'));
          return;
        }
        if (fresh.ownerAppUserId !== current.ownerAppUserId) {
          setOwnerChanged(true);
          setErrorKey('routines.ownerChangedDraft');
          return;
        }
        setSession(fresh);
        setRoutines(fresh.routines);
        const retry = nextFor(fresh.routines, draft, Date.now());
        if (retry === null || retry === 'missing') {
          setErrorKey(retry === null ? 'routines.problem.full' : 'routines.editedGone');
          return;
        }
        try {
          await savePersonalRoutineUiSession(fresh, retry);
        } catch (retryError) {
          console.warn('Routine not saved after reopening', retryError);
          if (alive.current) Alert.alert(t('routines.saveError'));
          return;
        }
      }
      touchData();
      allowLeave();
      router.back();
    } finally {
      if (alive.current) setSaving(false);
    }
  };

  const results = searchOwn(query, { locale });
  const addedIds = new Set(drafts.map((d) => canonicalOwnId(d.exercise)));

  return (
    <EdSubScreen dense fallback="/routines" gap={DENSITY.section} eyebrow={t('routines.eyebrow')} title={id ? t('routines.editTitle') : t('routines.newTitle')}>

      <EdPanel style={{ gap: spacing.md }}>
        <Field
          label={t('routines.nameLabel')}
          value={name}
          onChangeText={setName}
          placeholder={t('routines.namePlaceholder')}
          maxLength={ROUTINE_LIMITS.nameChars}
        />
      </EdPanel>

      <EdPanel style={{ gap: spacing.sm }}>
        <SectionTitle>{t('routines.items')}</SectionTitle>
        {addNotice && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.text, ...type.bodySmall }}>
            {addNotice === 'duplicate'
              ? t('routines.alreadyInRoutine')
              : t('routines.itemsFull')}
          </Text>
        )}
        {drafts.length === 0 && <Small>{t('routines.noItems')}</Small>}
        {drafts.map((d, i) => {
          const exercise = ownExercise(d.exercise);
          const available = exercise !== undefined;
          const label = exercise ? exercise.name[locale] : t('routines.unavailableName');
          const timed = d.timed;
          return (
            <View key={d.key} style={{ gap: spacing.sm, padding: spacing.sm + 2, borderRadius: 12, backgroundColor: c.edTile }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <ExerciseThumb id={d.exercise} />
                <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{`${i + 1}. ${label}`}</Text>
              </View>
              {available && FEATURES.plansPreview && <Small>{zoneRoleLabel(d.exercise, locale)}</Small>}
              {available ? (
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <Field
                    containerStyle={{ flex: 1 }}
                    label={t('routines.setsLabel')}
                    accessibilityLabel={t('routines.setsA11y', { name: label })}
                    value={d.setsText}
                    onChangeText={(v) => update(d.key, { setsText: v })}
                    keyboardType="number-pad"
                    inputMode="numeric"
                  />
                  <Field
                    containerStyle={{ flex: 1 }}
                    label={timed ? t('routines.secondsLabel') : t('routines.repsLabel')}
                    accessibilityLabel={t(timed ? 'routines.secondsA11y' : 'routines.repsA11y', { name: label })}
                    value={d.valueText}
                    onChangeText={(v) => update(d.key, { valueText: v })}
                    keyboardType="number-pad"
                    inputMode="numeric"
                  />
                </View>
              ) : (
                <View style={{ gap: spacing.sm }}>
                  <Text accessibilityRole="text" style={{ color: c.danger, ...type.label }}>
                    {t('routines.unavailable')}
                  </Text>
                  <Button
                    small
                    variant="secondary"
                    title={t('routines.removeUnavailable')}
                    icon="trash-outline"
                    accessibilityLabel={t('routines.removeUnavailableA11y', { name: label })}
                    onPress={() => removeItem(d.key)}
                  />
                </View>
              )}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
                <IconButton icon="arrow-up-outline" label={t('routines.up', { name: label })} disabled={i === 0} onPress={() => setDrafts((list) => moveItem(list, i, i - 1))} />
                <IconButton
                  icon="arrow-down-outline"
                  label={t('routines.down', { name: label })}
                  disabled={i === drafts.length - 1}
                  onPress={() => setDrafts((list) => moveItem(list, i, i + 1))}
                />
                {available && <IconButton icon="trash-outline" label={t('routines.remove', { name: label })} onPress={() => removeItem(d.key)} />}
              </View>
            </View>
          );
        })}
      </EdPanel>

      <EdPanel style={{ gap: spacing.sm }}>
        <SectionTitle>{t('routines.addTitle')}</SectionTitle>
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder={t('routines.searchPlaceholder')}
          accessibilityLabel={t('routines.searchLabel')}
          icon="search-outline"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {results.length === 0 ? (
          <Small>{t('routines.noResults')}</Small>
        ) : (
          <View style={{ paddingVertical: spacing.xs }}>
            {results.map((e) => {
              const isAdded = addedIds.has(canonicalOwnId(e.id));
              const mark = isAdded ? 'checkmark-circle' : 'add-circle-outline';
              return (
              <ListRow
                key={e.id}
                icon={mark}
                image={exerciseThumb(e.id, FEATURES.plansPreview)}
                right={<Ionicons name={mark} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />}
                title={e.name[locale]}
                subtitle={zoneRoleLabel(e.id, locale) || t(`workout.zone.${e.zone}`)}
                wrapContent={FEATURES.plansPreview}
                onPress={() => addExercise(e.id)}
              />
              );
            })}
          </View>
        )}
      </EdPanel>

      {errorKey !== null && (
        <Text accessibilityLiveRegion="polite" style={{ color: c.danger, ...type.label }}>
          {t(errorKey)}
        </Text>
      )}
      <Button title={t('routines.save')} icon="checkmark-outline" disabled={saving} onPress={() => void save()} />
      <Small>{t('routines.privacy')}</Small>
    </EdSubScreen>
  );
}
