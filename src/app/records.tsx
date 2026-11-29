import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '../components/typography';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { Button, Card, EmptyState, ErrorNote, Loading, PageHeader, Screen, Small } from '../components/ui';
import { listWorkoutSets, type WorkoutSet } from '../db/repo';
import { currentLocale } from '../i18n';
import { formatDateLong, formatNumber } from '../lib/format';
import { ownExercises, type OwnExercise } from '../lib/ownExercises';
import { weightUnit } from '../lib/units';
import { displayKg, timedUnit, timedValue } from '../lib/workoutDisplay';
import { personalRecords, type PersonalRecords } from '../lib/workoutLog';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

type Row = { exercise: OwnExercise; sets: WorkoutSet[]; records: PersonalRecords };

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

  const load = useCallback(() => {
    const exercises = ownExercises();
    return Promise.all(exercises.map((exercise) => listWorkoutSets(exercise.id).then((sets) => ({ exercise, sets }))))
      .then((all) => {
        const withSets = all
          .filter((r) => r.sets.length > 0)
          .map((r) => ({ ...r, records: personalRecords(r.sets) }))
          .sort((a, b) => a.exercise.name[locale].localeCompare(b.exercise.name[locale], locale));
        setRows(withSets);
        setFailed(false);
      })
      .catch((error) => {
        console.warn('Records not loaded', error);
        setFailed(true);
      });
  }, [locale]);

  useFocusEffect(
    useCallback(() => {
      void load();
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

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader title={t('workout.records.title')} subtitle={t('workout.records.intro')} />
      <Button title={t('compareRecords.open')} variant="secondary" icon="swap-horizontal-outline" onPress={() => router.push('/records-compare')} />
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
    </Screen>
  );
}
