import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View, useWindowDimensions } from 'react-native';

import { Atlas3D } from '../components/Atlas3D';
import { BackPhotoRow } from '../components/BackPhotoRow';
import { ZoneDetailScreen } from '../components/zoneDetailEditorial';
import { ZoneCards } from '../components/ZoneCards';
import { BodyMap, type BodySide, ZONES_BY_SIDE } from '../components/BodyMap';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { Button, Card, Chip, EmptyState, Field, ListRow, PageHeader, Screen, SectionTitle, Segmented, Small } from '../components/ui';
import { kvGet, kvSet } from '../db/repo';
import { FEATURES } from '../config';
import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
import { currentLocale } from '../i18n';
import { exerciseThumb } from '../lib/exerciseThumb';
import {
  DIRECT_MAP_COPY,
  DIRECT_MUSCLE_ZONE_INFO,
  DIRECT_MUSCLE_ZONES_BY_SIDE,
  DIRECT_ZONE_TO_ATLAS,
  DIRECT_ZONE_TO_BODY_ZONE,
  DIRECT_ZONE_TO_EDITORIAL_MUSCLE,
  directAtlasMuscleOrNull,
  directExerciseCountsForZone,
  directExercisesForZone,
  directMapActive,
  directZonesFromAtlas,
  directZonesFromBodyZone,
  type DirectMuscleZone,
} from '../lib/directMuscleMap';
import { MUSCLE_INFO } from '../lib/muscles';
import { filterOwnList, OWN_GEAR, type OwnGear, type OwnZone, ownExercises } from '../lib/ownExercises';
import { DETAIL_FOR_CARD, detailForMuscle, exercisesForZone, TRAINING_ZONES, type DetailZone, type TrainingZone } from '../lib/trainingZones';
import {
  backToZones,
  changeNames,
  changeSide,
  exploreCatalog,
  initialSelection,
  MUSCLE_NAMES_KV,
  type MuscleNames,
  sanitizeMuscleNames,
  type Selection,
  selectionResults,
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
  const { width } = useWindowDimensions();
  const c = useColors();
  const [side, setSide] = useState<BodySide>('front');
  // The 3D atlas is mounted only where it can be shown; if it fails later, it turns this off (the 2D map).
  const [atlasOk, setAtlasOk] = useState(() => FEATURES.atlas3d && Platform.OS !== 'web');
  const [selection, setSelection] = useState<Selection>(initialSelection('zones'));
  const [gear, setGear] = useState<OwnGear | null>(null);
  const [query, setQuery] = useState('');
  // Photo cards by body zone are the main view; the body map («Ver por músculo») stays one tap away.
  const [view, setView] = useState<'zones' | 'muscle'>('zones');
  const [card, setCard] = useState<TrainingZone | null>(null);
  // Exact SW-15 direct area. It is separate from the legacy simple-zone selection so the approved atlas geometry stays untouched.
  const [directZone, setDirectZone] = useState<DirectMuscleZone | null>(null);
  // A broad 2D/3D area can require an exact choice; this never rewrites the saved naming preference.
  const [directFocus, setDirectFocus] = useState<readonly DirectMuscleZone[] | null>(null);
  const [directDetail, setDirectDetail] = useState<DetailZone | null>(null);
  // Explicit navigation state: the full catalog must not inherit the saved muscle-name preference.
  const [catalogMode, setCatalogMode] = useState(false);
  const searching = query.trim().length > 0;
  // Entrenar V2.1: the direct Espalda card lists its exercises as one-column photo rows (every id that has an approved photo).
  const photoList = view === 'zones' && card === 'back' && !searching;
  const showGrid = view === 'zones' && !card && !searching;

  // The choice of names is kept on the phone: read once here.
  useEffect(() => {
    kvGet<unknown>(MUSCLE_NAMES_KV)
      .then((raw) => setSelection((s) => changeNames(s, sanitizeMuscleNames(raw))))
      .catch(() => {});
  }, []);

  const { exercises: mapExercises, muscleEmpty: mapEmpty } = useMemo(
    () => selectionResults(ownExercises(), selection, { query, gear, locale }),
    [selection, query, gear, locale],
  );
  const zoneCounts = useMemo(() => {
    const all = ownExercises();
    return Object.fromEntries(TRAINING_ZONES.map((z) => [z, exercisesForZone(all, z).length])) as Record<TrainingZone, number>;
  }, []);
  const directMode = directMapActive(
    view,
    searching,
    catalogMode,
    selection.names,
    directZone !== null || directFocus !== null,
  );
  const visibleDirectZones = directFocus ?? DIRECT_MUSCLE_ZONES_BY_SIDE[side];
  const directExercises = useMemo(
    () => (directZone ? directExercisesForZone(ownExercises(), directZone) : []),
    [directZone],
  );
  const directSelectedCounts = useMemo(
    () =>
      directZone
        ? directExerciseCountsForZone(ownExercises(), directZone, { query, gear, locale })
        : null,
    [directZone, query, gear, locale],
  );
  // What the list shows: the search over the whole library, a photo card's zone, or the body map's choice.
  const exercises = useMemo(() => {
    if (searching || catalogMode) return filterOwnList(ownExercises(), { query, gear, locale });
    if (view === 'zones' && card)
      return filterOwnList(exercisesForZone(ownExercises(), card), {
        query: '',
        gear,
        locale,
      });
    if (view === 'muscle' && directMode)
      return filterOwnList(directExercises, { query: '', gear, locale });
    return mapExercises;
  }, [searching, catalogMode, view, card, query, gear, locale, mapExercises, directMode, directExercises]);
  const muscleEmpty = !searching && view === 'muscle' && (directMode ? directZone !== null && directExercises.length === 0 : mapEmpty);
  const directEditorialDetail = directZone
    ? detailForMuscle(DIRECT_ZONE_TO_EDITORIAL_MUSCLE[directZone] ?? null)
    : null;

  const focusDirectChoices = (choices: readonly DirectMuscleZone[]) => {
    setDirectFocus(choices.length > 1 ? choices : null);
    setDirectZone(choices.length === 1 ? choices[0] : null);
    setDirectDetail(null);
  };

  const selectBroadZone = (zone: OwnZone | null) => {
    focusDirectChoices(zone ? directZonesFromBodyZone(zone, side) : []);
    setSelection((s) => selectZone(s, zone));
  };

  const selectAtlasArea = (muscle: Parameters<typeof directZonesFromAtlas>[0]) => {
    const choices = directZonesFromAtlas(muscle, side);
    const mappedMuscle = directAtlasMuscleOrNull(muscle, side);
    focusDirectChoices(choices);
    setSelection((s) =>
      mappedMuscle
        ? { ...s, zone: MUSCLE_INFO[mappedMuscle].zone, muscle: mappedMuscle }
        : { ...s, zone: null, muscle: null },
    );
  };

  const changeMode = (next: MuscleNames) => {
    setSelection((s) => changeNames(s, next));
    setDirectZone(null);
    setDirectFocus(null);
    setDirectDetail(null);
    setCatalogMode(false);
    kvSet(MUSCLE_NAMES_KV, next).catch(() => {});
  };

  // A zone or muscle picked on one side can't stay selected after switching to the other side's list.
  const changeSideTo = (next: BodySide) => {
    setSide(next);
    setDirectZone(null);
    setDirectFocus(null);
    setDirectDetail(null);
    setCatalogMode(false);
    setSelection((s) => changeSide(s, next));
  };

  // Approved designs 12 to 17: these zones have their own editorial detail screen (a photo card of the same zone, or a muscle
  // picked in «Ver por músculo»); the rest (Cuádriceps, Espalda baja, Brazos...) keep this one until theirs are approved.
  const detail =
    directDetail ??
    (searching
      ? null
      : view === 'zones'
        ? card
          ? (DETAIL_FOR_CARD[card] ?? null)
          : null
        : selection.names === 'muscles' &&
            !directZone &&
            !directFocus &&
            selection.muscle &&
            directAtlasMuscleOrNull(selection.muscle, side) !== null
          ? detailForMuscle(selection.muscle)
          : null);
  if (detail) {
    return (
      <>
        <Stack.Screen options={{ title: '', headerShown: false }} />
        <ZoneDetailScreen
          zone={detail}
          onBack={() => {
            if (directDetail) setDirectDetail(null);
            else if (view === 'zones') setCard(null);
            else setSelection(backToZones);
          }}
          onBrowseCatalog={() => {
            // The full list: no zone, muscle, equipment or search. It is the muscle view's own list, so stay there.
            setSelection(exploreCatalog);
            setDirectZone(null);
            setDirectFocus(null);
            setDirectDetail(null);
            setCatalogMode(true);
            setGear(null);
            setQuery('');
            setCard(null);
            setView('muscle');
          }}
        />
      </>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('workout.eyebrow')} title={t('workout.title')} subtitle={t('workout.intro')} />

      <Field
        value={query}
        onChangeText={setQuery}
        placeholder={t('workout.searchPlaceholder')}
        accessibilityLabel={t('workout.searchLabel')}
        icon="search-outline"
        autoCapitalize="none"
        autoCorrect={false}
      />

      {showGrid && <ZoneCards counts={zoneCounts} onSelect={setCard} />}

      {view === 'zones' && card && !searching && (
        <View style={{ gap: spacing.md }}>
          <Button title={t('workout.allZones')} variant="secondary" icon="chevron-back" onPress={() => setCard(null)} />
          <SectionTitle>{t('workout.zoneTitle', { zone: t(`workout.zone.${card}`) })}</SectionTitle>
        </View>
      )}

      {!searching && (
        <Button
          title={catalogMode ? t('workout.viewByMuscle') : view === 'zones' ? t('workout.viewByMuscle') : t('workout.viewByZones')}
          variant="secondary"
          icon={view === 'zones' ? 'body-outline' : 'grid-outline'}
          onPress={() => {
            if (catalogMode) {
              setCatalogMode(false);
            } else {
              setView(view === 'zones' ? 'muscle' : 'zones');
            }
            setDirectZone(null);
            setDirectFocus(null);
            setDirectDetail(null);
            setCard(null);
          }}
        />
      )}

      {view === 'muscle' && !searching && !catalogMode && (
        <Card
          style={{
            borderTopWidth: 4,
            borderTopColor: c.primary,
            paddingVertical: spacing.lg,
            gap: spacing.md,
          }}
        >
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
                selected={directZone ? DIRECT_ZONE_TO_ATLAS[directZone] : selection.muscle}
                lang={locale}
                onSelect={(m) => {
                  // Keep the approved geometry. Ambiguous atlas areas focus a short exact selector instead of inventing sub-meshes.
                  selectAtlasArea(m);
                }}
                onUnavailable={() => setAtlasOk(false)}
              />
              {/* With the 3D on, the same choice is always listed under it, for screen readers (the 3D view is not read). */}
              {selection.names === 'zones' && (
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    gap: spacing.sm,
                  }}
                >
                  {ZONES_BY_SIDE[side].map((zone) => (
                    <Chip
                      key={zone}
                      label={t(`workout.zone.${zone}`)}
                      accessibilityLabel={t(`workout.zone.${zone}`)}
                      selected={selection.zone === zone}
                      icon={selection.zone === zone ? 'checkmark' : undefined}
                      onPress={() => selectBroadZone(selection.zone === zone ? null : zone)}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <BodyMap
              side={side}
              selected={directZone ? DIRECT_ZONE_TO_BODY_ZONE[directZone] : selection.zone}
              onSelect={selectBroadZone}
            />
          )}
        </Card>
      )}

      {directMode && (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{DIRECT_MAP_COPY[locale].title}</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {visibleDirectZones.map((zone) => {
              const info = DIRECT_MUSCLE_ZONE_INFO[zone];
              const counts = directExerciseCountsForZone(ownExercises(), zone, { query, gear, locale });
              const selected = directZone === zone;
              return (
                <Chip
                  key={zone}
                  label={info.label[locale]}
                  accessibilityLabel={`${info.label[locale]}. ${DIRECT_MAP_COPY[locale].count(counts.shown, counts.total)}`}
                  selected={selected}
                  icon={selected ? 'checkmark' : undefined}
                  onPress={() => {
                    setDirectZone(selected ? null : zone);
                    setDirectDetail(null);
                  }}
                />
              );
            })}
          </View>
          {directZone ? (
            <>
              <Small>
                {directSelectedCounts
                  ? DIRECT_MAP_COPY[locale].count(directSelectedCounts.shown, directSelectedCounts.total)
                  : DIRECT_MAP_COPY[locale].count(0, 0)}
              </Small>
              {directEditorialDetail && (
                <Button
                  title={locale === 'es' ? 'Ver detalle editorial de la zona' : 'View editorial area details'}
                  variant="secondary"
                  icon="reader-outline"
                  onPress={() => setDirectDetail(directEditorialDetail)}
                />
              )}
            </>
          ) : (
            <Small>{DIRECT_MAP_COPY[locale].choose}</Small>
          )}
        </Card>
      )}

      {!showGrid && (
        <Card style={{ gap: spacing.md }}>
          <SectionTitle>{t('workout.equipment')}</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Chip
              label={t('workout.allGear')}
              accessibilityLabel={t('workout.allGear')}
              selected={gear === null}
              icon={gear === null ? 'checkmark' : undefined}
              onPress={() => setGear(null)}
            />
            {OWN_GEAR.map((g) => (
              <Chip
                key={g}
                label={t(`workout.gear.${g}`)}
                accessibilityLabel={t(`workout.gear.${g}`)}
                selected={gear === g}
                icon={gear === g ? 'checkmark' : undefined}
                onPress={() => setGear(g)}
              />
            ))}
          </View>
        </Card>
      )}

      {showGrid ? null : directMode && !directZone ? null : muscleEmpty ? (
        <EmptyState icon="barbell-outline" object={HIGGSFIELD_EMPTY.workout} text={t('workout.muscleEmpty')} />
      ) : exercises.length === 0 ? (
        <EmptyState icon="search-outline" text={t('workout.noResults')} />
      ) : (
        <Card style={photoList ? { padding: 0, overflow: 'hidden' } : { paddingVertical: spacing.xs }}>
          {exercises.map((e, i) =>
            photoList && ESPALDA_V21_THUMBS[e.id] ? (
              <BackPhotoRow key={e.id} exercise={e} locale={locale} first={i === 0} compact={width <= 340} />
            ) : (
            <ListRow
              key={e.id}
              icon="barbell-outline"
              image={exerciseThumb(e.id)}
              title={e.name[locale]}
              subtitle={t('workout.rowMeta', {
                zone: t(`workout.zone.${e.zone}`),
                gear: t(`workout.gear.${e.gear}`),
              })}
              chevron
              onPress={() =>
                router.push({
                  pathname: '/workout-exercise',
                  params: { id: e.id },
                })
              }
            />
            ),
          )}
        </Card>
      )}

      <Button title={t('workout.myRecords')} variant="secondary" icon="trophy-outline" onPress={() => router.push('/records')} />
      <Button title={t('workout.myRoutines')} variant="secondary" icon="list-outline" onPress={() => router.push('/routines')} />
      <Small>{t('workout.soon')}</Small>
    </Screen>
  );
}
