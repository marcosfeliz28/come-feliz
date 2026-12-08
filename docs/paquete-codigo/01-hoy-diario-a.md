# Come Feliz — paquete 01-hoy-diario-a: Hoy y diario

Candidato: `wt/cand18` (65185ba7). Parte 1 de 3 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/(tabs)/_layout.tsx
- src/app/(tabs)/log.tsx
- src/app/(tabs)/progress.tsx
- src/app/(tabs)/settings.tsx
- src/app/(tabs)/today.tsx
- src/app/consistency.tsx
- src/app/fasting.tsx
- src/app/goals.tsx
- src/app/habits.tsx
- src/app/index.tsx
- src/app/measurements.tsx
- src/app/month.tsx
- src/app/onboarding.tsx
- src/app/profile.tsx
- src/app/records-compare.tsx
- src/app/records.tsx
- src/app/share.tsx
- src/app/weekly-review.tsx
- src/app/weight.tsx
- src/app/wins.tsx
- src/components/GoalNotes.tsx
- src/components/ProfileForm.tsx
- src/components/StreakCard.tsx
- src/components/TuDiaCard.tsx
- src/components/UndoBar.tsx
- src/components/WeeklySummaryCard.tsx
- src/components/WeightTrendNote.tsx
- src/components/WinTile.tsx

---

### FILE: src/app/(tabs)/_layout.tsx (commit eec906cd)
```tsx
 1| import { Redirect, Stack, usePathname } from 'expo-router';
 2| 
 3| import { sanitizeReturnTo } from '../../lib/navigation';
 4| import { FREEZE_ON_BLUR } from '../../lib/screenFreeze';
 5| import { useApp } from '../../store/app';
 6| import { useColors } from '../../theme';
 7| 
 8| /**
 9|  * Area screens share a stack, not a global bottom bar. Each area owns its local controls.
10|  * Guests are redirected before an area screen mounts, so no private diary, plan or message data renders.
11|  */
12| export default function AreaStackLayout() {
13|   const c = useColors();
14|   const pathname = usePathname();
15|   const hasProfile = useApp((state) => state.profile !== null);
16| 
17|   if (!hasProfile) {
18|     return <Redirect href={{ pathname: '/onboarding', params: { returnTo: sanitizeReturnTo(pathname) } }} />;
19|   }
20| 
21|   return (
22|     <Stack
23|       screenOptions={{
24|         headerShown: false,
25|         contentStyle: { backgroundColor: c.edBackground },
26|         // L2-17: off unless the build sets EXPO_PUBLIC_FREEZE_ON_BLUR=1 (memory measurement, docs/MEMORIA_ANDROID.md).
27|         freezeOnBlur: FREEZE_ON_BLUR,
28|       }}
29|     >
30|       <Stack.Screen name="today" />
31|       <Stack.Screen name="training" />
32|       <Stack.Screen name="log" />
33|       <Stack.Screen name="plans" />
34|       <Stack.Screen name="coach" />
35|       <Stack.Screen name="progress" />
36|       <Stack.Screen name="settings" />
37|     </Stack>
38|   );
39| }
```

### FILE: src/app/(tabs)/log.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, useFocusEffect } from 'expo-router';
  3| import { useCallback, useEffect, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, View, type ImageSourcePropType } from 'react-native';
  6| 
  7| import { CardTitle, CoverPhoto, ED, EdBrand, EdButton, EdCard, EdScreen, EdSectionTitle, EdTitle } from '../../components/editorial';
  8| import { ED_PHOTOS } from '../../components/editorialPhotos';
  9| import { Text, TextInput } from '../../components/typography';
 10| import { PAQUETE_OBJECTS } from '../../components/paqueteUnico';
 11| import { DecorImage, ErrorNote, useTextScale } from '../../components/ui';
 12| import { getEntriesForDate } from '../../db/repo';
 13| import { currentLocale } from '../../i18n';
 14| import { todayKey } from '../../lib/dates';
 15| import { formatDayMonthLong } from '../../lib/format';
 16| import { loadKeepingData } from '../../lib/loadGuard';
 17| import { suggestedMeal } from '../../lib/meals';
 18| import { MANUAL_ART, MEAL_ART } from '../../lib/mealIcons';
 19| import { relief } from '../../lib/relief';
 20| import { REGISTRAR_ART } from '../../lib/registrarIcons';
 21| import { MEAL_TYPES, type LogEntry } from '../../lib/types';
 22| import { useApp } from '../../store/app';
 23| import { ED_RADIUS, edType, useColors, useIsLight } from '../../theme';
 24| import { ScreenImage } from '../../components/ScreenImage';
 25| 
 26| /**
 27|  * «Registrar comida» (the central tab), built to ChatGPT's approved dark design of 26 Nov 2026: search, scan and dictate,
 28|  * the day's meals as they really are, and «Añadir alimento». The search field opens the food search (src/app/add.tsx)
 29|  * with what was typed; every meal row opens that meal, or the food search for it when it is empty. The photo is the
 30|  * app's own plate photo (an illustration of a dish, not of what was logged).
 31|  */
 32| export default function LogScreen() {
 33|   const { t } = useTranslation();
 34|   const c = useColors();
 35|   const light = useIsLight();
 36|   // With large text (the phone's or the app's «Muy grande») the picture goes above the words, so «manualmente» keeps the whole width.
 37|   const bigText = useTextScale() >= 1.3;
 38|   const locale = currentLocale();
 39|   const dataVersion = useApp((s) => s.dataVersion);
 40|   const [entries, setEntries] = useState<LogEntry[]>([]);
 41|   /** Reading the diary failed: say so, keep what is on screen and offer to try again. */
 42|   const [loadError, setLoadError] = useState(false);
 43|   const [query, setQuery] = useState('');
 44|   const date = todayKey();
 45|   const meal = suggestedMeal();
 46| 
 47|   const reload = useCallback(() => {
 48|     void loadKeepingData(() => getEntriesForDate(todayKey()), setEntries, setLoadError);
 49|   }, []);
 50|   const reloadRef = useRef(reload);
 51|   useEffect(() => {
 52|     reloadRef.current = reload;
 53|   }, [reload]);
 54|   useFocusEffect(reload);
 55|   useEffect(() => {
 56|     reloadRef.current();
 57|   }, [dataVersion]);
 58| 
 59|   const search = () => {
 60|     const q = query.trim();
 61|     // Without a word typed, the search opens with the cursor in it (point 70: one tap less per meal).
 62|     router.push({ pathname: '/add', params: q.length >= 2 ? { meal, date, q } : { meal, date, focus: '1' } });
 63|     setQuery('');
 64|   };
 65|   const photo = (
 66|     <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: light ? 220 : 230, marginTop: 4, marginHorizontal: ED.margin, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
 67|       <CoverPhoto source={ED_PHOTOS.plate.large} ratio={ED_PHOTOS.plate.ratio} focusX={0.5} focusY={0.5} />
 68|     </View>
 69|   );
 70|   const mealRows = MEAL_TYPES.map((m) => {
 71|     const items = entries.filter((e) => e.meal === m);
 72|     const summary = items.length > 0 ? items.map((e) => e.name).join(', ') : t('editorial.mealNone');
 73|     const name = t(`meals.${m}`);
 74|     return (
 75|       <Pressable
 76|         key={m}
 77|         onPress={() => (items.length > 0 ? router.push({ pathname: '/meal', params: { meal: m, date } }) : router.push({ pathname: '/add', params: { meal: m, date, focus: '1' } }))}
 78|         accessibilityRole="button"
 79|         accessibilityLabel={t('editorial.mealRowA11y', { meal: name, text: summary })}
 80|         style={({ pressed }) => ({
 81|           minHeight: 76,
 82|           flexDirection: 'row',
 83|           alignItems: 'center',
 84|           borderRadius: ED.cardRadius,
 85|           borderWidth: 1,
 86|           borderColor: c.edBorder,
 87|           backgroundColor: c.edCard,
 88|           paddingRight: 12,
 89|           ...relief('neutral', pressed, light),
 90|         })}
 91|       >
 92|         <View style={{ width: 64, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch', borderRightWidth: 1, borderRightColor: c.edBorder, marginVertical: 14 }}>
 93|           <ScreenImage resizeMethod="resize" source={MEAL_ART[m]} style={{ width: 52, height: 52 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
 94|         </View>
 95|         <View style={{ flex: 1, paddingVertical: 12, paddingLeft: 14, gap: 2 }}>
 96|           <Text style={[{ color: c.text }, edType('label')]}>{name}</Text>
 97|           <Text numberOfLines={2} style={[{ color: c.text }, edType('body')]}>
 98|             {summary}
 99|           </Text>
100|         </View>
101|         <Ionicons name="chevron-forward" size={24} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
102|       </Pressable>
103|     );
104|   });
105|   const loadErrorNote = loadError ? (
106|     <View style={{ paddingHorizontal: ED.margin }}>
107|       <ErrorNote text={t('diary.loadError')} retryLabel={t('common.retry')} onRetry={reload} />
108|     </View>
109|   ) : null;
110|   const open = (pathname: '/scan' | '/voice' | '/custom-food') => router.push({ pathname, params: { meal, date } });
111| 
112|   if (light) {
113|     // The approved light design: title, search card, three ways to add, the photo, and the day's meals.
114|     // Each way to add carries its approved 3D object.
115|     const rows: { art: ImageSourcePropType; title: string; onPress: () => void }[] = [
116|       { art: REGISTRAR_ART['registrar-escanear'], title: t('editorial.scanRow'), onPress: () => open('/scan') },
117|       { art: REGISTRAR_ART['registrar-voz'], title: t('editorial.voiceRow'), onPress: () => open('/voice') },
118|       { art: MANUAL_ART, title: t('editorial.manualRow'), onPress: () => open('/custom-food') },
119|     ];
120|     return (
121|       <EdScreen>
122|         <EdTitle title={t('editorial.logTitle')} subtitle={t('editorial.logSubtitle')} />
123|         {loadErrorNote}
124|         <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
125|           <EdCard style={{ gap: ED.gap }}>
126|             <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
127|               <DecorImage source={PAQUETE_OBJECTS.buscar.row} size={40} />
128|               <CardTitle>{t('editorial.searchTitle')}</CardTitle>
129|             </View>
130|             {/* Large text: the button goes under the field, so «Busca un alimento» is not cut at 320. */}
131|             <View style={{ flexDirection: bigText ? 'column' : 'row', alignItems: 'stretch', minHeight: 56, borderRadius: ED_RADIUS.field, backgroundColor: c.edTile, overflow: 'hidden' }}>
132|               <TextInput
133|                 value={query}
134|                 onChangeText={setQuery}
135|                 onSubmitEditing={search}
136|                 returnKeyType="search"
137|                 placeholder={t('editorial.searchHint')}
138|                 placeholderTextColor={c.edOnCreamMuted}
139|                 accessibilityLabel={t('editorial.searchLabel')}
140|                 // minWidth 0: on the web an input keeps its default ~20-character width, pushing the button off at 320.
141|                 style={[{ flex: 1, minWidth: 0, minHeight: 56, paddingHorizontal: 14, color: c.text, outlineWidth: 0 }, edType('label')] as object}
142|               />
143|               <Pressable onPress={search} accessibilityRole="button" accessibilityLabel={t('editorial.searchGo')} style={{ width: bigText ? undefined : 64, minHeight: bigText ? 56 : undefined, alignItems: 'center', justifyContent: 'center', backgroundColor: c.edPeach }}>
144|                 <Ionicons name="search" size={28} color={c.edOnPeach} accessibilityElementsHidden importantForAccessibility="no" />
145|               </Pressable>
146|             </View>
147|           </EdCard>
148|           {rows.map((r) => (
149|             <Pressable
150|               key={r.title}
151|               onPress={r.onPress}
152|               accessibilityRole="button"
153|               accessibilityLabel={r.title}
154|               style={({ pressed }) => ({ borderRadius: ED.cardRadius, ...relief('neutral', pressed, light) })}
155|             >
156|               <EdCard style={{ flexDirection: bigText ? 'column' : 'row', alignItems: bigText ? 'flex-start' : 'center', gap: bigText ? 8 : 16, minHeight: 72, paddingVertical: 12 }}>
157|                 <ScreenImage resizeMethod="resize" source={r.art} style={{ width: 48, height: 48 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
158|                 <CardTitle style={bigText ? { alignSelf: 'stretch' } : { flex: 1 }}>{r.title}</CardTitle>
159|                 {!bigText && <Ionicons name="chevron-forward" size={24} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />}
160|               </EdCard>
161|             </Pressable>
162|           ))}
163|         </View>
164|         {/* Point 88: the same order as the dark design (search and ways to add first, then the approved photo), so the
165|             decorative picture never pushes the search down. */}
166|         {photo}
167|         <EdSectionTitle style={{ paddingHorizontal: ED.inset, paddingTop: ED.group - ED.gap }}>{t('editorial.mealsToday')}</EdSectionTitle>
168|         <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
169|           {entries.length === 0 ? (
170|             <Pressable
171|               onPress={() => router.push({ pathname: '/add', params: { meal, date, focus: '1' } })}
172|               accessibilityRole="button"
173|               accessibilityLabel={`${t('editorial.mealsTodayEmpty')} ${t('editorial.addFood')}`}
174|               style={({ pressed }) => ({ minHeight: 130, borderRadius: ED.cardRadius, backgroundColor: c.edTile, alignItems: 'center', justifyContent: 'center', gap: 8, padding: ED.pad, opacity: pressed ? 0.8 : 1 })}
175|             >
176|               <ScreenImage resizeMethod="resize" source={MEAL_ART[meal]} style={{ width: 72, height: 72 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
177|               <Text style={[{ color: c.text, textAlign: 'center' }, edType('body')]}>{t('editorial.mealsTodayEmpty')}</Text>
178|             </Pressable>
179|           ) : (
180|             mealRows
181|           )}
182|         </View>
183|       </EdScreen>
184|     );
185|   }
186| 
187|   return (
188|     <EdScreen>
189|       <EdBrand leafFirst />
190|       <EdTitle title={t('editorial.logTitle')} />
191|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: ED.inset }}>
192|         <Ionicons name="calendar-outline" size={26} color={c.edMint} accessibilityElementsHidden importantForAccessibility="no" />
193|         <Text style={[{ color: c.text }, edType('body')]}>{`${t('common.today')}, ${formatDayMonthLong(date, locale)}`}</Text>
194|       </View>
195| 
196|       {loadErrorNote}
197|       <View style={{ paddingHorizontal: ED.margin, gap: ED.gap, paddingTop: 4 }}>
198|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 14, borderRadius: ED_RADIUS.field, backgroundColor: c.edCream }}>
199|           <Ionicons name="search" size={24} color={c.edOnCream} accessibilityElementsHidden importantForAccessibility="no" />
200|           <TextInput
201|             value={query}
202|             onChangeText={setQuery}
203|             onSubmitEditing={search}
204|             returnKeyType="search"
205|             placeholder={t('editorial.searchHint')}
206|             placeholderTextColor={c.edOnCreamMuted}
207|             accessibilityLabel={t('editorial.searchLabel')}
208|             style={[{ flex: 1, minHeight: 52, color: c.edOnCream, outlineWidth: 0 }, edType('label')] as object}
209|           />
210|           {query.trim().length >= 2 && (
211|             <Pressable onPress={search} accessibilityRole="button" accessibilityLabel={t('editorial.searchGo')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -8 }}>
212|               <Ionicons name="arrow-forward-circle" size={30} color={c.edOnCream} accessibilityElementsHidden importantForAccessibility="no" />
213|             </Pressable>
214|           )}
215|         </View>
216|         <View style={{ flexDirection: 'row', gap: ED.gap }}>
217|           <EdButton
218|             title={t('editorial.scan')}
219|             tone="mint"
220|             icon="scan-outline"
221|             height={64}
222|             style={{ flex: 1 }}
223|             onPress={() => router.push({ pathname: '/scan', params: { meal, date } })}
224|           />
225|           <EdButton
226|             title={t('editorial.dictate')}
227|             tone="peach"
228|             icon="mic-outline"
229|             height={64}
230|             style={{ flex: 1 }}
231|             onPress={() => router.push({ pathname: '/voice', params: { meal, date } })}
232|           />
233|         </View>
234|       </View>
235| 
236|       {photo}
237| 
238|       <EdSectionTitle style={{ paddingHorizontal: ED.inset, paddingTop: ED.group - ED.gap }}>{t('editorial.mealsToday')}</EdSectionTitle>
239|       <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
240|         {mealRows}
241|         <EdButton title={t('editorial.addFood')} icon="add" onPress={() => router.push({ pathname: '/add', params: { meal, date, focus: '1' } })} style={{ marginTop: ED.gap }} />
242|       </View>
243|     </EdScreen>
244|   );
245| }
```

### FILE: src/app/(tabs)/progress.tsx (commit 98e56198)
```tsx
  1| import { router, useFocusEffect } from 'expo-router';
  2| import { Ionicons } from '@expo/vector-icons';
  3| import { useCallback, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { StyleSheet, View } from 'react-native';
  6| import { Text } from '../../components/typography';
  7| 
  8| import { AdBanner } from '../../components/AdBanner';
  9| import { CalorieChart, LineChart, MacroSplit, type ChartBar } from '../../components/charts';
 10| import { CompareCard } from '../../components/CompareCard';
 11| import { MacrosLocked, useMacrosAdvanced } from '../../components/MacrosLock';
 12| import { WeeklySummaryCard } from '../../components/WeeklySummaryCard';
 13| import { ED, EdScreen, EdSectionTitle } from '../../components/editorial';
 14| import { GoalsCard, NoRecordsCard, ProgressHero, useProgressLayout, WeekMovementCard, WeekWeightCard, type WeekWeight } from '../../components/progresoEditorial';
 15| import { HIGGSFIELD_EMPTY, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS, TOOL_OBJECTS } from '../../components/approvedObjects';
 16| import { Card, Chip, Divider, EmptyState, ErrorNote, InfoNote, ListRow, SectionTitle, Segmented, Small, useTextScale, type IconName } from '../../components/ui';
 17| import { getDailyTotals, getWaterRange, listCompleteDays, listWeights, listWorkoutSetsForDate, type DayTotals, type WeightRow } from '../../db/repo';
 18| import { currentLocale } from '../../i18n';
 19| import { averageOfLogged, dailyBars, hasNoProgressData, weeklyBars } from '../../lib/chartData';
 20| import { fromDateKey, lastNDays, todayKey } from '../../lib/dates';
 21| import { loadKeepingData } from '../../lib/loadGuard';
 22| import { formatDateLong, formatDateShort, formatDayMonth, formatFixed, formatNumber, formatWeekdayShort } from '../../lib/format';
 23| import { macroEnergyShare, sumTotals } from '../../lib/nutrition';
 24| import { buildDays, type PeriodStats, periodStats, previousWeek } from '../../lib/periods';
 25| import { type TrendPoint, trendShown, weightTrend } from '../../lib/trend';
 26| import { displayWeight, weightUnit } from '../../lib/units';
 27| import { useAdvanced, useApp } from '../../store/app';
 28| import { usePaqueteThemed } from '../../components/paqueteUnico';
 29| import { font, radius, spacing, useColors } from '../../theme';
 30| 
 31| type Range = 7 | 30 | 90;
 32| 
 33| /** `weightsOnly`: only the weigh-ins were read (the food charts are locked); never drawn as the food charts. */
 34| type Data = { from: string; to: string; days: DayTotals[]; weights: WeightRow[]; avgWaterMl: number | null; complete: string[]; weightsOnly?: boolean };
 35| 
 36| export default function ProgressScreen() {
 37|   const pu = usePaqueteThemed();
 38|   const { t } = useTranslation();
 39|   const c = useColors();
 40|   const locale = currentLocale();
 41|   const macrosAdvanced = useMacrosAdvanced();
 42|   const goals = useApp((s) => s.goals);
 43|   const profile = useApp((s) => s.profile);
 44|   // «Ocultar calorías y números»: no calorie or macro figures or charts here either.
 45|   const hideNumbers = useApp((s) => s.hideNumbers);
 46|   const [range, setRange] = useState<Range>(7);
 47|   /** Count only the days the person marked complete (PRO01), when there are some. */
 48|   const [onlyComplete, setOnlyComplete] = useState(false);
 49|   const [data, setData] = useState<Data | null>(null);
 50|   const [week, setWeek] = useState<PeriodStats | null>(null);
 51|   const [trend, setTrend] = useState<TrendPoint[]>([]);
 52|   const advanced = useAdvanced();
 53|   /** The last 7 days (the design's first cards): real weigh-ins and exercise sets, never example data. */
 54|   const [week7, setWeek7] = useState<{ weights: WeekWeight[]; sets: number; activeDays: number } | null>(null);
 55|   const days7 = lastNDays(todayKey(), 7);
 56|   const { margin } = useProgressLayout();
 57| 
 58|   // The FOOD charts of 30 and 90 days and comparing are Macros Avanzada (or a running plan, or a retired tier):
 59|   // src/lib/access.ts. Weight and its full chart are always free (owner's fixed decision, L3-51): the weight chart of the
 60|   // chosen range shows even when the food charts are locked.
 61|   const locked = range > 7 && !macrosAdvanced;
 62| 
 63|   /** Which reads failed (last week, last 7 days, the chosen range): say so and keep what is on screen. */
 64|   const [failed, setFailed] = useState({ week: false, week7: false, range: false });
 65|   const flag = (k: 'week' | 'week7' | 'range') => (f: boolean) => setFailed((p) => (p[k] === f ? p : { ...p, [k]: f }));
 66|   const loadError = failed.week || failed.week7 || failed.range;
 67| 
 68|   const loadWeek = useCallback(() => {
 69|     if (!goals) return Promise.resolve();
 70|     const { from, to } = previousWeek(todayKey());
 71|     return loadKeepingData(
 72|       () => Promise.all([getDailyTotals(from, to), getWaterRange(from, to), listCompleteDays(from, to), listWeights()]),
 73|       ([totals, water, complete, weights]) => {
 74|         const points = weightTrend(weights);
 75|         setTrend(points);
 76|         setWeek(periodStats(buildDays(from, to, totals, water, complete), goals, points));
 77|       },
 78|       flag('week'),
 79|     );
 80|   }, [goals]);
 81| 
 82|   const loadWeek7 = useCallback(() => {
 83|     const keys = lastNDays(todayKey(), 7);
 84|     const unitsNow = useApp.getState().profile?.units ?? 'metric';
 85|     return loadKeepingData(
 86|       () => Promise.all([listWeights(keys[0], keys[keys.length - 1]), Promise.all(keys.map((k) => listWorkoutSetsForDate(k)))]),
 87|       ([weights, sets]) => {
 88|         // One weigh-in per day: the latest of the day.
 89|         const byDay = new Map(weights.map((w) => [w.date, w.kg]));
 90|         setWeek7({
 91|           weights: keys.filter((k) => byDay.has(k)).map((k) => ({ date: k, value: displayWeight(byDay.get(k)!, unitsNow) })),
 92|           sets: sets.reduce((s, d) => s + d.length, 0),
 93|           activeDays: sets.filter((d) => d.length > 0).length,
 94|         });
 95|       },
 96|       flag('week7'),
 97|     );
 98|   }, []);
 99| 
100|   const loadRange = useCallback(() => {
101|     const keys = lastNDays(todayKey(), range);
102|     const from = keys[0];
103|     const to = keys[keys.length - 1];
104|     // Locked: only the weigh-ins of the range are read (always free); no food totals.
105|     if (locked) {
106|       return loadKeepingData(
107|         () => listWeights(from, to),
108|         (weights) => setData({ from, to, days: [], weights, avgWaterMl: null, complete: [], weightsOnly: true }),
109|         flag('range'),
110|       );
111|     }
112|     return loadKeepingData(
113|       () => Promise.all([getDailyTotals(from, to), listWeights(from, to), getWaterRange(from, to), listCompleteDays(from, to)]),
114|       ([totals, weights, water, complete]) => {
115|         const byDate = new Map(totals.map((d) => [d.date, d]));
116|         const days = keys.map((date) => byDate.get(date) ?? { date, kcal: 0, protein: 0, carbs: 0, fat: 0 });
117|         // Water: the average of the days with water logged (none: no average, not zero).
118|         const waterDays = water.filter((w) => w.ml > 0);
119|         const avgWaterMl = waterDays.length ? waterDays.reduce((s, w) => s + w.ml, 0) / waterDays.length : null;
120|         setData({ from, to, days, weights, avgWaterMl, complete });
121|       },
122|       flag('range'),
123|     );
124|   }, [range, locked]);
125| 
126|   // Last week's summary and the weight trend: for every plan and mode.
127|   useFocusEffect(
128|     useCallback(() => {
129|       void loadWeek();
130|     }, [loadWeek]),
131|   );
132|   useFocusEffect(
133|     useCallback(() => {
134|       void loadWeek7();
135|     }, [loadWeek7]),
136|   );
137|   useFocusEffect(
138|     useCallback(() => {
139|       void loadRange();
140|     }, [loadRange]),
141|   );
142|   const retry = () => {
143|     void loadWeek();
144|     void loadWeek7();
145|     void loadRange();
146|   };
147| 
148|   const goal = goals?.kcal ?? 2000;
149|   const completeSet = new Set(data?.complete ?? []);
150|   const filter = onlyComplete && completeSet.size > 0 ? completeSet : undefined;
151|   const logged = data?.days.filter((d) => d.kcal > 0 && (!filter || filter.has(d.date))) ?? [];
152|   const bars = data ? (range === 90 ? weeklyBars(data.from, data.to, data.days, filter) : dailyBars(data.from, data.to, data.days, filter)) : [];
153|   const avg = averageOfLogged(bars);
154|   const loggedDays = data ? data.days.filter((d) => d.kcal > 0).length : 0;
155|   const n = (v: number) => formatNumber(v, locale);
156|   const chartBars: ChartBar[] = bars.map((b) =>
157|     range === 90
158|       ? {
159|           label: formatDateShort(b.from, locale),
160|           longLabel: t('progress.weekLabel', { from: formatDayMonth(b.from, locale), to: formatDayMonth(b.to, locale), count: b.days }),
161|           value: b.value,
162|         }
163|       : {
164|           label: range === 7 ? formatWeekdayShort(b.from, locale) : formatDateShort(b.from, locale),
165|           sublabel: range === 7 ? formatDateShort(b.from, locale) : undefined,
166|           longLabel: formatDateLong(b.from, locale),
167|           value: b.value,
168|         },
169|   );
170|   const trendFor = (weights: WeightRow[]) => {
171|     const byDate = new Map(trend.map((p) => [p.date, p.trend]));
172|     const values = weights.map((w) => byDate.get(w.date));
173|     return values.every((v): v is number => v !== undefined) ? values.map((v) => displayWeight(v, units)) : undefined;
174|   };
175|   const share = macroEnergyShare(sumTotals(logged));
176|   const units = profile?.units ?? 'metric';
177|   const unit = weightUnit(units);
178| 
179|   /** The weight chart of the chosen range: free in every plan and range (L3-51). */
180|   const weightCard = (weights: Data['weights']) =>
181|     weights.length > 0 ? (
182|       <Card style={{ gap: spacing.md }}>
183|         <SectionTitle>{t('progress.weightChart')}</SectionTitle>
184|         <Small>{trendShown(weights) ? t('trend.count', { count: weights.length }) : `${t('trend.count', { count: weights.length })} · ${t('trend.none')}`}</Small>
185|         <LineChart
186|           points={weights.map((w) => ({
187|             x: fromDateKey(w.date).getTime(),
188|             value: displayWeight(w.kg, units),
189|             label: formatDateShort(w.date, locale),
190|           }))}
191|           trend={trendShown(weights) ? trendFor(weights) : undefined}
192|           formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
193|           accessibilityLabel={trendShown(weights) ? t('trend.chartLabel') : t('trend.chartLabelPoints')}
194|           legend={{ points: t('trend.legendPoints'), trend: t('trend.legendTrend') }}
195|         />
196|       </Card>
197|     ) : null;
198| 
199|   return (
200|     <EdScreen contentStyle={{ paddingTop: 0 }}>
201|       <ProgressHero title={t('progress.title')} subtitle={t('editorial.progressSubtitleLight')} />
202| 
203|       {/* The approved design (26 Nov 2026) with real data only: weight and movement of the last 7 days. */}
204|       <View style={{ paddingHorizontal: margin, gap: 11, marginTop: 2 }}>
205|         {loadError && <ErrorNote text={t('progress.loadError')} retryLabel={t('common.retry')} onRetry={retry} />}
206|         {week7 && (
207|           <>
208|             <WeekWeightCard days={days7} weights={week7.weights} unit={unit} locale={locale} onLog={() => router.push('/weight')} />
209|             <GoalsCard onPress={() => router.push('/goals')} />
210|             <WeekMovementCard sets={week7.sets} activeDays={week7.activeDays} />
211|             {week7.weights.length === 0 && week7.sets === 0 && <NoRecordsCard />}
212|           </>
213|         )}
214|       </View>
215| 
216|       {/* What the app already showed on this screen, kept below the design. */}
217|       <View style={{ paddingHorizontal: margin, paddingTop: ED.group - ED.gap, gap: spacing.xl }}>
218|       <EdSectionTitle>
219|         {t('editorial.moreProgress')}
220|       </EdSectionTitle>
221|       <Segmented<Range>
222|         value={range}
223|         onChange={setRange}
224|         options={[
225|           { value: 7, label: t('progress.range.7') },
226|           { value: 30, label: t('progress.range.30') },
227|           { value: 90, label: t('progress.range.90') },
228|         ]}
229|       />
230| 
231|       {locked ? (
232|         <>
233|           <MacrosLocked feature="longCharts" />
234|           {data && weightCard(data.weights)}
235|         </>
236|       ) : !data || data.weightsOnly ? null : hasNoProgressData(data.days, data.weights.length) ? (
237|         <EmptyState icon="stats-chart-outline" object={HIGGSFIELD_EMPTY.stats} text={t('progress.noData')} />
238|       ) : (
239|         <>
240|           {/* The period and its average, with how many days it includes (PRO01). */}
241|           <Card style={{ gap: spacing.sm }}>
242|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm }}>
243|               {hideNumbers ? <View /> : (
244|               <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
245|                 <Ionicons name="flame" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
246|                 <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('progress.avgTitle')}</Text>
247|               </View>
248|               )}
249|               <Small>{`${formatDayMonth(data.from, locale)}\u00A0–\u00A0${formatDayMonth(data.to, locale)}`}</Small>
250|             </View>
251|             {hideNumbers ? null : avg.value !== null ? (
252|               <>
253|                 <Text style={{ color: c.text, fontSize: font.body }}>
254|                   <Text style={{ fontSize: font.hero, fontWeight: '700', letterSpacing: -0.5 }}>{n(avg.value)}</Text>
255|                   {` ${t('common.kcal')}`}
256|                 </Text>
257|                 <Small>{t(filter ? 'progress.avgOfComplete' : 'progress.avgOf', { n: avg.days, total: data.days.length })}</Small>
258|               </>
259|             ) : (
260|               <Text style={{ color: c.text, fontSize: font.body }}>{t('progress.avgNone')}</Text>
261|             )}
262|             <KpiGroup
263|               items={[
264|                 {
265|                   icon: 'water-outline',
266|                   value: data.avgWaterMl === null ? '—' : formatFixed(data.avgWaterMl / 1000, locale, 1),
267|                   unit: data.avgWaterMl === null ? undefined : 'L',
268|                   label: t('progress.avgWater'),
269|                 },
270|                 { icon: 'calendar-outline', value: `${loggedDays}/${data.days.length}`, label: t('progress.daysLogged') },
271|                 { icon: 'checkmark-done-outline', value: `${completeSet.size}/${data.days.length}`, label: t('progress.daysComplete') },
272|               ]}
273|             />
274|           </Card>
275| 
276|           {!hideNumbers && (
277|           <Card style={{ gap: spacing.md }}>
278|             <SectionTitle>{t('progress.caloriesChart')}</SectionTitle>
279|             {range === 90 && <Small>{t('progress.weeklyNote')}</Small>}
280|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
281|               <Chip
282|                 icon="checkmark-done-outline"
283|                 label={t('progress.onlyComplete')}
284|                 selected={onlyComplete && completeSet.size > 0}
285|                 onPress={() => setOnlyComplete((v) => !v)}
286|               />
287|             </View>
288|             {onlyComplete && completeSet.size === 0 && <Small>{t('progress.onlyCompleteNone')}</Small>}
289|             <CalorieChart
290|               bars={chartBars}
291|               goal={goal}
292|               goalLabel={t('progress.goalLine', { kcal: n(goal) })}
293|               formatValue={(v) => `${n(v)} ${t('common.kcal')}`}
294|               noRecord={t('progress.noRecord')}
295|               hint={t(range === 90 ? 'progress.chartHintWeek' : 'progress.chartHint')}
296|               tableLabels={{ show: t('progress.showTable'), hide: t('progress.hideTable') }}
297|               labelEvery={range === 7 ? 1 : range === 30 ? 7 : 3}
298|               showValues={range === 7}
299|             />
300|             <InfoNote icon="calendar-outline" title={t('progress.completeTitle', { n: completeSet.size, total: data.days.length })} text={t('progress.noZero')} />
301|           </Card>
302|           )}
303| 
304|           {!hideNumbers && logged.length > 0 && (
305|             <Card style={{ gap: spacing.md }}>
306|               <SectionTitle>{t('progress.macrosChart')}</SectionTitle>
307|               <MacroSplit
308|                 protein={share.protein}
309|                 carbs={share.carbs}
310|                 fat={share.fat}
311|                 labels={{ protein: t('macros.protein'), carbs: t('macros.carbs'), fat: t('macros.fat') }}
312|               />
313|             </Card>
314|           )}
315| 
316|           {weightCard(data.weights)}
317|         </>
318|       )}
319| 
320|       {/* After the period and its charts (board 4): last week's summary and the habits. */}
321|       {!hideNumbers && goals && week && (week.logged > 0 || week.weightChange !== null) && <WeeklySummaryCard stats={week} goals={goals} units={units} />}
322|       <Card leadCell style={{ paddingVertical: spacing.xs }}>
323|         <ListRow icon="calendar-outline" image={pu.tuMes} title={t('month.title')} subtitle={t('month.rowHint')} chevron onPress={() => router.push('/month')} />
324|         <ListRow icon="flame-outline" image={TANDA3_OBJECTS.inv14.row} title={t('consistency.title')} subtitle={t('consistency.rowHint')} chevron onPress={() => router.push('/consistency')} />
325|         <ListRow icon="checkbox-outline" image={TANDA3_OBJECTS.inv15.row} title={t('habits.title')} subtitle={t('habits.rowHint')} chevron onPress={() => router.push('/habits')} />
326|         <ListRow icon="ribbon-outline" image={HIGGSFIELD_OBJECTS.wins} title={t('wins.title')} subtitle={t('wins.rowHint')} chevron onPress={() => router.push('/wins')} />
327|         <ListRow icon="medkit-outline" image={HIGGSFIELD_OBJECTS.supplements} title={t('supplements.title')} subtitle={t('supplements.rowHint')} chevron onPress={() => router.push('/supplements')} />
328|         <ListRow icon="barbell-outline" image={HIGGSFIELD_OBJECTS.workout} title={t('workout.title')} subtitle={t('workout.rowHint')} chevron onPress={() => router.push('/workout')} />
329|         <ListRow icon="list-outline" image={TOOL_OBJECTS.routines} title={t('routines.title')} subtitle={t('routines.rowHint')} chevron onPress={() => router.push('/routines')} />
330|       </Card>
331| 
332|       {advanced && (
333|         <Card leadCell style={{ paddingVertical: spacing.xs }}>
334|           <ListRow icon="body-outline" image={HIGGSFIELD_OBJECTS.measurements} title={t('measurements.title')} subtitle={t('measurements.rowHint')} chevron onPress={() => router.push('/measurements')} />
335|           <Divider />
336|           <ListRow
337|             icon="images-outline"
338|             image={TANDA3_OBJECTS.inv17.row}
339|             title={t('progressPhotos.title')}
340|             subtitle={t('progressPhotos.rowHint')}
341|             chevron
342|             onPress={() => router.push('/progress-photos')}
343|           />
344|         </Card>
345|       )}
346| 
347|       {/* Comparing weeks checks Macros Avanzada inside the card (src/components/CompareCard.tsx). */}
348|       {advanced && goals && <CompareCard goals={goals} units={units} />}
349|       <AdBanner />
350|       </View>
351|     </EdScreen>
352|   );
353| }
354| 
355| type KpiItem = { label: string; value: string; unit?: string; icon: IconName };
356| 
357| /**
358|  * Three small figures under the average. Side by side as tiles when each one has room for its label
359|  * at the current text size; otherwise as rows (narrow phones, large text), so no label is ever cut.
360|  */
361| function KpiGroup({ items }: { items: KpiItem[] }) {
362|   const c = useColors();
363|   const scale = useTextScale();
364|   const [width, setWidth] = useState(0);
365|   const tiles = width > 0 && (width - spacing.sm * (items.length - 1)) / items.length >= 112 * scale;
366|   return (
367|     <View
368|       onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
369|       style={tiles ? { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm } : { marginTop: spacing.sm, borderRadius: radius.lg, backgroundColor: c.surfaceAlt, paddingHorizontal: spacing.md }}
370|     >
371|       {items.map((k, i) => {
372|         const a11y = `${k.label}: ${k.value}${k.unit ? ` ${k.unit}` : ''}`;
373|         const value = (
374|           <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
375|             {k.value}
376|             {k.unit ? <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '400' }}> {k.unit}</Text> : null}
377|           </Text>
378|         );
379|         return tiles ? (
380|           <View
381|             key={k.label}
382|             accessible
383|             accessibilityLabel={a11y}
384|             style={{ flex: 1, padding: spacing.sm + 2, gap: 4, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border }}
385|           >
386|             <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
387|               <Ionicons name={k.icon} size={20} color={k.icon.startsWith('water') ? c.water : c.primary} accessibilityElementsHidden importantForAccessibility="no" />
388|               {value}
389|             </View>
390|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{k.label}</Text>
391|           </View>
392|         ) : (
393|           <View
394|             key={k.label}
395|             accessible
396|             accessibilityLabel={a11y}
397|             style={{
398|               flexDirection: 'row',
399|               alignItems: 'center',
400|               gap: spacing.sm,
401|               minHeight: 48,
402|               paddingVertical: spacing.sm,
403|               borderTopWidth: i === 0 ? 0 : 1,
404|               borderTopColor: c.border,
405|             }}
406|           >
407|             <Ionicons name={k.icon} size={18} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
408|             <Text style={{ flex: 1, color: c.textMuted, fontSize: font.body }}>{k.label}</Text>
409|             {value}
410|           </View>
411|         );
412|       })}
413|     </View>
414|   );
415| }
```

### FILE: src/app/(tabs)/settings.tsx (commit 451d5db1)
```tsx
  1| import Constants from 'expo-constants';
  2| import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, Pressable, View, type ScrollView } from 'react-native';
  6| import { Text } from '../../components/typography';
  7| 
  8| import { AccountCard } from '../../components/AccountCard';
  9| import { LAST_BACKUP_KV } from '../../lib/newPhone';
 10| import { SettingsBack } from '../../components/areaHeader';
 11| import { SettingsHeroLight, SettingsPhotoBand, SettingsRow, SettingsSection, SystemSettingRow } from '../../components/ajustesEditorial';
 12| import { EdBrand, EdScreen, EdTitle, ED } from '../../components/editorial';
 13| import { useReducedMotion } from '../../lib/motion';
 14| import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
 15| import { DeleteAllDataModal } from '../../components/DeleteAllDataModal';
 16| import { Card, DecorImage, Divider, ListRow, SectionTitle, Segmented, Small, SwitchRow } from '../../components/ui';
 17| import { AI_PROVIDER, BRAND, FEATURES, LEGAL_URLS } from '../../config';
 18| import { getEntriesInRange, kvDelete, kvGet, kvSet } from '../../db/repo';
 19| import { currentLocale, type LanguageSetting } from '../../i18n';
 20| import type { AppearanceSetting, MotionSetting } from '../../lib/appearance';
 21| import { adPrivacyOptionsRequired, showAdPrivacyOptions } from '../../lib/ads';
 22| import { aiConsentIsCurrent } from '../../lib/aiConsent';
 23| import { canKeepSafetyCopy, createBackup, entriesToCsv, inspectBackup, previewLegacyRoutineRestore, RESTORE_NO_SAFETY_COPY } from '../../lib/backup';
 24| import { LEGACY_ROUTINES_MAX } from '../../lib/legacyRoutines';
 25| import { setCoachPush } from '../../lib/coachMessages';
 26| import { deleteAllLocalData, type WipeStep } from '../../lib/deleteAllData';
 27| import { readPendingServerDelete } from '../../lib/pendingServerDelete';
 28| import { deviceDataToolsPolicy } from '../../lib/deviceDataPolicy';
 29| import { todayKey } from '../../lib/dates';
 30| import { commitAutoBackup, discardAutoBackup, pickJsonFile, readAutoBackup, saveAutoBackup, shareTextFile } from '../../lib/files';
 31| import { formatDateFull, formatNumber } from '../../lib/format';
 32| import { libraryAvailable, REPDB_CREDIT, REPDB_URL } from '../../lib/exerciseLibrary';
 33| import { openPage } from '../../lib/links';
 34| import { runRestore } from '../../lib/restoreFlow';
 35| import { discardUndoCopy } from '../../lib/undoRetention';
 36| import type { AppMode, TextSize } from '../../lib/types';
 37| import type { WeighFrequency } from '../../lib/weighFrequency';
 38| import { useApp, useTier } from '../../store/app';
 39| import { useAccess } from '../../store/access';
 40| import { accessLabelKey } from '../../lib/accessLabel';
 41| import { usePlateDraft } from '../../store/plateDraft';
 42| import { useRecipeDraft } from '../../store/recipeDraft';
 43| import { usePaqueteThemed } from '../../components/paqueteUnico';
 44| import { font, spacing, useColors, useScheme } from '../../theme';
 45| 
 46| export default function SettingsScreen() {
 47|   const { fromTabMenu } = useLocalSearchParams<{ fromTabMenu?: string }>();
 48|   const showBack = fromTabMenu !== '1';
 49|   const pu = usePaqueteThemed();
 50|   const { t } = useTranslation();
 51|   const scrollRef = useRef<ScrollView>(null);
 52|   /** Where «Más ajustes» and «Datos» start, to scroll to them from the design's rows. */
 53|   const anchors = useRef({ more: 0, data: 0 });
 54|   const reducedMotion = useReducedMotion();
 55|   const dark = useScheme() === 'dark';
 56|   const c = useColors();
 57|   const locale = currentLocale();
 58|   const tier = useTier();
 59|   const access = useAccess();
 60|   const goals = useApp((s) => s.goals);
 61|   const language = useApp((s) => s.language);
 62|   const setLanguage = useApp((s) => s.setLanguage);
 63|   const celebrations = useApp((s) => s.celebrations);
 64|   const mode = useApp((s) => s.mode);
 65|   const setMode = useApp((s) => s.setMode);
 66|   const hideNumbers = useApp((s) => s.hideNumbers);
 67|   const setHideNumbers = useApp((s) => s.setHideNumbers);
 68|   const weighFrequency = useApp((s) => s.weighFrequency);
 69|   const setWeighFrequency = useApp((s) => s.setWeighFrequency);
 70|   const appearance = useApp((s) => s.appearance);
 71|   const setAppearance = useApp((s) => s.setAppearance);
 72|   const reduceMotionSetting = useApp((s) => s.reduceMotion);
 73|   const setReduceMotion = useApp((s) => s.setReduceMotion);
 74|   const textSize = useApp((s) => s.textSize);
 75|   const setTextSize = useApp((s) => s.setTextSize);
 76|   const setCelebrations = useApp((s) => s.setCelebrations);
 77|   const showFoodLight = useApp((s) => s.showFoodLight);
 78|   const setShowFoodLight = useApp((s) => s.setShowFoodLight);
 79|   const showCoachTip = useApp((s) => s.showCoachTip);
 80|   const setShowCoachTip = useApp((s) => s.setShowCoachTip);
 81|   /** The coach's messages as notifications (only once the server part is on). */
 82|   const [coachPush, setCoachPushState] = useState(false);
 83|   const toggleCoachPush = async (on: boolean) => {
 84|     setCoachPushState(on);
 85|     const result = await setCoachPush(on, currentLocale());
 86|     if (result === 'denied') Alert.alert(t('reminders.permissionDenied'));
 87|     if (result === 'failed') Alert.alert(t('coachMsg.pushFailed'));
 88|     setCoachPushState(result === 'on');
 89|   };
 90|   const [showAdPrivacy, setShowAdPrivacy] = useState(false);
 91|   const [hasUndo, setHasUndo] = useState(false);
 92|   const [wipeOpen, setWipeOpen] = useState(false);
 93|   const [wiping, setWiping] = useState(false);
 94|   const [aiConsented, setAiConsented] = useState(false);
 95|   const deviceDataPolicy = deviceDataToolsPolicy();
 96| 
 97|   // Re-checked on every visit: consent can change after the first launch.
 98|   const refreshState = useCallback(() => {
 99|     adPrivacyOptionsRequired().then((required) => setShowAdPrivacy(required));
100|     if (deviceDataToolsPolicy().available) {
101|       kvGet<unknown>('lastAutoBackup').then((v) => setHasUndo(typeof v === 'string'));
102|     }
103|     kvGet<unknown>('aiConsent').then((v) => setAiConsented(aiConsentIsCurrent(v)));
104|     kvGet<unknown>('coachPush').then((v) => setCoachPushState(v === true));
105|   }, [setShowAdPrivacy, setHasUndo, setAiConsented]);
106|   useFocusEffect(refreshState);
107| 
108|   const open = (url: string) => void openPage(url);
109| 
110|   const openAdPrivacy = async () => {
111|     try {
112|       await showAdPrivacyOptions();
113|     } catch {
114|       // Usually no connection: Google's form couldn't load.
115|       Alert.alert(t('settings.adPrivacyError'));
116|     }
117|     setShowAdPrivacy(await adPrivacyOptionsRequired().catch(() => true));
118|   };
119| 
120|   /** The permission to send photos to the AI provider can be taken back at any time. */
121|   const withdrawAiConsent = () => {
122|     Alert.alert(t('settings.aiConsentWithdrawTitle'), t('settings.aiConsentWithdrawBody', { provider: AI_PROVIDER.name }), [
123|       { text: t('common.cancel'), style: 'cancel' },
124|       {
125|         text: t('settings.aiConsentWithdraw'),
126|         style: 'destructive',
127|         onPress: async () => {
128|           await kvDelete('aiConsent');
129|           setAiConsented(false);
130|         },
131|       },
132|     ]);
133|   };
134| 
135|   /** The file holds everything stored on this phone: said first, and the file is only made after «Guardar copia». */
136|   const exportBackup = () => {
137|     if (!deviceDataToolsPolicy().available) return;
138|     Alert.alert(t('settings.exportBackup'), t('settings.exportConfirmBody'), [
139|       { text: t('common.cancel'), style: 'cancel' },
140|       { text: t('settings.exportConfirm'), onPress: () => void writeBackup() },
141|     ]);
142|   };
143| 
144|   /** Returns whether the copy went through the share sheet (it may still have been cancelled there), not an error. */
145|   const writeBackup = async (): Promise<boolean> => {
146|     if (!deviceDataToolsPolicy().available) return false;
147|     try {
148|       const backup = await createBackup();
149|       const share = async (): Promise<boolean> => {
150|         if (!deviceDataToolsPolicy().available) return false;
151|         try {
152|           await shareTextFile(`comefeliz-respaldo-${todayKey()}.json`, JSON.stringify(backup), 'application/json', t('settings.exportBackup'));
153|           // L2-22: «Antes de cambiar de teléfono» says the day a backup was last prepared here.
154|           void kvSet(LAST_BACKUP_KV, todayKey()).catch(() => undefined);
155|           return true;
156|         } catch (e) {
157|           console.warn(e);
158|           Alert.alert(t('settings.shareError'));
159|           return false;
160|         }
161|       };
162|       // The same check a restore makes: a file the app could not load back is never shared silently.
163|       const check = inspectBackup(backup);
164|       if (!check.ok) {
165|         Alert.alert(t('settings.exportBackup'), t('settings.exportInvalid', { detail: check.detail ?? check.reason }), [
166|           { text: t('common.cancel'), style: 'cancel' },
167|           { text: t('settings.exportAnyway'), onPress: () => void share() },
168|         ]);
169|         return false;
170|       }
171|       return await share();
172|     } catch (e) {
173|       console.warn(e);
174|       Alert.alert(t('settings.shareError'));
175|       return false;
176|     }
177|   };
178| 
179|   /** «Borrar todos mis datos de este teléfono»: what goes and what stays, the offer of a copy, then the typed word. */
180|   const startWipe = () => {
181|     if (!deviceDataToolsPolicy().available) return;
182|     Alert.alert(t('settings.wipeTitle'), `${t('settings.wipeWhat')}\n\n${t('settings.wipeServer')}`, [
183|       { text: t('common.cancel'), style: 'cancel' },
184|       {
185|         text: t('settings.wipeBackupFirst'),
186|         onPress: () => {
187|           void writeBackup().then((done) => {
188|             if (done) setWipeOpen(true);
189|           });
190|         },
191|       },
192|       { text: t('settings.wipeContinue'), style: 'destructive', onPress: () => setWipeOpen(true) },
193|     ]);
194|   };
195| 
196|   const wipeEverything = async () => {
197|     if (!deviceDataToolsPolicy().available || wiping) return;
198|     setWiping(true);
199|     const result = await deleteAllLocalData();
200|     // What the screens kept in memory: the plate and the recipe being edited, then the session read again from the empty database.
201|     usePlateDraft.getState().clear();
202|     useRecipeDraft.getState().start();
203|     try {
204|       await useApp.getState().load();
205|       useApp.getState().touchData();
206|     } catch (e) {
207|       console.warn('Reload after wiping failed', e);
208|     }
209|     setHasUndo(false);
210|     setWiping(false);
211|     setWipeOpen(false);
212|     // The server step is retried by itself (src/lib/pendingServerDelete.ts): said plainly, apart from the local steps.
213|     const serverPending = result.failed.includes('server') && (await readPendingServerDelete().catch(() => null)) !== null;
214|     const localFailed = result.failed.filter((step) => !(serverPending && step === 'server'));
215|     const notes = [
216|       ...(localFailed.length > 0 ? [t('settings.wipePartial', { steps: localFailed.map((step: WipeStep) => t(`settings.wipeStep_${step}`)).join(', ') })] : []),
217|       ...(serverPending ? [t('settings.wipeServerPending')] : []),
218|     ];
219|     if (result.ok) Alert.alert(t('settings.wipeDone'), t('settings.wipeDoneBody'));
220|     else Alert.alert(localFailed.length > 0 ? t('settings.wipeTitle') : t('settings.wipeDone'), notes.join('\n\n'));
221|     router.replace('/onboarding');
222|   };
223| 
224|   /** The copy kept before a restore goes by itself after 30 days; this is the person saying they do not need it. */
225|   const dismissUndo = () => {
226|     if (!deviceDataToolsPolicy().available) return;
227|     Alert.alert(t('settings.undoDismiss'), t('settings.undoDismissBody'), [
228|       { text: t('common.cancel'), style: 'cancel' },
229|       {
230|         text: t('settings.undoDismissConfirm'),
231|         style: 'destructive',
232|         onPress: async () => {
233|           try {
234|             await discardUndoCopy();
235|             setHasUndo(false);
236|             Alert.alert(t('settings.undoDismissDone'));
237|           } catch (e) {
238|             console.warn('Undo copy not deleted', e);
239|             Alert.alert(t('settings.undoDismissFailed'));
240|           }
241|         },
242|       },
243|     ]);
244|   };
245| 
246|   /** Validates the file completely, shows what it contains and only then replaces the data. */
247|   const confirmAndRestore = async (data: unknown, source: 'file' | 'undo') => {
248|     if (!deviceDataToolsPolicy().available) return;
249|     // «Deshacer la restauración» is its own action (QA 41): its own title and its own «done», not the file restore's.
250|     const dialogTitle = source === 'undo' ? t('settings.undoRestore') : t('settings.importBackup');
251|     const inspection = inspectBackup(data);
252|     if (!inspection.ok) {
253|       Alert.alert(inspection.reason === 'too_new' ? t('settings.importTooNew') : t('settings.importError'));
254|       return;
255|     }
256|     const n = inspection.counts;
257|     const summary = t('settings.importSummary', {
258|       entries: n.entries,
259|       weights: n.weights,
260|       foods: n.custom_foods,
261|       recipes: n.recipes,
262|       date: formatDateFull(new Date(inspection.backup.exportedAt), locale),
263|     });
264|     const cacheNote = inspection.ignored.food_cache
265|       ? `\n${t('settings.importCacheSkipped', { count: inspection.ignored.food_cache })}`
266|       : '';
267|     const kvNote = inspection.ignored.kv_unknown_keys ? `\n${t('settings.importKvIgnored', { count: inspection.ignored.kv_unknown_keys })}` : '';
268|     // Sets and routines are merged, never attributed (src/lib/backup.ts MERGED_UNOWNED_TABLES, legacyRoutines): they
269|     // come in as «de antes» to add explicitly, and the local ones stay. The routines are said with the real count after
270|     // merging with this phone (new ones only), and those that would not fit in «Rutinas de antes» are said too.
271|     let routines = { added: n.routines ?? 0, notKept: inspection.ignored.routines_over_limit ?? 0 };
272|     try {
273|       routines = await previewLegacyRoutineRestore(inspection);
274|     } catch (error) {
275|       console.warn('Routine merge preview unavailable', error);
276|     }
277|     const earlier = [
278|       n.workout_sets ? t('settings.importSetsAsEarlier', { count: n.workout_sets }) : null,
279|       routines.added ? t('settings.importRoutinesAsEarlier', { count: routines.added }) : null,
280|       routines.notKept ? t('settings.importRoutinesNotKept', { count: routines.notKept, max: LEGACY_ROUTINES_MAX }) : null,
281|     ].filter((line): line is string => line !== null);
282|     const profileNote = earlier.length > 0 ? `\n${[...earlier, t('settings.importProfileDataKept')].join('\n')}` : '';
283|     // «Preservar respaldos»: a restore only runs with a safety copy of the current data made first. If that copy cannot
284|     // be made, nothing is restored, and the person is told how to keep their data first.
285|     if (!(await canKeepSafetyCopy())) {
286|       Alert.alert(dialogTitle, t('settings.importNoSafetyCopy'));
287|       return;
288|     }
289|     Alert.alert(dialogTitle, `${summary}${cacheNote}${kvNote}${profileNote}\n\n${t('settings.importConfirm')}\n\n${t('settings.importSafetyCopy')}`, [
290|       { text: t('common.cancel'), style: 'cancel' },
291|       {
292|         text: t('common.confirm'),
293|         style: 'destructive',
294|         onPress: async () => {
295|           if (!deviceDataToolsPolicy().available) return;
296|           try {
297|             // Keeps a copy of the current data first, so this restore can be undone; an undo too, so the
298|             // days logged since the restore are never lost without a copy (audit, 3 October 2026).
299|             // Once the diary is replaced a later failure is a warning, never «failed» (audit E01).
300|             const { undoAvailable, warnings } = await runRestore(inspection.backup, {
301|               requireCopy: true,
302|               keepCopy: (json) => saveAutoBackup(json),
303|               finishCopy: (committed) => (committed ? commitAutoBackup() : discardAutoBackup()),
304|               setUndoMarker: (on) => (on ? kvSet('lastAutoBackup', new Date().toISOString()) : kvDelete('lastAutoBackup')),
305|               refresh: async () => {
306|                 await useApp.getState().load();
307|                 useApp.getState().touchData();
308|               },
309|             });
310|             setHasUndo(undoAvailable);
311|             const notes = warnings.map((w) => t(`settings.importWarn_${w}`));
312|             if (undoAvailable && warnings.length === 0) notes.push(t('settings.importUndoHint'));
313|             Alert.alert(source === 'undo' ? t('settings.undoRestoreDone') : t('settings.importDone'), notes.length > 0 ? notes.join('\n\n') : undefined);
314|           } catch (e) {
315|             console.warn('Restore failed', e);
316|             Alert.alert(e instanceof Error && e.message === RESTORE_NO_SAFETY_COPY ? t('settings.importNoSafetyCopy') : t('settings.importFailed'));
317|           }
318|         },
319|       },
320|     ]);
321|   };
322| 
323|   const importBackup = async () => {
324|     if (!deviceDataToolsPolicy().available) return;
325|     let data: unknown;
326|     try {
327|       const text = await pickJsonFile();
328|       if (text === null) return;
329|       data = JSON.parse(text);
330|     } catch (e) {
331|       Alert.alert(e instanceof Error && e.message === 'file_too_large' ? t('settings.importTooLarge') : t('settings.importError'));
332|       return;
333|     }
334|     void confirmAndRestore(data, 'file');
335|   };
336| 
337|   const undoRestore = async () => {
338|     if (!deviceDataToolsPolicy().available) return;
339|     try {
340|       const text = await readAutoBackup();
341|       if (!text) return;
342|       await confirmAndRestore(JSON.parse(text), 'undo');
343|     } catch {
344|       Alert.alert(t('settings.importError'));
345|     }
346|   };
347| 
348|   /** The diary as CSV holds personal data: said first, and the file is only made after «Exportar». */
349|   const exportCsv = () => {
350|     if (!deviceDataToolsPolicy().available) return;
351|     Alert.alert(t('settings.exportCsv'), t('settings.exportCsvConfirmBody'), [
352|       { text: t('common.cancel'), style: 'cancel' },
353|       { text: t('settings.exportCsvConfirm'), onPress: () => void writeCsv() },
354|     ]);
355|   };
356| 
357|   const writeCsv = async () => {
358|     if (!deviceDataToolsPolicy().available) return;
359|     try {
360|       const entries = await getEntriesInRange('0000-01-01', '9999-12-31');
361|       if (!deviceDataToolsPolicy().available) return;
362|       const csv = entriesToCsv(entries, t('settings.csvHeaders', { returnObjects: true }) as string[], (m) =>
363|         t(`meals.${m}`),
364|       );
365|       await shareTextFile(`comefeliz-diario-${todayKey()}.csv`, csv, 'text/csv', t('settings.exportCsv'));
366|     } catch (e) {
367|       console.warn(e);
368|       Alert.alert(t('settings.shareError'));
369|     }
370|   };
371| 
372|   return (
373|     <EdScreen scrollRef={scrollRef} contentStyle={dark ? undefined : { paddingTop: 0 }}>
374|       {dark ? (
375|         <>
376|           {showBack && <SettingsBack />}
377|           <EdBrand leafFirst spaced />
378|           <EdTitle title={t('settings.title')} subtitle={t('editorial.settingsSubtitle')} />
379|         </>
380|       ) : (
381|         <View>
382|           <SettingsHeroLight title={t('settings.title')} subtitle={t('editorial.settingsSubtitleLight')} />
383|           {showBack && <SettingsBack overPhoto />}
384|         </View>
385|       )}
386| 
387|       {/* The approved designs (26 Nov 2026). Dark mode and reduce motion follow the phone, so they are shown, not changed, here. */}
388|       <View style={{ paddingHorizontal: ED.margin, gap: dark ? ED.group : 24 }}>
389|         {dark && <SettingsPhotoBand />}
390|         {dark ? (
391|           <>
392|             <SettingsSection leadCell title={t('editorial.settingsProfile')}>
393|               <SettingsRow icon="person-outline" image={TANDA3_OBJECTS.inv29.row} title={t('editorial.settingsPersonal')} onPress={() => router.push('/profile')} />
394|               <SettingsRow icon="options-outline" image={HIGGSFIELD_OBJECTS.advancedOptions} title={t('editorial.settingsPreferences')} last onPress={() => scrollRef.current?.scrollTo({ y: anchors.current.more, animated: !reducedMotion })} />
395|             </SettingsSection>
396|             <SettingsSection leadCell title={t('editorial.settingsPrivacy')}>
397|               <SettingsRow icon="shield-checkmark-outline" image={TANDA3_OBJECTS.inv30.row} title={t('editorial.settingsPermissions')} onPress={() => router.push('/privacy-info')} />
398|               <SettingsRow icon="server-outline" image={TANDA3_OBJECTS.inv31.row} title={t('editorial.settingsManageData')} last onPress={() => scrollRef.current?.scrollTo({ y: anchors.current.data, animated: !reducedMotion })} />
399|             </SettingsSection>
400|             <SettingsSection leadCell title={t('editorial.settingsAccessibility')}>
401|               <SystemSettingRow
402|                 icon="play-circle-outline"
403|                 image={TANDA3_OBJECTS.inv32.row}
404|                 title={t('editorial.settingsReduceMotion')}
405|                 hint={`${t('editorial.settingsReduceMotionHint')} ${t(reduceMotionSetting !== 'system' ? 'editorial.settingsSetInApp' : reducedMotion ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}`}
406|                 on={reducedMotion}
407|                 stateLabel={t(reducedMotion ? 'editorial.stateOn' : 'editorial.stateOff')}
408|                 last
409|               />
410|             </SettingsSection>
411|             <SettingsSection leadCell title={t('editorial.settingsAppearance')}>
412|               <SystemSettingRow
413|                 icon="moon-outline"
414|                 image={TANDA3_OBJECTS.inv33.row}
415|                 title={t('editorial.settingsDark')}
416|                 hint={t(appearance !== 'system' ? 'editorial.settingsSetInApp' : dark ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}
417|                 on={dark}
418|                 stateLabel={t(dark ? 'editorial.stateOn' : 'editorial.stateOff')}
419|                 last
420|               />
421|             </SettingsSection>
422|           </>
423|         ) : (
424|           <>
425|             <SettingsSection leadCell title={t('editorial.settingsAccount')}>
426|               <SettingsRow icon="person-outline" image={TANDA3_OBJECTS.inv35.row} title={t('editorial.settingsProfile')} onPress={() => router.push('/profile')} />
427|               <SettingsRow icon="lock-closed-outline" image={HIGGSFIELD_OBJECTS.privacy} title={t('editorial.settingsPrivacyRow')} last onPress={() => router.push('/privacy-info')} />
428|             </SettingsSection>
429|             <SettingsSection leadCell title={t('editorial.settingsPreferences')}>
430|               <SystemSettingRow
431|                 icon="moon-outline"
432|                 image={TANDA3_OBJECTS.inv33.row}
433|                 title={t('editorial.settingsDark')}
434|                 hint={t(appearance !== 'system' ? 'editorial.settingsSetInApp' : dark ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}
435|                 on={dark}
436|                 stateLabel={t(dark ? 'editorial.stateOn' : 'editorial.stateOff')}
437|               />
438|               <SystemSettingRow
439|                 icon="pulse-outline"
440|                 image={TANDA3_OBJECTS.inv32.row}
441|                 title={t('editorial.settingsReduceMotion')}
442|                 hint={`${t('editorial.settingsReduceMotionHint')} ${t(reduceMotionSetting !== 'system' ? 'editorial.settingsSetInApp' : reducedMotion ? 'editorial.settingsSystemOn' : 'editorial.settingsSystemOff')}`}
443|                 on={reducedMotion}
444|                 stateLabel={t(reducedMotion ? 'editorial.stateOn' : 'editorial.stateOff')}
445|                 last
446|               />
447|             </SettingsSection>
448|             <SettingsSection leadCell title={t('editorial.settingsHelp')}>
449|               <SettingsRow icon="shield-outline" image={TANDA3_OBJECTS.inv30.row} title={t('editorial.settingsPermissions')} onPress={() => router.push('/privacy-info')} />
450|               <SettingsRow icon="medkit-outline" image={pu.diagnostico} title={t('editorial.settingsDiagnostics')} onPress={() => router.push('/diagnostics')} />
451|               <SettingsRow icon="server-outline" image={TANDA3_OBJECTS.inv31.row} title={t('editorial.settingsStorage')} last onPress={() => scrollRef.current?.scrollTo({ y: anchors.current.data, animated: !reducedMotion })} />
452|             </SettingsSection>
453|           </>
454|         )}
455|       </View>
456| 
457|       {/* What the app already had on this screen, kept below the design. */}
458|       <View
459|         style={{ paddingHorizontal: ED.margin, paddingTop: ED.group - ED.gap, gap: spacing.xl }}
460|         onLayout={(e) => {
461|           anchors.current.more = e.nativeEvent.layout.y;
462|         }}
463|       >
464|       <Card
465|         style={{
466|           flexDirection: 'row',
467|           alignItems: 'center',
468|           gap: spacing.md,
469|           // Large text at 320: «Ver planes» drops under the tier instead of squeezing «Gratis» into two lines.
470|           flexWrap: 'wrap',
471|           backgroundColor: c.primarySoft,
472|           borderColor: c.primarySoft,
473|         }}
474|       >
475|         <DecorImage source={TANDA3_OBJECTS.inv34.row} size={48} />
476|         <View style={{ flex: 1, minWidth: 110 }}>
477|           <Small>{t('settings.plan')}</Small>
478|           <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{t(accessLabelKey(access, tier))}</Text>
479|         </View>
480|         <Pressable
481|           onPress={() => router.push('/premium')}
482|           accessibilityRole="button"
483|           style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.sm, opacity: pressed ? 0.6 : 1 })}
484|         >
485|           <Text style={{ color: c.primary, fontWeight: '600', fontSize: font.body }}>{t('common.seePlans')}</Text>
486|         </Pressable>
487|       </Card>
488|       <AccountCard />
489| 
490|       <Card leadCell style={{ paddingVertical: spacing.xs }}>
491|         <ListRow icon="person-outline" image={TANDA3_OBJECTS.inv35.row} title={t('settings.profile')} chevron onPress={() => router.push('/profile')} />
492|         <Divider />
493|         <ListRow
494|           icon="flag-outline"
495|           image={HIGGSFIELD_OBJECTS.nutritionGoals}
496|           title={t('settings.goals')}
497|           subtitle={
498|             goals
499|               ? `${formatNumber(goals.kcal, locale)} ${t('common.kcal')} · ${t('macros.proteinShort')} ${Math.round(goals.protein)} g · ${t('macros.carbsShort')} ${Math.round(goals.carbs)} g · ${t('macros.fatShort')} ${Math.round(goals.fat)} g`
500|               : undefined
501|           }
502|           chevron
503|           onPress={() => router.push('/goals')}
504|         />
505|         <Divider />
506|         <ListRow icon="scale-outline" image={TANDA3_OBJECTS.inv36.row} title={t('settings.weight')} chevron onPress={() => router.push('/weight')} />
507|         <Divider />
508|         <ListRow icon="book-outline" image={TANDA3_OBJECTS.inv37.row} title={t('settings.myFoods')} chevron onPress={() => router.push('/my-foods')} />
509|         <Divider />
510|         <ListRow
511|           icon="notifications-outline"
512|           image={TANDA3_OBJECTS.inv38.row}
513|           title={t('settings.reminders')}
514|           chevron
515|           onPress={() => router.push('/reminders')}
516|         />
517|         <Divider />
518|         <SwitchRow
519|           icon="sparkles-outline"
520|           image={TANDA3_OBJECTS.inv39.row}
521|           title={t('settings.celebrations')}
522|           subtitle={t('settings.celebrationsHint')}
523|           value={celebrations}
524|           onValueChange={setCelebrations}
525|         />
526|         <Divider />
527|         <SwitchRow
528|           icon="ellipse-outline"
529|           image={pu.semaforo}
530|           title={t('light.setting')}
531|           subtitle={t('light.settingHint')}
532|           value={showFoodLight}
533|           onValueChange={setShowFoodLight}
534|         />
535|         <Divider />
536|         <SwitchRow
537|           icon="eye-off-outline"
538|           image={TANDA3_OBJECTS.inv41.row}
539|           title={t('noNumbers.setting')}
540|           subtitle={t('noNumbers.settingHint')}
541|           value={hideNumbers}
542|           onValueChange={setHideNumbers}
543|         />
544|         <Divider />
545|         <SwitchRow
546|           icon="bulb-outline"
547|           image={TANDA3_OBJECTS.inv02.row}
548|           title={t('coachMsg.tipSetting')}
549|           subtitle={t('coachMsg.tipSettingHint', { name: BRAND.coachName })}
550|           value={showCoachTip}
551|           onValueChange={setShowCoachTip}
552|         />
553|         {FEATURES.coachMessages && (
554|           <>
555|             <Divider />
556|             <SwitchRow
557|               icon="chatbubble-ellipses-outline"
558|               title={t('coachMsg.pushSetting', { name: BRAND.coachName })}
559|               subtitle={t('coachMsg.pushSettingHint')}
560|               value={coachPush}
561|               onValueChange={toggleCoachPush}
562|             />
563|           </>
564|         )}
565|       </Card>
566| 
567|       <SectionTitle>{t('settings.weighFrequencyTitle')}</SectionTitle>
568|       <Segmented<WeighFrequency>
569|         value={weighFrequency}
570|         onChange={setWeighFrequency}
571|         options={[
572|           { value: 'daily', label: t('settings.weighDaily') },
573|           { value: 'weekly', label: t('settings.weighWeekly') },
574|           { value: 'never', label: t('settings.weighNever') },
575|         ]}
576|       />
577|       <Small>{t('settings.weighFrequencyHint')}</Small>
578| 
579|       <SectionTitle>{t('settings.modeTitle')}</SectionTitle>
580|       <Segmented<AppMode>
581|         value={mode}
582|         onChange={setMode}
583|         options={[
584|           { value: 'simple', label: t('settings.modeSimple') },
585|           { value: 'advanced', label: t('settings.modeAdvanced') },
586|         ]}
587|       />
588|       <Small>{t(mode === 'advanced' ? 'settings.modeAdvancedHint' : 'settings.modeSimpleHint')}</Small>
589| 
590|       <SectionTitle>{t('settings.appearanceTitle')}</SectionTitle>
591|       <Segmented<AppearanceSetting>
592|         value={appearance}
593|         onChange={setAppearance}
594|         options={[
595|           { value: 'system', label: t('settings.appearanceSystem') },
596|           { value: 'light', label: t('settings.appearanceLight') },
597|           { value: 'dark', label: t('settings.appearanceDark') },
598|         ]}
599|       />
600|       <Small>{t('settings.appearanceHint')}</Small>
601| 
602|       <SectionTitle>{t('settings.reduceMotionTitle')}</SectionTitle>
603|       <Segmented<MotionSetting>
604|         value={reduceMotionSetting}
605|         onChange={setReduceMotion}
606|         options={[
607|           { value: 'system', label: t('settings.reduceMotionSystem') },
608|           { value: 'on', label: t('settings.reduceMotionOn') },
609|           { value: 'off', label: t('settings.reduceMotionOff') },
610|         ]}
611|       />
612|       <Small>{t('settings.reduceMotionHint')}</Small>
613| 
614|       <SectionTitle>{t('settings.textSizeTitle')}</SectionTitle>
615|       <Segmented<TextSize>
616|         value={textSize}
617|         onChange={setTextSize}
618|         snug
619|         options={[
620|           { value: 'small', label: t('settings.textSmall') },
621|           { value: 'normal', label: t('settings.textNormal') },
622|           { value: 'large', label: t('settings.textLarge') },
623|           { value: 'xlarge', label: t('settings.textXLarge') },
624|         ]}
625|       />
626|       <Small>{t('settings.textSizeHint')}</Small>
627| 
628|       <SectionTitle>{t('settings.language')}</SectionTitle>
629|       <Segmented<LanguageSetting>
630|         value={language}
631|         onChange={setLanguage}
632|         options={[
633|           { value: 'system', label: t('settings.languageSystem') },
634|           { value: 'es', label: 'Español' },
635|           { value: 'en', label: 'English' },
636|         ]}
637|       />
638| 
639|       <View
640|         style={{ gap: spacing.sm }}
641|         onLayout={(e) => {
642|           anchors.current.data = anchors.current.more + e.nativeEvent.layout.y;
643|         }}
644|       >
645|       <SectionTitle>{t('settings.data')}</SectionTitle>
646|       <Small>{t('settings.dataHint')}</Small>
647|       <Card leadCell style={{ paddingVertical: spacing.xs }}>
648|         <ListRow
649|           icon="cloud-upload-outline"
650|           image={HIGGSFIELD_OBJECTS.backupUp}
651|           title={t('settings.exportBackup')}
652|           subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
653|           onPress={deviceDataPolicy.available ? exportBackup : undefined}
654|         />
655|         <Divider />
656|         <ListRow
657|           icon="cloud-download-outline"
658|           image={HIGGSFIELD_OBJECTS.backupDown}
659|           title={t('settings.importBackup')}
660|           subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
661|           onPress={deviceDataPolicy.available ? importBackup : undefined}
662|         />
663|         {hasUndo && (
664|           <>
665|             <Divider />
666|             <ListRow
667|               icon="arrow-undo-outline"
668|               title={t('settings.undoRestore')}
669|               subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
670|               onPress={deviceDataPolicy.available ? undoRestore : undefined}
671|             />
672|             <Divider />
673|             <ListRow
674|               icon="trash-bin-outline"
675|               title={t('settings.undoDismiss')}
676|               subtitle={deviceDataPolicy.available ? t('settings.undoRetentionHint') : t('settings.deviceDataToolsUnavailable')}
677|               onPress={deviceDataPolicy.available ? dismissUndo : undefined}
678|             />
679|           </>
680|         )}
681|         <Divider />
682|         <ListRow icon="phone-portrait-outline" title={t('newPhone.open')} subtitle={t('newPhone.openHint')} onPress={() => router.push('/new-phone')} />
683|         <Divider />
684|         <ListRow
685|           icon="document-text-outline"
686|           title={t('settings.exportCsv')}
687|           subtitle={deviceDataPolicy.available ? undefined : t('settings.deviceDataToolsUnavailable')}
688|           onPress={deviceDataPolicy.available ? exportCsv : undefined}
689|         />
690|       </Card>
691|       {deviceDataPolicy.available ? (
692|         <>
693|           <Small>{t('settings.deviceBackupScope')}</Small>
694|           <Small>{t('settings.backupNotIncluded')}</Small>
695|           <Small>{t('settings.backupSetsRoutines')}</Small>
696|         </>
697|       ) : (
698|         <Small>{t('settings.deviceDataToolsUnavailable')}</Small>
699|       )}
700|       </View>
701| 
702|       <SectionTitle>{t('settings.legal')}</SectionTitle>
703|       <Card leadCell style={{ paddingVertical: spacing.xs }}>
704|         <ListRow
705|           icon="help-circle-outline"
706|           image={HIGGSFIELD_ICONS.soporte}
707|           title={t('settings.support')}
708|           chevron
709|           onPress={() => open(LEGAL_URLS.support(locale))}
710|         />
711|         <Divider />
712|         <ListRow icon="eye-outline" image={HIGGSFIELD_ICONS.queSale} title={t('settings.privacyInfo')} subtitle={t('settings.privacyInfoHint')} chevron onPress={() => router.push('/privacy-info')} />
713|         <Divider />
714|         <ListRow
715|           icon="shield-checkmark-outline"
716|           image={HIGGSFIELD_ICONS.politica}
717|           title={t('settings.privacy')}
718|           chevron
719|           onPress={() => open(LEGAL_URLS.privacy(locale))}
720|         />
721|         <Divider />
722|         <ListRow
723|           icon="document-outline"
724|           image={HIGGSFIELD_OBJECTS.legal}
725|           title={t('settings.terms')}
726|           chevron
727|           onPress={() => open(LEGAL_URLS.terms(locale))}
728|         />
729|         <Divider />
730|         <ListRow icon="nutrition-outline" image={HIGGSFIELD_ICONS.fuentes} title={t('settings.foodData')} chevron onPress={() => open(LEGAL_URLS.data(locale))} />
731|         {showAdPrivacy && (
732|           <>
733|             <Divider />
734|             <ListRow icon="megaphone-outline" image={HIGGSFIELD_OBJECTS.news} title={t('settings.adPrivacy')} chevron onPress={openAdPrivacy} />
735|           </>
736|         )}
737|         {aiConsented && (
738|           <>
739|             <Divider />
740|             <ListRow
741|               icon="camera-outline"
742|               title={t('settings.aiConsentTitle')}
743|               subtitle={t('settings.aiConsentGiven', { provider: AI_PROVIDER.name })}
744|               onPress={withdrawAiConsent}
745|             />
746|           </>
747|         )}
748|         {deviceDataPolicy.available && (
749|           <>
750|             <Divider />
751|             <ListRow icon="trash-outline" title={t('settings.wipeRow')} subtitle={t('settings.wipeRowHint')} onPress={startWipe} />
752|             <Divider />
753|             <ListRow
754|               icon="person-remove-outline"
755|               title={t('settings.wipeAccountRow')}
756|               subtitle={t('settings.wipeAccountHint')}
757|               chevron
758|               onPress={() => open(LEGAL_URLS.deleteAccount(locale))}
759|             />
760|           </>
761|         )}
762|       </Card>
763|       <DeleteAllDataModal visible={wipeOpen} busy={wiping} onCancel={() => setWipeOpen(false)} onConfirm={() => void wipeEverything()} />
764| 
765|       <Small>{t('settings.dataSources')}</Small>
766|       {/* The exercise library's credit, as RepDB's licence asks: visible and linked. */}
767|       {libraryAvailable() && (
768|         <Pressable onPress={() => void openPage(REPDB_URL)} accessibilityRole="link" style={{ minHeight: 48, justifyContent: 'center' }}>
769|           <Small style={{ textDecorationLine: 'underline' }}>{`${t('settings.exerciseSource')} ${REPDB_CREDIT}`}</Small>
770|         </Pressable>
771|       )}
772| 
773|       <Small>{t('settings.fontCredit')}</Small>
774| 
775|       <Card style={{ paddingVertical: spacing.xs }}>
776|         <ListRow icon="pulse-outline" image={pu.diagnostico} title={t('diagnostics.title')} subtitle={t('diagnostics.rowHint')} chevron onPress={() => router.push('/diagnostics')} />
777|       </Card>
778| 
779|       <Small style={{ textAlign: 'center' }}>
780|         {`${BRAND.appName} · ${t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}`}
781|       </Small>
782|       </View>
783|     </EdScreen>
784|   );
785| }
```

### FILE: src/app/(tabs)/today.tsx (commit 92511914)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
  3| import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { AccessibilityInfo, Pressable, useWindowDimensions, View, type ImageSourcePropType, type ScrollView } from 'react-native';
  6| import { Text } from '../../components/typography';
  7| 
  8| import { AdBanner } from '../../components/AdBanner';
  9| import { AdvancedTools } from '../../components/AdvancedTools';
 10| import { CoachMessageCard, CoachTipCard } from '../../components/CoachCard';
 11| import { Confetti } from '../../components/Confetti';
 12| import { MicrosCard } from '../../components/MicrosCard';
 13| import { MilestoneCard, StreakLine } from '../../components/StreakCard';
 14| import { ED, EdBrand, EdIconButton, EdScreen, EdSectionTitle, EdTitle } from '../../components/editorial';
 15| import { BalanceCard, HoyHeroLight, MoveRoutineCard, MovementCard, NutritionCard, TodayPlanCard, WaterCard } from '../../components/hoyEditorial';
 16| import { HeroButton, HOY_G1, HoyG1Top } from '../../components/hoyG1';
 17| import { TuDiaCard } from '../../components/TuDiaCard';
 18| import { DayHeader, MealRow, NextStepCard, WhatToEatCard } from '../../components/today';
 19| import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
 20| import type { IconName } from '../../components/ui';
 21| import { Card, Divider, ErrorNote, LeadCell, SectionTitle, SwitchRow } from '../../components/ui';
 22| import { UndoBar } from '../../components/UndoBar';
 23| import { FEATURES } from '../../config';
 24| import {
 25|   getActiveFast,
 26|   getDailyTotals,
 27|   getDayComplete,
 28|   getEntriesForDate,
 29|   getWater,
 30|   kvGet,
 31|   kvSet,
 32|   latestWeight,
 33|   listCompleteDays,
 34|   listLoggedDays,
 35|   listWeights,
 36|   listPendingPhotoRows,
 37|   listWorkoutSetsForDate,
 38|   setDayComplete,
 39|   setWater,
 40|   type WeightRow,
 41| } from '../../db/repo';
 42| import { currentLocale } from '../../i18n';
 43| import { microsTitleKey, shouldStackHoyCards } from '../../lib/hoyLayout';
 44| import { currentCoachMessage, dismissCoachMessage, tipOfDay, type LiveMessage } from '../../lib/coachMessages';
 45| import { addDays, dateParam, daysBetween, todayKey } from '../../lib/dates';
 46| import { HABITS_KV, sanitizeHabits, toggleHabit, type Habit, type HabitsState } from '../../lib/habits';
 47| import type { Fast } from '../../lib/fasting';
 48| import { sanitizeGoals } from '../../lib/validate';
 49| import { weightTrend } from '../../lib/trend';
 50| import { estimateExpenditure, reviewDue, reviewWindow, sanitizeReviewDay, sanitizeReviewState } from '../../lib/weeklyReview';
 51| import { formatDateLong, formatNumber } from '../../lib/format';
 52| import { useDayChange } from '../../lib/dayChange';
 53| import { useForeground } from '../../lib/foreground';
 54| import { useReducedMotion } from '../../lib/motion';
 55| import { sumTotals } from '../../lib/nutrition';
 56| import { shouldShowWeightRow } from '../../lib/weighFrequency';
 57| import { suggestedMeal } from '../../lib/meals';
 58| import { mealSlotAt } from '../../lib/mealSlots';
 59| import { mealFoods, type GuideDay } from '../../lib/guideExample';
 60| import { retoMealFor, retoToday } from '../../lib/retoTipSource';
 61| import { RetoDayCard } from '../../components/RetoDayCard';
 62| import { foodArtFor } from '../../lib/foodArt';
 63| import { remainingToday, suggestFoods } from '../../lib/suggest';
 64| import { LOCAL_FOODS } from '../../data/foods-latam';
 65| import { localFoodGroup } from '../../data/foodGroups';
 66| import { computeProtectedStreak, milestoneToCelebrate, sanitizeCelebrated, type Streak } from '../../lib/streak';
 67| import { MEAL_TYPES, type LogEntry, type MealType } from '../../lib/types';
 68| import { displayWeight, weightUnit } from '../../lib/units';
 69| import { useAdvanced, useApp } from '../../store/app';
 70| import { DENSITY, font, radius, spacing, typeSize, useColors, useIsLight } from '../../theme';
 71| 
 72| export default function TodayScreen() {
 73|   const { t } = useTranslation();
 74|   const c = useColors();
 75|   const light = useIsLight();
 76|   const { width, fontScale } = useWindowDimensions();
 77|   // The Agua card carries the glass photo of the premium V1 treatment, 115 wide: it needs its own row on every phone, so the two cards
 78|   // also stack below 600 (the 320 / large-text rule of shouldStackHoyCards stays); side by side only on tablets.
 79|   const stackCards = shouldStackHoyCards(width, fontScale) || width < 600;
 80|   const locale = currentLocale();
 81|   const goals = useApp((s) => s.goals);
 82|   const profile = useApp((s) => s.profile);
 83|   const celebrations = useApp((s) => s.celebrations);
 84|   const dataVersion = useApp((s) => s.dataVersion);
 85|   const advanced = useAdvanced();
 86|   const touchData = useApp((s) => s.touchData);
 87|   const proteinSplit = useApp((s) => s.proteinSplit);
 88|   const showCoachTip = useApp((s) => s.showCoachTip);
 89|   const hideNumbers = useApp((s) => s.hideNumbers);
 90|   const weighFrequency = useApp((s) => s.weighFrequency);
 91|   /** A message the coach sent from his panel (none while the server part is off). */
 92|   const [coachMessage, setCoachMessage] = useState<LiveMessage | null>(null);
 93|   const reducedMotion = useReducedMotion();
 94|   const params = useLocalSearchParams<{ date?: string }>();
 95|   const requestedDate = dateParam(params.date);
 96| 
 97|   const [date, setDate] = useState(requestedDate);
 98|   const [entries, setEntries] = useState<LogEntry[]>([]);
 99|   const [water, setWaterState] = useState(0);
100|   const [weight, setWeight] = useState<WeightRow | null>(null);
101|   const [streak, setStreak] = useState<Streak | null>(null);
102|   // G1: «Ver detalle del día» scrolls to the detail section.
103|   const scrollRef = useRef<ScrollView>(null);
104|   const detailY = useRef(0);
105|   const [ringView, setRingView] = useState<'kcal' | 'macros'>('kcal');
106|   /** The user said this day's log is complete (phase 6; used by the weekly summary). */
107|   const [complete, setComplete] = useState(false);
108|   /** Photos saved to log later (improvement 28), on any day. */
109|   const [pendingPhotos, setPendingPhotos] = useState(0);
110|   /** The fast running now (Avanzado). */
111|   const [fast, setFast] = useState<Fast | null>(null);
112|   /** The weekly review (Avanzado): ready this week, paused, or its day; `known` once read (it is read after the diary). */
113|   const [review, setReview] = useState({ due: false, paused: false, day: 1, ready: false, known: false });
114|   /** The diary of the day was read at least once (until then, placeholders of the same size). */
115|   const [loaded, setLoaded] = useState(false);
116|   /** Reading the diary failed: say so, keep what is on screen and offer to try again. */
117|   const [loadError, setLoadError] = useState(false);
118|   /** Streak milestone reached just now: its message stays until closed; the confetti plays once. */
119|   const [celebration, setCelebration] = useState<{ days: number; confetti: boolean } | null>(null);
120|   /** Exercise sets logged on the day (card «Movimiento»). */
121|   const [workoutSets, setWorkoutSets] = useState(0);
122|   /** The daily habits (card «Plan de hoy»); null until read. */
123|   const [habits, setHabits] = useState<HabitsState | null>(null);
124|   const [habitsError, setHabitsError] = useState(false);
125|   /** L2-23: the running challenge's day today (null: none). Read after the diary, so it never holds it up nor fails it. */
126|   const [reto, setReto] = useState<{ day: number; content: GuideDay } | null>(null);
127| 
128|   const today = todayKey();
129|   const age = daysBetween(date, today);
130|   const showWeightRow = shouldShowWeightRow(weighFrequency, weight?.date ?? null, today);
131| 
132|   const reload = useCallback(async () => {
133|     // GPT-090: the day's diary first. The weekly review's figures (two weeks of totals and the weights, in Avanzado) are read
134|     // after it is on screen, so they never hold up today's entries. The review row is always there in Avanzado (its text
135|     // changes, its place does not): no layout jump. The streak stays in the first read: it sits above the entries (the day
136|     // header), and adding it later would push them down.
137|     let diaryShown = false;
138|     let current: Streak | null = null;
139|     try {
140|       current = await loadDiary();
141|       diaryShown = true;
142|       setLoadError(false);
143|     } catch {
144|       setLoadError(true);
145|     } finally {
146|       setLoaded(true);
147|     }
148|     if (!diaryShown) return;
149|     currentCoachMessage(currentLocale(), FEATURES.coachMessages).then(setCoachMessage, () => setCoachMessage(null));
150|     // What is not the diary must not mark it as failed: on error the review keeps its last figures and stops «loading».
151|     await Promise.all([
152|       loadReview().catch(() => setReview((r) => ({ ...r, known: true }))),
153|       celebrateStreak().catch(() => undefined),
154|       retoToday(new Date()).then((r) => setReto(r ? { day: r.day, content: r.content } : null), () => setReto(null)),
155|     ]);
156| 
157|     async function loadDiary() {
158|       const now = todayKey();
159|       const [e, w, lw, loggedDays, done, pending, activeFast, sets, rawHabits] = await Promise.all([
160|         getEntriesForDate(date),
161|         getWater(date),
162|         latestWeight(),
163|         listLoggedDays(now),
164|         getDayComplete(date),
165|         listPendingPhotoRows(),
166|         getActiveFast(),
167|         // The two cards of the design that are not part of the diary must not stop the screen if they fail.
168|         listWorkoutSetsForDate(date).catch(() => []),
169|         kvGet<unknown>(HABITS_KV).then(
170|           (raw) => ({ ok: true as const, raw }),
171|           () => ({ ok: false as const, raw: null }),
172|         ),
173|       ]);
174|       setEntries(e);
175|       setComplete(done === true);
176|       setWaterState(w);
177|       setWeight(lw);
178|       setWorkoutSets(sets.length);
179|       setHabitsError(!rawHabits.ok);
180|       setHabits(sanitizeHabits(rawHabits.raw));
181|       setPendingPhotos(pending.length);
182|       setFast(activeFast);
183|       const streakNow = computeProtectedStreak(loggedDays, now);
184|       setStreak(streakNow);
185|       return streakNow;
186|     }
187| 
188|     async function loadReview() {
189|       const now = todayKey();
190|       const [rawReview, rawReviewDay] = await Promise.all([kvGet<unknown>('weeklyReview'), kvGet<unknown>('weeklyReviewDay')]);
191|       const reviewState = sanitizeReviewState(rawReview, sanitizeGoals);
192|       const reviewDay = sanitizeReviewDay(rawReviewDay);
193|       // Avanzado only: is there enough data (2 weeks) for the review?
194|       let ready = false;
195|       if (useApp.getState().mode === 'advanced') {
196|         const win = reviewWindow(now);
197|         const [totals, complete, weights] = await Promise.all([getDailyTotals(win.from, win.to), listCompleteDays(win.from, win.to), listWeights()]);
198|         ready = estimateExpenditure({ today: now, intake: totals, completeDays: complete, trend: weightTrend(weights) }).ok;
199|       }
200|       setReview({ due: ready && reviewDue(reviewState, now, reviewDay), paused: reviewState.paused, day: reviewDay, ready, known: true });
201|     }
202| 
203|     async function celebrateStreak() {
204|       const shown = current;
205|       if (!shown) return;
206|       // Each milestone of a streak is celebrated once: it is written down before being shown.
207|       const reached = milestoneToCelebrate(shown, sanitizeCelebrated(await kvGet<unknown>('streakCelebrated')));
208|       if (reached !== null && shown.start) {
209|         await kvSet('streakCelebrated', { start: shown.start, days: reached });
210|         setCelebration({ days: reached, confetti: true });
211|       }
212|     }
213|   }, [date, setCelebration]);
214| 
215|   // A copied or saved meal was added (or undone) while this screen is open: show it.
216|   const reloadRef = useRef(reload);
217|   useEffect(() => {
218|     reloadRef.current = reload;
219|   }, [reload]);
220|   useEffect(() => {
221|     if (dataVersion > 0) reloadRef.current();
222|   }, [dataVersion]);
223| 
224|   // True while the user is looking at "today": after midnight the screen moves to the new day.
225|   // A past day chosen on purpose is kept.
226|   const followToday = useRef(requestedDate === todayKey());
227|   const goTo = (key: string) => {
228|     followToday.current = key === todayKey();
229|     setDate(key);
230|   };
231|   const syncDay = useCallback(() => {
232|     const now = todayKey();
233|     setDate((d) => (followToday.current || d > now ? now : d));
234|   }, []);
235| 
236|   // Saving can return to an already-mounted Today screen. Follow the route's day in both that
237|   // case and a fresh mount, so the new entries and their undo offer are visible together.
238|   useEffect(() => {
239|     const next = dateParam(params.date);
240|     let active = true;
241|     queueMicrotask(() => {
242|       if (!active) return;
243|       followToday.current = next === todayKey();
244|       setDate(next);
245|     });
246|     return () => {
247|       active = false;
248|     };
249|   }, [params.date]);
250| 
251|   useFocusEffect(
252|     useCallback(() => {
253|       syncDay();
254|       reload();
255|     }, [reload, syncDay]),
256|   );
257| 
258|   useForeground(() => {
259|     syncDay();
260|     reload();
261|   });
262| 
263|   // Midnight while the screen is open: move to the new day (only if the user was on "today").
264|   useDayChange(() => {
265|     syncDay();
266|     reload();
267|   });
268| 
269|   // Everything below comes from the diary and the saved goals (the same in Simple and Advanced).
270|   const totals = sumTotals(entries);
271|   const dayGoals = { kcal: goals?.kcal ?? 2000, protein: goals?.protein ?? 0, carbs: goals?.carbs ?? 0, fat: goals?.fat ?? 0 };
272|   const remaining = dayGoals.kcal - totals.kcal;
273|   // The dish on the ideas card: the first idea of the «Comida de aquí» order for what is left today.
274|   const idea = useMemo(() => {
275|     if (age !== 0 || !(remaining > 0)) return null;
276|     const left = remainingToday(dayGoals, entries);
277|     // A Dominican dish first (as on the board); any dish from here when none fits.
278|     const first =
279|       // Point 81: only what fits the time of day (no camarones guisados at 7:30).
280|       suggestFoods(LOCAL_FOODS, left, locale, { limit: 1, sort: 'local', category: 'dominican', meal: mealSlotAt() }).items[0] ??
281|       suggestFoods(LOCAL_FOODS, left, locale, { limit: 1, sort: 'local', meal: mealSlotAt() }).items[0];
282|     if (!first) return null;
283|     const food = LOCAL_FOODS.find((f) => `local:${f.id}` === first.key);
284|     return { name: first.name, key: first.key, kind: foodArtFor({ name: food?.name.es ?? first.name, group: food ? localFoodGroup(food.id, food.category).group : null }) };
285|     // dayGoals is rebuilt each render from goals; its numbers are what matter.
286|     // eslint-disable-next-line react-hooks/exhaustive-deps
287|   }, [age, remaining, entries, locale, goals]);
288|   // «Tu próximo paso»: log the first meal, the next main meal still empty, or mark the day complete.
289|   const nextStep = (() => {
290|     if (age !== 0 || complete) return null;
291|     if (entries.length === 0) return { text: t('diary.nextStepFirst'), onPress: () => openAdd(suggestedMeal()) };
292|     const missing = (['breakfast', 'lunch', 'dinner'] as const).find((m) => !entries.some((e) => e.meal === m));
293|     if (missing) return { text: t('diary.nextStepMeal', { missing: t(`diary.missing.${missing}`) }), onPress: () => openAdd(missing) };
294|     return {
295|       text: t('diary.nextStepMark'),
296|       onPress: () => {
297|         setComplete(true);
298|         setDayComplete(date, true).catch(() => {
299|           setComplete(false);
300|           setLoadError(true);
301|         });
302|       },
303|     };
304|   })();
305| 
306|   const dayLabel = age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(date, locale);
307| 
308|   const openAdd = (meal: MealType) => router.push({ pathname: '/add', params: { meal, date, focus: '1' } });
309| 
310|   const changeWater = async (ml: number) => {
311|     const goalMl = goals?.waterMl ?? 2000;
312|     const crossed = (water < goalMl) !== (ml < goalMl);
313|     const before = water;
314|     setWaterState(ml);
315|     try {
316|       await setWater(date, ml);
317|     } catch {
318|       // Not saved: show the amount that is really stored, and say so.
319|       setWaterState(before);
320|       setLoadError(true);
321|       return;
322|     }
323|     // Say the new total aloud (screen readers don't re-read a number that changed under a button).
324|     AccessibilityInfo.announceForAccessibility(t('editorial.waterAnnounce', { current: formatNumber(ml, locale) }));
325|     // Reaching (or leaving) the water goal changes today's water reminders (src/lib/reminderPlan.ts).
326|     // Only then: a reload on every glass could undo a quick second tap.
327|     if (crossed) touchData();
328|   };
329| 
330|   const label = (h: Habit) => (h.preset ? t(`habits.preset.${h.preset}`) : (h.name ?? ''));
331|   const toggleHabitToday = async (h: Habit) => {
332|     if (!habits) return;
333|     const before = habits;
334|     const next = toggleHabit(habits, h.id, date);
335|     setHabits(next);
336|     try {
337|       await kvSet(HABITS_KV, next);
338|       touchData();
339|     } catch {
340|       setHabits(before);
341|       setLoadError(true);
342|     }
343|   };
344|   const greeting = (() => {
345|     const h = new Date().getHours();
346|     return t(h < 12 ? 'editorial.greetingMorning' : h < 19 ? 'editorial.greetingAfternoon' : 'editorial.greetingEvening');
347|   })();
348| 
349|   const wide = width >= 768;
350|   const dayRow = (icon: IconName, title: string, subtitle: string, onPress: () => void, image?: ImageSourcePropType) => (
351|     <Pressable
352|       onPress={onPress}
353|       accessibilityRole="button"
354|       accessibilityLabel={`${title}. ${subtitle}`}
355|       style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, paddingVertical: spacing.sm, opacity: pressed ? 0.7 : 1 })}
356|     >
357|       <LeadCell image={image}>
358|         <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
359|           <Ionicons name={icon} size={22} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
360|         </View>
361|       </LeadCell>
362|       <View style={{ flex: 1, gap: 2 }}>
363|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
364|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{subtitle}</Text>
365|       </View>
366|       <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
367|     </Pressable>
368|   );
369| 
370|   // Summary, logging and water first; ideas, meals and the rest of the day after (side by side on
371|   // tablets and computers, one under the other on phones).
372|   const tuDia = loaded ? (
373|     <TuDiaCard
374|       totals={totals}
375|       goals={dayGoals}
376|       empty={entries.length === 0}
377|       view={ringView}
378|       onToggleView={() => setRingView((v) => (v === 'kcal' ? 'macros' : 'kcal'))}
379|       onEditGoal={() => router.push('/goals')}
380|       hideNumbers={hideNumbers}
381|       mealsLogged={MEAL_TYPES.filter((m) => entries.some((e) => e.meal === m)).length}
382|       g1={HOY_G1}
383|       onDetail={() => scrollRef.current?.scrollTo({ y: Math.max(0, detailY.current - 12), animated: !reducedMotion })}
384|     />
385|   ) : (
386|     <View accessibilityLabel={t('common.loading')} style={{ height: 380, borderRadius: radius.xl, backgroundColor: c.surfaceAlt }} />
387|   );
388| 
389|   const first = (
390|     <>
391|       {/* G1 shows the summary card at the top of the screen (HoyG1Top), not here. */}
392|       {!HOY_G1 && tuDia}
393| 
394|       {/* A message from the coach only when there is a real one (board 1, third view). */}
395|       {age === 0 && coachMessage && (
396|         <CoachMessageCard
397|           message={coachMessage}
398|           onClose={() => {
399|             dismissCoachMessage(coachMessage.id);
400|             setCoachMessage(null);
401|           }}
402|         />
403|       )}
404| 
405|     </>
406|   );
407|   const second = (
408|     <>
409|       <View style={{ gap: spacing.md }}>
410|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md }}>
411|           <Text accessibilityRole="header" style={{ color: c.text, fontSize: typeSize('title'), fontWeight: '600', letterSpacing: -0.3 }}>
412|             {t('diary.yourMeals')}
413|           </Text>
414|           <Pressable
415|             onPress={() => router.push({ pathname: '/saved-meals', params: { meal: suggestedMeal(), date } })}
416|             accessibilityRole="button"
417|             style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
418|           >
419|             <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '600' }}>{t('add.savedMeals')}</Text>
420|           </Pressable>
421|         </View>
422| 
423|         {/* Ideas only for today and while there are calories left: never to eat past the goal. */}
424|         {age === 0 && remaining > 0 && <WhatToEatCard idea={idea} onPress={() => router.push({ pathname: '/what-to-eat', params: { date } })} />}
425| 
426|         <Card style={{ paddingVertical: spacing.xs }}>
427|           {MEAL_TYPES.map((meal, i) => (
428|             <MealRow
429|               key={meal}
430|               meal={meal}
431|               first={i === 0}
432|               entries={entries.filter((e) => e.meal === meal)}
433|               onOpen={() => router.push({ pathname: '/meal', params: { meal, date } })}
434|               onAdd={() => openAdd(meal)}
435|               proteinTarget={advanced && proteinSplit && !hideNumbers ? proteinSplit[meal] : undefined}
436|               hideNumbers={hideNumbers}
437|             />
438|           ))}
439|         </Card>
440|       </View>
441| 
442|       {/* L2-23: under the diary (it appears after the diary is read, so nothing above it moves). Today only. */}
443|       {age === 0 && reto && (() => {
444|         const meal = retoMealFor(reto.content, mealSlotAt());
445|         let foods: string[] = [];
446|         try {
447|           foods = meal ? mealFoods(meal, locale).map((f) => f.name) : [];
448|         } catch {
449|           foods = [];
450|         }
451|         return (
452|           <RetoDayCard
453|             day={reto.day}
454|             mealLabel={meal ? t(`meals.${meal.meal}`) : null}
455|             foods={foods}
456|             onOpen={() => router.push({ pathname: '/guide', params: { day: String(reto.day) } })}
457|           />
458|         );
459|       })()}
460| 
461|       {nextStep && <NextStepCard text={nextStep.text} onPress={nextStep.onPress} />}
462| 
463|       {/* The coach's message of the day, from the 200 reserve messages, when he didn't send one. */}
464|       {age === 0 && !coachMessage && showCoachTip && <CoachTipCard text={tipOfDay(today)[locale]} />}
465| 
466|       {advanced && entries.length > 0 && <MicrosCard entries={entries} title={t(microsTitleKey(age), { day: dayLabel })} />}
467| 
468|       {advanced && age === 0 && <AdvancedTools fast={fast} proteinSplit={proteinSplit} review={review} />}
469| 
470|       <View style={{ gap: spacing.md }}>
471|         <SectionTitle>{t('diary.yourDay')}</SectionTitle>
472|         <Card leadCell style={{ paddingVertical: spacing.xs }}>
473|           {pendingPhotos > 0 && (
474|             <>
475|               {dayRow('images-outline', t('pending.todayCard', { count: pendingPhotos }), t('pending.todayCardHint'), () => router.push('/pending-photos'))}
476|               <Divider />
477|             </>
478|           )}
479|           <SwitchRow
480|             icon="checkmark-done-outline"
481|             image={HIGGSFIELD_ICONS.termineDia}
482|             title={t('diary.dayComplete')}
483|             subtitle={t('diary.dayCompleteHint')}
484|             value={complete}
485|             onValueChange={(on) => {
486|               setComplete(on);
487|               setDayComplete(date, on).catch(() => {
488|                 setComplete(!on);
489|                 setLoadError(true);
490|               });
491|             }}
492|           />
493|           {(entries.length > 0 || showWeightRow) && <Divider />}
494|           {entries.length > 0 && (
495|             <>
496|               {dayRow('share-social-outline', t('share.cta'), t('share.ctaHint'), () => router.push({ pathname: '/share', params: { date } }))}
497|               {showWeightRow && <Divider />}
498|             </>
499|           )}
500|           {/* Settings → «¿Cada cuánto quieres pesarte?»: never, or only when the last weigh-in is a week old. */}
501|           {showWeightRow &&
502|             dayRow(
503|               'scale-outline',
504|               t('diary.weightCard'),
505|               weight && profile
506|                 ? t('diary.lastWeight', { value: `${formatNumber(displayWeight(weight.kg, profile.units), locale, 1)} ${weightUnit(profile.units)}` })
507|                 : t('diary.logWeight'),
508|               () => router.push('/weight'),
509|               HIGGSFIELD_ICONS.pesoHoy,
510|             )}
511|           {/* A discreet way into Suplementos on today's page (audit point 43): the last row of «Tu día». */}
512|           {age === 0 && (
513|             <>
514|               <Divider />
515|               {dayRow('medkit-outline', t('supplements.title'), t('supplements.entryHint'), () => router.push('/supplements'), HIGGSFIELD_OBJECTS.supplements)}
516|             </>
517|           )}
518|         </Card>
519|       </View>
520| 
521|       <AdBanner />
522|     </>
523|   );
524| 
525|   return (
526|     <View style={{ flex: 1 }}>
527|       <EdScreen dense scrollRef={scrollRef} contentStyle={[wide ? { maxWidth: 1200 } : null, light || HOY_G1 ? { paddingTop: 0 } : null]}>
528|         {HOY_G1 ? (
529|           <>
530|             <HoyG1Top
531|               dayLabel={dayLabel}
532|               right={
533|                 !light ? <HeroButton icon="notifications-outline" label={t('editorial.openReminders')} onPress={() => router.push('/reminders')} /> : undefined
534|               }
535|               onPrev={() => goTo(addDays(date, -1))}
536|               onNext={() => goTo(addDays(date, 1))}
537|               nextDisabled={date >= today}
538|             >
539|               {tuDia}
540|             </HoyG1Top>
541|             <View style={{ paddingHorizontal: ED.inset }}>
542|               {age <= 1 ? <Text style={{ color: c.text, fontSize: font.body }}>{age === 0 ? greeting : formatDateLong(date, locale)}</Text> : null}
543|             </View>
544|           </>
545|         ) : light ? (
546|           <HoyHeroLight title={dayLabel} subtitle={age === 0 ? t('editorial.daySubtitle') : formatDateLong(date, locale)} />
547|         ) : (
548|           <>
549|             <EdBrand
550|               right={
551|                 <View style={{ flexDirection: 'row' }}>
552|                   <EdIconButton icon="notifications-outline" image={TANDA3_OBJECTS.inv05.row} label={t('editorial.openReminders')} onPress={() => router.push('/reminders')} />
553|                 </View>
554|               }
555|             />
556|             <EdTitle title={dayLabel} subtitle={age === 0 ? greeting : formatDateLong(date, locale)} />
557|           </>
558|         )}
559| 
560|         {loadError && (
561|           <View style={{ paddingHorizontal: ED.margin }}>
562|             <ErrorNote text={t('diary.loadError')} retryLabel={t('common.retry')} onRetry={reload} />
563|           </View>
564|         )}
565| 
566|         {/* Any past day is free (approved structure, audit §7.2: the diary is the person's own data). */}
567|           <>
568|             {/* The approved design (26 Nov 2026): movement + water, the meal of the day, nutrition and the plan. */}
569|             <View style={{ paddingHorizontal: ED.margin, gap: DENSITY.item + 2 }}>
570|               {light ? (
571|                 // The approved light design: water and movement side by side under the hero photo.
572|                 <View style={{ flexDirection: stackCards ? 'column' : 'row', gap: ED.gap, alignItems: 'stretch' }}>
573|                   <WaterCard ml={water} goalMl={goals?.waterMl ?? 2000} onChange={changeWater} stacked={stackCards} />
574|                   <MovementCard sets={workoutSets} onOpen={() => router.push('/workout')} stacked={stackCards} isToday={age === 0} />
575|                 </View>
576|               ) : (
577|                 <View style={{ flexDirection: stackCards ? 'column' : 'row', gap: ED.gap, alignItems: 'stretch' }}>
578|                   <MoveRoutineCard onPress={() => router.push('/workout')} />
579|                   <View style={{ flex: stackCards ? undefined : 1, gap: ED.gap }}>
580|                     <WaterCard ml={water} goalMl={goals?.waterMl ?? 2000} onChange={changeWater} stacked={stackCards} />
581|                     <MovementCard sets={workoutSets} onOpen={() => router.push('/workout')} stacked={stackCards} />
582|                   </View>
583|                 </View>
584|               )}
585|               {/* Point 85: the meals are no longer listed three times. «Nutrición» is the overview of the four meals (Meriendas
586|                   included) and «Tus comidas» below is the one list of foods; the «Comida» photo card, a third copy of the latest
587|                   meal, is gone. */}
588|               {light && !HOY_G1 && !hideNumbers && <BalanceCard totals={totals} goals={dayGoals} />}
589|               <NutritionCard
590|                 entries={entries}
591|                 hideNumbers={hideNumbers}
592|                 onMeal={(meal, logged) => (logged ? router.push({ pathname: '/meal', params: { meal, date } }) : openAdd(meal))}
593|               />
594|               <TodayPlanCard state={habits} date={date} error={habitsError} onToggle={toggleHabitToday} onOpenHabits={() => router.push('/habits')} label={label} isToday={age === 0} />
595|             </View>
596| 
597|             {/* What the app already did on this screen, kept below the design: summary, ideas, meals and the day's tools. */}
598|             <View onLayout={(e) => (detailY.current = e.nativeEvent.layout.y)} style={{ paddingHorizontal: ED.margin, paddingTop: DENSITY.section - DENSITY.item, gap: DENSITY.section }}>
599|               <EdSectionTitle>
600|                 {t('editorial.detailTitle')}
601|               </EdSectionTitle>
602|               <DayHeader
603|                 bare={HOY_G1}
604|                 title={dayLabel}
605|                 dateLabel={age <= 1 ? formatDateLong(date, locale) : ''}
606|                 aside={
607|                   age === 0 && streak ? (
608|                     <StreakLine streak={streak} align="flex-start" onPress={() => router.push('/consistency')} hint={t('consistency.openHint')} />
609|                   ) : undefined
610|                 }
611|                 onPrev={() => goTo(addDays(date, -1))}
612|                 onNext={() => goTo(addDays(date, 1))}
613|                 nextDisabled={date >= today}
614|               />
615|               {age === 0 && celebration && <MilestoneCard days={celebration.days} onClose={() => setCelebration(null)} />}
616|               {wide ? (
617|                 <View style={{ flexDirection: 'row', gap: DENSITY.section, alignItems: 'flex-start' }}>
618|                   <View style={{ flex: 1, gap: DENSITY.section }}>{first}</View>
619|                   <View style={{ flex: 1, gap: DENSITY.section }}>{second}</View>
620|                 </View>
621|               ) : (
622|                 <>
623|                   {first}
624|                   {second}
625|                 </>
626|               )}
627|             </View>
628|           </>
629|       </EdScreen>
630|       <UndoBar />
631|       {age === 0 && celebration?.confetti && celebrations && !reducedMotion && (
632|         <Confetti key={celebration.days} onDone={() => setCelebration((c) => c && { ...c, confetti: false })} />
633|       )}
634|     </View>
635|   );
636| }
```

### FILE: src/app/consistency.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { Stack, useFocusEffect } from 'expo-router';
  3| import { useCallback, useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Platform, Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { LeafArt } from '../components/LeafArt';
  9| import { BADGE_PHOTOS } from '../components/higgsfieldFotos';
 10| import { HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../components/approvedObjects';
 11| import { Card, DecorImage, ErrorNote, Loading, PageHeader, Screen, SectionTitle, Small, SwitchRow, type IconName } from '../components/ui';
 12| import { getDailyTotals, getWaterRange, listCompleteDays, listLoggedDays } from '../db/repo';
 13| import { type Badge, computeBadges, longestRun, visibleBadges, waterGoalDays } from '../lib/consistency';
 14| import { todayKey } from '../lib/dates';
 15| import { loadKeepingData } from '../lib/loadGuard';
 16| import { formatDayMonth, formatFixed, formatWeekdayShort } from '../lib/format';
 17| import { currentLocale } from '../i18n';
 18| import { buildDays, periodStats, rollingPeriods, type DayData, type PeriodStats } from '../lib/periods';
 19| import { computeProtectedStreak, type Streak } from '../lib/streak';
 20| import { useApp } from '../store/app';
 21| import { font, isWide, radius, spacing, titleType, typeSize, useColors, useScheme } from '../theme';
 22| import { ScreenImage } from '../components/ScreenImage';
 23| 
 24| /**
 25|  * «Tu constancia»: habits seen in the user's own data (days logged, complete, with the water goal
 26|  * and with the protein goal) and badges for keeping them up. It replaces, as a proposal, the
 27|  * "score of the day": no number is invented to grade a day. Nothing rewards eating more or less.
 28|  */
 29| 
 30| const FIRST_DAY = '0000-01-01';
 31| 
 32| /** Badge not earned yet: faded; on the web also grayscale (native has no filter, the opacity alone carries it). */
 33| const notEarned = (dark: boolean) => ({
 34|   // A half-faded photo nearly disappears into the card (audit E12; phone tests 30 Nov: still washed out in light at 0.5 and 0.65).
 35|   opacity: 0.8,
 36|   ...(Platform.OS === 'web' ? ({ filter: `grayscale(${dark ? 0.6 : 0.85})` } as object) : null),
 37| });
 38| 
 39| type Data = { streak: Streak; best: number; week: PeriodStats; days: DayData[]; badges: Badge[] };
 40| 
 41| export default function ConsistencyScreen() {
 42|   const { t } = useTranslation();
 43|   const c = useColors();
 44|   const { width } = useWindowDimensions();
 45|   const locale = currentLocale();
 46|   const goals = useApp((s) => s.goals);
 47|   const [showDefinitions, setShowDefinitions] = useState(false);
 48|   const showBadges = useApp((s) => s.showBadges);
 49|   const setShowBadges = useApp((s) => s.setShowBadges);
 50|   const [data, setData] = useState<Data | null>(null);
 51| 
 52|   /** Reading the days failed: say so, keep what is on screen and offer to try again. */
 53|   const [loadError, setLoadError] = useState(false);
 54|   const focused = useRef(false);
 55|   const load = useCallback(() => {
 56|     if (!goals) return;
 57|     const today = todayKey();
 58|     const { from, to } = rollingPeriods(today, 7).current;
 59|     void loadKeepingData(
 60|       () => Promise.all([listLoggedDays(today), listCompleteDays(FIRST_DAY, today), getWaterRange(FIRST_DAY, today), getDailyTotals(from, to)]),
 61|       ([logged, complete, water, totals]) => {
 62|         const days = buildDays(from, to, totals, water, complete);
 63|         const week = periodStats(days, goals, []);
 64|         const badges = computeBadges({ loggedDays: logged, completeDays: complete, waterDays: waterGoalDays(water, goals.waterMl), today });
 65|         setData({ streak: computeProtectedStreak(logged, today), best: longestRun(logged), week, days, badges });
 66|       },
 67|       setLoadError,
 68|       () => focused.current,
 69|     );
 70|   }, [goals]);
 71| 
 72|   useFocusEffect(
 73|     useCallback(() => {
 74|       focused.current = true;
 75|       load();
 76|       return () => {
 77|         focused.current = false;
 78|       };
 79|     }, [load]),
 80|   );
 81| 
 82|   if (!data) {
 83|     return loadError ? (
 84|       <Screen>
 85|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
 86|       </Screen>
 87|     ) : (
 88|       <Loading />
 89|     );
 90|   }
 91|   const { streak, best, week } = data;
 92|   const shown = visibleBadges(data.badges);
 93|   const earned = data.badges.filter((b) => b.earned).length;
 94| 
 95|   return (
 96|     <Screen>
 97|       <Stack.Screen options={{ title: '' }} />
 98|       <PageHeader title={t('consistency.title')} subtitle={t('consistency.subtitle')} />
 99|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
100| 
101|       {/* The current logging streak. */}
102|       <View
103|         accessible
104|         accessibilityLabel={
105|           streak.days > 0
106|             ? `${t('consistency.streak', { count: streak.days })}. ${t('consistency.best', { count: Math.max(best, streak.days) })}`
107|             : best > 0
108|               ? t('consistency.restart')
109|               : t('consistency.firstLog')
110|         }
111|         style={{ backgroundColor: c.inverse, borderRadius: radius.xl, padding: spacing.xl - 2, gap: spacing.xs, overflow: 'hidden' }}
112|       >
113|         {/* The board's sprig of leaves, as decoration at the right. */}
114|         <View style={{ position: 'absolute', right: spacing.md, top: spacing.md, bottom: spacing.md, justifyContent: 'center' }}>
115|           <LeafArt width={92} height={124} color={c.onInverseMuted} strokeWidth={2.4} />
116|         </View>
117|         {streak.days > 0 ? (
118|           <>
119|             <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
120|               <Ionicons name="flame" size={44} color={c.onInverse} accessibilityElementsHidden importantForAccessibility="no" />
121|               <Text style={{ color: c.onInverse, fontSize: titleType('display', isWide(width)).fontSize, fontWeight: '700', letterSpacing: -1, fontVariant: ['tabular-nums'] }}>{streak.days}</Text>
122|             </View>
123|             <Text style={{ color: c.onInverse, fontSize: font.large, fontWeight: '600' }}>{t('consistency.streakLabel', { count: streak.days })}</Text>
124|             <Text style={{ color: c.onInverseMuted, fontSize: typeSize('label') }}>
125|               {streak.loggedToday ? t('consistency.best', { count: Math.max(best, streak.days) }) : t('consistency.keepGoing')}
126|             </Text>
127|           </>
128|         ) : (
129|           // Never logged: the first one can be today. After a pause: pick it up, without guilt.
130|           <Text style={{ color: c.onInverse, fontSize: font.large, fontWeight: '600', paddingRight: 96 }}>{best > 0 ? t('consistency.restart') : t('consistency.firstLog')}</Text>
131|         )}
132|       </View>
133| 
134|       <Card style={{ gap: spacing.xs }}>
135|         <SectionTitle right={<Small>{`${formatDayMonth(week.from, locale)} – ${formatDayMonth(week.to, locale)}`}</Small>}>{t('consistency.lastDays')}</SectionTitle>
136|         {/* The same 7 days as the counters below: logged and complete, logged, or nothing. */}
137|         <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md }}>
138|           {data.days.map((d) => (
139|             <DayDot key={d.date} day={d} locale={locale} />
140|           ))}
141|         </View>
142|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: 4, paddingBottom: spacing.sm }}>
143|           <Legend kind="complete" label={t('consistency.legend.complete')} />
144|           <Legend kind="logged" label={t('consistency.legend.logged')} />
145|           <Legend kind="none" label={t('consistency.legend.none')} />
146|         </View>
147|         <Habit icon="create-outline" image={TANDA3_OBJECTS.inv16.row} title={t('consistency.habit.logged')} value={t('consistency.of', { n: week.logged, total: week.days })} />
148|         <Habit
149|           icon="checkmark-done-outline"
150|           image={TANDA3_OBJECTS.inv20.row}
151|           title={t('consistency.habit.complete')}
152|           hint={t('consistency.habit.completeHint')}
153|           value={t('consistency.of', { n: week.complete, total: week.days })}
154|         />
155|         <Habit
156|           icon="water-outline"
157|           image={TANDA3_OBJECTS.inv21.row}
158|           title={t('consistency.habit.water')}
159|           hint={
160|             week.avgWaterMl !== null
161|               ? t('consistency.habit.waterAvg', { liters: formatFixed(week.avgWaterMl / 1000, locale, 1) })
162|               : t('consistency.habit.waterNone')
163|           }
164|           value={t('consistency.of', { n: week.waterDays, total: week.days })}
165|         />
166|         <Habit
167|           icon="barbell-outline"
168|           image={TANDA3_OBJECTS.inv22.row}
169|           title={t('consistency.habit.protein')}
170|           hint={t('consistency.habit.proteinHint')}
171|           value={t('consistency.of', { n: week.proteinDays, total: week.logged })}
172|           last
173|         />
174|       </Card>
175| 
176|       {/* What each word means, folded: definitions, not scores. */}
177|       <View style={{ borderRadius: radius.xl, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
178|         <Pressable
179|           onPress={() => setShowDefinitions((v) => !v)}
180|           accessibilityRole="button"
181|           accessibilityState={{ expanded: showDefinitions }}
182|           style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingHorizontal: spacing.lg, opacity: pressed ? 0.7 : 1 })}
183|         >
184|           <Ionicons name="help-circle-outline" size={22} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
185|           <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('consistency.definitionsTitle')}</Text>
186|           <Ionicons name={showDefinitions ? 'chevron-up' : 'chevron-down'} size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
187|         </Pressable>
188|         {showDefinitions && (
189|           <View style={{ gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
190|             {(['logged', 'complete', 'streak', 'badges'] as const).map((k) => (
191|               <View key={k} style={{ gap: 2 }}>
192|                 <Text style={{ color: c.text, fontSize: typeSize('label'), fontWeight: '600' }}>{t(`consistency.define.${k}.title`)}</Text>
193|                 <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.45) }}>{t(`consistency.define.${k}.text`)}</Text>
194|               </View>
195|             ))}
196|           </View>
197|         )}
198|       </View>
199| 
200|       <View style={{ gap: spacing.md }}>
201|         <SectionTitle right={<Small>{t('consistency.earned', { count: earned })}</Small>}>{t('consistency.badges')}</SectionTitle>
202|         {showBadges && (
203|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
204|             {shown.map((b) => (
205|               <BadgeCard key={b.id} badge={b} />
206|             ))}
207|           </View>
208|         )}
209|         <Card style={{ paddingVertical: spacing.xs }}>
210|           <SwitchRow icon="ribbon-outline" image={HIGGSFIELD_OBJECTS.wins} title={t('consistency.showBadges')} subtitle={t('consistency.badgesNote')} value={showBadges} onValueChange={setShowBadges} />
211|         </Card>
212|       </View>
213|     </Screen>
214|   );
215| }
216| 
217| function Habit({ icon, image, title, hint, value, last }: { icon: IconName; image?: ImageSourcePropType; title: string; hint?: string; value: string; last?: boolean }) {
218|   const c = useColors();
219|   return (
220|     <View
221|       accessible
222|       accessibilityLabel={`${title}: ${value}`}
223|       style={{
224|         flexDirection: 'row',
225|         alignItems: 'center',
226|         gap: spacing.md,
227|         paddingVertical: spacing.md,
228|         borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
229|         borderBottomColor: c.border,
230|       }}
231|     >
232|       {image ? (
233|         <DecorImage source={image} size={44} />
234|       ) : (
235|         <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
236|           <Ionicons name={icon} size={20} color={c.success} accessibilityElementsHidden importantForAccessibility="no" />
237|         </View>
238|       )}
239|       <View style={{ flex: 1, minWidth: 0 }}>
240|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
241|         {hint ? <Text style={{ color: c.textMuted, fontSize: font.meta }}>{hint}</Text> : null}
242|       </View>
243|       <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{value}</Text>
244|     </View>
245|   );
246| }
247| 
248| function BadgeCard({ badge }: { badge: Badge }) {
249|   const { t } = useTranslation();
250|   const c = useColors();
251|   const dark = useScheme() === 'dark';
252|   const { fontScale } = useWindowDimensions();
253|   const locale = currentLocale();
254|   const title = badge.id.startsWith('streak') ? t('consistency.badge.streak', { count: badge.target }) : t(`consistency.badge.${badge.id}`);
255|   const rule = badge.id.startsWith('streak') ? t('consistency.rule.streak', { count: badge.target }) : t(`consistency.rule.${badge.id}`);
256|   const state =
257|     badge.earned && badge.earnedOn
258|       ? t('consistency.badgeEarnedOn', { date: formatDayMonth(badge.earnedOn, locale) })
259|       : t('consistency.badgeProgress', { n: badge.progress, total: badge.target });
260|   return (
261|     <View
262|       accessible
263|       accessibilityLabel={`${title}. ${rule}. ${state}`}
264|       style={{
265|         flexGrow: 1,
266|         flexBasis: Math.round(150 * (font.body / 16) * Math.max(1, fontScale)),
267|         padding: spacing.lg,
268|         gap: spacing.sm,
269|         borderRadius: radius.xl,
270|         backgroundColor: c.surface,
271|         borderWidth: StyleSheet.hairlineWidth,
272|         borderColor: c.border,
273|       }}
274|     >
275|       {/* Earned: the photograph in full color. Not yet: the same photograph faded and desaturated (the text below says the state). */}
276|       <ScreenImage resizeMethod="resize"
277|         source={BADGE_PHOTOS[badge.id]}
278|         accessible={false}
279|         accessibilityElementsHidden
280|         importantForAccessibility="no"
281|         resizeMode="contain"
282|         style={[{ width: 72, height: 72 }, badge.earned ? null : notEarned(dark)]}
283|       />
284|       <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
285|       <Text style={{ color: c.textMuted, fontSize: font.meta }}>{rule}</Text>
286|       <Text style={{ color: badge.earned ? c.success : c.textMuted, fontSize: font.small, fontWeight: badge.earned ? '600' : '400' }}>{state}</Text>
287|       {!badge.earned && (
288|         <View style={{ height: 6, borderRadius: radius.pill, backgroundColor: c.track, overflow: 'hidden' }}>
289|           <View style={{ width: `${(badge.progress / badge.target) * 100}%`, height: '100%', backgroundColor: c.primary }} />
290|         </View>
291|       )}
292|     </View>
293|   );
294| }
295| 
296| /** One day of the week: its weekday and a circle — filled when complete, outlined when logged. */
297| function DayDot({ day, locale }: { day: DayData; locale: 'es' | 'en' }) {
298|   const { t } = useTranslation();
299|   const c = useColors();
300|   const logged = day.kcal > 0;
301|   const kind = logged && day.complete ? 'complete' : logged ? 'logged' : 'none';
302|   return (
303|     <View
304|       accessible
305|       accessibilityLabel={`${formatWeekdayShort(day.date, locale)} ${formatDayMonth(day.date, locale)}: ${t(`consistency.legend.${kind}`)}`}
306|       style={{ alignItems: 'center', gap: 6, minWidth: 36 }}
307|     >
308|       <Text style={{ color: c.textMuted, fontSize: font.meta, textTransform: 'capitalize' }}>{formatWeekdayShort(day.date, locale)}</Text>
309|       <Mark kind={kind} size={32} />
310|     </View>
311|   );
312| }
313| 
314| function Mark({ kind, size }: { kind: 'complete' | 'logged' | 'none'; size: number }) {
315|   const c = useColors();
316|   return (
317|     <View
318|       style={{
319|         width: size,
320|         height: size,
321|         borderRadius: size / 2,
322|         alignItems: 'center',
323|         justifyContent: 'center',
324|         // Logged days filled in green (as on the board); a complete day has a double check.
325|         backgroundColor: kind === 'none' ? 'transparent' : c.brand,
326|         borderWidth: kind === 'none' ? 2 : 0,
327|         borderColor: c.controlBorder,
328|         borderStyle: kind === 'none' ? 'dashed' : 'solid',
329|       }}
330|     >
331|       {kind !== 'none' && <Ionicons name={kind === 'complete' ? 'checkmark-done' : 'checkmark'} size={Math.round(size * 0.55)} color={c.surface} accessibilityElementsHidden importantForAccessibility="no" />}
332|     </View>
333|   );
334| }
335| 
336| function Legend({ kind, label }: { kind: 'complete' | 'logged' | 'none'; label: string }) {
337|   const c = useColors();
338|   return (
339|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
340|       <Mark kind={kind} size={16} />
341|       <Text style={{ color: c.textMuted, fontSize: font.meta }}>{label}</Text>
342|     </View>
343|   );
344| }
```

### FILE: src/app/fasting.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { Stack, useFocusEffect } from 'expo-router';
  3| import { useCallback, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, StyleSheet, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { ProgressRing } from '../components/charts';
  9| import { HIGGSFIELD_OBJECTS } from '../components/approvedObjects';
 10| import { Button, Card, Chip, ErrorNote, IconButton, LeadCell, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
 11| import { deleteFast, endFast, getActiveFast, kvGet, kvSet, listFasts, previousFastEnd, setFastStart, startFast } from '../db/repo';
 12| import { currentLocale } from '../i18n';
 13| import { todayKey, toDateKey } from '../lib/dates';
 14| import { loadKeepingData, runGuarded } from '../lib/loadGuard';
 15| import {
 16|   clampStart,
 17|   FASTING_HOURS,
 18|   FASTING_NOTICE_VERSION,
 19|   FASTING_PRESETS,
 20|   fastStatus,
 21|   sanitizeFastingHours,
 22|   splitDuration,
 23|   windowLabel,
 24|   type Fast,
 25| } from '../lib/fasting';
 26| import { formatDateLong, formatTime } from '../lib/format';
 27| import { ensurePermission } from '../lib/notifications';
 28| import { useNow } from '../lib/useNow';
 29| import { useApp } from '../store/app';
 30| import { font, radius, spacing, typeSize, useColors } from '../theme';
 31| 
 32| /**
 33|  * «Ayuno» (Avanzado, improvement 11): a timer for the fasting window the person picks (14:10, 16:8,
 34|  * 18:6 or their own hours). It only counts time; the calorie goals don't change. A health notice is
 35|  * shown, and must be accepted, before the first fast. The end of a running fast is a notification
 36|  * (planned with the reminders in src/lib/notifications.ts).
 37|  */
 38| 
 39| const HALF_HOUR = 30 * 60 * 1000;
 40| 
 41| export default function FastingScreen() {
 42|   const { t } = useTranslation();
 43|   const c = useColors();
 44|   const locale = currentLocale();
 45|   const touchData = useApp((s) => s.touchData);
 46|   const [hours, setHours] = useState<number | null>(null);
 47|   const [noticeOk, setNoticeOk] = useState(false);
 48|   const [active, setActive] = useState<Fast | null>(null);
 49|   const [history, setHistory] = useState<Fast[]>([]);
 50|   const [busy, setBusy] = useState(false);
 51|   /** A save failed (database full or unavailable): say so instead of leaving the screen as if it worked. */
 52|   const [saveError, setSaveError] = useState(false);
 53|   const guarded = (task: () => Promise<void>) => runGuarded(task, setSaveError);
 54|   /** «Otras horas» chosen: the − and + buttons stay even when they land on 14, 16 or 18. */
 55|   const [customMode, setCustomMode] = useState(false);
 56| 
 57|   /** Reading the fast failed: say so, keep what is on screen and offer to try again. */
 58|   const [loadError, setLoadError] = useState(false);
 59|   const reload = useCallback(
 60|     () =>
 61|       loadKeepingData(
 62|         () => Promise.all([kvGet<unknown>('fastingHours'), kvGet<unknown>('fastingNotice'), getActiveFast(), listFasts(8)]),
 63|         ([h, notice, a, list]) => {
 64|           const chosen = sanitizeFastingHours(h);
 65|           setHours(chosen);
 66|           setCustomMode(!(FASTING_PRESETS as readonly number[]).includes(chosen));
 67|           setNoticeOk(notice === FASTING_NOTICE_VERSION);
 68|           setActive(a);
 69|           setHistory(list.filter((f) => f.endedAt !== null).slice(0, 7));
 70|         },
 71|         setLoadError,
 72|       ),
 73|     [],
 74|   );
 75|   useFocusEffect(
 76|     useCallback(() => {
 77|       reload();
 78|     }, [reload]),
 79|   );
 80| 
 81|   // The clock moves every 30 seconds while a fast is running (no animation).
 82|   const now = useNow(30000, !!active, active?.startedAt);
 83| 
 84|   if (hours === null) {
 85|     return loadError ? (
 86|       <Screen>
 87|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />
 88|       </Screen>
 89|     ) : (
 90|       <Loading />
 91|     );
 92|   }
 93| 
 94|   const duration = (ms: number) => {
 95|     const { hours: h, minutes: m } = splitDuration(ms);
 96|     return t('fasting.duration', { h, m });
 97|   };
 98|   const clock = (ms: number) => {
 99|     const d = new Date(ms);
100|     const time = formatTime(d.getHours(), d.getMinutes());
101|     const day = toDateKey(d);
102|     return day === todayKey() ? time : t('fasting.dayAndTime', { day: formatDateLong(day, locale), time });
103|   };
104| 
105|   const choose = (h: number) =>
106|     guarded(async () => {
107|       await kvSet('fastingHours', h);
108|       setHours(h);
109|     });
110| 
111|   const acceptNotice = () =>
112|     guarded(async () => {
113|       await kvSet('fastingNotice', FASTING_NOTICE_VERSION);
114|       setNoticeOk(true);
115|     });
116| 
117|   const start = async () => {
118|     if (busy) return;
119|     setBusy(true);
120|     let started = false;
121|     try {
122|       // The fast starts right away, whatever happens with the permission question.
123|       started = await guarded(async () => {
124|         await startFast(hours, Date.now());
125|         await reload();
126|       });
127|     } finally {
128|       setBusy(false);
129|     }
130|     if (!started) return;
131|     // Then the notification at the end: asked once; planned with the reminders once it's answered.
132|     await ensurePermission().catch(() => false);
133|     touchData();
134|   };
135| 
136|   const finish = (fast: Fast) =>
137|     guarded(async () => {
138|       await endFast(fast.id, Date.now());
139|       touchData();
140|       await reload();
141|     });
142| 
143|   const confirmFinish = (fast: Fast) => {
144|     if (fastStatus(fast, Date.now()).reached) {
145|       finish(fast);
146|       return;
147|     }
148|     Alert.alert(t('fasting.endEarlyConfirm'), t('fasting.endEarlyHint'), [
149|       { text: t('common.cancel'), style: 'cancel' },
150|       { text: t('fasting.end'), onPress: () => finish(fast) },
151|     ]);
152|   };
153| 
154|   const moveStart = async (fast: Fast, delta: number) => {
155|     await guarded(async () => {
156|       const next = clampStart(fast.startedAt + delta, Date.now(), await previousFastEnd(fast.startedAt));
157|       if (next === fast.startedAt) return;
158|       await setFastStart(fast.id, next);
159|       touchData();
160|       await reload();
161|     });
162|   };
163| 
164|   const remove = (fast: Fast) =>
165|     Alert.alert(t('fasting.deleteConfirm'), undefined, [
166|       { text: t('common.cancel'), style: 'cancel' },
167|       {
168|         text: t('common.delete'),
169|         style: 'destructive',
170|         onPress: async () => {
171|           await guarded(async () => {
172|             await deleteFast(fast.id);
173|             await reload();
174|           });
175|         },
176|       },
177|     ]);
178| 
179|   const status = active ? fastStatus(active, now) : null;
180| 
181|   return (
182|     <Screen>
183|       <Stack.Screen options={{ title: '' }} />
184|       <PageHeader eyebrow={t('fasting.eyebrow')} title={t('fasting.title')} subtitle={t('fasting.subtitle')} />
185|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />}
186|       {saveError && <ErrorNote text={t('fasting.saveError')} />}
187| 
188|       {!noticeOk && (
189|         <Card style={{ gap: spacing.md, borderWidth: 1, borderColor: c.warning }}>
190|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
191|             <LeadCell image={HIGGSFIELD_OBJECTS.healthNotice}>
192|               <Ionicons name="medkit-outline" size={22} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
193|             </LeadCell>
194|             <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600', flexShrink: 1 }}>
195|               {t('fasting.noticeTitle')}
196|             </Text>
197|           </View>
198|           <Text style={{ color: c.text, fontSize: font.body }}>{t('fasting.notice')}</Text>
199|           <Button title={t('fasting.noticeAccept')} icon="checkmark" onPress={acceptNotice} />
200|         </Card>
201|       )}
202| 
203|       {active && status ? (
204|         <View
205|           accessible
206|           accessibilityLabel={
207|             status.reached
208|               ? t('fasting.reached', { count: active.targetHours })
209|               : `${t('fasting.running')}: ${duration(status.elapsedMs)}. ${t('fasting.remaining', { time: duration(status.remainingMs) })}`
210|           }
211|           style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}
212|         >
213|           <ProgressRing progress={status.progress} size={220} stroke={14} color={status.reached ? c.success : c.primary}>
214|             <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{t('fasting.running')}</Text>
215|             <Text style={{ color: c.text, fontSize: typeSize('numLg'), fontWeight: '700', fontVariant: ['tabular-nums'] }}>
216|               {duration(status.elapsedMs)}
217|             </Text>
218|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{windowLabel(active.targetHours)}</Text>
219|           </ProgressRing>
220|           <Text style={{ color: status.reached ? c.success : c.text, fontSize: font.large, fontWeight: '600', textAlign: 'center' }}>
221|             {status.reached ? t('fasting.reached', { count: active.targetHours }) : t('fasting.remaining', { time: duration(status.remainingMs) })}
222|           </Text>
223|           <Small style={{ textAlign: 'center' }}>
224|             {`${t('fasting.startedAt', { time: clock(active.startedAt) })} · ${t('fasting.endsAt', { time: clock(status.endsAt) })}`}
225|           </Small>
226|         </View>
227|       ) : null}
228| 
229|       {active ? (
230|         <View style={{ gap: spacing.md }}>
231|           <Button title={t('fasting.end')} icon="restaurant-outline" onPress={() => confirmFinish(active)} />
232|           <Card style={{ gap: spacing.sm }}>
233|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('fasting.changeStart')}</Text>
234|             <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
235|               <Button title={t('fasting.earlier')} icon="remove" variant="secondary" small onPress={() => moveStart(active, -HALF_HOUR)} style={{ flexGrow: 1 }} />
236|               <Button title={t('fasting.later')} icon="add" variant="secondary" small onPress={() => moveStart(active, HALF_HOUR)} style={{ flexGrow: 1 }} />
237|             </View>
238|           </Card>
239|         </View>
240|       ) : (
241|         <View style={{ gap: spacing.md }}>
242|           <SectionTitle>{t('fasting.plan')}</SectionTitle>
243|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
244|             {FASTING_PRESETS.map((h) => (
245|               <Chip
246|                 key={h}
247|                 tone="strong"
248|                 label={windowLabel(h)}
249|                 selected={!customMode && hours === h}
250|                 onPress={() => {
251|                   setCustomMode(false);
252|                   choose(h);
253|                 }}
254|               />
255|             ))}
256|             <Chip tone="strong" label={t('fasting.custom')} selected={customMode} onPress={() => setCustomMode(true)} />
257|           </View>
258|           {customMode && (
259|             <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
260|               <IconButton icon="remove-circle-outline" label={t('fasting.lessHours')} onPress={() => choose(Math.max(FASTING_HOURS.min, hours - 1))} disabled={hours <= FASTING_HOURS.min} />
261|               <Text style={{ flex: 1, textAlign: 'center', color: c.text, fontSize: font.large, fontWeight: '600' }}>{windowLabel(hours)}</Text>
262|               <IconButton icon="add-circle-outline" label={t('fasting.moreHours')} onPress={() => choose(Math.min(FASTING_HOURS.max, hours + 1))} disabled={hours >= FASTING_HOURS.max} />
263|             </Card>
264|           )}
265|           <Small>{t('fasting.planHint', { fast: hours, eat: 24 - hours })}</Small>
266|           <Button title={t('fasting.start')} icon="play" onPress={start} loading={busy} disabled={!noticeOk} />
267|           <Small>{noticeOk ? t('fasting.startHint') : t('fasting.acceptFirst')}</Small>
268|         </View>
269|       )}
270| 
271|       <Small>{t('fasting.calories')}</Small>
272| 
273|       <SectionTitle>{t('fasting.history')}</SectionTitle>
274|       {history.length === 0 ? (
275|         <Small>{t('fasting.historyEmpty')}</Small>
276|       ) : (
277|         <Card style={{ paddingVertical: spacing.xs }}>
278|           {history.map((f, i) => {
279|             const s = fastStatus(f, now);
280|             return (
281|               <View
282|                 key={f.id}
283|                 style={{
284|                   flexDirection: 'row',
285|                   alignItems: 'center',
286|                   gap: spacing.md,
287|                   minHeight: 56,
288|                   borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
289|                   borderTopColor: c.border,
290|                 }}
291|               >
292|                 <View
293|                   accessibilityElementsHidden
294|                   importantForAccessibility="no-hide-descendants"
295|                   style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: s.reached ? c.success : c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
296|                 >
297|                   <Ionicons name={s.reached ? 'checkmark' : 'time-outline'} size={20} color={s.reached ? c.onPrimary : c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
298|                 </View>
299|                 <View
300|                   accessible
301|                   accessibilityLabel={`${clock(f.startedAt)}. ${t('fasting.historyItem', { duration: duration(s.elapsedMs), hours: f.targetHours })}`}
302|                   style={{ flex: 1, minWidth: 0 }}
303|                 >
304|                   <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{clock(f.startedAt)}</Text>
305|                   <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('fasting.historyItem', { duration: duration(s.elapsedMs), hours: f.targetHours })}</Text>
306|                 </View>
307|                 <IconButton icon="trash-outline" label={t('fasting.deleteA11y', { time: clock(f.startedAt) })} color={c.textMuted} onPress={() => remove(f)} />
308|               </View>
309|             );
310|           })}
311|         </Card>
312|       )}
313|     </Screen>
314|   );
315| }
```

### FILE: src/app/goals.tsx (commit 280490d6)
```tsx
  1| import { router } from 'expo-router';
  2| import { useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert } from 'react-native';
  5| 
  6| import { Button, Card, Field, Screen, Small } from '../components/ui';
  7| import { currentLocale } from '../i18n';
  8| import { formatNumber } from '../lib/format';
  9| import { calculateGoals, macroPercents, MIN_KCAL } from '../lib/nutrition';
 10| import type { Goals } from '../lib/types';
 11| import { parseDecimal } from '../lib/units';
 12| import { GOAL_LIMITS, goalOutOfRange, handGoalsWarnings } from '../lib/validate';
 13| import { useAdvanced, useApp } from '../store/app';
 14| import { spacing, useColors } from '../theme';
 15| 
 16| type Form = { kcal: string; protein: string; carbs: string; fat: string; water: string };
 17| 
 18| const toForm = (g: Goals): Form => ({
 19|   kcal: String(Math.round(g.kcal)),
 20|   protein: String(Math.round(g.protein)),
 21|   carbs: String(Math.round(g.carbs)),
 22|   fat: String(Math.round(g.fat)),
 23|   water: String(Math.round(g.waterMl / 100) / 10),
 24| });
 25| 
 26| export default function GoalsScreen() {
 27|   const { t } = useTranslation();
 28|   const c = useColors();
 29|   const locale = currentLocale();
 30|   const profile = useApp((s) => s.profile);
 31|   const goals = useApp((s) => s.goals);
 32|   const saveGoals = useApp((s) => s.saveGoals);
 33|   const advanced = useAdvanced();
 34|   const [form, setForm] = useState<Form>(() => toForm(goals ?? { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: true }));
 35|   const [saving, setSaving] = useState(false);
 36| 
 37|   const n = (k: keyof Form) => parseDecimal(form[k]);
 38|   const invalid = (k: keyof Form, min: number, max: number) => {
 39|     const v = n(k);
 40|     return !Number.isFinite(v) || v < min || v > max;
 41|   };
 42|   const L = GOAL_LIMITS;
 43|   const errors = {
 44|     kcal: invalid('kcal', L.kcal.min, L.kcal.max),
 45|     protein: invalid('protein', L.protein.min, L.protein.max),
 46|     carbs: invalid('carbs', L.carbs.min, L.carbs.max),
 47|     fat: invalid('fat', L.fat.min, L.fat.max),
 48|     water: invalid('water', L.waterMl.min / 1000, L.waterMl.max / 1000),
 49|   };
 50|   const valid = !Object.values(errors).some(Boolean);
 51|   const macroKcal = (n('protein') || 0) * 4 + (n('carbs') || 0) * 4 + (n('fat') || 0) * 9;
 52|   // Point 83 (audit C9): warnings, never errors. Without a profile, the lower minimum (women's) is the reference.
 53|   const floor = MIN_KCAL[profile?.sex ?? 'female'];
 54|   const calculatedKcal = profile ? calculateGoals(profile).kcal : null;
 55|   const warnings = valid ? handGoalsWarnings({ kcal: n('kcal'), protein: n('protein'), carbs: n('carbs'), fat: n('fat') }, floor, calculatedKcal) : null;
 56| 
 57|   const set = (k: keyof Form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
 58| 
 59|   const save = async () => {
 60|     if (!valid) return;
 61|     setSaving(true);
 62|     try {
 63|       await saveGoals({ kcal: n('kcal'), protein: n('protein'), carbs: n('carbs'), fat: n('fat'), waterMl: n('water') * 1000, custom: true });
 64|       router.back();
 65|     } finally {
 66|       setSaving(false);
 67|     }
 68|   };
 69| 
 70|   const recalc = async () => {
 71|     if (!profile) return;
 72|     const g = calculateGoals(profile);
 73|     // Goals outside what the app can store and restore are never saved (audit, 3 October 2026).
 74|     if (goalOutOfRange(g)) {
 75|       Alert.alert(t('settings.goalsOutOfRange'));
 76|       return;
 77|     }
 78|     await saveGoals(g);
 79|     setForm(toForm(g));
 80|   };
 81| 
 82|   // The range of each goal (GOAL_LIMITS): what the app can store and restore, not health advice.
 83|   const err = (bad: boolean, range: { min: number; max: number }) =>
 84|     bad ? t('settings.goalRange', { min: formatNumber(range.min, locale), max: formatNumber(range.max, locale) }) : null;
 85| 
 86|   return (
 87|     <Screen>
 88|       <Card style={{ gap: spacing.md }}>
 89|         <Field row label={t('macros.calories')} value={form.kcal} onChangeText={set('kcal')} keyboardType="number-pad" suffix="kcal" error={err(errors.kcal, L.kcal)} />
 90|         <Field row label={t('macros.protein')} value={form.protein} onChangeText={set('protein')} keyboardType="number-pad" suffix="g" error={err(errors.protein, L.protein)} />
 91|         <Field row label={t('macros.carbs')} value={form.carbs} onChangeText={set('carbs')} keyboardType="number-pad" suffix="g" error={err(errors.carbs, L.carbs)} />
 92|         <Field row label={t('macros.fat')} value={form.fat} onChangeText={set('fat')} keyboardType="number-pad" suffix="g" error={err(errors.fat, L.fat)} />
 93|         <Small>{`${t('macros.protein')} + ${t('macros.carbs')} + ${t('macros.fat')} = ${formatNumber(macroKcal, locale)} kcal`}</Small>
 94|         {macroKcal > 0 && (
 95|           <Small>{t('settings.goalsSplit', macroPercents({ kcal: macroKcal, protein: n('protein') || 0, carbs: n('carbs') || 0, fat: n('fat') || 0 }))}</Small>
 96|         )}
 97|         {warnings?.macroKcal != null && (
 98|           <Small style={{ color: c.warningText }}>{t('settings.goalsMacroMismatch', { macroKcal: formatNumber(warnings.macroKcal, locale), kcal: formatNumber(n('kcal'), locale) })}</Small>
 99|         )}
100|         {warnings?.belowFloor && <Small style={{ color: c.warningText }}>{t('settings.goalsBelowFloor', { floor: formatNumber(floor, locale) })}</Small>}
101|         <Field row label={t('macros.water')} value={form.water} onChangeText={set('water')} keyboardType="decimal-pad" suffix="L" error={err(errors.water, { min: L.waterMl.min / 1000, max: L.waterMl.max / 1000 })} />
102|       </Card>
103|       <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} disabled={!valid} />
104|       {profile && <Button title={t('settings.recalc')} variant="secondary" icon="calculator-outline" onPress={recalc} />}
105|       {advanced && <Button title={t('proteinSplit.title')} variant="secondary" icon="barbell-outline" onPress={() => router.push('/protein-split')} />}
106|       <Small>{t('settings.goalsHint')}</Small>
107|       <Small>{t('settings.goalLimitsNote')}</Small>
108|     </Screen>
109|   );
110| }
```

### FILE: src/app/habits.tsx (commit 9770723f)
```tsx
 1| import { Stack } from 'expo-router';
 2| import { useCallback, useEffect, useState } from 'react';
 3| import { useTranslation } from 'react-i18next';
 4| import { Alert, View } from 'react-native';
 5| 
 6| import { TANDA3_OBJECTS } from '../components/approvedObjects';
 7| import { Button, Card, Chip, EmptyState, ErrorNote, Field, IconButton, Loading, PageHeader, Screen, SectionTitle, Small, SwitchRow } from '../components/ui';
 8| import { kvGet, kvSet } from '../db/repo';
 9| import { todayKey } from '../lib/dates';
10| import { loadKeepingData } from '../lib/loadGuard';
11| import { addHabit, HABIT_LIMITS, HABIT_PRESETS, HABITS_KV, isDone, removeHabit, sanitizeHabits, toggleHabit, weekCount, type Habit, type HabitsState } from '../lib/habits';
12| import { useApp } from '../store/app';
13| import { spacing } from '../theme';
14| 
15| const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
16| 
17| /** «Hábitos diarios» (improvement 10): yes/no ticks for today. No points, no penalties. Only on this phone. */
18| export default function HabitsScreen() {
19|   const { t } = useTranslation();
20|   const touchData = useApp((s) => s.touchData);
21|   const [state, setState] = useState<HabitsState | null>(null);
22|   const [text, setText] = useState('');
23|   const today = todayKey();
24| 
25|   /** Reading the habits failed. They are NOT shown as «none»: the next save would write over the real ones. */
26|   const [loadError, setLoadError] = useState(false);
27|   const load = useCallback(() => {
28|     void loadKeepingData(() => kvGet<unknown>(HABITS_KV), (raw) => setState(sanitizeHabits(raw)), setLoadError);
29|   }, []);
30|   useEffect(() => {
31|     load();
32|   }, [load]);
33| 
34|   if (!state) {
35|     return loadError ? (
36|       <Screen>
37|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
38|       </Screen>
39|     ) : (
40|       <Loading />
41|     );
42|   }
43| 
44|   const save = async (next: HabitsState) => {
45|     setState(next);
46|     try {
47|       await kvSet(HABITS_KV, next);
48|       touchData();
49|     } catch (error) {
50|       console.warn('Habits not saved', error);
51|       Alert.alert(t('habits.saveError'));
52|     }
53|   };
54|   const label = (h: Habit) => (h.preset ? t(`habits.preset.${h.preset}`) : (h.name ?? ''));
55|   const full = state.habits.length >= HABIT_LIMITS.habits;
56|   const unused = HABIT_PRESETS.filter((p) => !state.habits.some((h) => h.preset === p));
57| 
58|   return (
59|     <Screen>
60|       <Stack.Screen options={{ title: '' }} />
61|       <PageHeader eyebrow={t('habits.eyebrow')} title={t('habits.title')} subtitle={t('habits.intro')} />
62| 
63|       {state.habits.length === 0 ? (
64|         <EmptyState icon="checkbox-outline" object={TANDA3_OBJECTS.inv52.empty} text={t('habits.empty')} />
65|       ) : (
66|         <Card style={{ paddingVertical: spacing.xs }}>
67|           {state.habits.map((h) => (
68|             <View key={h.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
69|               <View style={{ flex: 1 }}>
70|                 <SwitchRow title={label(h)} subtitle={t('habits.week', { count: weekCount(state, h.id, today) })} value={isDone(state, h.id, today)} onValueChange={() => void save(toggleHabit(state, h.id, today))} />
71|               </View>
72|               <IconButton icon="trash-outline" label={t('habits.removeA11y', { what: label(h) })} onPress={() => Alert.alert(t('habits.removeConfirm'), label(h), [{ text: t('common.cancel'), style: 'cancel' }, { text: t('common.delete'), style: 'destructive', onPress: () => void save(removeHabit(state, h.id)) }])} />
73|             </View>
74|           ))}
75|         </Card>
76|       )}
77| 
78|       {!full && (
79|         <Card style={{ gap: spacing.md }}>
80|           <SectionTitle>{t('habits.addTitle')}</SectionTitle>
81|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
82|             {unused.map((p) => (
83|               <Chip key={p} label={t(`habits.preset.${p}`)} selected={false} onPress={() => void save(addHabit(state, { id: newId(), preset: p }))} />
84|             ))}
85|           </View>
86|           <Field value={text} onChangeText={setText} placeholder={t('habits.ownPlaceholder')} maxLength={HABIT_LIMITS.nameChars} accessibilityLabel={t('habits.ownLabel')} />
87|           <Button title={t('habits.addOwn')} variant="secondary" icon="add" disabled={!text.trim()} onPress={() => { void save(addHabit(state, { id: newId(), name: text.trim() })); setText(''); }} />
88|         </Card>
89|       )}
90|       <Small>{t('habits.privacy')}</Small>
91|     </Screen>
92|   );
93| }
```

### FILE: src/app/index.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, type Href } from 'expo-router';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
  5| import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
  6| 
  7| import { Text } from '../components/typography';
  8| import { Columns } from '../components/ui';
  9| import { areaEntry, type AreaId } from '../lib/navigation';
 10| import { useApp } from '../store/app';
 11| import { CONTENT_MAX_WIDTH, DENSITY, font, radius, useColors } from '../theme';
 12| 
 13| type HomeAction = {
 14|   id: AreaId | 'log';
 15|   icon: keyof typeof Ionicons.glyphMap;
 16|   es: { title: string; body: string };
 17|   en: { title: string; body: string };
 18| };
 19| 
 20| const PRIMARY: HomeAction[] = [
 21|   { id: 'log', icon: 'restaurant-outline', es: { title: 'Registrar comida', body: 'Añade alimentos a tu diario.' }, en: { title: 'Log food', body: 'Add foods to your diary.' } },
 22|   { id: 'movement', icon: 'barbell-outline', es: { title: 'Entrenar', body: 'Ejercicios y rutinas.' }, en: { title: 'Train', body: 'Exercises and routines.' } },
 23|   { id: 'macros', icon: 'calculator-outline', es: { title: 'Macros', body: 'Calcula tus metas de nutrición.' }, en: { title: 'Macros', body: 'Calculate your nutrition targets.' } },
 24| ];
 25| const SECONDARY: HomeAction[] = [
 26|   { id: 'plans', icon: 'map-outline', es: { title: 'Planes', body: 'Explora y abre tus planes.' }, en: { title: 'Plans', body: 'Explore and open your plans.' } },
 27|   { id: 'coach', icon: 'chatbubbles-outline', es: { title: 'Coach', body: 'Mensajes y revisiones.' }, en: { title: 'Coach', body: 'Messages and reviews.' } },
 28|   { id: 'progress', icon: 'trending-up-outline', es: { title: 'Progreso', body: 'Evolución y medidas.' }, en: { title: 'Progress', body: 'Trends and measurements.' } },
 29|   { id: 'settings', icon: 'settings-outline', es: { title: 'Ajustes', body: 'Perfil y preferencias.' }, en: { title: 'Settings', body: 'Profile and preferences.' } },
 30| ];
 31| 
 32| export default function HomeScreen() {
 33|   const c = useColors();
 34|   const insets = useSafeAreaInsets();
 35|   const { width } = useWindowDimensions();
 36|   const { i18n } = useTranslation();
 37|   const hasProfile = useApp((state) => state.profile !== null);
 38|   const spanish = !(i18n.resolvedLanguage ?? i18n.language ?? 'es').toLowerCase().startsWith('en');
 39|   const horizontal = width < 600 ? 16 : 20;
 40|   const compact = width < 600;
 41| 
 42|   const open = (area: HomeAction['id']) => {
 43|     if (area === 'log') {
 44|       router.push(hasProfile ? '/log' : { pathname: '/onboarding', params: { returnTo: '/log' } });
 45|       return;
 46|     }
 47|     router.push(areaEntry(area, hasProfile) as Href);
 48|   };
 49| 
 50|   const actionRow = (action: HomeAction, secondary: boolean) => {
 51|     const copy = spanish ? action.es : action.en;
 52|     return (
 53|       <Pressable
 54|         key={action.id}
 55|         onPress={() => open(action.id)}
 56|         accessibilityRole="button"
 57|         accessibilityLabel={copy.title}
 58|         accessibilityHint={copy.body}
 59|         style={({ pressed }) => ({
 60|           // Density (owner, Dec 2026): primary rows 58 → 52 (two short lines), secondary rows stay at the 48 target.
 61|           minHeight: secondary ? 48 : 52,
 62|           paddingHorizontal: 12,
 63|           paddingVertical: secondary ? 6 : 7,
 64|           borderRadius: radius.lg,
 65|           borderWidth: 1,
 66|           borderColor: c.border,
 67|           backgroundColor: pressed ? c.primarySoft : secondary ? c.background : c.surface,
 68|           flexDirection: 'row',
 69|           alignItems: 'center',
 70|           gap: 10,
 71|         })}
 72|       >
 73|         <Ionicons name={action.icon} size={secondary ? 19 : 21} color={c.primary} accessible={false} importantForAccessibility="no" />
 74|         <View style={{ flex: 1, minWidth: 0 }}>
 75|           <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body + 5, fontWeight: '600' }}>{copy.title}</Text>
 76|           {!secondary && <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: font.meta + 5 }}>{copy.body}</Text>}
 77|         </View>
 78|         <Ionicons name="chevron-forward" size={18} color={c.primary} accessible={false} importantForAccessibility="no" />
 79|       </Pressable>
 80|     );
 81|   };
 82| 
 83|   return (
 84|     <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top', 'bottom']}>
 85|       <ScrollView
 86|         style={{ flex: 1 }}
 87|         contentContainerStyle={{
 88|           width: '100%',
 89|           maxWidth: CONTENT_MAX_WIDTH + horizontal * 2,
 90|           alignSelf: 'center',
 91|           paddingHorizontal: horizontal,
 92|           paddingTop: Math.max(8, insets.top ? 4 : 12),
 93|           paddingBottom: Math.max(DENSITY.section, insets.bottom + 8),
 94|           gap: compact ? DENSITY.item + 2 : DENSITY.section,
 95|         }}
 96|       >
 97|         <View style={{ gap: 2 }}>
 98|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }}>
 99|             <Ionicons name="leaf-outline" size={compact ? 20 : 22} color={c.primary} />
100|             <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
101|               Come Feliz
102|             </Text>
103|           </View>
104|           <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.title, lineHeight: font.title + 7, fontWeight: '600' }}>
105|             {spanish ? '¿Qué quieres hacer?' : 'What would you like to do?'}
106|           </Text>
107|         </View>
108| 
109|         {hasProfile ? (
110|           <Pressable
111|             onPress={() => router.push('/today')}
112|             accessibilityRole="button"
113|             accessibilityLabel={spanish ? 'Tu día' : 'Your day'}
114|             accessibilityHint={spanish ? 'Abre tus comidas y registros del día.' : "Opens today's meals and log."}
115|             style={({ pressed }) => ({
116|               minHeight: 52,
117|               paddingHorizontal: compact ? 12 : 14,
118|               paddingVertical: 7,
119|               borderRadius: radius.lg,
120|               borderWidth: 1,
121|               borderColor: c.primary,
122|               backgroundColor: pressed ? c.primarySoft : c.surface,
123|               flexDirection: 'row',
124|               alignItems: 'center',
125|               gap: 10,
126|               opacity: pressed ? 0.76 : 1,
127|             })}
128|           >
129|             <Ionicons name="today-outline" size={22} color={c.primary} />
130|             <View style={{ flex: 1, gap: 2 }}>
131|               <Text style={{ color: c.text, fontSize: font.large, lineHeight: font.large + 5, fontWeight: '600' }}>
132|                 {spanish ? 'Tu día' : 'Your day'}
133|               </Text>
134|               <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: font.meta + 5 }}>
135|                 {spanish ? 'Tus comidas, agua y registro diario.' : 'Your meals, water and daily log.'}
136|               </Text>
137|             </View>
138|             <Ionicons name="chevron-forward" size={20} color={c.primary} />
139|           </Pressable>
140|         ) : null}
141| 
142|         {/* Two columns from 768 dp (laptop, tablet, web); one on phones. */}
143|         <Columns gap={DENSITY.item}>{PRIMARY.map((action) => actionRow(action, false))}</Columns>
144| 
145|         <View style={{ gap: 6 }}>
146|           <Text accessibilityRole="header" style={{ color: c.text, fontWeight: '600', fontSize: font.body }}>
147|             {spanish ? 'Más opciones' : 'More options'}
148|           </Text>
149|           <Columns gap={6}>{SECONDARY.map((action) => actionRow(action, true))}</Columns>
150|         </View>
151| 
152|         {!hasProfile ? (
153|           <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: font.meta + 5 }}>
154|             {spanish
155|               ? 'No se muestran registros, medidas, mensajes ni planes privados en modo invitado.'
156|               : 'Guest mode does not show private logs, measurements, messages, or plans.'}
157|           </Text>
158|         ) : null}
159|       </ScrollView>
160|     </SafeAreaView>
161|   );
162| }
```

### FILE: src/app/measurements.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useFocusEffect } from 'expo-router';
  3| import { useCallback, useMemo, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Alert, Pressable, View } from 'react-native';
  6| import { Text } from '../components/typography';
  7| 
  8| import { LineChart } from '../components/charts';
  9| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
 10| import { Button, Card, EmptyState, ErrorNote, Field, IconButton, Screen, SectionTitle, Small } from '../components/ui';
 11| import { deleteMeasurementsOfDay, listMeasurements, type MeasurementRow, setMeasurements } from '../db/repo';
 12| import { currentLocale } from '../i18n';
 13| import { loadKeepingData } from '../lib/loadGuard';
 14| import { bodyFatFromRows } from '../lib/bodyFat';
 15| import { fromDateKey, todayKey } from '../lib/dates';
 16| import { formatDateLong, formatDateShort, formatNumber } from '../lib/format';
 17| import { MEASUREMENT_KINDS, type MeasurementKind } from '../lib/types';
 18| import { CM_PER_IN, parseDecimal } from '../lib/units';
 19| import { webPressed } from '../lib/webA11y';
 20| import { MEASUREMENT_LIMITS_CM } from '../lib/validate';
 21| import { useApp } from '../store/app';
 22| import { font, radius, spacing, useColors } from '../theme';
 23| 
 24| /** Improvement 5 (Avanzado): waist, hip, chest, arm, thigh and neck over time, on the phone only. */
 25| export default function MeasurementsScreen() {
 26|   const { t } = useTranslation();
 27|   const c = useColors();
 28|   const locale = currentLocale();
 29|   const profile = useApp((s) => s.profile);
 30|   const units = useApp((s) => s.profile?.units ?? 'metric');
 31|   const imperial = units === 'imperial';
 32|   const unit = imperial ? 'in' : 'cm';
 33|   const toShown = (cm: number) => (imperial ? cm / CM_PER_IN : cm);
 34|   const [rows, setRows] = useState<MeasurementRow[]>([]);
 35|   const [form, setForm] = useState<Partial<Record<MeasurementKind, string>>>({});
 36|   const [kind, setKind] = useState<MeasurementKind>('waist');
 37|   const [saving, setSaving] = useState(false);
 38| 
 39|   /** Reading the measurements failed: say so instead of showing «nothing yet», and keep what is on screen. */
 40|   const [loadError, setLoadError] = useState(false);
 41|   const reload = useCallback(() => {
 42|     void loadKeepingData(listMeasurements, setRows, setLoadError);
 43|   }, []);
 44|   useFocusEffect(reload);
 45| 
 46|   // Each typed value in cm, or 'invalid'.
 47|   const parsed = MEASUREMENT_KINDS.map((k) => {
 48|     const text = form[k]?.trim() ?? '';
 49|     if (!text) return { kind: k, cm: undefined as number | undefined, invalid: false };
 50|     const v = parseDecimal(text);
 51|     const cm = imperial ? v * CM_PER_IN : v;
 52|     const ok = Number.isFinite(cm) && cm >= MEASUREMENT_LIMITS_CM.min && cm <= MEASUREMENT_LIMITS_CM.max;
 53|     return { kind: k, cm: ok ? Math.round(cm * 10) / 10 : undefined, invalid: !ok };
 54|   });
 55|   const anyInvalid = parsed.some((p) => p.invalid);
 56|   const filled = parsed.filter((p) => p.cm !== undefined);
 57| 
 58|   const save = async () => {
 59|     if (anyInvalid || filled.length === 0 || saving) return;
 60|     setSaving(true);
 61|     try {
 62|       await setMeasurements(todayKey(), Object.fromEntries(filled.map((p) => [p.kind, p.cm])));
 63|       setForm({});
 64|       reload();
 65|     } finally {
 66|       setSaving(false);
 67|     }
 68|   };
 69| 
 70|   const series = useMemo(() => rows.filter((r) => r.kind === kind), [rows, kind]);
 71|   const byDay = useMemo(() => {
 72|     const map = new Map<string, MeasurementRow[]>();
 73|     for (const r of rows) map.set(r.date, [...(map.get(r.date) ?? []), r]);
 74|     return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
 75|   }, [rows]);
 76|   // Estimate from the latest waist, neck and hip (and the profile's sex and height). An estimate only.
 77|   const body = useMemo(() => (profile ? bodyFatFromRows(profile.sex, profile.heightCm, rows) : { pct: null, missing: [] }), [profile, rows]);
 78|   const first = series[0];
 79|   const last = series[series.length - 1];
 80|   const change = first && last && series.length > 1 ? toShown(last.cm) - toShown(first.cm) : null;
 81|   const show = (cm: number) => `${formatNumber(toShown(cm), locale, 1)} ${unit}`;
 82| 
 83|   const removeDay = (date: string) =>
 84|     Alert.alert(t('measurements.deleteConfirm', { date: formatDateLong(date, locale) }), undefined, [
 85|       { text: t('common.cancel'), style: 'cancel' },
 86|       {
 87|         text: t('common.delete'),
 88|         style: 'destructive',
 89|         onPress: async () => {
 90|           await deleteMeasurementsOfDay(date);
 91|           reload();
 92|         },
 93|       },
 94|     ]);
 95| 
 96|   return (
 97|     <Screen>
 98|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
 99|       <Card style={{ backgroundColor: c.surfaceAlt }}>
100|         <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.5 }}>{t('measurements.hint')}</Text>
101|       </Card>
102|       {profile && (
103|         <Card style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.sm }}>
104|           <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.title, fontWeight: '600' }}>
105|             {body.pct !== null
106|               ? t('measurements.fatTitle', { value: formatNumber(body.pct, locale) })
107|               : t(body.missing.length > 0 ? 'measurements.fatMissing' : 'measurements.fatNoResult', {
108|                   list: body.missing.map((k) => t(`measurements.kind.${k}`).toLowerCase()).join(', '),
109|                 })}
110|           </Text>
111|           <Small>{t('measurements.fatNote')}</Small>
112|         </Card>
113|       )}
114|       <Card style={{ gap: spacing.md }}>
115|         <SectionTitle>{t('measurements.today')}</SectionTitle>
116|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
117|           {parsed.map((p) => (
118|             <Field
119|               key={p.kind}
120|               label={t(`measurements.kind.${p.kind}`)}
121|               value={form[p.kind] ?? ''}
122|               onChangeText={(v) => setForm((f) => ({ ...f, [p.kind]: v }))}
123|               keyboardType="decimal-pad"
124|               suffix={unit}
125|               containerStyle={{ width: '47%' }}
126|               error={p.invalid ? t('common.invalidNumber') : null}
127|             />
128|           ))}
129|         </View>
130|         <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} disabled={anyInvalid || filled.length === 0} />
131|       </Card>
132| 
133|       {rows.length === 0 ? (
134|         loadError ? null : <EmptyState icon="body-outline" object={HIGGSFIELD_EMPTY.measurements} text={t('measurements.empty')} />
135|       ) : (
136|         <>
137|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
138|             {MEASUREMENT_KINDS.map((k) => (
139|               <Pressable
140|                 key={k}
141|                 onPress={() => setKind(k)}
142|                 accessibilityRole="button"
143|                 accessibilityState={{ selected: k === kind }}
144|                 {...webPressed(k === kind)}
145|                 style={{
146|                   minHeight: 48,
147|                   justifyContent: 'center',
148|                   paddingHorizontal: spacing.md,
149|                   paddingVertical: 6,
150|                   borderRadius: radius.pill,
151|                   backgroundColor: k === kind ? c.primary : c.primarySoft,
152|                 }}
153|               >
154|                 <Text style={{ color: k === kind ? c.onPrimary : c.text, fontSize: font.small, fontWeight: '600' }}>{t(`measurements.kind.${k}`)}</Text>
155|               </Pressable>
156|             ))}
157|           </View>
158|           <Card style={{ gap: spacing.md }}>
159|             <SectionTitle
160|               right={
161|                 change !== null ? (
162|                   <Small>{t('measurements.change', { value: `${change > 0 ? '+' : change < 0 ? '−' : ''}${formatNumber(Math.abs(change), locale, 1)} ${unit}` })}</Small>
163|                 ) : undefined
164|               }
165|             >
166|               {t(`measurements.kind.${kind}`)}
167|             </SectionTitle>
168|             {series.length === 0 ? (
169|               <Small>{t('measurements.noneOfKind')}</Small>
170|             ) : series.length === 1 ? (
171|               <Text style={{ color: c.text, fontSize: font.title, fontWeight: '600' }}>{show(series[0].cm)}</Text>
172|             ) : (
173|               <LineChart
174|                 points={series.map((r) => ({ x: fromDateKey(r.date).getTime(), value: toShown(r.cm), label: formatDateShort(r.date, locale) }))}
175|                 formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
176|                 accessibilityLabel={t(`measurements.kind.${kind}`)}
177|               />
178|             )}
179|           </Card>
180|           <SectionTitle>{t('measurements.history')}</SectionTitle>
181|           {byDay.map(([date, list]) => (
182|             <Card key={date} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
183|               <Ionicons name="body-outline" size={22} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
184|               <View style={{ flex: 1, gap: 2 }}>
185|                 <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{formatDateLong(date, locale)}</Text>
186|                 <Text style={{ color: c.textMuted, fontSize: font.meta }}>
187|                   {list.map((r) => `${t(`measurements.kind.${r.kind}`)} ${show(r.cm)}`).join(' · ')}
188|                 </Text>
189|               </View>
190|               <IconButton icon="trash-outline" label={t('measurements.deleteDay', { date: formatDateLong(date, locale) })} color={c.textMuted} size={20} onPress={() => removeDay(date)} />
191|             </Card>
192|           ))}
193|         </>
194|       )}
195|     </Screen>
196|   );
197| }
```

### FILE: src/app/month.tsx (commit b81cd5c0)
```tsx
  1| import { Stack, useFocusEffect } from 'expo-router';
  2| import { useCallback, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { Card, EmptyState, ErrorNote, Loading, PageHeader, Screen, Small } from '../components/ui';
  8| import { getDailyTotals, getWaterRange, kvGet } from '../db/repo';
  9| import { currentLocale } from '../i18n';
 10| import { todayKey } from '../lib/dates';
 11| import { loadKeepingData } from '../lib/loadGuard';
 12| import { formatMonthYear, formatNumber } from '../lib/format';
 13| import { HABITS_KV, sanitizeHabits } from '../lib/habits';
 14| import { monthWindow, summarizeMonth, type MonthSummary } from '../lib/monthSummary';
 15| import { sanitizeWins, WINS_KV } from '../lib/wins';
 16| import { useApp } from '../store/app';
 17| import { font, spacing, useColors } from '../theme';
 18| 
 19| /**
 20|  * «Tu mes» (Progreso): one month of the person's own diary in a few counts. The month is the current one,
 21|  * or the previous one in its first three days. No weight and no comparisons; the calories average is left
 22|  * out when the numbers are hidden («Sin números»). Everything is read from this phone.
 23|  */
 24| export default function MonthScreen() {
 25|   const { t } = useTranslation();
 26|   const c = useColors();
 27|   const locale = currentLocale();
 28|   const waterGoalMl = useApp((s) => s.goals?.waterMl ?? 0);
 29|   const hideNumbers = useApp((s) => s.hideNumbers);
 30|   const [summary, setSummary] = useState<MonthSummary | null>(null);
 31|   const today = todayKey();
 32|   const win = monthWindow(today);
 33|   const previous = win.month !== today.slice(0, 7);
 34| 
 35|   /** Reading the month failed: say so instead of showing an empty month, and keep what is on screen. */
 36|   const [loadError, setLoadError] = useState(false);
 37|   const focused = useRef(false);
 38|   const load = useCallback(() => {
 39|     const win = monthWindow(todayKey());
 40|     void loadKeepingData(
 41|       () => Promise.all([getDailyTotals(win.from, win.to), getWaterRange(win.from, win.to), kvGet<unknown>(WINS_KV), kvGet<unknown>(HABITS_KV)]),
 42|       ([totals, water, rawWins, rawHabits]) =>
 43|         setSummary(
 44|           summarizeMonth({
 45|             window: win,
 46|             loggedDays: totals.map((d) => d.date),
 47|             dailyKcal: totals.map((d) => ({ date: d.date, kcal: d.kcal })),
 48|             water,
 49|             waterGoalMl,
 50|             wins: sanitizeWins(rawWins),
 51|             habits: sanitizeHabits(rawHabits),
 52|             showNumbers: !hideNumbers,
 53|           }),
 54|         ),
 55|       setLoadError,
 56|       () => focused.current,
 57|     );
 58|   }, [waterGoalMl, hideNumbers]);
 59| 
 60|   useFocusEffect(
 61|     useCallback(() => {
 62|       focused.current = true;
 63|       load();
 64|       return () => {
 65|         focused.current = false;
 66|       };
 67|     }, [load]),
 68|   );
 69| 
 70|   if (!summary) {
 71|     return loadError ? (
 72|       <Screen>
 73|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
 74|       </Screen>
 75|     ) : (
 76|       <Loading />
 77|     );
 78|   }
 79| 
 80|   const dayCount = (count: number) => t('month.dayCount', { count });
 81|   const rows: { key: string; label: string; value: string }[] = [
 82|     { key: 'days', label: t('month.daysLogged'), value: dayCount(summary.daysLogged) },
 83|     { key: 'streak', label: t('month.longestStreak'), value: dayCount(summary.longestStreak) },
 84|     { key: 'water', label: t('month.waterDays'), value: dayCount(summary.waterGoalDays) },
 85|     { key: 'wins', label: t('month.wins'), value: t('month.winCount', { count: summary.wins }) },
 86|     { key: 'habits', label: t('month.habits'), value: t('month.habitCount', { count: summary.habitTicks }) },
 87|   ];
 88|   if (!hideNumbers) {
 89|     rows.push({
 90|       key: 'kcal',
 91|       label: t('month.avgKcal'),
 92|       value: summary.avgKcal === null ? '–' : `${formatNumber(summary.avgKcal, locale)} ${t('common.kcal')}`,
 93|     });
 94|   }
 95| 
 96|   return (
 97|     <Screen>
 98|       <Stack.Screen options={{ title: '' }} />
 99|       <PageHeader eyebrow={formatMonthYear(win.from, locale)} title={t('month.title')} subtitle={t(previous ? 'month.previousNote' : 'month.intro')} />
100|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
101| 
102|       {summary.daysLogged === 0 && <EmptyState icon="calendar-outline" text={t('month.empty')} />}
103| 
104|       <Card style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.xs }}>
105|         {rows.map((r, i) => (
106|           <View
107|             key={r.key}
108|             accessible
109|             accessibilityLabel={`${r.label}: ${r.value}`}
110|             style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, minHeight: 48, paddingVertical: spacing.md }, i > 0 && { borderTopWidth: 1, borderTopColor: c.border }]}
111|           >
112|             <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{r.label}</Text>
113|             <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{r.value}</Text>
114|           </View>
115|         ))}
116|       </Card>
117| 
118|       <Small>{t('month.privacy')}</Small>
119|     </Screen>
120|   );
121| }
```

### FILE: src/app/onboarding.tsx (commit cbc0e0c6)
```tsx
  1| import { useState } from 'react';
  2| import { Redirect, router, useLocalSearchParams } from 'expo-router';
  3| import { useTranslation } from 'react-i18next';
  4| import { KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| 
  8| import { LogoCEntrance } from '../components/LogoCEntrance';
  9| import { PAQUETE_OBJECTS } from '../components/paqueteUnico';
 10| import { TopInsetCover } from '../components/TopInsetCover';
 11| import { ActivityFields, AboutYouFields, GoalFields, GoalsProblemNote, MacroStyleFields, useProfileForm } from '../components/ProfileForm';
 12| import { Body, Button, Card, OptionCard, Small, Title } from '../components/ui';
 13| import { BRAND } from '../config';
 14| import { setWeight } from '../db/repo';
 15| import { currentLocale } from '../i18n';
 16| import { todayKey } from '../lib/dates';
 17| import { formatNumber, formatPercent } from '../lib/format';
 18| import { GoalNotes } from '../components/GoalNotes';
 19| import { goalNotes } from '../lib/goalNotes';
 20| import { calculateGoals, macroPercents } from '../lib/nutrition';
 21| import { backOrHome, sanitizeReturnTo } from '../lib/navigation';
 22| import type { AppMode } from '../lib/types';
 23| import { useApp } from '../store/app';
 24| import { font, isWide, spacing, titleType, typeSize, useColors } from '../theme';
 25| 
 26| const STEPS = 5;
 27| 
 28| export default function OnboardingScreen() {
 29|   const { t } = useTranslation();
 30|   const c = useColors();
 31|   const insets = useSafeAreaInsets();
 32|   const { width } = useWindowDimensions();
 33|   const locale = currentLocale();
 34|   const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
 35|   const returnTo = sanitizeReturnTo(params.returnTo);
 36|   const existingProfile = useApp((s) => s.profile);
 37|   const saveProfile = useApp((s) => s.saveProfile);
 38|   const setMode = useApp((s) => s.setMode);
 39|   const setStartTab = useApp((s) => s.setStartTab);
 40|   const [mode, chooseMode] = useState<AppMode>('simple');
 41|   const form = useProfileForm();
 42|   const [step, setStep] = useState(0);
 43|   const [saving, setSaving] = useState(false);
 44| 
 45|   const profile = form.toProfile();
 46|   const goals = profile && !form.goalsProblem ? calculateGoals(profile) : null;
 47|   const percents = goals ? macroPercents(goals) : null;
 48| 
 49|   const next = () => {
 50|     if (step === 1 && !form.aboutValid) {
 51|       form.setShowErrors(true);
 52|       return;
 53|     }
 54|     if (step === 3 && (form.goalsProblem || form.lossBlocked)) return;
 55|     setStep((s) => Math.min(s + 1, STEPS - 1));
 56|   };
 57| 
 58|   const finish = async () => {
 59|     if (!profile || form.goalsProblem || form.lossBlocked) return;
 60|     setSaving(true);
 61|     try {
 62|       await setWeight(todayKey(), profile.weightKg);
 63|       await setMode(mode);
 64|       // Keep the legacy preference for backup compatibility; Inicio no longer auto-redirects.
 65|       await setStartTab(returnTo === '/plans' ? 'plans' : 'today');
 66|       await saveProfile(profile);
 67|       router.replace(returnTo);
 68|     } finally {
 69|       setSaving(false);
 70|     }
 71|   };
 72| 
 73|   const f = (n: number) => formatNumber(n, locale);
 74| 
 75|   // Existing people never see setup again, including through an old /onboarding deep link.
 76|   if (existingProfile) return <Redirect href={returnTo} />;
 77| 
 78|   return (
 79|     <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
 80|       <TopInsetCover color={c.background} />
 81|       <ScrollView
 82|         contentContainerStyle={{ padding: spacing.xl, paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl, gap: spacing.xl, flexGrow: 1 }}
 83|         keyboardShouldPersistTaps="handled"
 84|       >
 85|         {step > 0 && <Small>{t('onboarding.step', { current: step, total: STEPS - 1 })}</Small>}
 86| 
 87|         {step === 0 && (
 88|           <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.xl }}>
 89|             <LogoCEntrance size={160} />
 90|             <Title style={{ textAlign: 'center', fontSize: typeSize('h2') }}>{t('onboarding.welcomeTitle')}</Title>
 91|             <Body center muted>
 92|               {t('onboarding.welcomeBody')}
 93|             </Body>
 94|             <Small>{t('onboarding.byCoach', { coach: BRAND.coachName })}</Small>
 95|           </View>
 96|         )}
 97| 
 98|         {step === 1 && (
 99|           <>
100|             <Title>{t('onboarding.aboutYou')}</Title>
101|             <AboutYouFields form={form} />
102|           </>
103|         )}
104| 
105|         {step === 2 && (
106|           <>
107|             <Title>{t('profile.activityTitle')}</Title>
108|             <ActivityFields form={form} />
109|           </>
110|         )}
111| 
112|         {step === 3 && (
113|           <>
114|             <Title>{t('profile.goalTitle')}</Title>
115|             <GoalFields form={form} />
116|             <GoalsProblemNote form={form} />
117|           </>
118|         )}
119| 
120|         {step === 4 && goals && (
121|           <>
122|             <Title>{t('onboarding.resultTitle')}</Title>
123|             <Card style={{ alignItems: 'center', gap: spacing.sm }}>
124|               <Text style={{ color: c.primary, ...titleType('display', isWide(width)) }}>{f(goals.kcal)}</Text>
125|               <Text style={{ color: c.textMuted, fontSize: font.body }}>{t('onboarding.perDay')}</Text>
126|               <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md }}>
127|                 <Goal label={t('macros.protein')} value={`${f(goals.protein)} g`} share={percents?.protein} color={c.protein} />
128|                 <Goal label={t('macros.carbs')} value={`${f(goals.carbs)} g`} share={percents?.carbs} color={c.carbs} />
129|                 <Goal label={t('macros.fat')} value={`${f(goals.fat)} g`} share={percents?.fat} color={c.fat} />
130|                 <Goal label={t('macros.water')} value={`${formatNumber(goals.waterMl / 1000, locale, 1)} L`} color={c.water} />
131|               </View>
132|             </Card>
133|             {/* Minimum, real pace, protein ceiling and pregnancy notes (points 67, 68, 72): the same as Simple and the profile. */}
134|             {profile && <GoalNotes notes={goalNotes(profile)} units={profile.units} />}
135|             <Body muted>{t('onboarding.resultBody')}</Body>
136|             <Title style={{ fontSize: font.large }}>{t('profile.macroTitle')}</Title>
137|             <MacroStyleFields form={form} />
138|             <Title style={{ fontSize: font.large }}>{t('onboarding.modeTitle')}</Title>
139|             <OptionCard
140|               icon="leaf-outline"
141|               image={PAQUETE_OBJECTS.modoSencillo.row}
142|               title={t('settings.modeSimple')}
143|               subtitle={t('settings.modeSimpleHint')}
144|               selected={mode === 'simple'}
145|               onPress={() => chooseMode('simple')}
146|             />
147|             <OptionCard
148|               icon="options-outline"
149|               image={PAQUETE_OBJECTS.modoAvanzado.row}
150|               title={t('settings.modeAdvanced')}
151|               subtitle={t('settings.modeAdvancedHint')}
152|               selected={mode === 'advanced'}
153|               onPress={() => chooseMode('advanced')}
154|             />
155|             <Small>{t('onboarding.modeHint')}</Small>
156|             <Small>{t('onboarding.disclaimer')}</Small>
157|           </>
158|         )}
159| 
160|         <View style={{ gap: spacing.md, marginTop: 'auto' }}>
161|           {step < STEPS - 1 ? (
162|             <Button title={step === 0 ? t('onboarding.start') : t('common.next')} onPress={next} icon={step === 0 ? undefined : 'arrow-forward'} />
163|           ) : (
164|             <Button title={t('onboarding.finish')} onPress={finish} loading={saving} icon="checkmark" />
165|           )}
166|           {/* The welcome also has a way out (Dot's web review, 6 Dec 2026): where the person came from, or Inicio. */}
167|           <Button
168|             title={step > 0 ? t('common.back') : t('onboarding.welcomeBack')}
169|             variant="ghost"
170|             onPress={() => (step > 0 ? setStep((s) => s - 1) : backOrHome(router))}
171|           />
172|         </View>
173|       </ScrollView>
174|     </KeyboardAvoidingView>
175|   );
176| }
177| 
178| function Goal({ label, value, color, share }: { label: string; value: string; color: string; share?: number }) {
179|   const c = useColors();
180|   return (
181|     <View style={{ alignItems: 'center', gap: 4 }}>
182|       <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
183|       <Text style={{ color: c.text, fontWeight: '600' }}>{value}</Text>
184|       {share !== undefined && <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{formatPercent(share, currentLocale())}</Text>}
185|       <Text style={{ color: c.textMuted, fontSize: font.meta }}>{label}</Text>
186|     </View>
187|   );
188| }
```

### FILE: src/app/profile.tsx (commit 7814d533)
```tsx
 1| import { router } from 'expo-router';
 2| import { useState } from 'react';
 3| import { useTranslation } from 'react-i18next';
 4| 
 5| import { GoalNotes } from '../components/GoalNotes';
 6| import { ActivityFields, AboutYouFields, GoalFields, GoalsProblemNote, MacroStyleFields, useProfileForm } from '../components/ProfileForm';
 7| import { Button, Card, Screen, SectionTitle, Small } from '../components/ui';
 8| import { goalNotes } from '../lib/goalNotes';
 9| import { useApp } from '../store/app';
10| import { spacing } from '../theme';
11| 
12| export default function ProfileScreen() {
13|   const { t } = useTranslation();
14|   const profile = useApp((s) => s.profile);
15|   const goals = useApp((s) => s.goals);
16|   const saveProfile = useApp((s) => s.saveProfile);
17|   const form = useProfileForm(profile);
18|   const [saving, setSaving] = useState(false);
19|   const candidate = form.toProfile();
20| 
21|   const save = async () => {
22|     const next = form.toProfile();
23|     if (!next) {
24|       form.setShowErrors(true);
25|       return;
26|     }
27|     if (form.goalsProblem || form.lossBlocked) return;
28|     setSaving(true);
29|     try {
30|       await saveProfile(next);
31|       router.back();
32|     } finally {
33|       setSaving(false);
34|     }
35|   };
36| 
37|   return (
38|     <Screen>
39|       <Card style={{ gap: spacing.md }}>
40|         <AboutYouFields form={form} />
41|       </Card>
42|       <SectionTitle>{t('profile.activityTitle')}</SectionTitle>
43|       <ActivityFields form={form} />
44|       <SectionTitle>{t('profile.goalTitle')}</SectionTitle>
45|       <GoalFields form={form} />
46|       <GoalsProblemNote form={form} />
47|       {/* What the calculation does with this profile (minimum, real pace, ceiling) and the pregnancy note (points 67, 68). */}
48|       {candidate && !form.lossBlocked && <GoalNotes notes={goalNotes(candidate, undefined, { calculated: !goals?.custom })} units={candidate.units} />}
49|       <SectionTitle>{t('profile.macroTitle')}</SectionTitle>
50|       <MacroStyleFields form={form} />
51|       {goals?.custom && <Small>{t('settings.goalsHint')}</Small>}
52|       <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} />
53|     </Screen>
54|   );
55| }
```

### FILE: src/app/records-compare.tsx (commit b81cd5c0)
```tsx
  1| import { Redirect, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
  2| import { useCallback, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { View } from 'react-native';
  5| 
  6| import { Text } from '../components/typography';
  7| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
  8| import { Card, Chip, EmptyState, ErrorNote, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
  9| import { listWorkoutSets, type WorkoutSet } from '../db/repo';
 10| import { currentLocale } from '../i18n';
 11| import { todayKey } from '../lib/dates';
 12| import { formatDateLong, formatNumber } from '../lib/format';
 13| import { compareRecords, METRICS, type MetricKey } from '../lib/compareRecords';
 14| import { ownExercises, type OwnExercise } from '../lib/ownExercises';
 15| import { weightUnit } from '../lib/units';
 16| import { displayKg, timedUnit, timedValue } from '../lib/workoutDisplay';
 17| import { useAdvanced, useApp } from '../store/app';
 18| import { font, spacing, useColors } from '../theme';
 19| 
 20| type WithSets = { exercise: OwnExercise; sets: WorkoutSet[] };
 21| 
 22| /**
 23|  * «Comparar récords»: for one exercise, today's session (or the last one) against the one before. A value a session
 24|  * does not have is «sin registro», never zero, and a difference is only shown when both sessions have the value.
 25|  */
 26| export default function RecordsCompareScreen() {
 27|   return useAdvanced() ? <ComparisonContent /> : <Redirect href="/training" />;
 28| }
 29| 
 30| function ComparisonContent() {
 31|   const { t } = useTranslation();
 32|   const c = useColors();
 33|   const locale = currentLocale();
 34|   const units = useApp((s) => s.profile?.units ?? 'metric');
 35|   const unit = weightUnit(units);
 36|   const params = useLocalSearchParams<{ id?: string }>();
 37|   const [rows, setRows] = useState<WithSets[] | null>(null);
 38|   const [failed, setFailed] = useState(false);
 39|   const [chosen, setChosen] = useState<string | null>(typeof params.id === 'string' ? params.id : null);
 40| 
 41|   const load = useCallback(() => {
 42|     return Promise.all(ownExercises().map((exercise) => listWorkoutSets(exercise.id).then((sets) => ({ exercise, sets }))))
 43|       .then((all) => {
 44|         setRows(
 45|           all
 46|             .filter((r) => r.sets.length > 0)
 47|             .sort((a, b) => a.exercise.name[locale].localeCompare(b.exercise.name[locale], locale)),
 48|         );
 49|         setFailed(false);
 50|       })
 51|       .catch((error) => {
 52|         console.warn('Records not compared', error);
 53|         setFailed(true);
 54|       });
 55|   }, [locale]);
 56| 
 57|   useFocusEffect(
 58|     useCallback(() => {
 59|       void load();
 60|     }, [load]),
 61|   );
 62| 
 63|   if (failed) return <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />;
 64|   if (!rows) return <Loading />;
 65| 
 66|   if (rows.length === 0) {
 67|     return (
 68|       <Screen>
 69|         <Stack.Screen options={{ title: '' }} />
 70|         <PageHeader title={t('compareRecords.title')} subtitle={t('compareRecords.intro')} />
 71|         <EmptyState icon="swap-horizontal-outline" object={HIGGSFIELD_EMPTY.recordsCompare} text={t('compareRecords.empty')} />
 72|       </Screen>
 73|     );
 74|   }
 75| 
 76|   const shown = rows.find((r) => r.exercise.id === chosen) ?? rows[0]!;
 77|   const today = todayKey();
 78|   const cmp = compareRecords(shown.sets, today);
 79|   const timedId = timedUnit(shown.exercise.id) ?? 'seconds';
 80| 
 81|   /** A value in its unit: «42,5 kg», «16 reps», «1 min». Null (no record) is «sin registro». */
 82|   const format = (metric: MetricKey, value: number | null): string => {
 83|     if (value === null) return t('compareRecords.none');
 84|     if (metric === 'totalReps') return t('workout.reps', { count: value });
 85|     if (metric === 'bestSeconds') {
 86|       return t(timedId === 'minutes' ? 'workout.timeMinutes' : 'workout.timeSeconds', { n: timedValue(value, timedId) });
 87|     }
 88|     return `${formatNumber(displayKg(value, units), locale, 1)} ${unit}`;
 89|   };
 90| 
 91|   /** What a difference says, in words (not only by colour): «Sube 5 kg», «Baja 2 reps», «Igual». */
 92|   const describe = (metric: MetricKey, diff: number | null): string => {
 93|     if (diff === null) return t('compareRecords.noDiff');
 94|     if (diff === 0) return t('compareRecords.same');
 95|     return diff > 0
 96|       ? t('compareRecords.up', { value: format(metric, Math.abs(diff)) })
 97|       : t('compareRecords.down', { value: format(metric, Math.abs(diff)) });
 98|   };
 99| 
100|   const sessionName = (date: string | null) => (date === null ? t('compareRecords.none') : date === today ? t('compareRecords.today') : formatDateLong(date, locale));
101|   // The newer session is «Hoy» when the person trained today, and «Última sesión» when they did not.
102|   const currentLabel = cmp.current && cmp.current.date !== today ? t('compareRecords.lastSession') : t('compareRecords.today');
103| 
104|   return (
105|     <Screen>
106|       <Stack.Screen options={{ title: '' }} />
107|       <PageHeader title={t('compareRecords.title')} subtitle={t('compareRecords.intro')} />
108| 
109|       <Card style={{ gap: spacing.md }}>
110|         <SectionTitle>{t('compareRecords.pick')}</SectionTitle>
111|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
112|           {rows.map((r) => (
113|             <Chip
114|               key={r.exercise.id}
115|               label={r.exercise.name[locale]}
116|               accessibilityLabel={r.exercise.name[locale]}
117|               icon={r.exercise.id === shown.exercise.id ? 'checkmark' : undefined}
118|               selected={r.exercise.id === shown.exercise.id}
119|               onPress={() => setChosen(r.exercise.id)}
120|             />
121|           ))}
122|         </View>
123|       </Card>
124| 
125|       <Card style={{ backgroundColor: c.surfaceAlt, gap: spacing.xs }}>
126|         <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{shown.exercise.name[locale]}</Text>
127|         <Small>{`${currentLabel}: ${sessionName(cmp.current?.date ?? null)} · ${t('compareRecords.previous')}: ${sessionName(cmp.previous?.date ?? null)}`}</Small>
128|       </Card>
129| 
130|       {METRICS.map((metric) => {
131|         const m = cmp.metrics[metric];
132|         return (
133|           <Card key={metric} style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.xs }}>
134|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t(`compareRecords.metric.${metric}`)}</Text>
135|             <Text style={{ color: c.text, fontSize: font.body }}>{`${currentLabel}: ${format(metric, m.current)}`}</Text>
136|             <Text style={{ color: c.text, fontSize: font.body }}>{`${t('compareRecords.previous')}: ${format(metric, m.previous)}`}</Text>
137|             <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600' }}>{describe(metric, m.diff)}</Text>
138|           </Card>
139|         );
140|       })}
141| 
142|       <Small>{t('compareRecords.note')}</Small>
143|     </Screen>
144|   );
145| }
```

### FILE: src/app/records.tsx (commit b81cd5c0)
```tsx
  1| import { router, Stack, useFocusEffect } from 'expo-router';
  2| import { useCallback, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, Share, View } from 'react-native';
  5| 
  6| import { Text } from '../components/typography';
  7| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
  8| import { Button, Card, Chip, Columns, EmptyState, ErrorNote, Field, Loading, PageHeader, Screen, SectionTitle, Segmented, Small } from '../components/ui';
  9| import {
 10|   adoptUnownedWorkoutSets,
 11|   deleteWorkoutSet,
 12|   listOwnWorkoutSets,
 13|   listWorkoutSetsNotOwnedBy,
 14|   undoWorkoutSetAdoption,
 15|   updateWorkoutSet,
 16|   type WorkoutSet,
 17| } from '../db/repo';
 18| import { currentLocale } from '../i18n';
 19| import { isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
 20| import { MUSCLE_INFO } from '../lib/muscles';
 21| import { canAdoptUnownedWorkoutSets } from '../lib/legacyWorkoutSets';
 22| import { historyMuscles, historyYears, workoutDays } from '../lib/sw15RoutineHistory';
 23| import { formatDateLong, formatNumber } from '../lib/format';
 24| import { ownExercise, type OwnExercise } from '../lib/ownExercises';
 25| import { weightUnit } from '../lib/units';
 26| import { displayKg, timedInputToSeconds, timedUnit, timedValue } from '../lib/workoutDisplay';
 27| import { personalRecords, validateSetInput, type PersonalRecords } from '../lib/workoutLog';
 28| import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
 29| import { useApp } from '../store/app';
 30| import { font, spacing, useColors } from '../theme';
 31| 
 32| /**
 33|  * One exercise of the profile with its sets. `exercise` is missing when the set's exercise id is no longer in the
 34|  * catalog: those sets stay visible, grouped under their raw id (`id`), so no set of the profile ever disappears.
 35|  */
 36| type Row = { id: string; exercise?: OwnExercise; sets: WorkoutSet[]; records: PersonalRecords };
 37| 
 38| /** The profile's sets grouped by catalog exercise (old ids merged by ownExercise), unknown ids under their raw id. */
 39| function groupByExercise(sets: readonly WorkoutSet[]): Row[] {
 40|   const groups = new Map<string, { exercise?: OwnExercise; sets: WorkoutSet[] }>();
 41|   for (const set of sets) {
 42|     const exercise = ownExercise(set.exercise);
 43|     const id = exercise?.id ?? set.exercise;
 44|     const group = groups.get(id) ?? { exercise, sets: [] };
 45|     group.sets.push(set);
 46|     groups.set(id, group);
 47|   }
 48|   return [...groups].map(([id, group]) => ({ id, exercise: group.exercise, sets: group.sets, records: personalRecords(group.sets) }));
 49| }
 50| /** What «Series de antes en este teléfono» says after adding them to the profile or undoing it. */
 51| type LegacyResult = { kind: 'adopted' | 'undone' | 'nothing'; count: number };
 52| 
 53| /**
 54|  * «Mis récords»: the best marks of every exercise that has sets. The one-rep max is an estimate (Epley), and the
 55|  * screen says so.
 56|  */
 57| export default function RecordsScreen() {
 58|   const { t } = useTranslation();
 59|   const c = useColors();
 60|   const locale = currentLocale();
 61|   const units = useApp((s) => s.profile?.units ?? 'metric');
 62|   const unit = weightUnit(units);
 63|   const [rows, setRows] = useState<Row[] | null>(null);
 64|   const [failed, setFailed] = useState(false);
 65| 
 66|   const advanced = useApp((s) => s.mode === 'advanced');
 67|   const touchData = useApp((s) => s.touchData);
 68|   const [tab, setTab] = useState<'dates' | 'muscles' | 'records'>(() => advanced ? 'dates' : 'records');
 69|   const [year, setYear] = useState<string | null>(null);
 70|   const [expanded, setExpanded] = useState<string | null>(null);
 71|   const [edit, setEdit] = useState<{ set: WorkoutSet; weight: string; reps: string; time: string } | null>(null);
 72|   const [editBusy, setEditBusy] = useState(false);
 73|   const [editError, setEditError] = useState<string | null>(null);
 74|   const [owner, setOwner] = useState<string | null>(null);
 75|   const [deleteId, setDeleteId] = useState<number | null>(null);
 76|   const generation = useRef(0);
 77|   const mutation = useRef<symbol | null>(null);
 78|   const [shareError, setShareError] = useState(false);
 79|   // Sets from before (no owner, or another id of this phone): read-only, apart, never in the profile's records unless
 80|   // the person adds them explicitly.
 81|   const [legacy, setLegacy] = useState<WorkoutSet[]>([]);
 82|   const [canAdopt, setCanAdopt] = useState(false);
 83|   const [legacyOpen, setLegacyOpen] = useState(false);
 84|   const [adoptConfirm, setAdoptConfirm] = useState(false);
 85|   const [legacyResult, setLegacyResult] = useState<LegacyResult | null>(null);
 86|   const [legacyError, setLegacyError] = useState<string | null>(null);
 87| 
 88|   const load = useCallback(async () => {
 89|     if (isAccountTransitioning()) return;
 90|     const ticket = ++generation.current;
 91|     try {
 92|       const activeOwner = await getWorkoutJournalOwner();
 93|       if (!activeOwner) {
 94|         // No profile: every set on the phone is shown read-only.
 95|         const earlier = await listWorkoutSetsNotOwnedBy(null);
 96|         if (ticket === generation.current) { setOwner(null); setRows([]); setLegacy(earlier); setCanAdopt(false); setFailed(false); }
 97|         return;
 98|       }
 99|       // One query for all the profile's sets (many reads in a row have failed on SDK 57's SQLite queues).
100|       const own = (await listOwnWorkoutSets(activeOwner)).filter((set) => set.ownerAppUserId === activeOwner);
101|       if (ticket !== generation.current) return;
102|       const withSets = groupByExercise(own);
103|       const unowned = await listWorkoutSetsNotOwnedBy(activeOwner);
104|       const adoptable = unowned.length > 0 && await canAdoptUnownedWorkoutSets(activeOwner);
105|       if ((await getWorkoutJournalOwner()) !== activeOwner || ticket !== generation.current) return;
106|       setOwner(activeOwner);
107|       setLegacy(unowned);
108|       setCanAdopt(adoptable);
109|       const label = (row: Row) => row.exercise?.name[locale] ?? row.id;
110|       setRows(withSets.sort((a, b) => label(a).localeCompare(label(b), locale)));
111|       setFailed(false);
112|     } catch (error) {
113|       console.warn('Records not loaded', error);
114|       if (ticket === generation.current) setFailed(true);
115|     }
116|   }, [locale]);
117| 
118|   useFocusEffect(
119|     useCallback(() => {
120|       void load();
121|       const unsubscribe = subscribeAccountTransition((phase) => {
122|         mutation.current = null;
123|         ++generation.current;
124|         setOwner(null);
125|         setRows(null);
126|         setEdit(null);
127|         setEditBusy(false);
128|         setEditError(null);
129|         setDeleteId(null);
130|         setExpanded(null);
131|         setLegacy([]);
132|         setCanAdopt(false);
133|         setLegacyOpen(false);
134|         setAdoptConfirm(false);
135|         setLegacyResult(null);
136|         setLegacyError(null);
137|         if (phase === 'end') void load();
138|       });
139|       return () => { ++generation.current; unsubscribe(); };
140|     }, [load]),
141|   );
142| 
143|   if (failed) {
144|     return (
145|       <Screen dense>
146|         <Stack.Screen options={{ title: '' }} />
147|         <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />
148|       </Screen>
149|     );
150|   }
151|   if (!rows) return <Loading />;
152| 
153|   const n = (v: number) => formatNumber(v, locale, 1);
154|   const repsText = (reps: number) => t('workout.reps', { count: reps });
155|   // A best time in the exercise's unit: «45 s», «20 min».
156|   const timeText = (seconds: number, exerciseId: string) => {
157|     const u = timedUnit(exerciseId) ?? 'seconds';
158|     return t(u === 'minutes' ? 'workout.timeMinutes' : 'workout.timeSeconds', { n: timedValue(seconds, u) });
159|   };
160| 
161|   const visibleTab = !advanced && tab === 'muscles' ? 'dates' : tab;
162|   const allSets = rows.flatMap(({ sets }) => sets);
163|   const years = historyYears(allSets);
164|   const dates = workoutDays(allSets, year);
165|   const byMuscle = historyMuscles(allSets, year);
166|   const legacyDays = workoutDays(legacy, null);
167|   const canChange = (set: WorkoutSet) => Boolean(owner && set.ownerAppUserId === owner && !isAccountTransitioning());
168|   const startEdit = (set: WorkoutSet) => {
169|     if (!canChange(set)) return;
170|     setDeleteId(null);
171|     const timed = timedUnit(ownExercise(set.exercise)?.id ?? set.exercise) ?? 'seconds';
172|     setEdit({
173|       set,
174|       weight: set.kg === null ? '' : String(displayKg(set.kg, units)),
175|       reps: set.reps === null ? '' : String(set.reps),
176|       time: set.seconds === null ? '' : String(timedValue(set.seconds, timed)),
177|     });
178|     setEditError(null);
179|   };
180|   const saveEdit = async () => {
181|     if (!edit || mutation.current || !canChange(edit.set)) return;
182|     const ticket = generation.current;
183|     const id = ownExercise(edit.set.exercise)?.id ?? edit.set.exercise;
184|     const seconds = timedInputToSeconds(edit.time, timedUnit(id) ?? 'seconds');
185|     const weights = validateSetInput(edit.weight, edit.reps, unit);
186|     const patch = edit.set.seconds !== null ? (seconds === null ? null : { seconds }) : weights;
187|     if (patch === null) {
188|       setEditError(t('trainingCopy.invalidSet'));
189|       return;
190|     }
191|     const operation = Symbol();
192|     mutation.current = operation;
193|     setEditBusy(true);
194|     try {
195|       if ((await getWorkoutJournalOwner()) !== edit.set.ownerAppUserId || ticket !== generation.current) return;
196|       if (edit.set.seconds !== null) {
197|         if (seconds !== edit.set.seconds) await updateWorkoutSet(edit.set.id, { seconds }, edit.set.ownerAppUserId ?? undefined);
198|       } else {
199|         // Do not round-trip the stored kilograms through a rounded display value unless the field changed.
200|         const initialWeight = edit.set.kg === null ? '' : String(displayKg(edit.set.kg, units));
201|         if (weights) await updateWorkoutSet(edit.set.id, {
202|           ...(edit.weight === initialWeight ? {} : { kg: weights.kg }),
203|           ...(weights.reps === edit.set.reps ? {} : { reps: weights.reps }),
204|         }, edit.set.ownerAppUserId ?? undefined);
205|       }
206|       if (ticket !== generation.current) return;
207|       setEdit(null);
208|       touchData();
209|       await load();
210|     } catch {
211|       if (ticket === generation.current) setEditError(t('trainingCopy.setNotSaved'));
212|     } finally {
213|       if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
214|     }
215|   };
216|   const confirmDelete = async (set: WorkoutSet) => {
217|     if (mutation.current || deleteId !== set.id || !canChange(set)) return;
218|     const ticket = generation.current;
219|     const operation = Symbol();
220|     mutation.current = operation;
221|     setEditBusy(true);
222|     try {
223|       if ((await getWorkoutJournalOwner()) !== set.ownerAppUserId || ticket !== generation.current) return;
224|       await deleteWorkoutSet(set.id, set.ownerAppUserId ?? undefined);
225|       if (ticket !== generation.current) return;
226|       setDeleteId(null);
227|       touchData();
228|       await load();
229|     } catch {
230|       if (ticket === generation.current) setEditError(t('trainingCopy.setNotDeleted'));
231|     } finally {
232|       if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
233|     }
234|   };
235|   const adoptLegacy = async () => {
236|     const activeOwner = owner;
237|     if (mutation.current || !activeOwner || !canAdopt || legacy.length === 0 || isAccountTransitioning()) return;
238|     const ticket = generation.current;
239|     const operation = Symbol();
240|     mutation.current = operation;
241|     setEditBusy(true);
242|     setLegacyError(null);
243|     try {
244|       if ((await getWorkoutJournalOwner()) !== activeOwner || ticket !== generation.current) return;
245|       // The active profile is checked again right before the write, not only when the screen loaded.
246|       if (!(await canAdoptUnownedWorkoutSets(activeOwner))) {
247|         if (ticket !== generation.current) return;
248|         setCanAdopt(false);
249|         setAdoptConfirm(false);
250|         return;
251|       }
252|       const ids = await adoptUnownedWorkoutSets(legacy.map((set) => set.id), activeOwner);
253|       if (ticket !== generation.current) return;
254|       setAdoptConfirm(false);
255|       setLegacyOpen(false);
256|       setLegacyResult(ids.length > 0 ? { kind: 'adopted', count: ids.length } : { kind: 'nothing', count: 0 });
257|       touchData();
258|       await load();
259|     } catch {
260|       if (ticket === generation.current) setLegacyError(t('workout.records.legacy.adoptError'));
261|     } finally {
262|       if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
263|     }
264|   };
265|   const undoAdoption = async () => {
266|     const activeOwner = owner;
267|     if (mutation.current || !activeOwner || legacyResult?.kind !== 'adopted' || isAccountTransitioning()) return;
268|     const ticket = generation.current;
269|     const operation = Symbol();
270|     mutation.current = operation;
271|     setEditBusy(true);
272|     setLegacyError(null);
273|     try {
274|       if ((await getWorkoutJournalOwner()) !== activeOwner || ticket !== generation.current) return;
275|       const count = await undoWorkoutSetAdoption(activeOwner);
276|       if (ticket !== generation.current) return;
277|       resetSeriesControls();
278|       setLegacyResult({ kind: 'undone', count });
279|       touchData();
280|       await load();
281|     } catch {
282|       if (ticket === generation.current) setLegacyError(t('workout.records.legacy.undoError'));
283|     } finally {
284|       if (mutation.current === operation) { mutation.current = null; setEditBusy(false); }
285|     }
286|   };
287|   const resetSeriesControls = () => { setEdit(null); setDeleteId(null); setEditError(null); };
288|   const setLine = (set: WorkoutSet) => {
289|     const id = ownExercise(set.exercise)?.id ?? set.exercise;
290|     return [
291|       set.kg !== null ? n(displayKg(set.kg, units)) + ' ' + unit : null,
292|       set.reps !== null ? repsText(set.reps) : null,
293|       set.seconds !== null ? timeText(set.seconds, id) : null,
294|     ].filter(Boolean).join(' · ');
295|   };
296|   const shareDate = async (date: string, sets: WorkoutSet[]) => {
297|     setShareError(false);
298|     const message = [formatDateLong(date, locale), ...sets.map((set) =>
299|       (ownExercise(set.exercise)?.name[locale] ?? set.exercise) + ' · ' + setLine(set))].join('\n');
300|     try {
301|       await Share.share({ message });
302|     } catch {
303|       setShareError(true);
304|     }
305|   };
306| 
307|   return (
308|     <Screen dense wide>
309|       <Stack.Screen options={{ title: '' }} />
310|       <PageHeader title={advanced ? (t('trainingCopy.history')) : t('workout.myRecords')} />
311|       <Small>{t('workout.records.legacySetsNotice')}</Small>
312|       {(legacy.length > 0 || legacyResult !== null) && (
313|         <Card style={{ gap: spacing.sm, borderLeftWidth: 4, borderLeftColor: c.textMuted }}>
314|           {legacy.length > 0 && (
315|             <>
316|               <SectionTitle>{t('workout.records.legacy.title')}</SectionTitle>
317|               <Small>{t('workout.records.legacy.intro')}</Small>
318|               <Text style={{ color: c.text, fontSize: font.body }}>{t('workout.records.legacy.count', { count: legacy.length })}</Text>
319|               <Button small variant="secondary" icon={legacyOpen ? 'chevron-up-outline' : 'chevron-down-outline'}
320|                 title={t(legacyOpen ? 'workout.records.legacy.hide' : 'workout.records.legacy.show')}
321|                 accessibilityLabel={t(legacyOpen ? 'workout.records.legacy.hide' : 'workout.records.legacy.show')}
322|                 onPress={() => setLegacyOpen(!legacyOpen)} />
323|               {legacyOpen && legacyDays.map(([date, sets]) => (
324|                 <View key={date} style={{ gap: spacing.xs }}>
325|                   <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{formatDateLong(date, locale)}</Text>
326|                   {sets.map((set) => (
327|                     <Small key={set.id}>
328|                       {(ownExercise(set.exercise)?.name[locale] ?? set.exercise) + ' · ' + t('workout.setNo', { n: set.setNo }) + ' · ' + setLine(set)}
329|                     </Small>
330|                   ))}
331|                 </View>
332|               ))}
333|               {canAdopt && owner ? (
334|                 adoptConfirm ? (
335|                   <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
336|                     <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>
337|                       {t('workout.records.legacy.confirmTitle', { count: legacy.length })}
338|                     </Text>
339|                     <Small>{t('workout.records.legacy.confirmBody')}</Small>
340|                     <Button title={t('workout.records.legacy.confirm')} disabled={editBusy}
341|                       accessibilityLabel={t('workout.records.legacy.confirmA11y', { count: legacy.length })}
342|                       onPress={() => void adoptLegacy()} />
343|                     <Button title={t('common.cancel')} variant="secondary" disabled={editBusy}
344|                       accessibilityLabel={t('workout.records.legacy.cancelA11y')}
345|                       onPress={() => setAdoptConfirm(false)} />
346|                   </View>
347|                 ) : (
348|                   <Button title={t('workout.records.legacy.adopt')} icon="person-add-outline" variant="secondary" disabled={editBusy}
349|                     accessibilityLabel={t('workout.records.legacy.adoptA11y', { count: legacy.length })}
350|                     onPress={() => { setLegacyResult(null); setLegacyError(null); setAdoptConfirm(true); }} />
351|                 )
352|               ) : (
353|                 <Small>{t('workout.records.legacy.readOnly')}</Small>
354|               )}
355|             </>
356|           )}
357|           {legacyResult && (
358|             <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.body }}>
359|               {legacyResult.kind === 'nothing'
360|                 ? t('workout.records.legacy.nothingLeft')
361|                 : t(legacyResult.kind === 'adopted' ? 'workout.records.legacy.adopted' : 'workout.records.legacy.undone', { count: legacyResult.count })}
362|             </Text>
363|           )}
364|           {legacyResult?.kind === 'adopted' && (
365|             <Button title={t('workout.records.legacy.undo')} icon="arrow-undo-outline" variant="secondary" disabled={editBusy}
366|               accessibilityLabel={t('workout.records.legacy.undoA11y')}
367|               onPress={() => void undoAdoption()} />
368|           )}
369|           {legacyError && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{legacyError}</Text>}
370|         </Card>
371|       )}
372|       <Segmented
373|         value={visibleTab}
374|         onChange={(next) => { setTab(next); setExpanded(null); resetSeriesControls(); }}
375|         options={[
376|           { value: 'dates' as const, label: t('trainingCopy.byDate') },
377|           ...(advanced ? [{ value: 'muscles' as const, label: t('trainingCopy.muscles') }] : []),
378|           { value: 'records' as const, label: t('trainingCopy.records') },
379|         ]}
380|       />
381|       {visibleTab !== 'records' && (
382|         <>
383|           <Button title={t('trainingCopy.logWorkout')} icon="add" onPress={() => router.push('/workout')} />
384|           {years.length > 0 && (
385|             <>
386|               <SectionTitle>{t('trainingCopy.year')}</SectionTitle>
387|               <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
388|                 <Chip label={t('trainingCopy.allYears')} onPress={() => { setYear(null); resetSeriesControls(); }} selected={year === null} />
389|                 {years.map((value) => (
390|                   <Chip key={value} label={value} onPress={() => { setYear(value); resetSeriesControls(); }} selected={year === value} />
391|                 ))}
392|               </View>
393|             </>
394|           )}
395|           {shareError && <Small>{t('trainingCopy.shareError')}</Small>}
396|           {visibleTab === 'dates' ? (
397|             dates.length === 0 ? <EmptyState icon="calendar-outline" text={t('trainingCopy.noDates')} /> : (
398|               dates.map(([date, sets]) => (
399|                 <Card key={date} style={{ gap: spacing.sm }}>
400|                   <Button title={formatDateLong(date, locale)} variant="secondary" icon="calendar-outline"
401|                     onPress={() => { setExpanded(expanded === date ? null : date); resetSeriesControls(); }} />
402|                   <Small>{t('trainingCopy.setCount', { n: sets.length })}</Small>
403|                   {expanded === date && (
404|                     <>
405|                       <Button title={t('trainingCopy.shareDay')} variant="secondary" icon="share-outline" onPress={() => void shareDate(date, sets)} />
406|                       {sets.map((set) => {
407|                         const name = ownExercise(set.exercise)?.name[locale] ?? set.exercise;
408|                         const timed = timedUnit(ownExercise(set.exercise)?.id ?? set.exercise) ?? 'seconds';
409|                         return (
410|                           <View key={set.id} style={{ gap: spacing.sm }}>
411|                             <Text style={{ color: c.text, fontSize: font.body }}>{name + ' · ' + t('workout.setNo', { n: set.setNo })}</Text>
412|                             <Small>{setLine(set)}</Small>
413|                             {canChange(set) && (
414|                               <>
415|                                 <Button small title={t('trainingCopy.editSet')} icon="create-outline" variant="secondary" disabled={editBusy} onPress={() => startEdit(set)} />
416|                                 <Button small title={t('trainingCopy.deleteSet')} icon="trash-outline" variant="secondary" disabled={editBusy}
417|                                   onPress={() => { resetSeriesControls(); setDeleteId(set.id); }} />
418|                                 {deleteId === set.id && (
419|                                   <>
420|                                     <Small>{t('workout.deleteConfirm')}</Small>
421|                                     {editError && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{editError}</Text>}
422|                                     <Button title={t('common.delete')} disabled={editBusy} onPress={() => void confirmDelete(set)} />
423|                                     <Button title={t('common.cancel')} disabled={editBusy} variant="secondary" onPress={resetSeriesControls} />
424|                                   </>
425|                                 )}
426|                               </>
427|                             )}
428|                             {edit?.set.id === set.id && (
429|                               <>
430|                                 {set.seconds !== null ? (
431|                                   <Field label={t(timed === 'minutes' ? 'workout.minutesLabel' : 'workout.secondsLabel')}
432|                                     keyboardType="number-pad" value={edit.time} editable={!editBusy} onChangeText={(time) => setEdit({ ...edit, time })} />
433|                                 ) : (
434|                                   <>
435|                                     <Field label={t('workout.weightLabel', { unit })} keyboardType="decimal-pad"
436|                                       value={edit.weight} editable={!editBusy} onChangeText={(weight) => setEdit({ ...edit, weight })} />
437|                                     <Field label={t('workout.repsLabel')} keyboardType="number-pad"
438|                                       value={edit.reps} editable={!editBusy} onChangeText={(reps) => setEdit({ ...edit, reps })} />
439|                                   </>
440|                                 )}
441|                                 {editError && <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{editError}</Text>}
442|                                 <Button title={t('trainingCopy.saveChanges')} disabled={editBusy} onPress={() => void saveEdit()} />
443|                                 <Button title={t('common.cancel')} disabled={editBusy} variant="secondary" onPress={() => setEdit(null)} />
444|                               </>
445|                             )}
446|                           </View>
447|                         );
448|                       })}
449|                     </>
450|                   )}
451|                 </Card>
452|               ))
453|             )
454|           ) : (
455|             byMuscle.length === 0 ? <EmptyState icon="body-outline" text={t('trainingCopy.noMuscles')} /> : (
456|               <Columns>{byMuscle.map(([muscle, sets]) => (
457|                 <Card key={muscle} style={{ gap: spacing.sm }}>
458|                   <SectionTitle>{MUSCLE_INFO[muscle].technical[locale]}</SectionTitle>
459|                   <Small>{t('trainingCopy.setCount', { n: sets.length })}</Small>
460|                   {[...new Set(sets.map(({ exercise }) => ownExercise(exercise)?.id ?? exercise))].map((id) => (
461|                     <Button key={id} title={ownExercise(id)?.name[locale] ?? id} variant="secondary"
462|                       onPress={() => router.push({ pathname: '/workout-exercise', params: { id } })} />
463|                   ))}
464|                 </Card>
465|               ))}</Columns>
466|             )
467|           )}
468|         </>
469|       )}
470|       {visibleTab === 'records' && (
471|         <>
472| 
473|           {advanced && <Button title={t('compareRecords.open')} variant="secondary" icon="swap-horizontal-outline" onPress={() => router.push('/records-compare')} />}
474|           <Button title={t('routines.title')} variant="secondary" icon="list-outline" onPress={() => router.push('/routines')} />
475| 
476|           {rows.length === 0 ? (
477|             <EmptyState icon="trophy-outline" object={HIGGSFIELD_EMPTY.records} text={t('workout.records.empty')} />
478|           ) : (
479|             // One column on phones, two from 768 dp (laptop, tablet, web).
480|             <Columns>{rows.map(({ id: exerciseId, exercise, records }) => {
481|               const name = exercise?.name[locale] ?? exerciseId;
482|               const kg = records.bestKg;
483|               const reps = records.bestReps;
484|               const oneRm = records.bestOneRm;
485|               const time = records.bestSeconds;
486|               // The values as text, used both on the card and in the screen reader label (the label replaces the
487|               // card's content for assistive tech, so it has to say everything the card shows).
488|               const weightValue = kg
489|                 ? kg.reps === null
490|                   ? t('workout.records.weightOnly', { weight: n(displayKg(kg.kg, units)), unit })
491|                   : t('workout.records.weightReps', { weight: n(displayKg(kg.kg, units)), unit, reps: repsText(kg.reps) })
492|                 : null;
493|               const repsValue = reps
494|                 ? reps.kg === null
495|                   ? repsText(reps.reps)
496|                   : t('workout.records.repsWith', { reps: repsText(reps.reps), weight: n(displayKg(reps.kg, units)), unit })
497|                 : null;
498|               const oneRmValue = oneRm ? `${n(displayKg(oneRm.value, units))} ${unit}` : null;
499|               const timeValue = time ? timeText(time.seconds, exerciseId) : null;
500|               const label = [
501|                 name,
502|                 weightValue && `${t('workout.records.bestWeight')}: ${weightValue}`,
503|                 repsValue && `${t('workout.records.bestReps')}: ${repsValue}`,
504|                 oneRmValue && `${t('workout.records.oneRm')}: ${oneRmValue}`,
505|                 timeValue && `${t('workout.records.bestTime')}: ${timeValue}`,
506|               ]
507|                 .filter((x): x is string => Boolean(x))
508|                 .join('. ');
509|               return (
510|                 <Pressable
511|                   key={exerciseId}
512|                   // An exercise no longer in the catalog has no page to open: its card only shows its marks.
513|                   disabled={!exercise}
514|                   onPress={() => { if (exercise) router.push({ pathname: '/workout-exercise', params: { id: exercise.id } }); }}
515|                   accessibilityRole={exercise ? 'button' : 'text'}
516|                   accessibilityLabel={exercise ? label : `${label}. ${t('workout.records.unknownExercise')}`}
517|                   style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, minHeight: 48 })}
518|                 >
519|                   <Card style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.sm }}>
520|                     <View style={{ gap: 2 }}>
521|                       <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{name}</Text>
522|                       <Small>{exercise ? t(`workout.zone.${exercise.zone}`) : t('workout.records.unknownExercise')}</Small>
523|                     </View>
524|                     {kg && (
525|                       <View style={{ gap: 2 }}>
526|                         <Text style={{ color: c.text, fontSize: font.body }}>
527|                           <Text style={{ fontWeight: '600' }}>{`${t('workout.records.bestWeight')}: `}</Text>
528|                           {weightValue}
529|                         </Text>
530|                         <Small>{t('workout.records.onDate', { date: formatDateLong(kg.date, locale) })}</Small>
531|                       </View>
532|                     )}
533|                     {reps && (
534|                       <View style={{ gap: 2 }}>
535|                         <Text style={{ color: c.text, fontSize: font.body }}>
536|                           <Text style={{ fontWeight: '600' }}>{`${t('workout.records.bestReps')}: `}</Text>
537|                           {repsValue}
538|                         </Text>
539|                         <Small>{t('workout.records.onDate', { date: formatDateLong(reps.date, locale) })}</Small>
540|                       </View>
541|                     )}
542|                     {oneRm && (
543|                       <View style={{ gap: 2 }}>
544|                         <Text style={{ color: c.text, fontSize: font.body }}>
545|                           <Text style={{ fontWeight: '600' }}>{`${t('workout.records.oneRm')}: `}</Text>
546|                           {oneRmValue}
547|                         </Text>
548|                         <Small>{t('workout.records.onDate', { date: formatDateLong(oneRm.date, locale) })}</Small>
549|                       </View>
550|                     )}
551|                     {time && (
552|                       <View style={{ gap: 2 }}>
553|                         <Text style={{ color: c.text, fontSize: font.body }}>
554|                           <Text style={{ fontWeight: '600' }}>{`${t('workout.records.bestTime')}: `}</Text>
555|                           {timeValue}
556|                         </Text>
557|                         <Small>{t('workout.records.onDate', { date: formatDateLong(time.date, locale) })}</Small>
558|                       </View>
559|                     )}
560|                   </Card>
561|                 </Pressable>
562|               );
563|             })}</Columns>
564|           )}
565| 
566|           {rows.length > 0 && <Small>{t('workout.records.oneRmNote')}</Small>}
567|         </>
568|       )}
569|     </Screen>
570|   );
571| }
```

### FILE: src/app/share.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import * as Sharing from 'expo-sharing';
  3| import { useFocusEffect, useLocalSearchParams } from 'expo-router';
  4| import { useCallback, useRef, useState } from 'react';
  5| import { useTranslation } from 'react-i18next';
  6| import { Image, Platform, useWindowDimensions, View } from 'react-native';
  7| import { Text } from '../components/typography';
  8| import { captureRef, releaseCapture } from 'react-native-view-shot';
  9| 
 10| import { SHARE_PHOTO } from '../components/higgsfieldFotos';
 11| import { Body, Button, Card, Chip, Divider, ErrorNote, InfoNote, PageHeader, Screen, SectionTitle, Small, SwitchRow } from '../components/ui';
 12| import { BRAND } from '../config';
 13| import { getEntriesForDate, listLoggedDays } from '../db/repo';
 14| import { currentLocale } from '../i18n';
 15| import { dateParam, todayKey } from '../lib/dates';
 16| import { withHeavyMediaReleased } from '../lib/heavyMedia';
 17| import { loadKeepingData } from '../lib/loadGuard';
 18| import { formatDateFull, formatDateLong, formatNumber } from '../lib/format';
 19| import { sumTotals } from '../lib/nutrition';
 20| import { useApp } from '../store/app';
 21| import { DEFAULT_SHARE_OPTIONS, SHARE_PHRASES, shareCardContent, STORY_SIZE, type ShareCardOptions } from '../lib/shareCard';
 22| import { computeStreak } from '../lib/streak';
 23| import type { MacroTotals } from '../lib/types';
 24| import { font, FONT_SERIF, spacing, useColors } from '../theme';
 25| 
 26| // The card is a photograph (Higgsfield, 29 Nov 2026): a fruit bowl at the bottom and an empty cream wall above it, where the text goes,
 27| // in the brand's deep green (about 10:1 on the wall). The same in light and dark mode: the image is the same wherever it is shared.
 28| const CARD_BG = '#F1E6D6';
 29| const CARD_INK = '#183E33';
 30| const CARD_MUTED = '#3C574C';
 31| const CARD_ACCENT = '#B74426';
 32| 
 33| /**
 34|  * A 9:16 card of the day for Instagram/WhatsApp Stories. Shown first as a preview; the image is only
 35|  * made when the user taps Share, goes out through the system share sheet (never posted by the app),
 36|  * and the temporary file is released afterwards.
 37|  */
 38| export default function ShareScreen() {
 39|   const { t } = useTranslation();
 40|   const c = useColors();
 41|   const locale = currentLocale();
 42|   const params = useLocalSearchParams<{ date?: string }>();
 43|   const date = dateParam(params.date);
 44|   const { width: screenWidth } = useWindowDimensions();
 45|   const cardWidth = Math.min(screenWidth - spacing.lg * 2, 320);
 46|   const cardRef = useRef<View>(null);
 47|   const hideNumbers = useApp((st) => st.hideNumbers);
 48|   const [options, setOptions] = useState<ShareCardOptions>(DEFAULT_SHARE_OPTIONS);
 49|   const [totals, setTotals] = useState<MacroTotals>({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
 50|   const [streakDays, setStreakDays] = useState(0);
 51|   const [sharing, setSharing] = useState(false);
 52|   const [error, setError] = useState(false);
 53| 
 54|   /** Reading the day failed: say so, and never offer to share a card of zeros that is not the real day. */
 55|   const [loadError, setLoadError] = useState(false);
 56|   const [dayRead, setDayRead] = useState(false);
 57|   const load = useCallback(() => {
 58|     const today = todayKey();
 59|     void loadKeepingData(
 60|       () => Promise.all([getEntriesForDate(date), listLoggedDays(today)]),
 61|       ([entries, days]) => {
 62|         setTotals(sumTotals(entries));
 63|         // The streak is about today; an older day's card doesn't show it.
 64|         setStreakDays(date === today ? computeStreak(days, today).days : 0);
 65|         setDayRead(true);
 66|       },
 67|       setLoadError,
 68|     );
 69|   }, [date]);
 70|   useFocusEffect(load);
 71| 
 72|   const content = shareCardContent(options, totals, streakDays, hideNumbers);
 73|   const toggle = (key: 'numbers' | 'streak') => (on: boolean) => setOptions((o) => ({ ...o, [key]: on }));
 74| 
 75|   const share = async () => {
 76|     setError(false);
 77|     setSharing(true);
 78|     let uri: string | null = null;
 79|     try {
 80|       uri = await captureRef(cardRef, {
 81|         format: 'png',
 82|         width: STORY_SIZE.width,
 83|         height: STORY_SIZE.height,
 84|         result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile',
 85|         fileName: 'comefeliz-dia',
 86|       });
 87|       if (Platform.OS === 'web') {
 88|         const link = document.createElement('a');
 89|         link.href = uri;
 90|         link.download = 'come-feliz.png';
 91|         link.click();
 92|       } else {
 93|         if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
 94|         const captured = uri;
 95|         await withHeavyMediaReleased(() => Sharing.shareAsync(captured, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: t('share.title') }));
 96|       }
 97|     } catch (e) {
 98|       console.warn('Share card failed', e);
 99|       setError(true);
100|     } finally {
101|       if (uri && Platform.OS !== 'web') releaseCapture(uri);
102|       setSharing(false);
103|     }
104|   };
105| 
106|   const s = cardWidth / 320;
107|   const f = (n: number) => formatNumber(n, locale);
108| 
109|   return (
110|     <Screen>
111|       <PageHeader title={t('share.title')} />
112|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
113|       <SectionTitle>{t('share.preview')}</SectionTitle>
114|       <View style={{ alignItems: 'center' }}>
115|         {/* The card itself: everything inside this view is what gets shared. */}
116|         <View
117|           ref={cardRef}
118|           collapsable={false}
119|           accessible
120|           accessibilityLabel={`${t('share.previewLabel')}: ${t(content.headlineKey)}${content.numbers ? `, ${f(content.numbers.kcal)} ${t('common.kcal')}` : ''}${
121|             content.streakDays !== null ? `, ${t('streak.days', { count: content.streakDays })}` : ''
122|           }, ${formatDateLong(date, locale)}`}
123|           style={{ width: cardWidth, height: (cardWidth * 16) / 9, borderRadius: 16 * s, overflow: 'hidden', backgroundColor: CARD_BG }}
124|         >
125|           {/* The photograph is inside the captured view, so it goes out with the image; decoration only. */}
126|           <Image
127|             source={SHARE_PHOTO}
128|             accessible={false}
129|             accessibilityElementsHidden
130|             importantForAccessibility="no"
131|             resizeMode="cover"
132|             style={{ position: 'absolute', left: 0, top: 0, width: cardWidth, height: (cardWidth * 16) / 9 }}
133|           />
134|           {/* Text in the upper half (the empty wall); the lower half is the fruit bowl. */}
135|           <View style={{ flex: 1, padding: 24 * s, gap: 22 * s }}>
136|             <View style={{ gap: 6 * s }}>
137|               <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
138|                 <Ionicons name="leaf-outline" size={22 * s} color={CARD_INK} accessibilityElementsHidden importantForAccessibility="no" />
139|                 <Text style={{ color: CARD_INK, fontSize: 14 * s, fontWeight: '700', letterSpacing: 2.5 * s, textTransform: 'uppercase' }}>{BRAND.appName}</Text>
140|               </View>
141|               <Text style={{ color: CARD_MUTED, fontSize: 13 * s, fontWeight: '700' }}>{formatDateFull(date, locale)}</Text>
142|             </View>
143| 
144|             <View style={{ gap: 16 * s, maxWidth: '92%' }}>
145|               {/* 32 keeps «mi alimentación» on one line, as on the board. */}
146|               <Text style={{ color: CARD_INK, fontFamily: FONT_SERIF, fontSize: 32 * s, fontWeight: '400', lineHeight: 38 * s }}>{t(content.headlineKey)}</Text>
147|               {content.numbers && (
148|                 <View style={{ gap: 4 * s }}>
149|                   <Text style={{ color: CARD_INK, fontSize: 28 * s, fontWeight: '700' }}>
150|                     {f(content.numbers.kcal)} {t('common.kcal')}
151|                   </Text>
152|                   <Text style={{ color: CARD_MUTED, fontSize: 14 * s, fontWeight: '600' }}>
153|                     {`${t('macros.proteinShort')} ${f(content.numbers.protein)} g · ${t('macros.carbsShort')} ${f(content.numbers.carbs)} g · ${t('macros.fatShort')} ${f(content.numbers.fat)} g`}
154|                   </Text>
155|                 </View>
156|               )}
157|               {content.streakDays !== null && (
158|                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
159|                   <Ionicons name="flame" size={18 * s} color={CARD_ACCENT} accessibilityElementsHidden importantForAccessibility="no" />
160|                   <Text style={{ color: CARD_INK, fontSize: 16 * s, fontWeight: '700' }}>{t('streak.days', { count: content.streakDays })}</Text>
161|                 </View>
162|               )}
163|               {/* The flag of the board; the other two phrases already end with it. */}
164|               {options.phrase === 'logged' && <Text style={{ fontSize: 30 * s }}>🇩🇴</Text>}
165|             </View>
166|           </View>
167|         </View>
168|       </View>
169| 
170|       <View style={{ gap: spacing.sm }}>
171|         <Text style={{ color: c.text, fontSize: font.small, fontWeight: '700' }}>{t('share.phraseTitle')}</Text>
172|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
173|           {SHARE_PHRASES.map((p) => (
174|             <Chip key={p} tone="strong" label={t(`share.phrase.${p}`)} selected={options.phrase === p} onPress={() => setOptions((o) => ({ ...o, phrase: p }))} />
175|           ))}
176|         </View>
177|       </View>
178| 
179|       <Card style={{ paddingVertical: spacing.xs }}>
180|         {!hideNumbers && <SwitchRow title={t('share.numbers')} subtitle={t('share.numbersHint')} value={options.numbers} onValueChange={toggle('numbers')} />}
181|         {streakDays > 0 && (
182|           <>
183|             {!hideNumbers && <Divider />}
184|             <SwitchRow title={t('share.streak')} value={options.streak} onValueChange={toggle('streak')} />
185|           </>
186|         )}
187|       </Card>
188| 
189|       <InfoNote icon="lock-closed-outline" title={t('share.youDecideTitle')} text={t('share.youDecide')} />
190| 
191|       <Button title={Platform.OS === 'web' ? t('share.download') : t('share.share')} icon="share-outline" onPress={share} loading={sharing} disabled={!dayRead} />
192|       {error && (
193|         <Body style={{ color: c.danger }} accessibilityLiveRegion="polite">
194|           {t('share.error')}
195|         </Body>
196|       )}
197|       <Small>{t('share.privacy')}</Small>
198|     </Screen>
199|   );
200| }
```

### FILE: src/app/weekly-review.tsx (commit 47bdf025)
```tsx
  1| import { Stack, useFocusEffect } from 'expo-router';
  2| import { useCallback, useRef, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { MacrosLockedScreen, useMacrosAdvanced } from '../components/MacrosLock';
  8| import { Button, Card, Chip, ErrorNote, Field, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
  9| import { getDailyTotals, kvGet, kvSet, kvSetMany, listCompleteDays, listWeights } from '../db/repo';
 10| import { currentLocale } from '../i18n';
 11| import { fromDateKey, todayKey } from '../lib/dates';
 12| import { loadKeepingData } from '../lib/loadGuard';
 13| import { formatNumber } from '../lib/format';
 14| import { weightTrend, type TrendPoint } from '../lib/trend';
 15| import type { Goals } from '../lib/types';
 16| import { displayWeight, inputWeightToKg, parseDecimal, weightUnit } from '../lib/units';
 17| import { goalOutOfRange, sanitizeGoals } from '../lib/validate';
 18| import {
 19|   acceptedState,
 20|   estimateExpenditure,
 21|   estimateGoalDate,
 22|   MAX_CHANGE_KCAL,
 23|   MIN_LOGGED_DAYS,
 24|   MIN_WEIGH_INS,
 25|   MIN_WEIGH_SPAN_DAYS,
 26|   proposeGoals,
 27|   reviewWeekKey,
 28|   reviewWindow,
 29|   sanitizeReviewDay,
 30|   sanitizeReviewState,
 31|   sanitizeTargetWeight,
 32|   showGoalCard,
 33|   undoneState,
 34|   type Expenditure,
 35|   type ReviewState,
 36| } from '../lib/weeklyReview';
 37| import { useApp } from '../store/app';
 38| import { font, spacing, useColors } from '../theme';
 39| 
 40| /**
 41|  * «Revisión semanal» (Avanzado, improvements 2, 3 and 4): the estimated expenditure from what was
 42|  * eaten and how the weight trend moved over two weeks, a proposal for the calorie goal (at most
 43|  * 150 kcal a week, only if the person accepts it; it can be undone or the review paused), and the
 44|  * estimated date to reach a goal weight, as a range. Rules: src/lib/weeklyReview.ts.
 45|  */
 46| 
 47| const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0] as const;
 48| 
 49| type Data = { expenditure: Expenditure; trend: TrendPoint[]; state: ReviewState; reviewDay: number; targetKg: number | null };
 50| 
 51| /** Macros Avanzada (audit E4): checked here, not only by the row on Hoy, so a link never opens it without access. */
 52| export default function WeeklyReviewScreen() {
 53|   return useMacrosAdvanced() ? <WeeklyReview /> : <MacrosLockedScreen feature="weeklyReview" />;
 54| }
 55| 
 56| function WeeklyReview() {
 57|   const { t } = useTranslation();
 58|   const c = useColors();
 59|   const locale = currentLocale();
 60|   const profile = useApp((s) => s.profile);
 61|   const goals = useApp((s) => s.goals);
 62|   const busy = useRef(false);
 63|   const [data, setData] = useState<Data | null>(null);
 64|   const [targetText, setTargetText] = useState('');
 65|   const today = todayKey();
 66| 
 67|   /** Reading the data for the review failed: say so, keep what is on screen and offer to try again. */
 68|   const [loadError, setLoadError] = useState(false);
 69|   const reload = useCallback(
 70|     () =>
 71|       loadKeepingData(
 72|         () => {
 73|           const { from, to } = reviewWindow(today);
 74|           return Promise.all([
 75|             getDailyTotals(from, to),
 76|             listCompleteDays(from, to),
 77|             listWeights(),
 78|             kvGet<unknown>('weeklyReview'),
 79|             kvGet<unknown>('weeklyReviewDay'),
 80|             kvGet<unknown>('targetWeightKg'),
 81|           ]);
 82|         },
 83|         ([totals, complete, weights, rawState, rawDay, rawTarget]) => {
 84|           const trend = weightTrend(weights);
 85|           const targetKg = sanitizeTargetWeight(rawTarget);
 86|           setData({
 87|             expenditure: estimateExpenditure({ today, intake: totals, completeDays: complete, trend }),
 88|             trend,
 89|             state: sanitizeReviewState(rawState, sanitizeGoals),
 90|             reviewDay: sanitizeReviewDay(rawDay),
 91|             targetKg,
 92|           });
 93|           if (targetKg !== null && profile) setTargetText(formatNumber(displayWeight(targetKg, profile.units), locale, 1));
 94|         },
 95|         setLoadError,
 96|       ),
 97|     [today, profile, locale],
 98|   );
 99| 
100|   useFocusEffect(
101|     useCallback(() => {
102|       reload();
103|     }, [reload]),
104|   );
105| 
106|   if (!data || !profile || !goals) {
107|     return loadError ? (
108|       <Screen>
109|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />
110|       </Screen>
111|     ) : (
112|       <Loading />
113|     );
114|   }
115| 
116|   const n = (v: number, d = 0) => formatNumber(v, locale, d);
117|   /** «-0,3 kg», «+0,2 lb» or «0 kg» (to one decimal, with a sign only when it moved). */
118|   const weeklyChange = (kg: number) => {
119|     const v = Math.round(displayWeight(kg, profile.units) * 10) / 10;
120|     return `${v > 0 ? '+' : ''}${n(v, 1)} ${unit}`;
121|   };
122|   const unit = weightUnit(profile.units);
123|   const week = reviewWeekKey(today, data.reviewDay);
124|   const doneThisWeek = data.state.week === week;
125|   const e = data.expenditure;
126|   const proposal = e.ok ? proposeGoals({ expenditureKcal: e.kcal, avgIntake: e.avgIntake, profile, goals, now: fromDateKey(today) }) : null;
127| 
128|   /**
129|    * The new goals and the review state are written in one transaction: either both change or neither,
130|    * so a failure can never leave an accepted review without its goal (or the reverse). A second tap while
131|    * one is running is ignored.
132|    */
133|   const commit = async (nextGoals: Goals | null, state: ReviewState) => {
134|     if (busy.current) return;
135|     busy.current = true;
136|     try {
137|       await (nextGoals ? kvSetMany({ goals: nextGoals, weeklyReview: state }) : kvSet('weeklyReview', state));
138|       if (nextGoals) useApp.setState({ goals: nextGoals });
139|       setData((d) => d && { ...d, state });
140|     } catch {
141|       Alert.alert(t('review.saveError'));
142|     } finally {
143|       busy.current = false;
144|     }
145|   };
146|   const accept = async (next: Goals) => {
147|     if (goalOutOfRange(next)) {
148|       Alert.alert(t('settings.goalsOutOfRange'));
149|       return;
150|     }
151|     await commit(next, acceptedState(data.state, week, goals));
152|   };
153|   const keep = () => commit(null, { ...data.state, week, previous: null });
154|   const undo = async () => {
155|     if (!data.state.previous || goalOutOfRange(data.state.previous)) return;
156|     await commit(data.state.previous, undoneState(data.state));
157|   };
158|   const setPaused = (paused: boolean) => commit(null, { ...data.state, paused });
159|   const setReviewDay = async (day: number) => {
160|     await kvSet('weeklyReviewDay', day);
161|     setData((d) => d && { ...d, reviewDay: day });
162|   };
163| 
164|   const targetValue = parseDecimal(targetText);
165|   const targetKgInput = Number.isFinite(targetValue) ? inputWeightToKg(targetValue, profile.units) : NaN;
166|   const targetValid = sanitizeTargetWeight(targetKgInput) !== null;
167|   const saveTarget = async () => {
168|     if (!targetValid) return;
169|     const kg = Math.round(targetKgInput * 10) / 10;
170|     await kvSet('targetWeightKg', kg);
171|     setData((d) => d && { ...d, targetKg: kg });
172|   };
173| 
174|   const goalDate = estimateGoalDate({ today, trend: data.trend, targetKg: data.targetKg });
175|   const monthYear = (key: string) => {
176|     const [y, m] = key.split('-').map(Number);
177|     return new Intl.DateTimeFormat(locale === 'es' ? 'es-DO' : 'en-US', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1));
178|   };
179| 
180|   return (
181|     <Screen>
182|       <Stack.Screen options={{ title: '' }} />
183|       <PageHeader eyebrow={t('review.eyebrow')} title={t('review.title')} subtitle={t('review.subtitle')} />
184|       {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />}
185| 
186|       {/* Estimated expenditure. */}
187|       <Card style={{ gap: spacing.sm }}>
188|         <SectionTitle>{t('review.expenditure')}</SectionTitle>
189|         {e.ok ? (
190|           <>
191|             <Text style={{ color: c.text, fontSize: font.hero, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
192|               {n(e.kcal)}
193|               <Text style={{ color: c.textMuted, fontSize: font.body, fontWeight: '400' }}>{` ${t('review.kcalDay')}`}</Text>
194|             </Text>
195|             <Small>
196|               {t('review.expenditureHow', {
197|                 intake: n(e.avgIntake),
198|                 days: e.days,
199|                 change: weeklyChange(e.kgPerWeek),
200|               })}
201|             </Small>
202|             {!e.usedComplete && <Small>{t('review.completeTip')}</Small>}
203|           </>
204|         ) : e.reason === 'data' ? (
205|           <>
206|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('review.needData')}</Text>
207|             <Small>{t('review.loggedProgress', { n: e.logged, total: MIN_LOGGED_DAYS })}</Small>
208|             <Small>{t('review.weighInProgress', { n: e.weighIns, total: MIN_WEIGH_INS })}</Small>
209|             {e.weighIns >= MIN_WEIGH_INS && e.spanDays < MIN_WEIGH_SPAN_DAYS && <Small>{t('review.weighInSpread', { days: MIN_WEIGH_SPAN_DAYS })}</Small>}
210|           </>
211|         ) : (
212|           <Text style={{ color: c.text, fontSize: font.body }}>{t('review.implausible')}</Text>
213|         )}
214|       </Card>
215| 
216|       {/* The goal: a proposal the person accepts, or not. */}
217|       {showGoalCard(proposal !== null, data.state, doneThisWeek) && (
218|         <Card style={{ gap: spacing.md }}>
219|           <SectionTitle>{t('review.goalTitle')}</SectionTitle>
220|           {data.state.paused ? (
221|             <>
222|               <Text style={{ color: c.text, fontSize: font.body }}>{t('review.pausedText')}</Text>
223|               <Button title={t('review.resume')} variant="secondary" icon="play" onPress={() => setPaused(false)} />
224|             </>
225|           ) : doneThisWeek ? (
226|             <>
227|               <Text style={{ color: c.text, fontSize: font.body }}>{data.state.previous ? t('review.acceptedText', { kcal: n(goals.kcal) }) : t('review.keptText')}</Text>
228|               {data.state.previous && <Button title={t('review.undo')} variant="secondary" icon="arrow-undo" onPress={undo} />}
229|               <Small>{t('review.nextWeek')}</Small>
230|             </>
231|           ) : !proposal ? null : proposal.kind === 'lowIntake' ? (
232|             <>
233|               <Text style={{ color: c.text, fontSize: font.body }}>{t('review.lowIntake', { intake: n(e.ok ? e.avgIntake : 0), kcal: n(goals.kcal) })}</Text>
234|               <Button title={t('review.done')} icon="checkmark" onPress={keep} />
235|             </>
236|           ) : proposal.kind === 'belowResting' ? (
237|             <>
238|               <Text style={{ color: c.text, fontSize: font.body }}>{t('review.belowResting', { kcal: n(e.ok ? e.kcal : 0), resting: n(proposal.restingKcal) })}</Text>
239|               <Button title={t('review.done')} icon="checkmark" onPress={keep} />
240|             </>
241|           ) : proposal.kind === 'keep' ? (
242|             <>
243|               <Text style={{ color: c.text, fontSize: font.body }}>{t('review.keepText', { kcal: n(goals.kcal) })}</Text>
244|               <Button title={t('review.done')} icon="checkmark" onPress={keep} />
245|             </>
246|           ) : (
247|             <>
248|               <View accessible accessibilityLabel={t('review.proposalA11y', { from: n(goals.kcal), to: n(proposal.goals.kcal) })} style={{ gap: 2 }}>
249|                 <Small>{t('review.current', { kcal: n(goals.kcal) })}</Small>
250|                 <Text style={{ color: c.text, fontSize: font.title, fontWeight: '600' }}>
251|                   {t('review.proposed', { kcal: n(proposal.goals.kcal), delta: `${proposal.delta > 0 ? '+' : ''}${n(proposal.delta)}` })}
252|                 </Text>
253|                 <Small>
254|                   {`${t('macros.protein')} ${n(proposal.goals.protein)} g · ${t('macros.carbs')} ${n(proposal.goals.carbs)} g · ${t('macros.fat')} ${n(proposal.goals.fat)} g`}
255|                 </Small>
256|               </View>
257|               <Text style={{ color: c.text, fontSize: font.body }}>
258|                 {t(`review.why.${profile.goal}`, { target: n(proposal.target) })}
259|                 {proposal.capped ? ` ${t('review.capped', { max: MAX_CHANGE_KCAL })}` : ''}
260|               </Text>
261|               {goals.custom && <Small>{t('review.customNote')}</Small>}
262|               <Button title={t('review.accept')} icon="checkmark" onPress={() => accept(proposal.goals)} />
263|               <Button title={t('review.keep')} variant="secondary" onPress={keep} />
264|             </>
265|           )}
266|           {!data.state.paused && (
267|             <>
268|               <Button title={t('review.pause')} variant="ghost" small icon="pause" onPress={() => setPaused(true)} />
269|               <Small>{t('review.pauseHint')}</Small>
270|             </>
271|           )}
272|         </Card>
273|       )}
274| 
275|       {/* Estimated date to reach the goal weight. */}
276|       <Card style={{ gap: spacing.md }}>
277|         <SectionTitle>{t('review.dateTitle')}</SectionTitle>
278|         <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
279|           <Field
280|             label={t('review.targetWeight')}
281|             value={targetText}
282|             onChangeText={setTargetText}
283|             keyboardType="decimal-pad"
284|             suffix={unit}
285|             containerStyle={{ flex: 1 }}
286|             error={targetText !== '' && !targetValid ? t('review.targetInvalid') : null}
287|           />
288|           <Button title={t('common.save')} small onPress={saveTarget} disabled={!targetValid} style={{ minHeight: 48 }} />
289|         </View>
290|         <Text style={{ color: c.text, fontSize: font.body }}>
291|           {goalDate.ok
292|             ? monthYear(goalDate.earliest) === monthYear(goalDate.latest)
293|               ? t('review.dateSame', { month: monthYear(goalDate.earliest) })
294|               : t('review.dateRange', { from: monthYear(goalDate.earliest), to: monthYear(goalDate.latest) })
295|             : t(`review.dateNo.${goalDate.reason}`)}
296|         </Text>
297|         {goalDate.ok && <Small>{t('review.dateNote')}</Small>}
298|       </Card>
299| 
300|       {/* Which day of the week the review is ready. */}
301|       <View style={{ gap: spacing.sm }}>
302|         <SectionTitle>{t('review.day')}</SectionTitle>
303|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
304|           {WEEKDAYS.map((d) => (
305|             <Chip key={d} tone="strong" label={t(`review.weekday.${d}`)} selected={data.reviewDay === d} onPress={() => setReviewDay(d)} />
306|           ))}
307|         </View>
308|       </View>
309|       <Small>{t('review.disclaimer')}</Small>
310|     </Screen>
311|   );
312| }
```

### FILE: src/app/weight.tsx (commit b81cd5c0)
```tsx
  1| import { useFocusEffect } from 'expo-router';
  2| import { memo, useCallback, useEffect, useMemo, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { StyleSheet, View, type ListRenderItemInfo } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { LineChart } from '../components/charts';
  8| import { CardRow, ListScreen } from '../components/ListScreen';
  9| import { WeightTrendNote } from '../components/WeightTrendNote';
 10| import { Button, Card, EmptyState, ErrorNote, Field, IconButton, PageHeader, SectionTitle, Small } from '../components/ui';
 11| import { deleteWeight, listWeights, moveWeight, setWeight, type WeightRow } from '../db/repo';
 12| import { currentLocale } from '../i18n';
 13| import { addDays, fromDateKey, todayKey } from '../lib/dates';
 14| import { loadKeepingData } from '../lib/loadGuard';
 15| import { formatDateLong, formatDateShort, formatDayMonth, formatNumber } from '../lib/format';
 16| import { type TrendPoint, trendShown, weightTrend } from '../lib/trend';
 17| import type { Locale, UnitSystem } from '../lib/types';
 18| import { displayWeight, editedWeightKg, inputWeightToKg, parseDecimal, weightUnit } from '../lib/units';
 19| import { useApp } from '../store/app';
 20| import { font, radius, spacing, useColors } from '../theme';
 21| 
 22| const formatWeight = (kg: number, units: UnitSystem, locale: Locale) =>
 23|   `${formatNumber(displayWeight(kg, units), locale, 1)} ${weightUnit(units)}`;
 24| 
 25| const keyExtractor = (row: WeightRow) => row.date;
 26| 
 27| /** Limits of a weigh-in, in kg (the same as the profile's). */
 28| const MIN_KG = 30;
 29| const MAX_KG = 300;
 30| /** How long «Deshacer» stays after deleting a weigh-in. */
 31| const UNDO_MS = 10_000;
 32| 
 33| type Edit = { date: string; newDate: string; text: string };
 34| 
 35| export default function WeightScreen() {
 36|   const { t } = useTranslation();
 37|   const c = useColors();
 38|   const locale = currentLocale();
 39|   const profile = useApp((s) => s.profile);
 40|   const saveProfile = useApp((s) => s.saveProfile);
 41|   const units = profile?.units ?? 'metric';
 42|   const unit = weightUnit(units);
 43|   const [rows, setRows] = useState<WeightRow[]>([]);
 44|   /** What was typed; null until the person types, so the field shows the last weight ready to save. */
 45|   const [typed, setText] = useState<string | null>(null);
 46|   const [saving, setSaving] = useState(false);
 47| 
 48|   /** Reading the weigh-ins failed: say so instead of showing an empty list, and keep what is on screen. */
 49|   const [loadError, setLoadError] = useState(false);
 50|   const reload = useCallback(() => loadKeepingData(listWeights, setRows, setLoadError), []);
 51| 
 52|   useFocusEffect(
 53|     useCallback(() => {
 54|       reload();
 55|     }, [reload]),
 56|   );
 57| 
 58|   // Rows go from the oldest to the newest: the last one is the latest weigh-in.
 59|   const lastShown = rows.length > 0 ? String(Math.round(displayWeight(rows[rows.length - 1].kg, units) * 10) / 10) : '';
 60|   const text = typed ?? lastShown;
 61|   const value = parseDecimal(text);
 62|   // Validate in kg with the same limits as the profile, whatever unit was typed.
 63|   const typedKg = inputWeightToKg(value, units);
 64|   const valid = Number.isFinite(typedKg) && typedKg >= 30 && typedKg <= 300;
 65| 
 66|   const save = async () => {
 67|     if (!valid) return;
 68|     setSaving(true);
 69|     try {
 70|       const kg = Math.round(typedKg * 100) / 100;
 71|       await setWeight(todayKey(), kg);
 72|       // Keep the profile (and calculated goals) in sync with the latest weight.
 73|       if (profile) await saveProfile({ ...profile, weightKg: kg });
 74|       setText(null);
 75|       await reload();
 76|     } finally {
 77|       setSaving(false);
 78|     }
 79|   };
 80| 
 81|   /** The weigh-in being edited, the one asking «¿Borrar?», and the last one deleted (for «Deshacer»). */
 82|   const [editing, setEditing] = useState<Edit | null>(null);
 83|   const [confirming, setConfirming] = useState<string | null>(null);
 84|   const [undo, setUndo] = useState<WeightRow | null>(null);
 85| 
 86|   useEffect(() => {
 87|     if (!undo) return;
 88|     const timer = setTimeout(() => setUndo(null), UNDO_MS);
 89|     return () => clearTimeout(timer);
 90|   }, [undo]);
 91| 
 92|   /** The profile (and calculated goals) follow the latest weigh-in, whatever changed. */
 93|   const syncProfile = useCallback(
 94|     async (list: WeightRow[]) => {
 95|       const latest = list[list.length - 1];
 96|       if (profile && latest && profile.weightKg !== latest.kg) await saveProfile({ ...profile, weightKg: latest.kg });
 97|     },
 98|     [profile, saveProfile],
 99|   );
100| 
101|   const remove = useCallback(
102|     async (row: WeightRow) => {
103|       setConfirming(null);
104|       await deleteWeight(row.date);
105|       const remaining = await listWeights();
106|       await syncProfile(remaining);
107|       setRows(remaining);
108|       setUndo(row);
109|     },
110|     [syncProfile],
111|   );
112| 
113|   const restore = async () => {
114|     if (!undo) return;
115|     await setWeight(undo.date, undo.kg);
116|     const list = await listWeights();
117|     await syncProfile(list);
118|     setRows(list);
119|     setUndo(null);
120|   };
121| 
122|   const saveEdit = useCallback(
123|     async (edit: Edit) => {
124|       const original = rows.find((r) => r.date === edit.date);
125|       if (!original) return;
126|       // Only the date moved: keep the stored value exactly (no rounding through the shown text).
127|       const shown = formatNumber(displayWeight(original.kg, units), locale, 1).replace(/,/g, '');
128|       const kg = editedWeightKg(original.kg, edit.text, shown, units);
129|       if (!(kg >= MIN_KG && kg <= MAX_KG)) return;
130|       if (edit.newDate !== edit.date && rows.some((r) => r.date === edit.newDate)) return;
131|       // One transaction: a failure never loses the weigh-in.
132|       await moveWeight(edit.date, edit.newDate, kg);
133|       const list = await listWeights();
134|       await syncProfile(list);
135|       setRows(list);
136|       setEditing(null);
137|     },
138|     [rows, units, locale, syncProfile],
139|   );
140| 
141|   const history = useMemo(() => [...rows].reverse(), [rows]);
142|   const trend = useMemo(() => weightTrend(rows), [rows]);
143|   const lastIndex = history.length - 1;
144| 
145|   const taken = useMemo(() => new Set(rows.map((r) => r.date)), [rows]);
146|   const renderItem = useCallback(
147|     ({ item, index }: ListRenderItemInfo<WeightRow>) => (
148|       <HistoryRow
149|         row={item}
150|         first={index === 0}
151|         last={index === lastIndex}
152|         units={units}
153|         locale={locale}
154|         edit={editing?.date === item.date ? editing : null}
155|         confirming={confirming === item.date}
156|         dateTaken={!!editing && editing.date === item.date && editing.newDate !== item.date && taken.has(editing.newDate)}
157|         onEdit={(row) => {
158|           setConfirming(null);
159|           setEditing({ date: row.date, newDate: row.date, text: formatNumber(displayWeight(row.kg, units), locale, 1).replace(/,/g, '') });
160|         }}
161|         onEditChange={setEditing}
162|         onEditSave={saveEdit}
163|         onEditCancel={() => setEditing(null)}
164|         onAskDelete={(row) => {
165|           setEditing(null);
166|           setConfirming(row.date);
167|         }}
168|         onDelete={remove}
169|         onCancelDelete={() => setConfirming(null)}
170|       />
171|     ),
172|     [lastIndex, units, locale, remove, editing, confirming, taken, saveEdit],
173|   );
174| 
175|   const first = rows[0];
176|   const last = rows[rows.length - 1];
177|   const diff = first && last ? displayWeight(last.kg, units) - displayWeight(first.kg, units) : 0;
178| 
179|   return (
180|     <ListScreen
181|       data={history}
182|       keyExtractor={keyExtractor}
183|       renderItem={renderItem}
184|       initialNumToRender={10}
185|       ListHeaderComponent={
186|         <View style={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
187|           <PageHeader title={t('weight.title')} />
188|           {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />}
189|           {/* The board's green card to log today's weight, the last one ready in the field. */}
190|           <View style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.surfaceAlt }}>
191|             <SectionTitle>{t('weight.logTitle')}</SectionTitle>
192|             <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
193|               <Field
194|                 value={text}
195|                 onChangeText={setText}
196|                 keyboardType="decimal-pad"
197|                 suffix={unit}
198|                 placeholder={last ? String(displayWeight(last.kg, units)) : ''}
199|                 containerStyle={{ flex: 1 }}
200|                 accessibilityLabel={t('weight.logTitle')}
201|                 onSubmitEditing={save}
202|               />
203|               <Button title={t('common.save')} onPress={save} loading={saving} disabled={!valid} />
204|             </View>
205|           </View>
206|           {first && last && (
207|             <>
208|               <Card style={{ flexDirection: 'row' }}>
209|                 <Stat first label={t('weight.start')} value={formatWeight(first.kg, units, locale)} />
210|                 <Stat label={t('weight.current')} value={formatWeight(last.kg, units, locale)} />
211|                 <Stat
212|                   label={t('weight.change')}
213|                   value={`${diff > 0 ? '+' : diff < 0 ? '−' : ''}${formatNumber(Math.abs(diff), locale, 1)} ${unit}`}
214|                 />
215|               </Card>
216|               <WeightTrendNote points={trend} units={units} />
217|               <WeightChart rows={rows} trend={trend} units={units} locale={locale} />
218|               <SectionTitle>{t('weight.history')}</SectionTitle>
219|             </>
220|           )}
221|         </View>
222|       }
223|       ListEmptyComponent={loadError ? null : <EmptyState icon="scale-outline" text={t('weight.empty')} />}
224|       ListFooterComponent={
225|         undo ? (
226|           <View
227|             accessibilityLiveRegion="polite"
228|             style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.text }}
229|           >
230|             <Text style={{ flex: 1, color: c.background, fontSize: font.body }}>{t('weight.deleted', { date: formatDayMonth(undo.date, locale) })}</Text>
231|             <Button title={t('common.undo')} small variant="secondary" onPress={restore} />
232|           </View>
233|         ) : null
234|       }
235|     />
236|   );
237| }
238| 
239| // Memoized so typing in the weight field doesn't rebuild the chart (one point per entry).
240| const WeightChart = memo(function WeightChart({
241|   rows,
242|   trend,
243|   units,
244|   locale,
245| }: {
246|   rows: WeightRow[];
247|   trend: TrendPoint[];
248|   units: UnitSystem;
249|   locale: Locale;
250| }) {
251|   const { t } = useTranslation();
252|   const unit = weightUnit(units);
253|   return (
254|     <Card style={{ gap: spacing.sm }}>
255|       <SectionTitle>{t('weight.chartTitle')}</SectionTitle>
256|       <LineChart
257|         points={rows.map((r) => ({
258|           x: fromDateKey(r.date).getTime(),
259|           value: displayWeight(r.kg, units),
260|           label: formatDateShort(r.date, locale),
261|         }))}
262|         trend={trendShown(rows) ? trend.map((p) => displayWeight(p.trend, units)) : undefined}
263|         formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
264|         accessibilityLabel={trendShown(rows) ? t('trend.chartLabel') : t('trend.chartLabelPoints')}
265|         legend={{ points: t('trend.legendPoints'), trend: t('trend.legendTrend') }}
266|       />
267|     </Card>
268|   );
269| });
270| 
271| /** One weigh-in: view, edit (weight and day) or «¿Borrar?» in the row itself (works on every platform). */
272| const HistoryRow = memo(function HistoryRow({
273|   row,
274|   first,
275|   last,
276|   units,
277|   locale,
278|   edit,
279|   confirming,
280|   dateTaken,
281|   onEdit,
282|   onEditChange,
283|   onEditSave,
284|   onEditCancel,
285|   onAskDelete,
286|   onDelete,
287|   onCancelDelete,
288| }: {
289|   row: WeightRow;
290|   first: boolean;
291|   last: boolean;
292|   units: UnitSystem;
293|   locale: Locale;
294|   edit: Edit | null;
295|   confirming: boolean;
296|   dateTaken: boolean;
297|   onEdit: (row: WeightRow) => void;
298|   onEditChange: (edit: Edit) => void;
299|   onEditSave: (edit: Edit) => void;
300|   onEditCancel: () => void;
301|   onAskDelete: (row: WeightRow) => void;
302|   onDelete: (row: WeightRow) => void;
303|   onCancelDelete: () => void;
304| }) {
305|   const { t } = useTranslation();
306|   const c = useColors();
307|   const unit = weightUnit(units);
308|   const date = formatDayMonth(row.date, locale);
309|   if (edit) {
310|     const kg = inputWeightToKg(parseDecimal(edit.text), units);
311|     const valid = Number.isFinite(kg) && kg >= MIN_KG && kg <= MAX_KG;
312|     const today = todayKey();
313|     return (
314|       <CardRow first={first} last={last}>
315|         <View style={{ gap: spacing.sm, paddingVertical: spacing.md }}>
316|           <Field
317|             label={t('weight.logTitle')}
318|             value={edit.text}
319|             onChangeText={(text) => onEditChange({ ...edit, text })}
320|             keyboardType="decimal-pad"
321|             suffix={unit}
322|             autoFocus
323|             error={
324|               edit.text && !valid
325|                 ? t('weight.invalid', {
326|                     min: formatNumber(displayWeight(MIN_KG, units), locale),
327|                     max: formatNumber(displayWeight(MAX_KG, units), locale),
328|                     unit,
329|                   })
330|                 : null
331|             }
332|           />
333|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
334|             <IconButton icon="chevron-back" label={t('weight.prevDay')} onPress={() => onEditChange({ ...edit, newDate: addDays(edit.newDate, -1) })} />
335|             <Text style={{ flex: 1, textAlign: 'center', color: c.text, fontSize: font.body, fontWeight: '600' }}>{formatDateLong(edit.newDate, locale)}</Text>
336|             <IconButton
337|               icon="chevron-forward"
338|               label={t('weight.nextDay')}
339|               disabled={edit.newDate >= today}
340|               onPress={() => onEditChange({ ...edit, newDate: addDays(edit.newDate, 1) })}
341|             />
342|           </View>
343|           {dateTaken && <Small style={{ color: c.danger }}>{t('weight.dateTaken')}</Small>}
344|           <View style={{ flexDirection: 'row', gap: spacing.sm }}>
345|             <Button title={t('common.cancel')} variant="ghost" small onPress={onEditCancel} style={{ flex: 1 }} />
346|             <Button title={t('common.save')} small disabled={!valid || dateTaken} onPress={() => onEditSave(edit)} style={{ flex: 1 }} />
347|           </View>
348|         </View>
349|       </CardRow>
350|     );
351|   }
352|   return (
353|     <CardRow first={first} last={last}>
354|       <View style={{ paddingVertical: spacing.sm, gap: spacing.sm }}>
355|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48 }}>
356|           <View style={{ flex: 1, gap: 2 }} accessible accessibilityLabel={`${formatWeight(row.kg, units, locale)}, ${formatDateLong(row.date, locale)}`}>
357|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{formatWeight(row.kg, units, locale)}</Text>
358|             <Text style={{ color: c.textMuted, fontSize: font.meta }}>{formatDateLong(row.date, locale)}</Text>
359|           </View>
360|           <IconButton icon="create-outline" label={t('weight.editA11y', { date })} color={c.textMuted} size={20} onPress={() => onEdit(row)} />
361|           <IconButton icon="trash-outline" label={t('weight.deleteA11y', { date })} color={c.textMuted} size={20} onPress={() => onAskDelete(row)} />
362|         </View>
363|         {confirming && (
364|           <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
365|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('weight.deleteAsk')}</Text>
366|             <View style={{ flexDirection: 'row', gap: spacing.sm }}>
367|               <Button title={t('common.cancel')} variant="ghost" small onPress={onCancelDelete} style={{ flex: 1 }} />
368|               <Button title={t('common.delete')} variant="danger" small onPress={() => onDelete(row)} style={{ flex: 1 }} />
369|             </View>
370|           </View>
371|         )}
372|       </View>
373|     </CardRow>
374|   );
375| });
376| 
377| /** One of the three figures, split by thin lines (as on board 4). */
378| function Stat({ label, value, color, first = false }: { label: string; value: string; color?: string; first?: boolean }) {
379|   const c = useColors();
380|   return (
381|     <View style={{ flex: 1, alignItems: 'center', gap: 2, borderLeftWidth: first ? 0 : StyleSheet.hairlineWidth, borderLeftColor: c.border }}>
382|       <Text style={{ color: color ?? c.text, fontSize: font.large, fontWeight: '600' }}>{value}</Text>
383|       <Text style={{ color: c.textMuted, fontSize: font.meta }}>{label}</Text>
384|     </View>
385|   );
386| }
```

### FILE: src/app/wins.tsx (commit 9770723f)
```tsx
  1| import { Stack } from 'expo-router';
  2| import { useCallback, useEffect, useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Alert, StyleSheet, View } from 'react-native';
  5| import { Text } from '../components/typography';
  6| 
  7| import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
  8| import { Button, Card, EmptyState, ErrorNote, Field, IconButton, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
  9| import { WinTile } from '../components/WinTile';
 10| import { kvGet, kvSet } from '../db/repo';
 11| import { currentLocale } from '../i18n';
 12| import { todayKey } from '../lib/dates';
 13| import { formatDateLong } from '../lib/format';
 14| import { loadKeepingData } from '../lib/loadGuard';
 15| import { addWin, removeWin, sanitizeWins, winCounts, WIN_KINDS, WIN_LIMITS, WINS_KV, type Win, type WinKind } from '../lib/wins';
 16| import { useApp } from '../store/app';
 17| import { font, spacing, useColors } from '../theme';
 18| 
 19| const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
 20| 
 21| /**
 22|  * «Logros sin báscula» (improvement 8): the person writes down what changed that the scale doesn't see.
 23|  * A tap on a chip adds it for today; own words go in the field. Only on this phone (and its backup).
 24|  */
 25| export default function WinsScreen() {
 26|   const { t } = useTranslation();
 27|   const c = useColors();
 28|   const locale = currentLocale();
 29|   const touchData = useApp((s) => s.touchData);
 30|   const [wins, setWins] = useState<Win[] | null>(null);
 31|   const [text, setText] = useState('');
 32|   const [added, setAdded] = useState<string | null>(null);
 33| 
 34|   /** Reading the wins failed. They are NOT shown as «none»: the next save would write over the real ones. */
 35|   const [loadError, setLoadError] = useState(false);
 36|   const load = useCallback(() => {
 37|     void loadKeepingData(() => kvGet<unknown>(WINS_KV), (raw) => setWins(sanitizeWins(raw)), setLoadError);
 38|   }, []);
 39|   useEffect(() => {
 40|     load();
 41|   }, [load]);
 42| 
 43|   const save = async (next: Win[]) => {
 44|     setWins(next);
 45|     try {
 46|       await kvSet(WINS_KV, next);
 47|       touchData();
 48|     } catch (error) {
 49|       console.warn('Wins not saved', error);
 50|       Alert.alert(t('wins.saveError'));
 51|     }
 52|   };
 53| 
 54|   if (!wins) {
 55|     return loadError ? (
 56|       <Screen>
 57|         <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
 58|       </Screen>
 59|     ) : (
 60|       <Loading />
 61|     );
 62|   }
 63| 
 64|   const add = (kind: WinKind, own?: string) => {
 65|     const next = addWin(wins, { id: newId(), kind, date: todayKey(), ...(own ? { text: own } : {}) });
 66|     setAdded(next.length > wins.length ? t('wins.added', { what: own || t(`wins.kind.${kind}`) }) : t('wins.already'));
 67|     void save(next);
 68|   };
 69| 
 70|   const remove = (w: Win) =>
 71|     Alert.alert(t('wins.removeConfirm'), w.text ?? t(`wins.kind.${w.kind}`), [
 72|       { text: t('common.cancel'), style: 'cancel' },
 73|       { text: t('common.delete'), style: 'destructive', onPress: () => void save(removeWin(wins, w.id)) },
 74|     ]);
 75| 
 76|   const counts = winCounts(wins);
 77|   const today = todayKey();
 78|   const doneToday = new Set(wins.filter((w) => w.date === today && !w.text).map((w) => w.kind));
 79| 
 80|   return (
 81|     <Screen>
 82|       <Stack.Screen options={{ title: '' }} />
 83|       <PageHeader eyebrow={t('wins.eyebrow')} title={t('wins.title')} subtitle={t('wins.intro')} />
 84| 
 85|       <Card style={{ gap: spacing.md }}>
 86|         <SectionTitle>{t('wins.todayTitle')}</SectionTitle>
 87|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm }}>
 88|           {WIN_KINDS.filter((k): k is Exclude<WinKind, 'other'> => k !== 'other').map((k) => (
 89|             <WinTile key={k} kind={k} label={t(`wins.kind.${k}`)} selected={doneToday.has(k)} onPress={() => add(k)} accessibilityLabel={t('wins.addA11y', { what: t(`wins.kind.${k}`) })} />
 90|           ))}
 91|         </View>
 92|         <Field value={text} onChangeText={setText} placeholder={t('wins.ownPlaceholder')} maxLength={WIN_LIMITS.textChars} accessibilityLabel={t('wins.ownLabel')} />
 93|         <Button
 94|           title={t('wins.addOwn')}
 95|           variant="secondary"
 96|           icon="add"
 97|           disabled={!text.trim()}
 98|           onPress={() => {
 99|             add('other', text.trim());
100|             setText('');
101|           }}
102|         />
103|         {added ? (
104|           <Text accessibilityLiveRegion="polite" style={{ color: c.success, fontSize: font.small, fontWeight: '600' }}>
105|             {added}
106|           </Text>
107|         ) : null}
108|       </Card>
109| 
110|       {counts.length > 0 && (
111|         <Card style={{ gap: spacing.sm }}>
112|           <SectionTitle>{t('wins.countsTitle')}</SectionTitle>
113|           <Small>{counts.map((x) => t('wins.count', { what: t(`wins.kind.${x.kind}`), count: x.count })).join(' · ')}</Small>
114|         </Card>
115|       )}
116| 
117|       {wins.length === 0 ? (
118|         <EmptyState icon="ribbon-outline" object={HIGGSFIELD_EMPTY.wins} text={t('wins.empty')} />
119|       ) : (
120|         <Card style={{ paddingVertical: spacing.xs }}>
121|           {wins.map((w, i) => (
122|             <View key={w.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border }}>
123|               <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
124|                 <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{w.text ?? t(`wins.kind.${w.kind}`)}</Text>
125|                 <Small>{formatDateLong(w.date, locale)}</Small>
126|               </View>
127|               <IconButton icon="trash-outline" label={t('wins.removeA11y', { what: w.text ?? t(`wins.kind.${w.kind}`) })} onPress={() => remove(w)} />
128|             </View>
129|           ))}
130|         </Card>
131|       )}
132|       <Small>{t('wins.privacy')}</Small>
133|     </Screen>
134|   );
135| }
```

### FILE: src/components/GoalNotes.tsx (commit ae622e38)
```tsx
 1| import { useTranslation } from 'react-i18next';
 2| import { View } from 'react-native';
 3| 
 4| import { currentLocale } from '../i18n';
 5| import { formatNumber } from '../lib/format';
 6| import type { GoalNote } from '../lib/goalNotes';
 7| import type { Locale, UnitSystem } from '../lib/types';
 8| import { kgToLb } from '../lib/units';
 9| import { spacing } from '../theme';
10| import { InfoNote, Small } from './ui';
11| 
12| type T = (key: string, options?: Record<string, unknown>) => string;
13| 
14| /** A weekly pace as the person reads weights: «0,29 kg» or «0,6 lb». */
15| export function formatRate(kg: number, units: UnitSystem, locale: Locale): string {
16|   return units === 'imperial' ? `${formatNumber(kgToLb(kg), locale, 1)} lb` : `${formatNumber(kg, locale, 2)} kg`;
17| }
18| 
19| /** The text of one note (ES/EN). */
20| export function goalNoteText(note: GoalNote, t: T, units: UnitSystem, locale: Locale): string {
21|   const n = (v: number) => formatNumber(v, locale);
22|   switch (note.kind) {
23|     case 'floor':
24|       return note.rateKg > 0
25|         ? t('goalNotes.floor', { floor: n(note.floor), rate: formatRate(note.rateKg, units, locale) })
26|         : t('goalNotes.floorNoRate', { floor: n(note.floor) });
27|     case 'noDeficit':
28|       return t('goalNotes.noDeficit', { floor: n(note.floor), maintenance: n(note.maintenance) });
29|     case 'underweight':
30|       return t('goalNotes.underweight', { bmi: formatNumber(note.bmi, locale, 1) });
31|     case 'belowFloor':
32|       return t('goalNotes.belowFloor', { floor: n(note.floor) });
33|     case 'rateCapped':
34|       return t('goalNotes.rateCapped', { requested: formatRate(note.requestedKg, units, locale), applied: formatRate(note.appliedKg, units, locale) });
35|     case 'fastPace':
36|       return t(note.overOnePct ? 'goalNotes.fastPaceOverOnePct' : 'goalNotes.fastPace');
37|     case 'proteinCeiling':
38|       return t('onboarding.proteinCeiling', note);
39|     case 'leanMass':
40|       return t(note.own ? 'goalNotes.leanMassOwn' : 'goalNotes.leanMass');
41|     case 'proteinAppMax':
42|       return t('onboarding.proteinAppMax', note);
43|     case 'highProtein':
44|       return t('profile.highProteinNote');
45|     case 'pregnancy':
46|       return t('goalNotes.pregnancy');
47|   }
48| }
49| 
50| const PROMINENT: ReadonlySet<GoalNote['kind']> = new Set(['floor', 'noDeficit', 'underweight', 'rateCapped', 'fastPace']);
51| 
52| /** The notes of calculated goals, the same in onboarding, the profile, Simple and Advanced. */
53| export function GoalNotes({ notes, units }: { notes: readonly GoalNote[]; units: UnitSystem }) {
54|   const { t } = useTranslation();
55|   const locale = currentLocale();
56|   if (notes.length === 0) return null;
57|   return (
58|     <View style={{ gap: spacing.sm }}>
59|       {notes.map((note) => {
60|         const text = goalNoteText(note, t as T, units, locale);
61|         return PROMINENT.has(note.kind) ? (
62|           <InfoNote key={note.kind} tone="peach" text={text} {...(note.kind === 'fastPace' ? { icon: 'warning-outline' as const } : {})} />
63|         ) : (
64|           <Small key={note.kind}>{text}</Small>
65|         );
66|       })}
67|     </View>
68|   );
69| }
```

### FILE: src/components/ProfileForm.tsx (commit ae622e38)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useState } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, View, type ImageSourcePropType } from 'react-native';
  5| import { Text } from './typography';
  6| 
  7| import { currentLocale } from '../i18n';
  8| import { formatNumber } from '../lib/format';
  9| import { DEFAULT_MACRO_STYLE, isOwnBodyFatPct, isUnderweight, OWN_BODY_FAT_RANGE } from '../lib/nutrition';
 10| import type { ActivityLevel, GoalType, MacroStyle, Profile, Sex, UnitSystem } from '../lib/types';
 11| import { cmToFtIn, displayWeight, ftInToCm, inputWeightToKg, kgToLb, parseDecimal, weightUnit } from '../lib/units';
 12| import { calculatedGoalsProblem, MIN_AGE } from '../lib/validate';
 13| import { font, spacing, type, useColors } from '../theme';
 14| import { PAQUETE_OBJECTS } from './paqueteUnico';
 15| import { Field, OptionCard, Segmented, Small, type IconName } from './ui';
 16| 
 17| export const ACTIVITIES: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
 18| export const GOALS: GoalType[] = ['lose', 'maintain', 'gain'];
 19| export const MACRO_STYLES: MacroStyle[] = ['high_protein', 'balanced'];
 20| /** kg per week for each pace: gentle / recommended / fast. */
 21| export const RATES: Record<Exclude<GoalType, 'maintain'>, [number, number, number]> = {
 22|   lose: [0.25, 0.5, 0.75],
 23|   gain: [0.15, 0.25, 0.5],
 24| };
 25| 
 26| const GOAL_ICONS: Record<GoalType, IconName> = { lose: 'trending-down', maintain: 'remove', gain: 'trending-up' };
 27| /** P-PAQUETE-UNICO F 70-72: báscula con cinta, balanza de latón, mancuerna con batido. */
 28| const GOAL_OBJECTS: Record<GoalType, ImageSourcePropType> = { lose: PAQUETE_OBJECTS.bajarPeso.row, maintain: PAQUETE_OBJECTS.mantenerPeso.row, gain: PAQUETE_OBJECTS.ganarMusculo.row };
 29| 
 30| type Values = {
 31|   name: string;
 32|   sex: Sex;
 33|   birthYear: string;
 34|   units: UnitSystem;
 35|   heightCm: string;
 36|   heightFt: string;
 37|   heightIn: string;
 38|   weight: string;
 39|   activity: ActivityLevel;
 40|   goal: GoalType;
 41|   rateIndex: number;
 42|   macroStyle: MacroStyle;
 43|   /** Optional body-fat % as typed; '' = not given (protein then uses the estimate). */
 44|   bodyFat: string;
 45| };
 46| 
 47| function initialValues(p?: Profile | null): Values {
 48|   const units = p?.units ?? 'imperial';
 49|   const heightCm = p?.heightCm ?? 165;
 50|   const { ft, inches } = cmToFtIn(heightCm);
 51|   const rateIndex = p && p.goal !== 'maintain' ? Math.max(0, RATES[p.goal].indexOf(p.weeklyRateKg)) : 1;
 52|   return {
 53|     name: p?.name ?? '',
 54|     sex: p?.sex ?? 'female',
 55|     birthYear: p ? String(p.birthYear) : '',
 56|     units,
 57|     heightCm: p ? String(Math.round(heightCm)) : '',
 58|     heightFt: p ? String(ft) : '',
 59|     heightIn: p ? String(inches) : '',
 60|     weight: p ? String(displayWeight(p.weightKg, units)) : '',
 61|     activity: p?.activity ?? 'light',
 62|     goal: p?.goal ?? 'lose',
 63|     rateIndex,
 64|     macroStyle: p?.macroStyle ?? DEFAULT_MACRO_STYLE,
 65|     bodyFat: p?.bodyFatPct !== undefined ? String(p.bodyFatPct) : '',
 66|   };
 67| }
 68| 
 69| /** Oldest accepted age: a year before this is surely a typo. */
 70| const MAX_AGE = 100;
 71| 
 72| /**
 73|  * What is wrong with the year of birth, so the message can say it (Dot's web review of 6 Dec 2026: one generic message
 74|  * for every field, and the age message even with the field empty): not a 4-digit year yet, too far back, or under age.
 75|  */
 76| export function birthYearError(raw: string, year: number): 'missing' | 'old' | 'young' | null {
 77|   const birthYear = Number(raw);
 78|   if (!/^\d{4}$/.test(raw) || !Number.isInteger(birthYear) || birthYear > year) return 'missing';
 79|   if (birthYear < year - MAX_AGE) return 'old';
 80|   if (birthYear > year - MIN_AGE) return 'young';
 81|   return null;
 82| }
 83| 
 84| /** The message under a field of «Sobre ti»: what is expected, in the units chosen, with an example. */
 85| export function aboutFieldMessage(
 86|   field: 'birthYear' | 'height' | 'weight',
 87|   error: string | null,
 88|   units: UnitSystem,
 89|   t: (key: string, options?: Record<string, unknown>) => string,
 90|   year: number = new Date().getFullYear(),
 91| ): string | null {
 92|   if (!error) return null;
 93|   if (field === 'birthYear') {
 94|     if (error === 'young') return t('profile.ageError', { age: MIN_AGE });
 95|     if (error === 'old') return t('profile.birthYearTooOld', { min: year - MAX_AGE });
 96|     return t('profile.birthYearMissing');
 97|   }
 98|   if (field === 'height') return t(units === 'metric' ? 'profile.heightErrorMetric' : 'profile.heightErrorImperial');
 99|   return t(units === 'metric' ? 'profile.weightErrorMetric' : 'profile.weightErrorImperial');
100| }
101| 
102| export type ProfileFormState = ReturnType<typeof useProfileForm>;
103| 
104| export function useProfileForm(initial?: Profile | null) {
105|   const [values, setValues] = useState<Values>(() => initialValues(initial));
106|   const [showErrors, setShowErrors] = useState(false);
107|   // The birth year alone can't tell 17 from 18, so new profiles also confirm it explicitly.
108|   const [adultConfirmed, setAdultConfirmed] = useState(!!initial);
109|   const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((v) => ({ ...v, [key]: value }));
110| 
111|   const year = new Date().getFullYear();
112|   const birthYear = Number(values.birthYear);
113|   const heightCm =
114|     values.units === 'metric'
115|       ? parseDecimal(values.heightCm)
116|       : ftInToCm(parseDecimal(values.heightFt || 'x'), parseDecimal(values.heightIn || '0'));
117|   const weightKg = inputWeightToKg(parseDecimal(values.weight), values.units);
118|   const bodyFatText = values.bodyFat.trim();
119|   const bodyFatPct = bodyFatText ? Math.round(parseDecimal(bodyFatText) * 10) / 10 : undefined;
120| 
121|   const errors = {
122|     birthYear: birthYearError(values.birthYear, year),
123|     height: Number.isFinite(heightCm) && heightCm >= 100 && heightCm <= 250 ? null : 'height',
124|     weight: Number.isFinite(weightKg) && weightKg >= 30 && weightKg <= 300 ? null : 'weight',
125|     adult: adultConfirmed ? null : 'adult',
126|     bodyFat: bodyFatPct === undefined || isOwnBodyFatPct(bodyFatPct) ? null : 'bodyFat',
127|   };
128| 
129|   const aboutValid = !errors.birthYear && !errors.height && !errors.weight && !errors.adult && !errors.bodyFat;
130|   // Point 68: with a BMI under 18.5 «Bajar» is not offered; a profile that already had it must pick another goal.
131|   const underweight = !errors.height && !errors.weight && isUnderweight({ weightKg, heightCm });
132|   const lossBlocked = underweight && values.goal === 'lose';
133| 
134|   const toProfile = (): Profile | null => {
135|     if (!aboutValid) return null;
136|     return {
137|       name: values.name.trim() || undefined,
138|       sex: values.sex,
139|       birthYear,
140|       heightCm: Math.round(heightCm * 10) / 10,
141|       weightKg: Math.round(weightKg * 100) / 100,
142|       activity: values.activity,
143|       goal: values.goal,
144|       weeklyRateKg: values.goal === 'maintain' ? 0 : RATES[values.goal][values.rateIndex],
145|       units: values.units,
146|       macroStyle: values.macroStyle,
147|       ...(bodyFatPct !== undefined ? { bodyFatPct } : {}),
148|     };
149|   };
150| 
151|   // Goals calculated from this profile must fit the app's limits, or they couldn't be restored later.
152|   const candidate = toProfile();
153|   const goalsProblem = candidate ? calculatedGoalsProblem(candidate) : null;
154| 
155|   return {
156|     values,
157|     set,
158|     errors,
159|     aboutValid,
160|     showErrors,
161|     setShowErrors,
162|     toProfile,
163|     goalsProblem,
164|     underweight,
165|     lossBlocked,
166|     adultConfirmed,
167|     setAdultConfirmed,
168|   };
169| }
170| 
171| export function AboutYouFields({ form }: { form: ProfileFormState }) {
172|   const { t } = useTranslation();
173|   const c = useColors();
174|   const { values, set, errors, showErrors } = form;
175|   const err = (field: 'birthYear' | 'height' | 'weight') =>
176|     showErrors ? aboutFieldMessage(field, errors[field], values.units, t as (key: string, options?: Record<string, unknown>) => string) : null;
177| 
178|   const switchUnits = (units: UnitSystem) => {
179|     if (units === values.units) return;
180|     // Convert what was already typed so the user doesn't have to retype it.
181|     const w = parseDecimal(values.weight);
182|     const kg = inputWeightToKg(w, values.units);
183|     const cm =
184|       values.units === 'metric'
185|         ? parseDecimal(values.heightCm)
186|         : ftInToCm(parseDecimal(values.heightFt || 'x'), parseDecimal(values.heightIn || '0'));
187|     form.set('units', units);
188|     if (Number.isFinite(kg)) form.set('weight', String(displayWeight(kg, units)));
189|     if (Number.isFinite(cm)) {
190|       const { ft, inches } = cmToFtIn(cm);
191|       form.set('heightCm', String(Math.round(cm)));
192|       form.set('heightFt', String(ft));
193|       form.set('heightIn', String(inches));
194|     }
195|   };
196| 
197|   return (
198|     <View style={{ gap: spacing.lg }}>
199|       <Field
200|         label={`${t('profile.name')} (${t('common.optional')})`}
201|         value={values.name}
202|         onChangeText={(v) => set('name', v)}
203|         placeholder={t('profile.namePlaceholder')}
204|         autoCapitalize="words"
205|         maxLength={40}
206|       />
207|       <View style={{ gap: spacing.xs }}>
208|         <Small>{t('profile.sex')}</Small>
209|         <Segmented<Sex>
210|           value={values.sex}
211|           onChange={(v) => set('sex', v)}
212|           options={[
213|             { value: 'female', label: t('profile.female') },
214|             { value: 'male', label: t('profile.male') },
215|           ]}
216|         />
217|       </View>
218|       <Field
219|         label={t('profile.birthYear')}
220|         value={values.birthYear}
221|         onChangeText={(v) => set('birthYear', v.replace(/\D/g, '').slice(0, 4))}
222|         keyboardType="number-pad"
223|         placeholder="1990"
224|         error={err('birthYear')}
225|       />
226|       <AdultConfirmation form={form} />
227|       <View style={{ gap: spacing.xs }}>
228|         <Small>{t('profile.units')}</Small>
229|         <Segmented<UnitSystem>
230|           value={values.units}
231|           onChange={switchUnits}
232|           options={[
233|             { value: 'imperial', label: t('profile.imperial') },
234|             { value: 'metric', label: t('profile.metric') },
235|           ]}
236|         />
237|       </View>
238|       {values.units === 'metric' ? (
239|         <Field
240|           label={t('profile.height')}
241|           value={values.heightCm}
242|           onChangeText={(v) => set('heightCm', v)}
243|           keyboardType="decimal-pad"
244|           suffix="cm"
245|           placeholder="165"
246|           error={err('height')}
247|         />
248|       ) : (
249|         <View style={{ gap: spacing.xs }}>
250|           <View style={{ flexDirection: 'row', gap: spacing.md }}>
251|             <Field
252|               label={t('profile.height')}
253|               value={values.heightFt}
254|               onChangeText={(v) => set('heightFt', v.replace(/\D/g, '').slice(0, 1))}
255|               keyboardType="number-pad"
256|               suffix={t('profile.ft')}
257|               accessibilityLabel={t('profile.heightFeetA11y')}
258|               placeholder="5"
259|               containerStyle={{ flex: 1 }}
260|               error={err('height')}
261|               errorText={false}
262|             />
263|             <Field
264|               label=" "
265|               accessibilityLabel={t('profile.heightInchesA11y')}
266|               value={values.heightIn}
267|               onChangeText={(v) => set('heightIn', v.replace(/\D/g, '').slice(0, 2))}
268|               keyboardType="number-pad"
269|               suffix={t('profile.in')}
270|               placeholder="6"
271|               containerStyle={{ flex: 1 }}
272|               error={err('height')}
273|               errorText={false}
274|             />
275|           </View>
276|           {/* One message for feet and inches, the full width of the row (two half-width columns wrapped it at 320). */}
277|           {err('height') ? (
278|             <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small }}>
279|               {err('height')}
280|             </Text>
281|           ) : null}
282|         </View>
283|       )}
284|       <Field
285|         label={t('profile.weight')}
286|         value={values.weight}
287|         onChangeText={(v) => set('weight', v)}
288|         keyboardType="decimal-pad"
289|         suffix={weightUnit(values.units)}
290|         placeholder={values.units === 'imperial' ? '160' : '72'}
291|         error={err('weight')}
292|       />
293|       <BodyFatField form={form} />
294|     </View>
295|   );
296| }
297| 
298| /**
299|  * Optional body-fat % (owner, 7 Dec 2026): with it, protein is calculated on the lean mass, weight × (1 − body fat);
300|  * empty, the app keeps estimating it from BMI, age and sex.
301|  */
302| function BodyFatField({ form }: { form: ProfileFormState }) {
303|   const { t } = useTranslation();
304|   const c = useColors();
305|   const error = form.showErrors && form.errors.bodyFat ? t('profile.bodyFatError', OWN_BODY_FAT_RANGE) : null;
306|   return (
307|     <View style={{ gap: spacing.xs }}>
308|       <Field
309|         label={`${t('profile.bodyFat')} (${t('common.optional')})`}
310|         value={form.values.bodyFat}
311|         onChangeText={(v) => form.set('bodyFat', v.replace(/[^\d.,]/g, '').slice(0, 4))}
312|         keyboardType="decimal-pad"
313|         suffix="%"
314|         placeholder="25"
315|         error={error}
316|       />
317|       <Text style={[{ color: c.textMuted }, type.caption]}>{t('profile.bodyFatHint')}</Text>
318|     </View>
319|   );
320| }
321| 
322| function AdultConfirmation({ form }: { form: ProfileFormState }) {
323|   const { t } = useTranslation();
324|   const c = useColors();
325|   const checked = form.adultConfirmed;
326|   // The year already says «para mayores de 18»: the box does not repeat it underneath.
327|   const error = form.showErrors && !checked && form.errors.birthYear !== 'young';
328|   return (
329|     <View style={{ gap: spacing.xs }}>
330|       <Pressable
331|         onPress={() => form.setAdultConfirmed(!checked)}
332|         accessibilityRole="checkbox"
333|         accessibilityState={{ checked }}
334|         aria-checked={checked}
335|         accessibilityLabel={t('profile.adultConfirm', { age: MIN_AGE })}
336|         style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, paddingVertical: spacing.xs }}
337|       >
338|         <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={error ? c.danger : c.primary} />
339|         <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{t('profile.adultConfirm', { age: MIN_AGE })}</Text>
340|       </Pressable>
341|       {error && (
342|         <Text style={{ color: c.danger, fontSize: font.small }} accessibilityLiveRegion="polite">
343|           {t('profile.adultRequired', { age: MIN_AGE })}
344|         </Text>
345|       )}
346|     </View>
347|   );
348| }
349| 
350| /** Explains, instead of saving, when the goals calculated from the profile fall outside the app's limits. */
351| export function GoalsProblemNote({ form }: { form: ProfileFormState }) {
352|   const { t } = useTranslation();
353|   const c = useColors();
354|   if (!form.goalsProblem) return null;
355|   return (
356|     <Text style={{ color: c.danger, fontSize: font.body }} accessibilityLiveRegion="polite">
357|       {t('profile.goalsOutOfRange')}
358|     </Text>
359|   );
360| }
361| 
362| export function ActivityFields({ form }: { form: ProfileFormState }) {
363|   const { t } = useTranslation();
364|   return (
365|     <View style={{ gap: spacing.md }}>
366|       <Small>{t('profile.activityHint')}</Small>
367|       {ACTIVITIES.map((a) => (
368|         <OptionCard
369|           key={a}
370|           title={t(`profile.activity.${a}`)}
371|           subtitle={t(`profile.activityDesc.${a}`)}
372|           selected={form.values.activity === a}
373|           onPress={() => form.set('activity', a)}
374|         />
375|       ))}
376|     </View>
377|   );
378| }
379| 
380| /** How the calories are split: high protein (default) or balanced. */
381| export function MacroStyleFields({ form }: { form: ProfileFormState }) {
382|   const { t } = useTranslation();
383|   return (
384|     <View style={{ gap: spacing.md }}>
385|       {MACRO_STYLES.map((style) => (
386|         <OptionCard
387|           key={style}
388|           title={t(`profile.macroStyle.${style}`)}
389|           subtitle={t(`profile.macroStyleDesc.${style}`)}
390|           selected={form.values.macroStyle === style}
391|           onPress={() => form.set('macroStyle', style)}
392|         />
393|       ))}
394|       {form.values.macroStyle === 'high_protein' && <Small>{t('profile.highProteinNote')}</Small>}
395|     </View>
396|   );
397| }
398| 
399| export function GoalFields({ form }: { form: ProfileFormState }) {
400|   const { t } = useTranslation();
401|   const c = useColors();
402|   const locale = currentLocale();
403|   const { values } = form;
404|   const rateLabel = (kg: number) => {
405|     const amount = values.units === 'imperial' ? `${formatNumber(kgToLb(kg), locale, 1)} lb` : `${formatNumber(kg, locale, 2)} kg`;
406|     return t('common.perWeek', { amount });
407|   };
408|   return (
409|     <View style={{ gap: spacing.md }}>
410|       {GOALS.map((g) => (
411|         <OptionCard
412|           key={g}
413|           title={t(`profile.goal.${g}`)}
414|           icon={GOAL_ICONS[g]}
415|           image={GOAL_OBJECTS[g]}
416|           selected={values.goal === g}
417|           disabled={g === 'lose' && form.underweight}
418|           onPress={() => form.set('goal', g)}
419|         />
420|       ))}
421|       {form.underweight && (
422|         <Text style={{ color: form.lossBlocked ? c.danger : c.textMuted, fontSize: font.body }} accessibilityLiveRegion="polite">
423|           {t('profile.underweightLose')}
424|         </Text>
425|       )}
426|       {values.goal !== 'maintain' && !form.lossBlocked && (
427|         <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
428|           <Small>{t('profile.rateTitle')}</Small>
429|           {(['slow', 'recommended', 'fast'] as const).map((key, i) => (
430|             <OptionCard
431|               key={key}
432|               title={t(`profile.rate.${key}`)}
433|               subtitle={rateLabel(RATES[values.goal as 'lose' | 'gain'][i])}
434|               selected={values.rateIndex === i}
435|               onPress={() => form.set('rateIndex', i)}
436|             />
437|           ))}
438|         </View>
439|       )}
440|     </View>
441|   );
442| }
```

### FILE: src/components/StreakCard.tsx (commit b81cd5c0)
```tsx
 1| import { useTranslation } from 'react-i18next';
 2| import { Pressable, View } from 'react-native';
 3| import { Text } from './typography';
 4| 
 5| import { milestoneMessageKey, type Streak } from '../lib/streak';
 6| import { font, radius, spacing, useColors } from '../theme';
 7| import { TANDA3_OBJECTS } from './approvedObjects';
 8| import { DecorImage, IconButton } from './ui';
 9| 
10| /**
11|  * One line under the date: the current logging streak, in encouraging words (never guilt). With
12|  * `onPress` it is a button (it opens «Tu constancia»).
13|  */
14| export function StreakLine({ streak, align = 'center', onPress, hint }: { streak: Streak; align?: 'center' | 'flex-start'; onPress?: () => void; hint?: string }) {
15|   const { t } = useTranslation();
16|   const c = useColors();
17|   const active = streak.days > 0;
18|   const text = !active
19|     ? t('streak.start')
20|     : streak.loggedToday
21|       ? t('streak.days', { count: streak.days })
22|       : t('streak.keepGoing', { count: streak.days });
23|   const body = (
24|     <>
25|       <View style={{ opacity: active ? 1 : 0.75 }}>
26|         <DecorImage source={TANDA3_OBJECTS.inv04.row} size={36} />
27|       </View>
28|       <Text style={{ color: active ? c.text : c.textMuted, fontSize: font.small, fontWeight: '600', flexShrink: 1 }}>
29|         {active && streak.protectors ? `${text} · ${t('streak.protectors', { count: streak.protectors })}` : text}
30|       </Text>
31|     </>
32|   );
33|   const style = {
34|     flexDirection: 'row' as const,
35|     alignItems: 'center' as const,
36|     alignSelf: align,
37|     // Never wider than its row: with big text a long streak message wraps inside the pill.
38|     maxWidth: '100%' as const,
39|     gap: 6,
40|     paddingHorizontal: spacing.md,
41|     paddingVertical: 6,
42|     borderRadius: radius.pill,
43|     backgroundColor: c.surfaceAlt,
44|   };
45|   if (onPress) {
46|     return (
47|       <Pressable
48|         onPress={onPress}
49|         accessibilityRole="button"
50|         accessibilityLabel={text}
51|         accessibilityHint={hint}
52|         hitSlop={8}
53|         style={({ pressed }) => [style, { minHeight: 48, opacity: pressed ? 0.7 : 1 }]}
54|       >
55|         {body}
56|       </Pressable>
57|     );
58|   }
59|   return (
60|     <View accessible accessibilityLabel={text} style={style}>
61|       {body}
62|     </View>
63|   );
64| }
65| 
66| /** Message for a streak milestone. Stays until closed; confetti (if any) is drawn separately. */
67| export function MilestoneCard({ days, onClose }: { days: number; onClose: () => void }) {
68|   const { t } = useTranslation();
69|   const c = useColors();
70|   return (
71|     <View
72|       style={{
73|         flexDirection: 'row',
74|         alignItems: 'center',
75|         gap: spacing.md,
76|         padding: spacing.lg,
77|         borderRadius: radius.lg,
78|         backgroundColor: c.primarySoft,
79|         borderWidth: 1,
80|         borderColor: c.primary,
81|       }}
82|     >
83|       <DecorImage source={TANDA3_OBJECTS.inv04.row} size={52} />
84|       <View style={{ flex: 1, gap: 4 }}>
85|         <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{t(milestoneMessageKey(days), { count: days })}</Text>
86|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('streak.howItWorks')}</Text>
87|       </View>
88|       <IconButton icon="close" label={t('common.close')} color={c.textMuted} onPress={onClose} />
89|     </View>
90|   );
91| }
```

### FILE: src/components/TuDiaCard.tsx (commit cbc0e0c6)
```tsx
  1| import type { ComponentProps, ReactNode } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { Pressable, StyleSheet, useWindowDimensions, View, type TextStyle } from 'react-native';
  4| import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
  5| 
  6| import { currentLocale } from '../i18n';
  7| import { formatNumber, formatPercent } from '../lib/format';
  8| import { useReducedMotion, useTween } from '../lib/motion';
  9| import { percentOf, remainingOf, ringProgress, ringSizeFor, shareOf, TUDIA_RING, tuDiaLayout, tuDiaState } from '../lib/tuDia';
 10| import { font, useColors, useIsLight } from '../theme';
 11| import type { DaySummaryCard } from './today';
 12| import { Text } from './typography';
 13| import { useTextScale } from './ui';
 14| import { G1_PALETTE, G1_SIZES } from './hoyG1';
 15| 
 16| /**
 17|  * Hoy «Tu día, de un vistazo» in the editorial design (ChatGPT's `assets/ui/editorial-premium-v1/hoy-dia/`: tu-dia.css, tu-dia.js and
 18|  * HOY-DIA.md, approved by Marcos, sala entry 948d89c). It takes exactly the props of `DaySummaryCard` and the screen computes every
 19|  * number from the diary and the saved goals: nothing here is a sample. States: with data, empty (nothing logged is not a zero record)
 20|  * and «Sin números» (meals in words, ring = meals logged / 4), each with its macro view of the ring.
 21|  */
 22| type Props = ComponentProps<typeof DaySummaryCard> & {
 23|   /** G1 redesign (hoyG1.tsx): eyebrow, G1 colors and sizes, and the «Ver detalle del día» button. Off = the card as it was. */
 24|   g1?: boolean;
 25|   /** G1 only: the button under the macros; it takes the person to the detail of the day. */
 26|   onDetail?: () => void;
 27| };
 28| 
 29| /* Values of the design's CSS that have no `ed*` token (macro colors, ring track, sheen), per scheme. Everything else comes from the tokens. */
 30| const DESIGN = {
 31|   light: { track: '#E1E6DE', protein: '#A64A2E', carbs: '#748E69', fat: '#BD9161', sheen: 'rgba(255,255,255,0.686)', ringShadow: 'rgba(24,62,51,0.114)', cardShadow: 'rgba(24,62,51,0.09)', lip: undefined },
 32|   dark: { track: '#345044', protein: '#FFB39F', carbs: '#A7C996', fat: '#E1BB8D', sheen: 'rgba(255,255,255,0.082)', ringShadow: 'rgba(24,62,51,0.114)', cardShadow: 'rgba(0,0,0,0.33)', lip: '#0A1511' },
 33| } as const;
 34| 
 35| /* Weights of the CSS (450, 550, 630, 650) are mapped to the steps React Native has, as the theme does for ED_TYPE. */
 36| const W = { regular: '400', medium: '500', semi: '600', bold: '700' } as const;
 37| 
 38| const RING_STROKE = 12;
 39| const MACRO_STROKE = 7;
 40| const MACRO_RADII = [59, 47, 35] as const;
 41| const GOAL_MIN_HEIGHT = 54;
 42| 
 43| /** One arc of a ring in the 148 box of the design; it moves to a new value over 0.2 s (at once with reduced motion, see `useTween`). */
 44| function Arc({ r, stroke, progress, color, track }: { r: number; stroke: number; progress: number; color: string; track: string }) {
 45|   const shown = useTween(progress, 200);
 46|   const circumference = 2 * Math.PI * r;
 47|   const clamped = Math.max(0, Math.min(shown, 1));
 48|   const c = TUDIA_RING / 2;
 49|   return (
 50|     <>
 51|       <Circle cx={c} cy={c} r={r} stroke={track} strokeWidth={stroke} fill="none" />
 52|       {clamped > 0.001 && (
 53|         <Circle
 54|           cx={c}
 55|           cy={c}
 56|           r={r}
 57|           stroke={color}
 58|           strokeWidth={stroke}
 59|           fill="none"
 60|           strokeLinecap="round"
 61|           strokeDasharray={`${circumference} ${circumference}`}
 62|           strokeDashoffset={circumference * (1 - clamped)}
 63|           transform={`rotate(-90 ${c} ${c})`}
 64|         />
 65|       )}
 66|     </>
 67|   );
 68| }
 69| 
 70| /** Four-point star of the «Sin números» ring (the design's ✦, drawn so it does not depend on a font). */
 71| function Star({ size, color }: { size: number; color: string }) {
 72|   return (
 73|     <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
 74|       <Path d="M12 1.5 14.6 9.4 22.5 12 14.6 14.6 12 22.5 9.4 14.6 1.5 12 9.4 9.4Z" fill={color} />
 75|     </Svg>
 76|   );
 77| }
 78| 
 79| /** Pencil of the goal button (17 px, 1.7 stroke, the design's path). */
 80| function Pencil({ color }: { color: string }) {
 81|   return (
 82|     <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
 83|       <Path d="m5 17 1 3 3-1 10-10-4-4L5 17Z" />
 84|       <Path d="m13 7 4 4" />
 85|     </Svg>
 86|   );
 87| }
 88| 
 89| export function TuDiaCard({ totals, goals, empty, view, onToggleView, onEditGoal, hideNumbers = false, mealsLogged = 0, g1 = false, onDetail }: Props) {
 90|   const { t } = useTranslation();
 91|   const c = useColors();
 92|   const light = useIsLight();
 93|   const base = light ? DESIGN.light : DESIGN.dark;
 94|   const gp = G1_PALETTE[light ? 'light' : 'dark'];
 95|   const pal = g1 ? gp : { ink: c.text, muted: c.edMuted, line: c.edBorder, card: c.edCard, accent: c.edPeach };
 96|   const d = g1 ? { ...base, track: gp.line, protein: gp.protein, carbs: gp.carbs, fat: gp.fat } : base;
 97|   const locale = currentLocale();
 98|   const scale = useTextScale();
 99|   const { width } = useWindowDimensions();
100|   const reduced = useReducedMotion();
101|   const flow = tuDiaLayout(width, scale);
102|   // G1 keeps the ring beside the figures down to 320 (its sheet reflows, it does not stack); only large text stacks.
103|   const layout = g1 ? { ...flow, stacked: flow.large } : flow;
104|   const state = tuDiaState({ empty, hideNumbers });
105|   /** The app's text size setting; the phone's own size is applied by the Text component. Each size here scales exactly once. */
106|   const k = font.body / 16;
107|   const ty = (size: number, line: number, weight: TextStyle['fontWeight'], extra?: TextStyle): TextStyle => ({
108|     fontSize: Math.round(size * k),
109|     lineHeight: Math.round(size * line * k),
110|     fontWeight: weight,
111|     ...extra,
112|   });
113|   const tabular: TextStyle = { fontVariant: ['tabular-nums'] };
114|   // G1 ring: 142 (116 on the narrow phones) at normal text; it grows with the text like the old one.
115|   const ringBox = g1 ? Math.round((flow.compact ? G1_SIZES.ringCompact : G1_SIZES.ring) * Math.min(Math.max(scale, 1), 1.3)) : ringSizeFor(scale);
116|   const pad = layout.compact ? 16 : 20;
117| 
118|   const remaining = remainingOf(goals.kcal, totals.kcal);
119|   const balance = empty
120|     ? t('diary.noEntriesYet')
121|     : remaining.kind === 'left'
122|       ? t('diary.leftKcal', { amount: formatNumber(remaining.amount, locale) })
123|       : t('diary.aboveGoal', { amount: formatNumber(remaining.amount, locale) });
124|   const macros = [
125|     { key: 'protein', value: totals.protein, goal: goals.protein, color: d.protein },
126|     { key: 'carbs', value: totals.carbs, goal: goals.carbs, color: d.carbs },
127|     { key: 'fat', value: totals.fat, goal: goals.fat, color: d.fat },
128|   ] as const;
129|   const progress = ringProgress(state, { kcal: totals.kcal, goalKcal: goals.kcal, mealsLogged });
130| 
131|   const cardShadow = [`inset 0 1px 0 ${d.sheen}`, `0 2px 0 ${d.lip ?? pal.line}`, `0 13px 24px ${d.cardShadow}`].join(', ');
132|   const ringShadow = [`inset 0 1px 2px ${d.sheen}`, `0 2px 0 ${pal.line}`, `0 6px 10px ${d.ringShadow}`].join(', ');
133| 
134|   const titleText = (
135|     <Text
136|       accessibilityRole="header"
137|       style={[{ color: pal.ink, fontFamily: font.display }, ty(layout.compact ? 25 : 27, 1.1, W.bold, { letterSpacing: Math.round((layout.compact ? 25 : 27) * k * -0.025 * 100) / 100 })]}
138|     >
139|       {t('diary.atAGlance')}
140|     </Text>
141|   );
142| 
143|   const title = g1 ? (
144|     <View style={{ gap: 3 }}>
145|       <Text style={[{ color: pal.accent }, ty(16, 1.2, W.bold, { letterSpacing: 16 * k * 0.06 })]}>
146|         {t('diary.glanceEyebrow')}
147|       </Text>
148|       {titleText}
149|     </View>
150|   ) : (
151|     titleText
152|   );
153| 
154|   /* Card: warm panel with a soft sheen from the top-left corner, a hairline and a 2 px lip (the CSS box-shadow). */
155|   const shell = (children: ReactNode, label?: string) => (
156|     <View
157|       accessible={label ? true : undefined}
158|       accessibilityLabel={label}
159|       style={{ borderRadius: g1 ? (flow.compact ? G1_SIZES.radiusCompact : G1_SIZES.radius) : 23, borderWidth: 1, borderColor: pal.line, backgroundColor: pal.card, boxShadow: cardShadow }}
160|     >
161|       <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: g1 ? (flow.compact ? G1_SIZES.radiusCompact : G1_SIZES.radius) - 1 : 22, overflow: 'hidden' }]}>
162|         <Svg width="100%" height="100%" preserveAspectRatio="none">
163|           <Defs>
164|             <LinearGradient id="tdSheen" x1="0.29" y1="0" x2="0.71" y2="1">
165|               <Stop offset="0" stopColor="#FFFFFF" stopOpacity={light ? 0.686 : 0.082} />
166|               <Stop offset="0.33" stopColor="#FFFFFF" stopOpacity={0} />
167|             </LinearGradient>
168|           </Defs>
169|           <Rect x="0" y="0" width="100%" height="100%" fill="url(#tdSheen)" />
170|         </Svg>
171|       </View>
172|       <View style={{ padding: pad }}>
173|         <View style={{ marginBottom: layout.compact ? 13 : 19 }}>{title}</View>
174|         {children}
175|       </View>
176|     </View>
177|   );
178| 
179|   const sheenDisc = (
180|     <Svg width={ringBox} height={ringBox} viewBox={`0 0 ${TUDIA_RING} ${TUDIA_RING}`} style={StyleSheet.absoluteFill} pointerEvents="none">
181|       <Defs>
182|         <RadialGradient id="tdDisc" cx="0.38" cy="0.32" rx="0.55" ry="0.55" fx="0.38" fy="0.32">
183|           <Stop offset="0" stopColor="#FFFFFF" stopOpacity={light ? 0.686 : 0.082} />
184|           <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
185|         </RadialGradient>
186|       </Defs>
187|       <Circle cx={74} cy={74} r={74} fill="url(#tdDisc)" />
188|     </Svg>
189|   );
190| 
191|   /* «Sin números»: the meals logged in words inside a full 148 ring (border 12), drawn as an arc of meals / 4; none when empty. */
192|   if (state === 'words' || state === 'wordsEmpty') {
193|     const words = state === 'wordsEmpty' ? t('noNumbers.empty') : t('noNumbers.meals', { count: mealsLogged });
194|     const hint = t('noNumbers.hint');
195|     return shell(
196|       <View style={{ alignItems: 'center', gap: 14, paddingHorizontal: 8, paddingTop: 4, paddingBottom: 2 }}>
197|         <View
198|           style={{ width: ringBox, height: ringBox, borderRadius: ringBox / 2, alignItems: 'center', justifyContent: 'center', boxShadow: `0 2px 0 ${pal.line}, 0 6px 10px ${d.ringShadow}` }}
199|         >
200|           <Svg width={ringBox} height={ringBox} viewBox={`0 0 ${TUDIA_RING} ${TUDIA_RING}`} style={StyleSheet.absoluteFill} pointerEvents="none">
201|             <Arc r={68} stroke={RING_STROKE} progress={progress} color={pal.accent} track={d.track} />
202|           </Svg>
203|           <View style={{ alignItems: 'center', gap: 3, paddingHorizontal: Math.round(10 * (ringBox / TUDIA_RING)), maxWidth: ringBox - 24 }}>
204|             <Star size={Math.round(23 * k)} color={pal.accent} />
205|             <Text style={[{ color: pal.ink, textAlign: 'center' }, ty(16, 1.13, W.bold)]}>{words}</Text>
206|           </View>
207|         </View>
208|         <Text style={[{ color: pal.muted, textAlign: 'center' }, ty(16, 1.35, W.regular)]}>{hint}</Text>
209|       </View>,
210|       `${words}. ${hint}`,
211|     );
212|   }
213| 
214|   const goalText = `${formatNumber(goals.kcal, locale)} ${t('common.kcal')}`;
215|   const ringLabel =
216|     view === 'kcal'
217|       ? empty
218|         ? `${t('diary.noEntriesYet')}. ${t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) }).split('.')[0]}`
219|         : `${t('diary.ringKcal', { eaten: formatNumber(totals.kcal, locale), goal: formatNumber(goals.kcal, locale) })}. ${balance}`
220|       : macros.map((m) => `${t(`macros.${m.key}`)} ${formatPercent(percentOf(m.value, m.goal), locale)}`).join(', ');
221|   const centerWidth = Math.round((TUDIA_RING - 50) * (ringBox / TUDIA_RING));
222|   const macroWidth = Math.round((TUDIA_RING - 76) * (ringBox / TUDIA_RING));
223| 
224|   const ringButton = (
225|     <Pressable
226|       onPress={onToggleView}
227|       accessibilityRole="button"
228|       accessibilityLabel={ringLabel}
229|       accessibilityHint={t('diary.ringHint')}
230|       style={({ pressed }) => ({
231|         width: ringBox,
232|         height: ringBox,
233|         borderRadius: ringBox / 2,
234|         alignItems: 'center',
235|         justifyContent: 'center',
236|         backgroundColor: pal.card,
237|         boxShadow: pressed && !reduced ? `inset 0 2px 3px rgba(24,62,51,0.165), 0 1px 0 ${pal.line}` : ringShadow,
238|         // A 1 px press; with reduced motion nothing moves (the inner shadow alone shows it).
239|         transform: pressed && !reduced ? [{ translateY: 1 }] : [],
240|       })}
241|     >
242|       {sheenDisc}
243|       <Svg width={ringBox} height={ringBox} viewBox={`0 0 ${TUDIA_RING} ${TUDIA_RING}`} style={StyleSheet.absoluteFill} pointerEvents="none">
244|         {view === 'kcal' ? (
245|           <Arc r={59} stroke={RING_STROKE} progress={progress} color={pal.accent} track={d.track} />
246|         ) : (
247|           macros.map((m, i) => <Arc key={m.key} r={MACRO_RADII[i]} stroke={MACRO_STROKE} progress={shareOf(m.value, m.goal)} color={m.color} track={d.track} />)
248|         )}
249|       </Svg>
250|       {view === 'kcal' ? (
251|         <View style={{ width: centerWidth, alignItems: 'center', justifyContent: 'center' }}>
252|           {empty ? (
253|             <Text style={[{ color: pal.muted, textAlign: 'center' }, ty(16, 1.2, W.medium)]}>{t('diary.noEntriesShort')}</Text>
254|           ) : (
255|             <>
256|               <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[{ color: pal.ink, maxWidth: centerWidth }, ty(32, 1, W.bold, { ...tabular, letterSpacing: Math.round(32 * k * -0.04 * 100) / 100 })]}>
257|                 {formatNumber(totals.kcal, locale)}
258|               </Text>
259|               <Text style={[{ color: pal.muted, marginTop: 3, textAlign: 'center' }, ty(16, 1.2, W.medium)]}>{t('common.kcal')}</Text>
260|             </>
261|           )}
262|         </View>
263|       ) : (
264|         <View style={{ width: macroWidth, alignItems: 'center', justifyContent: 'center' }}>
265|           {macros.map((m) => (
266|             <Text key={m.key} style={[{ color: pal.ink, textAlign: 'center' }, ty(16, 1.1, W.semi)]}>
267|               {`${t(`diary.macroInitial.${m.key}`)} ${formatPercent(percentOf(m.value, m.goal), locale)}`}
268|             </Text>
269|           ))}
270|         </View>
271|       )}
272|     </Pressable>
273|   );
274| 
275|   const goalButton = (
276|     <Pressable
277|       onPress={onEditGoal}
278|       accessibilityRole="button"
279|       accessibilityLabel={t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) })}
280|       style={({ pressed }) => ({ minHeight: GOAL_MIN_HEIGHT, paddingVertical: 4, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, opacity: pressed ? 0.6 : 1 })}
281|     >
282|       <Text style={[{ color: pal.muted, width: '100%' }, ty(16, 1.25, W.regular)]}>{t('diary.goal')}</Text>
283|       <Text style={[{ color: pal.ink }, ty(18, 1.2, W.bold, tabular)]}>{goalText}</Text>
284|       <Pencil color={pal.accent} />
285|     </Pressable>
286|   );
287| 
288|   const remainingBlock = empty ? null : (
289|     <View accessible accessibilityLabel={balance} accessibilityLiveRegion="polite">
290|       <Text style={[{ color: pal.muted, marginTop: layout.compact ? 0 : 3 }, ty(16, 1.3, W.medium)]}>
291|         {remaining.kind === 'left' ? t('diary.leftLabel') : t('diary.aboveLabel')}
292|       </Text>
293|       <Text style={[{ color: pal.ink }, ty(layout.compact ? 19 : 21, 1.1, W.bold, tabular)]}>{`${formatNumber(remaining.amount, locale)} ${t('common.kcal')}`}</Text>
294|     </View>
295|   );
296| 
297|   const registered = empty ? null : <Text style={[{ color: pal.muted }, ty(16, 1.2, W.medium)]}>{t('diary.registered')}</Text>;
298| 
299|   const summary = layout.stacked ? (
300|     <View style={{ gap: 10 }}>
301|       <View style={{ alignItems: 'center', gap: 5 }}>
302|         {ringButton}
303|         {registered}
304|       </View>
305|       {layout.large ? (
306|         <View style={{ gap: 4 }}>
307|           {goalButton}
308|           {remainingBlock}
309|         </View>
310|       ) : (
311|         <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 12 }}>
312|           <View style={{ flex: 1, minWidth: 0 }}>{goalButton}</View>
313|           <View style={{ flex: 1, minWidth: 0 }}>{remainingBlock}</View>
314|         </View>
315|       )}
316|     </View>
317|   ) : (
318|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15, minWidth: 0 }}>
319|       <View style={{ width: TUDIA_RING, alignItems: 'center', gap: 5 }}>
320|         {ringButton}
321|         {registered}
322|       </View>
323|       <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
324|         {goalButton}
325|         {remainingBlock}
326|       </View>
327|     </View>
328|   );
329| 
330|   return shell(
331|     <>
332|       {summary}
333|       {empty ? (
334|         <View style={{ alignItems: 'center', paddingHorizontal: 8, paddingTop: 14, paddingBottom: 2 }}>
335|           <Text style={[{ color: pal.muted, textAlign: 'center' }, ty(16, 1.35, W.regular)]}>{t('diary.noEntriesYet')}</Text>
336|         </View>
337|       ) : (
338|         <>
339|           <View style={{ height: 1, backgroundColor: pal.line, marginVertical: 18 }} />
340|           <View style={{ gap: g1 ? (flow.compact ? 10 : 13) : 15 }}>
341|             {macros.map((m) => {
342|               const v = Math.round(m.value);
343|               const g = Math.round(m.goal);
344|               const over = g > 0 && v > g;
345|               return (
346|                 <View
347|                   key={m.key}
348|                   accessible
349|                   accessibilityLabel={t('diary.macroA11y', { name: t(`macros.${m.key}`), value: v, goal: g }) + (over ? t('diary.macroOverA11y', { amount: v - g }) : '')}
350|                   style={{ gap: 6 }}
351|                 >
352|                   <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: 10 }}>
353|                     <Text style={[{ color: pal.ink, flexShrink: 1 }, ty(16, 1.25, W.semi)]}>{t(`macros.${m.key}`)}</Text>
354|                     <Text style={[{ color: pal.ink }, ty(16, 1.25, W.bold, tabular)]}>{`${v} / ${g} g`}</Text>
355|                   </View>
356|                   {over ? <Text style={[{ color: c.warningText }, ty(16, 1.25, W.bold)]}>{t('diary.macroOver', { amount: v - g })}</Text> : null}
357|                   <View style={{ height: g1 ? 9 : 8, borderRadius: 99, backgroundColor: d.track, overflow: 'hidden' }}>
358|                     <View style={{ width: `${shareOf(m.value, m.goal) * 100}%`, height: '100%', borderRadius: 99, backgroundColor: m.color }} />
359|                   </View>
360|                 </View>
361|               );
362|             })}
363|           </View>
364|         </>
365|       )}
366|       {g1 && onDetail ? (
367|         <Pressable
368|           onPress={onDetail}
369|           accessibilityRole="button"
370|           accessibilityLabel={t('diary.seeDayDetail')}
371|           style={({ pressed }) => ({
372|             minHeight: 48,
373|             marginTop: 16,
374|             borderRadius: 16,
375|             borderWidth: 1,
376|             borderColor: pal.line,
377|             backgroundColor: gp.bg,
378|             flexDirection: 'row',
379|             alignItems: 'center',
380|             justifyContent: 'center',
381|             columnGap: 10,
382|             paddingHorizontal: 12,
383|             opacity: pressed ? 0.7 : 1,
384|           })}
385|         >
386|           <Text style={[{ color: pal.ink, flexShrink: 1, textAlign: 'center' }, ty(16, 1.2, W.bold)]}>{t('diary.seeDayDetail')}</Text>
387|           <Text accessibilityElementsHidden importantForAccessibility="no" style={[{ color: pal.accent }, ty(22, 1, W.regular)]}>
388|             →
389|           </Text>
390|         </Pressable>
391|       ) : null}
392|     </>,
393|   );
394| }
```

### FILE: src/components/UndoBar.tsx (commit b81cd5c0)
```tsx
  1| import { useEffect, useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { AccessibilityInfo, Pressable, View } from 'react-native';
  4| import { Text } from './typography';
  5| 
  6| import { undoEntries } from '../db/repo';
  7| import { useApp } from '../store/app';
  8| import { font, radius, spacing, useColors } from '../theme';
  9| 
 10| /** How long the undo offer stays. */
 11| const UNDO_MS = 10_000;
 12| /** After a failed undo, Retry stays longer, but the bar still goes away by itself (it also has a close button). */
 13| const FAILED_UNDO_MS = 30_000;
 14| 
 15| /**
 16|  * "Copied 3 foods · Undo" after logging a whole meal at once (a copied day or a saved meal). Undo
 17|  * deletes exactly the entries that were added. It goes away by itself after a few seconds.
 18|  */
 19| export function UndoBar() {
 20|   const { t } = useTranslation();
 21|   const c = useColors();
 22|   const undo = useApp((s) => s.undo);
 23|   const setUndo = useApp((s) => s.setUndo);
 24|   const touchData = useApp((s) => s.touchData);
 25|   const [busy, setBusy] = useState(false);
 26|   const [failedUndo, setFailedUndo] = useState<typeof undo>(null);
 27|   const failed = undo !== null && failedUndo === undo;
 28| 
 29|   useEffect(() => {
 30|     if (!undo || busy) return;
 31|     const timer = setTimeout(() => {
 32|       // A queued expiry from offer A must not dismiss a newer offer B before React cleans A up.
 33|       if (useApp.getState().undo === undo) setUndo(null);
 34|     }, failed ? FAILED_UNDO_MS : UNDO_MS);
 35|     return () => clearTimeout(timer);
 36|   }, [busy, failed, undo, setUndo]);
 37| 
 38|   const dismiss = () => {
 39|     // Only this offer: a newer one owns its own bar.
 40|     if (undo && useApp.getState().undo === undo) setUndo(null);
 41|   };
 42| 
 43|   if (!undo) return null;
 44| 
 45|   const run = async () => {
 46|     if (busy) return;
 47|     const token = undo;
 48|     setBusy(true);
 49|     try {
 50|       await undoEntries(token.ids);
 51|       // A newer logging action owns its own undo token and must never be dismissed by this request.
 52|       if (useApp.getState().undo === token) setUndo(null);
 53|       touchData();
 54|     } catch (error) {
 55|       console.warn('Diary undo failed', error);
 56|       // Keep the exact undo token so Retry acts on the same rows; the expiry restarts with a longer time, and the bar
 57|       // can be closed. The live region only speaks on Android, so the error is also announced.
 58|       if (useApp.getState().undo === token) {
 59|         setFailedUndo(token);
 60|         AccessibilityInfo.announceForAccessibility(t('common.undoFailed'));
 61|       }
 62|     } finally {
 63|       setBusy(false);
 64|     }
 65|   };
 66| 
 67|   return (
 68|     <View
 69|       accessibilityLiveRegion="polite"
 70|       style={{
 71|         position: 'absolute',
 72|         left: spacing.lg,
 73|         right: spacing.lg,
 74|         bottom: spacing.lg,
 75|         flexDirection: 'row',
 76|         alignItems: 'center',
 77|         gap: spacing.md,
 78|         padding: spacing.md,
 79|         borderRadius: radius.lg,
 80|         backgroundColor: c.text,
 81|       }}
 82|     >
 83|       <Text style={{ flex: 1, color: c.background, fontSize: font.body }}>
 84|         {failed ? t('common.undoFailed') : undo.message}
 85|       </Text>
 86|       {/* The bar's own text color, bold and underlined: readable on the dark bar in both themes (the
 87|           terracotta was 2.7:1; audit, 3 October 2026), and a 44 px target. */}
 88|       <Pressable
 89|         onPress={run}
 90|         accessibilityRole="button"
 91|         accessibilityLabel={t(failed ? 'common.retry' : 'common.undo')}
 92|         accessibilityState={{ disabled: busy, busy }}
 93|         hitSlop={8}
 94|         disabled={busy}
 95|         style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: spacing.sm }}
 96|       >
 97|         <Text style={{ color: c.background, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' }}>
 98|           {t(failed ? 'common.retry' : 'common.undo')}
 99|         </Text>
100|       </Pressable>
101|       {failed && (
102|         <Pressable
103|           onPress={dismiss}
104|           accessibilityRole="button"
105|           accessibilityLabel={t('common.undoDismissA11y')}
106|           accessibilityState={{ disabled: busy }}
107|           hitSlop={8}
108|           disabled={busy}
109|           style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.sm }}
110|         >
111|           <Text style={{ color: c.background, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' }}>
112|             {t('common.close')}
113|           </Text>
114|         </Pressable>
115|       )}
116|     </View>
117|   );
118| }
```

### FILE: src/components/WeeklySummaryCard.tsx (commit b81cd5c0)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { useTranslation } from 'react-i18next';
 3| import { View } from 'react-native';
 4| import { Text } from './typography';
 5| 
 6| import { currentLocale } from '../i18n';
 7| import { formatDateShort, formatNumber } from '../lib/format';
 8| import { type PeriodStats, weeklyAchievements } from '../lib/periods';
 9| import type { Goals, UnitSystem } from '../lib/types';
10| import { displayWeight, weightUnit } from '../lib/units';
11| import { font, radius, spacing, useColors } from '../theme';
12| import { Card, SectionTitle, Small } from './ui';
13| 
14| /**
15|  * Improvement 6: last week (Monday to Sunday) in one card: days logged and complete, days on target,
16|  * protein and water, average calories, the weight trend's change, and what went well.
17|  */
18| export function WeeklySummaryCard({ stats, goals, units }: { stats: PeriodStats; goals: Goals; units: UnitSystem }) {
19|   const { t } = useTranslation();
20|   const c = useColors();
21|   const locale = currentLocale();
22|   const achievements = weeklyAchievements(stats);
23|   const unit = weightUnit(units);
24|   const change = stats.weightChange === null ? null : displayWeight(stats.weightChange, units);
25|   const range = `${formatDateShort(stats.from, locale)}\u00A0–\u00A0${formatDateShort(stats.to, locale)}`;
26|   const rows: { label: string; value: string }[] = [
27|     { label: t('weekly.logged'), value: `${stats.logged}/${stats.days}` },
28|     { label: t('weekly.complete'), value: `${stats.complete}/${stats.days}` },
29|     { label: t('weekly.onTarget'), value: `${stats.onTarget}/${stats.logged}` },
30|     { label: t('weekly.protein'), value: `${stats.proteinDays}/${stats.logged}` },
31|     { label: t('weekly.water'), value: `${stats.waterDays}/${stats.days}` },
32|     { label: t('weekly.avgKcal'), value: stats.avg ? `${formatNumber(stats.avg.kcal, locale)} / ${formatNumber(goals.kcal, locale)}` : '—' },
33|     {
34|       label: t('weekly.weight'),
35|       value: change === null ? '—' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${formatNumber(Math.abs(change), locale, 1)} ${unit}`,
36|     },
37|   ];
38|   return (
39|     <Card style={{ gap: spacing.md }}>
40|       <SectionTitle right={<Small>{range}</Small>}>{t('weekly.title')}</SectionTitle>
41|       <View style={{ gap: spacing.xs }}>
42|         {rows.map((r) => (
43|           <View key={r.label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
44|             <Text style={{ color: c.textMuted, fontSize: font.body, flex: 1 }}>{r.label}</Text>
45|             <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{r.value}</Text>
46|           </View>
47|         ))}
48|       </View>
49|       {achievements.length > 0 && (
50|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
51|           {achievements.map((a) => (
52|             <View
53|               key={a}
54|               style={{ maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.lg, backgroundColor: c.primarySoft }}
55|             >
56|               <Ionicons name="ribbon-outline" size={16} color={c.primary} />
57|               <Text style={{ flexShrink: 1, color: c.text, fontSize: font.small, fontWeight: '600' }}>{t(`weekly.achievement.${a}`)}</Text>
58|             </View>
59|           ))}
60|         </View>
61|       )}
62|       {stats.logged === 0 && <Small>{t('weekly.empty')}</Small>}
63|     </Card>
64|   );
65| }
```

### FILE: src/components/WeightTrendNote.tsx (commit b81cd5c0)
```tsx
 1| import { useTranslation } from 'react-i18next';
 2| import { View } from 'react-native';
 3| import { Text } from './typography';
 4| import { Ionicons } from '@expo/vector-icons';
 5| 
 6| import { currentLocale } from '../i18n';
 7| import { todayKey } from '../lib/dates';
 8| import { formatNumber } from '../lib/format';
 9| import { trendDirection, trendShown, type TrendPoint, weeklyRate } from '../lib/trend';
10| import type { UnitSystem } from '../lib/types';
11| import { displayWeight, weightUnit } from '../lib/units';
12| import { font, spacing, useColors } from '../theme';
13| import { Card, Small } from './ui';
14| 
15| /**
16|  * Improvement 1: where the weight trend is going ("bajando 0,4 kg por semana"), or why it can't say
17|  * yet. The trend smooths the day-to-day noise; it can't tell water from fat.
18|  */
19| export function WeightTrendNote({ points, units }: { points: readonly TrendPoint[]; units: UnitSystem }) {
20|   const { t } = useTranslation();
21|   const c = useColors();
22|   const locale = currentLocale();
23|   if (points.length === 0) return null;
24|   // One or two weigh-ins: show how many, and say there is no trend yet (nothing is guessed).
25|   if (!trendShown(points)) {
26|     return (
27|       <Card style={{ gap: spacing.sm }}>
28|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
29|           <Ionicons name="stats-chart-outline" size={24} color={c.brand} />
30|           <Text style={{ flex: 1, color: c.text, fontSize: font.large, fontWeight: '600' }}>
31|             {t('trend.count', { count: points.length })} · {t('trend.none')}
32|           </Text>
33|         </View>
34|         <Small>{t('trend.noneHint')}</Small>
35|       </Card>
36|     );
37|   }
38|   const rate = weeklyRate(points, todayKey());
39|   const last = points[points.length - 1];
40|   const unit = weightUnit(units);
41|   const direction = rate === null ? null : trendDirection(rate);
42|   const icon = direction === 'down' ? 'trending-down' : direction === 'up' ? 'trending-up' : 'remove';
43|   const perWeek = rate === null ? '' : `${formatNumber(Math.abs(displayWeight(rate, units)), locale, 1)} ${unit}`;
44|   return (
45|     <Card style={{ gap: spacing.sm }}>
46|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
47|         <Ionicons name={icon} size={26} color={c.brand} />
48|         <View style={{ flex: 1, gap: 2 }}>
49|           <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
50|             {t('trend.value', { value: `${formatNumber(displayWeight(last.trend, units), locale, 1)} ${unit}` })}
51|           </Text>
52|           <Text style={{ color: c.textMuted, fontSize: font.meta }}>
53|             {direction === null ? t('trend.notEnough') : t(`trend.${direction}`, { perWeek })}
54|           </Text>
55|           <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('trend.count', { count: points.length })}</Text>
56|         </View>
57|       </View>
58|       <Small>{t('trend.explain')}</Small>
59|     </Card>
60|   );
61| }
```

### FILE: src/components/WinTile.tsx (commit 33b50202)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
 3| 
 4| import { relief } from '../lib/relief';
 5| import type { WinKind } from '../lib/wins';
 6| import { radius, spacing, typeSize, useColors, useIsLight } from '../theme';
 7| import { Text } from './typography';
 8| import { ScreenImage } from './ScreenImage';
 9| 
10| /** The achievement photos (assets/wins/sha256.json). Decorative: the label names the achievement. */
11| const PHOTOS: Record<Exclude<WinKind, 'other'>, ImageSourcePropType> = {
12|   sleep: require('../../assets/wins/sleep.webp') as ImageSourcePropType,
13|   energy: require('../../assets/wins/energy.webp') as ImageSourcePropType,
14|   clothes: require('../../assets/wins/clothes.webp') as ImageSourcePropType,
15|   stairs: require('../../assets/wins/stairs.webp') as ImageSourcePropType,
16|   mood: require('../../assets/wins/mood.webp') as ImageSourcePropType,
17|   cooking: require('../../assets/wins/cooking.webp') as ImageSourcePropType,
18|   water: require('../../assets/wins/water.webp') as ImageSourcePropType,
19|   strength: require('../../assets/wins/strength.webp') as ImageSourcePropType,
20| };
21| 
22| /** One achievement to tap: its photo over its name, two per row; with large text, one per row. */
23| export function WinTile({ kind, label, selected, onPress, accessibilityLabel }: { kind: Exclude<WinKind, 'other'>; label: string; selected: boolean; onPress: () => void; accessibilityLabel: string }) {
24|   const c = useColors();
25|   const light = useIsLight();
26|   const wide = useWindowDimensions().fontScale > 1.3;
27|   return (
28|     <Pressable
29|       onPress={onPress}
30|       accessibilityRole="button"
31|       accessibilityState={{ selected }}
32|       accessibilityLabel={accessibilityLabel}
33|       style={({ pressed }) => ({
34|         width: wide ? '100%' : '48%',
35|         borderRadius: radius.lg,
36|         borderWidth: 2,
37|         borderColor: selected ? c.success : c.border,
38|         backgroundColor: c.surface,
39|         ...relief(selected ? 'forest' : 'neutral', pressed, light),
40|       })}
41|     >
42|       <ScreenImage resizeMethod="resize" source={PHOTOS[kind]} resizeMode="cover" accessible={false} accessibilityElementsHidden importantForAccessibility="no" style={{ width: '100%', height: 'auto', aspectRatio: 1, borderTopLeftRadius: radius.lg - 2, borderTopRightRadius: radius.lg - 2 }} />
43|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, minHeight: 56 }}>
44|         {selected && <Ionicons name="checkmark-circle" size={20} color={c.success} accessibilityElementsHidden importantForAccessibility="no" />}
45|         <Text style={{ flex: 1, color: c.text, fontSize: typeSize('label'), fontWeight: selected ? '600' : '500' }}>{label}</Text>
46|       </View>
47|     </Pressable>
48|   );
49| }
```

