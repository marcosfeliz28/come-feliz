import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, ScrollView, View } from 'react-native';

import { Sw15ExerciseLibraryRow } from '../components/Sw15ExerciseLibraryRow';
import { Text } from '../components/typography';
import { Button, Chip, EmptyState, Field, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { OWN_GEAR, OWN_LEVELS, type OwnGear } from '../lib/ownExercises';
import { readSw15ExerciseFavorites } from '../lib/sw15ExerciseDetailFavorites';
import {
  groupSw15Library,
  searchSw15Library,
  SW15_EMPTY_LIBRARY_FILTERS,
  sw15LibraryDetailParams,
  type Sw15LibraryFilters,
  type Sw15LibraryMode,
} from '../lib/sw15Library';
import { useApp } from '../store/app';
import { radius, spacing, type, useColors } from '../theme';

const gearTranslationKeys = {
  ninguno: 'workout.gear.ninguno',
  mancuerna: 'workout.gear.mancuerna',
  barra: 'workout.gear.barra',
  maquina: 'workout.gear.maquina',
  banda: 'workout.gear.banda',
  banco: 'workout.gear.banco',
  polea: 'workout.gear.polea',
  kettlebell: 'workout.gear.kettlebell',
} as const satisfies Record<OwnGear, string>;

const labels = {
  es: {
    title: 'Biblioteca de ejercicios',
    subtitle: 'Explora los movimientos de Come Feliz.',
    search: 'Buscar',
    searchPlaceholder: 'Nombre del ejercicio o músculo',
    favorites: 'Favoritos',
    map: 'Mapa corporal',
    filters: 'Filtrar',
    activeFilters: 'filtros activos',
    gear: 'Equipo',
    level: 'Dificultad',
    all: 'Todos',
    clear: 'Limpiar',
    apply: 'Aplicar',
    close: 'Cerrar',
    back: 'Atrás',
    noResults: 'No hay ejercicios que coincidan con esta búsqueda.',
    noFavorites: 'Aún no hay favoritos. Marca la estrella en una ficha para guardarla aquí.',
    favoritesError: 'No pude cargar tus favoritos. Vuelve a intentarlo.',
    loading: 'Cargando favoritos…',
    retry: 'Reintentar',
    levels: { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' },
    open: 'Abrir ficha de',
    singular: 'ejercicio',
    plural: 'ejercicios',
  },
  en: {
    title: 'Exercise library',
    subtitle: 'Explore Come Feliz movements.',
    search: 'Search',
    searchPlaceholder: 'Exercise name or muscle',
    favorites: 'Favorites',
    map: 'Body map',
    filters: 'Filter',
    activeFilters: 'active filters',
    gear: 'Equipment',
    level: 'Difficulty',
    all: 'All',
    clear: 'Clear',
    apply: 'Apply',
    close: 'Close',
    back: 'Back',
    noResults: 'No exercises match this search.',
    noFavorites: 'No favorites yet. Star an exercise to save it here.',
    favoritesError: 'Your favorites could not be loaded. Try again.',
    loading: 'Loading favorites…',
    retry: 'Try again',
    levels: { principiante: 'Beginner', intermedio: 'Intermediate', avanzado: 'Advanced' },
    open: 'Open exercise details for',
    singular: 'exercise',
    plural: 'exercises',
  },
} as const;

export default function WorkoutLibraryScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const copy = labels[locale];
  const logging = useLocalSearchParams<{ intent?: string }>().intent === 'log';
  const title = logging ? t('areas.training.explore.tiles.log') : copy.title;
  const c = useColors();
  const advanced = useApp((state) => state.mode === 'advanced');
  const profile = useApp((state) => state.profile);
  const [mode, setMode] = useState<Sw15LibraryMode>('search');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Sw15LibraryFilters>(SW15_EMPTY_LIBRARY_FILTERS);
  const [draft, setDraft] = useState<Sw15LibraryFilters | null>(null);
  const favoriteGeneration = useRef(0);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoriteState, setFavoriteState] = useState<'loading' | 'ok' | 'error'>('loading');

  const loadFavorites = useCallback(() => {
    const generation = ++favoriteGeneration.current;
    setFavoriteIds([]);
    setFavoriteState('loading');
    void readSw15ExerciseFavorites().then((ids) => {
      if (generation !== favoriteGeneration.current) return;
      setFavoriteIds(ids);
      setFavoriteState('ok');
    }).catch(() => {
      if (generation === favoriteGeneration.current) setFavoriteState('error');
    });
  }, []);

  useFocusEffect(useCallback(() => {
    if (profile && mode === 'favorites') loadFavorites();
    else {
      setFavoriteIds([]);
      setFavoriteState('loading');
    }
    return () => { ++favoriteGeneration.current; };
  }, [profile, mode, loadFavorites]));

  const entries = useMemo(() => searchSw15Library({
    query: mode === 'search' ? query : '',
    locale,
    mode,
    favorites: favoriteIds,
    filters,
    advanced,
  }), [advanced, favoriteIds, filters, locale, mode, query]);
  const groups = useMemo(() => groupSw15Library(entries, locale), [entries, locale]);
  const activeCount = Number(filters.gear !== null) + Number(filters.level !== null);
  const close = () => setDraft(null);
  const openFilter = () => setDraft({ ...filters });
  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/training');
  };

  const favoritePending = mode === 'favorites' && favoriteState !== 'ok';
  return (
    <>
      <Stack.Screen options={{ title, headerShown: false }} />
      <Screen contentStyle={{ gap: spacing.lg }}>
        <View style={{ alignItems: 'flex-start' }}>
          <Button title={copy.back} icon="arrow-back" variant="secondary" onPress={back} />
        </View>
        <PageHeader title={title} subtitle={logging ? t('areas.training.explore.logChoose') : copy.subtitle} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip label={copy.favorites} icon="star-outline" selected={mode === 'favorites'} onPress={() => setMode('favorites')} />
          {!logging && <Chip label={copy.map} icon="body-outline" selected={false} onPress={() => router.push('/workout-map')} />}
          <Chip label={copy.search} icon="search-outline" selected={mode === 'search'} onPress={() => setMode('search')} />
        </View>
        {mode === 'search' && (
          <Field
            label={copy.search}
            accessibilityLabel={copy.searchPlaceholder}
            placeholder={copy.searchPlaceholder}
            value={query}
            onChangeText={setQuery}
            icon="search-outline"
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md }}>
          {!favoritePending && (
            <Text accessibilityLiveRegion="polite" style={{ color: c.textMuted }}>
              {entries.length} {entries.length === 1 ? copy.singular : copy.plural}
            </Text>
          )}
          {advanced && (
            <Chip
              label={activeCount ? copy.filters + ' · ' + activeCount : copy.filters}
              accessibilityLabel={activeCount ? copy.filters + ', ' + activeCount + ' ' + copy.activeFilters : copy.filters}
              selected={activeCount > 0}
              icon="options-outline"
              onPress={openFilter}
            />
          )}
        </View>
        {favoritePending && (
          <View style={{ gap: spacing.sm, alignItems: 'flex-start' }}>
            <Small>{favoriteState === 'loading' ? copy.loading : copy.favoritesError}</Small>
            {favoriteState === 'error' && <Button title={copy.retry} variant="secondary" onPress={loadFavorites} />}
          </View>
        )}
        {!favoritePending && entries.length === 0 && (
          <EmptyState
            icon={mode === 'favorites' ? 'star-outline' : 'search-outline'}
            text={mode === 'favorites' && favoriteIds.length === 0 ? copy.noFavorites : copy.noResults}
          />
        )}
        {!favoritePending && groups.map(({ letter, entries: group }) => (
          <View key={letter}>
            <Text accessibilityRole="header" style={{ color: c.primary, ...type.subtitle, fontWeight: '600', marginBottom: spacing.xs }}>{letter}</Text>
            {group.map((exercise) => (
              <Sw15ExerciseLibraryRow
                key={exercise.id}
                exercise={exercise}
                name={exercise.name[locale]}
                details={t(gearTranslationKeys[exercise.gear]) + ' · ' + copy.levels[exercise.level]}
                openLabel={logging ? t('areas.training.explore.logExercise', { exercise: exercise.name[locale] }) : copy.open + ' ' + exercise.name[locale]}
                onPress={() => router.push({ pathname: '/workout-exercise', params: { ...sw15LibraryDetailParams(entries, exercise.id), ...(logging ? { intent: 'log' } : {}) } })}
              />
            ))}
          </View>
        ))}
      </Screen>
      {advanced && draft && (
        <Modal visible animationType="none" transparent onRequestClose={close}>
          <View
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, backgroundColor: '#00000099' }}
            accessibilityViewIsModal
            onAccessibilityEscape={close}
          >
            <View style={{ width: '100%', maxWidth: 560, maxHeight: '85%', borderRadius: radius.lg, backgroundColor: c.surface, padding: spacing.lg }}>
              <ScrollView contentContainerStyle={{ gap: spacing.md }} keyboardShouldPersistTaps="handled">
                <SectionTitle>{copy.filters}</SectionTitle>
                <Text accessibilityRole="header">{copy.gear}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                  <Chip label={copy.all} accessibilityLabel={copy.gear + ': ' + copy.all} selected={draft.gear === null} onPress={() => setDraft({ ...draft, gear: null })} />
                  {OWN_GEAR.map((gear) => <Chip key={gear} label={t(gearTranslationKeys[gear])} selected={draft.gear === gear} onPress={() => setDraft({ ...draft, gear })} />)}
                </View>
                <Text accessibilityRole="header">{copy.level}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                  <Chip label={copy.all} accessibilityLabel={copy.level + ': ' + copy.all} selected={draft.level === null} onPress={() => setDraft({ ...draft, level: null })} />
                  {OWN_LEVELS.map((level) => <Chip key={level} label={copy.levels[level]} selected={draft.level === level} onPress={() => setDraft({ ...draft, level })} />)}
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                  <Button title={copy.clear} variant="secondary" onPress={() => setDraft(SW15_EMPTY_LIBRARY_FILTERS)} />
                  <Button title={copy.close} variant="secondary" onPress={close} />
                  <Button title={copy.apply} onPress={() => { setFilters(draft); close(); }} />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}
