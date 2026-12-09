import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ImageSourcePropType, type ListRenderItemInfo, type TextInput as RNTextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RegistrarGlyph, type RegistrarGlyphId } from '../components/RegistrarGlyph';
import { Text } from '../components/typography';

import { FoodRow } from '../components/FoodRow';
import { ListScreen } from '../components/ListScreen';
import { QuickTiles } from '../components/today';
import { HIGGSFIELD_EMPTY, TANDA3_OBJECTS } from '../components/approvedObjects';
import { PAQUETE_OBJECTS, crearChipObjects } from '../components/paqueteUnico';
import { EdBackBar, EdSubTitle } from '../components/edSubScreen';
import { TopInsetCover } from '../components/TopInsetCover';
import { Button, DecorImage, Divider, EmptyState, ErrorNote, Field, IconButton, InfoNote, SectionTitle, Segmented, Small, useTextScale } from '../components/ui';
import { LOCAL_FOODS } from '../data/foods-latam';
import { FOOD_COMBOS, type FoodCombo } from '../data/foodCombos';
import { addEntries, copyMeal, getEntriesForDate, getRecentEntries, listCustomFoods, listRecipes, undoEntries } from '../db/repo';
import { currentLocale } from '../i18n';
import { comboEntries, combosForMeal, combosMatching, comboTotals } from '../lib/combos';
import { addDays, dateParam, todayKey } from '../lib/dates';
import { formatNumber, formatTargetDay } from '../lib/format';
import { customFoodToItem, entryToItem, listFavoriteFoods, recipeToItem, rememberFood } from '../lib/foods';
import { genericDb, searchGenericFoods, withoutShownNames } from '../lib/genericFoods';
import { isMealType, suggestedMeal } from '../lib/meals';
import { todayRoute } from '../lib/diaryNavigation';
import { remainingOf } from '../lib/tuDia';
import { shouldStackQuickTiles } from '../lib/hoyLayout';
import { relief } from '../lib/relief';
import { REGISTRAR_ART, REGISTRAR_GLYPH, REGISTRAR_ROW_ART, type RegistrarArtId, type RegistrarIconId } from '../lib/registrarIcons';
import { pendingPhotoUri } from '../lib/pendingPhotos';
import { offErrorKind, searchProducts, type OffErrorKind } from '../lib/openfoodfacts';
import { searchItems, searchLocalFoods } from '../lib/search';
import { MEAL_TYPES, type FoodItem, type MealType } from '../lib/types';
import { useAddSession } from '../store/addSession';
import { useApp } from '../store/app';
import { usePlateDraft } from '../store/plateDraft';
import { radius, spacing, type, typeSize, useColors, useIsLight } from '../theme';
import { ScreenImage } from '../components/ScreenImage';

type Tab = 'search' | 'recent' | 'favorites' | 'mine';

// Search sections are flattened into one list so every row is virtualized, whatever its section.
type Row =
  | { kind: 'label'; key: string; text: string }
  | { kind: 'empty'; key: string; text: string }
  | { kind: 'tip'; key: string }
  | { kind: 'food'; key: string; item: FoodItem; divider: boolean; last: boolean };

const keyExtractor = (row: Row) => row.key;

const foodRows = (section: string, items: FoodItem[]): Row[] =>
  items.map((item, i) => ({ kind: 'food', key: `${section}:${item.key}`, item, divider: i > 0, last: i === items.length - 1 }));

/** Below this width «Arma tu plato» leaves the chips for a row of its own. */
const NARROW_MAX = 430;
/** Chips that carry a photoreal object (tanda 3, inventory 8 and 9) in place of the line glyph. */
const CHIP_OBJECT: Partial<Record<RegistrarIconId, ImageSourcePropType>> = {
  'registrar-foto-para-despues': TANDA3_OBJECTS.inv08.row,
  'registrar-comidas-guardadas': TANDA3_OBJECTS.inv09.row,
  // P-PAQUETE-UNICO F 60-64 (ChatGPT, 30 Nov 2026).
  'registrar-arma-tu-plato': PAQUETE_OBJECTS.plato.row,
  'registrar-copiar-dia': PAQUETE_OBJECTS.copiarDia.row,
  // 'registrar-crear-alimento' and 'registrar-crear-receta' come from `crearChipObjects(light)` (contraste V2, one variant each).
};
/** Least width of a chip before the next one goes to the next row (two per row at 390 dp). */
const CHIP_BASIS = 150;
/** The Favoritos tab's glyph: the smallest of the approved range, so the three tabs still share a row at 320. */
const FAVORITES_GLYPH = 20;

export default function AddScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const stackChips = shouldStackQuickTiles(useTextScale());
  const locale = currentLocale();
  // `photo`: a photo saved to log later (improvement 28), shown as a reminder of what was eaten.
  // `pending`: the id of a photo saved to log later; its file is looked up on this phone (never taken from the link).
  // `focus=1`: the cursor starts in the search (from «Registrar comida»), so the first food is one tap away.
  const params = useLocalSearchParams<{ meal?: string; date?: string; mode?: string; q?: string; pending?: string; a?: string; focus?: string }>();
  const [pendingUri, setPendingUri] = useState<string | null>(null);
  useEffect(() => {
    if (!params.pending) return;
    let alive = true;
    pendingPhotoUri(params.pending).then((uri) => {
      if (alive) setPendingUri(uri);
    });
    return () => {
      alive = false;
    };
  }, [params.pending]);
  // The meal can be changed here (point 77): by default the one asked for, or the one of this time of day.
  const [meal, setMeal] = useState<MealType>(() => (isMealType(params.meal) ? params.meal : suggestedMeal()));
  const date = dateParam(params.date);
  /** Logging for another day than today (L2-01): the header and the confirmation say which one. */
  const forDay = (key: string) => (key === todayKey() ? undefined : t('add.forDay', { day: formatTargetDay(key, currentLocale()) }));
  const recipeMode = params.mode === 'recipe';
  /** «Arma tu plato»: foods go to the plate being put together (src/app/plate.tsx), not to the diary. */
  const plateMode = params.mode === 'plate';
  const foodMode = recipeMode ? 'recipe' : plateMode ? 'plate' : 'log';
  /** «Comparar»: picking a food opens the comparison with food `a` (src/app/compare.tsx). */
  const compareWith = params.mode === 'compare' && params.a ? params.a : null;
  /** Logging to the diary: the meal can be chosen and, after «Agregar», the search stays open for the next food (point 70). */
  const diaryMode = foodMode === 'log' && !compareWith;

  // A search can arrive already typed (from «¿Qué como ahora?»: "search it in all foods").
  const [query, setQuery] = useState(params.q ?? '');
  const [tab, setTab] = useState<Tab>((params.q ?? '').trim().length >= 2 ? 'search' : 'recent');
  const searchRef = useRef<RNTextInput>(null);
  const listRef = useRef<FlatList<Row>>(null);
  const touchData = useApp((s) => s.touchData);
  const setUndo = useApp((s) => s.setUndo);
  const added = useAddSession((s) => s.added);
  const lastAdded = diaryMode ? added[added.length - 1] ?? null : null;
  const [undoBusy, setUndoBusy] = useState(false);
  // A food was just saved from this search: clear it, keep the meal it went to, and put the cursor back in the search so the
  // next food is typed straight away (no tap on «Añadir otro» needed).
  useEffect(() => {
    // Only the diary search owns the visit: a compare or recipe search opened on top must not touch it.
    if (!diaryMode) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useAddSession.subscribe((state, prev) => {
      const last = state.added.at(-1);
      if (state.nonce === prev.nonce || !last) return;
      setMeal(last.meal);
      setQuery('');
      setTab('recent');
      // The confirmation (with «Deshacer») scrolls with the list now: back to the top so it can be seen.
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
      clearTimeout(timer);
      timer = setTimeout(() => searchRef.current?.focus(), 350);
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [diaryMode]);
  // The visit ends with this screen: what was added stays in the diary, only the confirmation goes.
  useEffect(() => (diaryMode ? () => useAddSession.getState().reset() : undefined), [diaryMode]);

  const [recent, setRecent] = useState<FoodItem[]>([]);
  const [favorites, setFavorites] = useState<FoodItem[]>([]);
  const [mine, setMine] = useState<FoodItem[]>([]);
  const [online, setOnline] = useState<{ query: string; items: FoodItem[] } | null>(null);
  const [generic, setGeneric] = useState<{ query: string; items: FoodItem[] } | null>(null);
  const [onlineLoading, setOnlineLoading] = useState(false);
  /** Why the online search failed: the note does not blame the internet when Open Food Facts is the one failing (QA 51). */
  const [onlineError, setOnlineError] = useState<OffErrorKind | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const servingLabel = t('food.servingLabel');

  /** Point 80: one-tap combos and «Repetir ayer» belong to the same diary visit as «Añadir otro». */
  const oneTap = diaryMode;

  /** One of the lists (recent, favorites, mine) could not be read: say so instead of «nothing yet», and offer to try again. */
  const [listError, setListError] = useState(false);
  const aliveLists = useRef(false);
  const loadLists = useCallback(async () => {
    // Each list on its own: if one fails (e.g. the bundled food list can't be opened for a favorite),
    // the others still show.
    const settled = await Promise.allSettled([getRecentEntries(), listFavoriteFoods(locale, servingLabel), listCustomFoods(), listRecipes()]);
    if (!aliveLists.current) return;
    settled.forEach((r) => r.status === 'rejected' && console.warn('List unavailable', r.reason));
    setListError(settled.some((r) => r.status === 'rejected'));
    // A list that failed keeps what it showed before: a failed read is never turned into an empty list.
    if (settled[0].status === 'fulfilled') {
      setRecent(settled[0].value.filter((e) => !recipeMode || !e.foodKey.startsWith('recipe:')).map(entryToItem));
    }
    if (settled[1].status === 'fulfilled') setFavorites(settled[1].value.filter((f) => !recipeMode || f.source !== 'recipe'));
    const [, , customs, recipes] = settled;
    if (customs.status === 'fulfilled' && recipes.status === 'fulfilled') {
      setMine([
        ...customs.value.map(customFoodToItem),
        ...(recipeMode ? [] : recipes.value.filter((r) => r.items.length > 0).map((r) => recipeToItem(r, servingLabel))),
      ]);
    }
  }, [locale, servingLabel, recipeMode]);
  useFocusEffect(
    useCallback(() => {
      aliveLists.current = true;
      void loadLists();
      return () => {
        aliveLists.current = false;
      };
    }, [loadLists]),
  );

  useEffect(() => () => abortRef.current?.abort(), []);

  const trimmed = query.trim();
  const searching = trimmed.length >= 2;

  const localResults = useMemo(() => (searching ? searchLocalFoods(LOCAL_FOODS, trimmed, locale) : []), [searching, trimmed, locale]);

  // Generic foods (USDA, offline): a short pause after typing, then one query.
  useEffect(() => {
    if (!searching) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      genericDb()
        .then((db) => searchGenericFoods(db, trimmed, locale))
        .then((items) => {
          if (!cancelled) setGeneric({ query: trimmed, items });
        })
        .catch((error) => console.warn('Generic foods unavailable', error));
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searching, trimmed, locale]);
  const genericItems = useMemo(
    () => (generic?.query === trimmed ? withoutShownNames(generic.items, localResults) : []),
    [generic, trimmed, localResults],
  );
  const mineResults = useMemo(() => (searching ? searchItems(mine, trimmed) : []), [searching, trimmed, mine]);
  // Point 79: a search for a combo («bandera») shows that combo above the results (log mode only, where combos can be logged).
  const comboHits = useMemo(() => (searching && oneTap ? combosMatching(trimmed) : []), [searching, oneTap, trimmed]);

  const searchOnline = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setOnlineLoading(true);
    setOnlineError(null);
    try {
      const items = await searchProducts(trimmed, locale, servingLabel, controller.signal);
      setOnline({ query: trimmed, items });
    } catch (error) {
      if (!controller.signal.aborted) setOnlineError(offErrorKind(error));
    } finally {
      if (!controller.signal.aborted) setOnlineLoading(false);
    }
  };

  const open = useCallback(
    (item: FoodItem) => {
      if (compareWith) {
        router.replace({ pathname: '/compare', params: { a: compareWith, b: item.key } });
        return;
      }
      rememberFood(item);
      router.push({ pathname: '/food', params: { key: item.key, meal, date, mode: foodMode, ...(diaryMode ? { from: 'add' } : null) } });
    },
    [meal, date, foodMode, compareWith, diaryMode],
  );

  const onlineItems = online?.query === trimmed ? online.items : null;
  const shown = tab === 'favorites' || tab === 'mine' ? tab : 'recent';

  const rows = useMemo<Row[]>(() => {
    if (!searching) return foodRows(shown, shown === 'favorites' ? favorites : shown === 'mine' ? mine : recent);
    const out: Row[] = [];
    if (mineResults.length > 0) out.push({ kind: 'label', key: 'label:mine', text: t('add.myResults') }, ...foodRows('mine', mineResults));
    if (localResults.length > 0) out.push({ kind: 'label', key: 'label:local', text: t('add.localResults') }, ...foodRows('local', localResults));
    if (genericItems.length > 0) out.push({ kind: 'label', key: 'label:generic', text: t('add.genericResults') }, ...foodRows('generic', genericItems));
    if (mineResults.length === 0 && localResults.length === 0 && genericItems.length === 0 && !online?.items.length && comboHits.length === 0) {
      out.push({ kind: 'empty', key: 'empty', text: t('add.noResults', { query: trimmed }) });
    } else {
      // How it was cooked changes the calories more than people expect: said once, after the results.
      out.push({ kind: 'tip', key: 'tip' });
    }
    out.push({ kind: 'label', key: 'label:online', text: t('add.onlineResults') }, ...foodRows('online', onlineItems ?? []));
    return out;
  }, [searching, shown, favorites, mine, recent, mineResults, localResults, genericItems, online, onlineItems, trimmed, t, comboHits.length]);

  const renderItem = useCallback(
    ({ item: row }: ListRenderItemInfo<Row>) =>
      row.kind === 'label' ? (
        <SectionLabel text={row.text} />
      ) : row.kind === 'empty' ? (
        <EmptyState
          icon="search"
          object={PAQUETE_OBJECTS.sinResultados.empty}
          title={t('add.noResultsTitle')}
          text={row.text}
          action={{
            title: t('add.createManual'),
            icon: 'create-outline',
            onPress: () => router.push({ pathname: '/custom-food', params: recipeMode ? { mode: 'recipe' } : { meal, date } }),
          }}
        />
      ) : row.kind === 'tip' ? (
        <View style={{ marginTop: spacing.lg }}>
          <InfoNote icon="flame-outline" title={t('add.oilTipTitle')} text={t('add.oilTip')} />
        </View>
      ) : (
        <FoodListRow item={row.item} divider={row.divider} last={row.last} onOpen={open} />
      ),
    [open, t, recipeMode, meal, date],
  );

  const addAnother = () => {
    setQuery('');
    setTab('recent');
    searchRef.current?.focus();
  };
  /** «Listo»: to Hoy on the day of the entries, which offers to undo all of them at once. */
  const finish = () => {
    const session = useAddSession.getState().added;
    if (session.length > 0) {
      const meals = new Set(session.map((f) => f.meal));
      const count = session.length;
      const message =
        meals.size === 1 ? t('add.sessionSaved', { count, meal: t(`meals.${session[0].meal}`) }) : t('add.sessionSavedMixed', { count });
      setUndo({ message, ids: session.map((f) => f.id) });
    }
    const day = session.at(-1)?.date ?? date;
    useAddSession.getState().reset();
    router.dismissTo(todayRoute(day));
  };
  /** «Deshacer» on the confirmation: removes exactly the food just added. */
  const undoLast = async () => {
    if (!lastAdded || undoBusy) return;
    setUndoBusy(true);
    try {
      await undoEntries([lastAdded.id]);
      useAddSession.getState().forget(lastAdded.id);
      touchData();
      AccessibilityInfo.announceForAccessibility(t('add.sessionUndone', { name: lastAdded.name }));
    } catch (error) {
      console.warn('Undo failed', error);
      AccessibilityInfo.announceForAccessibility(t('common.undoFailed'));
    } finally {
      setUndoBusy(false);
    }
  };

  const startPlate = () => {
    usePlateDraft.getState().start(meal, date);
    router.push('/plate');
  };

  const actions: { id: RegistrarIconId; label: string; onPress: () => void }[] = compareWith ? [] : [
    { id: 'registrar-escanear', label: t('add.scan'), onPress: () => router.push({ pathname: '/scan', params: { meal, date, mode: foodMode } }) },
    ...(recipeMode || plateMode
      ? []
      : [
          { id: 'registrar-voz' as const, label: t('add.voice'), onPress: () => router.push({ pathname: '/voice', params: { meal, date } }) },
          { id: 'registrar-foto-ia' as const, label: t('add.photo'), onPress: () => router.push({ pathname: '/photo', params: { meal, date } }) },
          { id: 'registrar-foto-para-despues' as const, label: t('pending.later'), onPress: () => router.push({ pathname: '/pending-photos', params: { meal, date } }) },
        ]),
    ...(recipeMode || plateMode
      ? []
      : [
          { id: 'registrar-arma-tu-plato' as const, label: t('plateBuilder.start'), onPress: startPlate },
          { id: 'registrar-comidas-guardadas' as const, label: t('add.savedMeals'), onPress: () => router.push({ pathname: '/saved-meals', params: { meal, date } }) },
          { id: 'registrar-copiar-dia' as const, label: t('add.copyFromDay'), onPress: () => router.push({ pathname: '/copy-meal', params: { meal, date } }) },
        ]),
    ...(plateMode ? [] : [{ id: 'registrar-crear-alimento' as const, label: t('add.create'), onPress: () => router.push({ pathname: '/custom-food', params: recipeMode ? { mode: 'recipe' } : { meal, date } }) }]),
    ...(recipeMode || plateMode
      ? []
      : [{ id: 'registrar-crear-receta' as const, label: t('add.createRecipe'), onPress: () => router.push({ pathname: '/recipe', params: { meal, date } }) }]),
  ];

  // Scan, photo and voice as tiles (board 2) with their 3D objects; everything else as chips under them.
  const TILE_IDS = ['registrar-escanear', 'registrar-foto-ia', 'registrar-voz'] as const satisfies readonly RegistrarArtId[];
  const tiles = TILE_IDS.map((id) => actions.find((a) => a.id === id))
    .filter((a): a is (typeof actions)[number] => !!a)
    .map((a) => ({ label: a.label, onPress: a.onPress, art: REGISTRAR_ART[a.id as RegistrarArtId] }));
  const more = actions.filter((a) => !(TILE_IDS as readonly string[]).includes(a.id));
  // Narrow phones (ChatGPT, sala 28 Nov 12:30): «Arma tu plato» gets a whole row of its own, the rest stays in the lane.
  const plateAction = width < NARROW_MAX ? more.find((a) => a.id === 'registrar-arma-tu-plato') : undefined;
  const lane = plateAction ? more.filter((a) => a !== plateAction) : more;
  const crearObj = crearChipObjects(light);
  const chipObject = (id: RegistrarIconId): ImageSourcePropType | undefined =>
    id === 'registrar-crear-alimento' ? crearObj.alimento : id === 'registrar-crear-receta' ? crearObj.receta : CHIP_OBJECT[id];
  const chip = (a: (typeof actions)[number], full = false, grid = false) => (
    <Pressable
      key={a.label}
      onPress={a.onPress}
      accessibilityRole="button"
      style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: full ? 'center' : undefined,
        gap: full ? 10 : 6,
        ...(grid ? { flexGrow: 1, flexBasis: stackChips ? '100%' : CHIP_BASIS, minWidth: 0 } : null),
        minHeight: 48,
        ...(grid ? { paddingVertical: spacing.xs } : null),
        paddingHorizontal: spacing.lg,
        borderRadius: radius.md,
        backgroundColor: c.primarySoft,
        // Visible keyboard focus on the web; the transparent border keeps the size the same without it.
        borderWidth: 2,
        borderColor: focused ? c.primary : 'transparent',
        ...relief('neutral', pressed, light),
      })}
    >
      {full ? (
        // The full-width «Arma tu plato» row carries its 3D object; as a lane chip it is the glyph.
        <ScreenImage resizeMethod="resize" source={PAQUETE_OBJECTS.plato.row} style={{ width: REGISTRAR_ROW_ART, height: REGISTRAR_ROW_ART }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
      ) : chipObject(a.id) ? (
        <DecorImage source={chipObject(a.id)!} size={44} />
      ) : (
        <RegistrarGlyph id={a.id as RegistrarGlyphId} size={REGISTRAR_GLYPH} />
      )}
      <Text style={{ flexShrink: 1, color: c.primary, fontWeight: '600', fontSize: typeSize('label') }}>{a.label}</Text>
    </Pressable>
  );

  const empty =
    shown === 'favorites' ? (
      <EmptyState icon="heart-outline" object={HIGGSFIELD_EMPTY.favorites} text={t('add.emptyFavorites')} />
    ) : shown === 'mine' ? (
      <EmptyState icon="create-outline" object={HIGGSFIELD_EMPTY.createFood} text={t('add.emptyMine')} />
    ) : (
      <EmptyState icon="time-outline" object={PAQUETE_OBJECTS.busquedaVacia.empty} text={t('add.emptyRecent')} />
    );

  const listHeader = (
    // One stable root, so what is inside keeps its state when a search starts or ends.
    <View testID="add-list-header">
      {/* The old fixed header: the same 760 cap and side padding (spacing.lg + 4) as before, now inside the list's padding. */}
      <View style={{ gap: spacing.md, paddingHorizontal: 4, paddingBottom: spacing.sm, width: '100%', maxWidth: 760 - 2 * spacing.lg, alignSelf: 'center' }}>
        {/* The editorial title (serif), as on the other sub-screens. */}
        <EdSubTitle
          eyebrow={recipeMode ? undefined : compareWith ? t('compareFoods.eyebrow') : plateMode ? t('plateBuilder.eyebrow') : t('diary.logFood')}
          title={recipeMode ? t('add.titleRecipe') : compareWith ? t('compareFoods.pickSecond') : plateMode ? t('plateBuilder.addTitle') : t('add.titleLog', { meal: t(`meals.${meal}`) })}
          subtitle={diaryMode || plateMode ? forDay(date) : undefined}
        />
        {diaryMode && <DayTotalLine date={date} />}
        {pendingUri ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <ScreenImage resizeMethod="resize"
              source={{ uri: pendingUri }}
              style={{ width: 88, height: 66, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}
              resizeMode="cover"
              accessible
              accessibilityLabel={t('pending.yourPhoto')}
            />
            <Small style={{ flex: 1 }}>{t('pending.logHint')}</Small>
          </View>
        ) : null}
        {diaryMode && (
          <Segmented<MealType> value={meal} onChange={setMeal} snug options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
        )}
        {/* The confirmation: the search stays pinned above it, high on the screen (above the keyboard) for the next food. */}
        {lastAdded && !searching ? (
          <View
            style={{ gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.edCard, borderWidth: 1, borderColor: c.edBorder }}
          >
            <View accessible accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Ionicons name="checkmark-circle" size={24} color={c.success} accessibilityElementsHidden importantForAccessibility="no" />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: c.text, ...type.bodyStrong }}>{t('food.addedTo', { portion: lastAdded.portion, name: lastAdded.name, meal: t(`meals.${lastAdded.meal}`) })}</Text>
                {forDay(lastAdded.date) ? <Small>{forDay(lastAdded.date)}</Small> : null}
                {added.length > 1 && <Small>{t('add.sessionCount', { count: added.length })}</Small>}
              </View>
              <Pressable
                onPress={undoLast}
                disabled={undoBusy}
                accessibilityRole="button"
                accessibilityLabel={t('common.undo')}
                accessibilityState={{ disabled: undoBusy, busy: undoBusy }}
                style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xs }}
              >
                <Text style={{ color: c.primary, ...type.bodyStrong, textDecorationLine: 'underline' }}>{t('common.undo')}</Text>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button
                title={t('add.addAnother', { meal: t(`meals.${meal}`) })}
                accessibilityLabel={t('add.addAnotherA11y', { meal: t(`meals.${meal}`) })}
                icon="add"
                variant="secondary"
                onPress={addAnother}
                style={{ flexGrow: 1, flexBasis: 150 }}
              />
              <Button title={t('add.sessionDone')} accessibilityLabel={t('add.sessionDoneA11y')} icon="checkmark" onPress={finish} style={{ flexGrow: 1, flexBasis: 96 }} />
            </View>
          </View>
        ) : null}
        <QuickTiles quick={tiles} />
        {/* While searching, the shortcuts give way to the results (the three tiles stay). */}
        {plateAction && !searching ? chip(plateAction, true) : null}
        {lane.length > 0 && !searching && (
          // All the chips are visible, in as many rows as they need (no sliding lane that cuts «Comidas guardadas»); a label that does
          // not fit on one line breaks between words, and with enlarged text each chip takes a whole row, so no word is ever split.
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>{lane.map((a) => chip(a, false, true))}</View>
        )}
        {!searching && (
          <Segmented<Tab>
            value={tab === 'search' ? 'recent' : tab}
            onChange={setTab}
            snug
            iconSize={FAVORITES_GLYPH}
            options={[
              { value: 'recent', label: t('add.tabs.recent') },
              { value: 'favorites', label: t('add.tabs.favorites'), iconNode: <RegistrarGlyph id="registrar-favoritos" size={FAVORITES_GLYPH} /> },
              { value: 'mine', label: t('add.tabs.mine') },
            ]}
          />
        )}
      </View>
      {
        searching && comboHits.length > 0 ? (
          <View style={{ paddingBottom: spacing.lg }}>
            <OneTapRow meal={meal} date={date} only={comboHits} />
          </View>
        ) : !searching && (oneTap || listError) ? (
          <>
            {/* Point 80: the one-tap combos, under the tabs. */}
            {oneTap && (
              <View style={{ paddingBottom: spacing.lg }}>
                <OneTapRow meal={meal} date={date} />
              </View>
            )}
            {listError && (
              <View style={{ paddingBottom: spacing.lg }}>
                <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void loadLists()} />
              </View>
            )}
          </>
        ) : null
      }
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground, paddingTop: insets.top }}>
      {/* The editorial back bar with the brand (no navigation header above it), fixed with the search. */}
      <TopInsetCover color={c.edBackground} />
      <EdBackBar />
      {/* QA encargo 45 (P1): only the search stays pinned. Everything else scrolls with the list (ListHeaderComponent),
          so the whole screen can be scrolled at every text size on a small phone; the search stays high, above the keyboard. */}
      <View style={{ paddingHorizontal: spacing.lg + 4, paddingTop: spacing.md, paddingBottom: spacing.sm, width: '100%', maxWidth: 760, alignSelf: 'center' }}>
        <Field
          ref={searchRef}
          autoFocus={params.focus === '1' && !params.q}
          value={query}
          onChangeText={(q) => {
            setQuery(q);
            if (q.trim().length >= 2) setTab('search');
          }}
          placeholder={t('add.searchPlaceholder')}
          returnKeyType="search"
          autoCorrect={false}
          onSubmitEditing={() => searching && searchOnline()}
          accessibilityLabel={t('add.searchPlaceholder')}
          iconNode={<DecorImage source={PAQUETE_OBJECTS.buscar.row} size={30} />}
          right={
            query ? (
              <IconButton
                icon="close-circle"
                size={22}
                color={c.textMuted}
                label={t('add.clearSearch')}
                onPress={() => {
                  setQuery('');
                  setTab('recent');
                }}
              />
            ) : null
          }
        />
      </View>

      <ListScreen
        ref={listRef}
        data={rows}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentStyle={{ paddingTop: 0 }}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={searching || listError ? null : empty}
        ListFooterComponent={
          searching ? (
            <>
              {onlineItems ? (
                onlineItems.length === 0 && <Small>{t('add.noOnlineResults')}</Small>
              ) : onlineLoading ? (
                <ActivityIndicator color={c.primary} style={{ marginVertical: spacing.lg }} />
              ) : (
                <Pressable
                  onPress={searchOnline}
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.sm,
                    minHeight: 48,
                    paddingVertical: spacing.md,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <Ionicons name="globe-outline" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
                  <Text style={{ color: c.primary, fontWeight: '600', ...type.body, flex: 1 }}>
                    {t('add.searchOnline', { query: trimmed })}
                  </Text>
                </Pressable>
              )}
              {onlineError && <ErrorNote text={t(`add.offError.${onlineError}`)} retryLabel={t('common.retry')} onRetry={searchOnline} />}
            </>
          ) : trimmed.length === 1 ? (
            <Small>{t('add.typeToSearch')}</Small>
          ) : null
        }
      />
    </View>
  );
}

/** One result; the results of a section sit together in one white card (as on board 2). */
const FoodListRow = memo(function FoodListRow({ item, divider, last, onOpen }: { item: FoodItem; divider: boolean; last: boolean; onOpen: (item: FoodItem) => void }) {
  const c = useColors();
  const r = radius.xl;
  return (
    <View
      style={{
        backgroundColor: c.surface,
        paddingHorizontal: spacing.md,
        borderColor: c.border,
        borderLeftWidth: StyleSheet.hairlineWidth,
        borderRightWidth: StyleSheet.hairlineWidth,
        borderTopWidth: divider ? 0 : StyleSheet.hairlineWidth,
        borderBottomWidth: last ? StyleSheet.hairlineWidth : 0,
        borderTopLeftRadius: divider ? 0 : r,
        borderTopRightRadius: divider ? 0 : r,
        borderBottomLeftRadius: last ? r : 0,
        borderBottomRightRadius: last ? r : 0,
      }}
    >
      {divider && <Divider />}
      <FoodRow item={item} onPress={() => onOpen(item)} />
    </View>
  );
});

/**
 * L2-03: what the chosen day already holds, «Llevas X kcal · te quedan Y», so the next food is chosen knowing the day. It lives
 * in the list's header (it scrolls with everything else, never pinned), is re-read after every add or «Deshacer», and is not
 * drawn at all with «Ocultar números».
 */
function DayTotalLine({ date }: { date: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const hideNumbers = useApp((s) => s.hideNumbers);
  const goalKcal = useApp((s) => s.goals?.kcal ?? null);
  const dataVersion = useApp((s) => s.dataVersion);
  const addedCount = useAddSession((s) => s.added.length);
  const nonce = useAddSession((s) => s.nonce);
  const [kcal, setKcal] = useState<number | null>(null);
  const read = useCallback(() => {
    let alive = true;
    // Through a promise, so a read that throws at once leaves the line out instead of breaking the screen.
    Promise.resolve()
      .then(() => getEntriesForDate(date))
      .then((entries) => alive && setKcal(entries.reduce((sum, e) => sum + (Number.isFinite(e.kcal) ? e.kcal : 0), 0)))
      .catch(() => alive && setKcal(null));
    return () => {
      alive = false;
    };
  }, [date]);
  useFocusEffect(read);
  // Re-read when something was added or undone (the values themselves are not used).
  useEffect(read, [read, dataVersion, addedCount, nonce]);
  if (hideNumbers || kcal === null) return null;
  const locale = currentLocale();
  const eaten = t('add.dayTotal', { kcal: formatNumber(Math.round(kcal), locale) });
  const rest = goalKcal && goalKcal > 0 ? remainingOf(goalKcal, kcal) : null;
  const text = rest
    ? `${eaten} · ${t(rest.kind === 'left' ? 'add.dayLeft' : 'add.dayAbove', { kcal: formatNumber(rest.amount, locale) })}`
    : eaten;
  return (
    <Text testID="add-day-total" style={{ color: c.textMuted, ...type.bodySmall }}>
      {text}
    </Text>
  );
}

/** Point 80: one-tap combos and «Repetir ayer» (log mode only). One insert, one Undo on Today. */
function OneTapRow({ meal, date, only }: { meal: MealType; date: string; /** Point 79: just these combos (a search), without «Repetir ayer». */ only?: readonly FoodCombo[] }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const setUndo = useApp((s) => s.setUndo);
  const touchData = useApp((s) => s.touchData);
  const hideNumbers = useApp((s) => s.hideNumbers);
  const yesterday = addDays(date, -1);
  /** How many foods yesterday's same meal has (0: nothing to repeat, so no chip). */
  const [yesterdayCount, setYesterdayCount] = useState(0);
  const oneTapBusy = useRef(false);
  const [oneTapBusyId, setOneTapBusyId] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      // Through a promise, so a read that throws at once still leaves the row (without the chip).
      Promise.resolve()
        .then(() => getEntriesForDate(yesterday))
        .then((entries) => alive && setYesterdayCount(entries.filter((e) => e.meal === meal).length))
        .catch(() => alive && setYesterdayCount(0));
      return () => {
        alive = false;
      };
    }, [yesterday, meal]),
  );
  const runOneTap = async (id: string, action: () => Promise<{ ids: number[]; message: string }>) => {
    if (oneTapBusy.current) return;
    oneTapBusy.current = true;
    setOneTapBusyId(id);
    try {
      const { ids, message } = await action();
      if (ids.length === 0) return;
      touchData();
      // Foods already added in this visit («Añadir otro») go into the same Undo on Today, so leaving with a combo loses none.
      const session = useAddSession.getState().added;
      const all = [...session.map((f) => f.id), ...ids];
      setUndo({ message: session.length > 0 ? t('add.sessionSavedMixed', { count: all.length }) : message, ids: all });
      useAddSession.getState().reset();
      router.dismissTo(todayRoute(date));
    } catch (error) {
      console.warn('One-tap logging failed', error);
    } finally {
      oneTapBusy.current = false;
      setOneTapBusyId(null);
    }
  };
  const logCombo = (combo: FoodCombo) =>
    runOneTap(combo.id, async () => {
      const ids = await addEntries(comboEntries(combo, { date, meal }, locale));
      return { ids, message: t('add.comboDone', { name: combo.name[locale], count: ids.length, meal: t(`meals.${meal}`) }) };
    });
  const repeatYesterday = () =>
    runOneTap('yesterday', async () => {
      const ids = await copyMeal({ date: yesterday, meal }, { date, meal });
      return { ids, message: t('copyMeal.done', { count: ids.length, meal: t(`meals.${meal}`) }) };
    });
  const combos = useMemo(() => only ?? combosForMeal(meal, FOOD_COMBOS), [meal, only]);

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={{ color: c.textMuted, ...type.label }}>{t('add.combos')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingVertical: 2 }}>
        {yesterdayCount > 0 && !only && (
          <OneTapChip
            icon="refresh-outline"
            title={t('add.repeatYesterday')}
            label={t('add.repeatYesterdayA11y', { count: yesterdayCount, meal: t(`meals.${meal}`) })}
            busy={oneTapBusyId === 'yesterday'}
            disabled={oneTapBusyId !== null}
            onPress={repeatYesterday}
          />
        )}
        {combos.map((combo) => (
          <OneTapChip
            key={combo.id}
            icon="restaurant-outline"
            title={combo.name[locale]}
            detail={hideNumbers ? undefined : t('add.comboKcal', { kcal: formatNumber(comboTotals(combo).kcal, locale) })}
            label={t('add.comboA11y', {
              name: combo.name[locale],
              foods: comboEntries(combo, { date, meal }, locale).map((e) => e.name).join(', '),
              meal: t(`meals.${meal}`),
            })}
            busy={oneTapBusyId === combo.id}
            disabled={oneTapBusyId !== null}
            onPress={() => void logCombo(combo)}
          />
        ))}
      </ScrollView>
      <Small>{t('add.combosHint')}</Small>
    </View>
  );
}

/** One chip of the «Combos» row: logs at once (the Today screen offers to undo it). */
function OneTapChip({ icon, title, detail, label, busy, disabled, onPress }: {
  icon: 'refresh-outline' | 'restaurant-outline';
  title: string;
  detail?: string;
  label: string;
  busy: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: 48,
        maxWidth: 260,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: c.border,
        backgroundColor: c.surface,
        opacity: pressed || (disabled && !busy) ? 0.6 : 1,
      })}
    >
      {busy ? (
        <ActivityIndicator size="small" color={c.primary} />
      ) : (
        <Ionicons name={icon} size={18} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
      )}
      <View style={{ flexShrink: 1 }}>
        <Text numberOfLines={2} style={{ color: c.text, ...type.label }}>{title}</Text>
        {detail ? <Text style={{ color: c.textMuted, ...type.bodySmall }}>{detail}</Text> : null}
      </View>
    </Pressable>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    // A section of the results («Recientes», «En internet»…): the bold heading in the heading color (owner, 8 Dec 2026).
    <View style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
      <SectionTitle>{text}</SectionTitle>
    </View>
  );
}
