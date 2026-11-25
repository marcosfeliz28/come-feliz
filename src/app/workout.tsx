import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { Atlas3D } from '../components/Atlas3D';
import { BodyMap, type BodySide, ZONES_BY_SIDE } from '../components/BodyMap';
import { Button, Card, Chip, EmptyState, Field, ListRow, PageHeader, Screen, SectionTitle, Segmented, Small } from '../components/ui';
import { kvGet, kvSet } from '../db/repo';
import { FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { MUSCLE_INFO } from '../lib/muscles';
import { OWN_GEAR, type OwnGear, ownExercises } from '../lib/ownExercises';
import {
  changeNames,
  changeSide,
  initialSelection,
  MUSCLE_NAMES_KV,
  muscleChoices,
  type MuscleNames,
  sanitizeMuscleNames,
  type Selection,
  selectionResults,
  selectMuscle,
  selectZone,
} from '../lib/workoutSelection';
import { spacing, useColors } from '../theme';

/**
 * «Entrenar» (free exercise log): choose a body area or search, then open an exercise to log its sets.
 * Free for everyone: the exercise library and the set log are not part of the plans.
 * Two ways to name the areas (kv `muscleNames`, owner's decision): simple zones (default), or the 13 muscles by
 * their technical names, listed under the map for the side shown.
 */
export default function WorkoutScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const c = useColors();
  const [side, setSide] = useState<BodySide>('front');
  // The 3D atlas is mounted only where it can be shown; if it fails later, it turns this off (the 2D map).
  const [atlasOk, setAtlasOk] = useState(() => FEATURES.atlas3d && Platform.OS !== 'web');
  const [selection, setSelection] = useState<Selection>(initialSelection('zones'));
  const [gear, setGear] = useState<OwnGear | null>(null);
  const [query, setQuery] = useState('');

  // The choice of names is kept on the phone: read once here.
  useEffect(() => {
    kvGet<unknown>(MUSCLE_NAMES_KV)
      .then((raw) => setSelection((s) => changeNames(s, sanitizeMuscleNames(raw))))
      .catch(() => {});
  }, []);

  const { exercises, muscleEmpty } = useMemo(
    () => selectionResults(ownExercises(), selection, { query, gear, locale }),
    [selection, query, gear, locale],
  );

  const changeMode = (next: MuscleNames) => {
    setSelection((s) => changeNames(s, next));
    kvSet(MUSCLE_NAMES_KV, next).catch(() => {});
  };

  // A zone or muscle picked on one side can't stay selected after switching to the other side's list.
  const changeSideTo = (next: BodySide) => {
    setSide(next);
    setSelection((s) => changeSide(s, next));
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('workout.eyebrow')} title={t('workout.title')} subtitle={t('workout.intro')} />

      <Card style={{ borderTopWidth: 4, borderTopColor: c.primary, paddingVertical: spacing.lg, gap: spacing.md }}>
        <Segmented<BodySide>
          value={side}
          onChange={changeSideTo}
          options={[
            { value: 'front', label: t('workout.side.front') },
            { value: 'back', label: t('workout.side.back') },
          ]}
        />
        <Segmented<MuscleNames>
          value={selection.names}
          onChange={changeMode}
          options={[
            { value: 'zones', label: t('workout.names.zones') },
            { value: 'muscles', label: t('workout.names.muscles') },
          ]}
        />
        {/* The rotating 3D atlas when it is available (owner's decision); otherwise, or if it fails, the 2D map. */}
        {atlasOk ? (
          <>
            <Atlas3D
              side={side}
              selected={selection.muscle}
              lang={locale}
              onSelect={(m) => setSelection((s) => ({ ...s, names: 'muscles', zone: MUSCLE_INFO[m].zone, muscle: m }))}
              onUnavailable={() => setAtlasOk(false)}
            />
            {/* With the 3D on, the same choice is always listed under it, for screen readers (the 3D view is not read). */}
            {selection.names === 'zones' && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                {ZONES_BY_SIDE[side].map((zone) => (
                  <Chip
                    key={zone}
                    label={t(`workout.zone.${zone}`)}
                    accessibilityLabel={t(`workout.zone.${zone}`)}
                    selected={selection.zone === zone}
                    icon={selection.zone === zone ? 'checkmark' : undefined}
                    onPress={() => setSelection((s) => selectZone(s, s.zone === zone ? null : zone))}
                  />
                ))}
              </View>
            )}
          </>
        ) : (
          <BodyMap side={side} selected={selection.zone} onSelect={(zone) => setSelection((s) => selectZone(s, zone))} />
        )}
      </Card>

      {selection.names === 'muscles' && (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{t('workout.musclesTitle')}</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {muscleChoices(side, selection.zone).map((m) => (
              <Chip
                key={m}
                label={MUSCLE_INFO[m].technical[locale]}
                accessibilityLabel={MUSCLE_INFO[m].technical[locale]}
                selected={selection.muscle === m}
                icon={selection.muscle === m ? 'checkmark' : undefined}
                onPress={() => setSelection((s) => selectMuscle(s, m))}
              />
            ))}
          </View>
        </Card>
      )}

      <Field
        value={query}
        onChangeText={setQuery}
        placeholder={t('workout.searchPlaceholder')}
        accessibilityLabel={t('workout.searchLabel')}
        icon="search-outline"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('workout.equipment')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip label={t('workout.allGear')} accessibilityLabel={t('workout.allGear')} selected={gear === null} icon={gear === null ? 'checkmark' : undefined} onPress={() => setGear(null)} />
          {OWN_GEAR.map((g) => (
            <Chip key={g} label={t(`workout.gear.${g}`)} accessibilityLabel={t(`workout.gear.${g}`)} selected={gear === g} icon={gear === g ? 'checkmark' : undefined} onPress={() => setGear(g)} />
          ))}
        </View>
      </Card>

      {muscleEmpty ? (
        <EmptyState icon="barbell-outline" text={t('workout.muscleEmpty')} />
      ) : exercises.length === 0 ? (
        <EmptyState icon="search-outline" text={t('workout.noResults')} />
      ) : (
        <Card style={{ paddingVertical: spacing.xs }}>
          {exercises.map((e) => (
            <ListRow
              key={e.id}
              icon="barbell-outline"
              title={e.name[locale]}
              subtitle={t('workout.rowMeta', { zone: t(`workout.zone.${e.zone}`), gear: t(`workout.gear.${e.gear}`) })}
              chevron
              onPress={() => router.push({ pathname: '/workout-exercise', params: { id: e.id } })}
            />
          ))}
        </Card>
      )}

      <Button title={t('workout.myRecords')} variant="secondary" icon="trophy-outline" onPress={() => router.push('/records')} />
      <Button title={t('workout.myRoutines')} variant="secondary" icon="list-outline" onPress={() => router.push('/routines')} />
      <Small>{t('workout.soon')}</Small>
    </Screen>
  );
}
