import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { SetLog } from '../components/SetLog';
import { Sw15ExerciseMedia } from '../components/Sw15ExerciseMedia';
import { Text } from '../components/typography';
import { Button, Card, Columns, EmptyState, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { SW15_DISCIPLINES, sw15Region } from '../data/sw15Atlas';
import { type WorkoutSource } from '../db/repo';
import { currentLocale } from '../i18n';
import { getActiveAppUserId, subscribeLinkedAccount } from '../lib/accountState';
import { ownExercise, ownTexts, type OwnExercise } from '../lib/ownExercises';
import { resolveSw15ExerciseNeighbors, SW15_LEVELS, sw15ExerciseEditorial, sw15ExerciseId } from '../lib/sw15ExerciseDetail';
import { readSw15ExerciseFavorites, setSw15ExerciseFavorite } from '../lib/sw15ExerciseDetailFavorites';
import { DENSITY, font, spacing, useColors } from '../theme';

const SOURCES: WorkoutSource[] = ['free', 'guide', 'plan'];
const COPY = {
  es: {
    back: 'Atrás', previous: 'Ejercicio anterior', next: 'Ejercicio siguiente', level: 'Dificultad',
    map: 'Ver mapa corporal', tips: 'Consejos', breathing: 'Respiración', log: 'Registrar', closeLog: 'Cerrar registro',
    addFavorite: 'Añadir a favoritos', removeFavorite: 'Quitar de favoritos', favoriteError: 'No se pudo actualizar el favorito.',
    favoriteUnavailable: 'Favoritos disponibles cuando el perfil tiene una identidad activa.',
    tipsMissing: 'Todavía no hay consejos específicos para este ejercicio.',
  },
  en: {
    back: 'Back', previous: 'Previous exercise', next: 'Next exercise', level: 'Difficulty',
    map: 'View body map', tips: 'Tips', breathing: 'Breathing', log: 'Log', closeLog: 'Close log',
    addFavorite: 'Add to favorites', removeFavorite: 'Remove from favorites', favoriteError: 'Could not update the favorite.',
    favoriteUnavailable: 'Favorites are available when your profile has an active identity.',
    tipsMissing: 'There are no exercise-specific tips yet.',
  },
} as const;

type FavoriteState = { owner: string | null; ids: string[]; pending: boolean; error: boolean };
const LOADING_FAVORITES: FavoriteState = { owner: null, ids: [], pending: true, error: false };

function useExerciseFavorite() {
  const [state, setState] = useState<FavoriteState>(LOADING_FAVORITES);
  const generation = useRef(0);
  const writing = useRef(false);

  useFocusEffect(useCallback(() => {
    const refresh = () => {
      const request = ++generation.current;
      setState(LOADING_FAVORITES);
      getActiveAppUserId()
        .then(async (owner) => {
          const ids = owner ? await readSw15ExerciseFavorites(owner) : [];
          if (request === generation.current && (!owner || await getActiveAppUserId() === owner) && request === generation.current) {
            setState({ owner, ids, pending: false, error: false });
          }
        })
        .catch(() => {
          if (request === generation.current) setState({ owner: null, ids: [], pending: false, error: true });
        });
    };
    const unsubscribe = subscribeLinkedAccount(refresh);
    refresh();
    return () => {
      generation.current += 1;
      unsubscribe();
    };
  }, []));

  const toggle = (id: string) => {
    if (!state.owner || state.pending || writing.current) return;
    const owner = state.owner;
    const request = generation.current;
    writing.current = true;
    setState((old) => ({ ...old, pending: true, error: false }));
    setSw15ExerciseFavorite(id, !state.ids.includes(id), owner)
      .then(async (ids) => {
        const current = await getActiveAppUserId();
        if (request === generation.current && current === owner) setState({ owner, ids, pending: false, error: false });
      })
      .catch(() => {
        if (request === generation.current) setState((old) => ({ ...old, pending: false, error: true }));
      })
      .finally(() => { writing.current = false; });
  };

  return { state, toggle };
}

export default function WorkoutExerciseScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const copy = COPY[locale];
  const params = useLocalSearchParams<{ id?: string; source?: string; exerciseIds?: string; context?: string; intent?: string; side?: string; zone?: string; discipline?: string }>();
  const logging = params.intent === 'log';
  const id = sw15ExerciseId(params.id);
  const exercise = id ? ownExercise(id) : undefined;
  const source: WorkoutSource = SOURCES.find((s) => s === params.source) ?? 'free';
  const neighbors = resolveSw15ExerciseNeighbors(id, params.exerciseIds);
  const side = params.side === 'front' || params.side === 'back' ? params.side : null;
  const zone = side ? sw15Region(side, params.zone) : undefined;
  const discipline = SW15_DISCIPLINES.find((option) => option === params.discipline);
  const origin = params.context === 'map' && side && zone && discipline ? { side, zone: zone.id, discipline } : null;

  const openNeighbor = (next: string | null) => {
    if (!next || next === id) return;
    // Keep a single detail entry in the stack; native Back returns to the original list.
    const mapContext = origin ? { context: 'map', ...origin } : {};
    router.replace({ pathname: '/workout-exercise', params: { ...mapContext, ...(logging ? { intent: 'log' } : {}), id: next, source, exerciseIds: neighbors.ids.join(',') } });
  };

  const openMap = () => {
    if (origin) router.navigate({ pathname: '/workout-map', params: origin });
    else router.push('/workout-map');
  };

  return (
    <Screen dense keyboardReveal>
      <Stack.Screen options={{ title: '', headerBackTitle: copy.back }} />
      {exercise ? (
        <ExerciseDetail key={exercise.id + (logging ? ':log' : '')} exercise={exercise} initiallyShowLog={logging} source={source} neighbors={neighbors} openNeighbor={openNeighbor} openMap={openMap} />
      ) : (
        <EmptyState icon="barbell-outline" text={t('workout.notFound')} />
      )}
    </Screen>
  );
}

function ExerciseDetail({
  exercise, source, neighbors, openNeighbor, openMap, initiallyShowLog,
}: {
  exercise: OwnExercise;
  initiallyShowLog: boolean;
  source: WorkoutSource;
  neighbors: ReturnType<typeof resolveSw15ExerciseNeighbors>;
  openNeighbor: (next: string | null) => void;
  openMap: () => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const copy = COPY[locale];
  const [showLog, setShowLog] = useState(initiallyShowLog);
  const { state: favorites, toggle } = useExerciseFavorite();
  const isFavorite = favorites.ids.includes(exercise.id);
  const favoriteLabel = isFavorite ? copy.removeFavorite : copy.addFavorite;
  const texts = ownTexts(exercise, locale);
  const editorial = sw15ExerciseEditorial(exercise.id);
  const level = SW15_LEVELS[exercise.level];
  const tags = [t(`workout.gear.${exercise.gear}`), ...editorial.tags.map((tag) => tag[locale])];

  const logButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={showLog ? copy.closeLog : copy.log}
      accessibilityState={{ expanded: showLog }}
      onPress={() => setShowLog((open) => !open)}
      style={({ pressed }) => ({
        minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
        paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 12,
        backgroundColor: c.primary, opacity: pressed ? 0.86 : 1,
      })}
    >
      <Ionicons name={showLog ? 'chevron-up-outline' : 'create-outline'} color={c.onPrimary} size={22} accessible={false} importantForAccessibility="no" />
      <Text style={{ color: c.onPrimary, fontSize: font.body, fontWeight: '600', flexShrink: 1 }}>{showLog ? copy.closeLog : copy.log}</Text>
    </Pressable>
  );

  return (
    <>
      <View style={{ gap: spacing.sm }}>
        <PageHeader eyebrow={t(`workout.zone.${exercise.zone}`)} title={exercise.name[locale]} />
        {initiallyShowLog && <View style={{ gap: spacing.sm }}>
          {logButton}
          {showLog && <SetLog exercise={exercise} source={source} />}
        </View>}
        {neighbors.ids.length > 1 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Button title={copy.previous} variant="secondary" icon="chevron-back-outline" disabled={!neighbors.previous} onPress={() => openNeighbor(neighbors.previous)} />
            <Button title={copy.next} variant="secondary" icon="chevron-forward-outline" disabled={!neighbors.next} onPress={() => openNeighbor(neighbors.next)} />
          </View>
        )}
        <View accessible accessibilityLabel={`${copy.level}: ${level.label[locale]}`} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
          <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', gap: 4 }}>
            {[1, 2, 3].map((box) => <View key={box} style={{ width: 15, height: 15, borderRadius: 3, borderWidth: 1, borderColor: c.controlBorder, backgroundColor: box <= level.boxes ? c.primary : c.surface }} />)}
          </View>
          <Small>{`${copy.level}: ${level.label[locale]}`}</Small>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {tags.map((tag) => (
            <View key={tag} style={{ borderWidth: 1, borderColor: c.border, borderRadius: 20, backgroundColor: c.surfaceAlt, paddingHorizontal: spacing.md, paddingVertical: spacing.xs }}>
              <Small>{tag}</Small>
            </View>
          ))}
        </View>
      </View>

      <Button title={copy.map} variant="secondary" icon="map-outline" onPress={openMap} />

      <Sw15ExerciseMedia id={exercise.id} label={exercise.name[locale]} locale={locale} />

      {/* Steps, tips and breathing: one column on phones, two from 768 dp (laptop, tablet, web). */}
      <Columns gap={DENSITY.section}>
      <Card style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.sm }}>
        <SectionTitle>{t('workout.steps')}</SectionTitle>
        {texts.steps.map((step, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
            <View style={{ minWidth: 34, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 8, backgroundColor: c.primarySoft, alignItems: 'center' }}>
              <Text style={{ color: c.primary, fontWeight: '600', fontSize: font.body }}>{i + 1}</Text>
            </View>
            <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.5, flex: 1 }}>{step}</Text>
          </View>
        ))}
      </Card>

      <Card style={{ backgroundColor: c.primarySoft, gap: spacing.sm }}>
        <SectionTitle>{copy.tips}</SectionTitle>
        {texts.mistakes.length > 0 && (
          <View style={{ gap: spacing.xs }}>
            <Small>{t('workout.mistakes')}</Small>
            {texts.mistakes.map((mistake, i) => (
              <Text key={i} style={{ color: c.text, fontSize: font.body }}>{`• ${mistake}`}</Text>
            ))}
          </View>
        )}
        {texts.easier && (
          <View style={{ gap: spacing.xs }}>
            <Small>{t('workout.easierTitle')}</Small>
            <Text style={{ color: c.text, fontSize: font.body }}>{texts.easier}</Text>
          </View>
        )}
        {texts.harder && (
          <View style={{ gap: spacing.xs }}>
            <Small>{t('workout.harderTitle')}</Small>
            <Text style={{ color: c.text, fontSize: font.body }}>{texts.harder}</Text>
          </View>
        )}
        {!texts.mistakes.length && !texts.easier && !texts.harder && <Small>{copy.tipsMissing}</Small>}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <SectionTitle>{copy.breathing}</SectionTitle>
        <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.45 }}>{editorial.breathing[locale]}</Text>
      </Card>
      </Columns>

      <View style={{ gap: spacing.sm }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favoriteLabel}
          accessibilityState={{ selected: isFavorite, disabled: !favorites.owner || favorites.pending, busy: favorites.pending }}
          disabled={!favorites.owner || favorites.pending}
          onPress={() => toggle(exercise.id)}
          style={({ pressed }) => ({
            minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
            paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: c.controlBorder,
            borderRadius: 12, backgroundColor: pressed || isFavorite ? c.primarySoft : c.surface,
          })}
        >
          <Ionicons name={isFavorite ? 'star' : 'star-outline'} color={c.primary} size={21} accessible={false} importantForAccessibility="no" />
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', flexShrink: 1 }}>{favoriteLabel}</Text>
        </Pressable>
        {favorites.error ? <Small>{copy.favoriteError}</Small> : !favorites.owner && !favorites.pending && <Small>{copy.favoriteUnavailable}</Small>}
        {!initiallyShowLog && logButton}
      </View>

      {!initiallyShowLog && showLog && <SetLog exercise={exercise} source={source} />}

      <Button
        title={t('workout.addToRoutine')}
        variant="secondary"
        icon="list-outline"
        onPress={() => router.push({ pathname: '/routines', params: { add: exercise.id } })}
      />
      <Small>{t('workout.privacy')}</Small>
    </>
  );
}
