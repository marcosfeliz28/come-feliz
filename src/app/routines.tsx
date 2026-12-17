import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { ExerciseThumb } from '../components/ExerciseThumb';
import { LegacyRoutinesCard } from '../components/LegacyRoutinesCard';
import { Text } from '../components/typography';
import { EdPanel, EdSubLoading, EdSubScreen } from '../components/edSubScreen';
import { Button, Chip, Columns, EmptyState, ErrorNote, IconButton, ListRow, Segmented, Small } from '../components/ui';
import { FEATURES } from '../config';
import { zoneRoleLabel } from '../lib/zoneRoleLabels';
import { currentLocale } from '../i18n';
import { exerciseThumb } from '../lib/exerciseThumb';
import { ownExercise } from '../lib/ownExercises';
import { openPersonalRoutineUiSession, personalRoutineOwnerSource, savePersonalRoutineUiSession, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
import { duplicateRoutine, removeRoutine, ROUTINE_LIMITS, type Routine, unavailableItems } from '../lib/routines';
import { newRoutineId } from '../lib/routineStore';
import { commonRoutineExerciseLevel, routineCategories, ROUTINE_TYPES, type RoutineType } from '../lib/sw15RoutineHistory';
import { useApp } from '../store/app';
import { DENSITY, spacing, type as typeScale, useColors } from '../theme';

/**
 * «Mis rutinas»: the list of the person's routines. Start one («Empezar»), edit, duplicate or delete it. Opened from
 * «Añadir a una rutina» (with `add`), it only picks the routine the exercise goes into. The routines from before (kv
 * `routines` and other ids' stores) are shown apart, read-only, until the person adds them
 * (components/LegacyRoutinesCard.tsx), also when the profile's own list could not be opened.
 */
export default function RoutinesScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const advanced = useApp((s) => s.mode === 'advanced');
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [type, setType] = useState<RoutineType | null>(null);
  const typeLabel: Record<RoutineType, string> = {
    strength: t('trainingCopy.strength'),
    cardio: t('trainingCopy.cardio'),
    stretch: t('trainingCopy.stretch'),
    plyometric: t('trainingCopy.plyometric'),
  };
  const touchData = useApp((s) => s.touchData);
  const params = useLocalSearchParams<{ add?: string }>();
  const addId = typeof params.add === 'string' ? params.add : null;
  const addExercise = addId ? ownExercise(addId) : undefined;
  const [routines, setRoutines] = useState<Routine[] | null>(null);
  const [session, setSession] = useState<PersonalRoutineUiSession | null>(null);
  const [failed, setFailed] = useState(false);
  /** When the list could not be opened: the active id, if any, so «Rutinas de antes» can still be listed read-only. */
  const [fallbackOwner, setFallbackOwner] = useState<string | null>(null);

  const load = useCallback(() => {
    return openPersonalRoutineUiSession()
      .then((opened) => {
        setSession(opened);
        setRoutines(opened.routines);
        setFailed(false);
      })
      .catch(async (error) => {
        console.warn('Routines not loaded', error);
        let owner: string | null = null;
        try {
          owner = await personalRoutineOwnerSource.current();
        } catch {
          owner = null;
        }
        setSession(null);
        setFallbackOwner(owner);
        setFailed(true);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (failed) {
    // The error is shown, and the routines from before are still listed (read-only, no button without a session).
    return (
      <EdSubScreen dense fallback="/training" gap={DENSITY.section} eyebrow={t('routines.eyebrow')} title={t('routines.title')}>
        <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />
        {!addExercise && <LegacyRoutinesCard key={`failed:${fallbackOwner ?? ''}`} session={null} owner={fallbackOwner} onChanged={() => void load()} />}
      </EdSubScreen>
    );
  }
  if (!routines) return <EdSubLoading fallback="/training" />;

  const full = routines.length >= ROUTINE_LIMITS.routines;

  const save = async (next: Routine[]) => {
    if (!session) return;
    setRoutines(next);
    try {
      await savePersonalRoutineUiSession(session, next);
      touchData();
    } catch (error) {
      console.warn('Routines not saved', error);
      Alert.alert(t('routines.saveError'));
      void load();
    }
  };

  const duplicate = (r: Routine) => {
    void save(duplicateRoutine(routines, r.id, { newId: newRoutineId(), now: Date.now(), suffix: t('routines.copySuffix') }));
  };

  const remove = (r: Routine) =>
    Alert.alert(t('routines.deleteConfirm'), r.name, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => void save(removeRoutine(routines, r.id)) },
    ]);

  const summary = (r: Routine) => t('routines.summary', { count: r.items.length });
  const visible = !advanced || type === null ? routines : routines.filter((routine) => routineCategories(routine).includes(type));
  const levels = {
    principiante: t('trainingCopy.beginner'),
    intermedio: t('trainingCopy.intermediate'),
    avanzado: t('trainingCopy.advanced'),
  };

  return (
    <EdSubScreen
      dense
      wide
      fallback="/training"
      gap={DENSITY.section}
      eyebrow={t('routines.eyebrow')}
      title={t('routines.title')}
      subtitle={addExercise ? t('routines.addIntro', { name: addExercise.name[locale] }) : t('routines.intro')}
    >

      {/* «Crear rutina» first, above the list, in every mode (approved; QA encargo 32, step 2). */}
      {addExercise ? (
        <Button
          title={t('routines.newWith')}
          variant="secondary"
          icon="add"
          disabled={full}
          onPress={() => router.push({ pathname: '/routine-edit', params: { add: addExercise.id } })}
        />
      ) : (
        <Button title={t('routines.new')} icon="add" disabled={full} onPress={() => router.push('/routine-edit')} />
      )}
      {full && <Small>{t('routines.full', { max: ROUTINE_LIMITS.routines })}</Small>}

      {!addExercise && (
        <>
          <Segmented
            value={scope}
            onChange={setScope}
            options={[
              { value: 'mine', label: t('trainingCopy.mine') },
              { value: 'all', label: t('trainingCopy.all') },
            ]}
          />
          {scope === 'all' && (
            FEATURES.chat ? (
              <Button title={t('myPlan.title')} icon="list-outline" variant="secondary" onPress={() => router.push('/my-plan')} />
            ) : (
              <Small>{t('trainingCopy.availableOnDevice')}</Small>
            )
          )}
          {advanced && routines.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Chip label={t('trainingCopy.allTypes')} selected={type === null} onPress={() => setType(null)} />
              {ROUTINE_TYPES.map((key) => (
                <Chip key={key} label={typeLabel[key]} selected={type === key} onPress={() => setType(key)} />
              ))}
            </View>
          )}
        </>
      )}

      {!addExercise && session && (
        <LegacyRoutinesCard key={session.ownerAppUserId} session={session} owner={session.ownerAppUserId} onChanged={() => { touchData(); void load(); }} />
      )}

      {routines.length === 0 ? (
        <EmptyState icon="list-outline" object={TANDA3_OBJECTS.inv15.empty} text={t('routines.empty')} />
      ) : addExercise ? (
        <EdPanel style={{ paddingVertical: spacing.xs, gap: 0 }}>
          {routines.map((r) => (
            <ListRow
              key={r.id}
              icon="list-outline"
              image={r.items[0] && exerciseThumb(r.items[0].exercise, FEATURES.plansPreview)}
              title={r.name}
              subtitle={summary(r)}
              chevron
              onPress={() => router.push({ pathname: '/routine-edit', params: { id: r.id, add: addExercise.id } })}
            />
          ))}
        </EdPanel>
      ) : visible.length === 0 ? (
        <EmptyState icon="list-outline" object={TANDA3_OBJECTS.inv15.empty} text={t('trainingCopy.noType')} />
      ) : (
        // One column on phones, two from 768 dp (laptop, tablet, web).
        <Columns>{visible.map((r) => {
          const categories = routineCategories(r).map((category) => typeLabel[category]);
          const level = commonRoutineExerciseLevel(r);
          const metadata = [...categories, ...(level ? [(t('trainingCopy.exerciseLevel')) + ': ' + levels[level]] : [])];
          return (
            <EdPanel key={r.id} style={{ borderLeftWidth: 4, borderLeftColor: c.heading, gap: spacing.sm }}>
              <View style={{ gap: 2 }}>
                <Text style={{ color: c.text, ...typeScale.subtitle }}>{r.name}</Text>
                <Small>{summary(r)}</Small>
                {metadata.length > 0 && <Small>{metadata.join(' · ')}</Small>}
                {unavailableItems(r.items).length > 0 && (
                  <Text accessibilityRole="text" style={{ color: c.danger, ...typeScale.label }}>
                    {t('routines.unavailableCount', { count: unavailableItems(r.items).length })}
                  </Text>
                )}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                {r.items.map((item, i) => FEATURES.plansPreview ? (
                  <View key={i} style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <ExerciseThumb id={item.exercise} size={40} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: c.text, ...typeScale.bodyStrong }}>
                        {ownExercise(item.exercise)?.name[locale] ?? t('routines.unavailableName')}
                      </Text>
                      <Small>{zoneRoleLabel(item.exercise, locale)}</Small>
                    </View>
                  </View>
                ) : <ExerciseThumb key={i} id={item.exercise} size={40} />)}
              </View>
              <Button title={t('routines.start')} icon="play-outline" onPress={() => router.push({ pathname: '/routine-run', params: { id: r.id } })} />
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm }}>
                <Button small variant="secondary" title={t('routines.edit')} icon="create-outline" onPress={() => router.push({ pathname: '/routine-edit', params: { id: r.id } })} />
                <Button small variant="secondary" title={t('routines.duplicate')} icon="copy-outline" disabled={full} onPress={() => duplicate(r)} />
                <IconButton icon="trash-outline" label={t('routines.deleteA11y', { name: r.name })} onPress={() => remove(r)} />
              </View>
            </EdPanel>
          );
        })}</Columns>
      )}

      <Small>{t('routines.privacy')}</Small>
    </EdSubScreen>
  );
}
