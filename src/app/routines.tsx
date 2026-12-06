import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { ExerciseThumb } from '../components/ExerciseThumb';
import { LegacyRoutinesCard } from '../components/LegacyRoutinesCard';
import { Text } from '../components/typography';
import { Button, Card, Chip, EmptyState, ErrorNote, IconButton, ListRow, Loading, PageHeader, Screen, Segmented, Small } from '../components/ui';
import { FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { exerciseThumb } from '../lib/exerciseThumb';
import { ownExercise } from '../lib/ownExercises';
import { openPersonalRoutineUiSession, personalRoutineOwnerSource, savePersonalRoutineUiSession, type PersonalRoutineUiSession } from '../lib/personalRoutineUi';
import { duplicateRoutine, removeRoutine, ROUTINE_LIMITS, type Routine, unavailableItems } from '../lib/routines';
import { newRoutineId } from '../lib/routineStore';
import { commonRoutineExerciseLevel, routineCategories, ROUTINE_TYPES, type RoutineType } from '../lib/sw15RoutineHistory';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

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
  const es = locale === 'es';
  const advanced = useApp((s) => s.mode === 'advanced');
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [type, setType] = useState<RoutineType | null>(null);
  const typeLabel: Record<RoutineType, string> = es
    ? { strength: 'Fuerza / pesas', cardio: 'Cardio', stretch: 'Estiramiento', plyometric: 'Pliometría' }
    : { strength: 'Strength / weights', cardio: 'Cardio', stretch: 'Stretching', plyometric: 'Plyometrics' };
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
      <Screen>
        <Stack.Screen options={{ title: '' }} />
        <PageHeader eyebrow={t('routines.eyebrow')} title={t('routines.title')} />
        <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />
        {!addExercise && <LegacyRoutinesCard key={`failed:${fallbackOwner ?? ''}`} session={null} owner={fallbackOwner} onChanged={() => void load()} />}
      </Screen>
    );
  }
  if (!routines) return <Loading />;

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
  const levels = es
    ? { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' }
    : { principiante: 'Beginner', intermedio: 'Intermediate', avanzado: 'Advanced' };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader
        eyebrow={t('routines.eyebrow')}
        title={t('routines.title')}
        subtitle={addExercise ? t('routines.addIntro', { name: addExercise.name[locale] }) : t('routines.intro')}
      />

      {!addExercise && !advanced && (
        <Button title={t('routines.new')} icon="add" disabled={full} onPress={() => router.push('/routine-edit')} />
      )}

      {!addExercise && (
        <>
          <Segmented
            value={scope}
            onChange={setScope}
            options={[
              { value: 'mine', label: es ? 'Mías' : 'Mine' },
              { value: 'all', label: es ? 'Todas' : 'All' },
            ]}
          />
          {scope === 'all' && (
            FEATURES.chat ? (
              <Button title={t('myPlan.title')} icon="list-outline" variant="secondary" onPress={() => router.push('/my-plan')} />
            ) : (
              <Small>{es ? 'Aquí aparecen las rutinas disponibles en este dispositivo.' : 'These are the routines available on this device.'}</Small>
            )
          )}
          {advanced && routines.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Chip label={es ? 'Todos los tipos' : 'All types'} selected={type === null} onPress={() => setType(null)} />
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
        <EmptyState icon="list-outline" text={t('routines.empty')} />
      ) : addExercise ? (
        <Card style={{ paddingVertical: spacing.xs }}>
          {routines.map((r) => (
            <ListRow
              key={r.id}
              icon="list-outline"
              image={r.items[0] && exerciseThumb(r.items[0].exercise)}
              title={r.name}
              subtitle={summary(r)}
              chevron
              onPress={() => router.push({ pathname: '/routine-edit', params: { id: r.id, add: addExercise.id } })}
            />
          ))}
        </Card>
      ) : visible.length === 0 ? (
        <EmptyState icon="list-outline" text={es ? 'No hay rutinas de este tipo.' : 'No routines of this type.'} />
      ) : (
        visible.map((r) => {
          const categories = routineCategories(r).map((category) => typeLabel[category]);
          const level = commonRoutineExerciseLevel(r);
          const metadata = [...categories, ...(level ? [(es ? 'Nivel de los ejercicios' : 'Exercise level') + ': ' + levels[level]] : [])];
          return (
            <Card key={r.id} style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.sm }}>
              <View style={{ gap: 2 }}>
                <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{r.name}</Text>
                <Small>{summary(r)}</Small>
                {metadata.length > 0 && <Small>{metadata.join(' · ')}</Small>}
                {unavailableItems(r.items).length > 0 && (
                  <Text accessibilityRole="text" style={{ color: c.danger, fontSize: font.small, fontWeight: '600' }}>
                    {t('routines.unavailableCount', { count: unavailableItems(r.items).length })}
                  </Text>
                )}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                {r.items.map((item, i) => (
                  <ExerciseThumb key={i} id={item.exercise} size={48} />
                ))}
              </View>
              <Button title={t('routines.start')} icon="play-outline" onPress={() => router.push({ pathname: '/routine-run', params: { id: r.id } })} />
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm }}>
                <Button small variant="secondary" title={t('routines.edit')} icon="create-outline" onPress={() => router.push({ pathname: '/routine-edit', params: { id: r.id } })} />
                <Button small variant="secondary" title={t('routines.duplicate')} icon="copy-outline" disabled={full} onPress={() => duplicate(r)} />
                <IconButton icon="trash-outline" label={t('routines.deleteA11y', { name: r.name })} onPress={() => remove(r)} />
              </View>
            </Card>
          );
        })
      )}

      {addExercise ? (
        <Button
          title={t('routines.newWith')}
          variant="secondary"
          icon="add"
          disabled={full}
          onPress={() => router.push({ pathname: '/routine-edit', params: { add: addExercise.id } })}
        />
      ) : advanced ? (
        <Button title={t('routines.new')} icon="add" disabled={full} onPress={() => router.push('/routine-edit')} />
      ) : null}
      {full && <Small>{t('routines.full', { max: ROUTINE_LIMITS.routines })}</Small>}
      <Small>{t('routines.privacy')}</Small>
    </Screen>
  );
}
