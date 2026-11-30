import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { ExerciseThumb } from '../components/ExerciseThumb';
import { Text } from '../components/typography';
import { Button, Card, EmptyState, ErrorNote, IconButton, ListRow, Loading, PageHeader, Screen, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { exerciseThumb } from '../lib/exerciseThumb';
import { ownExercise } from '../lib/ownExercises';
import { duplicateRoutine, removeRoutine, ROUTINE_LIMITS, type Routine, unavailableItems } from '../lib/routines';
import { newRoutineId, readRoutines, writeRoutines } from '../lib/routineStore';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

/**
 * «Mis rutinas»: the list of the person's routines. Start one («Empezar»), edit, duplicate or delete it. Opened from
 * «Añadir a una rutina» (with `add`), it only picks the routine the exercise goes into.
 */
export default function RoutinesScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const touchData = useApp((s) => s.touchData);
  const params = useLocalSearchParams<{ add?: string }>();
  const addId = typeof params.add === 'string' ? params.add : null;
  const addExercise = addId ? ownExercise(addId) : undefined;
  const [routines, setRoutines] = useState<Routine[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    return readRoutines()
      .then((list) => {
        setRoutines(list);
        setFailed(false);
      })
      .catch((error) => {
        console.warn('Routines not loaded', error);
        setFailed(true);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (failed) return <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />;
  if (!routines) return <Loading />;

  const full = routines.length >= ROUTINE_LIMITS.routines;

  const save = async (next: Routine[]) => {
    setRoutines(next);
    try {
      await writeRoutines(next);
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

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader
        eyebrow={t('routines.eyebrow')}
        title={t('routines.title')}
        subtitle={addExercise ? t('routines.addIntro', { name: addExercise.name[locale] }) : t('routines.intro')}
      />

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
      ) : (
        routines.map((r) => (
          <Card key={r.id} style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.sm }}>
            <View style={{ gap: 2 }}>
              <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{r.name}</Text>
              <Small>{summary(r)}</Small>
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
        ))
      )}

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
      <Small>{t('routines.privacy')}</Small>
    </Screen>
  );
}
