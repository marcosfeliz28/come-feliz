# Come Feliz — paquete 02-macros-a: Macros: cálculo nutricional, buscador, combos y franjas

Candidato: `wt/cand18` (65185ba7). Parte 1 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/add.tsx
- src/app/compare.tsx
- src/app/copy-meal.tsx
- src/app/custom-food.tsx
- src/app/food.tsx
- src/app/macros.tsx
- src/app/meal.tsx
- src/app/my-foods.tsx
- src/app/photo.tsx
- src/app/plate.tsx
- src/app/protein-split.tsx
- src/app/recipe.tsx
- src/app/save-meal.tsx
- src/app/saved-meals.tsx
- src/app/scan.tsx
- src/app/voice.tsx
- src/app/what-to-eat.tsx
- src/components/CompareCard.tsx
- src/components/FoodArt.tsx
- src/components/FoodLight.tsx
- src/components/FoodRow.tsx
- src/components/LeafArt.tsx
- src/components/MicrosCard.tsx
- src/components/PlateCard.tsx
- src/components/PortionControl.tsx
- src/components/foodArtXml.ts
- src/components/foodPhotos.ts
- src/components/foodPhotosByFood.ts
- src/components/macros/MacrosAdvanced.tsx
- src/components/macros/MacrosAreaNav.tsx

---

### FILE: src/app/add.tsx (commit b65175b3)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { AccessibilityInfo, ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ImageSourcePropType, type ListRenderItemInfo, type TextInput as RNTextInput } from 'react-native';
  6| import { RegistrarGlyph, type RegistrarGlyphId } from '../components/RegistrarGlyph';
  7| import { Text } from '../components/typography';
  8| 
  9| import { FoodRow } from '../components/FoodRow';
 10| import { ListScreen } from '../components/ListScreen';
 11| import { QuickTiles } from '../components/today';
 12| import { HIGGSFIELD_EMPTY, TANDA3_OBJECTS } from '../components/approvedObjects';
 13| import { PAQUETE_OBJECTS, crearChipObjects } from '../components/paqueteUnico';
 14| import { Button, DecorImage, Divider, EmptyState, ErrorNote, Field, IconButton, InfoNote, PageHeader, Segmented, Small, useTextScale } from '../components/ui';
 15| import { LOCAL_FOODS } from '../data/foods-latam';
 16| import { FOOD_COMBOS, type FoodCombo } from '../data/foodCombos';
 17| import { addEntries, copyMeal, getEntriesForDate, getRecentEntries, listCustomFoods, listRecipes, undoEntries } from '../db/repo';
 18| import { currentLocale } from '../i18n';
 19| import { comboEntries, combosForMeal, combosMatching, comboTotals } from '../lib/combos';
 20| import { addDays, dateParam, todayKey } from '../lib/dates';
 21| import { formatNumber, formatTargetDay } from '../lib/format';
 22| import { customFoodToItem, entryToItem, listFavoriteFoods, recipeToItem, rememberFood } from '../lib/foods';
 23| import { genericDb, searchGenericFoods, withoutShownNames } from '../lib/genericFoods';
 24| import { isMealType, suggestedMeal } from '../lib/meals';
 25| import { todayRoute } from '../lib/diaryNavigation';
 26| import { remainingOf } from '../lib/tuDia';
 27| import { shouldStackQuickTiles } from '../lib/hoyLayout';
 28| import { relief } from '../lib/relief';
 29| import { REGISTRAR_ART, REGISTRAR_GLYPH, REGISTRAR_ROW_ART, type RegistrarArtId, type RegistrarIconId } from '../lib/registrarIcons';
 30| import { pendingPhotoUri } from '../lib/pendingPhotos';
 31| import { searchProducts } from '../lib/openfoodfacts';
 32| import { searchItems, searchLocalFoods } from '../lib/search';
 33| import { MEAL_TYPES, type FoodItem, type MealType } from '../lib/types';
 34| import { useAddSession } from '../store/addSession';
 35| import { useApp } from '../store/app';
 36| import { usePlateDraft } from '../store/plateDraft';
 37| import { font, radius, spacing, type, typeSize, useColors, useIsLight } from '../theme';
 38| import { ScreenImage } from '../components/ScreenImage';
 39| 
 40| type Tab = 'search' | 'recent' | 'favorites' | 'mine';
 41| 
 42| // Search sections are flattened into one list so every row is virtualized, whatever its section.
 43| type Row =
 44|   | { kind: 'label'; key: string; text: string }
 45|   | { kind: 'empty'; key: string; text: string }
 46|   | { kind: 'tip'; key: string }
 47|   | { kind: 'food'; key: string; item: FoodItem; divider: boolean; last: boolean };
 48| 
 49| const keyExtractor = (row: Row) => row.key;
 50| 
 51| const foodRows = (section: string, items: FoodItem[]): Row[] =>
 52|   items.map((item, i) => ({ kind: 'food', key: `${section}:${item.key}`, item, divider: i > 0, last: i === items.length - 1 }));
 53| 
 54| /** Below this width «Arma tu plato» leaves the chips for a row of its own. */
 55| const NARROW_MAX = 430;
 56| /** Chips that carry a photoreal object (tanda 3, inventory 8 and 9) in place of the line glyph. */
 57| const CHIP_OBJECT: Partial<Record<RegistrarIconId, ImageSourcePropType>> = {
 58|   'registrar-foto-para-despues': TANDA3_OBJECTS.inv08.row,
 59|   'registrar-comidas-guardadas': TANDA3_OBJECTS.inv09.row,
 60|   // P-PAQUETE-UNICO F 60-64 (ChatGPT, 30 Nov 2026).
 61|   'registrar-arma-tu-plato': PAQUETE_OBJECTS.plato.row,
 62|   'registrar-copiar-dia': PAQUETE_OBJECTS.copiarDia.row,
 63|   // 'registrar-crear-alimento' and 'registrar-crear-receta' come from `crearChipObjects(light)` (contraste V2, one variant each).
 64| };
 65| /** Least width of a chip before the next one goes to the next row (two per row at 390 dp). */
 66| const CHIP_BASIS = 150;
 67| /** The Favoritos tab's glyph: the smallest of the approved range, so the three tabs still share a row at 320. */
 68| const FAVORITES_GLYPH = 20;
 69| 
 70| export default function AddScreen() {
 71|   const { t } = useTranslation();
 72|   const c = useColors();
 73|   const light = useIsLight();
 74|   const { width } = useWindowDimensions();
 75|   const stackChips = shouldStackQuickTiles(useTextScale());
 76|   const locale = currentLocale();
 77|   // `photo`: a photo saved to log later (improvement 28), shown as a reminder of what was eaten.
 78|   // `pending`: the id of a photo saved to log later; its file is looked up on this phone (never taken from the link).
 79|   // `focus=1`: the cursor starts in the search (from «Registrar comida»), so the first food is one tap away.
 80|   const params = useLocalSearchParams<{ meal?: string; date?: string; mode?: string; q?: string; pending?: string; a?: string; focus?: string }>();
 81|   const [pendingUri, setPendingUri] = useState<string | null>(null);
 82|   useEffect(() => {
 83|     if (!params.pending) return;
 84|     let alive = true;
 85|     pendingPhotoUri(params.pending).then((uri) => {
 86|       if (alive) setPendingUri(uri);
 87|     });
 88|     return () => {
 89|       alive = false;
 90|     };
 91|   }, [params.pending]);
 92|   // The meal can be changed here (point 77): by default the one asked for, or the one of this time of day.
 93|   const [meal, setMeal] = useState<MealType>(() => (isMealType(params.meal) ? params.meal : suggestedMeal()));
 94|   const date = dateParam(params.date);
 95|   /** Logging for another day than today (L2-01): the header and the confirmation say which one. */
 96|   const forDay = (key: string) => (key === todayKey() ? undefined : t('add.forDay', { day: formatTargetDay(key, currentLocale()) }));
 97|   const recipeMode = params.mode === 'recipe';
 98|   /** «Arma tu plato»: foods go to the plate being put together (src/app/plate.tsx), not to the diary. */
 99|   const plateMode = params.mode === 'plate';
100|   const foodMode = recipeMode ? 'recipe' : plateMode ? 'plate' : 'log';
101|   /** «Comparar»: picking a food opens the comparison with food `a` (src/app/compare.tsx). */
102|   const compareWith = params.mode === 'compare' && params.a ? params.a : null;
103|   /** Logging to the diary: the meal can be chosen and, after «Agregar», the search stays open for the next food (point 70). */
104|   const diaryMode = foodMode === 'log' && !compareWith;
105| 
106|   // A search can arrive already typed (from «¿Qué como ahora?»: "search it in all foods").
107|   const [query, setQuery] = useState(params.q ?? '');
108|   const [tab, setTab] = useState<Tab>((params.q ?? '').trim().length >= 2 ? 'search' : 'recent');
109|   const searchRef = useRef<RNTextInput>(null);
110|   const listRef = useRef<FlatList<Row>>(null);
111|   const touchData = useApp((s) => s.touchData);
112|   const setUndo = useApp((s) => s.setUndo);
113|   const added = useAddSession((s) => s.added);
114|   const lastAdded = diaryMode ? added[added.length - 1] ?? null : null;
115|   const [undoBusy, setUndoBusy] = useState(false);
116|   // A food was just saved from this search: clear it, keep the meal it went to, and put the cursor back in the search so the
117|   // next food is typed straight away (no tap on «Añadir otro» needed).
118|   useEffect(() => {
119|     // Only the diary search owns the visit: a compare or recipe search opened on top must not touch it.
120|     if (!diaryMode) return;
121|     let timer: ReturnType<typeof setTimeout> | undefined;
122|     const unsubscribe = useAddSession.subscribe((state, prev) => {
123|       const last = state.added.at(-1);
124|       if (state.nonce === prev.nonce || !last) return;
125|       setMeal(last.meal);
126|       setQuery('');
127|       setTab('recent');
128|       // The confirmation (with «Deshacer») scrolls with the list now: back to the top so it can be seen.
129|       listRef.current?.scrollToOffset({ offset: 0, animated: false });
130|       clearTimeout(timer);
131|       timer = setTimeout(() => searchRef.current?.focus(), 350);
132|     });
133|     return () => {
134|       unsubscribe();
135|       clearTimeout(timer);
136|     };
137|   }, [diaryMode]);
138|   // The visit ends with this screen: what was added stays in the diary, only the confirmation goes.
139|   useEffect(() => (diaryMode ? () => useAddSession.getState().reset() : undefined), [diaryMode]);
140| 
141|   const [recent, setRecent] = useState<FoodItem[]>([]);
142|   const [favorites, setFavorites] = useState<FoodItem[]>([]);
143|   const [mine, setMine] = useState<FoodItem[]>([]);
144|   const [online, setOnline] = useState<{ query: string; items: FoodItem[] } | null>(null);
145|   const [generic, setGeneric] = useState<{ query: string; items: FoodItem[] } | null>(null);
146|   const [onlineLoading, setOnlineLoading] = useState(false);
147|   const [onlineError, setOnlineError] = useState(false);
148|   const abortRef = useRef<AbortController | null>(null);
149| 
150|   const servingLabel = t('food.servingLabel');
151| 
152|   /** Point 80: one-tap combos and «Repetir ayer» belong to the same diary visit as «Añadir otro». */
153|   const oneTap = diaryMode;
154| 
155|   /** One of the lists (recent, favorites, mine) could not be read: say so instead of «nothing yet», and offer to try again. */
156|   const [listError, setListError] = useState(false);
157|   const aliveLists = useRef(false);
158|   const loadLists = useCallback(async () => {
159|     // Each list on its own: if one fails (e.g. the bundled food list can't be opened for a favorite),
160|     // the others still show.
161|     const settled = await Promise.allSettled([getRecentEntries(), listFavoriteFoods(locale, servingLabel), listCustomFoods(), listRecipes()]);
162|     if (!aliveLists.current) return;
163|     settled.forEach((r) => r.status === 'rejected' && console.warn('List unavailable', r.reason));
164|     setListError(settled.some((r) => r.status === 'rejected'));
165|     // A list that failed keeps what it showed before: a failed read is never turned into an empty list.
166|     if (settled[0].status === 'fulfilled') {
167|       setRecent(settled[0].value.filter((e) => !recipeMode || !e.foodKey.startsWith('recipe:')).map(entryToItem));
168|     }
169|     if (settled[1].status === 'fulfilled') setFavorites(settled[1].value.filter((f) => !recipeMode || f.source !== 'recipe'));
170|     const [, , customs, recipes] = settled;
171|     if (customs.status === 'fulfilled' && recipes.status === 'fulfilled') {
172|       setMine([
173|         ...customs.value.map(customFoodToItem),
174|         ...(recipeMode ? [] : recipes.value.filter((r) => r.items.length > 0).map((r) => recipeToItem(r, servingLabel))),
175|       ]);
176|     }
177|   }, [locale, servingLabel, recipeMode]);
178|   useFocusEffect(
179|     useCallback(() => {
180|       aliveLists.current = true;
181|       void loadLists();
182|       return () => {
183|         aliveLists.current = false;
184|       };
185|     }, [loadLists]),
186|   );
187| 
188|   useEffect(() => () => abortRef.current?.abort(), []);
189| 
190|   const trimmed = query.trim();
191|   const searching = trimmed.length >= 2;
192| 
193|   const localResults = useMemo(() => (searching ? searchLocalFoods(LOCAL_FOODS, trimmed, locale) : []), [searching, trimmed, locale]);
194| 
195|   // Generic foods (USDA, offline): a short pause after typing, then one query.
196|   useEffect(() => {
197|     if (!searching) return;
198|     let cancelled = false;
199|     const timer = setTimeout(() => {
200|       genericDb()
201|         .then((db) => searchGenericFoods(db, trimmed, locale))
202|         .then((items) => {
203|           if (!cancelled) setGeneric({ query: trimmed, items });
204|         })
205|         .catch((error) => console.warn('Generic foods unavailable', error));
206|     }, 150);
207|     return () => {
208|       cancelled = true;
209|       clearTimeout(timer);
210|     };
211|   }, [searching, trimmed, locale]);
212|   const genericItems = useMemo(
213|     () => (generic?.query === trimmed ? withoutShownNames(generic.items, localResults) : []),
214|     [generic, trimmed, localResults],
215|   );
216|   const mineResults = useMemo(() => (searching ? searchItems(mine, trimmed) : []), [searching, trimmed, mine]);
217|   // Point 79: a search for a combo («bandera») shows that combo above the results (log mode only, where combos can be logged).
218|   const comboHits = useMemo(() => (searching && oneTap ? combosMatching(trimmed) : []), [searching, oneTap, trimmed]);
219| 
220|   const searchOnline = async () => {
221|     abortRef.current?.abort();
222|     const controller = new AbortController();
223|     abortRef.current = controller;
224|     setOnlineLoading(true);
225|     setOnlineError(false);
226|     try {
227|       const items = await searchProducts(trimmed, locale, servingLabel, controller.signal);
228|       setOnline({ query: trimmed, items });
229|     } catch {
230|       if (!controller.signal.aborted) setOnlineError(true);
231|     } finally {
232|       if (!controller.signal.aborted) setOnlineLoading(false);
233|     }
234|   };
235| 
236|   const open = useCallback(
237|     (item: FoodItem) => {
238|       if (compareWith) {
239|         router.replace({ pathname: '/compare', params: { a: compareWith, b: item.key } });
240|         return;
241|       }
242|       rememberFood(item);
243|       router.push({ pathname: '/food', params: { key: item.key, meal, date, mode: foodMode, ...(diaryMode ? { from: 'add' } : null) } });
244|     },
245|     [meal, date, foodMode, compareWith, diaryMode],
246|   );
247| 
248|   const onlineItems = online?.query === trimmed ? online.items : null;
249|   const shown = tab === 'favorites' || tab === 'mine' ? tab : 'recent';
250| 
251|   const rows = useMemo<Row[]>(() => {
252|     if (!searching) return foodRows(shown, shown === 'favorites' ? favorites : shown === 'mine' ? mine : recent);
253|     const out: Row[] = [];
254|     if (mineResults.length > 0) out.push({ kind: 'label', key: 'label:mine', text: t('add.myResults') }, ...foodRows('mine', mineResults));
255|     if (localResults.length > 0) out.push({ kind: 'label', key: 'label:local', text: t('add.localResults') }, ...foodRows('local', localResults));
256|     if (genericItems.length > 0) out.push({ kind: 'label', key: 'label:generic', text: t('add.genericResults') }, ...foodRows('generic', genericItems));
257|     if (mineResults.length === 0 && localResults.length === 0 && genericItems.length === 0 && !online?.items.length && comboHits.length === 0) {
258|       out.push({ kind: 'empty', key: 'empty', text: t('add.noResults', { query: trimmed }) });
259|     } else {
260|       // How it was cooked changes the calories more than people expect: said once, after the results.
261|       out.push({ kind: 'tip', key: 'tip' });
262|     }
263|     out.push({ kind: 'label', key: 'label:online', text: t('add.onlineResults') }, ...foodRows('online', onlineItems ?? []));
264|     return out;
265|   }, [searching, shown, favorites, mine, recent, mineResults, localResults, genericItems, online, onlineItems, trimmed, t, comboHits.length]);
266| 
267|   const renderItem = useCallback(
268|     ({ item: row }: ListRenderItemInfo<Row>) =>
269|       row.kind === 'label' ? (
270|         <SectionLabel text={row.text} />
271|       ) : row.kind === 'empty' ? (
272|         <EmptyState
273|           icon="search"
274|           object={PAQUETE_OBJECTS.sinResultados.empty}
275|           title={t('add.noResultsTitle')}
276|           text={row.text}
277|           action={{
278|             title: t('add.createManual'),
279|             icon: 'create-outline',
280|             onPress: () => router.push({ pathname: '/custom-food', params: recipeMode ? { mode: 'recipe' } : { meal, date } }),
281|           }}
282|         />
283|       ) : row.kind === 'tip' ? (
284|         <View style={{ marginTop: spacing.lg }}>
285|           <InfoNote icon="flame-outline" title={t('add.oilTipTitle')} text={t('add.oilTip')} />
286|         </View>
287|       ) : (
288|         <FoodListRow item={row.item} divider={row.divider} last={row.last} onOpen={open} />
289|       ),
290|     [open, t, recipeMode, meal, date],
291|   );
292| 
293|   const addAnother = () => {
294|     setQuery('');
295|     setTab('recent');
296|     searchRef.current?.focus();
297|   };
298|   /** «Listo»: to Hoy on the day of the entries, which offers to undo all of them at once. */
299|   const finish = () => {
300|     const session = useAddSession.getState().added;
301|     if (session.length > 0) {
302|       const meals = new Set(session.map((f) => f.meal));
303|       const count = session.length;
304|       const message =
305|         meals.size === 1 ? t('add.sessionSaved', { count, meal: t(`meals.${session[0].meal}`) }) : t('add.sessionSavedMixed', { count });
306|       setUndo({ message, ids: session.map((f) => f.id) });
307|     }
308|     const day = session.at(-1)?.date ?? date;
309|     useAddSession.getState().reset();
310|     router.dismissTo(todayRoute(day));
311|   };
312|   /** «Deshacer» on the confirmation: removes exactly the food just added. */
313|   const undoLast = async () => {
314|     if (!lastAdded || undoBusy) return;
315|     setUndoBusy(true);
316|     try {
317|       await undoEntries([lastAdded.id]);
318|       useAddSession.getState().forget(lastAdded.id);
319|       touchData();
320|       AccessibilityInfo.announceForAccessibility(t('add.sessionUndone', { name: lastAdded.name }));
321|     } catch (error) {
322|       console.warn('Undo failed', error);
323|       AccessibilityInfo.announceForAccessibility(t('common.undoFailed'));
324|     } finally {
325|       setUndoBusy(false);
326|     }
327|   };
328| 
329|   const startPlate = () => {
330|     usePlateDraft.getState().start(meal, date);
331|     router.push('/plate');
332|   };
333| 
334|   const actions: { id: RegistrarIconId; label: string; onPress: () => void }[] = compareWith ? [] : [
335|     { id: 'registrar-escanear', label: t('add.scan'), onPress: () => router.push({ pathname: '/scan', params: { meal, date, mode: foodMode } }) },
336|     ...(recipeMode || plateMode
337|       ? []
338|       : [
339|           { id: 'registrar-voz' as const, label: t('add.voice'), onPress: () => router.push({ pathname: '/voice', params: { meal, date } }) },
340|           { id: 'registrar-foto-ia' as const, label: t('add.photo'), onPress: () => router.push({ pathname: '/photo', params: { meal, date } }) },
341|           { id: 'registrar-foto-para-despues' as const, label: t('pending.later'), onPress: () => router.push({ pathname: '/pending-photos', params: { meal, date } }) },
342|         ]),
343|     ...(recipeMode || plateMode
344|       ? []
345|       : [
346|           { id: 'registrar-arma-tu-plato' as const, label: t('plateBuilder.start'), onPress: startPlate },
347|           { id: 'registrar-comidas-guardadas' as const, label: t('add.savedMeals'), onPress: () => router.push({ pathname: '/saved-meals', params: { meal, date } }) },
348|           { id: 'registrar-copiar-dia' as const, label: t('add.copyFromDay'), onPress: () => router.push({ pathname: '/copy-meal', params: { meal, date } }) },
349|         ]),
350|     ...(plateMode ? [] : [{ id: 'registrar-crear-alimento' as const, label: t('add.create'), onPress: () => router.push({ pathname: '/custom-food', params: recipeMode ? { mode: 'recipe' } : { meal, date } }) }]),
351|     ...(recipeMode || plateMode
352|       ? []
353|       : [{ id: 'registrar-crear-receta' as const, label: t('add.createRecipe'), onPress: () => router.push({ pathname: '/recipe', params: { meal, date } }) }]),
354|   ];
355| 
356|   // Scan, photo and voice as tiles (board 2) with their 3D objects; everything else as chips under them.
357|   const TILE_IDS = ['registrar-escanear', 'registrar-foto-ia', 'registrar-voz'] as const satisfies readonly RegistrarArtId[];
358|   const tiles = TILE_IDS.map((id) => actions.find((a) => a.id === id))
359|     .filter((a): a is (typeof actions)[number] => !!a)
360|     .map((a) => ({ label: a.label, onPress: a.onPress, art: REGISTRAR_ART[a.id as RegistrarArtId] }));
361|   const more = actions.filter((a) => !(TILE_IDS as readonly string[]).includes(a.id));
362|   // Narrow phones (ChatGPT, sala 28 Nov 12:30): «Arma tu plato» gets a whole row of its own, the rest stays in the lane.
363|   const plateAction = width < NARROW_MAX ? more.find((a) => a.id === 'registrar-arma-tu-plato') : undefined;
364|   const lane = plateAction ? more.filter((a) => a !== plateAction) : more;
365|   const crearObj = crearChipObjects(light);
366|   const chipObject = (id: RegistrarIconId): ImageSourcePropType | undefined =>
367|     id === 'registrar-crear-alimento' ? crearObj.alimento : id === 'registrar-crear-receta' ? crearObj.receta : CHIP_OBJECT[id];
368|   const chip = (a: (typeof actions)[number], full = false, grid = false) => (
369|     <Pressable
370|       key={a.label}
371|       onPress={a.onPress}
372|       accessibilityRole="button"
373|       style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => ({
374|         flexDirection: 'row',
375|         alignItems: 'center',
376|         justifyContent: full ? 'center' : undefined,
377|         gap: full ? 10 : 6,
378|         ...(grid ? { flexGrow: 1, flexBasis: stackChips ? '100%' : CHIP_BASIS, minWidth: 0 } : null),
379|         minHeight: 48,
380|         ...(grid ? { paddingVertical: spacing.xs } : null),
381|         paddingHorizontal: spacing.lg,
382|         borderRadius: radius.md,
383|         backgroundColor: c.primarySoft,
384|         // Visible keyboard focus on the web; the transparent border keeps the size the same without it.
385|         borderWidth: 2,
386|         borderColor: focused ? c.primary : 'transparent',
387|         ...relief('neutral', pressed, light),
388|       })}
389|     >
390|       {full ? (
391|         // The full-width «Arma tu plato» row carries its 3D object; as a lane chip it is the glyph.
392|         <ScreenImage resizeMethod="resize" source={PAQUETE_OBJECTS.plato.row} style={{ width: REGISTRAR_ROW_ART, height: REGISTRAR_ROW_ART }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
393|       ) : chipObject(a.id) ? (
394|         <DecorImage source={chipObject(a.id)!} size={44} />
395|       ) : (
396|         <RegistrarGlyph id={a.id as RegistrarGlyphId} size={REGISTRAR_GLYPH} />
397|       )}
398|       <Text style={{ flexShrink: 1, color: c.primary, fontWeight: '600', fontSize: typeSize('label') }}>{a.label}</Text>
399|     </Pressable>
400|   );
401| 
402|   const empty =
403|     shown === 'favorites' ? (
404|       <EmptyState icon="heart-outline" object={HIGGSFIELD_EMPTY.favorites} text={t('add.emptyFavorites')} />
405|     ) : shown === 'mine' ? (
406|       <EmptyState icon="create-outline" object={HIGGSFIELD_EMPTY.createFood} text={t('add.emptyMine')} />
407|     ) : (
408|       <EmptyState icon="time-outline" object={PAQUETE_OBJECTS.busquedaVacia.empty} text={t('add.emptyRecent')} />
409|     );
410| 
411|   const listHeader = (
412|     // One stable root, so what is inside keeps its state when a search starts or ends.
413|     <View testID="add-list-header">
414|       {/* The old fixed header: the same 760 cap and side padding (spacing.lg + 4) as before, now inside the list's padding. */}
415|       <View style={{ gap: spacing.md, paddingHorizontal: 4, paddingBottom: spacing.sm, width: '100%', maxWidth: 760 - 2 * spacing.lg, alignSelf: 'center' }}>
416|         <PageHeader
417|           eyebrow={recipeMode ? undefined : compareWith ? t('compareFoods.eyebrow') : plateMode ? t('plateBuilder.eyebrow') : t('diary.logFood')}
418|           title={recipeMode ? t('add.titleRecipe') : compareWith ? t('compareFoods.pickSecond') : plateMode ? t('plateBuilder.addTitle') : t('add.titleLog', { meal: t(`meals.${meal}`) })}
419|           subtitle={diaryMode || plateMode ? forDay(date) : undefined}
420|         />
421|         {diaryMode && <DayTotalLine date={date} />}
422|         {pendingUri ? (
423|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
424|             <ScreenImage resizeMethod="resize"
425|               source={{ uri: pendingUri }}
426|               style={{ width: 88, height: 66, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}
427|               resizeMode="cover"
428|               accessible
429|               accessibilityLabel={t('pending.yourPhoto')}
430|             />
431|             <Small style={{ flex: 1 }}>{t('pending.logHint')}</Small>
432|           </View>
433|         ) : null}
434|         {diaryMode && (
435|           <Segmented<MealType> value={meal} onChange={setMeal} snug options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
436|         )}
437|         {/* The confirmation: the search stays pinned above it, high on the screen (above the keyboard) for the next food. */}
438|         {lastAdded && !searching ? (
439|           <View
440|             style={{ gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border }}
441|           >
442|             <View accessible accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
443|               <Ionicons name="checkmark-circle" size={24} color={c.success} accessibilityElementsHidden importantForAccessibility="no" />
444|               <View style={{ flex: 1, minWidth: 0 }}>
445|                 <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('food.addedTo', { portion: lastAdded.portion, name: lastAdded.name, meal: t(`meals.${lastAdded.meal}`) })}</Text>
446|                 {forDay(lastAdded.date) ? <Small>{forDay(lastAdded.date)}</Small> : null}
447|                 {added.length > 1 && <Small>{t('add.sessionCount', { count: added.length })}</Small>}
448|               </View>
449|               <Pressable
450|                 onPress={undoLast}
451|                 disabled={undoBusy}
452|                 accessibilityRole="button"
453|                 accessibilityLabel={t('common.undo')}
454|                 accessibilityState={{ disabled: undoBusy, busy: undoBusy }}
455|                 style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xs }}
456|               >
457|                 <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' }}>{t('common.undo')}</Text>
458|               </Pressable>
459|             </View>
460|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
461|               <Button
462|                 title={t('add.addAnother', { meal: t(`meals.${meal}`) })}
463|                 accessibilityLabel={t('add.addAnotherA11y', { meal: t(`meals.${meal}`) })}
464|                 icon="add"
465|                 variant="secondary"
466|                 onPress={addAnother}
467|                 style={{ flexGrow: 1, flexBasis: 150 }}
468|               />
469|               <Button title={t('add.sessionDone')} accessibilityLabel={t('add.sessionDoneA11y')} icon="checkmark" onPress={finish} style={{ flexGrow: 1, flexBasis: 96 }} />
470|             </View>
471|           </View>
472|         ) : null}
473|         <QuickTiles quick={tiles} />
474|         {/* While searching, the shortcuts give way to the results (the three tiles stay). */}
475|         {plateAction && !searching ? chip(plateAction, true) : null}
476|         {lane.length > 0 && !searching && (
477|           // All the chips are visible, in as many rows as they need (no sliding lane that cuts «Comidas guardadas»); a label that does
478|           // not fit on one line breaks between words, and with enlarged text each chip takes a whole row, so no word is ever split.
479|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>{lane.map((a) => chip(a, false, true))}</View>
480|         )}
481|         {!searching && (
482|           <Segmented<Tab>
483|             value={tab === 'search' ? 'recent' : tab}
484|             onChange={setTab}
485|             snug
486|             iconSize={FAVORITES_GLYPH}
487|             options={[
488|               { value: 'recent', label: t('add.tabs.recent') },
489|               { value: 'favorites', label: t('add.tabs.favorites'), iconNode: <RegistrarGlyph id="registrar-favoritos" size={FAVORITES_GLYPH} /> },
490|               { value: 'mine', label: t('add.tabs.mine') },
491|             ]}
492|           />
493|         )}
494|       </View>
495|       {
496|         searching && comboHits.length > 0 ? (
497|           <View style={{ paddingBottom: spacing.lg }}>
498|             <OneTapRow meal={meal} date={date} only={comboHits} />
499|           </View>
500|         ) : !searching && (oneTap || listError) ? (
501|           <>
502|             {/* Point 80: the one-tap combos, under the tabs. */}
503|             {oneTap && (
504|               <View style={{ paddingBottom: spacing.lg }}>
505|                 <OneTapRow meal={meal} date={date} />
506|               </View>
507|             )}
508|             {listError && (
509|               <View style={{ paddingBottom: spacing.lg }}>
510|                 <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void loadLists()} />
511|               </View>
512|             )}
513|           </>
514|         ) : null
515|       }
516|     </View>
517|   );
518| 
519|   return (
520|     <View style={{ flex: 1, backgroundColor: c.background }}>
521|       {/* The bar keeps its title for screen readers and the back button; the page shows it big. */}
522|       <Stack.Screen options={{ title: '' }} />
523|       {/* QA encargo 45 (P1): only the search stays pinned. Everything else scrolls with the list (ListHeaderComponent),
524|           so the whole screen can be scrolled at every text size on a small phone; the search stays high, above the keyboard. */}
525|       <View style={{ paddingHorizontal: spacing.lg + 4, paddingTop: spacing.lg + 4, paddingBottom: spacing.sm, width: '100%', maxWidth: 760, alignSelf: 'center' }}>
526|         <Field
527|           ref={searchRef}
528|           autoFocus={params.focus === '1' && !params.q}
529|           value={query}
530|           onChangeText={(q) => {
531|             setQuery(q);
532|             if (q.trim().length >= 2) setTab('search');
533|           }}
534|           placeholder={t('add.searchPlaceholder')}
535|           returnKeyType="search"
536|           autoCorrect={false}
537|           onSubmitEditing={() => searching && searchOnline()}
538|           accessibilityLabel={t('add.searchPlaceholder')}
539|           iconNode={<DecorImage source={PAQUETE_OBJECTS.buscar.row} size={30} />}
540|           right={
541|             query ? (
542|               <IconButton
543|                 icon="close-circle"
544|                 size={22}
545|                 color={c.textMuted}
546|                 label={t('add.clearSearch')}
547|                 onPress={() => {
548|                   setQuery('');
549|                   setTab('recent');
550|                 }}
551|               />
552|             ) : null
553|           }
554|         />
555|       </View>
556| 
557|       <ListScreen
558|         ref={listRef}
559|         data={rows}
560|         keyExtractor={keyExtractor}
561|         renderItem={renderItem}
562|         contentStyle={{ paddingTop: 0 }}
563|         ListHeaderComponent={listHeader}
564|         ListEmptyComponent={searching || listError ? null : empty}
565|         ListFooterComponent={
566|           searching ? (
567|             <>
568|               {onlineItems ? (
569|                 onlineItems.length === 0 && <Small>{t('add.noOnlineResults')}</Small>
570|               ) : onlineLoading ? (
571|                 <ActivityIndicator color={c.primary} style={{ marginVertical: spacing.lg }} />
572|               ) : (
573|                 <Pressable
574|                   onPress={searchOnline}
575|                   accessibilityRole="button"
576|                   style={({ pressed }) => ({
577|                     flexDirection: 'row',
578|                     alignItems: 'center',
579|                     gap: spacing.sm,
580|                     minHeight: 48,
581|                     paddingVertical: spacing.md,
582|                     opacity: pressed ? 0.6 : 1,
583|                   })}
584|                 >
585|                   <Ionicons name="globe-outline" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
586|                   <Text style={{ color: c.primary, fontWeight: '600', fontSize: font.body, flex: 1 }}>
587|                     {t('add.searchOnline', { query: trimmed })}
588|                   </Text>
589|                 </Pressable>
590|               )}
591|               {onlineError && <ErrorNote text={t('add.networkError')} retryLabel={t('common.retry')} onRetry={searchOnline} />}
592|             </>
593|           ) : trimmed.length === 1 ? (
594|             <Small>{t('add.typeToSearch')}</Small>
595|           ) : null
596|         }
597|       />
598|     </View>
599|   );
600| }
601| 
602| /** One result; the results of a section sit together in one white card (as on board 2). */
603| const FoodListRow = memo(function FoodListRow({ item, divider, last, onOpen }: { item: FoodItem; divider: boolean; last: boolean; onOpen: (item: FoodItem) => void }) {
604|   const c = useColors();
605|   const r = radius.xl;
606|   return (
607|     <View
608|       style={{
609|         backgroundColor: c.surface,
610|         paddingHorizontal: spacing.md,
611|         borderColor: c.border,
612|         borderLeftWidth: StyleSheet.hairlineWidth,
613|         borderRightWidth: StyleSheet.hairlineWidth,
614|         borderTopWidth: divider ? 0 : StyleSheet.hairlineWidth,
615|         borderBottomWidth: last ? StyleSheet.hairlineWidth : 0,
616|         borderTopLeftRadius: divider ? 0 : r,
617|         borderTopRightRadius: divider ? 0 : r,
618|         borderBottomLeftRadius: last ? r : 0,
619|         borderBottomRightRadius: last ? r : 0,
620|       }}
621|     >
622|       {divider && <Divider />}
623|       <FoodRow item={item} onPress={() => onOpen(item)} />
624|     </View>
625|   );
626| });
627| 
628| /**
629|  * L2-03: what the chosen day already holds, «Llevas X kcal · te quedan Y», so the next food is chosen knowing the day. It lives
630|  * in the list's header (it scrolls with everything else, never pinned), is re-read after every add or «Deshacer», and is not
631|  * drawn at all with «Ocultar números».
632|  */
633| function DayTotalLine({ date }: { date: string }) {
634|   const { t } = useTranslation();
635|   const c = useColors();
636|   const hideNumbers = useApp((s) => s.hideNumbers);
637|   const goalKcal = useApp((s) => s.goals?.kcal ?? null);
638|   const dataVersion = useApp((s) => s.dataVersion);
639|   const addedCount = useAddSession((s) => s.added.length);
640|   const nonce = useAddSession((s) => s.nonce);
641|   const [kcal, setKcal] = useState<number | null>(null);
642|   const read = useCallback(() => {
643|     let alive = true;
644|     // Through a promise, so a read that throws at once leaves the line out instead of breaking the screen.
645|     Promise.resolve()
646|       .then(() => getEntriesForDate(date))
647|       .then((entries) => alive && setKcal(entries.reduce((sum, e) => sum + (Number.isFinite(e.kcal) ? e.kcal : 0), 0)))
648|       .catch(() => alive && setKcal(null));
649|     return () => {
650|       alive = false;
651|     };
652|   }, [date]);
653|   useFocusEffect(read);
654|   // Re-read when something was added or undone (the values themselves are not used).
655|   useEffect(read, [read, dataVersion, addedCount, nonce]);
656|   if (hideNumbers || kcal === null) return null;
657|   const locale = currentLocale();
658|   const eaten = t('add.dayTotal', { kcal: formatNumber(Math.round(kcal), locale) });
659|   const rest = goalKcal && goalKcal > 0 ? remainingOf(goalKcal, kcal) : null;
660|   const text = rest
661|     ? `${eaten} · ${t(rest.kind === 'left' ? 'add.dayLeft' : 'add.dayAbove', { kcal: formatNumber(rest.amount, locale) })}`
662|     : eaten;
663|   return (
664|     <Text testID="add-day-total" style={{ color: c.textMuted, ...type.bodySmall }}>
665|       {text}
666|     </Text>
667|   );
668| }
669| 
670| /** Point 80: one-tap combos and «Repetir ayer» (log mode only). One insert, one Undo on Today. */
671| function OneTapRow({ meal, date, only }: { meal: MealType; date: string; /** Point 79: just these combos (a search), without «Repetir ayer». */ only?: readonly FoodCombo[] }) {
672|   const { t } = useTranslation();
673|   const c = useColors();
674|   const locale = currentLocale();
675|   const setUndo = useApp((s) => s.setUndo);
676|   const touchData = useApp((s) => s.touchData);
677|   const hideNumbers = useApp((s) => s.hideNumbers);
678|   const yesterday = addDays(date, -1);
679|   /** How many foods yesterday's same meal has (0: nothing to repeat, so no chip). */
680|   const [yesterdayCount, setYesterdayCount] = useState(0);
681|   const oneTapBusy = useRef(false);
682|   const [oneTapBusyId, setOneTapBusyId] = useState<string | null>(null);
683|   useFocusEffect(
684|     useCallback(() => {
685|       let alive = true;
686|       // Through a promise, so a read that throws at once still leaves the row (without the chip).
687|       Promise.resolve()
688|         .then(() => getEntriesForDate(yesterday))
689|         .then((entries) => alive && setYesterdayCount(entries.filter((e) => e.meal === meal).length))
690|         .catch(() => alive && setYesterdayCount(0));
691|       return () => {
692|         alive = false;
693|       };
694|     }, [yesterday, meal]),
695|   );
696|   const runOneTap = async (id: string, action: () => Promise<{ ids: number[]; message: string }>) => {
697|     if (oneTapBusy.current) return;
698|     oneTapBusy.current = true;
699|     setOneTapBusyId(id);
700|     try {
701|       const { ids, message } = await action();
702|       if (ids.length === 0) return;
703|       touchData();
704|       // Foods already added in this visit («Añadir otro») go into the same Undo on Today, so leaving with a combo loses none.
705|       const session = useAddSession.getState().added;
706|       const all = [...session.map((f) => f.id), ...ids];
707|       setUndo({ message: session.length > 0 ? t('add.sessionSavedMixed', { count: all.length }) : message, ids: all });
708|       useAddSession.getState().reset();
709|       router.dismissTo(todayRoute(date));
710|     } catch (error) {
711|       console.warn('One-tap logging failed', error);
712|     } finally {
713|       oneTapBusy.current = false;
714|       setOneTapBusyId(null);
715|     }
716|   };
717|   const logCombo = (combo: FoodCombo) =>
718|     runOneTap(combo.id, async () => {
719|       const ids = await addEntries(comboEntries(combo, { date, meal }, locale));
720|       return { ids, message: t('add.comboDone', { name: combo.name[locale], count: ids.length, meal: t(`meals.${meal}`) }) };
721|     });
722|   const repeatYesterday = () =>
723|     runOneTap('yesterday', async () => {
724|       const ids = await copyMeal({ date: yesterday, meal }, { date, meal });
725|       return { ids, message: t('copyMeal.done', { count: ids.length, meal: t(`meals.${meal}`) }) };
726|     });
727|   const combos = useMemo(() => only ?? combosForMeal(meal, FOOD_COMBOS), [meal, only]);
728| 
729|   return (
730|     <View style={{ gap: spacing.xs }}>
731|       <Text style={{ color: c.textMuted, ...type.label }}>{t('add.combos')}</Text>
732|       <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingVertical: 2 }}>
733|         {yesterdayCount > 0 && !only && (
734|           <OneTapChip
735|             icon="refresh-outline"
736|             title={t('add.repeatYesterday')}
737|             label={t('add.repeatYesterdayA11y', { count: yesterdayCount, meal: t(`meals.${meal}`) })}
738|             busy={oneTapBusyId === 'yesterday'}
739|             disabled={oneTapBusyId !== null}
740|             onPress={repeatYesterday}
741|           />
742|         )}
743|         {combos.map((combo) => (
744|           <OneTapChip
745|             key={combo.id}
746|             icon="restaurant-outline"
747|             title={combo.name[locale]}
748|             detail={hideNumbers ? undefined : t('add.comboKcal', { kcal: formatNumber(comboTotals(combo).kcal, locale) })}
749|             label={t('add.comboA11y', {
750|               name: combo.name[locale],
751|               foods: comboEntries(combo, { date, meal }, locale).map((e) => e.name).join(', '),
752|               meal: t(`meals.${meal}`),
753|             })}
754|             busy={oneTapBusyId === combo.id}
755|             disabled={oneTapBusyId !== null}
756|             onPress={() => void logCombo(combo)}
757|           />
758|         ))}
759|       </ScrollView>
760|       <Small>{t('add.combosHint')}</Small>
761|     </View>
762|   );
763| }
764| 
765| /** One chip of the «Combos» row: logs at once (the Today screen offers to undo it). */
766| function OneTapChip({ icon, title, detail, label, busy, disabled, onPress }: {
767|   icon: 'refresh-outline' | 'restaurant-outline';
768|   title: string;
769|   detail?: string;
770|   label: string;
771|   busy: boolean;
772|   disabled: boolean;
773|   onPress: () => void;
774| }) {
775|   const c = useColors();
776|   return (
777|     <Pressable
778|       onPress={onPress}
779|       disabled={disabled}
780|       accessibilityRole="button"
781|       accessibilityLabel={label}
782|       accessibilityState={{ disabled, busy }}
783|       style={({ pressed }) => ({
784|         flexDirection: 'row',
785|         alignItems: 'center',
786|         gap: 6,
787|         minHeight: 48,
788|         maxWidth: 260,
789|         paddingHorizontal: spacing.md,
790|         paddingVertical: spacing.xs,
791|         borderRadius: radius.md,
792|         borderWidth: 1.5,
793|         borderColor: c.border,
794|         backgroundColor: c.surface,
795|         opacity: pressed || (disabled && !busy) ? 0.6 : 1,
796|       })}
797|     >
798|       {busy ? (
799|         <ActivityIndicator size="small" color={c.primary} />
800|       ) : (
801|         <Ionicons name={icon} size={18} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
802|       )}
803|       <View style={{ flexShrink: 1 }}>
804|         <Text numberOfLines={2} style={{ color: c.text, ...type.label }}>{title}</Text>
805|         {detail ? <Text style={{ color: c.textMuted, ...type.bodySmall }}>{detail}</Text> : null}
806|       </View>
807|     </Pressable>
808|   );
809| }
810| 
811| function SectionLabel({ text }: { text: string }) {
812|   const c = useColors();
813|   return (
814|     <Text style={{ color: c.textMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: 1.4, textTransform: 'uppercase', marginTop: spacing.lg, marginBottom: spacing.sm }}>
815|       {text}
816|     </Text>
817|   );
818| }
```

### FILE: src/app/compare.tsx (commit b81cd5c0)
```tsx
  1| import { router, Stack, useLocalSearchParams } from 'expo-router';
  2| import { useCallback, useEffect, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { StyleSheet, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { LightDot, lightWords } from '../components/FoodLight';
  8| import { Button, Card, EmptyState, ErrorNote, Loading, PageHeader, Screen, Segmented, Small } from '../components/ui';
  9| import { currentLocale } from '../i18n';
 10| import { COMPARE_ROWS, compareFoods, type CompareRow } from '../lib/compareFoods';
 11| import { evaluateFood } from '../lib/foodQuality';
 12| import { resolveFood } from '../lib/foods';
 13| import { formatNumber } from '../lib/format';
 14| import { loadKeepingData } from '../lib/loadGuard';
 15| import { isHiddenNutrient } from '../lib/hideNumbers';
 16| import type { FoodItem } from '../lib/types';
 17| import { useApp } from '../store/app';
 18| import { font, radius, spacing, useColors } from '../theme';
 19| 
 20| type Basis = 'per100' | 'serving';
 21| 
 22| /**
 23|  * «Comparar dos alimentos» (improvement 3): two foods side by side, per 100 g or per the first portion
 24|  * of each. Says which has more of each thing, as a fact; the traffic light of each when it is on.
 25|  */
 26| export default function CompareScreen() {
 27|   const { t } = useTranslation();
 28|   const c = useColors();
 29|   const locale = currentLocale();
 30|   const params = useLocalSearchParams<{ a?: string; b?: string }>();
 31|   const showFoodLight = useApp((s) => s.showFoodLight);
 32|   const hideNumbers = useApp((s) => s.hideNumbers);
 33|   const [foods, setFoods] = useState<[FoodItem | null, FoodItem | null] | null>(null);
 34|   const [basis, setBasis] = useState<Basis>('per100');
 35| 
 36|   /** Reading a food failed (not «it does not exist»): say so and offer to read it again. */
 37|   const [loadError, setLoadError] = useState(false);
 38|   const alive = useRef(true);
 39|   const load = useCallback(() => {
 40|     const label = t('food.servingLabel');
 41|     const one = (key?: string) => (key ? resolveFood(key, locale, label) : Promise.resolve(null));
 42|     void loadKeepingData(() => Promise.all([one(params.a), one(params.b)]), setFoods, setLoadError, () => alive.current);
 43|   }, [params.a, params.b, locale, t]);
 44|   useEffect(() => {
 45|     alive.current = true;
 46|     load();
 47|     return () => {
 48|       alive.current = false;
 49|     };
 50|   }, [load]);
 51| 
 52|   if (loadError) {
 53|     return (
 54|       <Screen>
 55|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
 56|       </Screen>
 57|     );
 58|   }
 59|   if (!foods) return <Loading />;
 60|   const [a, b] = foods;
 61|   if (!a || !b) {
 62|     return (
 63|       <Screen>
 64|         <EmptyState icon="alert-circle-outline" text={t('food.notFound')} />
 65|       </Screen>
 66|     );
 67|   }
 68| 
 69|   const servingA = a.servings[0];
 70|   const servingB = b.servings[0];
 71|   const rows = compareFoods(
 72|     { per100g: a.per100g, missing: a.missing, grams: basis === 'serving' ? servingA?.grams : 100 },
 73|     { per100g: b.per100g, missing: b.missing, grams: basis === 'serving' ? servingB?.grams : 100 },
 74|   );
 75|   const shownRows = COMPARE_ROWS.filter((k) => !isHiddenNutrient(k, hideNumbers)).filter((k) => rows[k].a !== null || rows[k].b !== null);
 76|   const unit = (k: CompareRow) => (k === 'kcal' ? ` ${t('common.kcal')}` : k === 'sodium' ? ' mg' : ' g');
 77|   const value = (k: CompareRow, v: number | null) => (v === null ? '—' : `${formatNumber(v, locale, k === 'kcal' || k === 'sodium' ? 0 : 1)}${unit(k)}`);
 78|   const light = (f: FoodItem) => {
 79|     if (!showFoodLight) return null;
 80|     const e = evaluateFood(f);
 81|     return e.light ? { light: e.light, words: lightWords(t, e, 'short') } : null;
 82|   };
 83| 
 84|   const column = (f: FoodItem, side: 'a' | 'b') => {
 85|     const l = light(f);
 86|     const serving = side === 'a' ? servingA : servingB;
 87|     return (
 88|       <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
 89|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }} numberOfLines={3}>
 90|           {f.name}
 91|         </Text>
 92|         {basis === 'serving' && serving ? <Small>{`${serving.label} · ${formatNumber(serving.grams, locale)} g`}</Small> : null}
 93|         {l && (
 94|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
 95|             <LightDot light={l.light} />
 96|             <Small style={{ flex: 1 }}>{l.words}</Small>
 97|           </View>
 98|         )}
 99|       </View>
100|     );
101|   };
102| 
103|   return (
104|     <Screen>
105|       <Stack.Screen options={{ title: '' }} />
106|       <PageHeader eyebrow={t('compareFoods.eyebrow')} title={t('compareFoods.title')} />
107|       <Segmented<Basis>
108|         value={basis}
109|         onChange={setBasis}
110|         options={[
111|           { value: 'per100', label: t('compareFoods.per100') },
112|           { value: 'serving', label: t('compareFoods.perServing') },
113|         ]}
114|       />
115|       <Card style={{ gap: spacing.md }}>
116|         <View style={{ flexDirection: 'row', gap: spacing.md }}>
117|           <View style={{ width: 96 }} />
118|           {column(a, 'a')}
119|           {column(b, 'b')}
120|         </View>
121|         {shownRows.map((k, i) => {
122|           const r = rows[k];
123|           const more = (side: 'a' | 'b') => r.more === side;
124|           const cellText = (side: 'a' | 'b') => (
125|             <View style={{ flex: 1, minWidth: 0 }}>
126|               <Text style={{ color: c.text, fontSize: font.body, fontWeight: more(side) ? '600' : '400', fontVariant: ['tabular-nums'] }}>{value(k, r[side])}</Text>
127|               {more(side) && <Small>{t('compareFoods.more')}</Small>}
128|             </View>
129|           );
130|           return (
131|             <View
132|               key={k}
133|               accessible
134|               accessibilityLabel={t('compareFoods.rowA11y', { what: t(`compareFoods.row.${k}`), a: a.name, va: value(k, r.a), b: b.name, vb: value(k, r.b) })}
135|               style={{ flexDirection: 'row', gap: spacing.md, paddingTop: spacing.sm, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border }}
136|             >
137|               <Text style={{ width: 96, color: c.textMuted, fontSize: font.meta }}>{t(`compareFoods.row.${k}`)}</Text>
138|               {cellText('a')}
139|               {cellText('b')}
140|             </View>
141|           );
142|         })}
143|       </Card>
144|       <Small>{t('compareFoods.note')}</Small>
145|       <View style={{ gap: spacing.sm }}>
146|         <Button title={t('compareFoods.change')} variant="secondary" icon="swap-horizontal" onPress={() => router.replace({ pathname: '/add', params: { mode: 'compare', a: a.key } })} style={{ borderRadius: radius.lg }} />
147|         <Button title={t('compareFoods.log', { name: a.name })} variant="ghost" onPress={() => router.push({ pathname: '/food', params: { key: a.key } })} />
148|         <Button title={t('compareFoods.log', { name: b.name })} variant="ghost" onPress={() => router.push({ pathname: '/food', params: { key: b.key } })} />
149|       </View>
150|     </Screen>
151|   );
152| }
```

### FILE: src/app/copy-meal.tsx (commit b81cd5c0)
```tsx
 1| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
 2| import { useCallback, useRef, useState } from 'react';
 3| import { useTranslation } from 'react-i18next';
 4| import { View } from 'react-native';
 5| import { Text } from '../components/typography';
 6| 
 7| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
 8| import { Body, Button, Card, EmptyState, ErrorNote, Screen, Small } from '../components/ui';
 9| import { copyMeal, type DayMeal, listDayMeals } from '../db/repo';
10| import { currentLocale } from '../i18n';
11| import { dateParam, daysBetween, todayKey } from '../lib/dates';
12| import { todayRoute } from '../lib/diaryNavigation';
13| import { loadKeepingData } from '../lib/loadGuard';
14| import { formatDateLong, formatNumber } from '../lib/format';
15| import { isMealType } from '../lib/meals';
16| import { useApp } from '../store/app';
17| import { font, spacing, useColors } from '../theme';
18| 
19| /**
20|  * Improvement 13: copy a meal from another day (e.g. yesterday's breakfast) into this day's meal.
21|  * The copy keeps each food's own nutrients and portion; the Today screen offers to undo it.
22|  */
23| export default function CopyMealScreen() {
24|   const { t } = useTranslation();
25|   const c = useColors();
26|   const locale = currentLocale();
27|   const hideNumbers = useApp((s) => s.hideNumbers);
28|   const params = useLocalSearchParams<{ meal?: string; date?: string }>();
29|   const meal = isMealType(params.meal) ? params.meal : 'breakfast';
30|   const date = dateParam(params.date);
31|   const setUndo = useApp((s) => s.setUndo);
32|   const touchData = useApp((s) => s.touchData);
33|   const [days, setDays] = useState<DayMeal[] | null>(null);
34|   const [busy, setBusy] = useState<string | null>(null);
35| 
36|   /** Reading the earlier days failed: say so instead of showing nothing, and offer to try again. */
37|   const [loadError, setLoadError] = useState(false);
38|   const load = useCallback(() => {
39|     void loadKeepingData(() => listDayMeals(meal, date), setDays, setLoadError);
40|   }, [meal, date]);
41|   useFocusEffect(load);
42| 
43|   const label = (day: string) => {
44|     const age = daysBetween(day, todayKey());
45|     return age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(day, locale);
46|   };
47| 
48|   const busyRef = useRef(false);
49|   const copy = async (from: DayMeal) => {
50|     // The ref stops a second tap before the next render (point 84); `busy` only drives the spinner.
51|     if (busy || busyRef.current) return;
52|     busyRef.current = true;
53|     setBusy(from.date);
54|     try {
55|       const ids = await copyMeal({ date: from.date, meal }, { date, meal });
56|       setUndo({ message: t('copyMeal.done', { count: ids.length, meal: t(`meals.${meal}`) }), ids });
57|       touchData();
58|       router.dismissTo(todayRoute(date));
59|     } finally {
60|       busyRef.current = false;
61|       setBusy(null);
62|     }
63|   };
64| 
65|   return (
66|     <Screen>
67|       <Stack.Screen options={{ title: t('copyMeal.title', { meal: t(`meals.${meal}`) }) }} />
68|       <Small>{t('copyMeal.hint', { day: label(date) })}</Small>
69|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
70|       {days !== null && days.length === 0 && <EmptyState icon="copy-outline" object={HIGGSFIELD_EMPTY.copyMeal} text={t('copyMeal.empty', { meal: t(`meals.${meal}`) })} />}
71|       {days?.map((day) => (
72|         <Card key={day.date} style={{ gap: spacing.sm }}>
73|           <View style={{ flexDirection: 'row', alignItems: 'center' }}>
74|             <Text style={{ flex: 1, color: c.text, fontSize: font.large, fontWeight: '600' }}>{label(day.date)}</Text>
75|             {!hideNumbers && (
76|               <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
77|                 {formatNumber(day.kcal, locale)} {t('common.kcal')}
78|               </Text>
79|             )}
80|           </View>
81|           <Body muted>{day.entries.map((e) => e.name).join(' · ')}</Body>
82|           <Button
83|             title={t('copyMeal.copy', { count: day.entries.length })}
84|             icon="copy-outline"
85|             variant="secondary"
86|             small
87|             loading={busy === day.date}
88|             disabled={!!busy}
89|             onPress={() => copy(day)}
90|           />
91|         </Card>
92|       ))}
93|     </Screen>
94|   );
95| }
```

### FILE: src/app/custom-food.tsx (commit 09bdb473)
```tsx
  1| import { router, Stack, useLocalSearchParams } from 'expo-router';
  2| import { useCallback, useEffect, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, View } from 'react-native';
  5| 
  6| import { Button, Card, ErrorNote, Field, Screen, Small } from '../components/ui';
  7| import { deleteCustomFood, getCustomFood, saveCustomFood } from '../db/repo';
  8| import { loadKeepingData } from '../lib/loadGuard';
  9| import { CUSTOM_FOOD_LIMITS as L, customFoodProblems, macroEnergyMismatch, type CustomFoodField } from '../lib/validate';
 10| import { parseDecimal } from '../lib/units';
 11| import { spacing, useColors } from '../theme';
 12| 
 13| type Form = {
 14|   name: string;
 15|   brand: string;
 16|   barcode: string;
 17|   servingLabel: string;
 18|   servingGrams: string;
 19|   kcal: string;
 20|   protein: string;
 21|   carbs: string;
 22|   fat: string;
 23| };
 24| 
 25| const NUMERIC: (keyof Form)[] = ['servingGrams', 'kcal', 'protein', 'carbs', 'fat'];
 26| 
 27| export default function CustomFoodScreen() {
 28|   const { t } = useTranslation();
 29|   const c = useColors();
 30|   const params = useLocalSearchParams<{ id?: string; barcode?: string; meal?: string; date?: string; mode?: string }>();
 31|   const editingId = params.id ? Number(params.id) : undefined;
 32|   const [form, setForm] = useState<Form>({
 33|     name: '',
 34|     brand: '',
 35|     barcode: params.barcode ?? '',
 36|     servingLabel: '',
 37|     servingGrams: '100',
 38|     kcal: '',
 39|     protein: '',
 40|     carbs: '',
 41|     fat: '',
 42|   });
 43|   const [submitted, setSubmitted] = useState(false);
 44|   const [saving, setSaving] = useState(false);
 45| 
 46|   /** Reading the food to edit failed: only the note is shown, never an empty form that could be saved over it. */
 47|   const [loadError, setLoadError] = useState(false);
 48|   const load = useCallback(() => {
 49|     if (!editingId) return;
 50|     void loadKeepingData(
 51|       () => getCustomFood(editingId),
 52|       (f) => {
 53|         if (!f) return;
 54|         setForm({
 55|           name: f.name,
 56|           brand: f.brand ?? '',
 57|           barcode: f.barcode ?? '',
 58|           servingLabel: f.servingLabel,
 59|           servingGrams: String(f.servingGrams),
 60|           kcal: String(f.kcal),
 61|           protein: String(f.protein),
 62|           carbs: String(f.carbs),
 63|           fat: String(f.fat),
 64|         });
 65|       },
 66|       setLoadError,
 67|     );
 68|   }, [editingId]);
 69|   useEffect(() => {
 70|     load();
 71|   }, [load]);
 72| 
 73|   const set = (key: keyof Form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
 74| 
 75|   const num = (key: keyof Form) => parseDecimal(form[key] || (key === 'kcal' || key === 'servingGrams' ? '' : '0'));
 76|   const errors: Partial<Record<keyof Form, string>> = {};
 77|   if (!form.name.trim()) errors.name = t('common.required');
 78|   const problems = customFoodProblems({
 79|     servingGrams: num('servingGrams'),
 80|     kcal: num('kcal'),
 81|     protein: num('protein'),
 82|     carbs: num('carbs'),
 83|     fat: num('fat'),
 84|   });
 85|   for (const key of NUMERIC) {
 86|     const p = problems[key as CustomFoodField];
 87|     if (p) {
 88|       errors[key] = t(
 89|         p === 'kcalPer100' ? 'custom.kcalTooHigh' : p === 'macroOverServing' ? 'custom.macroOverServing' : p === 'macroSumOverServing' ? 'custom.macroSumOverServing' : 'common.invalidNumber',
 90|       );
 91|     }
 92|   }
 93|   const valid = Object.keys(errors).length === 0;
 94|   const show = (key: keyof Form) => (submitted ? errors[key] : null);
 95| 
 96|   // Calories far from 4-4-9: a warning under the fields and a confirmation before saving (point 83).
 97|   const expectedKcal = valid ? macroEnergyMismatch({ kcal: num('kcal'), protein: num('protein'), carbs: num('carbs'), fat: num('fat') }) : null;
 98| 
 99|   const save = async (confirmed = false) => {
100|     setSubmitted(true);
101|     if (!valid) return;
102|     if (!confirmed && expectedKcal !== null) {
103|       Alert.alert(t('custom.energyMismatchTitle'), t('custom.energyMismatch', { expected: expectedKcal, kcal: num('kcal') }), [
104|         { text: t('custom.review'), style: 'cancel' },
105|         { text: t('custom.saveAnyway'), onPress: () => void save(true) },
106|       ]);
107|       return;
108|     }
109|     setSaving(true);
110|     try {
111|       const servingGrams = num('servingGrams');
112|       const id = await saveCustomFood({
113|         id: editingId,
114|         name: form.name.trim(),
115|         brand: form.brand.trim() || null,
116|         barcode: form.barcode.replace(/\D/g, '') || null,
117|         servingLabel: form.servingLabel.trim() || `${servingGrams} g`,
118|         servingGrams,
119|         kcal: num('kcal'),
120|         protein: num('protein'),
121|         carbs: num('carbs'),
122|         fat: num('fat'),
123|       });
124|       if (!editingId && (params.meal || params.mode === 'recipe')) {
125|         router.replace({ pathname: '/food', params: { key: `custom:${id}`, meal: params.meal, date: params.date, mode: params.mode } });
126|       } else {
127|         router.back();
128|       }
129|     } finally {
130|       setSaving(false);
131|     }
132|   };
133| 
134|   const remove = () => {
135|     if (!editingId) return;
136|     Alert.alert(t('custom.deleteConfirm'), undefined, [
137|       { text: t('common.cancel'), style: 'cancel' },
138|       {
139|         text: t('common.delete'),
140|         style: 'destructive',
141|         onPress: async () => {
142|           await deleteCustomFood(editingId);
143|           router.back();
144|         },
145|       },
146|     ]);
147|   };
148| 
149|   if (loadError) {
150|     return (
151|       <Screen>
152|         <Stack.Screen options={{ title: t('custom.titleEdit') }} />
153|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
154|       </Screen>
155|     );
156|   }
157| 
158|   return (
159|     <Screen>
160|       <Stack.Screen options={{ title: editingId ? t('custom.titleEdit') : t('custom.titleNew') }} />
161|       <Card style={{ gap: spacing.md }}>
162|         <Field label={t('custom.name')} value={form.name} onChangeText={set('name')} placeholder={t('custom.namePlaceholder')} error={show('name')} maxLength={L.nameLength} />
163|         <Field label={`${t('custom.brand')} (${t('common.optional')})`} value={form.brand} onChangeText={set('brand')} maxLength={L.brandLength} />
164|         <Field
165|           label={`${t('custom.barcode')} (${t('common.optional')})`}
166|           value={form.barcode}
167|           onChangeText={set('barcode')}
168|           keyboardType="number-pad"
169|           maxLength={L.barcodeLength}
170|         />
171|       </Card>
172|       <Card style={{ gap: spacing.md }}>
173|         <Small>{t('custom.valuesPer')}</Small>
174|         <View style={{ flexDirection: 'row', gap: spacing.md }}>
175|           <Field
176|             label={t('custom.servingLabel')}
177|             value={form.servingLabel}
178|             onChangeText={set('servingLabel')}
179|             placeholder={t('custom.servingPlaceholder')}
180|             containerStyle={{ flex: 1.3 }}
181|             maxLength={L.servingLabelLength}
182|           />
183|           <Field
184|             label={t('custom.servingGrams')}
185|             value={form.servingGrams}
186|             onChangeText={set('servingGrams')}
187|             keyboardType="decimal-pad"
188|             suffix="g"
189|             containerStyle={{ flex: 1 }}
190|             error={show('servingGrams')}
191|           />
192|         </View>
193|         <Field label={t('macros.calories')} value={form.kcal} onChangeText={set('kcal')} keyboardType="decimal-pad" suffix="kcal" error={show('kcal')} />
194|         <View style={{ flexDirection: 'row', gap: spacing.md }}>
195|           <Field label={t('macros.protein')} value={form.protein} onChangeText={set('protein')} keyboardType="decimal-pad" suffix="g" containerStyle={{ flex: 1 }} error={show('protein')} />
196|           <Field label={t('macros.carbs')} value={form.carbs} onChangeText={set('carbs')} keyboardType="decimal-pad" suffix="g" containerStyle={{ flex: 1 }} error={show('carbs')} />
197|           <Field label={t('macros.fat')} value={form.fat} onChangeText={set('fat')} keyboardType="decimal-pad" suffix="g" containerStyle={{ flex: 1 }} error={show('fat')} />
198|         </View>
199|         {expectedKcal !== null && (
200|           <Small style={{ color: c.warningText }}>
201|             {t('custom.energyMismatch', { expected: expectedKcal, kcal: num('kcal') })}
202|           </Small>
203|         )}
204|       </Card>
205|       <Button title={t('common.save')} icon="checkmark" onPress={() => void save()} loading={saving} />
206|       {editingId ? <Button title={t('common.delete')} variant="ghost" icon="trash-outline" onPress={remove} /> : null}
207|     </Screen>
208|   );
209| }
```

### FILE: src/app/food.tsx (commit 5a7fe86d)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useLocalSearchParams } from 'expo-router';
  3| import { useEffect, useMemo, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  8| 
  9| import { FoodArt, hasFoodPhoto } from '../components/FoodArt';
 10| import { Body, Button, Card, EmptyState, ErrorNote, Field, IconButton, InfoNote, Loading, Screen, SectionTitle, Segmented, Small, useTextScale, WordFitText } from '../components/ui';
 11| import {
 12|   addEntry,
 13|   cacheFood,
 14|   type CustomPortion,
 15|   deleteCustomPortion,
 16|   deleteEntry,
 17|   getEntry,
 18|   isFavorite,
 19|   listCustomPortions,
 20|   type NewEntry,
 21|   saveCustomPortion,
 22|   setFavorite,
 23|   updateEntry,
 24| } from '../db/repo';
 25| import { currentLocale } from '../i18n';
 26| import { dateParam } from '../lib/dates';
 27| import { todayRoute } from '../lib/diaryNavigation';
 28| import { parseReference } from '../lib/dataSources';
 29| import { foodArtFor } from '../lib/foodArt';
 30| import { foodPhotoFor, type FoodPhotoMatch } from '../lib/foodPhotoMatch';
 31| import { entryToItem, resolveFood } from '../lib/foods';
 32| import { formatNumber, formatPortion } from '../lib/format';
 33| import { openPage } from '../lib/links';
 34| import { isMealType, suggestedMeal } from '../lib/meals';
 35| import { hasOtherEnergy, microsForGrams, nutrientsForGrams } from '../lib/nutrition';
 36| import { MEAL_TYPES, type FoodItem, type LogEntry, type MealType } from '../lib/types';
 37| import { parseDecimal } from '../lib/units';
 38| import { CUSTOM_PORTION_LIMITS, withinBackupLimit } from '../lib/validate';
 39| import { useAddSession } from '../store/addSession';
 40| import { useApp } from '../store/app';
 41| import { usePlateDraft } from '../store/plateDraft';
 42| import { useRecipeDraft } from '../store/recipeDraft';
 43| import { font, radius, screenPadding, spacing, useColors } from '../theme';
 44| import { FoodLightCard } from '../components/FoodLight';
 45| import { evaluateFood } from '../lib/foodQuality';
 46| import { ScreenImage } from '../components/ScreenImage';
 47| 
 48| export default function FoodScreen() {
 49|   const { t } = useTranslation();
 50|   const c = useColors();
 51|   const locale = currentLocale();
 52|   // `from=add`: opened from the food search, which stays open for the next food of the meal (point 70).
 53|   const params = useLocalSearchParams<{ key?: string; entryId?: string; meal?: string; date?: string; mode?: string; from?: string }>();
 54|   const recipeMode = params.mode === 'recipe';
 55|   /** «Arma tu plato»: the food goes to the plate being put together, in the plate's meal. */
 56|   const plateMode = params.mode === 'plate' && !params.entryId;
 57|   const touchData = useApp((s) => s.touchData);
 58|   const setUndo = useApp((s) => s.setUndo);
 59|   const showFoodLight = useApp((s) => s.showFoodLight);
 60|   // «Ocultar calorías y números»: no calories or macros of the food (the portion picker stays).
 61|   const hideNumbers = useApp((s) => s.hideNumbers);
 62|   const insets = useSafeAreaInsets();
 63|   const { width } = useWindowDimensions();
 64|   /** A save in progress: a second tap (before the screen updates) doesn't log the food twice. */
 65|   const savingRef = useRef(false);
 66|   const [sourceOpen, setSourceOpen] = useState(false);
 67|   const addRecipeItem = useRecipeDraft((s) => s.addItem);
 68|   const addPlateItem = usePlateDraft((s) => s.add);
 69| 
 70|   const [loading, setLoading] = useState(true);
 71|   /** Reading the food failed (not «it does not exist»): the note offers to read it again. */
 72|   const [loadError, setLoadError] = useState(false);
 73|   const [loadTick, setLoadTick] = useState(0);
 74|   const [food, setFood] = useState<FoodItem | null>(null);
 75|   const [entry, setEntry] = useState<LogEntry | null>(null);
 76|   const [servingIndex, setServingIndex] = useState(0);
 77|   const [quantityText, setQuantityText] = useState('1');
 78|   const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());
 79|   const [favorite, setFav] = useState(false);
 80|   /** The food as it is now in the catalog (null when it no longer exists). */
 81|   const [catalogFood, setCatalogFood] = useState<FoodItem | null>(null);
 82|   const [saving, setSaving] = useState(false);
 83|   /** The user's own household portions of this food ("1 cucharón de mi casa"), and the add form. */
 84|   const [portions, setPortions] = useState<CustomPortion[]>([]);
 85|   const [portionForm, setPortionForm] = useState<{ label: string; grams: string } | null>(null);
 86|   /** The amount as shown when an entry was opened, to tell whether it was changed. */
 87|   const loggedQuantityText = useRef<string | null>(null);
 88| 
 89|   useEffect(() => {
 90|     if (food) listCustomPortions(food.key).then(setPortions).catch(() => {}); // keep the built-in portions if the saved ones cannot be read
 91|   }, [food]);
 92| 
 93|   useEffect(() => {
 94|     (async () => {
 95|       const servingLabel = t('food.servingLabel');
 96|       setLoadError(false);
 97|       /** True once the food is on screen: a later read that fails (e.g. the favorite heart) must not hide it. */
 98|       let foodShown = false;
 99|       try {
100|       if (params.entryId) {
101|         const e = await getEntry(Number(params.entryId));
102|         if (e) {
103|           // Nutrition comes from what was logged (the snapshot), so editing an old entry never
104|           // rewrites its calories with today's version of the food or recipe.
105|           const snapshot = entryToItem(e);
106|           const current = await resolveFood(e.foodKey, locale, servingLabel);
107|           const labels = new Set(snapshot.servings.map((sv) => sv.label));
108|           const item = {
109|             ...snapshot,
110|             source: current?.source ?? snapshot.source,
111|             imageUrl: current?.imageUrl,
112|             // The logged serving comes first; other servings of the food are offered too.
113|             servings: [...snapshot.servings, ...(current?.servings ?? []).filter((sv) => !labels.has(sv.label))],
114|           };
115|           const idx = 0;
116|           setEntry(e);
117|           setCatalogFood(current);
118|           setFood(item);
119|           foodShown = true;
120|           setServingIndex(idx);
121|           const shown = String(Math.round(e.quantity * 100) / 100);
122|           loggedQuantityText.current = shown;
123|           setQuantityText(shown);
124|           setMeal(e.meal);
125|           setFav(await isFavorite(item.key));
126|         }
127|       } else if (params.key) {
128|         const item = await resolveFood(params.key, locale, servingLabel);
129|         setCatalogFood(item);
130|         setFood(item);
131|         foodShown = true;
132|         if (item) setFav(await isFavorite(item.key));
133|       }
134|       } catch (error) {
135|         // E.g. the bundled food list can't be opened: say so, with «Reintentar», instead of loading forever or «not found».
136|         console.warn('Food could not be loaded', error);
137|         if (!foodShown) setLoadError(true);
138|       } finally {
139|         setLoading(false);
140|       }
141|     })();
142|     // eslint-disable-next-line react-hooks/exhaustive-deps
143|   }, [params.entryId, params.key, loadTick]);
144| 
145|   const quantity = parseDecimal(quantityText);
146|   const validQty = Number.isFinite(quantity) && quantity > 0 && quantity <= 100;
147|   const servings = useMemo(() => {
148|     if (!food) return [];
149|     const labels = new Set(food.servings.map((s) => s.label));
150|     return [...food.servings, ...portions.filter((p) => !labels.has(p.label)).map((p) => ({ label: p.label, grams: p.grams }))];
151|   }, [food, portions]);
152|   const serving = servings[servingIndex];
153|   const customPortion = portions.find((p) => p.label === serving?.label && !food?.servings.some((s) => s.label === p.label)) ?? null;
154|   const grams = serving && validQty ? serving.grams * quantity : 0;
155|   const totals = useMemo(() => (food ? nutrientsForGrams(food.per100g, grams) : null), [food, grams]);
156|   // Whatever the diary saves must also fit in a backup: a huge amount of a dense food is refused here.
157|   const fitsBackup = !food || !totals || withinBackupLimit([grams, totals.kcal, totals.protein, totals.carbs, totals.fat, ...Object.values(microsForGrams(food.per100g, grams))]);
158| 
159|   // With no color too: the card says why (missing data, added sugar, no group…).
160|   const lightEvaluation = showFoodLight && catalogFood ? evaluateFood(catalogFood) : null;
161| 
162|   if (loading) return <Loading />;
163|   if (loadError) {
164|     return (
165|       <Screen>
166|         <ErrorNote
167|           text={t('common.loadError')}
168|           retryLabel={t('common.retry')}
169|           onRetry={() => {
170|             setLoading(true);
171|             setLoadTick((n) => n + 1);
172|           }}
173|         />
174|       </Screen>
175|     );
176|   }
177|   if (!food || !serving || !totals) {
178|     return (
179|       <Screen>
180|         <EmptyState icon="alert-circle-outline" text={t('food.notFound')} />
181|       </Screen>
182|     );
183|   }
184| 
185|   const toggleFavorite = async () => {
186|     const next = !favorite;
187|     setFav(next);
188|     // Favorites keep the current version of the food, never an old entry's snapshot.
189|     await setFavorite(catalogFood ?? food, next);
190|   };
191| 
192|   const buildEntry = (): NewEntry => {
193|     // Editing an entry without touching its portion or amount (e.g. moving it to another meal) keeps its
194|     // logged values exactly: no rounding of the amount, no recalculation from a rebuilt food.
195|     if (entry && servingIndex === 0 && quantityText === loggedQuantityText.current) {
196|       const { id: _id, createdAt: _createdAt, ...logged } = entry;
197|       return { ...logged, meal };
198|     }
199|     return {
200|     date: entry?.date ?? dateParam(params.date),
201|     meal,
202|     foodKey: food.key,
203|     name: food.name,
204|     brand: food.brand ?? null,
205|     grams,
206|     servingLabel: serving.label,
207|     quantity,
208|     kcal: totals.kcal,
209|     protein: totals.protein,
210|     carbs: totals.carbs,
211|     fat: totals.fat,
212|     ...microsForGrams(food.per100g, grams),
213|     };
214|   };
215| 
216|   const save = async () => {
217|     if (!validQty || !fitsBackup || savingRef.current) return;
218|     savingRef.current = true;
219|     setSaving(true);
220|     try {
221|       if (recipeMode) {
222|         addRecipeItem({ foodKey: food.key, name: food.name, grams, ...totals });
223|         router.dismissTo('/recipe');
224|         return;
225|       }
226|       if (plateMode) {
227|         if (!food.fromEntry && (food.source === 'brand' || food.source === 'off' || food.source === 'ai')) await cacheFood(food);
228|         const quality = catalogFood?.quality;
229|         addPlateItem({ ...buildEntry(), group: quality?.group ?? null, liquid: quality?.liquid });
230|         router.dismissTo('/plate');
231|         return;
232|       }
233|       // Network foods are cached so they can be logged again offline. Not when editing an old entry:
234|       // its snapshot would overwrite the current version of the product.
235|       if (!entry && !food.fromEntry && (food.source === 'brand' || food.source === 'off' || food.source === 'ai')) await cacheFood(food);
236|       if (entry) {
237|         await updateEntry(entry.id, buildEntry());
238|         touchData();
239|         router.back();
240|       } else {
241|         const saved = buildEntry();
242|         const id = await addEntry(saved);
243|         touchData();
244|         if (params.from === 'add') {
245|           // Back to the search of the same meal, which confirms it and offers «Añadir otro» or «Listo» (→ Hoy with Deshacer).
246|           useAddSession.getState().record({ id, name: food.name, meal: saved.meal, date: saved.date, portion: formatPortion(saved.quantity, saved.servingLabel, locale) });
247|           if (router.canGoBack()) router.back();
248|           else router.replace({ pathname: '/add', params: { meal: saved.meal, date: saved.date } });
249|           return;
250|         }
251|         // Back to Today (on the same day), with a confirmation that can undo exactly this entry.
252|         setUndo({ message: t('food.addedTo', { portion: formatPortion(saved.quantity, saved.servingLabel, locale), name: food.name, meal: t(`meals.${meal}`) }), ids: [id] });
253|         router.dismissTo(todayRoute(params.date));
254|       }
255|     } finally {
256|       savingRef.current = false;
257|       setSaving(false);
258|     }
259|   };
260| 
261|   const remove = () => {
262|     if (!entry) return;
263|     Alert.alert(t('food.deleteEntryConfirm'), undefined, [
264|       { text: t('common.cancel'), style: 'cancel' },
265|       {
266|         text: t('common.delete'),
267|         style: 'destructive',
268|         onPress: async () => {
269|           await deleteEntry(entry.id);
270|           touchData();
271|           router.back();
272|         },
273|       },
274|     ]);
275|   };
276| 
277|   const step = (delta: number) => {
278|     const q = validQty ? quantity : 1;
279|     const next = Math.max(0.25, Math.round((q + delta) * 4) / 4);
280|     setQuantityText(String(next));
281|   };
282| 
283|   const f1 = (n: number) => formatNumber(n, locale, 1);
284| 
285|   const missingMicros = (['fiber', 'sugar', 'sodium'] as const).filter((k) => food.per100g[k] === undefined);
286|   const footerPad = Math.max(insets.bottom, spacing.md);
287|   const pad = screenPadding(width);
288|   const heroWidth = Math.min(width - pad * 2, 720);
289|   // The app's photo only for foods reviewed for it; a product's own photo comes first.
290|   const photo = food.imageUrl ? null : foodPhotoFor(food.key);
291|   const shownPhoto = hasFoodPhoto(photo) ? photo : null;
292| 
293|   return (
294|     <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
295|     <Screen>
296|       <Stack.Screen
297|         options={{
298|           title: '',
299|           headerRight: () => (
300|             <IconButton icon={favorite ? 'heart' : 'heart-outline'} color={c.primary} label={t(favorite ? 'whatToEat.removeFavorite' : 'whatToEat.addFavorite', { name: food.name })} onPress={toggleFavorite} />
301|           ),
302|         }}
303|       />
304|       {/* The product's own photo, the app's photo or a drawing of the kind of food: never its portion. */}
305|       {food.imageUrl ? (
306|         <ScreenImage resizeMethod="resize" source={{ uri: food.imageUrl }} accessible={false} resizeMode="contain" style={{ width: '100%', height: 168, borderRadius: radius.xl, backgroundColor: c.surface }} />
307|       ) : (
308|         <View style={{ gap: spacing.xs }}>
309|           <FoodArt kind={foodArtFor({ name: food.name, group: catalogFood?.quality?.group })} photo={photo} width={heroWidth} height={150} rounded={radius.xl} />
310|           {/* Every photo says under it that it is illustrative (the owner's rule); one of another food of the group also says which. */}
311|           {/* The kind's photo (when the food has no reviewed one) is illustrative too: the note is always there. */}
312|           <Small>
313|             {shownPhoto?.group
314|               ? t('foodPhoto.groupNote', { group: t(`foodPhoto.group.${shownPhoto.group}`), shows: t(`foodPhoto.shows.${shownPhoto.kind}`) })
315|               : t('foodPhoto.note')}
316|           </Small>
317|         </View>
318|       )}
319|       <View style={{ gap: spacing.sm }}>
320|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm }}>
321|           <View style={{ flex: 1, minWidth: 180, gap: 4 }}>
322|             {!recipeMode && (
323|               <Text style={{ color: c.textMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: 1.4, textTransform: 'uppercase' }}>
324|                 {entry ? t('food.eyebrowEdit') : t('food.eyebrowReview')}
325|               </Text>
326|             )}
327|             <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.page, fontWeight: '600', letterSpacing: -0.3 }}>
328|               {food.name}
329|             </Text>
330|             {food.brand ? <Body muted>{food.brand}</Body> : null}
331|           </View>
332|           <Pressable
333|             onPress={() => setSourceOpen((o) => !o)}
334|             accessibilityRole="button"
335|             accessibilityState={{ expanded: sourceOpen }}
336|             accessibilityLabel={t('food.sourceButtonA11y')}
337|             style={({ pressed }) => ({
338|               flexDirection: 'row',
339|               alignItems: 'center',
340|               gap: 4,
341|               minHeight: 48,
342|               paddingHorizontal: spacing.md,
343|               borderRadius: radius.pill,
344|               backgroundColor: c.primarySoft,
345|               opacity: pressed ? 0.7 : 1,
346|             })}
347|           >
348|             <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '600' }}>{t('food.sourceButton')}</Text>
349|             <Ionicons name={sourceOpen ? 'chevron-up' : 'chevron-down'} size={16} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
350|           </Pressable>
351|         </View>
352|         {sourceOpen && <SourcePanel food={food} photo={shownPhoto} />}
353|         {food.imageUrl && food.source === 'off' ? <Small>{t('food.offPhotoCredit')}</Small> : null}
354|       </View>
355| 
356|       {/* «Comparar con otro alimento» (improvement 3): only for a food of the catalog, not while editing an entry. */}
357|       {!recipeMode && !plateMode && !entry && catalogFood && (
358|         <Button
359|           title={t('compareFoods.start')}
360|           variant="secondary"
361|           icon="git-compare-outline"
362|           onPress={() => router.push({ pathname: '/add', params: { mode: 'compare', a: catalogFood.key } })}
363|         />
364|       )}
365| 
366|       {/* Portion, amount and meal straight on the page, as on board 2. */}
367|       <View style={{ gap: spacing.md }}>
368|         <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{t('food.serving')}</Text>
369|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
370|           {servings.map((s, i) => {
371|             const active = i === servingIndex;
372|             return (
373|               <Pressable
374|                 key={`${s.label}-${i}`}
375|                 onPress={() => setServingIndex(i)}
376|                 accessibilityRole="radio"
377|                 accessibilityState={{ checked: active }}
378|                 // react-native-web 0.21 does not turn accessibilityState into aria-checked, so say it directly.
379|                 aria-checked={active}
380|                 style={{
381|                   minHeight: 48,
382|                   // A long portion name wraps inside the chip instead of running off the screen at 320.
383|                   maxWidth: '100%',
384|                   flexDirection: 'row',
385|                   alignItems: 'center',
386|                   gap: 6,
387|                   justifyContent: 'center',
388|                   paddingHorizontal: spacing.md,
389|                   paddingVertical: spacing.sm,
390|                   borderRadius: radius.md,
391|                   borderWidth: 1.5,
392|                   borderColor: active ? c.primary : c.border,
393|                   backgroundColor: active ? c.primarySoft : c.surface,
394|                 }}
395|               >
396|                 {/* The chosen portion shows a check as well as the color, so it reads without color. */}
397|                 {active ? <Ionicons name="checkmark" size={20} color={c.text} accessibilityElementsHidden importantForAccessibility="no" /> : null}
398|                 <Text style={{ flexShrink: 1, color: c.text, fontSize: font.body, fontWeight: active ? '600' : '500' }}>
399|                   {s.label}
400|                   {s.label !== '100 g' ? <Text style={{ color: c.textMuted }}> · {formatNumber(s.grams, locale)}{' '}g</Text> : null}
401|                 </Text>
402|               </Pressable>
403|             );
404|           })}
405|           {portionForm === null && (
406|             <Pressable
407|               onPress={() => setPortionForm({ label: '', grams: '' })}
408|               accessibilityRole="button"
409|               style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}
410|             >
411|               <Ionicons name="add" size={18} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
412|               <Text style={{ color: c.primary, fontWeight: '600' }}>{t('portions.add')}</Text>
413|             </Pressable>
414|           )}
415|         </View>
416|         {customPortion && portionForm === null && (
417|           <Pressable
418|             onPress={() =>
419|               Alert.alert(t('portions.deleteConfirm', { label: customPortion.label }), undefined, [
420|                 { text: t('common.cancel'), style: 'cancel' },
421|                 {
422|                   text: t('common.delete'),
423|                   style: 'destructive',
424|                   onPress: async () => {
425|                     await deleteCustomPortion(customPortion.id);
426|                     setServingIndex(0);
427|                     setPortions(await listCustomPortions(food.key));
428|                   },
429|                 },
430|               ])
431|             }
432|             accessibilityRole="button"
433|             style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}
434|           >
435|             <Small style={{ color: c.danger }}>{t('portions.delete', { label: customPortion.label })}</Small>
436|           </Pressable>
437|         )}
438|         {portionForm && (
439|           <PortionForm
440|             form={portionForm}
441|             taken={food.servings.map((x) => x.label)}
442|             onChange={setPortionForm}
443|             onCancel={() => setPortionForm(null)}
444|             onSave={async (label, grams) => {
445|               try {
446|                 await saveCustomPortion(food.key, label, grams);
447|               } catch {
448|                 Alert.alert(t('common.error'), t('portions.saveError'));
449|                 return;
450|               }
451|               const list = await listCustomPortions(food.key);
452|               setPortions(list);
453|               setPortionForm(null);
454|               const labels = new Set(food.servings.map((x) => x.label));
455|               const own = list.filter((p) => !labels.has(p.label)).findIndex((p) => p.label === label);
456|               setServingIndex(food.servings.length + Math.max(0, own));
457|             }}
458|           />
459|         )}
460| 
461|         <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md }}>
462|           <Field
463|             label={t('food.quantity')}
464|             value={quantityText}
465|             onChangeText={setQuantityText}
466|             keyboardType="decimal-pad"
467|             error={!validQty ? t('common.invalidNumber') : !fitsBackup ? t('food.quantityTooLarge') : null}
468|             containerStyle={{ flex: 1 }}
469|             selectTextOnFocus
470|           />
471|           <IconButton icon="remove-circle-outline" size={36} label={t('food.decrease')} onPress={() => step(-0.5)} />
472|           <IconButton icon="add-circle" size={36} label={t('food.increase')} onPress={() => step(0.5)} />
473|         </View>
474| 
475|         {!recipeMode && !plateMode && (
476|           <>
477|             <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{t('food.meal')}</Text>
478|             <Segmented<MealType> value={meal} onChange={setMeal} options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
479|           </>
480|         )}
481|       </View>
482| 
483|       {/* The traffic light of the food as it is in the catalog (improvement 24), below the portion so the main task comes first (point 82). */}
484|       {lightEvaluation && <FoodLightCard evaluation={lightEvaluation} />}
485| 
486|       {food.missing && food.missing.length > 0 && (
487|         <Card style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', borderColor: c.warning }}>
488|           <Ionicons name="warning-outline" size={22} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
489|           <Small style={{ flex: 1 }}>{t('food.incomplete', { fields: food.missing.map((m) => t(`macros.${m}`)).join(', ') })}</Small>
490|         </Card>
491|       )}
492| 
493|       {!hideNumbers && (
494|       <Card style={{ gap: spacing.md }}>
495|         <SectionTitle right={<Small>{t('food.forAmount', { grams: formatNumber(grams, locale) })}</Small>}>
496|           {t('food.nutrition')}
497|         </SectionTitle>
498|         <Text style={{ color: c.primary, fontSize: font.hero, fontWeight: '700' }}>
499|           {formatNumber(totals.kcal, locale)} <Text style={{ fontSize: font.body, color: c.textMuted }}>{t('common.kcal')}</Text>
500|         </Text>
501|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md }}>
502|           {/* A macro the product has no data for says «Sin dato», not «0 g» (point 69). */}
503|           <Macro first label={t('macros.protein')} value={food.missing?.includes('protein') ? t('micros.noData') : `${f1(totals.protein)} g`} />
504|           <Macro label={t('macros.carbs')} value={food.missing?.includes('carbs') ? t('micros.noData') : `${f1(totals.carbs)} g`} />
505|           <Macro label={t('macros.fat')} value={food.missing?.includes('fat') ? t('micros.noData') : `${f1(totals.fat)} g`} />
506|         </View>
507|         {/* Calories that no macro explains (alcohol, mostly): they count in the day's calories, not in the macros. */}
508|         {hasOtherEnergy(food) && <Small>{t('food.otherEnergy')}</Small>}
509|         {(food.per100g.fiber !== undefined || food.per100g.sugar !== undefined || food.per100g.sodium !== undefined) && (
510|           <View style={{ gap: 4 }}>
511|             {food.per100g.fiber !== undefined && <Small>{`${t('macros.fiber')}: ${f1((food.per100g.fiber * grams) / 100)} g`}</Small>}
512|             {food.per100g.sugar !== undefined && <Small>{`${t('macros.sugar')}: ${f1((food.per100g.sugar * grams) / 100)} g`}</Small>}
513|             {food.per100g.sodium !== undefined && (
514|               <Small>{`${t('macros.sodium')}: ${formatNumber((food.per100g.sodium * grams) / 100, locale)} mg`}</Small>
515|             )}
516|           </View>
517|         )}
518|         {/* What this food has no data for, inside the card (as on board 2). */}
519|         {missingMicros.length > 0 && (
520|           <InfoNote title={t('food.partialTitle')} text={t('food.partialText', { fields: missingMicros.map((m) => t(`macros.${m}`).toLowerCase()).join(', ') })} />
521|         )}
522|       </Card>
523|       )}
524| 
525|       {entry && <Button title={t('food.deleteEntry')} variant="ghost" icon="trash-outline" onPress={remove} />}
526|     </Screen>
527|     {/* Fixed at the bottom, above the keyboard and the phone's home bar. */}
528|     <View
529|       style={{
530|         paddingHorizontal: pad,
531|         paddingTop: spacing.md,
532|         paddingBottom: footerPad,
533|         backgroundColor: c.background,
534|         borderTopWidth: 1,
535|         borderTopColor: c.border,
536|       }}
537|     >
538|       <Button
539|         title={recipeMode ? t('food.addToRecipe') : plateMode ? t('plateBuilder.addToPlate') : entry ? t('food.update') : t('food.addToMeal', { meal: t(`meals.${meal}`) })}
540|         icon={entry ? 'checkmark' : 'add'}
541|         onPress={save}
542|         loading={saving}
543|         disabled={!validQty || !fitsBackup}
544|         style={{ alignSelf: 'center', width: '100%', maxWidth: 720 }}
545|       />
546|     </View>
547|     </KeyboardAvoidingView>
548|   );
549| }
550| 
551| /** One macro: its name over its amount, the three split by thin lines (as on board 2). */
552| function Macro({ label, value, first = false }: { label: string; value: string; first?: boolean }) {
553|   const c = useColors();
554|   const scale = useTextScale();
555|   return (
556|     <View
557|       style={{
558|         flexGrow: 1,
559|         flexBasis: Math.round(92 * scale),
560|         gap: 2,
561|         paddingLeft: first ? 0 : spacing.md,
562|         borderLeftWidth: first ? 0 : StyleSheet.hairlineWidth,
563|         borderLeftColor: c.border,
564|       }}
565|     >
566|       <WordFitText text={label} style={{ color: c.textMuted, fontSize: font.meta }} />
567|       <Text style={{ color: c.text, fontWeight: '600', fontSize: font.large }}>{value}</Text>
568|     </View>
569|   );
570| }
571| 
572| /**
573|  * «Ver fuente»: where the values come from (with the official record's page when there is one),
574|  * what they are measured on, and their limits. Only what the app knows; nothing is guessed.
575|  */
576| function SourcePanel({ food, photo }: { food: FoodItem; photo: FoodPhotoMatch | null }) {
577|   const { t } = useTranslation();
578|   const c = useColors();
579|   const reference = parseReference(food.reference);
580|   const row = (label: string, value: string) => (
581|     <View style={{ gap: 2 }}>
582|       <Text style={{ color: c.textMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' }}>{label}</Text>
583|       <Text style={{ color: c.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.45) }}>{value}</Text>
584|     </View>
585|   );
586|   return (
587|     <View style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.surfaceAlt }}>
588|       {row(t('food.sourceBase'), t(`food.source.${food.source}`))}
589|       {reference && (
590|         <View style={{ gap: 2 }}>
591|           {row(t('food.sourceRecord'), t('food.reference', { table: reference.table, id: reference.id }))}
592|           {reference.url ? (
593|             <Pressable onPress={() => openPage(reference.url as string)} accessibilityRole="link" style={{ minHeight: 48, justifyContent: 'center' }}>
594|               <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '600', textDecorationLine: 'underline' }}>{t('food.sourceOpen')}</Text>
595|             </Pressable>
596|           ) : null}
597|         </View>
598|       )}
599|       {food.source === 'generic' && row(t('food.sourceVersion'), t('food.sourceVersionUsda'))}
600|       {row(t('food.sourcePrep'), t(`food.prep.${food.source}`))}
601|       {row(t('food.sourceLimits'), t('food.sourceLimitsText'))}
602|       {photo &&
603|         row(
604|           t('food.sourcePicture'),
605|           photo.group ? t('foodPhoto.groupNote', { group: t(`foodPhoto.group.${photo.group}`), shows: t(`foodPhoto.shows.${photo.kind}`) }) : t('foodPhoto.note'),
606|         )}
607|     </View>
608|   );
609| }
610| 
611| /** Form to add a household portion of this food: its name and how much it weighs. */
612| function PortionForm({
613|   form,
614|   taken,
615|   onChange,
616|   onCancel,
617|   onSave,
618| }: {
619|   form: { label: string; grams: string };
620|   /** The food's own portion names: a household portion can't reuse one (it would be hidden). */
621|   taken: readonly string[];
622|   onChange: (form: { label: string; grams: string }) => void;
623|   onCancel: () => void;
624|   onSave: (label: string, grams: number) => Promise<void>;
625| }) {
626|   const { t } = useTranslation();
627|   const [saving, setSaving] = useState(false);
628|   const label = form.label.trim();
629|   const grams = parseDecimal(form.grams);
630|   const gramsOk = Number.isFinite(grams) && grams >= CUSTOM_PORTION_LIMITS.grams.min && grams <= CUSTOM_PORTION_LIMITS.grams.max;
631|   const clash = taken.some((x) => x.toLocaleLowerCase() === label.toLocaleLowerCase());
632|   const valid = label.length > 0 && label.length <= CUSTOM_PORTION_LIMITS.label && !clash && gramsOk;
633|   return (
634|     <View style={{ gap: spacing.sm }}>
635|       <Small>{t('portions.hint')}</Small>
636|       <View style={{ flexDirection: 'row', gap: spacing.md }}>
637|         <Field
638|           label={t('portions.name')}
639|           value={form.label}
640|           onChangeText={(v) => onChange({ ...form, label: v })}
641|           placeholder={t('portions.namePlaceholder')}
642|           maxLength={CUSTOM_PORTION_LIMITS.label}
643|           containerStyle={{ flex: 2 }}
644|           error={clash ? t('portions.taken') : null}
645|         />
646|         <Field
647|           label={t('portions.grams')}
648|           value={form.grams}
649|           onChangeText={(v) => onChange({ ...form, grams: v })}
650|           keyboardType="decimal-pad"
651|           suffix="g"
652|           containerStyle={{ flex: 1 }}
653|           error={form.grams.trim() && !gramsOk ? t('common.invalidNumber') : null}
654|         />
655|       </View>
656|       <View style={{ flexDirection: 'row', gap: spacing.md }}>
657|         <Button title={t('common.cancel')} variant="ghost" small onPress={onCancel} style={{ flex: 1 }} />
658|         <Button
659|           title={t('portions.save')}
660|           small
661|           loading={saving}
662|           disabled={!valid || saving}
663|           style={{ flex: 1 }}
664|           onPress={async () => {
665|             setSaving(true);
666|             try {
667|               await onSave(label, Math.round(grams * 10) / 10);
668|             } finally {
669|               setSaving(false);
670|             }
671|           }}
672|         />
673|       </View>
674|     </View>
675|   );
676| }
```

### FILE: src/app/macros.tsx (commit 67da919d)
```tsx
 1| import { useState } from 'react';
 2| import { useTranslation } from 'react-i18next';
 3| import { View } from 'react-native';
 4| 
 5| import { MacrosAdvanced } from '../components/macros/MacrosAdvanced';
 6| import { MacrosSimple } from '../components/macros/MacrosSimple';
 7| import { PageHeader, Screen, Segmented } from '../components/ui';
 8| import { FEATURES } from '../config';
 9| import type { AccessDecision } from '../lib/accessContract';
10| import { goalNotes, type GoalNote } from '../lib/goalNotes';
11| import { calculateGoals, isCurrentCalculation } from '../lib/nutrition';
12| import type { Goals } from '../lib/types';
13| import { useApp } from '../store/app';
14| import { useAccess } from '../store/access';
15| 
16| type MacrosMode = 'simple' | 'advanced';
17| 
18| const MACROS_ADVANCED_UNAVAILABLE: AccessDecision = Object.freeze({
19|   access: 'denied',
20|   reason: 'not_owned',
21|   verification: 'none',
22|   needsRefresh: false,
23| });
24| 
25| /** Macros Avanzada owned (entitlement macros_avanzada) or included by a running coach plan: src/lib/access.ts. */
26| const MACROS_ADVANCED_OWNED: AccessDecision = Object.freeze({
27|   access: 'granted',
28|   reason: 'cached_last_verified',
29|   verification: 'stale',
30|   needsRefresh: false,
31| });
32| 
33| const MACROS_ADVANCED_QA_LOCAL: AccessDecision = Object.freeze({
34|   access: 'granted',
35|   reason: 'local_capability',
36|   verification: 'local',
37|   needsRefresh: false,
38| });
39| 
40| /**
41|  * Macros. Simple estimates from the profile (or from what a guest types) and can set the result as the daily goals, with a
42|  * confirmation and Deshacer (src/components/macros/UseAsGoal.tsx). Avanzado only appears where it can really be used: while it
43|  * cannot be bought or unlocked in this build it is not shown as a locked teaser (point 75); its locked path stays for then.
44|  */
45| export default function MacrosScreen() {
46|   const { t } = useTranslation();
47|   const profile = useApp((state) => state.profile);
48|   const storedGoals = useApp((state) => state.goals);
49|   const access = useAccess();
50|   const [mode, setMode] = useState<MacrosMode>('simple');
51|   const [ephemeral, setEphemeral] = useState<{ goals: Goals; notes: readonly GoalNote[] } | null>(null);
52|   const existingGoals = storedGoals ?? (profile ? calculateGoals(profile) : null);
53|   // The calculation notes only go with goals that are the current calculation; goals set by hand, stored under an
54|   // older formula or moved by the weekly review get only the notes that do not depend on it (pregnancy, high protein).
55|   const existingNotes = profile ? goalNotes(profile, undefined, { calculated: isCurrentCalculation(existingGoals, profile), includeHighProtein: true }) : [];
56|   const advancedGoals = ephemeral?.goals ?? existingGoals;
57|   const advancedNotes = ephemeral?.notes ?? existingNotes;
58|   // Avanzado opens with the offline QA capability, or with Macros Avanzada (bought, or included by a running plan; the store
59|   // purchase itself stays off until FEATURES/plansStore and the products exist).
60|   const advancedDecision: AccessDecision = FEATURES.qaMacrosAdvanced ? MACROS_ADVANCED_QA_LOCAL : access.macrosAdvanced ? MACROS_ADVANCED_OWNED : MACROS_ADVANCED_UNAVAILABLE;
61|   const showAdvanced = advancedDecision.access === 'granted';
62|   const shownMode: MacrosMode = showAdvanced ? mode : 'simple';
63| 
64|   return (
65|     <Screen dense>
66|       <PageHeader eyebrow={t('macrosArea.entryEyebrow')} title={t('macrosArea.entryTitle')} />
67|       {showAdvanced && (
68|         <Segmented
69|           value={shownMode}
70|           onChange={setMode}
71|           options={[
72|             { value: 'simple', label: t('macrosArea.entrySimple') },
73|             { value: 'advanced', label: t('macrosArea.entryAdvanced') },
74|           ]}
75|         />
76|       )}
77|       {/* Both branches stay mounted so an ida/vuelta never discards the guest's ephemeral result. */}
78|       <View style={shownMode === 'simple' ? undefined : { display: 'none' }}>
79|         <MacrosSimple baseProfile={profile} initialGoals={existingGoals} initialNotes={existingNotes} onResult={(goals, notes) => setEphemeral({ goals, notes })} />
80|       </View>
81|       {showAdvanced && (
82|         <View style={shownMode === 'advanced' ? undefined : { display: 'none' }}>
83|           <MacrosAdvanced decision={advancedDecision} goals={advancedGoals} notes={advancedNotes} units={profile?.units ?? 'metric'} />
84|         </View>
85|       )}
86|     </Screen>
87|   );
88| }
```

### FILE: src/app/meal.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { MacroBar, MacroSplit } from '../components/charts';
  9| import { FoodArt } from '../components/FoodArt';
 10| import { LightDot, lightWords } from '../components/FoodLight';
 11| import { MicrosCard } from '../components/MicrosCard';
 12| import { PlateCard } from '../components/PlateCard';
 13| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
 14| import { Button, Card, EmptyState, ErrorNote, Loading, PageHeader, Screen, SectionTitle, Small, useTextScale, WordFitText } from '../components/ui';
 15| import { getEntriesForDate, getRecipe } from '../db/repo';
 16| import { currentLocale } from '../i18n';
 17| import { dateParam } from '../lib/dates';
 18| import { loadKeepingData } from '../lib/loadGuard';
 19| import { formatDateLong, formatNumber } from '../lib/format';
 20| import { foodArtFor } from '../lib/foodArt';
 21| import { foodPhotoFor } from '../lib/foodPhotoMatch';
 22| import { evaluateFood, plateOf, recipePlateItems, type FoodGroup, type PlateItem } from '../lib/foodQuality';
 23| import { resolveFood } from '../lib/foods';
 24| import { isMealType } from '../lib/meals';
 25| import { menuText, whatsappShareUrl } from '../lib/menuShare';
 26| import { macroEnergyShare, sumTotals } from '../lib/nutrition';
 27| import type { FoodItem, LogEntry } from '../lib/types';
 28| import { useAdvanced, useApp } from '../store/app';
 29| import { font, radius, spacing, typeSize, useColors } from '../theme';
 30| 
 31| /**
 32|  * «Tu plato»: one meal of one day. Its foods with their servings (each opens to change or delete
 33|  * it), what the meal adds up to, where its calories come from, and its actions: add a food, copy
 34|  * from another day, save it as a meal. Every number is the sum of what was logged.
 35|  */
 36| 
 37| const NBSP = ' ';
 38| 
 39| type RecipeParts = { name: string; items: { grams: number; group: FoodGroup | null; liquid?: boolean }[] };
 40| 
 41| /** A recipe's ingredients with their groups (built-in and generic foods; the rest have none). */
 42| async function recipeParts(key: string, locale: ReturnType<typeof currentLocale>): Promise<RecipeParts | null> {
 43|   const recipe = await getRecipe(Number(key.slice('recipe:'.length)));
 44|   if (!recipe) return null;
 45|   const items = await Promise.all(
 46|     recipe.items.map(async (i) => {
 47|       const known = i.foodKey.startsWith('local:') || i.foodKey.startsWith('gen:') ? await resolveFood(i.foodKey, locale, '').catch(() => null) : null;
 48|       return { grams: i.grams, group: known?.quality?.group ?? null, liquid: known?.quality?.liquid };
 49|     }),
 50|   );
 51|   return { name: recipe.name, items };
 52| }
 53| 
 54| export default function MealScreen() {
 55|   const { t } = useTranslation();
 56|   const c = useColors();
 57|   const locale = currentLocale();
 58|   const params = useLocalSearchParams<{ date?: string; meal?: string }>();
 59|   const date = dateParam(params.date);
 60|   const meal = isMealType(params.meal) ? params.meal : 'lunch';
 61|   const goals = useApp((s) => s.goals);
 62|   const dataVersion = useApp((s) => s.dataVersion);
 63|   const advanced = useAdvanced();
 64|   const scale = useTextScale();
 65|   const proteinSplit = useApp((s) => s.proteinSplit);
 66|   const [entries, setEntries] = useState<LogEntry[] | null>(null);
 67|   const showFoodLight = useApp((s) => s.showFoodLight);
 68|   // «Ocultar calorías y números»: no calories, macros or protein targets on this screen.
 69|   const hideNumbers = useApp((s) => s.hideNumbers);
 70|   /** Each logged food as it is in the catalog (built-in and generic foods: group and traffic light). */
 71|   const [catalog, setCatalog] = useState<Map<string, FoodItem | null>>(new Map());
 72|   /** Logged recipes, with the group of each ingredient (for the plate: a recipe is split, never guessed). */
 73|   const [recipes, setRecipes] = useState<Map<string, RecipeParts>>(new Map());
 74| 
 75|   useEffect(() => {
 76|     if (!entries) return;
 77|     let alive = true;
 78|     const keys = [...new Set(entries.map((e) => e.foodKey))].filter((k) => k.startsWith('local:') || k.startsWith('gen:'));
 79|     Promise.all(keys.map(async (k) => [k, await resolveFood(k, locale, '').catch(() => null)] as const)).then((pairs) => {
 80|       if (alive) setCatalog(new Map(pairs));
 81|     });
 82|     const recipeKeys = [...new Set(entries.map((e) => e.foodKey))].filter((k) => k.startsWith('recipe:'));
 83|     Promise.all(recipeKeys.map(async (k) => [k, await recipeParts(k, locale).catch(() => null)] as const)).then((pairs) => {
 84|       if (alive) setRecipes(new Map(pairs.filter((p): p is [string, RecipeParts] => p[1] !== null)));
 85|     });
 86|     return () => {
 87|       alive = false;
 88|     };
 89|   }, [entries, locale]);
 90| 
 91|   // Read again on focus (after editing a food) and when a copy or an undo changes the diary.
 92|   /** Reading the meal failed: say so, keep what is on screen and offer to try again. */
 93|   const [loadError, setLoadError] = useState(false);
 94|   const focused = useRef(false);
 95|   const load = useCallback(() => {
 96|     void loadKeepingData(
 97|       async () => (await getEntriesForDate(date)).filter((e) => e.meal === meal),
 98|       setEntries,
 99|       setLoadError,
100|       () => focused.current,
101|     );
102|     // eslint-disable-next-line react-hooks/exhaustive-deps -- dataVersion: reload after copies and undos
103|   }, [date, meal, dataVersion]);
104|   useFocusEffect(
105|     useCallback(() => {
106|       focused.current = true;
107|       load();
108|       return () => {
109|         focused.current = false;
110|       };
111|     }, [load]),
112|   );
113| 
114|   if (!entries) {
115|     return loadError ? (
116|       <Screen>
117|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
118|       </Screen>
119|     ) : (
120|       <Loading />
121|     );
122|   }
123| 
124|   const name = t(`meals.${meal}`);
125|   const totals = sumTotals(entries);
126|   const plate = plateOf(
127|     entries.flatMap((e): PlateItem[] => {
128|       const recipe = recipes.get(e.foodKey);
129|       if (recipe) return recipePlateItems(e.grams, recipe);
130|       const quality = catalog.get(e.foodKey)?.quality;
131|       return [{ grams: e.grams, group: quality?.group ?? null, liquid: quality?.liquid }];
132|     }),
133|   );
134|   const lightOf = (e: LogEntry) => {
135|     const item = showFoodLight ? catalog.get(e.foodKey) : null;
136|     if (!item) return null;
137|     const evaluation = evaluateFood(item);
138|     return evaluation.light ? { light: evaluation.light, words: lightWords(t, evaluation, 'short') } : null;
139|   };
140|   const share = macroEnergyShare(totals);
141|   // Share of the day's goal with one decimal (770 of 2,000 → 38.5 %).
142|   const ofDay = goals && goals.kcal > 0 ? (totals.kcal / goals.kcal) * 100 : null;
143|   const n = (v: number, d = 0) => formatNumber(v, locale, d);
144| 
145|   const addFood = () => router.push({ pathname: '/add', params: { meal, date, focus: '1' } });
146|   const copy = () => router.push({ pathname: '/copy-meal', params: { meal, date } });
147|   const save = () => router.push({ pathname: '/save-meal', params: { meal, date } });
148|   const sendMenu = () => {
149|     const text = menuText(t('meal.menuTitle', { meal: name }), entries, (q, s) => `${formatNumber(q, locale, 2)} × ${s}`);
150|     Linking.openURL(whatsappShareUrl(text)).catch(() => Alert.alert(t('common.linkFailed')));
151|   };
152| 
153|   return (
154|     <Screen>
155|       <Stack.Screen options={{ title: '' }} />
156|       <PageHeader eyebrow={t('meal.eyebrow')} title={name} subtitle={formatDateLong(date, locale)} />
157| 
158|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
159|       {entries.length === 0 && loadError ? null : entries.length === 0 ? (
160|         <View style={{ gap: spacing.md }}>
161|           <EmptyState icon="restaurant-outline" object={HIGGSFIELD_EMPTY.emptyPlate} text={t('meal.empty', { meal: name })} />
162|           <Button title={t('diary.addTo', { meal: name })} icon="add" onPress={addFood} style={{ borderRadius: radius.lg }} />
163|           <Button title={t('diary.copyFromDay')} variant="secondary" icon="copy-outline" onPress={copy} style={{ borderRadius: radius.lg }} />
164|         </View>
165|       ) : (
166|         <>
167|           {/* What the meal adds up to. */}
168|           {!hideNumbers && (
169|           <View
170|             accessible
171|             accessibilityLabel={t('meal.totalsA11y', { kcal: n(totals.kcal), protein: n(totals.protein), carbs: n(totals.carbs), fat: n(totals.fat) })}
172|             style={{ backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: spacing.xl - 4, gap: spacing.lg }}
173|           >
174|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm }}>
175|               <Text style={{ color: c.text, fontSize: font.body, fontVariant: ['tabular-nums'] }}>
176|                 <Text style={{ fontSize: typeSize('numLg'), fontWeight: '700', letterSpacing: -0.8 }}>{n(totals.kcal)}</Text>
177|                 {`${NBSP}${t('common.kcal')}`}
178|               </Text>
179|               {ofDay !== null && <Small>{t('meal.ofDay', { pct: n(ofDay, 1) })}</Small>}
180|             </View>
181|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
182|               {(
183|                 [
184|                   ['protein', totals.protein, c.protein],
185|                   ['carbs', totals.carbs, c.carbs],
186|                   ['fat', totals.fat, c.fat],
187|                 ] as const
188|               ).map(([key, value, color]) => (
189|                 // The name on its own line (so «Carbohidratos» never runs into «Grasa»), the colour by the amount.
190|                 <View key={key} style={{ flexGrow: 1, flexBasis: Math.round(84 * scale), minWidth: 0, gap: 2 }}>
191|                   <WordFitText text={t(`macros.${key}`)} style={{ color: c.textMuted, fontSize: font.meta }} />
192|                   <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
193|                     <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
194|                     <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{`${n(value)}${NBSP}g`}</Text>
195|                   </View>
196|                 </View>
197|               ))}
198|             </View>
199|             {/* Point 87: the bar comes with its names and shares in words (the legend), not only three colors. */}
200|             {totals.kcal > 0 && (
201|               <View style={{ gap: spacing.sm }}>
202|                 <Small>{t('meal.caloriesFrom')}</Small>
203|                 <MacroSplit
204|                   protein={share.protein}
205|                   carbs={share.carbs}
206|                   fat={share.fat}
207|                   labels={{ protein: t('macros.protein'), carbs: t('macros.carbs'), fat: t('macros.fat') }}
208|                 />
209|               </View>
210|             )}
211|           </View>
212|           )}
213| 
214|           {/* Plato Come Feliz (improvement 21): the meal by parts, by the grams logged. */}
215|           {plate && <PlateCard plate={plate} />}
216| 
217|           {/* The foods, each one editable. */}
218|           <Card style={{ paddingVertical: spacing.xs }}>
219|             <View style={{ paddingTop: spacing.md }}>
220|               <SectionTitle>{t('meal.foodsIn', { count: entries.length, meal: t(`meal.in.${meal}`) })}</SectionTitle>
221|             </View>
222|             {entries.map((e, i) => (
223|               <Pressable
224|                 key={e.id}
225|                 onPress={() => router.push({ pathname: '/food', params: { entryId: String(e.id) } })}
226|                 accessibilityRole="button"
227|                 accessibilityLabel={
228|                   (hideNumbers
229|                     ? `${e.name}, ${e.quantity === 1 ? e.servingLabel : `${n(e.quantity, 2)} × ${e.servingLabel}`}`
230|                     : t('meal.foodA11y', {
231|                         name: e.name,
232|                         serving: e.quantity === 1 ? e.servingLabel : `${n(e.quantity, 2)} × ${e.servingLabel}`,
233|                         kcal: n(e.kcal),
234|                         protein: n(e.protein),
235|                       })) + (lightOf(e) ? `. ${lightOf(e)!.words}` : '')
236|                 }
237|                 accessibilityHint={t('diary.editEntryHint')}
238|                 style={({ pressed }) => ({
239|                   flexDirection: 'row',
240|                   alignItems: 'center',
241|                   gap: spacing.md,
242|                   minHeight: 64,
243|                   paddingVertical: spacing.sm,
244|                   borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
245|                   borderTopColor: c.border,
246|                   opacity: pressed ? 0.6 : 1,
247|                 })}
248|               >
249|                 <FoodArt kind={foodArtFor({ name: e.name, group: catalog.get(e.foodKey)?.quality?.group })} photo={foodPhotoFor(e.foodKey)} width={52} rounded={radius.md} />
250|                 <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
251|                   <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{e.name}</Text>
252|                   <Text style={{ color: c.textMuted, fontSize: font.meta }}>
253|                     {e.quantity === 1 ? e.servingLabel : `${n(e.quantity, 2)} × ${e.servingLabel}`}
254|                     {` · ${n(e.grams)}${NBSP}g`}
255|                     {e.brand ? ` · ${e.brand}` : ''}
256|                   </Text>
257|                   {lightOf(e) && (
258|                     <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
259|                       <LightDot light={lightOf(e)!.light} />
260|                       <Text style={{ color: c.textMuted, fontSize: font.meta }}>{lightOf(e)!.words}</Text>
261|                     </View>
262|                   )}
263|                 </View>
264|                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
265|                   {!hideNumbers && (
266|                     <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
267|                       {n(e.kcal)}
268|                       <Text style={{ fontWeight: '400', color: c.textMuted, fontSize: font.small }}>{`${NBSP}${t('common.kcal')}`}</Text>
269|                     </Text>
270|                   )}
271|                   <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
272|                 </View>
273|               </Pressable>
274|             ))}
275|           </Card>
276| 
277|           {/* Avanzado: this meal's protein against the person's own split (or a way to set one). */}
278|           {advanced && !hideNumbers &&
279|             (proteinSplit && proteinSplit[meal] > 0 ? (
280|               <Card style={{ gap: spacing.sm }}>
281|                 <MacroBar label={t('proteinSplit.mealTitle')} value={totals.protein} goal={proteinSplit[meal]} color={c.protein} />
282|                 <Pressable onPress={() => router.push('/protein-split')} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
283|                   <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '600' }}>{t('proteinSplit.change')}</Text>
284|                 </Pressable>
285|               </Card>
286|             ) : (
287|               <Button title={t('proteinSplit.setUp')} variant="secondary" icon="barbell-outline" onPress={() => router.push('/protein-split')} />
288|             ))}
289| 
290|           {advanced && <MicrosCard entries={entries} title={t('micros.mealTitle')} />}
291| 
292|           <View style={{ gap: spacing.sm }}>
293|             <Button title={t('diary.addTo', { meal: name })} icon="add" onPress={addFood} style={{ borderRadius: radius.lg }} />
294|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
295|               <Button title={t('diary.saveAsMeal')} variant="secondary" icon="bookmark-outline" onPress={save} style={{ flexGrow: 1, borderRadius: radius.lg }} />
296|               <Button title={t('diary.copyFromDay')} variant="secondary" icon="copy-outline" onPress={copy} style={{ flexGrow: 1, borderRadius: radius.lg }} />
297|             </View>
298|             <Button title={t('meal.sendMenu')} variant="ghost" icon="logo-whatsapp" onPress={sendMenu} />
299|           </View>
300|           <Small>{t('meal.note')}</Small>
301|         </>
302|       )}
303|     </Screen>
304|   );
305| }
```

### FILE: src/app/my-foods.tsx (commit 9770723f)
```tsx
  1| import { router, useFocusEffect } from 'expo-router';
  2| import { memo, useCallback, useMemo, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { View, type ListRenderItemInfo } from 'react-native';
  5| 
  6| import { TANDA3_OBJECTS } from '../components/approvedObjects';
  7| import type { EmptyObject } from '../components/approvedObjects';
  8| import { CardRow, ListScreen } from '../components/ListScreen';
  9| import { Button, Card, EmptyState, ErrorNote, ListRow, SectionTitle, type IconName } from '../components/ui';
 10| import { listCustomFoods, listRecipes, type CustomFood, type Recipe } from '../db/repo';
 11| import { useApp } from '../store/app';
 12| import { currentLocale } from '../i18n';
 13| import { loadKeepingData } from '../lib/loadGuard';
 14| import { recipePerServing } from '../lib/foods';
 15| import { formatNumber } from '../lib/format';
 16| import type { Locale } from '../lib/types';
 17| import { spacing } from '../theme';
 18| 
 19| // Both sections share one virtualized list: titles, empty cards and card rows are cells.
 20| type Row =
 21|   | { kind: 'title'; key: string; text: string; first: boolean }
 22|   | { kind: 'empty'; key: string; icon: IconName; text: string; object?: EmptyObject }
 23|   | { kind: 'recipe'; key: string; id: number; name: string; kcal: number; grams: number; first: boolean; last: boolean }
 24|   | { kind: 'food'; key: string; food: CustomFood; first: boolean; last: boolean };
 25| 
 26| const keyExtractor = (row: Row) => row.key;
 27| 
 28| export default function MyFoodsScreen() {
 29|   const { t } = useTranslation();
 30|   const locale = currentLocale();
 31|   const [foods, setFoods] = useState<CustomFood[]>([]);
 32|   const [recipes, setRecipes] = useState<Recipe[]>([]);
 33| 
 34|   /** Reading the foods and recipes failed: say so instead of «none yet», and offer to try again. */
 35|   const [loadError, setLoadError] = useState(false);
 36|   const load = useCallback(() => {
 37|     void loadKeepingData(
 38|       () => Promise.all([listCustomFoods(), listRecipes()]),
 39|       ([f, r]) => {
 40|         setFoods(f);
 41|         setRecipes(r);
 42|       },
 43|       setLoadError,
 44|     );
 45|   }, []);
 46|   useFocusEffect(load);
 47| 
 48|   // Per-serving totals are computed once per load, not on every render of a row.
 49|   const rows = useMemo<Row[]>(() => {
 50|     const out: Row[] = [{ kind: 'title', key: 'title:recipes', text: t('add.recipeTag'), first: true }];
 51|     if (recipes.length === 0 && !loadError) out.push({ kind: 'empty', key: 'empty:recipes', icon: 'book-outline', text: t('add.emptyRecipes'), object: TANDA3_OBJECTS.inv37.empty });
 52|     recipes.forEach((r, i) => {
 53|       const perServing = recipePerServing(r);
 54|       out.push({
 55|         kind: 'recipe',
 56|         key: `recipe:${r.id}`,
 57|         id: r.id,
 58|         name: r.name,
 59|         kcal: perServing.kcal,
 60|         grams: perServing.grams,
 61|         first: i === 0,
 62|         last: i === recipes.length - 1,
 63|       });
 64|     });
 65|     out.push({ kind: 'title', key: 'title:foods', text: t('add.tabs.mine'), first: false });
 66|     if (foods.length === 0 && !loadError) out.push({ kind: 'empty', key: 'empty:foods', icon: 'create-outline', text: t('add.emptyMine'), object: TANDA3_OBJECTS.inv50.empty });
 67|     foods.forEach((f, i) => out.push({ kind: 'food', key: `food:${f.id}`, food: f, first: i === 0, last: i === foods.length - 1 }));
 68|     return out;
 69|   }, [recipes, foods, loadError, t]);
 70| 
 71|   const renderItem = useCallback(
 72|     ({ item: row }: ListRenderItemInfo<Row>) => {
 73|       switch (row.kind) {
 74|         case 'title':
 75|           return (
 76|             <View style={{ paddingTop: row.first ? 0 : spacing.lg, paddingBottom: spacing.lg }}>
 77|               <SectionTitle>{row.text}</SectionTitle>
 78|             </View>
 79|           );
 80|         case 'empty':
 81|           return (
 82|             <Card style={{ paddingVertical: spacing.xs }}>
 83|               <EmptyState icon={row.icon} text={row.text} object={row.object} />
 84|             </Card>
 85|           );
 86|         case 'recipe':
 87|           return <RecipeRow id={row.id} name={row.name} kcal={row.kcal} grams={row.grams} first={row.first} last={row.last} locale={locale} />;
 88|         case 'food':
 89|           return <CustomFoodRow food={row.food} first={row.first} last={row.last} locale={locale} />;
 90|       }
 91|     },
 92|     [locale],
 93|   );
 94| 
 95|   return (
 96|     <ListScreen
 97|       data={rows}
 98|       keyExtractor={keyExtractor}
 99|       renderItem={renderItem}
100|       initialNumToRender={14}
101|       ListHeaderComponent={
102|         <View style={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
103|           {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
104|           <View style={{ flexDirection: 'row', gap: spacing.md }}>
105|             <Button title={t('add.create')} icon="create-outline" small style={{ flex: 1 }} onPress={() => router.push('/custom-food')} />
106|             <Button title={t('add.createRecipe')} icon="book-outline" small variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/recipe')} />
107|           </View>
108|         </View>
109|       }
110|     />
111|   );
112| }
113| 
114| const RecipeRow = memo(function RecipeRow({
115|   id,
116|   name,
117|   kcal,
118|   grams,
119|   first,
120|   last,
121|   locale,
122| }: {
123|   id: number;
124|   name: string;
125|   kcal: number;
126|   grams: number;
127|   first: boolean;
128|   last: boolean;
129|   locale: Locale;
130| }) {
131|   const { t } = useTranslation();
132|   const hideNumbers = useApp((s) => s.hideNumbers);
133|   return (
134|     <CardRow first={first} last={last}>
135|       <ListRow
136|         title={name}
137|         subtitle={hideNumbers ? `${t('recipe.perServing')}: ${formatNumber(grams, locale)} g` : `${t('recipe.perServing')}: ${formatNumber(kcal, locale)} kcal · ${formatNumber(grams, locale)} g`}
138|         chevron
139|         onPress={() => router.push({ pathname: '/recipe', params: { id: String(id) } })}
140|       />
141|     </CardRow>
142|   );
143| });
144| 
145| const CustomFoodRow = memo(function CustomFoodRow({ food, first, last, locale }: { food: CustomFood; first: boolean; last: boolean; locale: Locale }) {
146|   const hideNumbers = useApp((s) => s.hideNumbers);
147|   return (
148|     <CardRow first={first} last={last}>
149|       <ListRow
150|         title={food.name}
151|         subtitle={`${food.servingLabel}${hideNumbers ? '' : ` · ${formatNumber(food.kcal, locale)} kcal`}${food.brand ? ` · ${food.brand}` : ''}`}
152|         chevron
153|         onPress={() => router.push({ pathname: '/custom-food', params: { id: String(food.id) } })}
154|       />
155|     </CardRow>
156|   );
157| });
```

### FILE: src/app/photo.tsx (commit 95b40886)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from 'expo-crypto';
  3| import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
  4| import * as ImagePicker from 'expo-image-picker';
  5| import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
  6| import { useCallback, useEffect, useRef, useState } from 'react';
  7| import { useTranslation } from 'react-i18next';
  8| import { ActivityIndicator, Alert, Image, Platform, Pressable, View } from 'react-native';
  9| import { Text } from '../components/typography';
 10| 
 11| import { LockedCard } from '../components/LockedCard';
 12| import { PhotoPackCard } from '../components/PhotoPackCard';
 13| import { PortionControl } from '../components/PortionControl';
 14| import { ScanOverlay } from '../components/ScanOverlay';
 15| import { Badge, Body, Button, Card, Chip, ErrorNote, Field, InfoNote, Screen, Segmented, Small, Title } from '../components/ui';
 16| import { AI_PROVIDER } from '../config';
 17| import { addEntries, kvDelete, kvGet, kvSet } from '../db/repo';
 18| import { currentLocale } from '../i18n';
 19| import { analyzePhoto, ApiError, reportAiResult } from '../lib/api';
 20| import { AI_REPORT_NOTE_MAX, AI_REPORT_REASONS, aiReportPayload, type AiReportReason } from '../lib/aiReport';
 21| import { dateParam } from '../lib/dates';
 22| import { todayRoute } from '../lib/diaryNavigation';
 23| import { formatNumber } from '../lib/format';
 24| import { isMealType } from '../lib/meals';
 25| import { getAppUserId, refreshPurchases } from '../lib/purchases';
 26| import { type AiRow, initialRows } from '../lib/aiRows';
 27| import { refreshCredits } from '../lib/credits';
 28| import { creditSourceParts } from '../lib/creditSources';
 29| import { canUseAiPhotos } from '../lib/tiers';
 30| import { MEAL_TYPES, type MealType } from '../lib/types';
 31| import { aiConsentIsCurrent, aiConsentNow, newAiConsent } from '../lib/aiConsent';
 32| import { compressForAnalysis, resizeTarget, SERVER_MAX_BASE64_CHARS } from '../lib/photoCompress';
 33| import { pendingPhotoUri } from '../lib/pendingPhotos';
 34| import { parseDecimal } from '../lib/units';
 35| import { answerUnknown, PHOTO_ATTEMPT_KV, reusableKey } from '../lib/photoAttempt';
 36| import { useApp, useTier } from '../store/app';
 37| import { font, radius, spacing, useColors } from '../theme';
 38| 
 39| 
 40| type Row = AiRow;
 41| 
 42| /** A photo chosen but not yet prepared (compressed) for sending. */
 43| type PhotoAsset = { uri: string; width: number; height: number };
 44| 
 45| /** A photo ready to send. The same idempotency key is reused when retrying it (see src/lib/photoAttempt.ts). */
 46| type Pending = { uri: string; base64: string; key: string; hash: string };
 47| 
 48| type Phase =
 49|   | { kind: 'idle' }
 50|   /** preparing: compressing on the phone; sending: uploaded and being analyzed (one request, no progress). */
 51|   | { kind: 'analyzing'; uri: string; step: 'preparing' | 'sending' }
 52|   /** `key`: the analysis' Idempotency-Key, sent with a report of this result. */
 53|   | { kind: 'results'; uri: string; key: string; rows: Row[]; notes?: string; remaining?: number }
 54|   | { kind: 'error'; uri?: string; message: string; retry?: Pending; retryPhoto?: PhotoAsset };
 55| 
 56| 
 57| /** Grams typed by the user, or null when invalid. */
 58| function typedGrams(row: Row): number | null {
 59|   const g = parseDecimal(row.gramsText);
 60|   return Number.isFinite(g) && g > 0 && g <= 5000 ? g : null;
 61| }
 62| 
 63| export default function PhotoScreen() {
 64|   const { t } = useTranslation();
 65|   const c = useColors();
 66|   const locale = currentLocale();
 67|   const tier = useTier();
 68|   const credits = useApp((s) => s.credits);
 69|   const hideNumbers = useApp((s) => s.hideNumbers);
 70|   const setCredits = useApp((s) => s.setCredits);
 71|   const touchData = useApp((s) => s.touchData);
 72|   const setUndo = useApp((s) => s.setUndo);
 73|   // `pending`: the id of a photo saved earlier to log later (improvement 28), analyzed only if the user
 74|   // asks. Only the id comes in the link; the file is looked up among this phone's saved photos.
 75|   const params = useLocalSearchParams<{ meal?: string; date?: string; pending?: string }>();
 76|   /** The saved photo's file: undefined while it is looked up, null if there is none. */
 77|   const [savedUri, setSavedUri] = useState<string | null | undefined>(params.pending ? undefined : null);
 78|   useEffect(() => {
 79|     if (!params.pending) return;
 80|     let alive = true;
 81|     pendingPhotoUri(params.pending).then((uri) => {
 82|       if (alive) setSavedUri(uri);
 83|     });
 84|     return () => {
 85|       alive = false;
 86|     };
 87|   }, [params.pending]);
 88|   const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : 'snack');
 89|   const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
 90|   const [saving, setSaving] = useState(false);
 91|   const savingRef = useRef(false);
 92| 
 93|   useFocusEffect(
 94|     useCallback(() => {
 95|       refreshCredits();
 96|     }, []),
 97|   );
 98| 
 99|   if (!canUseAiPhotos(tier, credits?.remaining)) {
100|     return (
101|       <Screen>
102|         <LockedCard title={t('photo.lockedTitle')} body={t('photo.lockedBody')} icon="camera" />
103|       </Screen>
104|     );
105|   }
106| 
107|   const errorMessage = (e: unknown) => {
108|     if (e instanceof ApiError) {
109|       if (e.code === 'daily_limit') return t('photo.errors.daily_limit', { limit: e.limit ?? 10 });
110|       if (e.code.startsWith('session_')) return t('photo.errors.session');
111|       const known = [
112|         'not_entitled',
113|         'network',
114|         'not_configured',
115|         'image_too_large',
116|         'in_progress',
117|         'service_busy',
118|         'too_many_requests',
119|         'entitlement_error',
120|         'no_credits',
121|         'ambiguous',
122|         'too_many_failures',
123|         'too_many_in_progress',
124|       ];
125|       if (known.includes(e.code)) return t(`photo.errors.${e.code}`);
126|     }
127|     return t('photo.errors.generic');
128|   };
129| 
130|   /** Explicit permission before any photo is sent to our server and Anthropic. */
131|   const ensureConsent = async (): Promise<boolean> => {
132|     if (aiConsentIsCurrent(await kvGet<unknown>('aiConsent'))) return true;
133|     const body = t('photo.consent.body', { provider: AI_PROVIDER.name });
134|     const accepted =
135|       Platform.OS === 'web'
136|         ? window.confirm(`${t('photo.consent.title')}\n\n${body}`)
137|         : await new Promise<boolean>((resolve) =>
138|             Alert.alert(
139|               t('photo.consent.title'),
140|               body,
141|               [
142|                 { text: t('photo.consent.decline'), style: 'cancel', onPress: () => resolve(false) },
143|                 { text: t('photo.consent.accept'), onPress: () => resolve(true) },
144|               ],
145|               { cancelable: true, onDismiss: () => resolve(false) },
146|             ),
147|           );
148|     if (accepted) await kvSet('aiConsent', newAiConsent());
149|     return accepted;
150|   };
151| 
152|   const send = async (pending: Pending) => {
153|     // The consent is checked again here, at the moment of the upload: a direct retry, a pending photo or a photo chosen
154|     // before the person withdrew it in Settings must not go out.
155|     if (!(await aiConsentNow(() => kvGet<unknown>('aiConsent')))) {
156|       await kvDelete(PHOTO_ATTEMPT_KV).catch(() => {});
157|       setPhase({ kind: 'error', uri: pending.uri, message: t('photo.consent.revoked') });
158|       return;
159|     }
160|     setPhase({ kind: 'analyzing', uri: pending.uri, step: 'sending' });
161|     try {
162|       await kvSet(PHOTO_ATTEMPT_KV, { hash: pending.hash, key: pending.key, at: Date.now() });
163|       const res = await analyzePhoto(pending.base64, locale, pending.key, await getAppUserId());
164|       await kvDelete(PHOTO_ATTEMPT_KV).catch(() => {});
165|       if (typeof res.creditsRemaining === 'number') {
166|         const granted = credits?.granted ?? res.creditsRemaining;
167|         setCredits({ granted, used: Math.max(0, granted - res.creditsRemaining), remaining: res.creditsRemaining });
168|       }
169|       setPhase({
170|         kind: 'results',
171|         uri: pending.uri,
172|         key: pending.key,
173|         notes: res.notes,
174|         remaining: res.remainingToday ?? undefined,
175|         rows: initialRows(res.items),
176|       });
177|     } catch (e) {
178|       if (e instanceof ApiError && (e.code === 'not_entitled' || e.code === 'no_credits')) {
179|         // Purchases may have changed (refund, new pack, Coach months ended): re-read them.
180|         refreshPurchases().then(() => refreshCredits(true));
181|       }
182|       const code = e instanceof ApiError ? e.code : null;
183|       // With an answer (even an error) the key is spent; without one, it is kept for 15 minutes.
184|       if (!answerUnknown(code)) await kvDelete(PHOTO_ATTEMPT_KV).catch(() => {});
185|       const retryable =
186|         code !== null &&
187|         [
188|           'network',
189|           'in_progress',
190|           'too_many_in_progress',
191|           'ai_error',
192|           'ambiguous',
193|           'service_busy',
194|           'entitlement_error',
195|           'session_invalid',
196|           'session_expired',
197|         ].includes(code);
198|       // The server stores the answer to each Idempotency-Key and repeats it. Only without an answer
199|       // (network) or while it is still running is the same key reused; otherwise a retry is a new
200|       // analysis with a new key.
201|       const retry = answerUnknown(code) ? pending : { ...pending, key: randomUUID() };
202|       setPhase({ kind: 'error', uri: pending.uri, message: errorMessage(e), retry: retryable ? retry : undefined });
203|     }
204|   };
205| 
206|   const pick = async (source: 'camera' | 'library') => {
207|     let result: ImagePicker.ImagePickerResult;
208|     try {
209|       if (!(await ensureConsent())) return;
210|       if (source === 'camera') {
211|         const perm = await ImagePicker.requestCameraPermissionsAsync();
212|         if (!perm.granted) {
213|           setPhase({ kind: 'error', message: t('photo.errors.camera') });
214|           return;
215|         }
216|         result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
217|       } else {
218|         result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
219|       }
220|     } catch {
221|       // The consent could not be read or saved, or the camera/library failed: say so instead of doing nothing.
222|       setPhase({ kind: 'error', message: t('photo.errors.generic') });
223|       return;
224|     }
225|     if (result.canceled || !result.assets?.[0]) return;
226|     await analyze(result.assets[0]);
227|   };
228| 
229|   /** A photo saved to log later: same consent, compression and credits as a new one. */
230|   const analyzeSaved = async (uri: string) => {
231|     try {
232|       if (!(await ensureConsent())) return;
233|     } catch {
234|       setPhase({ kind: 'error', uri, message: t('photo.errors.generic') });
235|       return;
236|     }
237|     const size = await new Promise<{ width: number; height: number } | null>((resolve) =>
238|       Image.getSize(
239|         uri,
240|         (width, height) => resolve({ width, height }),
241|         () => resolve(null),
242|       ),
243|     );
244|     if (!size) {
245|       setPhase({ kind: 'error', uri, message: t('photo.errors.generic') });
246|       return;
247|     }
248|     await analyze({ uri, ...size });
249|   };
250| 
251|   const analyze = async (asset: { uri: string; width: number; height: number }) => {
252|     setPhase({ kind: 'analyzing', uri: asset.uri, step: 'preparing' });
253|     let base64: string;
254|     try {
255|       // JPEG, ≤ 1024 px, aiming at ≤ 300 KB (photoCompress.ts): faster upload and cheaper analysis.
256|       const photo = await compressForAnalysis(async (maxSide, quality) => {
257|         let context = ImageManipulator.manipulate(asset.uri);
258|         const size = resizeTarget(asset.width, asset.height, maxSide);
259|         if (size) context = context.resize(size);
260|         const image = await context.renderAsync();
261|         const saved = await image.saveAsync({ compress: quality, format: SaveFormat.JPEG, base64: true });
262|         if (!saved.base64) throw new Error('no base64');
263|         return saved.base64;
264|       });
265|       if (photo.base64.length > SERVER_MAX_BASE64_CHARS) {
266|         setPhase({ kind: 'error', uri: asset.uri, message: t('photo.errors.image_too_large') });
267|         return;
268|       }
269|       base64 = photo.base64;
270|     } catch {
271|       setPhase({ kind: 'error', uri: asset.uri, message: t('photo.errors.generic'), retryPhoto: asset });
272|       return;
273|     }
274|     let pending: Pending;
275|     try {
276|       // The same photo sent again within 15 minutes, with no answer yet, keeps its key: never charged twice.
277|       const hash = await digestStringAsync(CryptoDigestAlgorithm.SHA256, base64);
278|       const key = reusableKey(await kvGet(PHOTO_ATTEMPT_KV), hash, Date.now()) ?? randomUUID();
279|       pending = { uri: asset.uri, base64, key, hash };
280|     } catch {
281|       // Nothing was sent: the screen must not stay on «preparing».
282|       setPhase({ kind: 'error', uri: asset.uri, message: t('photo.errors.generic'), retryPhoto: asset });
283|       return;
284|     }
285|     await send(pending);
286|   };
287| 
288|   /** Nutrients scaled to the grams the user typed (invalid input blocks saving; see `invalidRows`). */
289|   const scaled = (row: Row) => {
290|     const grams = typedGrams(row) ?? row.grams;
291|     const f = row.grams > 0 ? grams / row.grams : 1;
292|     return { grams, kcal: row.calories * f, protein: row.protein * f, carbs: row.carbs * f, fat: row.fat * f };
293|   };
294| 
295|   const updateRow = (index: number, patch: Partial<Row>) => {
296|     if (phase.kind !== 'results') return;
297|     setPhase({ ...phase, rows: phase.rows.map((r, i) => (i === index ? { ...r, ...patch } : r)) });
298|   };
299| 
300|   const addSelected = async () => {
301|     if (phase.kind !== 'results') return;
302|     const date = dateParam(params.date);
303|     const stamp = Date.now();
304|     const rows = phase.rows.filter((r) => r.selected);
305|     if (rows.length === 0 || rows.some((r) => typedGrams(r) === null)) return;
306|     // A second tap before the next render would log the meal twice (point 84): the ref changes at once, state does not.
307|     if (savingRef.current) return;
308|     savingRef.current = true;
309|     setSaving(true);
310|     try {
311|       const ids = await addEntries(
312|         rows.map((r, i) => {
313|           const s = scaled(r);
314|           return {
315|             date,
316|             meal,
317|             foodKey: `ai:${stamp}-${i}`,
318|             name: r.name,
319|             brand: null,
320|             grams: s.grams,
321|             servingLabel: `${formatNumber(s.grams, locale)} g`,
322|             quantity: 1,
323|             kcal: s.kcal,
324|             protein: s.protein,
325|             carbs: s.carbs,
326|             fat: s.fat,
327|           };
328|         }),
329|       );
330|       touchData();
331|       setUndo({ message: t('plateBuilder.saved', { count: ids.length, meal: t(`meals.${meal}`) }), ids });
332|       router.dismissTo(todayRoute(date));
333|     } finally {
334|       savingRef.current = false;
335|       setSaving(false);
336|     }
337|   };
338| 
339|   const selectedCount = phase.kind === 'results' ? phase.rows.filter((r) => r.selected).length : 0;
340|   const outOfCredits = credits?.remaining === 0;
341|   const invalidRows = phase.kind === 'results' && phase.rows.some((r) => r.selected && typedGrams(r) === null);
342| 
343|   return (
344|     <Screen>
345|       {credits && <Small style={{ textAlign: 'center' }}>{t('credits.remaining', { count: credits.remaining })}</Small>}
346|       {credits?.sources && credits.remaining > 0 ? (
347|         <Small style={{ textAlign: 'center' }}>
348|           {creditSourceParts(credits.sources)
349|             .map((p) => t(`credits.from.${p.key}`, { count: p.count }))
350|             .join(' · ')}
351|         </Small>
352|       ) : null}
353|       {outOfCredits && <PhotoPackCard emphasis />}
354| 
355|       {phase.kind === 'idle' && savedUri ? (
356|         <View style={{ gap: spacing.md }}>
357|           <View style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
358|             <Image
359|               source={{ uri: savedUri }}
360|               style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: c.surfaceAlt }}
361|               resizeMode="cover"
362|               accessible
363|               accessibilityLabel={t('pending.yourPhoto')}
364|             />
365|           </View>
366|           <Button title={t('photo.analyzeSaved')} icon="sparkles-outline" onPress={() => analyzeSaved(savedUri)} disabled={outOfCredits} />
367|           <Small>{t('photo.analyzeSavedHint')}</Small>
368|         </View>
369|       ) : null}
370| 
371|       {phase.kind === 'idle' && savedUri === null && (
372|         <Card style={{ alignItems: 'center', gap: spacing.lg }}>
373|           <View style={{ backgroundColor: c.primarySoft, borderRadius: 999, padding: spacing.lg }}>
374|             <Ionicons name="camera" size={40} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
375|           </View>
376|           <Body center>{t('photo.intro')}</Body>
377|           <Small style={{ textAlign: 'center' }}>{t('photo.tips')}</Small>
378|         </Card>
379|       )}
380| 
381|       {'uri' in phase && phase.uri ? (
382|         <View style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
383|           <Image
384|             source={{ uri: phase.uri }}
385|             style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: c.surfaceAlt }}
386|             resizeMode="cover"
387|             accessible
388|             accessibilityLabel={t('pending.yourPhoto')}
389|           />
390|           {phase.kind === 'analyzing' && <ScanOverlay />}
391|         </View>
392|       ) : null}
393| 
394|       {phase.kind === 'analyzing' && <AnalyzingStatus step={phase.step} />}
395| 
396|       {phase.kind === 'error' && (
397|         <ErrorNote
398|           text={phase.message}
399|           retryLabel={t('common.retry')}
400|           onRetry={phase.retry || phase.retryPhoto ? () => (phase.retry ? send(phase.retry) : phase.retryPhoto && analyze(phase.retryPhoto)) : undefined}
401|         />
402|       )}
403| 
404|       {phase.kind === 'results' && (
405|         <>
406|           <Title>{t('photo.resultsTitle')}</Title>
407|           {phase.rows.length === 0 ? (
408|             <Body muted>{t('photo.nothingFound')}</Body>
409|           ) : (
410|             <>
411|               <Small>{t('photo.adjust')}</Small>
412|               {phase.rows.map((row, i) => {
413|                 const s = scaled(row);
414|                 return (
415|                   <Card key={i} style={{ gap: spacing.sm, opacity: row.selected ? 1 : 0.55 }}>
416|                     <Pressable
417|                       onPress={() => updateRow(i, { selected: !row.selected })}
418|                       accessibilityRole="checkbox"
419|                       accessibilityState={{ checked: row.selected }}
420|                       aria-checked={row.selected}
421|                       style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
422|                     >
423|                       <Ionicons name={row.selected ? 'checkbox' : 'square-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
424|                       <View style={{ flex: 1, gap: 2 }}>
425|                         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{row.name}</Text>
426|                         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{row.portion}</Text>
427|                       </View>
428|                       <Badge
429|                         label={t(`photo.confidence.${row.confidence}`)}
430|                         color={row.confidence === 'low' ? c.warningText : c.success}
431|                       />
432|                     </Pressable>
433|                     {row.check === 'inconsistent' && (
434|                       <Text style={{ color: c.warningText, fontSize: font.small }} accessibilityRole="alert">
435|                         {t('photo.checkValues')}
436|                       </Text>
437|                     )}
438|                     {row.selected && (
439|                       <PortionControl
440|                         gramsText={row.gramsText}
441|                         onChange={(v) => updateRow(i, { gramsText: v })}
442|                         estimateGrams={row.grams}
443|                         label={t('photo.gramsOf', { name: row.name })}
444|                         error={typedGrams(row) === null ? t('common.invalidNumber') : null}
445|                       />
446|                     )}
447|                     {!hideNumbers && (
448|                     <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
449|                       <Small style={{ flex: 1 }}>
450|                         {`${t('macros.protein')} ${formatNumber(s.protein, locale, 1)} g · ${t('macros.carbs')} ${formatNumber(s.carbs, locale, 1)} g · ${t('macros.fat')} ${formatNumber(s.fat, locale, 1)} g`}
451|                       </Small>
452|                       <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
453|                         {formatNumber(s.kcal, locale)} {t('common.kcal')}
454|                       </Text>
455|                     </View>
456|                     )}
457|                   </Card>
458|                 );
459|               })}
460|             </>
461|           )}
462|           {phase.notes ? <Body muted>{phase.notes}</Body> : null}
463|           <Small>{t('photo.disclaimer')}</Small>
464|           {phase.remaining !== undefined && <Small>{t('photo.remaining', { count: phase.remaining })}</Small>}
465| 
466|           {phase.rows.length > 0 && (
467|             <>
468|               <Segmented<MealType>
469|                 value={meal}
470|                 onChange={setMeal}
471|                 options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))}
472|               />
473|               <Button
474|                 title={t('photo.addSelected', { count: selectedCount })}
475|                 icon="add"
476|                 onPress={addSelected}
477|                 loading={saving}
478|                 disabled={selectedCount === 0 || invalidRows}
479|               />
480|             </>
481|           )}
482|           <ReportResult key={phase.key} rows={phase.rows} requestKey={phase.key} />
483|         </>
484|       )}
485| 
486|       {phase.kind !== 'analyzing' && (
487|         <View style={{ gap: spacing.md }}>
488|           <Button
489|             title={phase.kind === 'idle' ? t('photo.takePhoto') : t('photo.another')}
490|             icon="camera"
491|             variant={phase.kind === 'results' ? 'secondary' : 'primary'}
492|             onPress={() => pick('camera')}
493|             disabled={outOfCredits}
494|           />
495|           <Button
496|             title={t('photo.pickPhoto')}
497|             icon="images-outline"
498|             variant="secondary"
499|             onPress={() => pick('library')}
500|             disabled={outOfCredits}
501|           />
502|         </View>
503|       )}
504|     </Screen>
505|   );
506| }
507| 
508| /** What is happening while a photo is analyzed, in words (no made-up percentage). */
509| function AnalyzingStatus({ step }: { step: 'preparing' | 'sending' }) {
510|   const { t } = useTranslation();
511|   const c = useColors();
512|   const [slow, setSlow] = useState(false);
513|   // Mounted for the whole wait (both steps), so this measures the total time.
514|   useEffect(() => {
515|     const timer = setTimeout(() => setSlow(true), 20_000);
516|     return () => clearTimeout(timer);
517|   }, []);
518|   return (
519|     <View style={{ gap: spacing.sm, alignItems: 'center' }}>
520|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, justifyContent: 'center' }}>
521|         <ActivityIndicator color={c.primary} />
522|         <Body accessibilityLiveRegion="polite">{step === 'preparing' ? t('photo.preparing') : t('photo.analyzing')}</Body>
523|       </View>
524|       {slow && <Small style={{ textAlign: 'center' }}>{t('photo.slow')}</Small>}
525|     </View>
526|   );
527| }
528| 
529| /**
530|  * «Reportar un problema con este resultado» (src/lib/aiReport.ts): a reason, an optional note and what the
531|  * AI answered go to the server, never the photo. Starts closed; one report per result.
532|  */
533| function ReportResult({ rows, requestKey }: { rows: readonly Row[]; requestKey: string }) {
534|   const { t } = useTranslation();
535|   const c = useColors();
536|   const [open, setOpen] = useState(false);
537|   const [reason, setReason] = useState<AiReportReason | null>(null);
538|   const [note, setNote] = useState('');
539|   const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
540| 
541|   if (status === 'sent') return <InfoNote icon="checkmark-circle-outline" text={t('photo.report.sent')} />;
542|   if (!open) return <Button title={t('photo.report.open')} icon="flag-outline" variant="ghost" small onPress={() => setOpen(true)} />;
543| 
544|   const submit = async () => {
545|     if (!reason) return;
546|     setStatus('sending');
547|     try {
548|       await reportAiResult(aiReportPayload(reason, note, requestKey, rows));
549|       setStatus('sent');
550|     } catch {
551|       setStatus('error');
552|     }
553|   };
554| 
555|   return (
556|     <Card style={{ gap: spacing.md }}>
557|       <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }} accessibilityRole="header">
558|         {t('photo.report.title')}
559|       </Text>
560|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
561|         {AI_REPORT_REASONS.map((r) => (
562|           <Chip key={r} label={t(`photo.report.reasons.${r}`)} selected={reason === r} tone="strong" onPress={() => setReason(r)} />
563|         ))}
564|       </View>
565|       <Field
566|         label={`${t('photo.report.note')} (${t('common.optional')})`}
567|         value={note}
568|         onChangeText={setNote}
569|         multiline
570|         maxLength={AI_REPORT_NOTE_MAX}
571|       />
572|       <Small>{t('photo.report.privacy')}</Small>
573|       {status === 'error' && <ErrorNote text={t('photo.report.error')} />}
574|       <Button title={t('photo.report.send')} icon="send-outline" onPress={submit} loading={status === 'sending'} disabled={!reason} />
575|       <Button title={t('common.cancel')} variant="ghost" small onPress={() => setOpen(false)} />
576|     </Card>
577|   );
578| }
```

### FILE: src/app/plate.tsx (commit b81cd5c0)
```tsx
  1| import { router, Stack } from 'expo-router';
  2| import { useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, StyleSheet, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { FoodArt } from '../components/FoodArt';
  8| import { PlateCard } from '../components/PlateCard';
  9| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
 10| import { Button, Card, EmptyState, IconButton, PageHeader, Screen, SectionTitle, Segmented, Small } from '../components/ui';
 11| import { addEntries } from '../db/repo';
 12| import { currentLocale } from '../i18n';
 13| import { formatDateLong, formatNumber } from '../lib/format';
 14| import { todayRoute } from '../lib/diaryNavigation';
 15| import { foodArtFor } from '../lib/foodArt';
 16| import { foodPhotoFor } from '../lib/foodPhotoMatch';
 17| import { PLATE_DRAFT_MAX, plateDraftView, plateEntries } from '../lib/plateDraft';
 18| import { MEAL_TYPES, type MealType } from '../lib/types';
 19| import { useApp } from '../store/app';
 20| import { usePlateDraft } from '../store/plateDraft';
 21| import { font, radius, spacing, useColors } from '../theme';
 22| 
 23| const NBSP = ' ';
 24| 
 25| /**
 26|  * «Arma tu plato» (improvement 4): the foods of one meal put together before saving, with the total and
 27|  * the Plato Come Feliz card. Nothing reaches the diary until «Guardar»; then every food is saved at once
 28|  * (all or nothing) and Today offers to undo exactly those entries.
 29|  */
 30| export default function PlateScreen() {
 31|   const { t } = useTranslation();
 32|   const c = useColors();
 33|   const locale = currentLocale();
 34|   const { meal, date, items, remove, clear, setMeal } = usePlateDraft();
 35|   const touchData = useApp((s) => s.touchData);
 36|   const setUndo = useApp((s) => s.setUndo);
 37|   const hideNumbers = useApp((s) => s.hideNumbers);
 38|   const savingRef = useRef(false);
 39|   const [saving, setSaving] = useState(false);
 40|   const view = plateDraftView(items);
 41|   const n = (v: number) => formatNumber(v, locale);
 42|   const mealName = t(`meals.${meal}`);
 43| 
 44|   const addFood = () => router.push({ pathname: '/add', params: { meal, date, mode: 'plate' } });
 45| 
 46|   const save = async () => {
 47|     if (items.length === 0 || savingRef.current) return;
 48|     savingRef.current = true;
 49|     setSaving(true);
 50|     try {
 51|       const ids = await addEntries(plateEntries(items, meal, date));
 52|       touchData();
 53|       setUndo({ message: t('plateBuilder.saved', { count: ids.length, meal: mealName }), ids });
 54|       clear();
 55|       router.dismissTo(todayRoute(date));
 56|     } catch (error) {
 57|       console.warn('Plate not saved', error);
 58|       Alert.alert(t('plateBuilder.saveError'));
 59|     } finally {
 60|       savingRef.current = false;
 61|       setSaving(false);
 62|     }
 63|   };
 64| 
 65|   const discard = () => {
 66|     if (items.length === 0) return router.back();
 67|     Alert.alert(t('plateBuilder.discardConfirm'), undefined, [
 68|       { text: t('common.cancel'), style: 'cancel' },
 69|       {
 70|         text: t('plateBuilder.discard'),
 71|         style: 'destructive',
 72|         onPress: () => {
 73|           clear();
 74|           router.back();
 75|         },
 76|       },
 77|     ]);
 78|   };
 79| 
 80|   return (
 81|     <Screen>
 82|       <Stack.Screen options={{ title: '' }} />
 83|       <PageHeader eyebrow={t('plateBuilder.eyebrow')} title={t('plateBuilder.title', { meal: mealName })} subtitle={date ? formatDateLong(date, locale) : undefined} />
 84|       {/* The meal of the plate can be changed before saving (point 77); it starts as the one of this time of day. */}
 85|       <Segmented<MealType> value={meal} onChange={setMeal} snug options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))} />
 86|       <Small>{t('plateBuilder.intro')}</Small>
 87| 
 88|       {items.length === 0 ? (
 89|         <EmptyState icon="restaurant-outline" object={HIGGSFIELD_EMPTY.emptyPlate} text={t('plateBuilder.empty')} />
 90|       ) : (
 91|         <>
 92|           {!hideNumbers && (
 93|             <View
 94|               accessible
 95|               accessibilityLabel={t('meal.totalsA11y', { kcal: n(view.totals.kcal), protein: n(view.totals.protein), carbs: n(view.totals.carbs), fat: n(view.totals.fat) })}
 96|               style={{ backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: spacing.lg, gap: spacing.sm }}
 97|             >
 98|               <Text style={{ color: c.text, fontSize: font.body, fontVariant: ['tabular-nums'] }}>
 99|                 <Text style={{ fontSize: font.hero, fontWeight: '700' }}>{n(view.totals.kcal)}</Text>
100|                 {`${NBSP}${t('common.kcal')}`}
101|               </Text>
102|               <Small>{t('plateBuilder.macros', { protein: n(view.totals.protein), carbs: n(view.totals.carbs), fat: n(view.totals.fat) })}</Small>
103|             </View>
104|           )}
105| 
106|           {view.plate && <PlateCard plate={view.plate} />}
107| 
108|           <Card style={{ paddingVertical: spacing.xs }}>
109|             <View style={{ paddingTop: spacing.md }}>
110|               <SectionTitle>{t('meal.foods', { count: items.length })}</SectionTitle>
111|             </View>
112|             {items.map((e, i) => (
113|               <View
114|                 key={`${e.foodKey}-${i}`}
115|                 style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, paddingVertical: spacing.sm, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border }}
116|               >
117|                 <FoodArt kind={foodArtFor({ name: e.name, group: e.group })} photo={foodPhotoFor(e.foodKey)} width={48} rounded={radius.md} />
118|                 <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
119|                   <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{e.name}</Text>
120|                   <Text style={{ color: c.textMuted, fontSize: font.meta }}>
121|                     {e.quantity === 1 ? e.servingLabel : `${formatNumber(e.quantity, locale, 2)} × ${e.servingLabel}`}
122|                     {hideNumbers ? '' : ` · ${n(e.kcal)}${NBSP}${t('common.kcal')}`}
123|                   </Text>
124|                 </View>
125|                 <IconButton icon="close-circle-outline" label={t('plateBuilder.remove', { name: e.name })} onPress={() => remove(i)} />
126|               </View>
127|             ))}
128|           </Card>
129|         </>
130|       )}
131| 
132|       <View style={{ gap: spacing.sm }}>
133|         {items.length < PLATE_DRAFT_MAX ? (
134|           <Button title={t('plateBuilder.add')} variant={items.length ? 'secondary' : 'primary'} icon="add" onPress={addFood} style={{ borderRadius: radius.lg }} />
135|         ) : (
136|           <Small>{t('plateBuilder.full', { max: PLATE_DRAFT_MAX })}</Small>
137|         )}
138|         {items.length > 0 && (
139|           <Button title={t('plateBuilder.save', { meal: mealName })} icon="checkmark" onPress={save} loading={saving} style={{ borderRadius: radius.lg }} />
140|         )}
141|         <Button title={items.length ? t('plateBuilder.discard') : t('common.cancel')} variant="ghost" onPress={discard} />
142|       </View>
143|     </Screen>
144|   );
145| }
```

### FILE: src/app/protein-split.tsx (commit 47bdf025)
```tsx
  1| import { router, Stack } from 'expo-router';
  2| import { useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { StyleSheet, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { MacrosLockedScreen, useMacrosAdvanced } from '../components/MacrosLock';
  8| import { Button, Card, Chip, IconButton, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
  9| import { currentLocale } from '../i18n';
 10| import { formatNumber } from '../lib/format';
 11| import { PROTEIN_MEAL_MAX, PROTEIN_STEP, SPLIT_SUGGESTIONS, splitTotal, stepMeal, suggestSplit, type ProteinSplit, type SplitSuggestion } from '../lib/proteinSplit';
 12| import { MEAL_TYPES } from '../lib/types';
 13| import { useApp } from '../store/app';
 14| import { font, spacing, type, useColors } from '../theme';
 15| 
 16| /**
 17|  * «Proteína por comida» (Avanzado, improvement 19): the person decides how much of the day's protein
 18|  * goes in each meal. A few ideas fill the meals in one tap; any meal can then be moved by 5 g. It is a
 19|  * guide only: the day's protein goal doesn't change.
 20|  */
 21| export default function ProteinSplitScreen() {
 22|   // Macros Avanzada (audit E4): checked here, not only by the rows on Hoy, Metas and the meal screen.
 23|   return useMacrosAdvanced() ? <ProteinSplitEditor /> : <ProteinSplitLocked />;
 24| }
 25| 
 26| /**
 27|  * Without Macros Avanzada: the locked state and, if the person had set a split before, that split read-only (what they
 28|  * already have stays viewable, §7.24) with the option to turn it off.
 29|  */
 30| function ProteinSplitLocked() {
 31|   const { t } = useTranslation();
 32|   const c = useColors();
 33|   const locale = currentLocale();
 34|   const saved = useApp((s) => s.proteinSplit);
 35|   const setProteinSplit = useApp((s) => s.setProteinSplit);
 36|   const hideNumbers = useApp((s) => s.hideNumbers);
 37|   return (
 38|     <MacrosLockedScreen feature="proteinSplit">
 39|       {saved && (
 40|         <Card style={{ gap: spacing.sm }}>
 41|           <Text accessibilityRole="header" style={{ color: c.text, ...type.subtitle }}>
 42|             {t('proteinSplit.savedTitle')}
 43|           </Text>
 44|           {!hideNumbers &&
 45|             MEAL_TYPES.map((meal) => {
 46|               const name = t(`meals.${meal}`);
 47|               return (
 48|                 <Text key={meal} accessibilityLabel={t('proteinSplit.mealA11y', { meal: name, grams: formatNumber(saved[meal], locale) })} style={{ color: c.text, ...type.body }}>
 49|                   {`${name}: ${formatNumber(saved[meal], locale)} g`}
 50|                 </Text>
 51|               );
 52|             })}
 53|           <Button title={t('proteinSplit.turnOff')} variant="ghost" icon="close" onPress={() => void setProteinSplit(null).then(() => router.back())} />
 54|         </Card>
 55|       )}
 56|     </MacrosLockedScreen>
 57|   );
 58| }
 59| 
 60| function ProteinSplitEditor() {
 61|   const { t } = useTranslation();
 62|   const c = useColors();
 63|   const locale = currentLocale();
 64|   const goals = useApp((s) => s.goals);
 65|   const saved = useApp((s) => s.proteinSplit);
 66|   const setProteinSplit = useApp((s) => s.setProteinSplit);
 67|   const goal = Math.round(goals?.protein ?? 0);
 68|   const [split, setSplit] = useState<ProteinSplit>(() => saved ?? suggestSplit('balanced', goal));
 69|   const [saving, setSaving] = useState(false);
 70| 
 71|   const total = splitTotal(split);
 72|   const n = (v: number) => formatNumber(v, locale);
 73| 
 74|   const save = async () => {
 75|     setSaving(true);
 76|     try {
 77|       await setProteinSplit(split);
 78|       router.back();
 79|     } finally {
 80|       setSaving(false);
 81|     }
 82|   };
 83| 
 84|   const turnOff = async () => {
 85|     await setProteinSplit(null);
 86|     router.back();
 87|   };
 88| 
 89|   return (
 90|     <Screen>
 91|       <Stack.Screen options={{ title: '' }} />
 92|       <PageHeader eyebrow={t('proteinSplit.eyebrow')} title={t('proteinSplit.title')} subtitle={t('proteinSplit.subtitle')} />
 93| 
 94|       <View style={{ gap: spacing.md }}>
 95|         <SectionTitle>{t('proteinSplit.ideas')}</SectionTitle>
 96|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
 97|           {(Object.keys(SPLIT_SUGGESTIONS) as SplitSuggestion[]).map((kind) => {
 98|             const idea = suggestSplit(kind, goal);
 99|             return (
100|               <Chip
101|                 key={kind}
102|                 tone="strong"
103|                 label={t(`proteinSplit.suggestion.${kind}`)}
104|                 selected={MEAL_TYPES.every((m) => idea[m] === split[m])}
105|                 onPress={() => setSplit(idea)}
106|               />
107|             );
108|           })}
109|         </View>
110|       </View>
111| 
112|       <Card style={{ paddingVertical: spacing.xs }}>
113|         {MEAL_TYPES.map((meal, i) => {
114|           const name = t(`meals.${meal}`);
115|           return (
116|             <View
117|               key={meal}
118|               style={{
119|                 flexDirection: 'row',
120|                 alignItems: 'center',
121|                 gap: spacing.sm,
122|                 minHeight: 56,
123|                 borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
124|                 borderTopColor: c.border,
125|               }}
126|             >
127|               <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
128|               <IconButton
129|                 icon="remove-circle-outline"
130|                 label={t('proteinSplit.less', { meal: name, step: PROTEIN_STEP })}
131|                 onPress={() => setSplit((s) => stepMeal(s, meal, -PROTEIN_STEP))}
132|                 disabled={split[meal] <= 0}
133|               />
134|               <Text
135|                 accessibilityLabel={t('proteinSplit.mealA11y', { meal: name, grams: n(split[meal]) })}
136|                 style={{ minWidth: 64, textAlign: 'center', color: c.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}
137|               >
138|                 {`${n(split[meal])} g`}
139|               </Text>
140|               <IconButton
141|                 icon="add-circle-outline"
142|                 label={t('proteinSplit.more', { meal: name, step: PROTEIN_STEP })}
143|                 onPress={() => setSplit((s) => stepMeal(s, meal, PROTEIN_STEP))}
144|                 disabled={split[meal] >= PROTEIN_MEAL_MAX}
145|               />
146|             </View>
147|           );
148|         })}
149|       </Card>
150| 
151|       <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
152|         {total === goal ? t('proteinSplit.totalMatches', { total: n(total) }) : t('proteinSplit.total', { total: n(total), goal: n(goal) })}
153|       </Text>
154|       <Small>{t('proteinSplit.note')}</Small>
155| 
156|       <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} disabled={total <= 0} />
157|       {saved && <Button title={t('proteinSplit.turnOff')} variant="ghost" icon="close" onPress={turnOff} />}
158|     </Screen>
159|   );
160| }
```

### FILE: src/app/recipe.tsx (commit b81cd5c0)
```tsx
  1| import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
  2| import { useCallback, useEffect, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, Platform, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { TANDA3_OBJECTS } from '../components/approvedObjects';
  8| import { Button, Card, Divider, EmptyState, ErrorNote, Field, IconButton, Screen, SectionTitle, Small } from '../components/ui';
  9| import { deleteRecipe, getRecipe, saveRecipe } from '../db/repo';
 10| import i18n, { currentLocale } from '../i18n';
 11| import { recipePerServing, recipeTotalGrams } from '../lib/foods';
 12| import { formatNumber } from '../lib/format';
 13| import { loadKeepingData } from '../lib/loadGuard';
 14| import { sumTotals } from '../lib/nutrition';
 15| import { parseDecimal } from '../lib/units';
 16| import { isValidCookedGrams, isValidServings } from '../lib/validate';
 17| import { discardSavedRecipeDraft, loadSavedRecipeDraft, useRecipeDraft } from '../store/recipeDraft';
 18| import { useApp } from '../store/app';
 19| import { font, spacing, useColors } from '../theme';
 20| 
 21| export default function RecipeScreen() {
 22|   const { t } = useTranslation();
 23|   const c = useColors();
 24|   const locale = currentLocale();
 25|   const hideNumbers = useApp((s) => s.hideNumbers);
 26|   const routeParams = useLocalSearchParams<{ id?: string; meal?: string; date?: string }>();
 27|   // Captured once: returning here from the ingredient picker (router.dismissTo) resets the route params.
 28|   const [params] = useState(routeParams);
 29|   const editingId = params.id ? Number(params.id) : undefined;
 30|   const draft = useRecipeDraft();
 31|   const servingsText = draft.servingsText;
 32|   const [submitted, setSubmitted] = useState(false);
 33|   const [saving, setSaving] = useState(false);
 34|   /** The recipe being edited no longer exists: nothing is shown, so a stale draft can't overwrite another one. */
 35|   const [notFound, setNotFound] = useState(false);
 36| 
 37|   /** Reading the recipe (or its saved draft) failed: only the note is shown, never a blank form that could be saved over it. */
 38|   const [loadError, setLoadError] = useState(false);
 39|   const alive = useRef(true);
 40| 
 41|   // Initialize the draft once; it survives while ingredients are picked on other screens.
 42|   // If the app was closed with unsaved changes to this recipe, offer to continue them.
 43|   const init = useCallback(() => {
 44|     void loadKeepingData(
 45|       () => Promise.all([editingId ? getRecipe(editingId) : Promise.resolve(null), loadSavedRecipeDraft(editingId)]),
 46|       ([recipe, saved]) => {
 47|         if (editingId && !recipe) {
 48|           setNotFound(true);
 49|           return;
 50|         }
 51|         const { start, resume } = useRecipeDraft.getState();
 52|         start(recipe ?? undefined);
 53|         if (!saved) return;
 54|         const title = i18n.t('recipe.resumeTitle');
 55|         const body = i18n.t('recipe.resumeBody');
 56|         if (Platform.OS === 'web') {
 57|           if (window.confirm(`${title}\n\n${body}`)) resume(saved);
 58|           else discardSavedRecipeDraft(editingId);
 59|           return;
 60|         }
 61|         Alert.alert(
 62|           title,
 63|           body,
 64|           [
 65|             { text: i18n.t('recipe.discard'), style: 'destructive', onPress: () => discardSavedRecipeDraft(editingId) },
 66|             { text: i18n.t('recipe.resume'), onPress: () => resume(saved) },
 67|           ],
 68|           { cancelable: false },
 69|         );
 70|       },
 71|       setLoadError,
 72|       () => alive.current,
 73|     );
 74|   }, [editingId]);
 75|   useEffect(() => {
 76|     alive.current = true;
 77|     init();
 78|     return () => {
 79|       alive.current = false;
 80|     };
 81|   }, [init]);
 82| 
 83|   const servings = parseDecimal(servingsText);
 84|   // Same rules everywhere a recipe is used (src/lib/validate.ts): any number of servings above 0.
 85|   const validServings = isValidServings(servings);
 86|   const cookedText = draft.cookedGramsText.trim();
 87|   const cookedGrams = cookedText === '' ? null : parseDecimal(cookedText);
 88|   const validCooked = cookedGrams === null || isValidCookedGrams(cookedGrams);
 89|   const totals = sumTotals(draft.items);
 90|   const rawGrams = recipeTotalGrams(draft);
 91|   const perServing = recipePerServing({
 92|     items: draft.items,
 93|     servings: validServings ? servings : 1,
 94|     cookedGrams: validCooked ? cookedGrams : null,
 95|   });
 96|   const nameError = submitted && !draft.name.trim() ? t('common.required') : null;
 97| 
 98|   // Ask before leaving with unsaved changes (back button, swipe, or the header arrow).
 99|   const navigation = useNavigation();
100|   const leaving = useRef(false);
101|   useEffect(
102|     () =>
103|       navigation.addListener('beforeRemove', (e) => {
104|         if (leaving.current || !useRecipeDraft.getState().dirty) return;
105|         e.preventDefault();
106|         Alert.alert(t('recipe.discardTitle'), undefined, [
107|           { text: t('common.cancel'), style: 'cancel' },
108|           {
109|             text: t('recipe.discard'),
110|             style: 'destructive',
111|             onPress: () => {
112|               leaving.current = true;
113|               discardSavedRecipeDraft(editingId);
114|               navigation.dispatch(e.data.action);
115|             },
116|           },
117|         ]);
118|       }),
119|     [navigation, t, editingId],
120|   );
121| 
122|   const save = async () => {
123|     setSubmitted(true);
124|     if (!draft.name.trim() || !validServings || !validCooked || draft.items.length === 0) return;
125|     setSaving(true);
126|     leaving.current = true;
127|     try {
128|       const id = await saveRecipe({ id: draft.id, name: draft.name.trim(), servings, cookedGrams, items: draft.items });
129|       await discardSavedRecipeDraft(editingId);
130|       if (!editingId && params.meal) {
131|         router.replace({ pathname: '/food', params: { key: `recipe:${id}`, meal: params.meal, date: params.date } });
132|       } else {
133|         router.back();
134|       }
135|     } catch (e) {
136|       leaving.current = false;
137|       throw e;
138|     } finally {
139|       setSaving(false);
140|     }
141|   };
142| 
143|   const remove = () => {
144|     if (!editingId) return;
145|     Alert.alert(t('recipe.deleteConfirm'), undefined, [
146|       { text: t('common.cancel'), style: 'cancel' },
147|       {
148|         text: t('common.delete'),
149|         style: 'destructive',
150|         onPress: async () => {
151|           leaving.current = true;
152|           await deleteRecipe(editingId);
153|           await discardSavedRecipeDraft(editingId);
154|           router.back();
155|         },
156|       },
157|     ]);
158|   };
159| 
160|   const f = (n: number, d = 0) => formatNumber(n, locale, d);
161| 
162|   if (loadError) {
163|     return (
164|       <Screen>
165|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={init} />
166|       </Screen>
167|     );
168|   }
169| 
170|   if (notFound) {
171|     return (
172|       <Screen>
173|         <EmptyState icon="alert-circle-outline" text={t('food.notFound')} />
174|       </Screen>
175|     );
176|   }
177| 
178|   return (
179|     <Screen>
180|       <Stack.Screen options={{ title: editingId ? t('recipe.titleEdit') : t('recipe.titleNew') }} />
181|       <Card style={{ gap: spacing.md }}>
182|         <Field
183|           label={t('recipe.name')}
184|           value={draft.name}
185|           onChangeText={(name) => draft.update({ name })}
186|           placeholder={t('recipe.namePlaceholder')}
187|           error={nameError}
188|         />
189|         <Field
190|           label={t('recipe.servings')}
191|           value={servingsText}
192|           onChangeText={(v) => {
193|             const n = parseDecimal(v);
194|             draft.update(isValidServings(n) ? { servingsText: v, servings: n } : { servingsText: v });
195|           }}
196|           keyboardType="decimal-pad"
197|           error={validServings ? null : t('common.invalidNumber')}
198|         />
199|         <Field
200|           label={`${t('recipe.cookedGrams')} (${t('common.optional')})`}
201|           value={draft.cookedGramsText}
202|           onChangeText={(v) => draft.update({ cookedGramsText: v })}
203|           keyboardType="decimal-pad"
204|           suffix="g"
205|           placeholder={rawGrams > 0 ? String(Math.round(rawGrams)) : undefined}
206|           error={validCooked ? null : t('common.invalidNumber')}
207|         />
208|         <Small>{t('recipe.cookedHint')}</Small>
209|       </Card>
210| 
211|       <SectionTitle>{t('recipe.ingredients')}</SectionTitle>
212|       <Card>
213|         {draft.items.length === 0 ? (
214|           <EmptyState icon="nutrition-outline" object={TANDA3_OBJECTS.inv51.empty} text={t('recipe.noIngredients')} />
215|         ) : (
216|           draft.items.map((item, i) => (
217|             <View key={`${item.foodKey}-${i}`}>
218|               {i > 0 && <Divider />}
219|               <View
220|                 style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md }}
221|               >
222|                 <View style={{ flex: 1 }}>
223|                   <Text style={{ color: c.text, fontSize: font.body }} numberOfLines={2}>
224|                     {item.name}
225|                   </Text>
226|                   <Small>{hideNumbers ? `${f(item.grams)} g` : `${f(item.grams)} g · ${f(item.kcal)} kcal`}</Small>
227|                 </View>
228|                 <IconButton
229|                   icon="close-circle-outline"
230|                   label={t('common.delete')}
231|                   color={c.textMuted}
232|                   onPress={() => draft.removeItem(i)}
233|                 />
234|               </View>
235|             </View>
236|           ))
237|         )}
238|         <Button
239|           title={t('recipe.addIngredient')}
240|           icon="add"
241|           variant="secondary"
242|           small
243|           style={{ marginTop: spacing.sm }}
244|           onPress={() => router.push({ pathname: '/add', params: { mode: 'recipe' } })}
245|         />
246|       </Card>
247| 
248|       {draft.items.length > 0 && (
249|         <Card style={{ gap: spacing.sm }}>
250|           <Text style={{ color: c.text, fontWeight: '600', fontSize: font.body }}>{t('recipe.perServing')}</Text>
251|           <Text style={{ color: c.primary, fontWeight: '600', fontSize: font.title }}>
252|             {hideNumbers ? `${f(perServing.grams)} g` : `${f(perServing.kcal)} kcal · ${f(perServing.grams)} g`}
253|           </Text>
254|           {!hideNumbers && <Small>{`${t('macros.protein')} ${f(perServing.protein, 1)} g · ${t('macros.carbs')} ${f(perServing.carbs, 1)} g · ${t('macros.fat')} ${f(perServing.fat, 1)} g`}</Small>}
255|           {!hideNumbers && <Small>{`${t('recipe.total', { grams: f(rawGrams) })}: ${f(totals.kcal)} kcal`}</Small>}
256|           {cookedGrams !== null && validCooked && <Small>{t('recipe.cookedTotal', { grams: f(cookedGrams) })}</Small>}
257|         </Card>
258|       )}
259| 
260|       <Button
261|         title={t('common.save')}
262|         icon="checkmark"
263|         onPress={save}
264|         loading={saving}
265|         disabled={draft.items.length === 0}
266|       />
267|       {editingId ? <Button title={t('common.delete')} variant="ghost" icon="trash-outline" onPress={remove} /> : null}
268|     </Screen>
269|   );
270| }
```

### FILE: src/app/save-meal.tsx (commit f14a5655)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, Pressable, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { Button, Card, ErrorNote, Field, Screen, Small } from '../components/ui';
  9| import { getEntriesForDate, saveMeal } from '../db/repo';
 10| import { useApp } from '../store/app';
 11| import { currentLocale } from '../i18n';
 12| import { dateParam } from '../lib/dates';
 13| import { loadKeepingData } from '../lib/loadGuard';
 14| import { formatNumber } from '../lib/format';
 15| import { isMealType } from '../lib/meals';
 16| import type { LogEntry } from '../lib/types';
 17| import { font, spacing, useColors } from '../theme';
 18| 
 19| const MAX_NAME = 60;
 20| 
 21| /** Saves the foods of a meal (all or some) as a named meal to log again in one go (improvement 14). */
 22| export default function SaveMealScreen() {
 23|   const { t } = useTranslation();
 24|   const c = useColors();
 25|   const locale = currentLocale();
 26|   const hideNumbers = useApp((s) => s.hideNumbers);
 27|   const params = useLocalSearchParams<{ meal?: string; date?: string }>();
 28|   const meal = isMealType(params.meal) ? params.meal : 'breakfast';
 29|   const date = dateParam(params.date);
 30|   const [entries, setEntries] = useState<LogEntry[]>([]);
 31|   const [chosen, setChosen] = useState<Set<number>>(new Set());
 32|   const [name, setName] = useState(() => t('saveMeal.defaultName', { meal: t(`meals.${meal}`) }));
 33|   const [saving, setSaving] = useState(false);
 34| 
 35|   /** Reading the meal failed: say so instead of an empty list, and keep the name that was typed. */
 36|   const [loadError, setLoadError] = useState(false);
 37|   const load = useCallback(() => {
 38|     void loadKeepingData(
 39|       async () => (await getEntriesForDate(date)).filter((e) => e.meal === meal),
 40|       (own) => {
 41|         setEntries(own);
 42|         setChosen(new Set(own.map((e) => e.id)));
 43|       },
 44|       setLoadError,
 45|     );
 46|   }, [date, meal]);
 47|   useFocusEffect(load);
 48| 
 49|   const toggle = (id: number) =>
 50|     setChosen((set) => {
 51|       const next = new Set(set);
 52|       if (next.has(id)) next.delete(id);
 53|       else next.add(id);
 54|       return next;
 55|     });
 56| 
 57|   const trimmed = name.trim();
 58|   const picked = entries.filter((e) => chosen.has(e.id));
 59|   const valid = trimmed.length > 0 && trimmed.length <= MAX_NAME && picked.length > 0;
 60| 
 61|   const save = async () => {
 62|     if (!valid || saving) return;
 63|     setSaving(true);
 64|     try {
 65|       await saveMeal(trimmed, picked);
 66|       Alert.alert(t('saveMeal.done', { name: trimmed }), t('saveMeal.doneHint'));
 67|       router.back();
 68|     } finally {
 69|       setSaving(false);
 70|     }
 71|   };
 72| 
 73|   return (
 74|     <Screen>
 75|       <Stack.Screen options={{ title: t('saveMeal.title') }} />
 76|       <Field
 77|         label={t('saveMeal.name')}
 78|         value={name}
 79|         onChangeText={setName}
 80|         maxLength={MAX_NAME}
 81|         error={trimmed.length === 0 ? t('saveMeal.nameRequired') : null}
 82|       />
 83|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
 84|       <Small>{t('saveMeal.pick')}</Small>
 85|       <Card style={{ paddingVertical: spacing.xs }}>
 86|         {entries.map((e) => {
 87|           const on = chosen.has(e.id);
 88|           return (
 89|             <Pressable
 90|               key={e.id}
 91|               onPress={() => toggle(e.id)}
 92|               accessibilityRole="checkbox"
 93|               accessibilityState={{ checked: on }}
 94|               aria-checked={on}
 95|               style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}
 96|             >
 97|               <Ionicons name={on ? 'checkbox' : 'square-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
 98|               <View style={{ flex: 1 }}>
 99|                 <Text style={{ color: c.text, fontSize: font.body }}>{e.name}</Text>
100|                 <Text style={{ color: c.textMuted, fontSize: font.meta }}>{e.servingLabel}</Text>
101|               </View>
102|               {!hideNumbers && <Text style={{ color: c.text, fontSize: font.body }}>{formatNumber(e.kcal, locale)}</Text>}
103|             </Pressable>
104|           );
105|         })}
106|       </Card>
107|       <Button title={t('saveMeal.save', { count: picked.length })} icon="bookmark" onPress={save} loading={saving} disabled={!valid} />
108|     </Screen>
109|   );
110| }
```

### FILE: src/app/saved-meals.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { TANDA3_OBJECTS } from '../components/approvedObjects';
  9| import { Body, Button, Card, EmptyState, ErrorNote, IconButton, Screen, Small } from '../components/ui';
 10| import { deleteSavedMeal, listSavedMeals, logSavedMeal, type SavedMeal } from '../db/repo';
 11| import { currentLocale } from '../i18n';
 12| import { dateParam } from '../lib/dates';
 13| import { todayRoute } from '../lib/diaryNavigation';
 14| import { loadKeepingData } from '../lib/loadGuard';
 15| import { formatNumber } from '../lib/format';
 16| import { isMealType } from '../lib/meals';
 17| import { useApp } from '../store/app';
 18| import { font, spacing, useColors } from '../theme';
 19| 
 20| /**
 21|  * Improvement 14: meals saved with a name ("mi desayuno de siempre"), logged whole with one tap into
 22|  * the chosen meal and day. The Today screen offers to undo it.
 23|  */
 24| export default function SavedMealsScreen() {
 25|   const { t } = useTranslation();
 26|   const c = useColors();
 27|   const locale = currentLocale();
 28|   const hideNumbers = useApp((s) => s.hideNumbers);
 29|   const params = useLocalSearchParams<{ meal?: string; date?: string }>();
 30|   const meal = isMealType(params.meal) ? params.meal : 'breakfast';
 31|   const date = dateParam(params.date);
 32|   const setUndo = useApp((s) => s.setUndo);
 33|   const touchData = useApp((s) => s.touchData);
 34|   const [meals, setMeals] = useState<SavedMeal[] | null>(null);
 35|   const [busy, setBusy] = useState<number | null>(null);
 36| 
 37|   /** Reading the saved meals failed: say so instead of «none saved», and offer to try again. */
 38|   const [loadError, setLoadError] = useState(false);
 39|   const reload = useCallback(() => {
 40|     void loadKeepingData(listSavedMeals, setMeals, setLoadError);
 41|   }, []);
 42|   useFocusEffect(reload);
 43| 
 44|   const busyRef = useRef(false);
 45|   const log = async (saved: SavedMeal) => {
 46|     // The ref stops a second tap before the next render (point 84); `busy` only drives the spinner.
 47|     if (busy || busyRef.current) return;
 48|     busyRef.current = true;
 49|     setBusy(saved.id);
 50|     try {
 51|       const ids = await logSavedMeal(saved.id, date, meal);
 52|       setUndo({ message: t('savedMeals.done', { name: saved.name, meal: t(`meals.${meal}`) }), ids });
 53|       touchData();
 54|       router.dismissTo(todayRoute(date));
 55|     } finally {
 56|       busyRef.current = false;
 57|       setBusy(null);
 58|     }
 59|   };
 60| 
 61|   const remove = (saved: SavedMeal) =>
 62|     Alert.alert(t('savedMeals.deleteConfirm', { name: saved.name }), undefined, [
 63|       { text: t('common.cancel'), style: 'cancel' },
 64|       {
 65|         text: t('common.delete'),
 66|         style: 'destructive',
 67|         onPress: async () => {
 68|           await deleteSavedMeal(saved.id);
 69|           reload();
 70|         },
 71|       },
 72|     ]);
 73| 
 74|   return (
 75|     <Screen>
 76|       <Stack.Screen options={{ title: t('savedMeals.title') }} />
 77|       <Small>{t('savedMeals.hint', { meal: t(`meals.${meal}`) })}</Small>
 78|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
 79|       {meals !== null && meals.length === 0 && !loadError && <EmptyState icon="bookmark-outline" object={TANDA3_OBJECTS.inv09.empty} text={t('savedMeals.empty')} />}
 80|       {meals?.map((saved) => (
 81|         <Card key={saved.id} style={{ gap: spacing.sm }}>
 82|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
 83|             <Ionicons name="bookmark" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
 84|             <Text style={{ flex: 1, color: c.text, fontSize: font.large, fontWeight: '600' }}>{saved.name}</Text>
 85|             {!hideNumbers && (
 86|               <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
 87|                 {formatNumber(saved.kcal, locale)} {t('common.kcal')}
 88|               </Text>
 89|             )}
 90|             <IconButton icon="trash-outline" label={t('savedMeals.delete', { name: saved.name })} color={c.danger} onPress={() => remove(saved)} />
 91|           </View>
 92|           <Body muted>{saved.items.map((i) => i.name).join(' · ')}</Body>
 93|           <Button
 94|             title={t('savedMeals.log', { meal: t(`meals.${meal}`) })}
 95|             icon="add"
 96|             small
 97|             loading={busy === saved.id}
 98|             disabled={!!busy || saved.items.length === 0}
 99|             onPress={() => log(saved)}
100|           />
101|         </Card>
102|       ))}
103|     </Screen>
104|   );
105| }
```

### FILE: src/app/scan.tsx (commit 9770723f)
```tsx
  1| import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
  2| import { router, useLocalSearchParams } from 'expo-router';
  3| import { useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { ActivityIndicator, Linking, Platform, StyleSheet, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { Body, Button, Card, Title } from '../components/ui';
  9| import { findCustomFoodByBarcode, getCachedFood } from '../db/repo';
 10| import { currentLocale } from '../i18n';
 11| import { customFoodToItem, rememberFood } from '../lib/foods';
 12| import { lookupBarcode } from '../lib/products';
 13| import { font, radius, spacing, useColors } from '../theme';
 14| 
 15| type State = { kind: 'scanning' } | { kind: 'searching'; code: string } | { kind: 'notFound'; code: string } | { kind: 'error'; code: string };
 16| 
 17| export default function ScanScreen() {
 18|   const { t } = useTranslation();
 19|   const c = useColors();
 20|   const locale = currentLocale();
 21|   const params = useLocalSearchParams<{ meal?: string; date?: string; mode?: string }>();
 22|   const [permission, requestPermission] = useCameraPermissions();
 23|   const [state, setState] = useState<State>({ kind: 'scanning' });
 24|   const busy = useRef(false);
 25| 
 26|   const lookup = async (code: string) => {
 27|     setState({ kind: 'searching', code });
 28|     try {
 29|       const custom = await findCustomFoodByBarcode(code);
 30|       const item =
 31|         (custom && customFoodToItem(custom)) ??
 32|         (await getCachedFood(`brand:${code}`)) ??
 33|         (await getCachedFood(`off:${code}`)) ??
 34|         (await lookupBarcode(code, locale, t('food.servingLabel')));
 35|       if (!item) {
 36|         setState({ kind: 'notFound', code });
 37|         return;
 38|       }
 39|       rememberFood(item);
 40|       router.replace({ pathname: '/food', params: { key: item.key, meal: params.meal, date: params.date, mode: params.mode } });
 41|     } catch {
 42|       setState({ kind: 'error', code });
 43|     }
 44|   };
 45| 
 46|   const onScanned = (result: BarcodeScanningResult) => {
 47|     if (busy.current) return;
 48|     const code = result.data.replace(/\D/g, '');
 49|     if (code.length < 6) return;
 50|     busy.current = true;
 51|     lookup(code);
 52|   };
 53| 
 54|   const scanAgain = () => {
 55|     busy.current = false;
 56|     setState({ kind: 'scanning' });
 57|   };
 58| 
 59|   // A browser can't scan barcodes reliably (no CameraView barcode support outside Chrome): say so and point to the search.
 60|   if (Platform.OS === 'web') {
 61|     return (
 62|       <View style={{ flex: 1, justifyContent: 'flex-start', paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg, backgroundColor: c.background, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
 63|         <Title style={{ textAlign: 'center' }}>{t('scan.webTitle')}</Title>
 64|         <Body center muted>
 65|           {t('scan.webBody')}
 66|         </Body>
 67|         <Button title={t('scan.webSearch')} icon="search" onPress={() => router.replace({ pathname: '/add', params: { meal: params.meal, date: params.date, mode: params.mode } })} />
 68|       </View>
 69|     );
 70|   }
 71| 
 72|   if (!permission) return <View style={{ flex: 1, backgroundColor: c.background }} />;
 73| 
 74|   if (!permission.granted) {
 75|     return (
 76|       <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg, backgroundColor: c.background }}>
 77|         <Title style={{ textAlign: 'center' }}>{t('scan.permissionTitle')}</Title>
 78|         <Body center muted>
 79|           {t('scan.permissionBody')}
 80|         </Body>
 81|         {permission.canAskAgain ? (
 82|           <Button title={t('scan.grant')} icon="camera" onPress={requestPermission} />
 83|         ) : (
 84|           <Button title={t('scan.openSettings')} icon="settings" onPress={() => Linking.openSettings()} />
 85|         )}
 86|       </View>
 87|     );
 88|   }
 89| 
 90|   return (
 91|     <View style={{ flex: 1, backgroundColor: '#000' }}>
 92|       <CameraView
 93|         style={StyleSheet.absoluteFill}
 94|         facing="back"
 95|         barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
 96|         onBarcodeScanned={state.kind === 'scanning' ? onScanned : undefined}
 97|       />
 98|       <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
 99|         <View style={{ width: '80%', height: 160, borderWidth: 3, borderColor: '#FFFFFF', borderRadius: radius.lg, opacity: 0.9 }} />
100|         <Text style={{ color: '#FFFFFF', marginTop: spacing.lg, fontSize: font.body, fontWeight: '600' }}>{t('scan.hint')}</Text>
101|       </View>
102| 
103|       {state.kind !== 'scanning' && (
104|         <View style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.xxl }}>
105|           <Card style={{ gap: spacing.md }}>
106|             {state.kind === 'searching' ? (
107|               <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
108|                 <ActivityIndicator color={c.primary} />
109|                 <Body>{t('scan.searching')}</Body>
110|               </View>
111|             ) : (
112|               <>
113|                 <Title style={{ fontSize: font.large }}>{state.kind === 'notFound' ? t('scan.notFoundTitle') : t('add.networkError')}</Title>
114|                 {state.kind === 'notFound' && <Body muted>{t('scan.notFoundBody')}</Body>}
115|                 <Body muted>{state.code}</Body>
116|                 {state.kind === 'notFound' && (
117|                   <Button
118|                     title={t('scan.createWithBarcode')}
119|                     icon="create-outline"
120|                     onPress={() =>
121|                       router.replace({
122|                         pathname: '/custom-food',
123|                         params: { barcode: state.code, meal: params.meal, date: params.date, mode: params.mode },
124|                       })
125|                     }
126|                   />
127|                 )}
128|                 {state.kind === 'error' && <Button title={t('common.retry')} onPress={() => lookup(state.code)} />}
129|                 <Button title={t('scan.scanAgain')} variant="secondary" icon="barcode-outline" onPress={scanAgain} />
130|               </>
131|             )}
132|           </Card>
133|         </View>
134|       )}
135|     </View>
136|   );
137| }
```

### FILE: src/app/voice.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Platform, Pressable, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { PortionControl } from '../components/PortionControl';
  9| import { Badge, Body, Button, Card, ErrorNote, Field, Screen, Segmented, Small, Title } from '../components/ui';
 10| import { LOCAL_FOODS } from '../data/foods-latam';
 11| import { addEntries, listCustomFoods, listRecipes } from '../db/repo';
 12| import { currentLocale } from '../i18n';
 13| import { dateParam } from '../lib/dates';
 14| import { todayRoute } from '../lib/diaryNavigation';
 15| import { customFoodToItem, recipeToItem, rememberFood } from '../lib/foods';
 16| import { formatNumber } from '../lib/format';
 17| import { loadKeepingData } from '../lib/loadGuard';
 18| import { genericDb, searchGenericFoods, withoutShownNames } from '../lib/genericFoods';
 19| import { isMealType, suggestedMeal } from '../lib/meals';
 20| import { microsForGrams, nutrientsForGrams } from '../lib/nutrition';
 21| import { searchItems, searchLocalFoods } from '../lib/search';
 22| import { MEAL_TYPES, type FoodItem, type MealType } from '../lib/types';
 23| import { parseDecimal } from '../lib/units';
 24| import { buildVoiceCatalog, interpretMeal, type VoiceChoice, type VoiceConfidence, type VoiceItem } from '../lib/voice';
 25| import { useApp } from '../store/app';
 26| import { font, radius, spacing, useColors } from '../theme';
 27| 
 28| type Row = {
 29|   id: number;
 30|   phrase: string;
 31|   food: FoodItem | null;
 32|   alternatives: FoodItem[];
 33|   quantity: number;
 34|   gramsText: string;
 35|   /** Grams first proposed (centre of the slider). */
 36|   estimate: number;
 37|   portionLabel: string;
 38|   assumed: boolean;
 39|   confidence: VoiceConfidence;
 40|   inside: string[];
 41|   selected: boolean;
 42|   /** Inline search open, with its text. */
 43|   search: string | null;
 44|   /** Preparations to pick from (ambiguous dish): nothing is logged until the user picks one. */
 45|   choices: VoiceChoice[] | null;
 46| };
 47| 
 48| function typedGrams(row: Row): number | null {
 49|   const g = parseDecimal(row.gramsText);
 50|   return Number.isFinite(g) && g > 0 && g <= 5000 ? g : null;
 51| }
 52| 
 53| /**
 54|  * Log by voice: the user dictates with the keyboard's microphone (or types), the words are
 55|  * interpreted on the phone (src/lib/voice.ts) and shown as editable cards. Nothing is saved until
 56|  * the user confirms. No AI and no photo credits are used.
 57|  */
 58| export default function VoiceScreen() {
 59|   const { t } = useTranslation();
 60|   const c = useColors();
 61|   const locale = currentLocale();
 62|   const touchData = useApp((s) => s.touchData);
 63|   const setUndo = useApp((s) => s.setUndo);
 64|   const params = useLocalSearchParams<{ meal?: string; date?: string }>();
 65|   const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : suggestedMeal());
 66|   const [said, setSaid] = useState('');
 67|   const [rows, setRows] = useState<Row[] | null>(null);
 68|   const [mine, setMine] = useState<FoodItem[]>([]);
 69|   const [saving, setSaving] = useState(false);
 70|   const nextId = useRef(1);
 71|   const servingLabel = t('food.servingLabel');
 72| 
 73|   /** Reading the user's own foods failed: what was typed stays, and the note says own foods may be missing. */
 74|   const [loadError, setLoadError] = useState(false);
 75|   const load = useCallback(() => {
 76|     void loadKeepingData(
 77|       () => Promise.all([listCustomFoods(), listRecipes()]),
 78|       ([customs, recipes]) =>
 79|         setMine([...customs.map(customFoodToItem), ...recipes.filter((r) => r.items.length > 0).map((r) => recipeToItem(r, servingLabel))]),
 80|       setLoadError,
 81|     );
 82|   }, [servingLabel]);
 83|   useFocusEffect(load);
 84| 
 85|   const catalog = useMemo(() => buildVoiceCatalog(LOCAL_FOODS, mine, locale), [mine, locale]);
 86| 
 87|   const toRow = (item: VoiceItem): Row => ({
 88|     id: nextId.current++,
 89|     phrase: item.phrase,
 90|     food: item.food,
 91|     alternatives: item.alternatives,
 92|     quantity: item.quantity,
 93|     gramsText: item.food ? String(item.grams) : '',
 94|     estimate: item.grams || 100,
 95|     portionLabel: item.portionLabel,
 96|     assumed: item.assumedPortion,
 97|     confidence: item.confidence,
 98|     inside: [...item.inside],
 99|     selected: item.food !== null,
100|     search: null,
101|     choices: item.choices ?? null,
102|   });
103| 
104|   const understand = () => {
105|     const result = interpretMeal(said, catalog);
106|     if (result.meal) setMeal(result.meal);
107|     setRows(result.items.map(toRow));
108|   };
109| 
110|   const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? null);
111| 
112|   /** Another food for this item: a typical portion of it, as many as were said. */
113|   const choose = (row: Row, food: FoodItem) => {
114|     const serving = food.servings.find((s) => s.grams > 0) ?? { label: '100 g', grams: 100 };
115|     const grams = Math.min(5000, Math.round(serving.grams * row.quantity));
116|     update(row.id, {
117|       food,
118|       alternatives: [row.food, ...row.alternatives].filter((f): f is FoodItem => f !== null && f.key !== food.key),
119|       gramsText: String(grams),
120|       estimate: grams,
121|       portionLabel: row.quantity === 1 ? serving.label : `${row.quantity} × ${serving.label}`,
122|       assumed: true,
123|       confidence: 'high',
124|       selected: true,
125|       search: null,
126|     });
127|   };
128| 
129|   /** The preparation the user picked for an ambiguous dish: its items replace the question. */
130|   const pick = (row: Row, choice: VoiceChoice) => {
131|     const picked = choice.items.map(toRow);
132|     setRows((rs) => {
133|       if (!rs) return rs;
134|       const at = rs.findIndex((r) => r.id === row.id);
135|       return [...rs.slice(0, at), ...picked, ...rs.slice(at + 1)];
136|     });
137|   };
138| 
139|   /** A companion taken as part of the dish ("chicharrón" in the mofongo), added as its own item. */
140|   const addSeparately = (row: Row, phrase: string) => {
141|     const extra = interpretMeal(phrase, catalog).items.map(toRow);
142|     setRows((rs) => {
143|       if (!rs) return rs;
144|       const at = rs.findIndex((r) => r.id === row.id);
145|       const updated = { ...row, inside: row.inside.filter((p) => p !== phrase) };
146|       return [...rs.slice(0, at), updated, ...extra, ...rs.slice(at + 1)];
147|     });
148|   };
149| 
150|   const selected = rows?.filter((r) => r.selected && r.food) ?? [];
151|   const invalid = selected.some((r) => typedGrams(r) === null);
152| 
153|   const savingRef = useRef(false);
154|   const save = async () => {
155|     if (selected.length === 0 || invalid) return;
156|     // A second tap before the next render would log the meal twice (point 84): the ref changes at once, state does not.
157|     if (savingRef.current) return;
158|     savingRef.current = true;
159|     const date = dateParam(params.date);
160|     setSaving(true);
161|     try {
162|       const ids = await addEntries(
163|         selected.map((r) => {
164|           const grams = typedGrams(r)!;
165|           return {
166|             date,
167|             meal,
168|             foodKey: r.food!.key,
169|             name: r.food!.name,
170|             brand: r.food!.brand ?? null,
171|             grams,
172|             servingLabel: `${formatNumber(grams, locale)} g`,
173|             quantity: 1,
174|             ...nutrientsForGrams(r.food!.per100g, grams),
175|             ...microsForGrams(r.food!.per100g, grams),
176|           };
177|         }),
178|       );
179|       selected.forEach((r) => rememberFood(r.food!));
180|       touchData();
181|       setUndo({ message: t('plateBuilder.saved', { count: ids.length, meal: t(`meals.${meal}`) }), ids });
182|       router.dismissTo(todayRoute(date));
183|     } finally {
184|       savingRef.current = false;
185|       setSaving(false);
186|     }
187|   };
188| 
189|   return (
190|     <Screen>
191|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
192|       <Card style={{ gap: spacing.md }}>
193|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
194|           <View style={{ backgroundColor: c.primarySoft, borderRadius: radius.pill, padding: spacing.md }}>
195|             <Ionicons name="mic" size={28} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
196|           </View>
197|           <Body style={{ flex: 1 }}>{t('voice.intro')}</Body>
198|         </View>
199|         <Small>{t(Platform.OS === 'web' ? 'voice.dictationHintWeb' : 'voice.dictationHint')}</Small>
200|       </Card>
201| 
202|       <Field
203|         value={said}
204|         onChangeText={setSaid}
205|         placeholder={t('voice.placeholder')}
206|         multiline
207|         autoFocus
208|         style={{ minHeight: 96, textAlignVertical: 'top' }}
209|         accessibilityLabel={t('voice.fieldLabel')}
210|       />
211|       <Button title={t('voice.understand')} icon="sparkles" onPress={understand} disabled={said.trim().length < 2} />
212| 
213|       {rows !== null && (
214|         <>
215|           <Title>{t('voice.resultsTitle')}</Title>
216|           {rows.length === 0 ? (
217|             <Body muted>{t('voice.nothing')}</Body>
218|           ) : (
219|             <Small>{t('voice.check')}</Small>
220|           )}
221|           {rows.map((row) => (
222|             <VoiceCard
223|               key={row.id}
224|               row={row}
225|               mine={mine}
226|               onUpdate={(patch) => update(row.id, patch)}
227|               onChoose={(food) => choose(row, food)}
228|               onPick={(choice) => pick(row, choice)}
229|               onAddSeparately={(phrase) => addSeparately(row, phrase)}
230|             />
231|           ))}
232|           {selected.length > 0 && (
233|             <>
234|               <Segmented<MealType>
235|                 value={meal}
236|                 onChange={setMeal}
237|                 options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))}
238|               />
239|               <Button
240|                 title={t('voice.add', { count: selected.length })}
241|                 icon="add"
242|                 onPress={save}
243|                 loading={saving}
244|                 disabled={invalid}
245|               />
246|             </>
247|           )}
248|           <Small>{t('voice.disclaimer')}</Small>
249|         </>
250|       )}
251|     </Screen>
252|   );
253| }
254| 
255| function VoiceCard({
256|   row,
257|   mine,
258|   onUpdate,
259|   onChoose,
260|   onPick,
261|   onAddSeparately,
262| }: {
263|   row: Row;
264|   mine: FoodItem[];
265|   onUpdate: (patch: Partial<Row>) => void;
266|   onChoose: (food: FoodItem) => void;
267|   onPick: (choice: VoiceChoice) => void;
268|   onAddSeparately: (phrase: string) => void;
269| }) {
270|   const { t } = useTranslation();
271|   const c = useColors();
272|   const locale = currentLocale();
273|   const hideNumbers = useApp((s) => s.hideNumbers);
274|   const food = row.food;
275|   const grams = typedGrams(row);
276|   const totals = food && grams !== null ? nutrientsForGrams(food.per100g, grams) : null;
277| 
278|   const query = row.search?.trim() ?? '';
279|   // Foods of the whole generic list (USDA, offline) as well, for what the built-in list lacks.
280|   const [generic, setGeneric] = useState<{ query: string; items: FoodItem[] } | null>(null);
281|   useEffect(() => {
282|     if (query.length < 2) return;
283|     let cancelled = false;
284|     const timer = setTimeout(() => {
285|       genericDb()
286|         .then((db) => searchGenericFoods(db, query, locale, 4))
287|         .then((items) => {
288|           if (!cancelled) setGeneric({ query, items });
289|         })
290|         .catch(() => {});
291|     }, 200);
292|     return () => {
293|       cancelled = true;
294|       clearTimeout(timer);
295|     };
296|   }, [query, locale]);
297|   const results = useMemo(() => {
298|     if (query.length < 2) return [];
299|     const local = searchLocalFoods(LOCAL_FOODS, query, locale, 4);
300|     const extra = generic?.query === query ? withoutShownNames(generic.items, local) : [];
301|     return [...searchItems(mine, query).slice(0, 3), ...local, ...extra].slice(0, 8);
302|   }, [query, mine, locale, generic]);
303| 
304|   if (row.choices) {
305|     // «Arroz con habichuelas»: moro, or white rice with stewed beans? The user says which.
306|     return (
307|       <Card style={{ gap: spacing.sm }}>
308|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
309|           <Ionicons name="help-circle-outline" size={24} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
310|           <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }} accessibilityRole="header">
311|             {t('voice.choiceTitle', { phrase: row.phrase })}
312|           </Text>
313|         </View>
314|         {row.choices.map((choice) => (
315|           <Button
316|             key={choice.kind}
317|             variant="secondary"
318|             small
319|             title={
320|               choice.kind === 'together'
321|                 ? t('voice.choiceTogether', { food: choice.items[0]?.food?.name ?? '' })
322|                 : t('voice.choiceSeparate', { foods: choice.items.map((i) => i.food?.name ?? '').join(' + ') })
323|             }
324|             onPress={() => onPick(choice)}
325|           />
326|         ))}
327|       </Card>
328|     );
329|   }
330| 
331|   return (
332|     <Card style={{ gap: spacing.sm, opacity: food && !row.selected ? 0.55 : 1 }}>
333|       {food ? (
334|         <Pressable
335|           onPress={() => onUpdate({ selected: !row.selected })}
336|           accessibilityRole="checkbox"
337|           accessibilityState={{ checked: row.selected }}
338|           aria-checked={row.selected}
339|           style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
340|         >
341|           <Ionicons name={row.selected ? 'checkbox' : 'square-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
342|           <View style={{ flex: 1, gap: 2 }}>
343|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{food.name}</Text>
344|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('voice.said', { phrase: row.phrase })}</Text>
345|           </View>
346|           {row.confidence === 'low' && <Badge label={t('voice.lowMatch')} color={c.warningText} />}
347|         </Pressable>
348|       ) : (
349|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
350|           <Ionicons name="help-circle-outline" size={24} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
351|           <Body style={{ flex: 1 }}>{t('voice.notFound', { phrase: row.phrase })}</Body>
352|         </View>
353|       )}
354| 
355|       {food && row.inside.length > 0 && (
356|         <View style={{ gap: spacing.xs }}>
357|           <Small>{t('voice.inside', { items: row.inside.join(', '), food: food.name })}</Small>
358|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
359|             {row.inside.map((phrase) => (
360|               <Chip key={phrase} icon="add" label={t('voice.addSeparately', { item: phrase })} onPress={() => onAddSeparately(phrase)} />
361|             ))}
362|           </View>
363|         </View>
364|       )}
365| 
366|       {food && row.selected && (
367|         <>
368|           <Small style={row.assumed ? { color: c.warningText } : undefined}>
369|             {row.assumed ? t('voice.assumed', { portion: row.portionLabel }) : row.portionLabel}
370|           </Small>
371|           <PortionControl
372|             gramsText={row.gramsText}
373|             onChange={(v) => onUpdate({ gramsText: v })}
374|             estimateGrams={row.estimate}
375|             label={t('photo.gramsOf', { name: food.name })}
376|             error={grams === null ? t('common.invalidNumber') : null}
377|           />
378|           {totals && !hideNumbers && (
379|             <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
380|               <Small style={{ flex: 1 }}>
381|                 {`${t('macros.protein')} ${formatNumber(totals.protein, locale, 1)} g · ${t('macros.carbs')} ${formatNumber(totals.carbs, locale, 1)} g · ${t('macros.fat')} ${formatNumber(totals.fat, locale, 1)} g`}
382|               </Small>
383|               <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
384|                 {formatNumber(totals.kcal, locale)} {t('common.kcal')}
385|               </Text>
386|             </View>
387|           )}
388|         </>
389|       )}
390| 
391|       {row.search === null ? (
392|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
393|           {row.alternatives.slice(0, 3).map((alt) => (
394|             <Chip key={alt.key} label={alt.name} onPress={() => onChoose(alt)} />
395|           ))}
396|           <Chip icon="search" label={food ? t('voice.other') : t('voice.search')} onPress={() => onUpdate({ search: row.phrase })} />
397|         </View>
398|       ) : (
399|         <View style={{ gap: spacing.xs }}>
400|           <Field
401|             value={row.search}
402|             onChangeText={(v) => onUpdate({ search: v })}
403|             placeholder={t('add.searchPlaceholder')}
404|             autoFocus
405|             autoCorrect={false}
406|             accessibilityLabel={t('voice.search')}
407|           />
408|           {results.map((item) => (
409|             <Pressable
410|               key={item.key}
411|               onPress={() => onChoose(item)}
412|               accessibilityRole="button"
413|               style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', paddingVertical: spacing.sm, opacity: pressed ? 0.6 : 1 })}
414|             >
415|               <Text style={{ color: c.text, fontSize: font.body }}>{item.name}</Text>
416|             </Pressable>
417|           ))}
418|           <Chip icon="close" label={t('common.cancel')} onPress={() => onUpdate({ search: null })} />
419|         </View>
420|       )}
421|     </Card>
422|   );
423| }
424| 
425| function Chip({ label, onPress, icon }: { label: string; onPress: () => void; icon?: 'add' | 'search' | 'close' }) {
426|   const c = useColors();
427|   return (
428|     <Pressable
429|       onPress={onPress}
430|       accessibilityRole="button"
431|       style={({ pressed }) => ({
432|         flexDirection: 'row',
433|         alignItems: 'center',
434|         gap: 4,
435|         minHeight: 48,
436|         paddingHorizontal: spacing.md,
437|         paddingVertical: 6,
438|         borderRadius: radius.pill,
439|         backgroundColor: c.primarySoft,
440|         opacity: pressed ? 0.7 : 1,
441|         alignSelf: 'flex-start',
442|       })}
443|     >
444|       {icon && <Ionicons name={icon} size={14} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />}
445|       <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
446|     </Pressable>
447|   );
448| }
```

### FILE: src/app/what-to-eat.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { memo, useCallback, useMemo, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, ScrollView, StyleSheet, View, type ListRenderItemInfo } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { FoodArt } from '../components/FoodArt';
  9| import { ListScreen } from '../components/ListScreen';
 10| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
 11| import { Button, Chip, EmptyState, ErrorNote, Field, InfoNote, Loading, PageHeader, Screen, Small, type IconName } from '../components/ui';
 12| import { LOCAL_FOODS } from '../data/foods-latam';
 13| import { getEntriesForDate, kvGet, kvSet, listFavoriteKeys, listFoodUseCounts, setFavorite } from '../db/repo';
 14| import { currentLocale } from '../i18n';
 15| import { dateParam } from '../lib/dates';
 16| import { loadKeepingData } from '../lib/loadGuard';
 17| import { foodArtFor } from '../lib/foodArt';
 18| import { foodPhotoFor } from '../lib/foodPhotoMatch';
 19| import { formatNumber } from '../lib/format';
 20| import { isMealType } from '../lib/meals';
 21| import { mealSlotAt } from '../lib/mealSlots';
 22| import { localFoodToItem } from '../lib/search';
 23| import { isSuggestionSort, remainingToday, suggestFoods, SUGGESTION_SORTS, type Suggestion, type SuggestionSort } from '../lib/suggest';
 24| import { MEAL_TYPES, type FoodCategory, type LogEntry, type MacroTotals, type MealType } from '../lib/types';
 25| import { useApp } from '../store/app';
 26| import { font, palettes, radius, spacing, typeSize, useColors } from '../theme';
 27| 
 28| /**
 29|  * «¿Qué como ahora?» (improvement 22): foods from the app's list whose usual serving fits in what is
 30|  * left today. Search and kind of food filter that real list; each idea opens its food screen, where
 31|  * the serving is reviewed (and can be changed) before anything is logged.
 32|  */
 33| 
 34| /** One icon per kind of food in the filter chips. */
 35| const CATEGORY_ICONS: Record<FoodCategory, IconName> = {
 36|   dominican: 'restaurant-outline',
 37|   latin: 'earth-outline',
 38|   protein: 'egg-outline',
 39|   vegetable: 'leaf-outline',
 40|   fruit: 'nutrition-outline',
 41|   grain: 'basket-outline',
 42|   dairy: 'cube-outline',
 43|   snack: 'fast-food-outline',
 44|   drink: 'cafe-outline',
 45|   sweet: 'ice-cream-outline',
 46|   fat: 'water-outline',
 47|   other: 'ellipse-outline',
 48| };
 49| 
 50| /** Keeps a number and its unit on the same line. */
 51| const NBSP = ' ';
 52| const keyExtractor = (s: Suggestion) => s.key;
 53| /** Ideas shown before «Explorar ideas» (board 3 shows two or three). */
 54| const SHOWN = 3;
 55| /** The heart sits on a light circle over the photo in both themes, so it keeps the light theme's brand color (5.4:1 on white). */
 56| const HEART = palettes.light.primary;
 57| 
 58| export default function WhatToEatScreen() {
 59|   const { t } = useTranslation();
 60|   const c = useColors();
 61|   const locale = currentLocale();
 62|   const params = useLocalSearchParams<{ date?: string; meal?: string }>();
 63|   const date = dateParam(params.date);
 64|   const goals = useApp((s) => s.goals);
 65|   // «Ocultar calorías y números»: no calories left, calories or protein per idea.
 66|   const hideNumbers = useApp((s) => s.hideNumbers);
 67| 
 68|   const [entries, setEntries] = useState<LogEntry[] | null>(null);
 69|   const [query, setQuery] = useState('');
 70|   /** A kind of food, or only the person's favorites (the same list as the heart on a food's screen). */
 71|   const [category, setCategory] = useState<FoodCategory | 'favorites' | null>(null);
 72|   const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
 73|   // Point 81: by the clock (breakfast 5:00–10:30, lunch 11:30–15:00, dinner 18:00–21:30, else a snack); the ideas follow the chosen meal.
 74|   const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : mealSlotAt());
 75|   /** What to see first (kept on this phone between visits; food from here until chosen, as on board 3) and how often each food was logged. */
 76|   const [sort, setSortState] = useState<SuggestionSort>('local');
 77|   const [uses, setUses] = useState<Map<string, number>>(new Map());
 78|   const setSort = (next: SuggestionSort) => {
 79|     setSortState(next);
 80|     kvSet('ideasSort', next).catch(() => {});
 81|   };
 82| 
 83|   // Read the day again when coming back from the food screen: something may have been logged.
 84|   /** Reading the day failed: the ideas depend on what is left today, so say so (with «Reintentar») instead of spinning. */
 85|   const [loadError, setLoadError] = useState(false);
 86|   const focused = useRef(false);
 87|   const loadDay = useCallback(() => {
 88|     void loadKeepingData(() => getEntriesForDate(date), setEntries, setLoadError, () => focused.current);
 89|   }, [date]);
 90|   useFocusEffect(
 91|     useCallback(() => {
 92|       let alive = true;
 93|       focused.current = true;
 94|       loadDay();
 95|       Promise.all([listFoodUseCounts(), kvGet<unknown>('ideasSort'), listFavoriteKeys()])
 96|         .then(([counts, saved, favs]) => {
 97|           if (!alive) return;
 98|           setUses(counts);
 99|           if (isSuggestionSort(saved)) setSortState(saved);
100|           setFavorites(new Set(favs));
101|         })
102|         .catch(() => {});
103|       return () => {
104|         alive = false;
105|         focused.current = false;
106|       };
107|     }, [loadDay]),
108|   );
109| 
110|   const remaining = useMemo(
111|     () => remainingToday({ kcal: goals?.kcal ?? 2000, protein: goals?.protein ?? 0, carbs: goals?.carbs ?? 0, fat: goals?.fat ?? 0 }, entries ?? []),
112|     [goals, entries],
113|   );
114|   // Every kind that has something that fits (and the favorites, when one fits); a chosen one that no longer has anything goes back to all.
115|   const { categories, hasFavorites } = useMemo(() => suggestFoods(LOCAL_FOODS, remaining, locale, { favorites, meal }), [remaining, locale, favorites, meal]);
116|   const onlyFavorites = category === 'favorites' && hasFavorites;
117|   const activeCategory = category && category !== 'favorites' && categories.includes(category) ? category : null;
118|   const result = useMemo(
119|     () => suggestFoods(LOCAL_FOODS, remaining, locale, { query, category: activeCategory, limit: 20, sort, uses, favorites, onlyFavorites, meal }),
120|     [remaining, locale, query, activeCategory, sort, uses, favorites, onlyFavorites, meal],
121|   );
122| 
123|   const open = useCallback((s: Suggestion) => router.push({ pathname: '/food', params: { key: s.key, meal, date } }), [meal, date]);
124|   /** The heart on an idea: the same favorite as on the food's screen, saved on this phone. */
125|   const toggleFavorite = useCallback(
126|     (s: Suggestion) => {
127|       const local = LOCAL_FOODS.find((f) => `local:${f.id}` === s.key);
128|       if (!local) return;
129|       const next = !favorites.has(s.key);
130|       const update = (on: boolean) =>
131|         setFavorites((prev) => {
132|           const copy = new Set(prev);
133|           if (on) copy.add(s.key);
134|           else copy.delete(s.key);
135|           return copy;
136|         });
137|       update(next);
138|       setFavorite(localFoodToItem(local, locale), next).catch(() => update(!next));
139|     },
140|     [favorites, locale],
141|   );
142|   const renderItem = useCallback(
143|     ({ item }: ListRenderItemInfo<Suggestion>) => <IdeaCard item={item} onOpen={open} favorite={favorites.has(item.key)} onToggleFavorite={toggleFavorite} />,
144|     [open, favorites, toggleFavorite],
145|   );
146|   /** Board 3 shows a few ideas; «Explorar ideas» opens the rest, what is left today and the order. */
147|   const [explore, setExplore] = useState(false);
148| 
149|   if (!entries) {
150|     return loadError ? (
151|       <Screen>
152|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={loadDay} />
153|       </Screen>
154|     ) : (
155|       <Loading />
156|     );
157|   }
158| 
159|   const goalReached = !(remaining.kcal > 0);
160|   const kcalLeft = formatNumber(Math.max(0, remaining.kcal), locale);
161|   const trimmed = query.trim();
162|   const searchElsewhere = () => router.push({ pathname: '/add', params: trimmed ? { meal, date, q: trimmed } : { meal, date } });
163|   const label = (text: string) => <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{text}</Text>;
164| 
165|   const header = (
166|     <View style={{ gap: spacing.lg, marginBottom: spacing.md }}>
167|       <PageHeader title={t('whatToEat.title')} subtitle={t('whatToEat.subtitle', { meal: t(`whatToEat.for.${meal}`) })} />
168|       {(explore || goalReached) && !hideNumbers && <BudgetCard remaining={remaining} />}
169|       {!goalReached && (
170|         <>
171|           <Field
172|             accessibilityLabel={t('whatToEat.search')}
173|             value={query}
174|             onChangeText={setQuery}
175|             placeholder={t('whatToEat.searchPlaceholder')}
176|             returnKeyType="search"
177|             autoCorrect={false}
178|             icon="search"
179|           />
180|           {categories.length > 0 && (
181|             <View style={{ gap: spacing.sm }}>
182|               {label(t('whatToEat.kind'))}
183|               <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
184|                 <Chip label={t('whatToEat.categories.all')} selected={!activeCategory && !onlyFavorites} onPress={() => setCategory(null)} />
185|                 {hasFavorites && (
186|                   <Chip icon="heart" label={t('whatToEat.favorites')} selected={onlyFavorites} onPress={() => setCategory('favorites')} />
187|                 )}
188|                 {categories.map((cat) => (
189|                   <Chip
190|                     key={cat}
191|                     icon={CATEGORY_ICONS[cat]}
192|                     label={t(`whatToEat.categories.${cat}`)}
193|                     selected={activeCategory === cat}
194|                     onPress={() => setCategory(cat)}
195|                   />
196|                 ))}
197|               </ScrollView>
198|             </View>
199|           )}
200|           {/* One row each, scrolling sideways, so the ideas start sooner. */}
201|           <View style={{ gap: spacing.sm }}>
202|             {label(t('whatToEat.logTo'))}
203|             <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
204|               {MEAL_TYPES.map((m) => (
205|                 <Chip key={m} tone="strong" label={t(`meals.${m}`)} selected={meal === m} onPress={() => setMeal(m)} />
206|               ))}
207|             </ScrollView>
208|           </View>
209|           {explore && (
210|           <>
211|           <View style={{ gap: spacing.sm }}>
212|             {label(t('whatToEat.sortLabel'))}
213|             <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
214|               {SUGGESTION_SORTS.map((o) => (
215|                 <Chip key={o} label={t(`whatToEat.sort.${o}`)} selected={sort === o} onPress={() => setSort(o)} />
216|               ))}
217|             </ScrollView>
218|           </View>
219|           <Small>
220|             {`${
221|               sort === 'usual'
222|                 ? t('whatToEat.orderUsual')
223|                 : sort === 'local'
224|                   ? t('whatToEat.orderLocal')
225|                   : t(result.order === 'protein' ? 'whatToEat.orderProtein' : 'whatToEat.orderLight')
226|             } ${t('whatToEat.servingNote')}`}
227|           </Small>
228|           </>
229|           )}
230|         </>
231|       )}
232|     </View>
233|   );
234| 
235|   const empty = goalReached ? (
236|     <EmptyState icon="checkmark-circle-outline" object={HIGGSFIELD_EMPTY.whatToEat} text={t('whatToEat.goalReached')} />
237|   ) : (
238|     <View style={{ gap: spacing.md }}>
239|       <EmptyState icon="search" text={
240|           hideNumbers
241|             ? trimmed
242|               ? t('whatToEat.noneQueryHidden', { query: trimmed })
243|               : t('whatToEat.noneFitHidden')
244|             : trimmed
245|               ? t('whatToEat.noneQuery', { query: trimmed, kcal: kcalLeft })
246|               : t('whatToEat.noneFit', { kcal: kcalLeft })
247|         } />
248|       {trimmed ? <Button title={t('whatToEat.searchAll', { query: trimmed })} variant="secondary" icon="search" onPress={searchElsewhere} /> : null}
249|     </View>
250|   );
251| 
252|   const footer = (
253|     <View style={{ gap: spacing.md, marginTop: spacing.md }}>
254|       {!goalReached && result.items.length > SHOWN && (
255|         <Button
256|           title={t(explore ? 'whatToEat.exploreLess' : 'whatToEat.explore')}
257|           icon={explore ? 'chevron-up' : 'options-outline'}
258|           onPress={() => setExplore((v) => !v)}
259|           style={{ minHeight: 56 }}
260|         />
261|       )}
262|       <InfoNote tone="peach" icon="restaurant-outline" title={t('whatToEat.portionTitle')} text={t('whatToEat.portionText')} />
263|       <Small>{t('foodPhoto.ideasNote')}</Small>
264|       <Small>{t('whatToEat.preferencesNote')}</Small>
265|       <Button title={t('whatToEat.searchOther')} variant="secondary" icon="search" onPress={searchElsewhere} style={{ borderRadius: radius.lg }} />
266|       {result.items.length > 0 && <Small style={{ textAlign: 'center' }}>{t('whatToEat.source')}</Small>}
267|     </View>
268|   );
269| 
270|   return (
271|     <View style={{ flex: 1, backgroundColor: c.background }}>
272|       <Stack.Screen options={{ title: '' }} />
273|       <ListScreen
274|         data={explore ? result.items : result.items.slice(0, SHOWN)}
275|         keyExtractor={keyExtractor}
276|         renderItem={renderItem}
277|         ListHeaderComponent={header}
278|         ListEmptyComponent={empty}
279|         ListFooterComponent={footer}
280|       />
281|     </View>
282|   );
283| }
284| 
285| /** What is left today: calories first; the macros left fold out (said in words when over). */
286| function BudgetCard({ remaining }: { remaining: MacroTotals }) {
287|   const { t } = useTranslation();
288|   const c = useColors();
289|   const locale = currentLocale();
290|   const [showMacros, setShowMacros] = useState(false);
291|   const macro = (key: 'protein' | 'carbs' | 'fat') => {
292|     const v = Math.round(remaining[key]);
293|     const over = v < 0;
294|     return (
295|       <View key={key} style={{ flexGrow: 1, flexBasis: 90, gap: 2 }}>
296|         <Text style={{ color: c.onInverseMuted, fontSize: font.meta }}>{t(`macros.${key}`)}</Text>
297|         <Text style={{ color: c.onInverse, fontSize: font.body, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
298|           {over ? t('whatToEat.over', { amount: -v }) : t('whatToEat.left', { amount: v })}
299|         </Text>
300|       </View>
301|     );
302|   };
303|   return (
304|     <View style={{ backgroundColor: c.inverse, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.xs }}>
305|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
306|         <View style={{ flex: 1 }}>
307|           <Text style={{ color: c.onInverseMuted, fontSize: font.meta }}>{t('whatToEat.fromToday')}</Text>
308|           <Text style={{ color: c.onInverse, fontSize: typeSize('body'), fontVariant: ['tabular-nums'] }}>
309|             <Text style={{ fontSize: typeSize('numLg'), fontWeight: '700' }}>{formatNumber(Math.max(0, remaining.kcal), locale)}</Text>
310|             {`${NBSP}${t('diary.remainingKcal')}`}
311|           </Text>
312|         </View>
313|         <Ionicons name="sparkles-outline" size={24} color={c.onInverse} accessibilityElementsHidden importantForAccessibility="no" />
314|       </View>
315|       <Pressable
316|         onPress={() => setShowMacros((v) => !v)}
317|         accessibilityRole="button"
318|         accessibilityState={{ expanded: showMacros }}
319|         style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', opacity: pressed ? 0.7 : 1 })}
320|       >
321|         <Text style={{ color: c.onInverse, fontSize: typeSize('label'), fontWeight: '600' }}>{t(showMacros ? 'whatToEat.hideMacros' : 'whatToEat.showMacros')}</Text>
322|         <Ionicons name={showMacros ? 'chevron-up' : 'chevron-down'} size={16} color={c.onInverse} accessibilityElementsHidden importantForAccessibility="no" />
323|       </Pressable>
324|       {showMacros && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>{(['protein', 'carbs', 'fat'] as const).map(macro)}</View>}
325|     </View>
326|   );
327| }
328| 
329| function useIdeaText(item: Suggestion) {
330|   const { t } = useTranslation();
331|   const locale = currentLocale();
332|   const n = (v: number) => formatNumber(v, locale);
333|   const hideNumbers = useApp((s) => s.hideNumbers);
334|   return {
335|     hideNumbers,
336|     serving: `${item.servingLabel} · ${n(item.grams)}${NBSP}g`,
337|     kcal: `${n(item.kcal)}${NBSP}${t('common.kcal')}`,
338|     protein: t('whatToEat.protein', { amount: `${n(item.protein)}${NBSP}g` }),
339|     a11y: hideNumbers
340|       ? t('whatToEat.itemA11yHidden', { name: item.name, serving: item.servingLabel })
341|       : t('whatToEat.itemA11y', { name: item.name, serving: item.servingLabel, kcal: n(item.kcal), protein: n(item.protein) }),
342|   };
343| }
344| 
345| /**
346|  * One idea as on board 3: its picture on the left, name, portion and calories, and under them a
347|  * strip that says where it is from. The whole card opens the food to choose the portion.
348|  */
349| const IdeaCard = memo(function IdeaCard({
350|   item,
351|   onOpen,
352|   favorite,
353|   onToggleFavorite,
354| }: {
355|   item: Suggestion;
356|   onOpen: (s: Suggestion) => void;
357|   favorite: boolean;
358|   onToggleFavorite: (s: Suggestion) => void;
359| }) {
360|   const { t } = useTranslation();
361|   const c = useColors();
362|   const text = useIdeaText(item);
363|   const local = item.category === 'dominican' || item.category === 'latin';
364|   return (
365|     <View style={{ marginBottom: spacing.md, backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border }}>
366|       <Pressable
367|         onPress={() => onOpen(item)}
368|         accessibilityRole="button"
369|         accessibilityLabel={text.a11y}
370|         accessibilityHint={t('whatToEat.viewPortion')}
371|         style={({ pressed }) => ({ padding: spacing.sm, gap: spacing.sm, borderRadius: radius.xl, opacity: pressed ? 0.75 : 1 })}
372|       >
373|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
374|           {/* At the top, so the heart button over it stays on the photo when the name takes several lines. */}
375|           <FoodArt kind={foodArtFor({ name: item.name })} photo={foodPhotoFor(item.key)} width={128} height={92} rounded={radius.lg} style={{ alignSelf: 'flex-start' }} />
376|           <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
377|             <Text style={{ color: c.text, fontSize: typeSize('subtitle'), fontWeight: '600' }}>{item.name}</Text>
378|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{text.serving}</Text>
379|             {!text.hideNumbers && <Text style={{ color: c.textMuted, fontSize: font.meta, fontVariant: ['tabular-nums'] }}>{`${text.kcal} · ${text.protein}`}</Text>}
380|           </View>
381|           <Ionicons name="chevron-forward" size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
382|         </View>
383|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
384|           <Ionicons name="bulb-outline" size={16} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
385|           <Text style={{ flex: 1, color: c.text, fontSize: font.small }}>
386|             {local ? `${t('diary.ideasEyebrow')} · ${t(`whatToEat.categories.${item.category}`)}` : t(`whatToEat.categories.${item.category}`)}
387|           </Text>
388|         </View>
389|       </Pressable>
390|       {/* Beside the card's button, not inside it: two separate buttons for screen readers. */}
391|       <Pressable
392|         onPress={() => onToggleFavorite(item)}
393|         accessibilityRole="button"
394|         // The label says what a tap does («Quitar … de favoritos»), so it is not also announced as pressed.
395|         accessibilityLabel={t(favorite ? 'whatToEat.removeFavorite' : 'whatToEat.addFavorite', { name: item.name })}
396|         // A 48 dp target (point 87; the web measures the box, not hitSlop) with the same 36 dp light circle drawn inside it.
397|         style={({ pressed }) => ({
398|           position: 'absolute',
399|           top: spacing.sm - 2,
400|           left: spacing.sm - 2,
401|           width: 48,
402|           height: 48,
403|           alignItems: 'center',
404|           justifyContent: 'center',
405|           opacity: pressed ? 0.7 : 1,
406|         })}
407|       >
408|         <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)' }}>
409|           <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color={HEART} accessibilityElementsHidden importantForAccessibility="no" />
410|         </View>
411|       </Pressable>
412|     </View>
413|   );
414| });
```

### FILE: src/components/CompareCard.tsx (commit 47bdf025)
```tsx
  1| import { useFocusEffect } from 'expo-router';
  2| import { useCallback, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { View } from 'react-native';
  5| import { Text } from './typography';
  6| 
  7| import { getDailyTotals, getWaterRange, listCompleteDays, listWeights } from '../db/repo';
  8| import { currentLocale } from '../i18n';
  9| import { todayKey } from '../lib/dates';
 10| import { formatNumber } from '../lib/format';
 11| import { visibleNutrientRows } from '../lib/hideNumbers';
 12| import { buildDays, compareStats, type PeriodStats, periodStats, rollingPeriods } from '../lib/periods';
 13| import { weightTrend } from '../lib/trend';
 14| import type { Goals, UnitSystem } from '../lib/types';
 15| import { displayWeight, weightUnit } from '../lib/units';
 16| import { useApp } from '../store/app';
 17| import { font, spacing, typeSize, useColors } from '../theme';
 18| import { TANDA3_OBJECTS } from './approvedObjects';
 19| import { MacrosLocked, useMacrosAdvanced } from './MacrosLock';
 20| import { Card, DecorImage, Segmented, SectionTitle, Small } from './ui';
 21| 
 22| type Span = 7 | 30;
 23| 
 24| /**
 25|  * Improvement 38 (Avanzado): the last 7 or 30 days next to the 7 or 30 before. Averages are per
 26|  * logged day, so a period with fewer logged days still compares fairly.
 27|  */
 28| export function CompareCard({ goals, units }: { goals: Goals; units: UnitSystem }) {
 29|   // Macros Avanzada (audit E4): the card checks access itself, wherever it is placed.
 30|   return useMacrosAdvanced() ? <CompareWeeks goals={goals} units={units} /> : <MacrosLocked feature="compareWeeks" />;
 31| }
 32| 
 33| function CompareWeeks({ goals, units }: { goals: Goals; units: UnitSystem }) {
 34|   const { t } = useTranslation();
 35|   const c = useColors();
 36|   const locale = currentLocale();
 37|   const hideNumbers = useApp((s) => s.hideNumbers);
 38|   const [span, setSpan] = useState<Span>(7);
 39|   const [data, setData] = useState<{ current: PeriodStats; previous: PeriodStats } | null>(null);
 40| 
 41|   useFocusEffect(
 42|     useCallback(() => {
 43|       const { current, previous } = rollingPeriods(todayKey(), span);
 44|       Promise.all([
 45|         getDailyTotals(previous.from, current.to),
 46|         getWaterRange(previous.from, current.to),
 47|         listCompleteDays(previous.from, current.to),
 48|         listWeights(),
 49|       ]).then(([totals, water, complete, weights]) => {
 50|         const trend = weightTrend(weights);
 51|         setData({
 52|           current: periodStats(buildDays(current.from, current.to, totals, water, complete), goals, trend),
 53|           previous: periodStats(buildDays(previous.from, previous.to, totals, water, complete), goals, trend),
 54|         });
 55|       });
 56|     }, [span, goals]),
 57|   );
 58| 
 59|   const unit = weightUnit(units);
 60|   const delta = data ? compareStats(data.current, data.previous) : null;
 61|   const n = (v: number | null | undefined, digits = 0, suffix = '') => (v == null ? '—' : `${formatNumber(v, locale, digits)}${suffix}`);
 62|   const signed = (v: number | null, digits = 0, suffix = '') =>
 63|     v == null ? '' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${formatNumber(Math.abs(v), locale, digits)}${suffix}`;
 64|   const kgDigits = 1;
 65|   const w = (kg: number | null) => (kg == null ? null : displayWeight(kg, units));
 66| 
 67|   const rows = data
 68|     ? [
 69|         { key: 'kcal', label: t('compare.kcal'), a: n(data.current.avg?.kcal), b: n(data.previous.avg?.kcal), d: signed(delta!.kcal) },
 70|         { key: 'protein', label: t('compare.protein'), a: n(data.current.avg?.protein, 0, ' g'), b: n(data.previous.avg?.protein, 0, ' g'), d: signed(delta!.protein, 0, ' g') },
 71|         { key: 'carbs', label: t('compare.carbs'), a: n(data.current.avg?.carbs, 0, ' g'), b: n(data.previous.avg?.carbs, 0, ' g'), d: signed(delta!.carbs, 0, ' g') },
 72|         { key: 'fat', label: t('compare.fat'), a: n(data.current.avg?.fat, 0, ' g'), b: n(data.previous.avg?.fat, 0, ' g'), d: signed(delta!.fat, 0, ' g') },
 73|         { key: 'logged', label: t('compare.logged'), a: `${data.current.logged}/${span}`, b: `${data.previous.logged}/${span}`, d: signed(delta!.logged) },
 74|         {
 75|           key: 'water',
 76|           label: t('compare.water'),
 77|           a: n(data.current.avgWaterMl == null ? null : data.current.avgWaterMl / 1000, 1, ' L'),
 78|           b: n(data.previous.avgWaterMl == null ? null : data.previous.avgWaterMl / 1000, 1, ' L'),
 79|           d: signed(delta!.waterMl == null ? null : delta!.waterMl / 1000, 1, ' L'),
 80|         },
 81|         {
 82|           key: 'weight',
 83|           label: t('compare.weight'),
 84|           a: signed(w(data.current.weightChange), kgDigits, ` ${unit}`) || '—',
 85|           b: signed(w(data.previous.weightChange), kgDigits, ` ${unit}`) || '—',
 86|           d: '',
 87|         },
 88|       ]
 89|     : [];
 90| 
 91|   return (
 92|     <Card style={{ gap: spacing.md }}>
 93|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
 94|         <DecorImage source={TANDA3_OBJECTS.inv19.row} />
 95|         <View style={{ flex: 1 }}>
 96|           <SectionTitle>{t('compare.title')}</SectionTitle>
 97|         </View>
 98|       </View>
 99|       <Segmented<Span>
100|         value={span}
101|         onChange={setSpan}
102|         options={[
103|           { value: 7, label: t('compare.weeks') },
104|           { value: 30, label: t('compare.months') },
105|         ]}
106|       />
107|       <View style={{ flexDirection: 'row', gap: spacing.sm }}>
108|         <Text style={{ flex: 2, color: c.textMuted, fontSize: font.meta }} />
109|         <Text style={{ flex: 1.2, color: c.textMuted, fontSize: font.meta, textAlign: 'right' }}>{t(span === 7 ? 'compare.last7' : 'compare.last30')}</Text>
110|         <Text style={{ flex: 1.2, color: c.textMuted, fontSize: font.meta, textAlign: 'right' }}>{t(span === 7 ? 'compare.prev7' : 'compare.prev30')}</Text>
111|         <Text style={{ flex: 1, color: c.textMuted, fontSize: font.meta, textAlign: 'right' }}>{t('compare.diff')}</Text>
112|       </View>
113|       {visibleNutrientRows(rows, hideNumbers).map((r) => (
114|         <View key={r.key} style={{ flexDirection: 'row', gap: spacing.sm }} accessible accessibilityLabel={`${r.label}: ${r.a}, ${r.b}, ${r.d}`}>
115|           <Text style={{ flex: 2, color: c.text, fontSize: typeSize('label') }}>{r.label}</Text>
116|           <Text style={{ flex: 1.2, color: c.text, fontSize: typeSize('label'), fontWeight: '600', textAlign: 'right' }}>{r.a}</Text>
117|           <Text style={{ flex: 1.2, color: c.textMuted, fontSize: typeSize('label'), textAlign: 'right' }}>{r.b}</Text>
118|           <Text style={{ flex: 1, color: c.textMuted, fontSize: typeSize('label'), textAlign: 'right' }}>{r.d}</Text>
119|         </View>
120|       ))}
121|       <Small>{t('compare.note')}</Small>
122|     </Card>
123|   );
124| }
```

### FILE: src/components/FoodArt.tsx (commit 33b50202)
```tsx
 1| import { memo, useReducer } from 'react';
 2| import { View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
 3| import { SvgXml } from 'react-native-svg';
 4| 
 5| import type { FoodArtKind } from '../lib/foodArt';
 6| import type { FoodPhotoMatch } from '../lib/foodPhotoMatch';
 7| import { radius } from '../theme';
 8| import { foodArtXml } from './foodArtXml';
 9| import { FOOD_PHOTOS, type FoodPhotoFiles } from './foodPhotos';
10| import { FOOD_ART_PHOTOS } from './higgsfieldFotos';
11| import { FOOD_PHOTOS_BY_FOOD } from './foodPhotosByFood';
12| import { ScreenImage } from './ScreenImage';
13| 
14| /** The two files of a food's photo: its own, else that of its kind. */
15| function filesFor(photo: FoodPhotoMatch | null | undefined): FoodPhotoFiles | undefined {
16|   if (!photo) return undefined;
17|   return photo.food !== undefined ? FOOD_PHOTOS_BY_FOOD[photo.food] : FOOD_PHOTOS[photo.kind];
18| }
19| 
20| /** Pictures up to this size (points) use the 384 px file; bigger ones the 1024 px file. */
21| const SMALL_MAX = 160;
22| /** Pictures up to this size (points) use the 192 px file of a kind's photo. */
23| const KIND_SMALL_MAX = 96;
24| 
25| /**
26|  * Photos that failed to load in this session: never tried again, so a broken file can't loop; the
27|  * drawing takes their place and nothing else changes (the food, its portion and the diary stay).
28|  */
29| const failed = new Set<unknown>();
30| 
31| /**
32|  * A food picture: a photo the person took (when given), else the app's photo when the food was
33|  * reviewed for one (`photo`, from src/lib/foodPhotoMatch.ts), else the drawing of its kind
34|  * (src/components/foodArt.ts). Always decorative: the name and numbers beside it say what it is, so
35|  * it is hidden from screen readers; a screen that must say a photo is illustrative says it in
36|  * visible text. A wide frame shows the middle of the picture, where the food is.
37|  */
38| export const FoodArt = memo(function FoodArt({
39|   kind,
40|   photo,
41|   photoUri,
42|   width,
43|   height,
44|   rounded = radius.lg,
45|   style,
46| }: {
47|   kind: FoodArtKind;
48|   photo?: FoodPhotoMatch | null;
49|   photoUri?: string | null;
50|   width: number;
51|   height?: number;
52|   rounded?: number;
53|   style?: StyleProp<ViewStyle>;
54| }) {
55|   const [, rerender] = useReducer((n: number) => n + 1, 0);
56|   const h = height ?? width;
57|   const files = filesFor(photo);
58|   const appPhoto = files ? (Math.max(width, h) <= SMALL_MAX ? files.small : files.large) : undefined;
59|   // No photo of its own: the Higgsfield photo of its kind (192 px up to 96 dp, else 384 px); the drawing is only the last resort.
60|   const kindFiles = FOOD_ART_PHOTOS[kind];
61|   const kindPhoto = kindFiles ? (Math.max(width, h) <= KIND_SMALL_MAX ? kindFiles.small : kindFiles.large) : undefined;
62|   const source: ImageSourcePropType | undefined = photoUri ? { uri: photoUri } : appPhoto ?? kindPhoto;
63|   const id = photoUri ?? appPhoto ?? kindPhoto;
64|   return (
65|     <View
66|       accessibilityElementsHidden
67|       importantForAccessibility="no-hide-descendants"
68|       style={[{ width, height: h, borderRadius: rounded, overflow: 'hidden', backgroundColor: '#F1E7D6' }, style]}
69|     >
70|       {source && !failed.has(id) ? (
71|         <ScreenImage resizeMethod="resize"
72|           source={source}
73|           accessible={false}
74|           style={{ width, height: h }}
75|           resizeMode="cover"
76|           onError={() => {
77|             failed.add(id);
78|             rerender();
79|           }}
80|         />
81|       ) : (
82|         <SvgXml xml={foodArtXml(kind)} width={width} height={h} preserveAspectRatio="xMidYMid slice" />
83|       )}
84|     </View>
85|   );
86| });
87| 
88| /** Whether a food's app photo will be shown (the file exists and has not failed): for the visible notes. */
89| export function hasFoodPhoto(photo: FoodPhotoMatch | null | undefined): boolean {
90|   const files = filesFor(photo);
91|   return !!files && !failed.has(files.large) && !failed.has(files.small);
92| }
```

### FILE: src/components/FoodLight.tsx (commit b81cd5c0)
```tsx
 1| import type { TFunction } from 'i18next';
 2| import { useTranslation } from 'react-i18next';
 3| import { View } from 'react-native';
 4| import { Text } from './typography';
 5| 
 6| import type { FoodEvaluation, Light } from '../lib/foodQuality';
 7| import { font, radius, spacing, useColors, type Colors } from '../theme';
 8| 
 9| /**
10|  * The traffic light of a food (improvement 24, experimental criterion): a colored dot always next to
11|  * its words, so the color is never the only signal; with no color, the reason. Rules and the order
12|  * they apply in: src/lib/foodQuality.ts (evaluateFood).
13|  */
14| 
15| export function lightColor(c: Colors, light: Light): string {
16|   return light === 'green' ? c.lightGreen : light === 'yellow' ? c.lightYellow : light === 'orange' ? c.lightOrange : c.lightRed;
17| }
18| 
19| /** The words of a light: alcohol has its own message, whatever its color. */
20| export function lightWords(t: TFunction, e: Pick<FoodEvaluation, 'light' | 'rule'>, size: 'short' | 'long'): string {
21|   if (e.rule === 'alcohol') return t(size === 'short' ? 'light.alcoholShort' : 'light.alcohol');
22|   return e.light ? t(`light.${size}.${e.light}`) : '';
23| }
24| 
25| /** A small dot for lists; the row's screen-reader label carries the words. */
26| export function LightDot({ light, size = 10 }: { light: Light; size?: number }) {
27|   const c = useColors();
28|   return (
29|     <View
30|       accessibilityElementsHidden
31|       importantForAccessibility="no-hide-descendants"
32|       style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: lightColor(c, light) }}
33|     />
34|   );
35| }
36| 
37| /** Translate the engine's explanation without deriving rules again in the UI. */
38| function reasonDetail(t: TFunction, reason: FoodEvaluation['reason']): string | null {
39|   switch (reason.kind) {
40|     case 'missing':
41|       return t(reason.detailKey, { list: reason.nutrients.map((k) => t(`light.nutrient.${k}`)).join(', ') });
42|     case 'range':
43|       return t(reason.detailKey, { worst: t(`light.short.${reason.colors[0]}`), best: t(`light.short.${reason.colors[1]}`) });
44|     case 'color':
45|       return t(reason.key);
46|     case 'noColor':
47|       return reason.detailKey ? t(reason.detailKey) : null;
48|   }
49| }
50| 
51| /** The light with its full words, the rule that set it and how it is decided (the food's screen). */
52| export function FoodLightCard({ evaluation: e }: { evaluation: FoodEvaluation }) {
53|   const { t } = useTranslation();
54|   const c = useColors();
55|   const title = e.reason.kind === 'color' ? lightWords(t, e, 'long') : t(e.reason.key);
56|   const detail = reasonDetail(t, e.reason);
57|   // Plain words only: the NRF index and the criterion's version stay in the code and the review workbook (point 82).
58|   const how = t('light.how');
59|   return (
60|     <View
61|       accessible
62|       accessibilityLabel={[`${t('light.title')}: ${title}.`, detail, how].filter(Boolean).join(' ')}
63|       style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
64|     >
65|       <View style={{ marginTop: 4 }}>
66|         {e.light ? (
67|           <LightDot light={e.light} size={14} />
68|         ) : (
69|           // No color: an empty ring, so nothing reads as a color.
70|           <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: c.textMuted }} />
71|         )}
72|       </View>
73|       <View style={{ flex: 1, gap: 2 }}>
74|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
75|         {detail ? <Text style={{ color: c.text, fontSize: font.small }}>{detail}</Text> : null}
76|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{how}</Text>
77|       </View>
78|     </View>
79|   );
80| }
```

### FILE: src/components/FoodRow.tsx (commit b81cd5c0)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { useTranslation } from 'react-i18next';
 3| import { Pressable, useWindowDimensions, View } from 'react-native';
 4| import { Text } from './typography';
 5| 
 6| import { currentLocale } from '../i18n';
 7| import { foodArtFor } from '../lib/foodArt';
 8| import { foodPhotoFor } from '../lib/foodPhotoMatch';
 9| import { shouldStackFoodKcal } from '../lib/foodRowLayout';
10| import { evaluateFood } from '../lib/foodQuality';
11| import { formatNumber } from '../lib/format';
12| import { defaultServing, nutrientsForGrams } from '../lib/nutrition';
13| import type { FoodItem } from '../lib/types';
14| import { useApp } from '../store/app';
15| import { font, radius, spacing, useColors } from '../theme';
16| import { FoodArt } from './FoodArt';
17| import { LightDot, lightWords } from './FoodLight';
18| import { Badge, useTextScale } from './ui';
19| 
20| /**
21|  * A food in a list (search, recent, favorites): a drawing of its kind (or the product's photo), name,
22|  * reference portion with its grams and where it comes from, and the calories of that portion. The
23|  * whole row opens the food; the arrow says so.
24|  */
25| export function FoodRow({ item, onPress }: { item: FoodItem; onPress: () => void }) {
26|   const { t } = useTranslation();
27|   const c = useColors();
28|   const locale = currentLocale();
29|   const { width } = useWindowDimensions();
30|   const stackKcal = shouldStackFoodKcal(width, useTextScale());
31|   const serving = defaultServing(item);
32|   const kcal = nutrientsForGrams(item.per100g, serving.grams).kcal;
33|   const showFoodLight = useApp((s) => s.showFoodLight);
34|   const hideNumbers = useApp((s) => s.hideNumbers);
35|   const evaluation = showFoodLight ? evaluateFood(item) : null;
36|   const light = evaluation?.light ?? null;
37|   const lightText = evaluation && light ? lightWords(t, evaluation, 'short') : '';
38|   const tag =
39|     item.source === 'recipe' ? t('add.recipeTag') : item.source === 'custom' ? t('add.customTag') : item.source === 'ai' ? t('add.aiTag') : null;
40|   // «1 huevo (50 g)», without repeating the grams when the portion is already in grams.
41|   const portion = /\bg$/.test(serving.label.trim()) ? serving.label : `${serving.label} (${formatNumber(serving.grams, locale)} g)`;
42|   const origin = tag ? null : t(`add.origin.${item.source}`);
43|   const details = [item.brand, portion, origin].filter(Boolean).join(' · ');
44|   return (
45|     <Pressable
46|       onPress={onPress}
47|       accessibilityRole="button"
48|       accessibilityLabel={[`${item.name}${tag ? `, ${tag}` : ''}`, details, hideNumbers ? '' : `${formatNumber(kcal, locale)} ${t('common.kcal')}`, lightText].filter(Boolean).join('. ')}
49|       style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 72, paddingVertical: spacing.sm, opacity: pressed ? 0.6 : 1 })}
50|     >
51|       <FoodArt kind={foodArtFor({ name: item.name, group: item.quality?.group })} photo={foodPhotoFor(item.key)} photoUri={item.imageUrl} width={52} rounded={radius.md} />
52|       <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
53|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
54|           <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', flexShrink: 1 }} numberOfLines={3}>
55|             {item.name}
56|           </Text>
57|           {tag && <Badge label={tag} />}
58|         </View>
59|         <Text style={{ color: c.textMuted, fontSize: font.meta }} numberOfLines={2}>
60|           {details}
61|         </Text>
62|         {!hideNumbers && stackKcal && (
63|           <Text style={{ color: c.text, fontWeight: '600', fontSize: font.body, fontVariant: ['tabular-nums'] }}>
64|             {formatNumber(kcal, locale)} <Text style={{ color: c.textMuted, fontWeight: '400', fontSize: font.small }}>{t('common.kcal')}</Text>
65|           </Text>
66|         )}
67|         {light && (
68|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
69|             <LightDot light={light} />
70|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{lightText}</Text>
71|           </View>
72|         )}
73|       </View>
74|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
75|         {!hideNumbers && !stackKcal && (
76|           <Text style={{ color: c.text, fontWeight: '600', fontSize: font.body, fontVariant: ['tabular-nums'] }}>
77|             {formatNumber(kcal, locale)} <Text style={{ color: c.textMuted, fontWeight: '400', fontSize: font.small }}>{t('common.kcal')}</Text>
78|           </Text>
79|         )}
80|         <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
81|       </View>
82|     </Pressable>
83|   );
84| }
```

### FILE: src/components/LeafArt.tsx (commit 9770723f)
```tsx
 1| import Svg, { Path } from 'react-native-svg';
 2| 
 3| /**
 4|  * A sprig of leaves drawn in lines, the decoration of the boards' streak card and share card. Made
 5|  * for this app; hidden from screen readers.
 6|  */
 7| export function LeafArt({ width, height, color, strokeWidth = 2 }: { width: number; height: number; color: string; strokeWidth?: number }) {
 8|   return (
 9|     <Svg width={width} height={height} viewBox="208 246 96 144" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
10|       <Path d="M232 250c40 20 64 70 52 132M244 300c18-8 30-24 34-44M252 342c-20-2-36-12-46-30M262 380c20-10 32-28 34-50" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" />
11|       <Path d="M278 256c-22 6-34 26-30 48 22-6 34-26 30-48zM296 318c-22 4-36 22-34 44 22-4 36-22 34-44zM214 316c20 4 34 20 34 40-20-4-34-20-34-40z" stroke={color} strokeWidth={strokeWidth} fill="none" />
12|     </Svg>
13|   );
14| }
```

### FILE: src/components/MicrosCard.tsx (commit 47bdf025)
```tsx
 1| import { useTranslation } from 'react-i18next';
 2| import { StyleSheet, View } from 'react-native';
 3| import { Text } from './typography';
 4| 
 5| import { currentLocale } from '../i18n';
 6| import { formatNumber } from '../lib/format';
 7| import { sumMicros } from '../lib/nutrition';
 8| import type { LogEntry } from '../lib/types';
 9| import { font, radius, spacing, useColors } from '../theme';
10| import { MacrosLocked, useMacrosAdvanced } from './MacrosLock';
11| import { useTextScale } from './ui';
12| 
13| /**
14|  * Improvement 31 (Macros Avanzada): fiber, sugars and sodium of some entries. Only foods that have each
15|  * value count, and the card says how many do: a food without the value is never counted as zero.
16|  * There are no goals for these (no new nutrition targets); it only shows what was logged.
17|  */
18| export function MicrosCard({ entries, title }: { entries: readonly LogEntry[]; title: string }) {
19|   const { t } = useTranslation();
20|   const c = useColors();
21|   const locale = currentLocale();
22|   const scale = useTextScale();
23|   const allowed = useMacrosAdvanced();
24|   const m = sumMicros(entries);
25|   if (m.total === 0) return null;
26|   // Macros Avanzada (audit E4), checked by the card itself wherever it is shown (Hoy, a meal); «Vista completa» stays free.
27|   if (!allowed) return <MacrosLocked feature="micros" compact />;
28|   const items = [
29|     { key: 'fiber', label: t('macros.fiber'), value: m.fiber, unit: 'g', decimals: 1 },
30|     { key: 'sugar', label: t('macros.sugar'), value: m.sugar, unit: 'g', decimals: 1 },
31|     { key: 'sodium', label: t('macros.sodium'), value: m.sodium, unit: 'mg', decimals: 0 },
32|   ] as const;
33|   // None of the foods has any of the three: one plain sentence instead of three «no data».
34|   const none = items.every((i) => i.value.withData === 0);
35|   if (none) {
36|     return (
37|       <View style={{ backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: spacing.lg + 4, gap: spacing.sm }}>
38|         <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
39|           {title}
40|         </Text>
41|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('micros.none', { count: m.total })}</Text>
42|       </View>
43|     );
44|   }
45|   return (
46|     <View
47|       style={{
48|         backgroundColor: c.surface,
49|         borderRadius: radius.xl,
50|         borderWidth: StyleSheet.hairlineWidth,
51|         borderColor: c.border,
52|         padding: spacing.lg + 4,
53|         gap: spacing.md,
54|       }}
55|     >
56|       <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
57|         {title}
58|       </Text>
59|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
60|         {items.map((i) => {
61|           const amount = i.value.withData > 0 ? `${formatNumber(i.value.amount, locale, i.decimals)} ${i.unit}` : t('micros.noData');
62|           // Say plainly when the amount only adds up some of the foods (e.g. sodium of 3 of 7).
63|           const coverage =
64|             i.value.withData === 0
65|               ? ''
66|               : i.value.withData === m.total
67|                 ? t('micros.coverageAll', { count: m.total })
68|                 : t('micros.coveragePartial', { count: i.value.withData, total: m.total });
69|           return (
70|             <View
71|               key={i.key}
72|               accessible
73|               accessibilityLabel={coverage ? `${i.label}: ${amount}. ${coverage}` : `${i.label}: ${amount}`}
74|               style={{ flexGrow: 1, flexBasis: Math.round(90 * scale), gap: 2 }}
75|             >
76|               <Text style={{ color: c.textMuted, fontSize: font.meta }}>{i.label}</Text>
77|               <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{amount}</Text>
78|               {coverage ? <Text style={{ color: c.textMuted, fontSize: font.meta }}>{coverage}</Text> : null}
79|             </View>
80|           );
81|         })}
82|       </View>
83|       <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('micros.note')}</Text>
84|     </View>
85|   );
86| }
```

### FILE: src/components/PlateCard.tsx (commit cbc0e0c6)
```tsx
  1| import { useTranslation } from 'react-i18next';
  2| import { StyleSheet, View } from 'react-native';
  3| import { Text } from './typography';
  4| import Svg, { Circle, Path } from 'react-native-svg';
  5| 
  6| import { currentLocale } from '../i18n';
  7| import { PLATE_PARTS, plateMessage, type Plate, type PlatePart } from '../lib/foodQuality';
  8| import { formatNumber, formatPercent, percentsTo100 } from '../lib/format';
  9| import { font, radius, spacing, typeSize, useColors, type Colors } from '../theme';
 10| import { useTextScale } from './ui';
 11| 
 12| /**
 13|  * «Plato Come Feliz» (improvement 21): one meal drawn as a plate, each part by the grams logged (not
 14|  * calories, not room on the plate), in the order of the pyramid of the 2025–2030 US guidelines. Foods
 15|  * without a group show as «Sin clasificar» and stay in the total; how much of the weight is classified
 16|  * is always said. A legend with whole percentages that add up to 100 (largest remainder) says the same
 17|  * in words. Only a fully classified meal gets a verdict; otherwise the line speaks of the classified
 18|  * part only. Come Feliz's own guide, not an official recommendation. Rules: src/lib/foodQuality.ts
 19|  * (plateOf, recipePlateItems).
 20|  */
 21| 
 22| export function partColor(c: Colors, part: PlatePart): string {
 23|   switch (part) {
 24|     case 'protein':
 25|       return c.protein;
 26|     case 'vegFruit':
 27|       return c.plateVeg;
 28|     case 'starch':
 29|       return c.carbs;
 30|     case 'fat':
 31|       return c.fat;
 32|     case 'mixed':
 33|       return c.primary;
 34|     case 'unclassified':
 35|       return c.controlBorder;
 36|     default:
 37|       return c.plateOther;
 38|   }
 39| }
 40| 
 41| /** An SVG slice from angle a to b (radians, clockwise from the top). */
 42| function slice(cx: number, cy: number, r: number, a: number, b: number): string {
 43|   const x = (t: number) => cx + r * Math.sin(t);
 44|   const y = (t: number) => cy - r * Math.cos(t);
 45|   const large = b - a > Math.PI ? 1 : 0;
 46|   return `M ${cx} ${cy} L ${x(a)} ${y(a)} A ${r} ${r} 0 ${large} 1 ${x(b)} ${y(b)} Z`;
 47| }
 48| 
 49| export function PlateCard({ plate }: { plate: Plate }) {
 50|   const { t } = useTranslation();
 51|   const c = useColors();
 52|   const locale = currentLocale();
 53|   const scale = useTextScale();
 54|   const size = 140;
 55|   const parts = PLATE_PARTS.filter((p) => plate.grams[p] > 0);
 56|   const rounded = percentsTo100(parts.map((p) => plate.grams[p]));
 57|   const pct = (p: PlatePart) => rounded[parts.indexOf(p)];
 58|   const summary = parts.map((p) => `${t(`plate.part.${p}`)} ${formatPercent(pct(p), locale)}`).join(', ');
 59| 
 60|   // Each slice starts where the ones before it end.
 61|   const shares = parts.map((p) => plate.grams[p] / plate.total);
 62|   const slices = parts.map((p, i) => {
 63|     const from = shares.slice(0, i).reduce((s, x) => s + x, 0) * Math.PI * 2;
 64|     return { p, from, to: from + shares[i] * Math.PI * 2 };
 65|   });
 66| 
 67|   return (
 68|     <View
 69|       style={{
 70|         backgroundColor: c.surface,
 71|         borderRadius: radius.xl,
 72|         borderWidth: StyleSheet.hairlineWidth,
 73|         borderColor: c.border,
 74|         padding: spacing.lg + 4,
 75|         gap: spacing.md,
 76|       }}
 77|     >
 78|       <View style={{ gap: 2 }}>
 79|         <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
 80|           {t('plate.title')}
 81|         </Text>
 82|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('plate.subtitle')}</Text>
 83|       </View>
 84|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.lg }}>
 85|         <View accessible accessibilityLabel={`${t('plate.title')}: ${summary}`} style={{ width: size, height: size }}>
 86|           <Svg width={size} height={size}>
 87|             {/* The rim of the plate. */}
 88|             <Circle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill={c.surfaceAlt} />
 89|             {slices.length === 1 ? (
 90|               <Circle cx={size / 2} cy={size / 2} r={size / 2 - 12} fill={partColor(c, slices[0].p)} />
 91|             ) : (
 92|               slices.map((s) => <Path key={s.p} d={slice(size / 2, size / 2, size / 2 - 12, s.from, s.to)} fill={partColor(c, s.p)} stroke={c.surface} strokeWidth={2} />)
 93|             )}
 94|           </Svg>
 95|         </View>
 96|         <View style={{ flexGrow: 1, flexBasis: Math.round(140 * scale), gap: 6 }}>
 97|           {parts.map((p) => (
 98|             <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
 99|               <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: partColor(c, p) }} />
100|               <Text style={{ flex: 1, color: c.text, fontSize: typeSize('label') }}>{t(`plate.part.${p}`)}</Text>
101|               <Text style={{ color: c.text, fontSize: typeSize('label'), fontWeight: '600', fontVariant: ['tabular-nums'] }}>{formatPercent(pct(p), locale)}</Text>
102|             </View>
103|           ))}
104|         </View>
105|       </View>
106|       <Text style={{ color: c.text, fontSize: typeSize('label'), fontWeight: '600' }}>
107|         {plate.classified > 0 && plate.classifiedPct === 0 ? t('plate.classifiedLess') : t('plate.classified', { pct: formatNumber(plate.classifiedPct, locale) })}
108|       </Text>
109|       <Text style={{ color: c.text, fontSize: font.body }}>{plateMessage(plate).map((k) => t(k)).join(' ')}</Text>
110|       <Text style={{ color: c.textMuted, fontSize: font.meta }}>
111|         {[
112|           t('plate.note'),
113|           plate.unknown > 0 ? t('plate.unknown', { count: plate.unknown }) : null,
114|           plate.recipes.length > 0
115|             ? t('plate.recipe', { count: plate.recipes.length, names: plate.recipes.length === 1 ? plate.recipes[0] : plate.recipes.map((r) => `«${r}»`).join(', ') })
116|             : null,
117|           plate.drunk > 0 ? t('plate.drunk') : null,
118|         ]
119|           .filter(Boolean)
120|           .join(' ')}
121|       </Text>
122|     </View>
123|   );
124| }
```

### FILE: src/components/PortionControl.tsx (commit 9770723f)
```tsx
 1| import Slider from '@react-native-community/slider';
 2| import { View } from 'react-native';
 3| 
 4| import { parseDecimal } from '../lib/units';
 5| import { portionRange } from '../lib/visuals';
 6| import { spacing, useColors } from '../theme';
 7| import { Field } from './ui';
 8| 
 9| /**
10|  * Grams of a food, adjustable by touch (slider, 5 g steps) or typed (the accessible alternative;
11|  * it also takes amounts beyond the slider's range). The typed text is the single source of truth.
12|  */
13| export function PortionControl({
14|   gramsText,
15|   onChange,
16|   estimateGrams,
17|   label,
18|   error,
19| }: {
20|   gramsText: string;
21|   onChange: (text: string) => void;
22|   estimateGrams: number;
23|   label: string;
24|   error?: string | null;
25| }) {
26|   const c = useColors();
27|   const { min, max } = portionRange(estimateGrams);
28|   const typed = parseDecimal(gramsText);
29|   const value = Number.isFinite(typed) ? Math.min(Math.max(typed, min), max) : Math.min(Math.max(estimateGrams, min), max);
30|   return (
31|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
32|       <Slider
33|         style={{ flex: 1, height: 40 }}
34|         minimumValue={min}
35|         maximumValue={max}
36|         step={5}
37|         value={value}
38|         onValueChange={(v) => onChange(String(Math.round(v)))}
39|         minimumTrackTintColor={c.primary}
40|         maximumTrackTintColor={c.border}
41|         thumbTintColor={c.primary}
42|         accessibilityLabel={label}
43|       />
44|       <Field
45|         value={gramsText}
46|         onChangeText={onChange}
47|         keyboardType="decimal-pad"
48|         suffix="g"
49|         containerStyle={{ width: 116 }}
50|         accessibilityLabel={label}
51|         error={error}
52|       />
53|     </View>
54|   );
55| }
```

### FILE: src/components/foodArtXml.ts (commit 9770723f)
```ts
  1| import type { FoodArtKind } from '../lib/foodArt';
  2| 
  3| /**
  4|  * Food drawings for the 2 October 2026 redesign. The owner's choice was free images first: these are
  5|  * original drawings made for Come Feliz (no third-party rights), in one style: a plate seen from
  6|  * above on a warm table. They show what kind of food something is, never its portion, ingredients or
  7|  * calories, and are hidden from screen readers wherever they are used. A real photo can replace any
  8|  * of them later without changing the screens (FoodArt takes either).
  9|  */
 10| 
 11| const W = 200;
 12| 
 13| /** Table and plate shared by the plated dishes. */
 14| const plate = (bg: string) =>
 15|   `<rect width="${W}" height="${W}" fill="${bg}"/>` +
 16|   `<path d="M0 150 200 118V200H0Z" fill="#000" opacity=".035"/>` +
 17|   `<ellipse cx="106" cy="112" rx="82" ry="80" fill="#3B2A1A" opacity=".10"/>` +
 18|   `<circle cx="100" cy="102" r="82" fill="#FFFDF8"/>` +
 19|   `<circle cx="100" cy="102" r="66" fill="#F4EDE2"/>` +
 20|   `<circle cx="100" cy="102" r="66" fill="none" stroke="#E6DCCB" stroke-width="1.5"/>`;
 21| 
 22| const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}">${body}</svg>`;
 23| 
 24| /** Cilantro leaves, a little green that ties the dishes together. */
 25| const herbs = (points: [number, number, number][]) =>
 26|   points.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" transform="rotate(${r} ${x} ${y})" fill="#4E8A3E"/>`).join('');
 27| 
 28| const riceMound = (cx: number, cy: number, rx: number, ry: number) =>
 29|   `<ellipse cx="${cx}" cy="${cy + 3}" rx="${rx}" ry="${ry}" fill="#E7DDCB"/>` +
 30|   `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF"/>` +
 31|   Array.from({ length: 14 }, (_, i) => {
 32|     const a = (i * 137.5 * Math.PI) / 180;
 33|     const d = Math.sqrt(i / 14);
 34|     const x = cx + Math.cos(a) * rx * 0.75 * d;
 35|     const y = cy + Math.sin(a) * ry * 0.75 * d;
 36|     return `<rect x="${(x - 3).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="6" height="2.2" rx="1.1" transform="rotate(${(i * 47) % 180} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#EAE2D2"/>`;
 37|   }).join('');
 38| 
 39| const beanPool = (cx: number, cy: number, rx: number, ry: number) =>
 40|   `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#7A2E25"/>` +
 41|   `<ellipse cx="${cx - rx * 0.2}" cy="${cy - ry * 0.25}" rx="${rx * 0.55}" ry="${ry * 0.4}" fill="#8E3A2E" opacity=".7"/>` +
 42|   Array.from({ length: 9 }, (_, i) => {
 43|     const a = (i * 137.5 * Math.PI) / 180;
 44|     const d = Math.sqrt((i + 0.5) / 9);
 45|     const x = cx + Math.cos(a) * rx * 0.7 * d;
 46|     const y = cy + Math.sin(a) * ry * 0.7 * d;
 47|     return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="4" transform="rotate(${(i * 61) % 180} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#A24C3A"/><ellipse cx="${(x - 1.5).toFixed(1)}" cy="${(y - 1.2).toFixed(1)}" rx="2" ry="1" fill="#C8735F"/>`;
 48|   }).join('');
 49| 
 50| const drumstick = (x: number, y: number, rot: number) =>
 51|   `<g transform="rotate(${rot} ${x} ${y})">` +
 52|   `<rect x="${x + 22}" y="${y - 4}" width="18" height="8" rx="4" fill="#F3E9D8"/>` +
 53|   `<circle cx="${x + 41}" cy="${y - 4}" r="5" fill="#F3E9D8"/><circle cx="${x + 41}" cy="${y + 4}" r="5" fill="#F3E9D8"/>` +
 54|   `<ellipse cx="${x}" cy="${y}" rx="30" ry="19" fill="#94451F"/>` +
 55|   `<ellipse cx="${x - 5}" cy="${y - 6}" rx="17" ry="7" fill="#B8622F" opacity=".85"/>` +
 56|   `<ellipse cx="${x - 9}" cy="${y - 8}" rx="6" ry="2.5" fill="#D98A4E" opacity=".8"/>` +
 57|   `</g>`;
 58| 
 59| const tomato = (x: number, y: number, r: number) =>
 60|   `<circle cx="${x}" cy="${y}" r="${r}" fill="#D8452B"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#EE6A4E"/>` +
 61|   `<circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="1.6" fill="#F7D9A8"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.15}" r="1.6" fill="#F7D9A8"/><circle cx="${x}" cy="${y + r * 0.35}" r="1.6" fill="#F7D9A8"/>`;
 62| 
 63| const leaf = (x: number, y: number, rx: number, ry: number, rot: number, fill: string) =>
 64|   `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${fill}"/>` +
 65|   `<path d="M${x - rx * 0.8} ${y}h${rx * 1.6}" transform="rotate(${rot} ${x} ${y})" stroke="#3D6E2F" stroke-width="1.2" opacity=".5"/>`;
 66| 
 67| const salad = (cx: number, cy: number, s: number) =>
 68|   leaf(cx - 14 * s, cy - 6 * s, 20 * s, 12 * s, -25, '#6FA548') +
 69|   leaf(cx + 12 * s, cy - 10 * s, 19 * s, 11 * s, 30, '#5C9640') +
 70|   leaf(cx, cy + 10 * s, 21 * s, 12 * s, 5, '#7DB255') +
 71|   tomato(cx + 14 * s, cy + 10 * s, 9 * s) +
 72|   `<circle cx="${cx - 14 * s}" cy="${cy + 12 * s}" r="${8 * s}" fill="#CFE6A8" stroke="#4E8A3E" stroke-width="${2 * s}"/>` +
 73|   `<circle cx="${cx - 2 * s}" cy="${cy - 14 * s}" r="${7 * s}" fill="none" stroke="#9B3A6B" stroke-width="${2.2 * s}"/>`;
 74| 
 75| const ART: Record<FoodArtKind, string> = {
 76|   plate: svg(
 77|     plate('#F6E3D3') +
 78|       riceMound(76, 86, 30, 24) +
 79|       beanPool(84, 130, 26, 17) +
 80|       drumstick(118, 80, 20) +
 81|       salad(130, 128, 0.75) +
 82|       herbs([
 83|         [120, 66, 20],
 84|         [128, 96, -30],
 85|       ]),
 86|   ),
 87|   rice: svg(plate('#F1E7D6') + riceMound(100, 100, 46, 38) + herbs([[112, 82, 30], [84, 112, -20], [118, 116, 60]])),
 88|   beans: svg(
 89|     plate('#F6E3D3') +
 90|       `<circle cx="100" cy="102" r="52" fill="#E9DCC6"/><circle cx="100" cy="102" r="46" fill="#7A2E25"/>` +
 91|       beanPool(100, 102, 40, 40) +
 92|       herbs([[92, 80, 20], [118, 108, -40]]),
 93|   ),
 94|   chicken: svg(
 95|     plate('#F1E7D6') +
 96|       `<ellipse cx="100" cy="104" rx="54" ry="46" fill="#C8743C"/><ellipse cx="96" cy="96" rx="36" ry="26" fill="#D58A4D" opacity=".6"/>` +
 97|       drumstick(84, 92, -20) +
 98|       drumstick(108, 122, 25) +
 99|       `<rect x="122" y="80" width="18" height="5" rx="2.5" transform="rotate(35 131 82)" fill="#D8452B"/><rect x="66" y="122" width="16" height="5" rx="2.5" transform="rotate(-25 74 124)" fill="#E9C46A"/>` +
100|       herbs([[124, 100, 10], [72, 108, -30], [100, 140, 40]]),
101|   ),
102|   eggs: svg(
103|     plate('#DDEBDF') +
104|       `<g transform="rotate(-18 76 98)"><ellipse cx="76" cy="98" rx="24" ry="31" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/><circle cx="76" cy="100" r="13" fill="#F2B33D"/><circle cx="72" cy="96" r="4.5" fill="#F7CB6B"/></g>` +
105|       `<g transform="rotate(16 126 108)"><ellipse cx="126" cy="108" rx="24" ry="31" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/><circle cx="126" cy="110" r="13" fill="#F2B33D"/><circle cx="122" cy="106" r="4.5" fill="#F7CB6B"/></g>` +
106|       `<circle cx="70" cy="90" r="1.3" fill="#3B2A1A"/><circle cx="80" cy="104" r="1.3" fill="#3B2A1A"/><circle cx="130" cy="114" r="1.3" fill="#3B2A1A"/><circle cx="120" cy="102" r="1.3" fill="#3B2A1A"/>` +
107|       herbs([[98, 136, 10], [106, 70, -30]]),
108|   ),
109|   friedEgg: svg(
110|     plate('#F1E7D6') +
111|       `<path d="M62 92c-6-24 22-38 42-30 20-14 48 0 40 24 16 12 6 40-16 40-12 16-44 14-50-2-22 2-32-20-16-32z" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/>` +
112|       `<circle cx="102" cy="98" r="18" fill="#F2B33D"/><circle cx="96" cy="92" r="6" fill="#F7CB6B"/>` +
113|       `<path d="M70 118q8 6 18 4" stroke="#D9A75A" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>` +
114|       herbs([[132, 124, 20], [74, 80, -30]]),
115|   ),
116|   scrambledEgg: svg(
117|     plate('#F1E7D6') +
118|       [[78, 90, 20], [104, 82, 18], [124, 100, 19], [92, 112, 21], [118, 124, 16], [72, 120, 14]]
119|         .map(([x, y, r]) => `<path d="M${x - r} ${y}q${r * 0.4} ${-r} ${r} ${-r * 0.8}q${r * 0.8} ${-r * 0.2} ${r} ${r * 0.7}q${-r * 0.1} ${r} ${-r} ${r}q${-r * 0.9} 0 ${-r} ${-r * 0.9}z" fill="#F5C843" stroke="#E2A92A" stroke-width="1.5"/>`)
120|         .join('') +
121|       herbs([[100, 100, 10], [86, 128, -20], [128, 84, 40]]),
122|   ),
123|   fish: svg(
124|     plate('#DCE8EE') +
125|       `<g transform="rotate(-12 96 104)"><path d="M146 104l22-18v36z" fill="#C98A4E"/><ellipse cx="98" cy="104" rx="52" ry="26" fill="#D9A066"/>` +
126|       `<ellipse cx="92" cy="96" rx="36" ry="10" fill="#E8BC86" opacity=".7"/>` +
127|       `<path d="M72 86l8 36M90 82l8 42M108 82l8 42M126 86l6 34" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round" opacity=".55"/>` +
128|       `<circle cx="58" cy="100" r="3.5" fill="#3B2A1A"/></g>` +
129|       `<circle cx="138" cy="142" r="15" fill="#F4D35E"/><circle cx="138" cy="142" r="12" fill="#F8E38E"/>` +
130|       `<path d="M138 130v24M126 142h24M130 134l16 16M146 134l-16 16" stroke="#F4D35E" stroke-width="1.5"/>` +
131|       herbs([[62, 138, 20], [72, 146, -30]]),
132|   ),
133|   meat: svg(
134|     plate('#F6E3D3') +
135|       `<ellipse cx="100" cy="104" rx="54" ry="46" fill="#A65A2E"/>` +
136|       [
137|         [80, 88, -15],
138|         [112, 84, 20],
139|         [92, 114, 10],
140|         [124, 114, -25],
141|         [70, 116, 30],
142|       ]
143|         .map(([x, y, r]) => `<rect x="${x - 13}" y="${y - 10}" width="26" height="20" rx="7" transform="rotate(${r} ${x} ${y})" fill="#6E3420"/><rect x="${x - 9}" y="${y - 7}" width="12" height="5" rx="2.5" transform="rotate(${r} ${x} ${y})" fill="#8C4A2C"/>`)
144|         .join('') +
145|       `<rect x="104" y="98" width="20" height="5" rx="2.5" transform="rotate(30 114 100)" fill="#E2B13C"/><rect x="78" y="100" width="18" height="5" rx="2.5" transform="rotate(-40 87 102)" fill="#5C9640"/>` +
146|       herbs([[136, 96, 10], [96, 140, -30]]),
147|   ),
148|   salad: svg(plate('#DDEBDF') + salad(100, 102, 1.45)),
149|   viveres: svg(
150|     plate('#F1E7D6') +
151|       `<ellipse cx="100" cy="108" rx="48" ry="38" fill="#D9B45A"/><ellipse cx="96" cy="100" rx="44" ry="34" fill="#E9C46A"/>` +
152|       `<path d="M66 96q14-8 28 0M84 116q16-8 30 0M104 92q12-6 22 0" stroke="#D4A94E" stroke-width="3" fill="none" stroke-linecap="round"/>` +
153|       [
154|         [84, 86],
155|         [110, 82],
156|         [100, 104],
157|         [122, 104],
158|         [80, 108],
159|       ]
160|         .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="none" stroke="#A23B72" stroke-width="3"/>`)
161|         .join(''),
162|   ),
163|   tostones: svg(
164|     plate('#F6E3D3') +
165|       [
166|         [74, 86],
167|         [118, 80],
168|         [96, 112],
169|         [134, 118],
170|         [66, 124],
171|       ]
172|         .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="#C9862E"/><circle cx="${x}" cy="${y}" r="17" fill="#E3A33F"/><circle cx="${x - 4}" cy="${y - 4}" r="6" fill="#EDBE68" opacity=".8"/>`)
173|         .join('') +
174|       `<circle cx="120" cy="146" r="2" fill="#FFFFFF"/><circle cx="84" cy="146" r="2" fill="#FFFFFF"/><circle cx="104" cy="80" r="2" fill="#FFFFFF"/>`,
175|   ),
176|   oats: svg(
177|     plate('#F1E7D6') +
178|       `<circle cx="100" cy="102" r="56" fill="#E8D3A8"/><circle cx="96" cy="96" r="40" fill="#EEDDB9" opacity=".8"/>` +
179|       [
180|         [84, 86],
181|         [104, 80],
182|         [120, 96],
183|         [112, 118],
184|         [88, 116],
185|       ]
186|         .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#F7E7A9" stroke="#E9D27E" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="#C9A54E"/>`)
187|         .join('') +
188|       `<ellipse cx="72" cy="104" rx="6" ry="4" fill="#9A6A3C"/><ellipse cx="102" cy="100" rx="6" ry="4" transform="rotate(40 102 100)" fill="#9A6A3C"/><ellipse cx="128" cy="116" rx="6" ry="4" fill="#9A6A3C"/>` +
189|       `<circle cx="96" cy="132" r="1.4" fill="#8C5A2E"/><circle cx="76" cy="122" r="1.4" fill="#8C5A2E"/><circle cx="114" cy="74" r="1.4" fill="#8C5A2E"/>`,
190|   ),
191|   fruit: svg(
192|     plate('#F6E3D3') +
193|       `<g transform="rotate(-15 92 100)"><rect x="56" y="70" width="72" height="62" rx="24" fill="#E8932F"/>` +
194|       [0, 1, 2]
195|         .flatMap((r) => [0, 1, 2, 3].map((col) => `<rect x="${60 + col * 17}" y="${74 + r * 18}" width="14" height="15" rx="4" fill="${(r + col) % 2 ? '#F6B444' : '#F2A93B'}"/>`))
196|         .join('') +
197|       `</g>` +
198|       leaf(144, 72, 18, 8, -35, '#4E8A3E') +
199|       `<circle cx="140" cy="134" r="13" fill="#F7E7A9" stroke="#E9D27E" stroke-width="2"/><circle cx="140" cy="134" r="2.5" fill="#C9A54E"/>` +
200|       `<circle cx="118" cy="148" r="12" fill="#F7E7A9" stroke="#E9D27E" stroke-width="2"/><circle cx="118" cy="148" r="2.5" fill="#C9A54E"/>`,
201|   ),
202|   soup: svg(
203|     `<rect width="200" height="200" fill="#F1E7D6"/><ellipse cx="106" cy="112" rx="82" ry="80" fill="#3B2A1A" opacity=".10"/>` +
204|       `<circle cx="100" cy="102" r="82" fill="#FFFDF8"/><circle cx="100" cy="102" r="70" fill="#E3D6C1"/><circle cx="100" cy="102" r="62" fill="#D9A441"/>` +
205|       `<circle cx="92" cy="94" r="40" fill="#E2B456" opacity=".6"/>` +
206|       `<rect x="66" y="78" width="22" height="16" rx="6" fill="#F3EAD6"/><rect x="110" y="120" width="22" height="16" rx="6" transform="rotate(20 121 128)" fill="#F3EAD6"/>` +
207|       `<circle cx="120" cy="84" r="11" fill="#E9C46A" stroke="#D4A94E" stroke-width="2"/><circle cx="80" cy="122" r="10" fill="#E9C46A" stroke="#D4A94E" stroke-width="2"/>` +
208|       `<rect x="92" y="98" width="20" height="16" rx="6" fill="#7B3B22"/><rect x="128" y="100" width="16" height="13" rx="5" fill="#7B3B22"/>` +
209|       `<circle cx="100" cy="74" r="9" fill="#F2C94C"/>` +
210|       Array.from({ length: 6 }, (_, i) => `<circle cx="${96 + (i % 3) * 4}" cy="${71 + Math.floor(i / 3) * 5}" r="1.4" fill="#E0B23A"/>`).join('') +
211|       herbs([[104, 132, 20], [70, 100, -30], [134, 126, 50]]),
212|   ),
213|   bread: svg(
214|     `<rect width="200" height="200" fill="#F1E7D6"/><ellipse cx="104" cy="116" rx="80" ry="58" fill="#3B2A1A" opacity=".08"/>` +
215|       `<rect x="26" y="70" width="148" height="92" rx="24" fill="#E7D3B0"/><rect x="32" y="76" width="136" height="80" rx="20" fill="#EFE0C3"/>` +
216|       [
217|         [72, 104, -10],
218|         [126, 98, 12],
219|         [100, 132, 4],
220|       ]
221|         .map(
222|           ([x, y, r]) =>
223|             `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="34" ry="21" fill="#C9883F"/><ellipse cx="${x - 4}" cy="${y - 4}" rx="26" ry="13" fill="#D9A15B"/>` +
224|             `<path d="M${x - 14} ${y - 8}l8 14M${x - 2} ${y - 10}l8 14M${x + 10} ${y - 8}l7 12" stroke="#B9783A" stroke-width="3" stroke-linecap="round"/></g>`,
225|         )
226|         .join(''),
227|   ),
228|   dairy: svg(
229|     `<rect width="200" height="200" fill="#DCE8EE"/><ellipse cx="100" cy="166" rx="74" ry="12" fill="#3B2A1A" opacity=".10"/>` +
230|       `<path d="M58 46h52l-6 116H64z" fill="#FFFFFF" stroke="#D5DEE3" stroke-width="2"/><path d="M60 64h48l-5 98H65z" fill="#F7F7F2"/>` +
231|       `<path d="M62 64h44" stroke="#E6ECEF" stroke-width="3"/>` +
232|       `<path d="M104 160l60-34v34z" fill="#F2C94C"/><path d="M104 160l60-34-12-8-48 30z" fill="#F7DC7A"/>` +
233|       `<circle cx="140" cy="146" r="5" fill="#E0B23A"/><circle cx="124" cy="152" r="3.5" fill="#E0B23A"/><circle cx="154" cy="138" r="3" fill="#E0B23A"/>`,
234|   ),
235|   drink: svg(
236|     `<rect width="200" height="200" fill="#F6E3D3"/><ellipse cx="100" cy="166" rx="60" ry="12" fill="#3B2A1A" opacity=".10"/>` +
237|       `<path d="M72 44h56l-8 118H80z" fill="#FFFFFF" opacity=".75" stroke="#E6D6C4" stroke-width="2"/><path d="M75 70h50l-6 90H81z" fill="#F4A13A"/>` +
238|       `<path d="M77 70h46" stroke="#F8C37A" stroke-width="4"/><rect x="104" y="26" width="6" height="70" rx="3" transform="rotate(14 107 60)" fill="#4E8A3E"/>` +
239|       `<circle cx="134" cy="56" r="17" fill="#F4A13A"/><circle cx="134" cy="56" r="13" fill="#F8C37A"/><path d="M134 43v26M121 56h26M125 47l18 18M143 47l-18 18" stroke="#F4A13A" stroke-width="1.5"/>`,
240|   ),
241|   coffee: svg(
242|     `<rect width="200" height="200" fill="#F1E7D6"/><ellipse cx="106" cy="110" rx="66" ry="64" fill="#3B2A1A" opacity=".10"/>` +
243|       `<circle cx="100" cy="102" r="66" fill="#FFFDF8"/><circle cx="100" cy="102" r="54" fill="#EFE6D8"/>` +
244|       `<rect x="138" y="94" width="34" height="16" rx="8" fill="#FFFDF8" stroke="#E6DCCB" stroke-width="2"/>` +
245|       `<circle cx="100" cy="102" r="40" fill="#FFFFFF" stroke="#E6DCCB" stroke-width="2"/><circle cx="100" cy="102" r="33" fill="#6F4A2E"/>` +
246|       `<circle cx="94" cy="96" r="14" fill="#8A6040" opacity=".6"/>`,
247|   ),
248|   sweet: svg(
249|     `<rect width="200" height="200" fill="#F6E3D3"/><ellipse cx="104" cy="150" rx="80" ry="22" fill="#3B2A1A" opacity=".10"/>` +
250|       `<ellipse cx="100" cy="142" rx="80" ry="24" fill="#FFFDF8"/><ellipse cx="100" cy="142" rx="66" ry="18" fill="#F4EDE2"/>` +
251|       `<ellipse cx="100" cy="140" rx="58" ry="14" fill="#B5651D" opacity=".85"/>` +
252|       `<path d="M52 136 64 82h72l12 54z" fill="#F2C46D"/><path d="M52 136q48 14 96 0" fill="#E9B456"/>` +
253|       `<ellipse cx="100" cy="82" rx="36" ry="10" fill="#9C4F14"/><ellipse cx="96" cy="80" rx="22" ry="5" fill="#C06A22" opacity=".8"/>` +
254|       `<path d="M70 84q-2 14 2 22M84 90q0 10 3 14M118 90q1 12-2 18M130 86q2 10-1 16" stroke="#9C4F14" stroke-width="5" stroke-linecap="round" fill="none"/>` +
255|       `<path d="M76 100q4 18 0 30" stroke="#F7D68C" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
256|   ),
257|   oil: svg(
258|     plate('#F1E7D6') +
259|       `<ellipse cx="100" cy="104" rx="34" ry="26" fill="#FFFFFF" stroke="#EADFCB" stroke-width="2"/>` +
260|       `<ellipse cx="100" cy="102" rx="27" ry="19" fill="#E9B63C"/><ellipse cx="92" cy="96" rx="10" ry="5" fill="#F6D57A" opacity=".8"/>` +
261|       `<path d="M126 92l34-26" stroke="#B9B2A4" stroke-width="7" stroke-linecap="round"/>` +
262|       herbs([[64, 136, 20], [140, 132, -30]]),
263|   ),
264| };
265| 
266| export function foodArtXml(kind: FoodArtKind): string {
267|   return ART[kind];
268| }
```

### FILE: src/components/foodPhotos.ts (commit 9770723f)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| import type { FoodPhotoKind } from '../lib/foodPhotoMatch';
 4| 
 5| /**
 6|  * The app's 21 food photos (assets/food-photos), received on 2 October 2026: 18 made with ChatGPT
 7|  * and 3 (huevo frito, huevo revuelto, aceite) with Higgsfield. Origin, sizes and checksums per file in
 8|  * docs/fotos-comida/manifest.json and docs/AUDITORIA.md. They are illustrations of a kind of food,
 9|  * not photos of measured plates.
10|  *
11|  * Each comes as WebP in two sizes, as delivered: `thumbs/` (384 px) for thumbnails and `webp/`
12|  * (1024 px) for the big pictures, so a list never loads the big one. The JPG copies of the delivery
13|  * are not bundled. Which foods show a photo is decided in src/lib/foodPhotoMatch.ts; a missing kind
14|  * keeps its drawing (src/components/foodArt.ts).
15|  */
16| export type FoodPhotoFiles = { small: ImageSourcePropType; large: ImageSourcePropType };
17| 
18| export const FOOD_PHOTOS: Record<FoodPhotoKind, FoodPhotoFiles> = {
19|   plate: { small: require('../../assets/food-photos/thumbs/plato.webp'), large: require('../../assets/food-photos/webp/plato.webp') },
20|   rice: { small: require('../../assets/food-photos/thumbs/arroz.webp'), large: require('../../assets/food-photos/webp/arroz.webp') },
21|   beans: { small: require('../../assets/food-photos/thumbs/habichuelas.webp'), large: require('../../assets/food-photos/webp/habichuelas.webp') },
22|   chicken: { small: require('../../assets/food-photos/thumbs/pollo.webp'), large: require('../../assets/food-photos/webp/pollo.webp') },
23|   eggs: { small: require('../../assets/food-photos/thumbs/huevos.webp'), large: require('../../assets/food-photos/webp/huevos.webp') },
24|   fish: { small: require('../../assets/food-photos/thumbs/pescado.webp'), large: require('../../assets/food-photos/webp/pescado.webp') },
25|   meat: { small: require('../../assets/food-photos/thumbs/carne.webp'), large: require('../../assets/food-photos/webp/carne.webp') },
26|   salad: { small: require('../../assets/food-photos/thumbs/ensalada.webp'), large: require('../../assets/food-photos/webp/ensalada.webp') },
27|   viveres: { small: require('../../assets/food-photos/thumbs/viveres.webp'), large: require('../../assets/food-photos/webp/viveres.webp') },
28|   tostones: { small: require('../../assets/food-photos/thumbs/tostones.webp'), large: require('../../assets/food-photos/webp/tostones.webp') },
29|   oats: { small: require('../../assets/food-photos/thumbs/avena.webp'), large: require('../../assets/food-photos/webp/avena.webp') },
30|   fruit: { small: require('../../assets/food-photos/thumbs/fruta.webp'), large: require('../../assets/food-photos/webp/fruta.webp') },
31|   soup: { small: require('../../assets/food-photos/thumbs/sopa.webp'), large: require('../../assets/food-photos/webp/sopa.webp') },
32|   bread: { small: require('../../assets/food-photos/thumbs/pan.webp'), large: require('../../assets/food-photos/webp/pan.webp') },
33|   dairy: { small: require('../../assets/food-photos/thumbs/lacteos.webp'), large: require('../../assets/food-photos/webp/lacteos.webp') },
34|   drink: { small: require('../../assets/food-photos/thumbs/bebida.webp'), large: require('../../assets/food-photos/webp/bebida.webp') },
35|   coffee: { small: require('../../assets/food-photos/thumbs/cafe.webp'), large: require('../../assets/food-photos/webp/cafe.webp') },
36|   sweet: { small: require('../../assets/food-photos/thumbs/dulce.webp'), large: require('../../assets/food-photos/webp/dulce.webp') },
37|   friedEgg: { small: require('../../assets/food-photos/thumbs/huevo-frito.webp'), large: require('../../assets/food-photos/webp/huevo-frito.webp') },
38|   scrambledEgg: {
39|     small: require('../../assets/food-photos/thumbs/huevo-revuelto.webp'),
40|     large: require('../../assets/food-photos/webp/huevo-revuelto.webp'),
41|   },
42|   oil: { small: require('../../assets/food-photos/thumbs/aceite.webp'), large: require('../../assets/food-photos/webp/aceite.webp') },
43| };
```

### FILE: src/components/foodPhotosByFood.ts (commit 15f8f27b)
```ts
  1| // Generated by scripts/import-food-photos.py: do not edit by hand.
  2| import type { FoodPhotoFiles } from './foodPhotos';
  3| 
  4| /** Each built-in food's own photo (same ids as src/lib/foodPhotoIds.ts): 384 px and 1024 px WebP. */
  5| export const FOOD_PHOTOS_BY_FOOD: Record<string, FoodPhotoFiles> = {
  6|   'b-aji': {
  7|     small: require('../../assets/food-photos/thumbs/b-aji.webp'),
  8|     large: require('../../assets/food-photos/webp/b-aji.webp'),
  9|   },
 10|   'b-almendras': {
 11|     small: require('../../assets/food-photos/thumbs/b-almendras.webp'),
 12|     large: require('../../assets/food-photos/webp/b-almendras.webp'),
 13|   },
 14|   'b-arroz-integral': {
 15|     small: require('../../assets/food-photos/thumbs/b-arroz-integral.webp'),
 16|     large: require('../../assets/food-photos/webp/b-arroz-integral.webp'),
 17|   },
 18|   'b-atun-aceite': {
 19|     small: require('../../assets/food-photos/thumbs/b-atun-aceite.webp'),
 20|     large: require('../../assets/food-photos/webp/b-atun-aceite.webp'),
 21|   },
 22|   'b-atun-agua': {
 23|     small: require('../../assets/food-photos/thumbs/b-atun-agua.webp'),
 24|     large: require('../../assets/food-photos/webp/b-atun-agua.webp'),
 25|   },
 26|   'b-auyama': {
 27|     small: require('../../assets/food-photos/thumbs/b-auyama.webp'),
 28|     large: require('../../assets/food-photos/webp/b-auyama.webp'),
 29|   },
 30|   'b-azucar': {
 31|     small: require('../../assets/food-photos/thumbs/b-azucar.webp'),
 32|     large: require('../../assets/food-photos/webp/b-azucar.webp'),
 33|   },
 34|   'b-brocoli': {
 35|     small: require('../../assets/food-photos/thumbs/b-brocoli.webp'),
 36|     large: require('../../assets/food-photos/webp/b-brocoli.webp'),
 37|   },
 38|   'b-carne-molida-80-20': {
 39|     small: require('../../assets/food-photos/thumbs/b-carne-molida-80-20.webp'),
 40|     large: require('../../assets/food-photos/webp/b-carne-molida-80-20.webp'),
 41|   },
 42|   'b-cebolla': {
 43|     small: require('../../assets/food-photos/thumbs/b-cebolla.webp'),
 44|     large: require('../../assets/food-photos/webp/b-cebolla.webp'),
 45|   },
 46|   'b-chocolate-leche': {
 47|     small: require('../../assets/food-photos/thumbs/b-chocolate-leche.webp'),
 48|     large: require('../../assets/food-photos/webp/b-chocolate-leche.webp'),
 49|   },
 50|   'b-clara-huevo': {
 51|     small: require('../../assets/food-photos/thumbs/b-clara-huevo.webp'),
 52|     large: require('../../assets/food-photos/webp/b-clara-huevo.webp'),
 53|   },
 54|   'b-corn-flakes': {
 55|     small: require('../../assets/food-photos/thumbs/b-corn-flakes.webp'),
 56|     large: require('../../assets/food-photos/webp/b-corn-flakes.webp'),
 57|   },
 58|   'b-galletas-dulces': {
 59|     small: require('../../assets/food-photos/thumbs/b-galletas-dulces.webp'),
 60|     large: require('../../assets/food-photos/webp/b-galletas-dulces.webp'),
 61|   },
 62|   'b-galletas-soda': {
 63|     small: require('../../assets/food-photos/thumbs/b-galletas-soda.webp'),
 64|     large: require('../../assets/food-photos/webp/b-galletas-soda.webp'),
 65|   },
 66|   'b-granola': {
 67|     small: require('../../assets/food-photos/thumbs/b-granola.webp'),
 68|     large: require('../../assets/food-photos/webp/b-granola.webp'),
 69|   },
 70|   'b-helado-vainilla': {
 71|     small: require('../../assets/food-photos/thumbs/b-helado-vainilla.webp'),
 72|     large: require('../../assets/food-photos/webp/b-helado-vainilla.webp'),
 73|   },
 74|   'b-jamon-pavo': {
 75|     small: require('../../assets/food-photos/thumbs/b-jamon-pavo.webp'),
 76|     large: require('../../assets/food-photos/webp/b-jamon-pavo.webp'),
 77|   },
 78|   'b-ketchup': {
 79|     small: require('../../assets/food-photos/thumbs/b-ketchup.webp'),
 80|     large: require('../../assets/food-photos/webp/b-ketchup.webp'),
 81|   },
 82|   'b-lechuga': {
 83|     small: require('../../assets/food-photos/thumbs/b-lechuga.webp'),
 84|     large: require('../../assets/food-photos/webp/b-lechuga.webp'),
 85|   },
 86|   'b-lomo-cerdo': {
 87|     small: require('../../assets/food-photos/thumbs/b-lomo-cerdo.webp'),
 88|     large: require('../../assets/food-photos/webp/b-lomo-cerdo.webp'),
 89|   },
 90|   'b-maiz': {
 91|     small: require('../../assets/food-photos/thumbs/b-maiz.webp'),
 92|     large: require('../../assets/food-photos/webp/b-maiz.webp'),
 93|   },
 94|   'b-mani': {
 95|     small: require('../../assets/food-photos/thumbs/b-mani.webp'),
 96|     large: require('../../assets/food-photos/webp/b-mani.webp'),
 97|   },
 98|   'b-mantequilla-mani': {
 99|     small: require('../../assets/food-photos/thumbs/b-mantequilla-mani.webp'),
100|     large: require('../../assets/food-photos/webp/b-mantequilla-mani.webp'),
101|   },
102|   'b-miel': {
103|     small: require('../../assets/food-photos/thumbs/b-miel.webp'),
104|     large: require('../../assets/food-photos/webp/b-miel.webp'),
105|   },
106|   'b-muslo-sin-piel': {
107|     small: require('../../assets/food-photos/thumbs/b-muslo-sin-piel.webp'),
108|     large: require('../../assets/food-photos/webp/b-muslo-sin-piel.webp'),
109|   },
110|   'b-pan-blanco': {
111|     small: require('../../assets/food-photos/thumbs/b-pan-blanco.webp'),
112|     large: require('../../assets/food-photos/webp/b-pan-blanco.webp'),
113|   },
114|   'b-pan-integral': {
115|     small: require('../../assets/food-photos/thumbs/b-pan-integral.webp'),
116|     large: require('../../assets/food-photos/webp/b-pan-integral.webp'),
117|   },
118|   'b-papa-hervida': {
119|     small: require('../../assets/food-photos/thumbs/b-papa-hervida.webp'),
120|     large: require('../../assets/food-photos/webp/b-papa-hervida.webp'),
121|   },
122|   'b-papas-fritas': {
123|     small: require('../../assets/food-photos/thumbs/b-papas-fritas.webp'),
124|     large: require('../../assets/food-photos/webp/b-papas-fritas.webp'),
125|   },
126|   'b-papitas': {
127|     small: require('../../assets/food-photos/thumbs/b-papitas.webp'),
128|     large: require('../../assets/food-photos/webp/b-papitas.webp'),
129|   },
130|   'b-pasta': {
131|     small: require('../../assets/food-photos/thumbs/b-pasta.webp'),
132|     large: require('../../assets/food-photos/webp/b-pasta.webp'),
133|   },
134|   'b-pavo-pechuga': {
135|     small: require('../../assets/food-photos/thumbs/b-pavo-pechuga.webp'),
136|     large: require('../../assets/food-photos/webp/b-pavo-pechuga.webp'),
137|   },
138|   'b-pechuga-plancha': {
139|     small: require('../../assets/food-photos/thumbs/b-pechuga-plancha.webp'),
140|     large: require('../../assets/food-photos/webp/b-pechuga-plancha.webp'),
141|   },
142|   'b-pepino': {
143|     small: require('../../assets/food-photos/thumbs/b-pepino.webp'),
144|     large: require('../../assets/food-photos/webp/b-pepino.webp'),
145|   },
146|   'b-pizza-queso': {
147|     small: require('../../assets/food-photos/thumbs/b-pizza-queso.webp'),
148|     large: require('../../assets/food-photos/webp/b-pizza-queso.webp'),
149|   },
150|   'b-pure-papa': {
151|     small: require('../../assets/food-photos/thumbs/b-pure-papa.webp'),
152|     large: require('../../assets/food-photos/webp/b-pure-papa.webp'),
153|   },
154|   'b-queso-blanco': {
155|     small: require('../../assets/food-photos/thumbs/b-queso-blanco.webp'),
156|     large: require('../../assets/food-photos/webp/b-queso-blanco.webp'),
157|   },
158|   'b-queso-cheddar': {
159|     small: require('../../assets/food-photos/thumbs/b-queso-cheddar.webp'),
160|     large: require('../../assets/food-photos/webp/b-queso-cheddar.webp'),
161|   },
162|   'b-remolacha': {
163|     small: require('../../assets/food-photos/thumbs/b-remolacha.webp'),
164|     large: require('../../assets/food-photos/webp/b-remolacha.webp'),
165|   },
166|   'b-repollo': {
167|     small: require('../../assets/food-photos/thumbs/b-repollo.webp'),
168|     large: require('../../assets/food-photos/webp/b-repollo.webp'),
169|   },
170|   'b-res-magra': {
171|     small: require('../../assets/food-photos/thumbs/b-res-magra.webp'),
172|     large: require('../../assets/food-photos/webp/b-res-magra.webp'),
173|   },
174|   'b-salami': {
175|     small: require('../../assets/food-photos/thumbs/b-salami.webp'),
176|     large: require('../../assets/food-photos/webp/b-salami.webp'),
177|   },
178|   'b-salchicha': {
179|     small: require('../../assets/food-photos/thumbs/b-salchicha.webp'),
180|     large: require('../../assets/food-photos/webp/b-salchicha.webp'),
181|   },
182|   'b-salmon': {
183|     small: require('../../assets/food-photos/thumbs/b-salmon.webp'),
184|     large: require('../../assets/food-photos/webp/b-salmon.webp'),
185|   },
186|   'b-sardinas': {
187|     small: require('../../assets/food-photos/thumbs/b-sardinas.webp'),
188|     large: require('../../assets/food-photos/webp/b-sardinas.webp'),
189|   },
190|   'b-tomate': {
191|     small: require('../../assets/food-photos/thumbs/b-tomate.webp'),
192|     large: require('../../assets/food-photos/webp/b-tomate.webp'),
193|   },
194|   'b-vainitas': {
195|     small: require('../../assets/food-photos/thumbs/b-vainitas.webp'),
196|     large: require('../../assets/food-photos/webp/b-vainitas.webp'),
197|   },
198|   'b-whey': {
199|     small: require('../../assets/food-photos/thumbs/b-whey.webp'),
200|     large: require('../../assets/food-photos/webp/b-whey.webp'),
201|   },
202|   'b-yogur-griego': {
203|     small: require('../../assets/food-photos/thumbs/b-yogur-griego.webp'),
204|     large: require('../../assets/food-photos/webp/b-yogur-griego.webp'),
205|   },
206|   'b-yogur-natural': {
207|     small: require('../../assets/food-photos/thumbs/b-yogur-natural.webp'),
208|     large: require('../../assets/food-photos/webp/b-yogur-natural.webp'),
209|   },
210|   'b-zanahoria': {
211|     small: require('../../assets/food-photos/thumbs/b-zanahoria.webp'),
212|     large: require('../../assets/food-photos/webp/b-zanahoria.webp'),
213|   },
214|   'do-arenque-guisado': {
215|     small: require('../../assets/food-photos/thumbs/do-arenque-guisado.webp'),
216|     large: require('../../assets/food-photos/webp/do-arenque-guisado.webp'),
217|   },
218|   'do-arroz-con-leche': {
219|     small: require('../../assets/food-photos/thumbs/do-arroz-con-leche.webp'),
220|     large: require('../../assets/food-photos/webp/do-arroz-con-leche.webp'),
221|   },
222|   'do-arroz-con-pollo': {
223|     small: require('../../assets/food-photos/thumbs/do-arroz-con-pollo.webp'),
224|     large: require('../../assets/food-photos/webp/do-arroz-con-pollo.webp'),
225|   },
226|   'do-asopao-pollo': {
227|     small: require('../../assets/food-photos/thumbs/do-asopao-pollo.webp'),
228|     large: require('../../assets/food-photos/webp/do-asopao-pollo.webp'),
229|   },
230|   'do-bacalao-guisado': {
231|     small: require('../../assets/food-photos/thumbs/do-bacalao-guisado.webp'),
232|     large: require('../../assets/food-photos/webp/do-bacalao-guisado.webp'),
233|   },
234|   'do-batata-hervida': {
235|     small: require('../../assets/food-photos/thumbs/do-batata-hervida.webp'),
236|     large: require('../../assets/food-photos/webp/do-batata-hervida.webp'),
237|   },
238|   'do-berenjena-guisada': {
239|     small: require('../../assets/food-photos/thumbs/do-berenjena-guisada.webp'),
240|     large: require('../../assets/food-photos/webp/do-berenjena-guisada.webp'),
241|   },
242|   'do-bizcocho': {
243|     small: require('../../assets/food-photos/thumbs/do-bizcocho.webp'),
244|     large: require('../../assets/food-photos/webp/do-bizcocho.webp'),
245|   },
246|   'do-bollitos-yuca': {
247|     small: require('../../assets/food-photos/thumbs/do-bollitos-yuca.webp'),
248|     large: require('../../assets/food-photos/webp/do-bollitos-yuca.webp'),
249|   },
250|   'do-camarones-guisados': {
251|     small: require('../../assets/food-photos/thumbs/do-camarones-guisados.webp'),
252|     large: require('../../assets/food-photos/webp/do-camarones-guisados.webp'),
253|   },
254|   'do-carne-molida': {
255|     small: require('../../assets/food-photos/thumbs/do-carne-molida.webp'),
256|     large: require('../../assets/food-photos/webp/do-carne-molida.webp'),
257|   },
258|   'do-casabe': {
259|     small: require('../../assets/food-photos/thumbs/do-casabe.webp'),
260|     large: require('../../assets/food-photos/webp/do-casabe.webp'),
261|   },
262|   'do-catibia': {
263|     small: require('../../assets/food-photos/thumbs/do-catibia.webp'),
264|     large: require('../../assets/food-photos/webp/do-catibia.webp'),
265|   },
266|   'do-cerdo-guisado': {
267|     small: require('../../assets/food-photos/thumbs/do-cerdo-guisado.webp'),
268|     large: require('../../assets/food-photos/webp/do-cerdo-guisado.webp'),
269|   },
270|   'do-chicharron-cerdo': {
271|     small: require('../../assets/food-photos/thumbs/do-chicharron-cerdo.webp'),
272|     large: require('../../assets/food-photos/webp/do-chicharron-cerdo.webp'),
273|   },
274|   'do-chicharron-pollo': {
275|     small: require('../../assets/food-photos/thumbs/do-chicharron-pollo.webp'),
276|     large: require('../../assets/food-photos/webp/do-chicharron-pollo.webp'),
277|   },
278|   'do-chimi': {
279|     small: require('../../assets/food-photos/thumbs/do-chimi.webp'),
280|     large: require('../../assets/food-photos/webp/do-chimi.webp'),
281|   },
282|   'do-chofan': {
283|     small: require('../../assets/food-photos/thumbs/do-chofan.webp'),
284|     large: require('../../assets/food-photos/webp/do-chofan.webp'),
285|   },
286|   'do-chuleta-frita': {
287|     small: require('../../assets/food-photos/thumbs/do-chuleta-frita.webp'),
288|     large: require('../../assets/food-photos/webp/do-chuleta-frita.webp'),
289|   },
290|   'do-concon': {
291|     small: require('../../assets/food-photos/thumbs/do-concon.webp'),
292|     large: require('../../assets/food-photos/webp/do-concon.webp'),
293|   },
294|   'do-dulce-leche-cortada': {
295|     small: require('../../assets/food-photos/thumbs/do-dulce-leche-cortada.webp'),
296|     large: require('../../assets/food-photos/webp/do-dulce-leche-cortada.webp'),
297|   },
298|   'do-ensalada-coditos': {
299|     small: require('../../assets/food-photos/thumbs/do-ensalada-coditos.webp'),
300|     large: require('../../assets/food-photos/webp/do-ensalada-coditos.webp'),
301|   },
302|   'do-ensalada-rusa': {
303|     small: require('../../assets/food-photos/thumbs/do-ensalada-rusa.webp'),
304|     large: require('../../assets/food-photos/webp/do-ensalada-rusa.webp'),
305|   },
306|   'do-espaguetis': {
307|     small: require('../../assets/food-photos/thumbs/do-espaguetis.webp'),
308|     large: require('../../assets/food-photos/webp/do-espaguetis.webp'),
309|   },
310|   'do-guandules-guisados': {
311|     small: require('../../assets/food-photos/thumbs/do-guandules-guisados.webp'),
312|     large: require('../../assets/food-photos/webp/do-guandules-guisados.webp'),
313|   },
314|   'do-guineitos-hervidos': {
315|     small: require('../../assets/food-photos/thumbs/do-guineitos-hervidos.webp'),
316|     large: require('../../assets/food-photos/webp/do-guineitos-hervidos.webp'),
317|   },
318|   'do-habichuelas-con-dulce': {
319|     small: require('../../assets/food-photos/thumbs/do-habichuelas-con-dulce.webp'),
320|     large: require('../../assets/food-photos/webp/do-habichuelas-con-dulce.webp'),
321|   },
322|   'do-habichuelas-negras': {
323|     small: require('../../assets/food-photos/thumbs/do-habichuelas-negras.webp'),
324|     large: require('../../assets/food-photos/webp/do-habichuelas-negras.webp'),
325|   },
326|   'do-locrio-pollo': {
327|     small: require('../../assets/food-photos/thumbs/do-locrio-pollo.webp'),
328|     large: require('../../assets/food-photos/webp/do-locrio-pollo.webp'),
329|   },
330|   'do-locrio-salami': {
331|     small: require('../../assets/food-photos/thumbs/do-locrio-salami.webp'),
332|     large: require('../../assets/food-photos/webp/do-locrio-salami.webp'),
333|   },
334|   'do-longaniza-frita': {
335|     small: require('../../assets/food-photos/thumbs/do-longaniza-frita.webp'),
336|     large: require('../../assets/food-photos/webp/do-longaniza-frita.webp'),
337|   },
338|   'do-maduros-fritos': {
339|     small: require('../../assets/food-photos/thumbs/do-maduros-fritos.webp'),
340|     large: require('../../assets/food-photos/webp/do-maduros-fritos.webp'),
341|   },
342|   'do-majarete': {
343|     small: require('../../assets/food-photos/thumbs/do-majarete.webp'),
344|     large: require('../../assets/food-photos/webp/do-majarete.webp'),
345|   },
346|   'do-mangu': {
347|     small: require('../../assets/food-photos/thumbs/do-mangu.webp'),
348|     large: require('../../assets/food-photos/webp/do-mangu.webp'),
349|   },
350|   'do-mofongo': {
351|     small: require('../../assets/food-photos/thumbs/do-mofongo.webp'),
352|     large: require('../../assets/food-photos/webp/do-mofongo.webp'),
353|   },
354|   'do-mondongo': {
355|     small: require('../../assets/food-photos/thumbs/do-mondongo.webp'),
356|     large: require('../../assets/food-photos/webp/do-mondongo.webp'),
357|   },
358|   'do-moro-guandules': {
359|     small: require('../../assets/food-photos/thumbs/do-moro-guandules.webp'),
360|     large: require('../../assets/food-photos/webp/do-moro-guandules.webp'),
361|   },
362|   'do-moro-habichuelas-negras': {
363|     small: require('../../assets/food-photos/thumbs/do-moro-habichuelas-negras.webp'),
364|     large: require('../../assets/food-photos/webp/do-moro-habichuelas-negras.webp'),
365|   },
366|   'do-moro-habichuelas-rojas': {
367|     small: require('../../assets/food-photos/thumbs/do-moro-habichuelas-rojas.webp'),
368|     large: require('../../assets/food-photos/webp/do-moro-habichuelas-rojas.webp'),
369|   },
370|   'do-pan-sobao': {
371|     small: require('../../assets/food-photos/thumbs/do-pan-sobao.webp'),
372|     large: require('../../assets/food-photos/webp/do-pan-sobao.webp'),
373|   },
374|   'do-pasteles-en-hoja': {
375|     small: require('../../assets/food-photos/thumbs/do-pasteles-en-hoja.webp'),
376|     large: require('../../assets/food-photos/webp/do-pasteles-en-hoja.webp'),
377|   },
378|   'do-pastelito-pollo': {
379|     small: require('../../assets/food-photos/thumbs/do-pastelito-pollo.webp'),
380|     large: require('../../assets/food-photos/webp/do-pastelito-pollo.webp'),
381|   },
382|   'do-pastelon-maduro': {
383|     small: require('../../assets/food-photos/thumbs/do-pastelon-maduro.webp'),
384|     large: require('../../assets/food-photos/webp/do-pastelon-maduro.webp'),
385|   },
386|   'do-pescado-frito': {
387|     small: require('../../assets/food-photos/thumbs/do-pescado-frito.webp'),
388|     large: require('../../assets/food-photos/webp/do-pescado-frito.webp'),
389|   },
390|   'do-pica-pollo': {
391|     small: require('../../assets/food-photos/thumbs/do-pica-pollo.webp'),
392|     large: require('../../assets/food-photos/webp/do-pica-pollo.webp'),
393|   },
394|   'do-platano-maduro-hervido': {
395|     small: require('../../assets/food-photos/thumbs/do-platano-maduro-hervido.webp'),
396|     large: require('../../assets/food-photos/webp/do-platano-maduro-hervido.webp'),
397|   },
398|   'do-platano-verde-hervido': {
399|     small: require('../../assets/food-photos/thumbs/do-platano-verde-hervido.webp'),
400|     large: require('../../assets/food-photos/webp/do-platano-verde-hervido.webp'),
401|   },
402|   'do-pollo-frito': {
403|     small: require('../../assets/food-photos/thumbs/do-pollo-frito.webp'),
404|     large: require('../../assets/food-photos/webp/do-pollo-frito.webp'),
405|   },
406|   'do-pollo-horno': {
407|     small: require('../../assets/food-photos/thumbs/do-pollo-horno.webp'),
408|     large: require('../../assets/food-photos/webp/do-pollo-horno.webp'),
409|   },
410|   'do-queso-frito': {
411|     small: require('../../assets/food-photos/thumbs/do-queso-frito.webp'),
412|     large: require('../../assets/food-photos/webp/do-queso-frito.webp'),
413|   },
414|   'do-quipe': {
415|     small: require('../../assets/food-photos/thumbs/do-quipe.webp'),
416|     large: require('../../assets/food-photos/webp/do-quipe.webp'),
417|   },
418|   'do-salami-frito': {
419|     small: require('../../assets/food-photos/thumbs/do-salami-frito.webp'),
420|     large: require('../../assets/food-photos/webp/do-salami-frito.webp'),
421|   },
422|   'do-tayota-guisada': {
423|     small: require('../../assets/food-photos/thumbs/do-tayota-guisada.webp'),
424|     large: require('../../assets/food-photos/webp/do-tayota-guisada.webp'),
425|   },
426|   'do-yaniqueque': {
427|     small: require('../../assets/food-photos/thumbs/do-yaniqueque.webp'),
428|     large: require('../../assets/food-photos/webp/do-yaniqueque.webp'),
429|   },
430|   'do-yautia-hervida': {
431|     small: require('../../assets/food-photos/thumbs/do-yautia-hervida.webp'),
432|     large: require('../../assets/food-photos/webp/do-yautia-hervida.webp'),
433|   },
434|   'do-yuca-frita': {
435|     small: require('../../assets/food-photos/thumbs/do-yuca-frita.webp'),
436|     large: require('../../assets/food-photos/webp/do-yuca-frita.webp'),
437|   },
438|   'do-yuca-hervida': {
439|     small: require('../../assets/food-photos/thumbs/do-yuca-hervida.webp'),
440|     large: require('../../assets/food-photos/webp/do-yuca-hervida.webp'),
441|   },
442|   'dr-agua-coco': {
443|     small: require('../../assets/food-photos/thumbs/dr-agua-coco.webp'),
444|     large: require('../../assets/food-photos/webp/dr-agua-coco.webp'),
445|   },
446|   'dr-batida-lechosa': {
447|     small: require('../../assets/food-photos/thumbs/dr-batida-lechosa.webp'),
448|     large: require('../../assets/food-photos/webp/dr-batida-lechosa.webp'),
449|   },
450|   'dr-cerveza': {
451|     small: require('../../assets/food-photos/thumbs/dr-cerveza.webp'),
452|     large: require('../../assets/food-photos/webp/dr-cerveza.webp'),
453|   },
454|   'dr-chocolate-caliente': {
455|     small: require('../../assets/food-photos/thumbs/dr-chocolate-caliente.webp'),
456|     large: require('../../assets/food-photos/webp/dr-chocolate-caliente.webp'),
457|   },
458|   'dr-jugo-naranja': {
459|     small: require('../../assets/food-photos/thumbs/dr-jugo-naranja.webp'),
460|     large: require('../../assets/food-photos/webp/dr-jugo-naranja.webp'),
461|   },
462|   'dr-limonada': {
463|     small: require('../../assets/food-photos/thumbs/dr-limonada.webp'),
464|     large: require('../../assets/food-photos/webp/dr-limonada.webp'),
465|   },
466|   'dr-mabi': {
467|     small: require('../../assets/food-photos/thumbs/dr-mabi.webp'),
468|     large: require('../../assets/food-photos/webp/dr-mabi.webp'),
469|   },
470|   'dr-malta': {
471|     small: require('../../assets/food-photos/thumbs/dr-malta.webp'),
472|     large: require('../../assets/food-photos/webp/dr-malta.webp'),
473|   },
474|   'dr-morir-sonando': {
475|     small: require('../../assets/food-photos/thumbs/dr-morir-sonando.webp'),
476|     large: require('../../assets/food-photos/webp/dr-morir-sonando.webp'),
477|   },
478|   'dr-refresco-cola': {
479|     small: require('../../assets/food-photos/thumbs/dr-refresco-cola.webp'),
480|     large: require('../../assets/food-photos/webp/dr-refresco-cola.webp'),
481|   },
482|   'dr-ron': {
483|     small: require('../../assets/food-photos/thumbs/dr-ron.webp'),
484|     large: require('../../assets/food-photos/webp/dr-ron.webp'),
485|   },
486|   'fr-aguacate': {
487|     small: require('../../assets/food-photos/thumbs/fr-aguacate.webp'),
488|     large: require('../../assets/food-photos/webp/fr-aguacate.webp'),
489|   },
490|   'fr-china': {
491|     small: require('../../assets/food-photos/thumbs/fr-china.webp'),
492|     large: require('../../assets/food-photos/webp/fr-china.webp'),
493|   },
494|   'fr-chinola': {
495|     small: require('../../assets/food-photos/thumbs/fr-chinola.webp'),
496|     large: require('../../assets/food-photos/webp/fr-chinola.webp'),
497|   },
498|   'fr-coco': {
499|     small: require('../../assets/food-photos/thumbs/fr-coco.webp'),
500|     large: require('../../assets/food-photos/webp/fr-coco.webp'),
501|   },
502|   'fr-fresas': {
503|     small: require('../../assets/food-photos/thumbs/fr-fresas.webp'),
504|     large: require('../../assets/food-photos/webp/fr-fresas.webp'),
505|   },
506|   'fr-guanabana': {
507|     small: require('../../assets/food-photos/thumbs/fr-guanabana.webp'),
508|     large: require('../../assets/food-photos/webp/fr-guanabana.webp'),
509|   },
510|   'fr-guayaba': {
511|     small: require('../../assets/food-photos/thumbs/fr-guayaba.webp'),
512|     large: require('../../assets/food-photos/webp/fr-guayaba.webp'),
513|   },
514|   'fr-guineo-maduro': {
515|     small: require('../../assets/food-photos/thumbs/fr-guineo-maduro.webp'),
516|     large: require('../../assets/food-photos/webp/fr-guineo-maduro.webp'),
517|   },
518|   'fr-lechosa': {
519|     small: require('../../assets/food-photos/thumbs/fr-lechosa.webp'),
520|     large: require('../../assets/food-photos/webp/fr-lechosa.webp'),
521|   },
522|   'fr-limon': {
523|     small: require('../../assets/food-photos/thumbs/fr-limon.webp'),
524|     large: require('../../assets/food-photos/webp/fr-limon.webp'),
525|   },
526|   'fr-manzana': {
527|     small: require('../../assets/food-photos/thumbs/fr-manzana.webp'),
528|     large: require('../../assets/food-photos/webp/fr-manzana.webp'),
529|   },
530|   'fr-melon': {
531|     small: require('../../assets/food-photos/thumbs/fr-melon.webp'),
532|     large: require('../../assets/food-photos/webp/fr-melon.webp'),
533|   },
534|   'fr-nispero': {
535|     small: require('../../assets/food-photos/thumbs/fr-nispero.webp'),
536|     large: require('../../assets/food-photos/webp/fr-nispero.webp'),
537|   },
538|   'fr-pina': {
539|     small: require('../../assets/food-photos/thumbs/fr-pina.webp'),
540|     large: require('../../assets/food-photos/webp/fr-pina.webp'),
541|   },
542|   'fr-sandia': {
543|     small: require('../../assets/food-photos/thumbs/fr-sandia.webp'),
544|     large: require('../../assets/food-photos/webp/fr-sandia.webp'),
545|   },
546|   'fr-uvas': {
547|     small: require('../../assets/food-photos/thumbs/fr-uvas.webp'),
548|     large: require('../../assets/food-photos/webp/fr-uvas.webp'),
549|   },
550|   'fr-zapote': {
551|     small: require('../../assets/food-photos/thumbs/fr-zapote.webp'),
552|     large: require('../../assets/food-photos/webp/fr-zapote.webp'),
553|   },
554|   'la-arepa': {
555|     small: require('../../assets/food-photos/thumbs/la-arepa.webp'),
556|     large: require('../../assets/food-photos/webp/la-arepa.webp'),
557|   },
558|   'la-arepa-queso': {
559|     small: require('../../assets/food-photos/thumbs/la-arepa-queso.webp'),
560|     large: require('../../assets/food-photos/webp/la-arepa-queso.webp'),
561|   },
562|   'la-arroz-con-gandules': {
563|     small: require('../../assets/food-photos/thumbs/la-arroz-con-gandules.webp'),
564|     large: require('../../assets/food-photos/webp/la-arroz-con-gandules.webp'),
565|   },
566|   'la-burrito': {
567|     small: require('../../assets/food-photos/thumbs/la-burrito.webp'),
568|     large: require('../../assets/food-photos/webp/la-burrito.webp'),
569|   },
570|   'la-ceviche': {
571|     small: require('../../assets/food-photos/thumbs/la-ceviche.webp'),
572|     large: require('../../assets/food-photos/webp/la-ceviche.webp'),
573|   },
574|   'la-empanada-carne': {
575|     small: require('../../assets/food-photos/thumbs/la-empanada-carne.webp'),
576|     large: require('../../assets/food-photos/webp/la-empanada-carne.webp'),
577|   },
578|   'la-frijoles-refritos': {
579|     small: require('../../assets/food-photos/thumbs/la-frijoles-refritos.webp'),
580|     large: require('../../assets/food-photos/webp/la-frijoles-refritos.webp'),
581|   },
582|   'la-gallo-pinto': {
583|     small: require('../../assets/food-photos/thumbs/la-gallo-pinto.webp'),
584|     large: require('../../assets/food-photos/webp/la-gallo-pinto.webp'),
585|   },
586|   'la-guacamole': {
587|     small: require('../../assets/food-photos/thumbs/la-guacamole.webp'),
588|     large: require('../../assets/food-photos/webp/la-guacamole.webp'),
589|   },
590|   'la-mofongo-camarones': {
591|     small: require('../../assets/food-photos/thumbs/la-mofongo-camarones.webp'),
592|     large: require('../../assets/food-photos/webp/la-mofongo-camarones.webp'),
593|   },
594|   'la-papa-huancaina': {
595|     small: require('../../assets/food-photos/thumbs/la-papa-huancaina.webp'),
596|     large: require('../../assets/food-photos/webp/la-papa-huancaina.webp'),
597|   },
598|   'la-pozole': {
599|     small: require('../../assets/food-photos/thumbs/la-pozole.webp'),
600|     large: require('../../assets/food-photos/webp/la-pozole.webp'),
601|   },
602|   'la-pupusa-queso': {
603|     small: require('../../assets/food-photos/thumbs/la-pupusa-queso.webp'),
604|     large: require('../../assets/food-photos/webp/la-pupusa-queso.webp'),
605|   },
606|   'la-quesadilla': {
607|     small: require('../../assets/food-photos/thumbs/la-quesadilla.webp'),
608|     large: require('../../assets/food-photos/webp/la-quesadilla.webp'),
609|   },
610|   'la-taco-pastor': {
611|     small: require('../../assets/food-photos/thumbs/la-taco-pastor.webp'),
612|     large: require('../../assets/food-photos/webp/la-taco-pastor.webp'),
613|   },
614|   'la-taco-pollo': {
615|     small: require('../../assets/food-photos/thumbs/la-taco-pollo.webp'),
616|     large: require('../../assets/food-photos/webp/la-taco-pollo.webp'),
617|   },
618|   'la-tamal': {
619|     small: require('../../assets/food-photos/thumbs/la-tamal.webp'),
620|     large: require('../../assets/food-photos/webp/la-tamal.webp'),
621|   },
622|   'la-tortilla-harina': {
623|     small: require('../../assets/food-photos/thumbs/la-tortilla-harina.webp'),
624|     large: require('../../assets/food-photos/webp/la-tortilla-harina.webp'),
625|   },
626|   'la-tortilla-maiz': {
627|     small: require('../../assets/food-photos/thumbs/la-tortilla-maiz.webp'),
628|     large: require('../../assets/food-photos/webp/la-tortilla-maiz.webp'),
629|   },
630|   'la-tres-leches': {
631|     small: require('../../assets/food-photos/thumbs/la-tres-leches.webp'),
632|     large: require('../../assets/food-photos/webp/la-tres-leches.webp'),
633|   },
634| };
```

### FILE: src/components/macros/MacrosAdvanced.tsx (commit cbc0e0c6)
```tsx
  1| import { useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { View } from 'react-native';
  4| 
  5| import { currentLocale } from '../../i18n';
  6| import { formatPercent } from '../../lib/format';
  7| import type { AccessDecision } from '../../lib/accessContract';
  8| import type { GoalNote } from '../../lib/goalNotes';
  9| import { macroPercents } from '../../lib/nutrition';
 10| import type { Goals, UnitSystem } from '../../lib/types';
 11| import { GoalNotes } from '../GoalNotes';
 12| import { font, radius, spacing, type, useColors } from '../../theme';
 13| import { Text } from '../typography';
 14| import { Body, Card, SectionTitle, Small } from '../ui';
 15| import { MacrosAreaNav, type MacrosAreaNavItem } from './MacrosAreaNav';
 16| 
 17| type AdvancedView = 'goals' | 'distribution' | 'history';
 18| 
 19| function advancedNav(t: ReturnType<typeof useTranslation>['t']): readonly MacrosAreaNavItem<AdvancedView>[] {
 20|   return [
 21|     { id: 'goals', label: t('macrosArea.goalsTab'), icon: 'flag-outline' },
 22|     { id: 'distribution', label: t('macrosArea.distributionTab'), icon: 'options-outline' },
 23|     { id: 'history', label: t('macrosArea.historyTab'), icon: 'bar-chart-outline' },
 24|   ];
 25| }
 26| 
 27| export function MacrosAdvanced({ decision, goals, notes = [], units = 'metric' }: {
 28|   decision: AccessDecision;
 29|   goals: Goals | null;
 30|   /** The notes of these goals (minimum, real pace, ceiling, pregnancy), the same as Simple and the profile. */
 31|   notes?: readonly GoalNote[];
 32|   units?: UnitSystem;
 33| }) {
 34|   const { t } = useTranslation();
 35|   const [view, setView] = useState<AdvancedView>('goals');
 36|   const unlocked = decision.access === 'granted';
 37| 
 38|   return (
 39|     <View style={{ gap: spacing.lg }}>
 40|       {!unlocked ? <LockedAdvanced decision={decision} /> : goals ? <AdvancedContent view={view} goals={goals} notes={notes} units={units} /> : <AdvancedEmpty />}
 41|       <MacrosAreaNav items={advancedNav(t)} value={view} onChange={setView} />
 42|     </View>
 43|   );
 44| }
 45| 
 46| function AdvancedEmpty() {
 47|   const { t } = useTranslation();
 48|   return (
 49|     <Card style={{ gap: spacing.md }}>
 50|       <SectionTitle>{t('macrosArea.advancedEmpty')}</SectionTitle>
 51|       <Body muted>{t('macrosArea.advancedEmptyCopy')}</Body>
 52|     </Card>
 53|   );
 54| }
 55| 
 56| function LockedAdvanced({ decision }: { decision: AccessDecision }) {
 57|   const { t } = useTranslation();
 58|   const c = useColors();
 59|   const copy: Record<AccessDecision['reason'], string> = {
 60|     local_capability: t('macrosArea.access_local_capability'),
 61|     provider_verified: t('macrosArea.access_provider_verified'),
 62|     cached_last_verified: t('macrosArea.access_cached_last_verified'),
 63|     not_owned: t('macrosArea.access_not_owned'),
 64|     provider_pending: t('macrosArea.access_provider_pending'),
 65|     account_mismatch: t('macrosArea.access_account_mismatch'),
 66|     offline_unverified: t('macrosArea.access_offline_unverified'),
 67|     invalid_snapshot: t('macrosArea.access_invalid_snapshot'),
 68|     revoked: t('macrosArea.access_revoked'),
 69|     refunded: t('macrosArea.access_refunded'),
 70|     expired: t('macrosArea.access_expired'),
 71|   };
 72|   return (
 73|     <Card style={{ gap: spacing.md }}>
 74|       <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft }}>
 75|         <Text style={{ color: c.primary, fontSize: 24 }}>◇</Text>
 76|       </View>
 77|       <SectionTitle>{t('macrosArea.lockedTitle')}</SectionTitle>
 78|       <Body muted>{copy[decision.reason]}</Body>
 79|       <View style={{ gap: spacing.xs }}>
 80|         <Small>{t('macrosArea.lockedGoals')}</Small>
 81|         <Small>{t('macrosArea.lockedDistribution')}</Small>
 82|         <Small>{t('macrosArea.lockedHistory')}</Small>
 83|       </View>
 84|       <View style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
 85|         <Small style={{ fontWeight: '600' }}>{t('macrosArea.purchasesOff')}</Small>
 86|       </View>
 87|     </Card>
 88|   );
 89| }
 90| 
 91| function AdvancedContent({ view, goals, notes, units }: { view: AdvancedView; goals: Goals; notes: readonly GoalNote[]; units: UnitSystem }) {
 92|   const { t } = useTranslation();
 93|   const c = useColors();
 94|   const split = macroPercents(goals);
 95|   if (view === 'goals') {
 96|     return (
 97|       <Card style={{ gap: spacing.lg }}>
 98|         <View><Small style={{ color: c.primary, fontWeight: '600' }}>{t('macrosArea.goalsHeading')}</Small><SectionTitle>{t('macrosArea.goalsReference')}</SectionTitle></View>
 99|         <Text style={{ color: c.text, ...type.numLg }}>{goals.kcal.toLocaleString(currentLocale() === 'en' ? 'en-US' : 'es-DO')}</Text>
100|         <Small>{t('macrosArea.goalsDaily')}</Small>
101|         <Small>{t('macrosArea.goalsEditing')}</Small>
102|         <GoalNotes notes={notes} units={units} />
103|       </Card>
104|     );
105|   }
106|   if (view === 'distribution') {
107|     return (
108|       <Card style={{ gap: spacing.lg }}>
109|         <View><Small style={{ color: c.primary, fontWeight: '600' }}>{t('macrosArea.distributionHeading')}</Small><SectionTitle>{t('macrosArea.distributionBreakdown')}</SectionTitle></View>
110|         <DistributionLine label={t('macros.protein')} percent={split.protein} color={c.protein} />
111|         <DistributionLine label={t('macros.carbs')} percent={split.carbs} color={c.carbs} />
112|         <DistributionLine label={t('macros.fat')} percent={split.fat} color={c.fat} />
113|         <Small>{t('macrosArea.distributionReadOnly')}</Small>
114|       </Card>
115|     );
116|   }
117|   return (
118|     <Card style={{ gap: spacing.lg }}>
119|       <View><Small style={{ color: c.primary, fontWeight: '600' }}>{t('macrosArea.historyHeading')}</Small><SectionTitle>{t('macrosArea.historyEmpty')}</SectionTitle></View>
120|       <Body muted>{t('macrosArea.historyEmptyCopy')}</Body>
121|     </Card>
122|   );
123| }
124| 
125| function DistributionLine({ label, percent, color }: { label: string; percent: number; color: string }) {
126|   const c = useColors();
127|   return (
128|     <View style={{ gap: spacing.xs }}>
129|       <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
130|         <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
131|         <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{formatPercent(percent, currentLocale())}</Text>
132|       </View>
133|       <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
134|         <View style={{ width: `${Math.max(0, Math.min(100, percent))}%` as `${number}%`, height: '100%', backgroundColor: color }} />
135|       </View>
136|     </View>
137|   );
138| }
```

### FILE: src/components/macros/MacrosAreaNav.tsx (commit b81cd5c0)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { useTranslation } from 'react-i18next';
 3| import { Pressable, View } from 'react-native';
 4| 
 5| import { Text } from '../typography';
 6| import { radius, spacing, typeSize, useColors } from '../../theme';
 7| import type { IconName } from '../ui';
 8| 
 9| export type MacrosAreaNavItem<T extends string> = { id: T; label: string; icon: IconName };
10| 
11| /** Navigation local to Macros. It never reuses global tabs or destinations from other areas. */
12| export function MacrosAreaNav<T extends string>({ items, value, onChange }: { items: readonly MacrosAreaNavItem<T>[]; value: T; onChange: (value: T) => void }) {
13|   const { t } = useTranslation();
14|   const c = useColors();
15|   return (
16|     // Tabs for screen readers (point 87): «Resultado, pestaña, seleccionada».
17|     <View
18|       accessibilityRole="tablist"
19|       accessibilityLabel={t('macrosArea.sections')}
20|       style={{ flexDirection: 'row', gap: spacing.xs, padding: spacing.xs, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
21|     >
22|       {items.map((item) => {
23|         const active = item.id === value;
24|         return (
25|           <Pressable
26|             key={item.id}
27|             accessibilityRole="tab"
28|             accessibilityState={{ selected: active }}
29|             onPress={() => onChange(item.id)}
30|             style={({ pressed }) => ({
31|               flex: 1,
32|               minWidth: 0,
33|               minHeight: 48,
34|               paddingHorizontal: spacing.xs,
35|               paddingVertical: spacing.sm,
36|               alignItems: 'center',
37|               justifyContent: 'center',
38|               gap: 2,
39|               borderRadius: radius.md,
40|               backgroundColor: active ? c.primary : 'transparent',
41|               opacity: pressed ? 0.78 : 1,
42|             })}
43|           >
44|             <Ionicons name={item.icon} size={18} color={active ? c.onPrimary : c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
45|             <Text numberOfLines={1} style={{ color: active ? c.onPrimary : c.textMuted, fontSize: typeSize('caption'), fontWeight: '600' }}>
46|               {item.label}
47|             </Text>
48|           </Pressable>
49|         );
50|       })}
51|     </View>
52|   );
53| }
```

