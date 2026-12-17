import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View, useWindowDimensions } from 'react-native';

import { Atlas3D } from '../components/Atlas3D';
import { BackPhotoRow } from '../components/BackPhotoRow';
import { ZoneDetailScreen } from '../components/zoneDetailEditorial';
import { ZoneCards } from '../components/ZoneCards';
import { BodyMap, type BodySide, ZONES_BY_SIDE } from '../components/BodyMap';
import { HIGGSFIELD_EMPTY, TANDA3_OBJECTS } from '../components/approvedObjects';
import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Button, Chip, EmptyState, Field, ListRow, SectionTitle, Segmented, Small, SubHeading } from '../components/ui';
import { kvGet, kvSet } from '../db/repo';
import { FEATURES } from '../config';
import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
import { zoneRoleLabel } from '../lib/zoneRoleLabels';
import { currentLocale } from '../i18n';
import { exerciseThumb } from '../lib/exerciseThumb';
import { MUSCLE_INFO } from '../lib/muscles';
import { filterOwnList, OWN_GEAR, type OwnGear, ownExercises } from '../lib/ownExercises';
import { DETAIL_FOR_CARD, detailForMuscle, exercisesForZone, TRAINING_ZONES, type TrainingZone } from '../lib/trainingZones';
import {
  backToZones,
  changeNames,
  changeSide,
  exploreCatalog,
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
import { DENSITY, spacing, useColors } from '../theme';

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
  // What the list shows: the search over the whole library, a photo card's zone, or the body map's choice.
  const exercises = useMemo(() => {
    if (searching) return filterOwnList(ownExercises(), { query, gear, locale });
    if (view === 'zones' && card)
      return filterOwnList(exercisesForZone(ownExercises(), card), {
        query: '',
        gear,
        locale,
      });
    return mapExercises;
  }, [searching, view, card, query, gear, locale, mapExercises]);
  const muscleEmpty = !searching && view === 'muscle' && mapEmpty;

  const changeMode = (next: MuscleNames) => {
    setSelection((s) => changeNames(s, next));
    kvSet(MUSCLE_NAMES_KV, next).catch(() => {});
  };

  // A zone or muscle picked on one side can't stay selected after switching to the other side's list.
  const changeSideTo = (next: BodySide) => {
    setSide(next);
    setSelection((s) => changeSide(s, next));
  };

  // Approved designs 12 to 17: these zones have their own editorial detail screen (a photo card of the same zone, or a muscle
  // picked in «Ver por músculo»); the rest (Cuádriceps, Espalda baja, Brazos...) keep this one until theirs are approved.
  const detail =
    searching
      ? null
      : view === 'zones'
        ? card
          ? (DETAIL_FOR_CARD[card] ?? null)
          : null
        : selection.names === 'muscles'
          ? detailForMuscle(selection.muscle)
          : null;
  if (detail) {
    return (
      <>
        <Stack.Screen options={{ title: '', headerShown: false }} />
        <ZoneDetailScreen
          zone={detail}
          onBack={() => (view === 'zones' ? setCard(null) : setSelection(backToZones))}
          onBrowseCatalog={() => {
            // The full list: no zone, muscle, equipment or search. It is the muscle view's own list, so stay there.
            setSelection(exploreCatalog);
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
    <EdSubScreen dense fallback="/training" gap={DENSITY.section} eyebrow={t('workout.eyebrow')} title={t('workout.title')} subtitle={t('workout.intro')}>

      <Field
        value={query}
        onChangeText={setQuery}
        placeholder={t('workout.searchPlaceholder')}
        accessibilityLabel={t('workout.searchLabel')}
        icon="search-outline"
        autoCapitalize="none"
        autoCorrect={false}
      />

      {/* SW-1: the approved 2D HD sheets and their touch zones live in the shared SW-15 map.
          This is a separate entry point; the rotating 3D atlas and its original fallback stay intact. */}
      {!searching && (
        <Button
          title={t('workout.hdMap')}
          variant="secondary"
          icon="body-outline"
          onPress={() => router.push({ pathname: '/workout-map', params: { side } })}
        />
      )}

      {showGrid && <ZoneCards counts={zoneCounts} onSelect={setCard} />}

      {view === 'zones' && card && !searching && (
        <View style={{ gap: spacing.md }}>
          <Button title={t('workout.allZones')} variant="secondary" icon="chevron-back" onPress={() => setCard(null)} />
          <SectionTitle>{t('workout.zoneTitle', { zone: t(`workout.zone.${card}`) })}</SectionTitle>
        </View>
      )}

      {!searching && (
        <Button
          title={view === 'zones' ? t('workout.viewByMuscle') : t('workout.viewByZones')}
          variant="secondary"
          icon={view === 'zones' ? 'body-outline' : 'grid-outline'}
          onPress={() => {
            setView(view === 'zones' ? 'muscle' : 'zones');
            setCard(null);
          }}
        />
      )}

      {view === 'muscle' && !searching && (
        <EdPanel
          style={{
            borderTopWidth: 4,
            borderTopColor: c.heading,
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
                selected={selection.muscle}
                lang={locale}
                onSelect={(m) =>
                  setSelection((s) => ({
                    ...s,
                    names: 'muscles',
                    zone: MUSCLE_INFO[m].zone,
                    muscle: m,
                  }))
                }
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
                      onPress={() => setSelection((s) => selectZone(s, s.zone === zone ? null : zone))}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <BodyMap side={side} selected={selection.zone} onSelect={(zone) => setSelection((s) => selectZone(s, zone))} />
          )}
        </EdPanel>
      )}

      {view === 'muscle' && !searching && selection.names === 'muscles' && (
        <EdPanel style={{ gap: spacing.md }}>
          <SubHeading>{t('workout.musclesTitle')}</SubHeading>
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
        </EdPanel>
      )}

      {!showGrid && (
        <EdPanel style={{ gap: spacing.md }}>
          <SubHeading>{t('workout.equipment')}</SubHeading>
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
        </EdPanel>
      )}

      {showGrid ? null : muscleEmpty ? (
        <EmptyState icon="barbell-outline" object={HIGGSFIELD_EMPTY.workout} text={t('workout.muscleEmpty')} />
      ) : exercises.length === 0 ? (
        <EmptyState icon="search-outline" object={TANDA3_OBJECTS.inv48.empty} text={t('workout.noResults')} />
      ) : (
        <EdPanel style={photoList ? { padding: 0, gap: 0, overflow: 'hidden' } : { paddingVertical: spacing.xs, gap: 0 }}>
          {exercises.map((e, i) =>
            photoList && ESPALDA_V21_THUMBS[e.id] ? (
              <BackPhotoRow key={e.id} exercise={e} locale={locale} first={i === 0} compact={width <= 340} />
            ) : (
            // The Espalda photo card has no padding; a plain row there (an approved SW-15 pair) gets the photo rows' inset.
            <View key={e.id} style={photoList ? { paddingHorizontal: width <= 340 ? 10 : 13 } : undefined}>
            <ListRow
              icon="barbell-outline"
              image={exerciseThumb(e.id, FEATURES.plansPreview)}
              wrapContent={FEATURES.plansPreview}
              title={e.name[locale]}
              subtitle={t('workout.rowMeta', {
                zone: zoneRoleLabel(e.id, locale) || t(`workout.zone.${e.zone}`),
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
            </View>
            ),
          )}
        </EdPanel>
      )}

      <Button title={t('workout.myRecords')} variant="secondary" icon="trophy-outline" onPress={() => router.push('/records')} />
      <Button title={t('workout.myRoutines')} variant="secondary" icon="list-outline" onPress={() => router.push('/routines')} />
      <Small>{t('workout.soon')}</Small>
    </EdSubScreen>
  );
}
