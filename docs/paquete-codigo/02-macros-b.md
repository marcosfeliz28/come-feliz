# Come Feliz — paquete 02-macros-b: Macros: cálculo nutricional, buscador, combos y franjas

Candidato: `wt/cand18` (65185ba7). Parte 2 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/components/macros/MacrosSimple.tsx
- src/components/macros/UseAsGoal.tsx
- src/components/macros/guestMacros.ts
- src/components/macros/macrosDraftDisplay.ts
- src/data/defaultPortions.ts
- src/data/foodCombos.ts
- src/data/foodGroups.ts
- src/data/foodMeals.ts
- src/data/localNutrients.ts
- src/lib/bodyFat.ts
- src/lib/combos.ts
- src/lib/compareFoods.ts
- src/lib/dataSources.ts
- src/lib/foodArt.ts
- src/lib/foodPhotoIds.ts
- src/lib/foodPhotoMatch.ts
- src/lib/foodPlausibility.ts
- src/lib/foodQuality.ts
- src/lib/foodRowLayout.ts
- src/lib/foods.ts
- src/lib/genericFoods.ts
- src/lib/hideNumbers.ts
- src/lib/macrosEstimator.ts
- src/lib/mealIcons.ts
- src/lib/mealSlots.ts
- src/lib/meals.ts
- src/lib/menuShare.ts
- src/lib/nutrition.ts
- src/lib/openfoodfacts.ts
- src/lib/plateDraft.ts
- src/lib/proteinSplit.ts
- src/lib/search.ts
- src/lib/shareCard.ts
- src/lib/suggest.ts
- src/lib/units.ts
- src/lib/voice.ts
- src/store/addSession.ts
- src/store/plateDraft.ts
- src/store/recipeDraft.ts

---

### FILE: src/components/macros/MacrosSimple.tsx (commit cbc0e0c6)
```tsx
  1| import { useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { useWindowDimensions, View } from 'react-native';
  4| 
  5| import type { GoalNote } from '../../lib/goalNotes';
  6| import { macroPercents } from '../../lib/nutrition';
  7| import { currentLocale } from '../../i18n';
  8| import { formatPercent } from '../../lib/format';
  9| import { GoalNotes } from '../GoalNotes';
 10| import type { ActivityLevel, GoalType, Goals, Profile, Sex, UnitSystem } from '../../lib/types';
 11| import { ftInToCm, inputWeightToKg, kgToLb, parseDecimal } from '../../lib/units';
 12| import { font, radius, spacing, type, useColors } from '../../theme';
 13| import { Text } from '../typography';
 14| import { Body, Button, Card, Field, OptionCard, SectionTitle, Segmented, Small, WordFitText } from '../ui';
 15| import { draftIsUnderweight, estimateGuestMacros, formatWeeklyRate, initialMacrosDraft, type MacrosSimpleDraft } from './guestMacros';
 16| import { MacrosAreaNav, type MacrosAreaNavItem } from './MacrosAreaNav';
 17| import { roundMacrosDraft, withExactPrefill } from './macrosDraftDisplay';
 18| import { UseAsGoal } from './UseAsGoal';
 19| 
 20| type SimpleView = 'estimate' | 'result' | 'help';
 21| 
 22| function simpleNav(t: ReturnType<typeof useTranslation>['t']): readonly MacrosAreaNavItem<SimpleView>[] {
 23|   return [
 24|     { id: 'estimate', label: t('macrosArea.estimateTab'), icon: 'calculator-outline' },
 25|     { id: 'result', label: t('macrosArea.resultTab'), icon: 'pie-chart-outline' },
 26|     { id: 'help', label: t('macrosArea.helpTab'), icon: 'help-circle-outline' },
 27|   ];
 28| }
 29| 
 30| function activities(t: ReturnType<typeof useTranslation>['t']): { value: ActivityLevel; title: string; subtitle: string }[] {
 31|   return [
 32|     { value: 'sedentary', title: t('macrosArea.sedentary'), subtitle: t('macrosArea.sedentaryHint') },
 33|     { value: 'light', title: t('macrosArea.light'), subtitle: t('macrosArea.lightHint') },
 34|     { value: 'moderate', title: t('macrosArea.moderate'), subtitle: t('macrosArea.moderateHint') },
 35|     { value: 'active', title: t('macrosArea.active'), subtitle: t('macrosArea.activeHint') },
 36|     { value: 'very_active', title: t('macrosArea.veryActive'), subtitle: t('macrosArea.veryActiveHint') },
 37|   ];
 38| }
 39| 
 40| function goalChoices(t: ReturnType<typeof useTranslation>['t'], loseDisabled: boolean): { value: GoalType; title: string; disabled?: boolean }[] {
 41|   return [
 42|     { value: 'lose', title: t('macrosArea.lose'), disabled: loseDisabled },
 43|     { value: 'maintain', title: t('macrosArea.maintain') },
 44|     { value: 'gain', title: t('macrosArea.gain') },
 45|   ];
 46| }
 47| 
 48| export function MacrosSimple({
 49|   baseProfile,
 50|   initialGoals,
 51|   initialNotes = [],
 52|   onResult,
 53| }: {
 54|   baseProfile: Profile | null;
 55|   initialGoals: Goals | null;
 56|   /** The notes that go with `initialGoals` (minimum, ceiling, pregnancy…). */
 57|   initialNotes?: readonly GoalNote[];
 58|   onResult: (goals: Goals, notes: readonly GoalNote[]) => void;
 59| }) {
 60|   const { t } = useTranslation();
 61|   const c = useColors();
 62|   const { width, fontScale } = useWindowDimensions();
 63|   const [view, setView] = useState<SimpleView>('estimate');
 64|   // Point 76: the form shows prefilled numbers rounded (no «164.99396 lb»); untouched ones are calculated at full precision.
 65|   const [prefill, setPrefill] = useState(() => {
 66|     const raw = initialMacrosDraft(baseProfile);
 67|     return { raw, shown: roundMacrosDraft(raw) };
 68|   });
 69|   const [draft, setDraft] = useState<MacrosSimpleDraft>(() => prefill.shown);
 70|   const [result, setResult] = useState<Goals | null>(initialGoals);
 71|   const [notes, setNotes] = useState<readonly GoalNote[]>(initialNotes);
 72|   const underweight = draftIsUnderweight(withExactPrefill(draft, prefill));
 73|   const [error, setError] = useState<SimpleError | null>(null);
 74|   const compact = width < 370 || fontScale > 1.15;
 75|   const set = <K extends keyof MacrosSimpleDraft>(key: K, value: MacrosSimpleDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
 76| 
 77|   const switchUnits = (units: UnitSystem) => {
 78|     if (units === draft.units) return;
 79|     // From the exact numbers (an untouched prefill keeps its precision); the new units are shown rounded again.
 80|     const current = withExactPrefill(draft, prefill);
 81|     const parsedWeight = parseDecimal(current.weight);
 82|     const weightKg = inputWeightToKg(parsedWeight, current.units);
 83|     const heightCm = current.units === 'metric'
 84|       ? parseDecimal(current.heightCm)
 85|       : ftInToCm(parseDecimal(current.heightFt), parseDecimal(current.heightIn || '0'));
 86|     const next = { ...current, units };
 87|     if (Number.isFinite(weightKg)) next.weight = String(units === 'imperial' ? Math.round(kgToLb(weightKg) * 100000) / 100000 : Math.round(weightKg * 100) / 100);
 88|     if (Number.isFinite(heightCm)) {
 89|       const totalInches = heightCm / 2.54;
 90|       const heightFt = Math.floor(totalInches / 12);
 91|       next.heightCm = String(Math.round(heightCm * 10) / 10);
 92|       next.heightFt = String(heightFt);
 93|       next.heightIn = String(Math.round((totalInches - heightFt * 12) * 10000) / 10000);
 94|     }
 95|     if (current.weeklyRate.trim()) {
 96|       const rateKg = inputWeightToKg(parseDecimal(current.weeklyRate), current.units);
 97|       if (Number.isFinite(rateKg)) next.weeklyRate = formatWeeklyRate(rateKg, units);
 98|     }
 99|     const shown = roundMacrosDraft(next);
100|     setPrefill({ raw: next, shown });
101|     setDraft(shown);
102|   };
103| 
104|   const calculate = () => {
105|     const outcome = estimateGuestMacros(withExactPrefill(draft, prefill), baseProfile);
106|     if (!outcome.ok) {
107|       setError(outcome);
108|       return;
109|     }
110|     setError(null);
111|     setResult(outcome.goals);
112|     setNotes(outcome.notes);
113|     onResult(outcome.goals, outcome.notes);
114|     setView('result');
115|   };
116| 
117|   return (
118|     <View style={{ gap: spacing.md }}>
119|       {view === 'estimate' && (
120|         <>
121|           <View style={{ gap: spacing.xs }}>
122|             <SectionTitle>{t('macrosArea.estimateTitle')}</SectionTitle>
123|             <Small>{baseProfile ? t('macrosArea.existingProfile') : t('macrosArea.guestProfile')}</Small>
124|           </View>
125|           <Card style={{ gap: spacing.md }}>
126|             <View style={{ gap: spacing.xs }}>
127|               <Small style={{ fontWeight: '600' }}>{t('macrosArea.formulaSex')}</Small>
128|               <Segmented<Sex | ''>
129|                 value={draft.sex}
130|                 onChange={(value) => set('sex', value)}
131|                 options={[{ value: 'female', label: t('macrosArea.female') }, { value: 'male', label: t('macrosArea.male') }]}
132|               />
133|             </View>
134|             <Field
135|               label={t('macrosArea.birthYear')}
136|               value={draft.birthYear}
137|               onChangeText={(value) => set('birthYear', value.replace(/\D/g, '').slice(0, 4))}
138|               keyboardType="number-pad"
139|               placeholder={t('macrosArea.birthYearExample')}
140|             />
141|             <View style={{ gap: spacing.xs }}>
142|               <Small style={{ fontWeight: '600' }}>{t('macrosArea.units')}</Small>
143|               <Segmented<UnitSystem>
144|                 value={draft.units}
145|                 onChange={switchUnits}
146|                 options={[{ value: 'metric', label: 'kg · cm' }, { value: 'imperial', label: 'lb · ft/in' }]}
147|               />
148|             </View>
149|             {draft.units === 'metric' ? (
150|               <Field label={t('macrosArea.height')} suffix="cm" value={draft.heightCm} onChangeText={(value) => set('heightCm', value)} keyboardType="decimal-pad" />
151|             ) : (
152|               <View style={{ flexDirection: compact ? 'column' : 'row', gap: spacing.sm }}>
153|                 <Field label={t('macrosArea.height')} suffix="ft" value={draft.heightFt} onChangeText={(value) => set('heightFt', value)} keyboardType="number-pad" containerStyle={{ flex: 1 }} />
154|                 <Field label={t('macrosArea.height')} suffix="in" value={draft.heightIn} onChangeText={(value) => set('heightIn', value)} keyboardType="decimal-pad" containerStyle={{ flex: 1 }} />
155|               </View>
156|             )}
157|             <Field label={t('macrosArea.weight')} suffix={draft.units === 'metric' ? 'kg' : 'lb'} value={draft.weight} onChangeText={(value) => set('weight', value)} keyboardType="decimal-pad" />
158|             <ChoiceGrid title={t('macrosArea.activity')} compact options={activities(t)} value={draft.activity} onChange={(value) => set('activity', value)} />
159|             <ChoiceGrid title={t('macrosArea.goal')} compact options={goalChoices(t, underweight)} value={draft.goal} onChange={(value) => set('goal', value)} />
160|             {underweight ? <Small style={draft.goal === 'lose' ? { color: c.danger } : undefined}>{t('macrosArea.underweightLose')}</Small> : null}
161|             {draft.goal && draft.goal !== 'maintain' ? (
162|               <Field
163|                 label={t('macrosArea.weeklyRate')}
164|                 suffix={draft.units === 'metric' ? 'kg' : 'lb'}
165|                 value={draft.weeklyRate}
166|                 onChangeText={(value) => set('weeklyRate', value)}
167|                 keyboardType="decimal-pad"
168|               />
169|             ) : null}
170|             {error ? <Body style={{ color: c.danger }}>{errorText(error, t)}</Body> : null}
171|             <Button title={t('macrosArea.calculate')} icon="calculator-outline" onPress={calculate} />
172|           </Card>
173|         </>
174|       )}
175| 
176|       {view === 'result' && (result ? <MacrosResult goals={result} notes={notes} units={draft.units} onAdjust={() => setView('estimate')} /> : <EmptyResult onEstimate={() => setView('estimate')} />)}
177| 
178|       {view === 'help' && (
179|         <Card style={{ gap: spacing.md, backgroundColor: c.primarySoft }}>
180|           <SectionTitle>{t('macrosArea.helpTitle')}</SectionTitle>
181|           <Body muted>{t('macrosArea.helpPrivacy')}</Body>
182|           <Small>{t('macrosArea.helpAccess')}</Small>
183|         </Card>
184|       )}
185| 
186|       <MacrosAreaNav items={simpleNav(t)} value={view} onChange={setView} />
187|     </View>
188|   );
189| }
190| 
191| type SimpleError = Exclude<ReturnType<typeof estimateGuestMacros>, { ok: true }>;
192| 
193| function errorText(error: SimpleError, t: ReturnType<typeof useTranslation>['t']): string {
194|   switch (error.reason) {
195|     case 'missing_fields':
196|       return t('macrosArea.missingFields');
197|     case 'invalid_profile':
198|       return t('macrosArea.invalidProfile');
199|     case 'invalid_rate':
200|       return t('macrosArea.invalidRate');
201|     case 'underweight_lose':
202|       return t('macrosArea.underweightLose');
203|     case 'goal_out_of_range':
204|       return t('macrosArea.invalidGoal', { field: t(error.field === 'kcal' ? 'macros.calories' : 'macros.' + error.field).toLocaleLowerCase() });
205|   }
206| }
207| 
208| function ChoiceGrid<T extends string>({ title, options, value, onChange, compact }: {
209|   title: string;
210|   options: { value: T; title: string; subtitle?: string; disabled?: boolean }[];
211|   value: T | '';
212|   onChange: (value: T) => void;
213|   compact: boolean;
214| }) {
215|   return (
216|     <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
217|       <Small style={{ fontWeight: '600' }}>{title}</Small>
218|       {/* A column must not wrap: wrapped columns size to their content and the card's text column (flex: 1) gets
219|           no width, leaving only the radio circle (QA encargo 32, step 4). One card per row, full width. */}
220|       <View style={compact ? { flexDirection: 'column', gap: spacing.sm } : { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
221|         {options.map((option) => (
222|           <View key={option.value} style={compact ? { alignSelf: 'stretch' } : { flexGrow: 1, flexBasis: 120 }}>
223|             <OptionCard title={option.title} subtitle={option.subtitle} selected={value === option.value} disabled={option.disabled} onPress={() => onChange(option.value)} />
224|           </View>
225|         ))}
226|       </View>
227|     </View>
228|   );
229| }
230| 
231| function EmptyResult({ onEstimate }: { onEstimate: () => void }) {
232|   const { t } = useTranslation();
233|   return (
234|     <Card style={{ gap: spacing.md }}>
235|       <SectionTitle>{t('macrosArea.emptyTitle')}</SectionTitle>
236|       <Body muted>{t('macrosArea.emptyCopy')}</Body>
237|       <Button title={t('macrosArea.emptyAction')} onPress={onEstimate} />
238|     </Card>
239|   );
240| }
241| 
242| function MacrosResult({ goals, notes, units, onAdjust }: { goals: Goals; notes: readonly GoalNote[]; units: UnitSystem; onAdjust: () => void }) {
243|   const { t } = useTranslation();
244|   const c = useColors();
245|   const percentages = macroPercents(goals);
246|   const { width, fontScale } = useWindowDimensions();
247|   const rows = width < 400 || fontScale > 1.15;
248|   return (
249|     <Card style={{ gap: spacing.md }}>
250|       <View>
251|         <Small style={{ color: c.primary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 }}>{t('macrosArea.resultTitle')}</Small>
252|         <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: spacing.sm, marginTop: spacing.xs }}>
253|           <Text accessibilityRole="header" style={{ color: c.text, ...type.numLg }}>{goals.kcal.toLocaleString(currentLocale() === 'en' ? 'en-US' : 'es-DO')}</Text>
254|           <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('macrosArea.dailyKcal')}</Text>
255|         </View>
256|       </View>
257|       {/* Point 76: below 400 dp (or with large text) one macro per row, so «Carbohidratos» never breaks inside the word. */}
258|       <View style={rows ? { gap: spacing.sm } : { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
259|         <MacroMetric label={t('macros.protein')} value={goals.protein} percent={percentages.protein} color={c.protein} ink={c.protein} row={rows} />
260|         <MacroMetric label={t('macros.carbs')} value={goals.carbs} percent={percentages.carbs} color={c.carbs} ink={c.carbsText} row={rows} />
261|         <MacroMetric label={t('macros.fat')} value={goals.fat} percent={percentages.fat} color={c.fat} ink={c.fatText} row={rows} />
262|       </View>
263|       {/* The same notes as the onboarding (points 67, 68, 73): pace, minimum, ceiling, high protein and pregnancy. */}
264|       <GoalNotes notes={notes} units={units} />
265|       <Small>{t('macrosArea.resultNotice')}</Small>
266|       <UseAsGoal result={goals} />
267|       <Button title={t('macrosArea.adjust')} variant="secondary" onPress={onAdjust} />
268|     </Card>
269|   );
270| }
271| 
272| function MacroMetric({ label, value, percent, color, ink, row }: { label: string; value: number; percent: number; color: string; ink: string; row: boolean }) {
273|   const c = useColors();
274|   if (row) {
275|     return (
276|       <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
277|         <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
278|         <Text style={{ flex: 1, minWidth: 0, color: ink, fontSize: font.body, fontWeight: '600' }}>{label}</Text>
279|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{`${value} g`}</Text>
280|         <Small>{formatPercent(percent, currentLocale())}</Small>
281|       </View>
282|     );
283|   }
284|   return (
285|     <View style={{ flexGrow: 1, flexBasis: 92, minWidth: 0, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt, gap: 2 }}>
286|       <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
287|       <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{`${value} g`}</Text>
288|       {/* The name on its own line, shrunk only if its one word is wider than the box; the share under it. */}
289|       <WordFitText text={label} style={{ color: ink, fontSize: font.small, fontWeight: '600' }} />
290|       <Small>{formatPercent(percent, currentLocale())}</Small>
291|     </View>
292|   );
293| }
```

### FILE: src/components/macros/UseAsGoal.tsx (commit b81cd5c0)
```tsx
  1| import { useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| import { AccessibilityInfo, Alert, Pressable, View } from 'react-native';
  4| 
  5| import { currentLocale } from '../../i18n';
  6| import { formatNumber } from '../../lib/format';
  7| import type { Goals } from '../../lib/types';
  8| import { useApp } from '../../store/app';
  9| import { font, radius, spacing, useColors } from '../../theme';
 10| import { Text } from '../typography';
 11| import { Button, Small } from '../ui';
 12| 
 13| const sameTargets = (a: Goals | null, b: Goals) =>
 14|   !!a && a.kcal === b.kcal && a.protein === b.protein && a.carbs === b.carbs && a.fat === b.fat;
 15| 
 16| /**
 17|  * «Usar como mi meta diaria» (point 74): the Macros result becomes the profile's daily goals (kcal and macros; water stays),
 18|  * after a confirmation and with Deshacer, which puts the previous goals back. Saving goes through the store's own `saveGoals`,
 19|  * which refuses goals outside what the app can keep. The result itself comes from the reviewed calculator, safety limits included.
 20|  * Without a profile (a guest) there are no daily goals to set, so nothing is shown.
 21|  */
 22| export function UseAsGoal({ result }: { result: Goals }) {
 23|   const { t } = useTranslation();
 24|   const c = useColors();
 25|   const locale = currentLocale();
 26|   const profile = useApp((s) => s.profile);
 27|   const stored = useApp((s) => s.goals);
 28|   const saveGoals = useApp((s) => s.saveGoals);
 29|   /** Set right after saving: the goals that were there before, for Deshacer. */
 30|   const [previous, setPrevious] = useState<{ goals: Goals; for: Goals } | null>(null);
 31|   const [busy, setBusy] = useState(false);
 32|   const [error, setError] = useState(false);
 33|   if (!profile) return null;
 34| 
 35|   const n = (v: number) => formatNumber(v, locale);
 36|   const justSet = previous !== null && previous.for === result && sameTargets(stored, result);
 37| 
 38|   const apply = async () => {
 39|     if (busy) return;
 40|     setBusy(true);
 41|     setError(false);
 42|     const before = stored;
 43|     // Chosen on purpose, so it is kept as the person's own goal: a later profile change does not silently recalculate it.
 44|     const next: Goals = { kcal: result.kcal, protein: result.protein, carbs: result.carbs, fat: result.fat, waterMl: before?.waterMl ?? result.waterMl, custom: true };
 45|     try {
 46|       await saveGoals(next);
 47|       if (before) setPrevious({ goals: before, for: result });
 48|       AccessibilityInfo.announceForAccessibility(t('macrosArea.useAsGoalDone', { kcal: n(result.kcal) }));
 49|     } catch (e) {
 50|       console.warn('Goals not saved', e);
 51|       setError(true);
 52|     } finally {
 53|       setBusy(false);
 54|     }
 55|   };
 56| 
 57|   const confirm = () =>
 58|     Alert.alert(
 59|       t('macrosArea.useAsGoalConfirmTitle'),
 60|       t('macrosArea.useAsGoalConfirm', { kcal: n(result.kcal), protein: n(result.protein), carbs: n(result.carbs), fat: n(result.fat) }),
 61|       [
 62|         { text: t('common.cancel'), style: 'cancel' },
 63|         { text: t('macrosArea.useAsGoalOk'), onPress: () => void apply() },
 64|       ],
 65|     );
 66| 
 67|   const undo = async () => {
 68|     if (!previous || busy) return;
 69|     setBusy(true);
 70|     try {
 71|       await saveGoals(previous.goals);
 72|       setPrevious(null);
 73|       AccessibilityInfo.announceForAccessibility(t('macrosArea.useAsGoalUndone'));
 74|     } catch (e) {
 75|       console.warn('Goals not restored', e);
 76|       setError(true);
 77|     } finally {
 78|       setBusy(false);
 79|     }
 80|   };
 81| 
 82|   if (justSet) {
 83|     return (
 84|       <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
 85|         <Text style={{ flex: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('macrosArea.useAsGoalDone', { kcal: n(result.kcal) })}</Text>
 86|         <Pressable
 87|           onPress={undo}
 88|           disabled={busy}
 89|           accessibilityRole="button"
 90|           accessibilityLabel={t('common.undo')}
 91|           accessibilityState={{ disabled: busy, busy }}
 92|           style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xs }}
 93|         >
 94|           <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' }}>{t('common.undo')}</Text>
 95|         </Pressable>
 96|       </View>
 97|     );
 98|   }
 99|   if (sameTargets(stored, result)) return <Small>{t('macrosArea.useAsGoalCurrent')}</Small>;
100|   return (
101|     <View style={{ gap: spacing.xs }}>
102|       <Button title={t('macrosArea.useAsGoal')} icon="flag-outline" onPress={confirm} loading={busy} />
103|       {error ? <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small }}>{t('macrosArea.useAsGoalError')}</Text> : null}
104|     </View>
105|   );
106| }
```

### FILE: src/components/macros/guestMacros.ts (commit ae622e38)
```ts
  1| import { goalNotes, type GoalNote } from '../../lib/goalNotes';
  2| import { estimateMacros, type MacrosEstimateResult } from '../../lib/macrosEstimator';
  3| import { DEFAULT_MACRO_STYLE, isUnderweight } from '../../lib/nutrition';
  4| import type { ActivityLevel, GoalType, Profile, Sex, UnitSystem } from '../../lib/types';
  5| import { ftInToCm, inputWeightToKg, kgToLb, parseDecimal } from '../../lib/units';
  6| 
  7| export type MacrosSimpleDraft = {
  8|   sex: Sex | '';
  9|   birthYear: string;
 10|   units: UnitSystem;
 11|   heightCm: string;
 12|   heightFt: string;
 13|   heightIn: string;
 14|   weight: string;
 15|   activity: ActivityLevel | '';
 16|   goal: GoalType | '';
 17|   weeklyRate: string;
 18| };
 19| 
 20| export type GuestMacrosResult =
 21|   | (Extract<MacrosEstimateResult, { ok: true }> & { notes: GoalNote[] })
 22|   | Exclude<MacrosEstimateResult, { ok: true }>
 23|   | { ok: false; reason: 'missing_fields' }
 24|   /** «Bajar» or «Subir» with a pace of 0 (or none): it would be maintenance without saying so (audit B2). */
 25|   | { ok: false; reason: 'invalid_rate' }
 26|   /** «Bajar» with a BMI under 18.5: not calculated (point 68). */
 27|   | { ok: false; reason: 'underweight_lose' };
 28| 
 29| /**
 30|  * Safe maximum of the free weekly pace in Simple (point 68): losing, 1 % of body weight and never more than 1 kg;
 31|  * gaining, 0.5 kg. A faster pace typed in the field is calculated at this one, and the result says so.
 32|  */
 33| export const SIMPLE_MAX_LOSS_KG = 1;
 34| export const SIMPLE_MAX_LOSS_SHARE = 0.01;
 35| export const SIMPLE_MAX_GAIN_KG = 0.5;
 36| 
 37| export function simpleMaxRateKg(goal: 'lose' | 'gain', weightKg: number): number {
 38|   if (goal === 'gain') return SIMPLE_MAX_GAIN_KG;
 39|   return Math.min(SIMPLE_MAX_LOSS_KG, Math.floor(weightKg * SIMPLE_MAX_LOSS_SHARE * 100) / 100);
 40| }
 41| 
 42| /** True when the draft's weight and height give a BMI under 18.5 (Simple disables «Bajar»). */
 43| export function draftIsUnderweight(draft: MacrosSimpleDraft): boolean {
 44|   const heightCm = draft.units === 'metric'
 45|     ? parseDecimal(draft.heightCm)
 46|     : ftInToCm(parseDecimal(draft.heightFt), parseDecimal(draft.heightIn || '0'));
 47|   const weightKg = inputWeightToKg(parseDecimal(draft.weight), draft.units);
 48|   if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm <= 0 || weightKg <= 0) return false;
 49|   return isUnderweight({ weightKg, heightCm });
 50| }
 51| 
 52| /** Guests start empty so the calculator never invents personal data. */
 53| export function initialMacrosDraft(profile: Profile | null): MacrosSimpleDraft {
 54|   if (!profile) {
 55|     return {
 56|       sex: '', birthYear: '', units: 'metric', heightCm: '', heightFt: '', heightIn: '',
 57|       weight: '', activity: '', goal: '', weeklyRate: '',
 58|     };
 59|   }
 60| 
 61|   const totalInches = profile.heightCm / 2.54;
 62|   const heightFt = Math.floor(totalInches / 12);
 63|   return {
 64|     sex: profile.sex,
 65|     birthYear: String(profile.birthYear),
 66|     units: profile.units,
 67|     heightCm: String(Math.round(profile.heightCm * 10) / 10),
 68|     heightFt: String(heightFt),
 69|     heightIn: String(Math.round((totalInches - heightFt * 12) * 10000) / 10000),
 70|     weight: String(profile.units === 'imperial' ? Math.round(kgToLb(profile.weightKg) * 100000) / 100000 : profile.weightKg),
 71|     activity: profile.activity,
 72|     goal: profile.goal,
 73|     weeklyRate: profile.goal === 'maintain' ? '' : formatWeeklyRate(profile.weeklyRateKg, profile.units),
 74|   };
 75| }
 76| 
 77| /**
 78|  * «Ritmo aproximado por semana» as the field shows it: one decimal in kg and in lb (QA 41: 0.5 kg showed «1.10231 lb»). The
 79|  * app's own quarter-kilo steps (0.25 / 0.75 kg) keep their two decimals in kg, so a stored plan does not move by rounding.
 80|  */
 81| const LB_DISPLAY_STEP_KG = 0.05 / 2.20462 + 1e-9;
 82| 
 83| export function formatWeeklyRate(rateKg: number, units: UnitSystem): string {
 84|   if (units === 'imperial') return String(Math.round(kgToLb(rateKg) * 10) / 10);
 85|   // A value within the lb display's rounding (±0.05 lb ≈ ±0.023 kg) of a quarter kilo is that quarter, so switching
 86|   // kg → lb → kg gives back 0.25 / 0.5 / 0.75 instead of drifting to 0.3 / 0.8.
 87|   const quarter = Math.round(rateKg * 4) / 4;
 88|   if (Math.abs(rateKg - quarter) <= LB_DISPLAY_STEP_KG) return String(quarter);
 89|   return String(Math.round(rateKg * 10) / 10);
 90| }
 91| 
 92| /** Builds an ephemeral profile, then delegates validation and math to the reviewed calculator. */
 93| export function estimateGuestMacros(draft: MacrosSimpleDraft, existingProfile: Profile | null, now = new Date()): GuestMacrosResult {
 94|   if (!draft.sex || !draft.activity || !draft.goal || !draft.birthYear.trim() || !draft.weight.trim()) {
 95|     return { ok: false, reason: 'missing_fields' };
 96|   }
 97| 
 98|   const birthYear = Number(draft.birthYear);
 99|   const heightCm = draft.units === 'metric'
100|     ? parseDecimal(draft.heightCm)
101|     : ftInToCm(parseDecimal(draft.heightFt), parseDecimal(draft.heightIn || '0'));
102|   const weightKg = inputWeightToKg(parseDecimal(draft.weight), draft.units);
103|   const weeklyRateKg = draft.goal === 'maintain' ? 0 : inputWeightToKg(parseDecimal(draft.weeklyRate), draft.units);
104| 
105|   if (!Number.isInteger(birthYear) || !Number.isFinite(heightCm) || !Number.isFinite(weightKg)) {
106|     return { ok: false, reason: 'missing_fields' };
107|   }
108|   if (draft.goal !== 'maintain' && !(weeklyRateKg > 0)) return { ok: false, reason: 'invalid_rate' };
109|   if (draft.goal === 'lose' && isUnderweight({ weightKg, heightCm })) return { ok: false, reason: 'underweight_lose' };
110|   const maxRateKg = draft.goal === 'maintain' ? 0 : simpleMaxRateKg(draft.goal, weightKg);
111|   const requestedKg = Math.round(weeklyRateKg * 100) / 100;
112|   const rateCapped = draft.goal !== 'maintain' && requestedKg > maxRateKg;
113| 
114|   const baseProfile: Profile = {
115|     ...(existingProfile?.name ? { name: existingProfile.name } : {}),
116|     sex: draft.sex,
117|     birthYear,
118|     heightCm: Math.round(heightCm * 10) / 10,
119|     weightKg: Math.round(weightKg * 100) / 100,
120|     activity: draft.activity,
121|     goal: draft.goal,
122|     weeklyRateKg: rateCapped ? maxRateKg : requestedKg,
123|     units: draft.units,
124|     macroStyle: existingProfile?.macroStyle ?? DEFAULT_MACRO_STYLE,
125|     // The person's own body-fat figure stays (protein on lean mass); the Simple calculator does not ask for it.
126|     ...(existingProfile?.bodyFatPct !== undefined ? { bodyFatPct: existingProfile.bodyFatPct } : {}),
127|   };
128| 
129|   const outcome = estimateMacros(baseProfile, { weightKg: baseProfile.weightKg, activity: baseProfile.activity, goal: baseProfile.goal }, now);
130|   if (!outcome.ok) return outcome;
131|   // The guest always gets the notes of the onboarding (point 73): pace, minimum, ceiling, high protein, pregnancy.
132|   const notes: GoalNote[] = [
133|     ...(rateCapped ? [{ kind: 'rateCapped' as const, requestedKg, appliedKg: maxRateKg }] : []),
134|     ...goalNotes(outcome.profile, now, { includeHighProtein: true }),
135|   ];
136|   return { ...outcome, notes };
137| }
```

### FILE: src/components/macros/macrosDraftDisplay.ts (commit a08e1b25)
```ts
 1| import type { MacrosSimpleDraft } from './guestMacros';
 2| 
 3| const round1 = (value: number) => Math.round(value * 10) / 10;
 4| 
 5| /** «164.99396» → «165», «68.25» → «68.3». Anything that is not a number is left as it is. */
 6| function oneDecimal(text: string): string {
 7|   const value = Number(text);
 8|   return text.trim() !== '' && Number.isFinite(value) ? String(round1(value)) : text;
 9| }
10| 
11| /**
12|  * What the Macros form shows for a prefilled draft (point 76): at most one decimal for weight and height, so a profile in
13|  * pounds no longer shows «4.0157 in» or «164.99396 lb». Inches that round up to 12 carry into the next foot (5 ft 11.96 in is
14|  * 6 ft 0 in, never «5 ft 12 in»).
15|  */
16| export function roundMacrosDraft(draft: MacrosSimpleDraft): MacrosSimpleDraft {
17|   const next = { ...draft, heightCm: oneDecimal(draft.heightCm), weight: oneDecimal(draft.weight) };
18|   const ft = Number(draft.heightFt);
19|   const inches = Number(draft.heightIn);
20|   if (draft.heightFt.trim() !== '' && draft.heightIn.trim() !== '' && Number.isFinite(ft) && Number.isFinite(inches)) {
21|     let shownFt = ft;
22|     let shownIn = round1(inches);
23|     if (shownIn >= 12) {
24|       shownFt += Math.floor(shownIn / 12);
25|       shownIn = round1(shownIn - 12 * Math.floor(shownIn / 12));
26|     }
27|     next.heightFt = String(shownFt);
28|     next.heightIn = String(shownIn);
29|   }
30|   return next;
31| }
32| 
33| /**
34|  * The draft to calculate with: a prefilled number the person did not touch keeps its full precision (the rounding is only
35|  * for reading), so showing «165 lb» never changes the result of a profile stored as 74.84 kg.
36|  */
37| export function withExactPrefill(draft: MacrosSimpleDraft, prefill: { raw: MacrosSimpleDraft; shown: MacrosSimpleDraft }): MacrosSimpleDraft {
38|   if (draft.units !== prefill.raw.units) return draft;
39|   const height = draft.units === 'imperial' ? (['heightFt', 'heightIn'] as const) : (['heightCm'] as const);
40|   const exact = { ...draft };
41|   // The two halves of a height in feet and inches go together: both untouched, or the typed ones are used.
42|   if (height.every((key) => draft[key] === prefill.shown[key])) for (const key of height) exact[key] = prefill.raw[key];
43|   if (draft.weight === prefill.shown.weight) exact.weight = prefill.raw.weight;
44|   return exact;
45| }
```

### FILE: src/data/defaultPortions.ts (commit 66d9cc8f)
```ts
 1| /**
 2|  * Point 78 (Dot's revision 2, checked 7 Dec 2026 against assets/data/generic-foods.db): the serving a generic food opens with,
 3|  * when its first USDA portion is an unlikely amount (a whole pizza, one fluid ounce of beer, a cup of syrup, an inch of banana).
 4|  * Each one is an existing portion of the same food (label in English, as stored, and its grams); the original portions stay as
 5|  * choices and nothing else changes: no nutrient, no id, no logged entry. A test checks every pair against the database.
 6|  */
 7| export const DEFAULT_PORTIONS: Readonly<Record<string, { labelEn: string; grams: number }>> = {
 8|   // Dot proposed an estimated 1 tbsp (21 g), not a stored portion: the stored quarter cup is used.
 9|   US167953: { labelEn: '0.25 cup', grams: 84 }, // Fruit syrup
10|   US168746: { labelEn: '1 can', grams: 356 }, // Alcoholic beverage, beer, regular, all
11|   US168747: { labelEn: '12 fl oz', grams: 357 }, // Alcoholic beverage, beer, regular, BUDWEISER
12|   US168748: { labelEn: '12 fl oz', grams: 355 }, // Alcoholic beverage, beer, light, BUDWEISER SELECT
13|   US168749: { labelEn: '1 can or bottle (12 fl oz)', grams: 354 }, // Alcoholic beverage, beer, light
14|   US168835: { labelEn: '2 tbsp', grams: 38 }, // Syrups, chocolate, fudge-type
15|   US168836: { labelEn: '1 tbsp', grams: 20 }, // Syrups, corn, dark
16|   US168837: { labelEn: '1 tbsp', grams: 22 }, // Syrups, corn, light
17|   US168839: { labelEn: '1 tbsp', grams: 20 }, // Syrups, table blends, corn, refiner, and sugar
18|   US169572: { labelEn: '12 fl oz', grams: 354 }, // Alcoholic beverage, beer, light, BUD LIGHT
19|   US169575: { labelEn: '12 fl oz', grams: 354 }, // Alcoholic beverage, beer, light, low carb
20|   US169660: { labelEn: '1 tbsp', grams: 21 }, // Syrups, malt
21|   US169662: { labelEn: '1 tbsp', grams: 21 }, // Syrups, sorghum
22|   US169666: { labelEn: '2 tbsp', grams: 41 }, // Toppings, nuts in syrup
23|   US171906: { labelEn: '1 bottle', grams: 355 }, // Alcoholic beverages, beer, higher alcohol
24|   US174863: { labelEn: '1 cup', grams: 237 }, // Malt beverage, includes non-alcoholic beer
25|   US2708612: { labelEn: '1 piece, NFS', grams: 97 }, // Pizza, cheese, from frozen, thin crust
26|   US2708624: { labelEn: '1 piece, NFS', grams: 109 }, // Pizza, cheese, with vegetables, from frozen, thin crust
27|   US2708633: { labelEn: '1 piece, large pizza', grams: 137 }, // Pizza, cheese, with fruit, medium crust
28|   US2708636: { labelEn: '1 piece, NFS', grams: 102 }, // Pizza with pepperoni, from frozen, medium crust
29|   US2708638: { labelEn: '1 piece, small pizza', grams: 86 }, // Pizza with pepperoni, from restaurant or fast food, NS as to type of crust
30|   US2708639: { labelEn: '1 piece, small pizza', grams: 62 }, // Pizza with pepperoni, from restaurant or fast food, thin crust
31|   US2708649: { labelEn: '1 piece, extra-large pizza', grams: 143 }, // Pizza with meat other than pepperoni, from restaurant or fast food, NS as to type of crust
32|   US2708658: { labelEn: '1 piece, medium pizza', grams: 109 }, // Pizza with extra meat, medium crust
33|   US2708660: { labelEn: '1 piece, NFS', grams: 103 }, // Pizza with meat and vegetables, from frozen, thin crust
34|   US2708663: { labelEn: '1 piece, extra-large pizza', grams: 119 }, // Pizza with meat and vegetables, from restaurant or fast food, thin crust
35|   US2708665: { labelEn: '1 piece, extra-large pizza', grams: 155 }, // Pizza with meat and vegetables, from restaurant or fast food, thick crust
36|   US2708666: { labelEn: '1 piece, NFS', grams: 129 }, // Pizza with extra meat and extra vegetables, thin crust
37|   US2708667: { labelEn: '1 piece, extra-large pizza', grams: 181 }, // Pizza with extra meat and extra vegetables, thick crust
38|   US2708670: { labelEn: '1 piece, small pizza', grams: 106 }, // Pizza with meat and fruit, medium crust
39|   US2708677: { labelEn: '1 piece, NFS', grams: 141 }, // White pizza, cheese, thick crust
40|   US2708678: { labelEn: '1 piece, extra-large pizza', grams: 122 }, // White pizza, cheese, with vegetables, thin crust
41|   US2708680: { labelEn: '1 piece, medium pizza', grams: 71 }, // White pizza, cheese, with meat, thin crust
42|   US2708688: { labelEn: '1 piece, extra-large pizza', grams: 139 }, // Pizza, cheese, whole wheat thick crust
43|   US2708697: { labelEn: '1 piece, extra-large pizza', grams: 133 }, // Pizza, cheese and vegetables, gluten-free thin crust
44|   US2708698: { labelEn: '1 piece, extra-large pizza', grams: 155 }, // Pizza, cheese and vegetables, gluten-free thick crust
45|   US2708699: { labelEn: '1 piece, small pizza', grams: 79 }, // Breakfast pizza with egg
46|   US2709224: { labelEn: '1 banana', grams: 126 }, // Banana, raw
47| };
```

### FILE: src/data/foodCombos.ts (commit 948e12ec)
```ts
  1| import type { LocalizedText, MealType } from '../lib/types';
  2| 
  3| /**
  4|  * Point 80: one-tap Dominican combos. Each one is a list of foods that already exist in the built-in
  5|  * list (src/data/foods-latam.ts), each with the grams of one of that food's own servings, so the
  6|  * entries it logs are the same a person would log one by one (and can be edited one by one). No new
  7|  * food and no value of its own: a combo only groups catalog foods. Ids are stable: never rename one.
  8|  * `meals`: the meals it is usually eaten at (shown first there; it can be logged at any meal).
  9|  * Tests: src/lib/__tests__/foodCombos.test.ts.
 10|  */
 11| export type FoodComboItem = { foodId: string; grams: number };
 12| export type FoodCombo = {
 13|   id: string;
 14|   name: LocalizedText;
 15|   meals: readonly MealType[];
 16|   items: readonly FoodComboItem[];
 17|   /** Point 79: other names the search finds it by (whole words), in either language. */
 18|   aliases?: readonly string[];
 19| };
 20| 
 21| export const FOOD_COMBOS: readonly FoodCombo[] = [
 22|   {
 23|     id: 'bandera',
 24|     name: { es: 'La bandera dominicana', en: 'La bandera (rice, beans and chicken)' },
 25|     meals: ['lunch', 'dinner'],
 26|     aliases: ['bandera', 'bandera con pollo', 'dominican bandera', 'dominican flag meal'],
 27|     items: [
 28|       { foodId: 'do-arroz-blanco', grams: 240 },
 29|       { foodId: 'do-habichuelas-rojas', grams: 130 },
 30|       { foodId: 'do-pollo-guisado', grams: 130 },
 31|       { foodId: 'do-ensalada-verde', grams: 100 },
 32|     ],
 33|   },
 34|   {
 35|     id: 'mangu-tres-golpes',
 36|     name: { es: 'Mangú con los tres golpes', en: 'Mangú with los tres golpes' },
 37|     meals: ['breakfast', 'dinner'],
 38|     items: [
 39|       { foodId: 'do-mangu', grams: 230 },
 40|       { foodId: 'do-salami-frito', grams: 60 },
 41|       { foodId: 'do-queso-frito', grams: 60 },
 42|       { foodId: 'do-huevo-frito', grams: 46 },
 43|     ],
 44|   },
 45|   {
 46|     id: 'desayuno-tipico',
 47|     name: { es: 'Desayuno típico (pan, huevos y queso)', en: 'Typical breakfast (bread, eggs and cheese)' },
 48|     meals: ['breakfast'],
 49|     items: [
 50|       { foodId: 'do-pan-de-agua', grams: 60 },
 51|       { foodId: 'b-huevos-revueltos', grams: 120 },
 52|       { foodId: 'b-queso-blanco', grams: 30 },
 53|       { foodId: 'dr-cafe-azucar', grams: 60 },
 54|     ],
 55|   },
 56|   {
 57|     id: 'avena-pan',
 58|     name: { es: 'Avena caliente con pan', en: 'Hot oat drink with bread' },
 59|     meals: ['breakfast', 'dinner'],
 60|     items: [
 61|       { foodId: 'dr-avena-caliente', grams: 240 },
 62|       { foodId: 'do-pan-de-agua', grams: 60 },
 63|     ],
 64|   },
 65|   {
 66|     id: 'sancocho-completo',
 67|     name: { es: 'Sancocho con arroz y aguacate', en: 'Sancocho with rice and avocado' },
 68|     meals: ['lunch'],
 69|     items: [
 70|       { foodId: 'do-sancocho', grams: 450 },
 71|       { foodId: 'do-arroz-blanco', grams: 158 },
 72|       { foodId: 'fr-aguacate', grams: 50 },
 73|     ],
 74|   },
 75|   {
 76|     id: 'moro-pollo-horno',
 77|     name: { es: 'Moro, pollo al horno y ensalada', en: 'Moro, roast chicken and salad' },
 78|     meals: ['lunch', 'dinner'],
 79|     items: [
 80|       { foodId: 'do-moro-guandules', grams: 260 },
 81|       { foodId: 'do-pollo-horno', grams: 110 },
 82|       { foodId: 'do-ensalada-verde', grams: 100 },
 83|     ],
 84|   },
 85|   {
 86|     id: 'yuca-huevo',
 87|     name: { es: 'Yuca hervida con huevo y aguacate', en: 'Boiled cassava with egg and avocado' },
 88|     meals: ['breakfast', 'dinner'],
 89|     items: [
 90|       { foodId: 'do-yuca-hervida', grams: 150 },
 91|       { foodId: 'b-huevos-revueltos', grams: 120 },
 92|       { foodId: 'fr-aguacate', grams: 50 },
 93|     ],
 94|   },
 95|   // Added from Dot's proposal (point 80, revision 2, checked 7 Dec 2026): every food and serving is the catalog's own.
 96|   {
 97|     id: 'mangu-huevo-aguacate',
 98|     name: { es: 'Mangú con huevo y aguacate', en: 'Mangú with egg and avocado' },
 99|     meals: ['breakfast', 'dinner'],
100|     items: [
101|       { foodId: 'do-mangu', grams: 230 },
102|       { foodId: 'b-huevo-hervido', grams: 50 },
103|       { foodId: 'fr-aguacate', grams: 50 },
104|     ],
105|   },
106|   {
107|     id: 'yuca-bacalao',
108|     name: { es: 'Yuca hervida con bacalao guisado', en: 'Boiled cassava with stewed salt cod' },
109|     meals: ['dinner', 'lunch'],
110|     items: [
111|       { foodId: 'do-yuca-hervida', grams: 150 },
112|       { foodId: 'do-bacalao-guisado', grams: 110 },
113|     ],
114|   },
115|   {
116|     id: 'guineitos-huevo-aguacate',
117|     name: { es: 'Guineítos con huevo y aguacate', en: 'Boiled green bananas with egg and avocado' },
118|     meals: ['dinner', 'breakfast'],
119|     items: [
120|       // Dot proposed one guineíto (70 g); a plate is usually the catalog's «3 guineítos».
121|       { foodId: 'do-guineitos-hervidos', grams: 210 },
122|       { foodId: 'b-huevo-hervido', grams: 50 },
123|       { foodId: 'fr-aguacate', grams: 50 },
124|     ],
125|   },
126|   {
127|     id: 'pan-sobao-huevo-cafe',
128|     name: { es: 'Pan sobao con huevo y café', en: 'Pan sobao with egg and coffee' },
129|     meals: ['breakfast'],
130|     items: [
131|       { foodId: 'do-pan-sobao', grams: 60 },
132|       { foodId: 'b-huevo-hervido', grams: 50 },
133|       { foodId: 'dr-cafe-negro', grams: 60 },
134|     ],
135|   },
136|   {
137|     id: 'casabe-aguacate-lechosa',
138|     name: { es: 'Casabe con aguacate y lechosa', en: 'Cassava bread with avocado and papaya' },
139|     meals: ['snack'],
140|     items: [
141|       { foodId: 'do-casabe', grams: 25 },
142|       { foodId: 'fr-aguacate', grams: 50 },
143|       { foodId: 'fr-lechosa', grams: 145 },
144|     ],
145|   },
146| ];
```

### FILE: src/data/foodGroups.ts (commit 9770723f)
```ts
  1| import type { FoodCategory } from '../lib/types';
  2| import type { AddedSugar, FoodGroup, FoodQuality, Preparation } from '../lib/foodQuality';
  3| 
  4| /**
  5|  * Food group of each built-in food (src/data/foods-latam.ts) for the Plato Come Feliz and the traffic
  6|  * light. Most come from the food's category; Dominican and Latin dishes, and the foods whose category
  7|  * isn't their group (plantains and roots are «víveres», avocado and nuts are fats, ham and sausages
  8|  * processed meats), are listed one by one. Mixed dishes (moro, sancocho, locrio…) are «platos mixtos».
  9|  *
 10|  * Tags, from each recipe as cooked here (review of 3 October 2026; each one shown in the review
 11|  * workbook so a professional can correct it):
 12|  *   - how it is cooked: 'deepFried' (in plenty of oil, battered or breaded: tostones, pica pollo,
 13|  *     chicharrón, frituras), 'fried' (in a pan with some fat: a fried egg, chuleta, salami) or
 14|  *     'noAddedFat'; untagged = not fried. The fat is in the food's values either way;
 15|  *   - its sugar (FDA's added sugars): by default 'none' for fruit, vegetables, plain dairy, meat, fish,
 16|  *     eggs, beans, fats and plain roots and grains (their sugar is their own), 'unknown' for the rest;
 17|  *     'sugar:unknown' / 'sugar:none' / 'sugar:all' change it for one food;
 18|  *   - 'liquid' (drunk: milk; drinks and plant drinks always), 'alcohol', 'solidFat', 'sweetened'.
 19|  */
 20| 
 21| type Tag = 'deepFried' | 'fried' | 'noAddedFat' | 'solidFat' | 'sweetened' | 'alcohol' | 'liquid' | 'sugar:none' | 'sugar:all' | 'sugar:unknown';
 22| type Entry = FoodGroup | [FoodGroup, ...Tag[]];
 23| 
 24| const BY_ID: Record<string, Entry> = {
 25|   // Dominican dishes
 26|   'do-mangu': 'starch',
 27|   'do-salami-frito': ['processed', 'fried'],
 28|   'do-queso-frito': ['dairy', 'fried'],
 29|   'do-huevo-frito': ['protein', 'fried'],
 30|   'do-arroz-blanco': 'starch',
 31|   'do-concon': 'starch',
 32|   'do-habichuelas-rojas': 'protein',
 33|   'do-habichuelas-negras': 'protein',
 34|   'do-habichuelas-blancas': 'protein',
 35|   'do-guandules-guisados': 'protein',
 36|   'do-moro-guandules': 'mixed',
 37|   'do-moro-habichuelas-rojas': 'mixed',
 38|   'do-moro-habichuelas-negras': 'mixed',
 39|   'do-locrio-pollo': 'mixed',
 40|   'do-locrio-salami': 'mixed',
 41|   'do-arroz-con-pollo': 'mixed',
 42|   'do-sancocho': 'mixed',
 43|   'do-asopao-pollo': 'mixed',
 44|   'do-pollo-guisado': 'protein',
 45|   'do-pollo-frito': ['protein', 'deepFried'],
 46|   'do-pica-pollo': ['protein', 'deepFried'],
 47|   'do-pollo-horno': 'protein',
 48|   'do-res-guisada': 'protein',
 49|   'do-carne-molida': 'protein',
 50|   'do-cerdo-guisado': 'protein',
 51|   'do-chuleta-frita': ['protein', 'fried'],
 52|   'do-chicharron-cerdo': ['protein', 'deepFried'],
 53|   'do-chicharron-pollo': ['protein', 'deepFried'],
 54|   'do-chivo-guisado': 'protein',
 55|   'do-rabo-guisado': 'protein',
 56|   'do-pescado-frito': ['protein', 'deepFried'],
 57|   'do-bacalao-guisado': 'protein',
 58|   'do-arenque-guisado': 'processed',
 59|   'do-camarones-guisados': 'protein',
 60|   'do-longaniza-frita': ['processed', 'fried'],
 61|   'do-tostones': ['starch', 'deepFried'],
 62|   'do-maduros-fritos': ['starch', 'fried'],
 63|   'do-platano-verde-hervido': 'starch',
 64|   'do-platano-maduro-hervido': 'starch',
 65|   'do-yuca-hervida': 'starch',
 66|   'do-batata-hervida': 'starch',
 67|   'do-yautia-hervida': 'starch',
 68|   'do-guineitos-hervidos': 'starch',
 69|   'do-mofongo': ['starch', 'deepFried'],
 70|   'do-pastelon-maduro': 'mixed',
 71|   'do-pasteles-en-hoja': 'mixed',
 72|   'do-quipe': ['mixed', 'deepFried'],
 73|   'do-pastelito-pollo': ['mixed', 'deepFried'],
 74|   'do-catibia': ['mixed', 'deepFried'],
 75|   'do-yaniqueque': ['starch', 'deepFried', 'sugar:unknown'],
 76|   'do-bollitos-yuca': ['mixed', 'deepFried'],
 77|   'do-casabe': 'starch',
 78|   'do-pan-de-agua': ['starch', 'sugar:unknown'],
 79|   'do-pan-sobao': ['starch', 'sugar:unknown'],
 80|   'do-espaguetis': 'mixed',
 81|   'do-berenjena-guisada': 'veg',
 82|   'do-tayota-guisada': 'veg',
 83|   'do-ensalada-verde': 'veg',
 84|   'do-ensalada-rusa': 'mixed',
 85|   'do-ensalada-coditos': 'mixed',
 86|   'do-habichuelas-con-dulce': 'treat',
 87|   'do-arroz-con-leche': 'treat',
 88|   'do-majarete': 'treat',
 89|   'do-dulce-leche-cortada': 'treat',
 90|   'do-bizcocho': 'treat',
 91|   'do-chofan': ['mixed', 'fried'],
 92|   'do-mondongo': 'protein',
 93|   'do-yuca-frita': ['starch', 'deepFried'],
 94|   'do-chimi': 'mixed',
 95|   // Other Latin dishes
 96|   'la-arepa': 'starch',
 97|   'la-arepa-queso': 'mixed',
 98|   'la-empanada-carne': 'mixed',
 99|   'la-taco-pastor': 'mixed',
100|   'la-taco-pollo': 'mixed',
101|   'la-burrito': 'mixed',
102|   'la-quesadilla': 'mixed',
103|   'la-tortilla-maiz': 'starch',
104|   'la-tortilla-harina': ['starch', 'sugar:unknown'],
105|   'la-frijoles-refritos': ['protein', 'fried'],
106|   'la-gallo-pinto': 'mixed',
107|   'la-pupusa-queso': 'mixed',
108|   'la-ceviche': 'protein',
109|   'la-tamal': 'mixed',
110|   'la-pozole': 'mixed',
111|   'la-papa-huancaina': 'mixed',
112|   'la-arroz-con-gandules': 'mixed',
113|   'la-mofongo-camarones': ['mixed', 'deepFried'],
114|   'la-tres-leches': 'treat',
115|   'la-flan': 'treat',
116|   'la-guacamole': 'fat',
117|   // Basic foods whose category isn't their group
118|   'b-jamon-pavo': 'processed',
119|   'b-salami': 'processed',
120|   'b-salchicha': 'processed',
121|   'b-whey': 'other',
122|   'b-papa-hervida': 'starch',
123|   'b-pure-papa': 'starch',
124|   'b-maiz': 'starch',
125|   'b-granola': ['starch', 'sweetened', 'sugar:unknown'],
126|   'b-corn-flakes': ['starch', 'sweetened', 'sugar:unknown'],
127|   'b-mantequilla': ['fat', 'solidFat'],
128|   'b-mani': 'fat',
129|   'b-almendras': 'fat',
130|   'b-galletas-soda': ['starch', 'sugar:unknown'],
131|   'b-papitas': ['treat', 'deepFried'],
132|   'b-papas-fritas': ['starch', 'deepFried'],
133|   'b-pizza-queso': 'mixed',
134|   'b-ketchup': 'other',
135|   'fr-aguacate': 'fat',
136|   'fr-coco': 'fat',
137|   'fr-guineo-maduro': 'fruit',
138|   'dr-cerveza': ['drink', 'alcohol'],
139|   'dr-ron': ['drink', 'alcohol'],
140|   // Sugar that isn't the default of their group, and milk (drunk).
141|   'b-pan-integral': ['starch', 'sugar:unknown'],
142|   'b-pan-blanco': ['starch', 'sugar:unknown'],
143|   'b-mayonesa': ['fat', 'sugar:unknown'],
144|   'b-mantequilla-mani': ['fat', 'sugar:unknown'],
145|   'b-azucar': ['treat', 'sugar:all'],
146|   'b-miel': ['treat', 'sugar:all'],
147|   'dr-refresco-cola': ['drink', 'sugar:all'],
148|   // A 100 % juice keeps its group and is a liquid (as in the generic list); sweetened juices are drinks.
149|   'dr-jugo-naranja': ['fruit', 'liquid', 'sugar:none'],
150|   // «Limón (jugo)»: lime juice, as the generic lemon and lime juices.
151|   'fr-limon': ['fruit', 'liquid', 'sugar:none'],
152|   'dr-agua-coco': ['drink', 'sugar:none'],
153|   'dr-cafe-negro': ['drink', 'sugar:none'],
154|   'b-leche-entera': ['dairy', 'liquid'],
155|   'b-leche-descremada': ['dairy', 'liquid'],
156| };
157| 
158| /** The group a category means, for the foods not listed above. */
159| const BY_CATEGORY: Record<FoodCategory, FoodGroup> = {
160|   dominican: 'mixed',
161|   latin: 'mixed',
162|   fruit: 'fruit',
163|   vegetable: 'veg',
164|   protein: 'protein',
165|   dairy: 'dairy',
166|   grain: 'starch',
167|   drink: 'drink',
168|   snack: 'treat',
169|   fat: 'fat',
170|   sweet: 'treat',
171|   other: 'other',
172| };
173| 
174| /** Added sugar by group when a food has no tag (see the header). */
175| const DEFAULT_ADDED_SUGAR: Record<FoodGroup, AddedSugar> = {
176|   fruit: 'none',
177|   veg: 'none',
178|   dairy: 'none',
179|   protein: 'none',
180|   fat: 'none',
181|   starch: 'none',
182|   processed: 'unknown',
183|   treat: 'unknown',
184|   drink: 'unknown',
185|   plantDrink: 'unknown',
186|   mixed: 'unknown',
187|   other: 'unknown',
188| };
189| 
190| export type LocalQuality = Pick<FoodQuality, 'group' | 'preparation' | 'addedSugar' | 'alcohol' | 'liquid' | 'solidFat' | 'sweetened'>;
191| 
192| /** Group and tags of a built-in food. */
193| export function localFoodGroup(id: string, category: FoodCategory): LocalQuality {
194|   const entry = BY_ID[id] ?? BY_CATEGORY[category];
195|   const [group, ...tags] = Array.isArray(entry) ? entry : [entry];
196|   const sugarTag = tags.find((t) => t.startsWith('sugar:'));
197|   const preparation = tags.find((t): t is Preparation => t === 'deepFried' || t === 'fried' || t === 'noAddedFat');
198|   return {
199|     group,
200|     addedSugar: sugarTag ? (sugarTag.slice(6) as AddedSugar) : DEFAULT_ADDED_SUGAR[group],
201|     ...(preparation ? { preparation } : {}),
202|     ...(tags.includes('liquid') || group === 'drink' || group === 'plantDrink' ? { liquid: true } : {}),
203|     ...(tags.includes('solidFat') ? { solidFat: true } : {}),
204|     ...(tags.includes('sweetened') ? { sweetened: true } : {}),
205|     ...(tags.includes('alcohol') ? { alcohol: true } : {}),
206|   };
207| }
208| 
209| /** Ids listed here (for a test: every one must exist in the food list). */
210| export const GROUPED_IDS = Object.keys(BY_ID);
```

### FILE: src/data/foodMeals.ts (commit daef0f73)
```ts
  1| import type { FoodCategory, LocalFood, MealType } from '../lib/types';
  2| 
  3| /**
  4|  * Point 81: the meals each built-in food (src/data/foods-latam.ts) is usually eaten at in the Dominican
  5|  * Republic, so «¿Qué como ahora?» offers breakfast food at breakfast (mangú, huevos, avena, pan, víveres
  6|  * with bacalao or arenque…) and never goat stew, ceviche or shrimp at 7:30. Dishes are listed one by one
  7|  * (chivo and mangú share a category); the rest go by category. A tag only orders and filters ideas: any
  8|  * food can still be searched and logged at any meal. Tests: src/lib/__tests__/mealSlots.test.ts.
  9|  */
 10| type Tag = 'B' | 'L' | 'D' | 'S';
 11| const MEAL: Record<Tag, MealType> = { B: 'breakfast', L: 'lunch', D: 'dinner', S: 'snack' };
 12| 
 13| const BY_ID: Record<string, readonly Tag[]> = {
 14|   // Dominican dishes
 15|   'do-mangu': ['B', 'D'],
 16|   'do-salami-frito': ['B', 'D'],
 17|   'do-queso-frito': ['B', 'D'],
 18|   'do-huevo-frito': ['B', 'D'],
 19|   'do-arroz-blanco': ['L', 'D'],
 20|   'do-concon': ['L', 'D'],
 21|   'do-habichuelas-rojas': ['L', 'D'],
 22|   'do-habichuelas-negras': ['L', 'D'],
 23|   'do-habichuelas-blancas': ['L', 'D'],
 24|   'do-guandules-guisados': ['L', 'D'],
 25|   'do-moro-guandules': ['L', 'D'],
 26|   'do-moro-habichuelas-rojas': ['L', 'D'],
 27|   'do-moro-habichuelas-negras': ['L', 'D'],
 28|   'do-locrio-pollo': ['L', 'D'],
 29|   'do-locrio-salami': ['L', 'D'],
 30|   'do-arroz-con-pollo': ['L', 'D'],
 31|   'do-sancocho': ['L', 'D'],
 32|   'do-asopao-pollo': ['L', 'D'],
 33|   'do-pollo-guisado': ['L', 'D'],
 34|   'do-pollo-frito': ['L', 'D'],
 35|   'do-pica-pollo': ['L', 'D'],
 36|   'do-pollo-horno': ['L', 'D'],
 37|   'do-res-guisada': ['L', 'D'],
 38|   'do-carne-molida': ['L', 'D'],
 39|   'do-cerdo-guisado': ['L', 'D'],
 40|   'do-chuleta-frita': ['L', 'D'],
 41|   'do-chicharron-cerdo': ['L', 'D'],
 42|   'do-chicharron-pollo': ['L', 'D'],
 43|   'do-chivo-guisado': ['L', 'D'],
 44|   'do-rabo-guisado': ['L', 'D'],
 45|   'do-pescado-frito': ['L', 'D'],
 46|   'do-bacalao-guisado': ['B', 'L', 'D'],
 47|   'do-arenque-guisado': ['B', 'L', 'D'],
 48|   'do-camarones-guisados': ['L', 'D'],
 49|   'do-longaniza-frita': ['B', 'L', 'D'],
 50|   'do-tostones': ['L', 'D', 'S'],
 51|   'do-maduros-fritos': ['B', 'L', 'D'],
 52|   'do-platano-verde-hervido': ['B', 'L', 'D'],
 53|   'do-platano-maduro-hervido': ['B', 'L', 'D'],
 54|   'do-yuca-hervida': ['B', 'L', 'D'],
 55|   'do-batata-hervida': ['B', 'L', 'D', 'S'],
 56|   'do-yautia-hervida': ['B', 'L', 'D'],
 57|   'do-guineitos-hervidos': ['B', 'L', 'D'],
 58|   'do-mofongo': ['L', 'D'],
 59|   'do-pastelon-maduro': ['L', 'D'],
 60|   'do-pasteles-en-hoja': ['L', 'D'],
 61|   'do-quipe': ['S'],
 62|   'do-pastelito-pollo': ['B', 'S'],
 63|   'do-catibia': ['S', 'D'],
 64|   'do-yaniqueque': ['S'],
 65|   'do-bollitos-yuca': ['B', 'D', 'S'],
 66|   'do-casabe': ['B', 'L', 'D', 'S'],
 67|   'do-pan-de-agua': ['B', 'D', 'S'],
 68|   'do-pan-sobao': ['B', 'D', 'S'],
 69|   'do-espaguetis': ['L', 'D'],
 70|   'do-berenjena-guisada': ['L', 'D'],
 71|   'do-tayota-guisada': ['L', 'D'],
 72|   'do-ensalada-verde': ['L', 'D'],
 73|   'do-ensalada-rusa': ['L', 'D'],
 74|   'do-ensalada-coditos': ['L', 'D'],
 75|   'do-habichuelas-con-dulce': ['S'],
 76|   'do-arroz-con-leche': ['S'],
 77|   'do-majarete': ['S'],
 78|   'do-dulce-leche-cortada': ['S'],
 79|   'do-bizcocho': ['S'],
 80|   'do-chofan': ['L', 'D'],
 81|   'do-mondongo': ['L', 'D'],
 82|   'do-yuca-frita': ['L', 'D', 'S'],
 83|   'do-chimi': ['D', 'S'],
 84|   // Drinks (alcohol never at breakfast)
 85|   'dr-chocolate-caliente': ['B', 'D', 'S'],
 86|   'dr-avena-caliente': ['B', 'D', 'S'],
 87|   'dr-morir-sonando': ['B', 'L', 'S'],
 88|   'dr-jugo-chinola': ['B', 'L', 'S'],
 89|   'dr-mabi': ['L', 'S'],
 90|   'dr-cafe-azucar': ['B', 'S'],
 91|   'dr-cafe-negro': ['B', 'S'],
 92|   'dr-jugo-naranja': ['B', 'L', 'S'],
 93|   'dr-cerveza': ['L', 'D', 'S'],
 94|   'dr-ron': ['D', 'S'],
 95|   'dr-refresco-cola': ['L', 'D', 'S'],
 96|   'dr-malta': ['L', 'D', 'S'],
 97|   'dr-limonada': ['L', 'S'],
 98|   'dr-batida-lechosa': ['B', 'S'],
 99|   'dr-agua-coco': ['L', 'S'],
100|   // Other Latin dishes
101|   'la-arepa': ['B', 'D', 'S'],
102|   'la-arepa-queso': ['B', 'D', 'S'],
103|   'la-empanada-carne': ['L', 'S'],
104|   'la-taco-pastor': ['L', 'D'],
105|   'la-taco-pollo': ['L', 'D'],
106|   'la-burrito': ['L', 'D'],
107|   'la-quesadilla': ['L', 'D', 'S'],
108|   'la-tortilla-maiz': ['L', 'D'],
109|   'la-tortilla-harina': ['B', 'L', 'D'],
110|   'la-frijoles-refritos': ['B', 'L', 'D'],
111|   'la-gallo-pinto': ['B', 'L', 'D'],
112|   'la-pupusa-queso': ['L', 'D'],
113|   'la-ceviche': ['L', 'D'],
114|   'la-tamal': ['B', 'L', 'D'],
115|   'la-pozole': ['L', 'D'],
116|   'la-papa-huancaina': ['L', 'D'],
117|   'la-arroz-con-gandules': ['L', 'D'],
118|   'la-mofongo-camarones': ['L', 'D'],
119|   'la-tres-leches': ['S'],
120|   'la-flan': ['S'],
121|   'la-guacamole': ['L', 'D', 'S'],
122|   // Protein foods
123|   'b-huevo-hervido': ['B', 'D', 'S'],
124|   'b-clara-huevo': ['B', 'D'],
125|   'b-huevos-revueltos': ['B', 'D'],
126|   'b-pechuga-plancha': ['L', 'D'],
127|   'b-muslo-sin-piel': ['L', 'D'],
128|   'b-res-magra': ['L', 'D'],
129|   'b-carne-molida-80-20': ['L', 'D'],
130|   'b-lomo-cerdo': ['L', 'D'],
131|   'b-pavo-pechuga': ['L', 'D', 'S'],
132|   'b-jamon-pavo': ['B', 'D', 'S'],
133|   'b-salami': ['B', 'D'],
134|   'b-salchicha': ['B', 'L', 'D'],
135|   'b-atun-agua': ['L', 'D', 'S'],
136|   'b-atun-aceite': ['L', 'D', 'S'],
137|   'b-salmon': ['L', 'D'],
138|   'b-tilapia': ['L', 'D'],
139|   'b-sardinas': ['L', 'D'],
140|   'b-lentejas': ['L', 'D'],
141|   'b-whey': ['B', 'S'],
142|   // Grains
143|   'b-arroz-blanco-hervido': ['L', 'D'],
144|   'b-arroz-integral': ['L', 'D'],
145|   'b-pasta': ['L', 'D'],
146|   'b-avena-cruda': ['B', 'S'],
147|   'b-pan-integral': ['B', 'D', 'S'],
148|   'b-pan-blanco': ['B', 'D', 'S'],
149|   'b-granola': ['B', 'S'],
150|   'b-corn-flakes': ['B', 'S'],
151| };
152| 
153| /** Foods not listed above go by their category. */
154| const BY_CATEGORY: Record<FoodCategory, readonly Tag[]> = {
155|   dominican: ['L', 'D'],
156|   latin: ['L', 'D'],
157|   protein: ['L', 'D'],
158|   grain: ['L', 'D'],
159|   drink: ['L', 'S'],
160|   fruit: ['B', 'L', 'D', 'S'],
161|   vegetable: ['L', 'D', 'S'],
162|   dairy: ['B', 'L', 'D', 'S'],
163|   snack: ['S'],
164|   sweet: ['S'],
165|   fat: ['B', 'L', 'D', 'S'],
166|   other: ['L', 'D', 'S'],
167| };
168| 
169| /** Ids tagged one by one (the test checks each is a real food). */
170| export const MEAL_TAGGED_IDS: readonly string[] = Object.keys(BY_ID);
171| 
172| /** The meals a built-in food is usually eaten at. */
173| export function mealsOf(food: Pick<LocalFood, 'id' | 'category'>): MealType[] {
174|   return (BY_ID[food.id] ?? BY_CATEGORY[food.category]).map((t) => MEAL[t]);
175| }
```

### FILE: src/data/localNutrients.ts (commit 9770723f)
```ts
  1| // Generated by scripts/build-local-nutrients.js from the USDA records of src/data/foods-latam.ts.
  2| // Do not edit by hand. Per 100 g of the USDA record: fiber, sugars, saturated fat (g), sodium,
  3| // vitamin C, calcium, iron, magnesium, potassium (mg) and vitamin A (µg RAE).
  4| import type { QualityNutrients } from '../lib/foodQuality';
  5| 
  6| export const LOCAL_NUTRIENTS: Record<string, QualityNutrients> = {
  7|   'do-huevo-frito': { fiber: 0, sugar: 0.4, sodium: 207, satFat: 4.32, vitA: 219, vitC: 0, calcium: 62, iron: 1.89, magnesium: 13, potassium: 152 },
  8|   'do-moro-habichuelas-negras': { fiber: 3.4, sugar: 0.86, sodium: 420, satFat: 0.73, calcium: 37, iron: 1.57, magnesium: 26, potassium: 224 },
  9|   'do-pollo-horno': { fiber: 0, sugar: 0, sodium: 82, satFat: 3.79, vitA: 48, vitC: 0, calcium: 15, iron: 1.26, magnesium: 23, potassium: 223 },
 10|   'do-chuleta-frita': { fiber: 0, sugar: 0, sodium: 94, satFat: 4.87, vitA: 5, vitC: 0, calcium: 53, iron: 0.93, magnesium: 23, potassium: 353 },
 11|   'do-longaniza-frita': { fiber: 0, sugar: 1.09, sodium: 814, satFat: 8.83, vitA: 28, vitC: 0, calcium: 9, iron: 1.2, magnesium: 16, potassium: 342 },
 12|   'do-tostones': { fiber: 3.5, sugar: 3.63, sodium: 2, satFat: 3.69, vitA: 60, vitC: 3.4, calcium: 4, iron: 0.67, magnesium: 58, potassium: 482 },
 13|   'do-maduros-fritos': { fiber: 3.2, sugar: 21.76, sodium: 6, satFat: 1.82, vitA: 66, calcium: 6, iron: 0.62, magnesium: 45, potassium: 507 },
 14|   'do-platano-verde-hervido': { fiber: 2.6, sugar: 2.25, sodium: 2, satFat: 0.07, vitC: 9.1, calcium: 3, iron: 0.3, magnesium: 28, potassium: 289 },
 15|   'do-platano-maduro-hervido': { fiber: 1.7, sugar: 17.46, sodium: 120, satFat: 0, vitA: 53, vitC: 15.6, calcium: 3, iron: 0.55, magnesium: 36, potassium: 486 },
 16|   'do-batata-hervida': { fiber: 2.5, sugar: 5.74, sodium: 27, satFat: 0.03, vitA: 787, vitC: 12.8, calcium: 27, iron: 0.72, magnesium: 18, potassium: 230 },
 17|   'do-casabe': { fiber: 3.4, sugar: 3.18, sodium: 1185, satFat: 0.14, vitA: 2, vitC: 28.9, calcium: 31, iron: 0.5, magnesium: 39, potassium: 507 },
 18|   'do-pan-de-agua': { fiber: 2.2, sugar: 4.62, sodium: 602, satFat: 0.53, vitA: 0, vitC: 0, calcium: 52, iron: 3.91, magnesium: 32, potassium: 117 },
 19|   'do-yuca-frita': { fiber: 1.6, sugar: 1.55, sodium: 154, satFat: 1.9, vitA: 1, vitC: 15, calcium: 15, iron: 0.27, magnesium: 19, potassium: 247 },
 20|   'dr-cafe-negro': { fiber: 0, sugar: 0, sodium: 2, satFat: 0, vitA: 0, vitC: 0, calcium: 2, iron: 0.01, magnesium: 3, potassium: 49 },
 21|   'dr-jugo-naranja': { fiber: 0.2, sugar: 8.4, sodium: 1, satFat: 0.02, vitA: 10, vitC: 50, calcium: 11, iron: 0.2, magnesium: 11, potassium: 200 },
 22|   'dr-cerveza': { fiber: 0, sugar: 0, sodium: 4, satFat: 0, vitA: 0, vitC: 0, calcium: 4, iron: 0.02, magnesium: 6, potassium: 27 },
 23|   'dr-ron': { fiber: 0, sugar: 0, sodium: 1, satFat: 0, vitA: 0, vitC: 0, calcium: 0, iron: 0.12, magnesium: 0, potassium: 2 },
 24|   'dr-refresco-cola': { fiber: 0, sugar: 9.94, sodium: 3, satFat: 0, vitA: 0, vitC: 0, calcium: 1, iron: 0.02, magnesium: 0, potassium: 5 },
 25|   'dr-limonada': { fiber: 0, sugar: 11.67, sodium: 6, satFat: 0, vitA: 0, vitC: 3.1, calcium: 2, iron: 0, magnesium: 2, potassium: 10 },
 26|   'dr-agua-coco': { fiber: 1.1, sugar: 2.61, sodium: 105, satFat: 0.18, vitA: 0, vitC: 2.4, calcium: 24, iron: 0.29, magnesium: 25, potassium: 250 },
 27|   'la-arepa': { fiber: 2.6, sugar: 0.87, sodium: 270, satFat: 2.9, vitA: 61, calcium: 89, iron: 1.04, magnesium: 27, potassium: 88 },
 28|   'la-tortilla-maiz': { fiber: 6.3, sugar: 0.88, sodium: 45, satFat: 0.45, vitA: 0, vitC: 0, calcium: 81, iron: 1.23, magnesium: 72, potassium: 186 },
 29|   'la-tortilla-harina': { fiber: 3.5, sugar: 3.71, sodium: 736, satFat: 2.92, vitA: 0, vitC: 0, calcium: 146, iron: 3.63, magnesium: 22, potassium: 125 },
 30|   'b-huevo-hervido': { fiber: 0, sugar: 1.12, sodium: 124, satFat: 3.27, vitA: 149, vitC: 0, calcium: 50, iron: 1.19, magnesium: 10, potassium: 126 },
 31|   'b-clara-huevo': { fiber: 0, sugar: 0.71, sodium: 281, satFat: 0, vitA: 0, vitC: 0, calcium: 7, iron: 0.08, magnesium: 11, potassium: 163 },
 32|   'b-huevos-revueltos': { fiber: 0, sugar: 1.39, sodium: 145, satFat: 3.33, vitA: 161, vitC: 0, calcium: 66, iron: 1.31, magnesium: 11, potassium: 132 },
 33|   'b-pechuga-plancha': { fiber: 0, sugar: 0, sodium: 74, satFat: 1.01, vitA: 6, vitC: 0, calcium: 15, iron: 1.04, magnesium: 29, potassium: 256 },
 34|   'b-muslo-sin-piel': { fiber: 0, sugar: 0, sodium: 106, satFat: 2.31, vitA: 8, vitC: 0, calcium: 9, iron: 1.13, magnesium: 24, potassium: 269 },
 35|   'b-res-magra': { fiber: 0, sugar: 0, sodium: 59, satFat: 3.53, vitA: 2, vitC: 0, calcium: 6, iron: 2.34, magnesium: 26, potassium: 318 },
 36|   'b-carne-molida-80-20': { fiber: 0, sugar: 0, sodium: 91, satFat: 6.55, vitA: 3, vitC: 0, calcium: 28, iron: 2.78, magnesium: 23, potassium: 380 },
 37|   'b-pavo-pechuga': { fiber: 0, sugar: 0, sodium: 99, satFat: 0.59, vitA: 3, vitC: 0, calcium: 9, iron: 0.71, magnesium: 32, potassium: 249 },
 38|   'b-jamon-pavo': { fiber: 0, sugar: 0.5, sodium: 1038, satFat: 0.5, vitA: 0, vitC: 0, calcium: 5, iron: 1.35, magnesium: 20, potassium: 299 },
 39|   'b-atun-agua': { fiber: 0, sugar: 0, sodium: 50, satFat: 0.23, vitC: 0, calcium: 11, iron: 1.53, magnesium: 27, potassium: 237 },
 40|   'b-atun-aceite': { fiber: 0, sodium: 50, satFat: 1.53, vitC: 0, calcium: 13, iron: 1.39, magnesium: 31, potassium: 207 },
 41|   'b-salmon': { fiber: 0, sugar: 0, sodium: 61, satFat: 2.4, vitA: 69, vitC: 3.7, calcium: 15, iron: 0.34, magnesium: 30, potassium: 384 },
 42|   'b-tilapia': { fiber: 0, sugar: 0, sodium: 56, satFat: 0.94, vitA: 0, vitC: 0, calcium: 14, iron: 0.69, magnesium: 34, potassium: 380 },
 43|   'b-sardinas': { fiber: 0.1, sugar: 0.43, sodium: 414, satFat: 2.68, vitA: 34, vitC: 1, calcium: 240, iron: 2.3, magnesium: 34, potassium: 341 },
 44|   'b-lentejas': { fiber: 7.9, sugar: 1.8, sodium: 2, satFat: 0.05, vitA: 0, vitC: 1.5, calcium: 19, iron: 3.33, magnesium: 36, potassium: 369 },
 45|   'b-arroz-blanco-hervido': { fiber: 0.4, sugar: 0.05, sodium: 1, satFat: 0.08, vitA: 0, vitC: 0, calcium: 10, iron: 1.2, magnesium: 12, potassium: 35 },
 46|   'b-arroz-integral': { fiber: 1.6, sugar: 0.24, sodium: 4, satFat: 0.26, vitA: 0, vitC: 0, calcium: 3, iron: 0.56, magnesium: 39, potassium: 86 },
 47|   'b-pasta': { fiber: 1.8, sugar: 0.56, sodium: 1, satFat: 0.18, vitA: 0, vitC: 0, calcium: 7, iron: 1.28, magnesium: 18, potassium: 44 },
 48|   'b-avena-cruda': { fiber: 10.1, sugar: 0.99, sodium: 6, satFat: 1.11, vitA: 0, vitC: 0, calcium: 52, iron: 4.25, magnesium: 138, potassium: 362 },
 49|   'b-pan-integral': { fiber: 6, sugar: 4.34, sodium: 455, satFat: 0.72, vitA: 0, vitC: 0, calcium: 161, iron: 2.47, magnesium: 75, potassium: 254 },
 50|   'b-pan-blanco': { fiber: 2.7, sugar: 5.67, sodium: 490, satFat: 0.7, vitA: 0, vitC: 0, calcium: 144, iron: 3.61, magnesium: 23, potassium: 126 },
 51|   'b-corn-flakes': { fiber: 3.5, sugar: 9.44, sodium: 703, satFat: 0.2, vitA: 10, vitC: 0, calcium: 4, iron: 28.01, magnesium: 29, potassium: 128 },
 52|   'b-leche-entera': { sugar: 4.81, sodium: 38, satFat: 1.86, vitA: 32, calcium: 123, iron: 0, magnesium: 11.9, potassium: 150 },
 53|   'b-leche-descremada': { sugar: 5.05, sodium: 41, satFat: 0.05, vitA: 64, calcium: 132, iron: 0, magnesium: 12.5, potassium: 167 },
 54|   'b-yogur-natural': { fiber: 0, sugar: 4.66, sodium: 46, satFat: 2.1, vitA: 27, vitC: 0.5, calcium: 121, iron: 0.05, magnesium: 12, potassium: 155 },
 55|   'b-yogur-griego': { fiber: 0, sugar: 3.27, sodium: 36, satFat: 0.11, vitA: 1, vitC: 0, calcium: 111, iron: 0.07, magnesium: 11, potassium: 141 },
 56|   'b-queso-blanco': { fiber: 0, sugar: 2.32, sodium: 751, satFat: 12.94, vitA: 224, vitC: 0, calcium: 566, iron: 0.2, magnesium: 24, potassium: 129 },
 57|   'b-queso-cheddar': { fiber: 0, sugar: 0.48, sodium: 653, satFat: 18.87, vitA: 337, vitC: 0, calcium: 710, iron: 0.14, magnesium: 27, potassium: 76 },
 58|   'b-queso-amarillo': { fiber: 0, sugar: 2.26, sodium: 1671, satFat: 18.06, vitA: 250, vitC: 0, calcium: 1045, iron: 0.63, magnesium: 26, potassium: 132 },
 59|   'b-mantequilla': { fiber: 0, sugar: 0.06, sodium: 11, satFat: 50.49, vitA: 684, vitC: 0, calcium: 24, iron: 0.02, magnesium: 2, potassium: 24 },
 60|   'b-aceite': { fiber: 0, sugar: 0, sodium: 0, satFat: 15.65, vitA: 0, vitC: 0, calcium: 0, iron: 0.05, magnesium: 0, potassium: 0 },
 61|   'b-mayonesa': { fiber: 0, sugar: 0.57, sodium: 635, satFat: 11.7, vitA: 16, vitC: 0, calcium: 8, iron: 0.21, magnesium: 1, potassium: 20 },
 62|   'b-mantequilla-mani': { fiber: 5.7, sugar: 6.5, sodium: 476, satFat: 9.52, vitA: 0, vitC: 0, calcium: 54, iron: 2.16, magnesium: 179, potassium: 592 },
 63|   'b-ketchup': { fiber: 0.3, sugar: 21.27, sodium: 907, satFat: 0.01, vitA: 26, vitC: 4.1, calcium: 15, iron: 0.35, magnesium: 13, potassium: 281 },
 64|   'b-azucar': { fiber: 0, sugar: 99.8, sodium: 1, satFat: 0, vitA: 0, vitC: 0, calcium: 1, iron: 0.05, magnesium: 0, potassium: 2 },
 65|   'b-miel': { fiber: 0.2, sugar: 82.12, sodium: 4, satFat: 0, vitA: 0, vitC: 0.5, calcium: 6, iron: 0.42, magnesium: 2, potassium: 52 },
 66|   'b-chocolate-leche': { fiber: 3.4, sugar: 51.5, sodium: 79, satFat: 18.51, vitA: 59, vitC: 0, calcium: 189, iron: 2.35, magnesium: 63, potassium: 372 },
 67|   'b-helado-vainilla': { fiber: 0.7, sugar: 21.22, sodium: 80, satFat: 6.79, vitA: 118, vitC: 0.6, calcium: 128, iron: 0.09, magnesium: 14, potassium: 199 },
 68|   'b-galletas-soda': { fiber: 2.8, sugar: 1.29, sodium: 941, satFat: 1.65, vitA: 1, vitC: 0, calcium: 19, iron: 5.57, magnesium: 23, potassium: 152 },
 69|   'b-mani': { fiber: 8.4, sugar: 4.9, sodium: 6, satFat: 7.72, vitA: 0, vitC: 0, calcium: 58, iron: 1.58, magnesium: 178, potassium: 634 },
 70|   'b-almendras': { fiber: 12.5, sugar: 4.35, sodium: 1, satFat: 3.8, vitA: 0, vitC: 0, calcium: 269, iron: 3.71, magnesium: 270, potassium: 733 },
 71|   'b-papitas': { fiber: 3.1, sugar: 0.33, sodium: 527, satFat: 3.4, vitA: 0, vitC: 21.6, calcium: 21, iron: 1.28, magnesium: 63, potassium: 1196 },
 72|   'b-papas-fritas': { fiber: 3.8, sugar: 0.3, sodium: 210, satFat: 2.34, vitA: 0, vitC: 4.7, calcium: 18, iron: 0.81, magnesium: 35, potassium: 579 },
 73|   'b-pizza-queso': { fiber: 2.3, sugar: 3.58, sodium: 540, satFat: 4.47, vitA: 69, vitC: 1.4, calcium: 188, iron: 2.48, magnesium: 24, potassium: 172 },
 74|   'b-papa-hervida': { fiber: 1.8, sugar: 0.89, sodium: 5, satFat: 0.03, vitA: 0, vitC: 7.4, calcium: 8, iron: 0.31, magnesium: 20, potassium: 328 },
 75|   'b-pure-papa': { fiber: 1.5, sugar: 1.43, sodium: 317, satFat: 2.61, vitA: 38, vitC: 6, calcium: 24, iron: 0.26, magnesium: 18, potassium: 284 },
 76|   'b-lechuga': { fiber: 1.2, sugar: 1.97, sodium: 10, satFat: 0.02, vitA: 25, vitC: 2.8, calcium: 18, iron: 0.41, magnesium: 7, potassium: 141 },
 77|   'b-tomate': { fiber: 1.2, sugar: 2.63, sodium: 5, satFat: 0.03, vitA: 42, vitC: 13.7, calcium: 10, iron: 0.27, magnesium: 11, potassium: 237 },
 78|   'b-pepino': { fiber: 0.5, sugar: 1.67, sodium: 2, satFat: 0.04, vitA: 5, vitC: 2.8, calcium: 16, iron: 0.28, magnesium: 13, potassium: 147 },
 79|   'b-zanahoria': { fiber: 2.8, sugar: 4.74, sodium: 69, satFat: 0.03, vitA: 835, vitC: 5.9, calcium: 33, iron: 0.3, magnesium: 12, potassium: 320 },
 80|   'b-brocoli': { fiber: 3.3, sugar: 1.39, sodium: 41, satFat: 0.08, vitA: 77, vitC: 64.9, calcium: 40, iron: 0.67, magnesium: 21, potassium: 293 },
 81|   'b-repollo': { fiber: 2.5, sugar: 3.2, sodium: 18, satFat: 0.03, vitA: 5, vitC: 36.6, calcium: 40, iron: 0.47, magnesium: 12, potassium: 170 },
 82|   'b-cebolla': { fiber: 1.7, sugar: 4.24, sodium: 4, satFat: 0.04, vitA: 0, vitC: 7.4, calcium: 23, iron: 0.21, magnesium: 10, potassium: 146 },
 83|   'b-aji': { fiber: 0.94, sodium: 0, vitC: 99.51, calcium: 7.5, iron: 0.19, magnesium: 9, potassium: 163.1 },
 84|   'b-auyama': { fiber: 1.1, sugar: 2.08, sodium: 1, satFat: 0.04, vitA: 288, vitC: 4.7, calcium: 15, iron: 0.57, magnesium: 9, potassium: 230 },
 85|   'b-vainitas': { fiber: 3.2, sugar: 3.63, sodium: 1, satFat: 0.06, vitA: 32, vitC: 9.7, calcium: 44, iron: 0.65, magnesium: 18, potassium: 146 },
 86|   'b-maiz': { fiber: 2.4, sugar: 4.54, sodium: 1, satFat: 0.2, vitA: 13, vitC: 5.5, calcium: 3, iron: 0.45, magnesium: 26, potassium: 218 },
 87|   'b-remolacha': { fiber: 2, sugar: 7.96, sodium: 77, satFat: 0.03, vitA: 2, vitC: 3.6, calcium: 16, iron: 0.79, magnesium: 23, potassium: 305 },
 88|   'fr-guineo-maduro': { fiber: 2.6, sugar: 12.23, sodium: 1, satFat: 0.11, vitA: 3, vitC: 8.7, calcium: 5, iron: 0.26, magnesium: 27, potassium: 358 },
 89|   'fr-mango': { fiber: 1.6, sugar: 13.66, sodium: 1, satFat: 0.09, vitA: 54, vitC: 36.4, calcium: 11, iron: 0.16, magnesium: 10, potassium: 168 },
 90|   'fr-lechosa': { fiber: 1.7, sugar: 7.82, sodium: 8, satFat: 0.08, vitA: 47, vitC: 60.9, calcium: 20, iron: 0.25, magnesium: 21, potassium: 182 },
 91|   'fr-pina': { fiber: 1.4, sugar: 9.85, sodium: 1, satFat: 0.01, vitA: 3, vitC: 47.8, calcium: 13, iron: 0.29, magnesium: 12, potassium: 109 },
 92|   'fr-china': { fiber: 2.4, sugar: 9.35, sodium: 0, satFat: 0.02, vitA: 11, vitC: 53.2, calcium: 40, iron: 0.1, magnesium: 10, potassium: 181 },
 93|   'fr-sandia': { fiber: 0.4, sugar: 6.2, sodium: 1, satFat: 0.02, vitA: 28, vitC: 8.1, calcium: 7, iron: 0.24, magnesium: 10, potassium: 112 },
 94|   'fr-melon': { fiber: 0.8, sugar: 7.88, sodium: 30, vitA: 232, vitC: 10.9, calcium: 9, iron: 0.38, magnesium: 13, potassium: 157 },
 95|   'fr-manzana': { fiber: 2.4, sugar: 10.39, sodium: 1, satFat: 0.03, vitA: 3, vitC: 4.6, calcium: 6, iron: 0.12, magnesium: 5, potassium: 107 },
 96|   'fr-uvas': { fiber: 0.9, sugar: 15.48, sodium: 2, satFat: 0.05, vitA: 3, vitC: 3.2, calcium: 10, iron: 0.36, magnesium: 7, potassium: 191 },
 97|   'fr-fresas': { fiber: 2, sugar: 4.89, sodium: 1, satFat: 0.02, vitA: 1, vitC: 58.8, calcium: 16, iron: 0.41, magnesium: 13, potassium: 153 },
 98|   'fr-chinola': { fiber: 10.4, sugar: 11.2, sodium: 28, satFat: 0.06, vitA: 64, vitC: 30, calcium: 12, iron: 1.6, magnesium: 29, potassium: 348 },
 99|   'fr-guanabana': { fiber: 3.3, sugar: 13.54, sodium: 14, satFat: 0.05, vitA: 0, vitC: 20.6, calcium: 14, iron: 0.6, magnesium: 21, potassium: 278 },
100|   'fr-zapote': { fiber: 5.4, sugar: 20.14, sodium: 7, satFat: 0.17, vitA: 7, vitC: 23, calcium: 18, iron: 0.78, magnesium: 11, potassium: 454 },
101|   'fr-limon': { fiber: 0.4, sugar: 1.69, sodium: 2, satFat: 0.01, vitA: 2, vitC: 30, calcium: 14, iron: 0.09, magnesium: 8, potassium: 117 },
102|   'fr-coco': { fiber: 9, sugar: 6.23, sodium: 20, satFat: 29.7, vitA: 0, vitC: 3.3, calcium: 14, iron: 2.43, magnesium: 32, potassium: 356 },
103|   'fr-aguacate': { fiber: 5.6, sugar: 2.42, sodium: 2, satFat: 1.96, vitA: 7, vitC: 17.4, calcium: 10, iron: 0.17, magnesium: 24, potassium: 351 },
104|   'fr-guayaba': { fiber: 5.4, sugar: 8.92, sodium: 2, satFat: 0.27, vitA: 31, vitC: 228.3, calcium: 18, iron: 0.26, magnesium: 22, potassium: 417 },
105|   'fr-nispero': { fiber: 5.3, sodium: 12, satFat: 0.19, vitA: 3, vitC: 14.7, calcium: 21, iron: 0.8, magnesium: 12, potassium: 193 },
106| };
```

### FILE: src/lib/bodyFat.ts (commit 9770723f)
```ts
 1| import type { Sex } from './types';
 2| 
 3| /*
 4|  * Estimated body fat from tape measurements (improvement 6 of the 20), with the U.S. Navy formula (Hodgdon and
 5|  * Beckett, 1984), in centimetres. An ESTIMATE with an error of several points: the screen says so, never shows
 6|  * decimals, and doesn't judge the result. Men: waist and neck. Women: waist, hip and neck.
 7|  */
 8| 
 9| export type BodyFatInput = { sex: Sex; heightCm: number; waistCm: number; neckCm: number; hipCm?: number | null };
10| 
11| const ok = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
12| 
13| /** Whole percentage, or null when a measure is missing or the numbers can't be right. */
14| export function navyBodyFat(i: BodyFatInput): number | null {
15|   if (!ok(i.heightCm, 120, 230) || !ok(i.waistCm, 40, 200) || !ok(i.neckCm, 20, 70)) return null;
16|   let pct: number;
17|   if (i.sex === 'male') {
18|     if (i.waistCm - i.neckCm <= 0) return null;
19|     pct = 495 / (1.0324 - 0.19077 * Math.log10(i.waistCm - i.neckCm) + 0.15456 * Math.log10(i.heightCm)) - 450;
20|   } else {
21|     if (!ok(i.hipCm, 50, 200) || i.waistCm + i.hipCm - i.neckCm <= 0) return null;
22|     pct = 495 / (1.29579 - 0.35004 * Math.log10(i.waistCm + i.hipCm - i.neckCm) + 0.221 * Math.log10(i.heightCm)) - 450;
23|   }
24|   if (!Number.isFinite(pct) || pct < 3 || pct > 60) return null;
25|   return Math.round(pct);
26| }
27| 
28| /**
29|  * The estimate from the person's latest tape measures (rows of the measurements table: one per kind and day).
30|  * `pct` is null when a measure is missing or the numbers can't be right; `missing` says what to add.
31|  */
32| export function bodyFatFromRows(
33|   sex: Sex,
34|   heightCm: number,
35|   rows: readonly { date: string; kind: string; cm: number }[],
36| ): { pct: number | null; missing: ('waist' | 'neck' | 'hip')[] } {
37|   const latest: Partial<Record<'waist' | 'neck' | 'hip', { date: string; cm: number }>> = {};
38|   for (const r of rows) {
39|     if (r.kind !== 'waist' && r.kind !== 'neck' && r.kind !== 'hip') continue;
40|     const kept = latest[r.kind];
41|     if (!kept || r.date > kept.date) latest[r.kind] = { date: r.date, cm: r.cm };
42|   }
43|   const waistCm = latest.waist?.cm ?? null;
44|   const neckCm = latest.neck?.cm ?? null;
45|   const hipCm = latest.hip?.cm ?? null;
46|   const missing = missingForBodyFat(sex, { waist: waistCm, neck: neckCm, hip: hipCm });
47|   const pct = waistCm === null || neckCm === null ? null : navyBodyFat({ sex, heightCm, waistCm, neckCm, hipCm });
48|   return { pct, missing };
49| }
50| 
51| /** Which measures are still missing for the estimate (to tell the person what to add). */
52| export function missingForBodyFat(sex: Sex, have: { waist?: number | null; neck?: number | null; hip?: number | null }): ('waist' | 'neck' | 'hip')[] {
53|   const out: ('waist' | 'neck' | 'hip')[] = [];
54|   if (!have.waist) out.push('waist');
55|   if (!have.neck) out.push('neck');
56|   if (sex === 'female' && !have.hip) out.push('hip');
57|   return out;
58| }
```

### FILE: src/lib/combos.ts (commit 948e12ec)
```ts
 1| import { FOOD_COMBOS, type FoodCombo } from '../data/foodCombos';
 2| import { LOCAL_FOODS } from '../data/foods-latam';
 3| import { microsForGrams, nutrientsForGrams, sumTotals } from './nutrition';
 4| import { normalizeText } from './search';
 5| import type { Locale, LocalFood, LogEntry, MacroTotals, MealType } from './types';
 6| 
 7| /**
 8|  * Point 80: what a one-tap combo logs. Each item becomes the entry the food screen would save for that
 9|  * food and serving (src/app/food.tsx, buildEntry): the food's own values for its grams, its serving's
10|  * label, amount 1. All of them are inserted in one transaction and undone together.
11|  */
12| type ComboEntry = Omit<LogEntry, 'id' | 'createdAt'>;
13| 
14| const BY_ID = new Map<string, LocalFood>(LOCAL_FOODS.map((f) => [f.id, f]));
15| 
16| /** The combo's foods from the catalog (throws if one is missing: a test keeps every id real). */
17| function comboFoods(combo: FoodCombo): { food: LocalFood; grams: number }[] {
18|   return combo.items.map((i) => {
19|     const food = BY_ID.get(i.foodId);
20|     if (!food) throw new Error(`combo ${combo.id}: unknown food ${i.foodId}`);
21|     return { food, grams: i.grams };
22|   });
23| }
24| 
25| export function comboEntries(combo: FoodCombo, at: { date: string; meal: MealType }, locale: Locale): ComboEntry[] {
26|   return comboFoods(combo).map(({ food, grams }) => {
27|     const serving = food.servings.find((s) => s.grams === grams);
28|     return {
29|       date: at.date,
30|       meal: at.meal,
31|       foodKey: `local:${food.id}`,
32|       name: food.name[locale],
33|       brand: null,
34|       grams,
35|       servingLabel: serving ? serving.label[locale] : `${grams} g`,
36|       quantity: 1,
37|       ...nutrientsForGrams(food.per100g, grams),
38|       ...microsForGrams(food.per100g, grams),
39|     };
40|   });
41| }
42| 
43| /** The combo's totals (for the chip). */
44| export function comboTotals(combo: FoodCombo): MacroTotals {
45|   return sumTotals(comboFoods(combo).map(({ food, grams }) => nutrientsForGrams(food.per100g, grams)));
46| }
47| 
48| /** Every combo, those usually eaten at `meal` first (none is hidden: any can be logged at any meal). */
49| export function combosForMeal(meal: MealType, combos: readonly FoodCombo[] = FOOD_COMBOS): FoodCombo[] {
50|   return [...combos].sort((a, b) => Number(b.meals.includes(meal)) - Number(a.meals.includes(meal)));
51| }
52| 
53| /**
54|  * Point 79: the combos a search finds. A query finds a combo when it is one of its names (either language, with or without the
55|  * leading article) or aliases, or when it has two words or more and is how one of them begins («la bandera», «pan sobao»).
56|  * A single ingredient or a stray word («pollo», «con», «pan») finds none: those are food searches.
57|  */
58| export function combosMatching(query: string, combos: readonly FoodCombo[] = FOOD_COMBOS): FoodCombo[] {
59|   const q = normalizeText(query);
60|   if (!q) return [];
61|   const multi = q.includes(' ');
62|   return combos.filter((c) =>
63|     [c.name.es, c.name.en, ...(c.aliases ?? [])]
64|       .map(normalizeText)
65|       .flatMap((n) => [n, n.replace(/^(?:la|el|los|las|the) /, '')])
66|       .some((n) => n === q || (multi && n.startsWith(`${q} `))),
67|   );
68| }
```

### FILE: src/lib/compareFoods.ts (commit 9770723f)
```ts
 1| import type { MacroKey, Nutrients } from './types';
 2| 
 3| /*
 4|  * «Comparar dos alimentos» (improvement 3 of the 20 for calories and macros): two foods side by side,
 5|  * per 100 g (the only fair comparison: portions differ) and per the first portion of each. The screen
 6|  * says which has more or less of each thing, as a fact, never as «better» or «worse».
 7|  */
 8| 
 9| export const COMPARE_ROWS = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium'] as const;
10| export type CompareRow = (typeof COMPARE_ROWS)[number];
11| 
12| export type CompareCell = { a: number | null; b: number | null; /** Which one has more (null: equal, or a value is missing). */ more: 'a' | 'b' | null };
13| 
14| /** Differences smaller than this share of the bigger value are called equal (rounding of the sources). */
15| const SAME_SHARE = 0.05;
16| 
17| function cell(a: number | null | undefined, b: number | null | undefined): CompareCell {
18|   const x = typeof a === 'number' && Number.isFinite(a) ? a : null;
19|   const y = typeof b === 'number' && Number.isFinite(b) ? b : null;
20|   if (x === null || y === null) return { a: x, b: y, more: null };
21|   const big = Math.max(Math.abs(x), Math.abs(y));
22|   if (big === 0 || Math.abs(x - y) <= big * SAME_SHARE) return { a: x, b: y, more: null };
23|   return { a: x, b: y, more: x > y ? 'a' : 'b' };
24| }
25| 
26| export type CompareSide = { per100g: Nutrients; /** Macros the source didn't give (FoodItem.missing). */ missing?: readonly MacroKey[]; grams?: number };
27| 
28| /** Each nutrient for `grams` of each food (100 g by default). Values a source lacks stay null, never 0. */
29| export function compareFoods(a: CompareSide, b: CompareSide): Record<CompareRow, CompareCell> {
30|   const at = (side: CompareSide, key: CompareRow) => {
31|     if ((side.missing as readonly string[] | undefined)?.includes(key)) return null;
32|     const v = side.per100g[key];
33|     return typeof v === 'number' ? (v * (side.grams ?? 100)) / 100 : null;
34|   };
35|   return Object.fromEntries(COMPARE_ROWS.map((k) => [k, cell(at(a, k), at(b, k))])) as Record<CompareRow, CompareCell>;
36| }
```

### FILE: src/lib/dataSources.ts (commit 9770723f)
```ts
 1| /*
 2|  * Official food composition tables the app's values come from, and how to cite them. Licences:
 3|  * USDA FoodData Central is public domain (CC0). UK CoFID 2021 is under the Open Government
 4|  * Licence v3.0, which asks for the attribution shown in Settings (settings.dataSources). Some
 5|  * verified popular foods take their value from AU AFCD Release 3 (FSANZ) or BR TACO 4 (NEPA/UNICAMP),
 6|  * cited there too; AFCD's licence terms are pending the owner's check. Open Food Facts is under the
 7|  * ODbL 1.0: attribution in Settings and on the server's /data page.
 8|  */
 9| 
10| export type DataReference = { table: string; id: string; url: string | null };
11| 
12| /**
13|  * 'usda:173735' → USDA FoodData Central #173735 (with its public page); 'cofid:13-210' → CoFID 2021;
14|  * 'afcd:F000449' → AFCD Release 3; 'taco:13' → TACO 4ª ed.; 'off:7460123456789' → the product's page in Open Food Facts.
15|  */
16| export function parseReference(reference: string | undefined | null): DataReference | null {
17|   if (!reference) return null;
18|   const [kind, id] = reference.split(':');
19|   if (!id) return null;
20|   if (kind === 'usda' && /^\d+$/.test(id)) {
21|     return { table: 'USDA FoodData Central', id, url: `https://fdc.nal.usda.gov/food-details/${id}/nutrients` };
22|   }
23|   if (kind === 'cofid') return { table: 'CoFID 2021 (UK)', id, url: null };
24|   if (kind === 'afcd') return { table: 'AFCD Release 3 (Australia)', id, url: null };
25|   if (kind === 'taco') return { table: 'TACO 4ª ed. (Brasil)', id, url: null };
26|   if (kind === 'off' && /^\d+$/.test(id)) return { table: 'Open Food Facts', id, url: `https://world.openfoodfacts.org/product/${id}` };
27|   return null;
28| }
```

### FILE: src/lib/foodArt.ts (commit 9770723f)
```ts
  1| import type { FoodGroup } from './foodQuality';
  2| 
  3| /**
  4|  * Which drawing goes with a food (src/components/foodArt.ts). It says what kind of food it is, never
  5|  * its portion or ingredients. Decided by the name first (Dominican dishes and their usual words),
  6|  * then by the food group; anything else is a generic plate. Pure, tested directly.
  7|  */
  8| 
  9| export const FOOD_ART_KINDS = [
 10|   'plate',
 11|   'rice',
 12|   'beans',
 13|   'chicken',
 14|   'eggs',
 15|   'friedEgg',
 16|   'scrambledEgg',
 17|   'fish',
 18|   'meat',
 19|   'salad',
 20|   'viveres',
 21|   'tostones',
 22|   'oats',
 23|   'fruit',
 24|   'soup',
 25|   'bread',
 26|   'dairy',
 27|   'drink',
 28|   'coffee',
 29|   'sweet',
 30|   'oil',
 31| ] as const;
 32| export type FoodArtKind = (typeof FOOD_ART_KINDS)[number];
 33| 
 34| const norm = (s: string) =>
 35|   s
 36|     .normalize('NFD')
 37|     .replace(/[\u0300-\u036f]/g, '')
 38|     .toLowerCase();
 39| 
 40| /**
 41|  * First match wins: sweets before beans and rice («habichuelas con dulce», «arroz con leche»). Sugar
 42|  * counts only as the food itself («Azúcar blanca»), never «Café con azúcar» or «Limonada (con azúcar)».
 43|  */
 44| const NAME_RULES: [RegExp, FoodArtKind][] = [
 45|   // A drink named by what it is made of is a drink, not that food («Néctar de papaya», «Jugo de tomate», «Batido de
 46|   // avena», «Agua de coco», «Leche de almendras»): first, before the words of the fruit, vegetable or cereal (audit E05).
 47|   [/^(nectar|nectares|jugo|jugos|zumo|batido|batidos|batida de|refresco|refrescos|agua|aguas|limonada|naranjada|smoothie|milkshake|juice|bebida|infusion|leche de (almendras?|soya|soja|avena|coco|arroz|nueces|marañon)|leche vegetal|almond milk|soy milk|oat milk|coconut (water|milk))\b/, 'drink'],
 48|   // «Pan con queso», «Pan de ajo»: the bread, not what goes in it.
 49|   [/^(pan|panes|bread)\b/, 'bread'],
 50|   [/^(azucar|miel|melaza|sirope)\b/, 'sweet'],
 51|   [/\b(dulce|bizcocho|flan|helado|majarete|postre|pudin|pudines|natillas?|^gelatina|tres leches|arroz con leche|galletas? dulces?|pastel|cake|ice cream|dessert|candy|chocolate bar|^chocolate (con leche|oscuro|amargo|blanco)(?! caliente))\b/, 'sweet'],
 52|   // Breads whose names carry another food's word («de soda», «de maíz»).
 53|   [/(\bgalletas? de soda\b|^tortillas? de (maiz|harina)\b)/, 'bread'],
 54|   // Nut butters are not the fat itself (no drawing of their own: the plate).
 55|   [/^(mantequilla de (mani|cacahuate)|peanut butter)\b/, 'plate'],
 56|   [/\b(sancocho|sopa|asopao|caldo|mondongo|soup|stew|pozole|crema de auyama)\b/, 'soup'],
 57|   [/\b(avena|cereal|granola|corn flakes|oats?|oatmeal)\b/, 'oats'],
 58|   [/\b(tostones?|maduros? fritos?|platano frito|fried plantain)\b/, 'tostones'],
 59|   [/\b(mangu|platanos?|guineitos?|yuca|batata|yautia|name|malanga|mofongo|papa|papas|pure|plantain|cassava|potato)\b/, 'viveres'],
 60|   [/\b(huevos? fritos?|fried eggs?)\b/, 'friedEgg'],
 61|   [/\b(huevos? revueltos?|revoltillo|omelet|tortilla de huevo|scrambled eggs?)\b/, 'scrambledEgg'],
 62|   [/\b(huevos?|eggs?)\b/, 'eggs'],
 63|   // Only when the food is the fat itself («Aceite de oliva»), not «Arroz blanco (con aceite)».
 64|   [/^(aceite|mantequilla(?! de (mani|cacahuate))|margarina|manteca|oil|olive oil|butter|margarine)\b/, 'oil'],
 65|   [/\b(moro|locrio|bandera|arroz con pollo|plato|combo|burrito|taco|empanada|pastelon|quipe|pizza|sandwich|chimi|hamburguesa|burger)\b/, 'plate'],
 66|   [/\b(pollo|pechuga|pavo|chicken|turkey)\b/, 'chicken'],
 67|   [/\b(pescado|bacalao|arenque|atun|salmon|camarones?|mariscos?|sardinas?|tilapia|chillo|mero|fish|tuna|shrimp|ceviche)\b/, 'fish'],
 68|   [/\b(res|carne|cerdo|chivo|rabo|chuleta|longaniza|salami|salchichas?|jamon|bistec|chicharron|beef|pork|steak|ham|sausage)\b/, 'meat'],
 69|   [/\b(habichuelas?|frijoles?|guandules?|lentejas?|garbanzos?|beans?|lentils?)\b/, 'beans'],
 70|   [/\b(arroz|rice|concon|chofan)\b/, 'rice'],
 71|   [/\b(ensalada|lechuga|vegetales?|brocoli|tomates?|pepinos?|berenjena|tayota|zanahoria|espinaca|repollo|aguacate|guacamole|cebolla|aji|pimiento|auyama|vainitas|remolacha|maiz|salad|lettuce|vegetables?|broccoli|avocado|onion|pepper|corn)\b/, 'salad'],
 72|   [/\b(cafe|te|coffee|tea)\b/, 'coffee'],
 73|   [/(^batidas?\b|\b(jugo|batidos?|refresco|morir sonando|limonada|cerveza|ron|vino|mabi|malta|agua de coco|juice|smoothie|soda|beer|wine)\b)/, 'drink'],
 74|   [/\b(leche|yogur|yogurt|queso|whey|milk|cheese)\b/, 'dairy'],
 75|   [/\b(pan|panes|casabe|arepa|tortillas?|galletas?|yaniqueque|bagel|bread|toast|crackers?)\b/, 'bread'],
 76|   [/\b(mango|guineo|banana|pina|lechosa|chinola|naranja|manzana|frutas?|sandia|melon|fresas?|uvas?|pera|guanabana|zapote|coco|guayaba|nispero|fruit|apple|orange|papaya|pineapple|guava)\b/, 'fruit'],
 77| ];
 78| 
 79| const BY_GROUP: Partial<Record<FoodGroup, FoodArtKind>> = {
 80|   protein: 'meat',
 81|   processed: 'meat',
 82|   dairy: 'dairy',
 83|   veg: 'salad',
 84|   fruit: 'fruit',
 85|   starch: 'viveres',
 86|   treat: 'sweet',
 87|   drink: 'drink',
 88|   mixed: 'plate',
 89| };
 90| 
 91| export function foodArtFor(food: { name: string; group?: FoodGroup | null }): FoodArtKind {
 92|   const name = norm(food.name);
 93|   for (const [re, kind] of NAME_RULES) if (re.test(name)) return kind;
 94|   return (food.group && BY_GROUP[food.group]) || 'plate';
 95| }
 96| 
 97| /** The drawing of a meal: that of the food with the most calories in it (a plate when empty). */
 98| export function mealArtFor(entries: readonly { name: string; kcal: number }[]): FoodArtKind {
 99|   if (entries.length === 0) return 'plate';
100|   const main = entries.reduce((a, b) => (b.kcal > a.kcal ? b : a));
101|   return foodArtFor({ name: main.name });
102| }
```

### FILE: src/lib/foodPhotoIds.ts (commit 15f8f27b)
```ts
  1| // Generated by scripts/import-food-photos.py: do not edit by hand.
  2| /** Built-in foods (ids in src/data/foods-latam.ts) with a photo of their own in assets/food-photos. */
  3| export const FOODS_WITH_OWN_PHOTO: ReadonlySet<string> = new Set<string>([
  4|   'b-aji',
  5|   'b-almendras',
  6|   'b-arroz-integral',
  7|   'b-atun-aceite',
  8|   'b-atun-agua',
  9|   'b-auyama',
 10|   'b-azucar',
 11|   'b-brocoli',
 12|   'b-carne-molida-80-20',
 13|   'b-cebolla',
 14|   'b-chocolate-leche',
 15|   'b-clara-huevo',
 16|   'b-corn-flakes',
 17|   'b-galletas-dulces',
 18|   'b-galletas-soda',
 19|   'b-granola',
 20|   'b-helado-vainilla',
 21|   'b-jamon-pavo',
 22|   'b-ketchup',
 23|   'b-lechuga',
 24|   'b-lomo-cerdo',
 25|   'b-maiz',
 26|   'b-mani',
 27|   'b-mantequilla-mani',
 28|   'b-miel',
 29|   'b-muslo-sin-piel',
 30|   'b-pan-blanco',
 31|   'b-pan-integral',
 32|   'b-papa-hervida',
 33|   'b-papas-fritas',
 34|   'b-papitas',
 35|   'b-pasta',
 36|   'b-pavo-pechuga',
 37|   'b-pechuga-plancha',
 38|   'b-pepino',
 39|   'b-pizza-queso',
 40|   'b-pure-papa',
 41|   'b-queso-blanco',
 42|   'b-queso-cheddar',
 43|   'b-remolacha',
 44|   'b-repollo',
 45|   'b-res-magra',
 46|   'b-salami',
 47|   'b-salchicha',
 48|   'b-salmon',
 49|   'b-sardinas',
 50|   'b-tomate',
 51|   'b-vainitas',
 52|   'b-whey',
 53|   'b-yogur-griego',
 54|   'b-yogur-natural',
 55|   'b-zanahoria',
 56|   'do-arenque-guisado',
 57|   'do-arroz-con-leche',
 58|   'do-arroz-con-pollo',
 59|   'do-asopao-pollo',
 60|   'do-bacalao-guisado',
 61|   'do-batata-hervida',
 62|   'do-berenjena-guisada',
 63|   'do-bizcocho',
 64|   'do-bollitos-yuca',
 65|   'do-camarones-guisados',
 66|   'do-carne-molida',
 67|   'do-casabe',
 68|   'do-catibia',
 69|   'do-cerdo-guisado',
 70|   'do-chicharron-cerdo',
 71|   'do-chicharron-pollo',
 72|   'do-chimi',
 73|   'do-chofan',
 74|   'do-chuleta-frita',
 75|   'do-concon',
 76|   'do-dulce-leche-cortada',
 77|   'do-ensalada-coditos',
 78|   'do-ensalada-rusa',
 79|   'do-espaguetis',
 80|   'do-guandules-guisados',
 81|   'do-guineitos-hervidos',
 82|   'do-habichuelas-con-dulce',
 83|   'do-habichuelas-negras',
 84|   'do-locrio-pollo',
 85|   'do-locrio-salami',
 86|   'do-longaniza-frita',
 87|   'do-maduros-fritos',
 88|   'do-majarete',
 89|   'do-mangu',
 90|   'do-mofongo',
 91|   'do-mondongo',
 92|   'do-moro-guandules',
 93|   'do-moro-habichuelas-negras',
 94|   'do-moro-habichuelas-rojas',
 95|   'do-pan-sobao',
 96|   'do-pasteles-en-hoja',
 97|   'do-pastelito-pollo',
 98|   'do-pastelon-maduro',
 99|   'do-pescado-frito',
100|   'do-pica-pollo',
101|   'do-platano-maduro-hervido',
102|   'do-platano-verde-hervido',
103|   'do-pollo-frito',
104|   'do-pollo-horno',
105|   'do-queso-frito',
106|   'do-quipe',
107|   'do-salami-frito',
108|   'do-tayota-guisada',
109|   'do-yaniqueque',
110|   'do-yautia-hervida',
111|   'do-yuca-frita',
112|   'do-yuca-hervida',
113|   'dr-agua-coco',
114|   'dr-batida-lechosa',
115|   'dr-cerveza',
116|   'dr-chocolate-caliente',
117|   'dr-jugo-naranja',
118|   'dr-limonada',
119|   'dr-mabi',
120|   'dr-malta',
121|   'dr-morir-sonando',
122|   'dr-refresco-cola',
123|   'dr-ron',
124|   'fr-aguacate',
125|   'fr-china',
126|   'fr-chinola',
127|   'fr-coco',
128|   'fr-fresas',
129|   'fr-guanabana',
130|   'fr-guayaba',
131|   'fr-guineo-maduro',
132|   'fr-lechosa',
133|   'fr-limon',
134|   'fr-manzana',
135|   'fr-melon',
136|   'fr-nispero',
137|   'fr-pina',
138|   'fr-sandia',
139|   'fr-uvas',
140|   'fr-zapote',
141|   'la-arepa',
142|   'la-arepa-queso',
143|   'la-arroz-con-gandules',
144|   'la-burrito',
145|   'la-ceviche',
146|   'la-empanada-carne',
147|   'la-frijoles-refritos',
148|   'la-gallo-pinto',
149|   'la-guacamole',
150|   'la-mofongo-camarones',
151|   'la-papa-huancaina',
152|   'la-pozole',
153|   'la-pupusa-queso',
154|   'la-quesadilla',
155|   'la-taco-pastor',
156|   'la-taco-pollo',
157|   'la-tamal',
158|   'la-tortilla-harina',
159|   'la-tortilla-maiz',
160|   'la-tres-leches',
161| ]);
```

### FILE: src/lib/foodPhotoMatch.ts (commit 9770723f)
```ts
  1| import type { FoodArtKind } from './foodArt';
  2| import { FOODS_WITH_OWN_PHOTO } from './foodPhotoIds';
  3| 
  4| /**
  5|  * Which foods may show one of the app's 21 food photos (assets/food-photos, received on 2 October
  6|  * 2026: 18 made with ChatGPT, 3 with Higgsfield; see docs/AUDITORIA.md). Unlike the drawings
  7|  * (src/lib/foodArt.ts), which follow name rules and are plainly drawings, a photo looks like the real
  8|  * thing, so it is shown only for foods reviewed one by one, by key, against what the photo shows.
  9|  * The most specific photo wins: a food's own photo (the 153 requested one by one, named by the food's
 10|  * id; src/lib/foodPhotoIds.ts), then the photo of its exact preparation (a fried egg shows the fried
 11|  * egg, never the boiled ones), then the photo of its group.
 12|  *
 13|  * - `exact`: the photo shows this food (white rice for «Arroz blanco», diced mango for «Mango»).
 14|  * - a `group`: the photo shows another food of the same group (stewed red beans for «Lentejas
 15|  *   cocidas»); the food's screen says so in words, and never calls it a photo of that food.
 16|  *
 17|  * Every other food keeps its drawing, also when a photo of its kind exists (an apple never shows
 18|  * the mango, an omelet never shows the scrambled eggs, butter never shows the oil). The same choice
 19|  * is used everywhere (Hoy, search, the food's screen, Tu plato, ideas). A photo never stands for the
 20|  * portion, the ingredients or the nutrition logged.
 21|  */
 22| 
 23| /** The photo kinds, one per file: what each one shows is `photo.shows.<kind>` in src/i18n. */
 24| export type FoodPhotoKind = Extract<
 25|   FoodArtKind,
 26|   | 'plate'
 27|   | 'rice'
 28|   | 'beans'
 29|   | 'chicken'
 30|   | 'eggs'
 31|   | 'fish'
 32|   | 'meat'
 33|   | 'salad'
 34|   | 'viveres'
 35|   | 'tostones'
 36|   | 'oats'
 37|   | 'fruit'
 38|   | 'soup'
 39|   | 'bread'
 40|   | 'dairy'
 41|   | 'drink'
 42|   | 'coffee'
 43|   | 'sweet'
 44|   | 'friedEgg'
 45|   | 'scrambledEgg'
 46|   | 'oil'
 47| >;
 48| 
 49| /** Groups a photo may illustrate for a food it doesn't show: `photo.group.<group>` in src/i18n. */
 50| export type FoodPhotoGroup = 'legumes' | 'stewedMeat' | 'oats' | 'bread' | 'dairy' | 'fish';
 51| 
 52| /**
 53|  * A food's photo: one of the 21 by kind (with the group it illustrates, when it shows another food),
 54|  * or the food's own photo (`food`, its id), which keeps the kind for the «bandera» of a meal.
 55|  */
 56| export type FoodPhotoMatch = { kind: FoodPhotoKind; group?: FoodPhotoGroup; food?: undefined } | { food: string; kind?: FoodPhotoKind; group?: undefined };
 57| 
 58| const exact = (kind: FoodPhotoKind): FoodPhotoMatch => ({ kind });
 59| const group = (kind: FoodPhotoKind, g: FoodPhotoGroup): FoodPhotoMatch => ({ kind, group: g });
 60| 
 61| /**
 62|  * Reviewed against src/data/foods-latam.ts and assets/data/generic-foods.db (October 2026). Left
 63|  * out on purpose, among others: brown rice, concón and chofán (they look different), refried beans,
 64|  * egg whites, eggs whose preparation is unknown or mixed («hervido o escalfado», «tortilla de huevo o
 65|  * huevos revueltos»), omelets, butter, margarine and cooking spray, ground beef, sliced bread,
 66|  * yogurt, other fruits and juices, and raw ingredients.
 67|  */
 68| const BY_KEY: Record<string, FoodPhotoMatch> = {
 69|   // Arroz blanco cocido.
 70|   'local:do-arroz-blanco': exact('rice'),
 71|   'local:b-arroz-blanco-hervido': exact('rice'),
 72|   'gen:US168878': exact('rice'),
 73|   'gen:US168880': exact('rice'),
 74|   'gen:US168882': exact('rice'),
 75|   'gen:US168930': exact('rice'),
 76|   'gen:US168932': exact('rice'),
 77|   'gen:US168935': exact('rice'),
 78|   // Habichuelas rojas guisadas.
 79|   'local:do-habichuelas-rojas': exact('beans'),
 80|   'local:do-habichuelas-negras': group('beans', 'legumes'),
 81|   'local:do-habichuelas-blancas': group('beans', 'legumes'),
 82|   'local:do-guandules-guisados': group('beans', 'legumes'),
 83|   'local:b-lentejas': group('beans', 'legumes'),
 84|   'gen:US174285': group('beans', 'legumes'),
 85|   'gen:US175194': group('beans', 'legumes'),
 86|   // Huevos hervidos, huevo frito y huevos revueltos: each egg its own photo.
 87|   'local:b-huevo-hervido': exact('eggs'),
 88|   'gen:US173424': exact('eggs'),
 89|   'local:do-huevo-frito': exact('friedEgg'),
 90|   'gen:US173423': exact('friedEgg'),
 91|   'local:b-huevos-revueltos': exact('scrambledEgg'),
 92|   'gen:US172187': exact('scrambledEgg'),
 93|   // Aceite vegetal (liquid cooking oils only).
 94|   'local:b-aceite': exact('oil'),
 95|   'gen:US171025': exact('oil'),
 96|   'gen:US171029': exact('oil'),
 97|   'gen:US171411': exact('oil'),
 98|   'gen:US171413': exact('oil'),
 99|   'gen:US172336': exact('oil'),
100|   // Pollo guisado.
101|   'local:do-pollo-guisado': exact('chicken'),
102|   'gen:US2706710': exact('chicken'),
103|   // Un filete de pescado a la plancha.
104|   'local:b-tilapia': group('fish', 'fish'),
105|   // Mangú, tostones y sancocho.
106|   'local:do-mangu': exact('viveres'),
107|   'local:do-tostones': exact('tostones'),
108|   'gen:US168199': exact('tostones'),
109|   'local:do-sancocho': exact('soup'),
110|   'gen:US2707128': exact('soup'),
111|   // Res guisada.
112|   'local:do-res-guisada': exact('meat'),
113|   'local:do-chivo-guisado': group('meat', 'stewedMeat'),
114|   'local:do-cerdo-guisado': group('meat', 'stewedMeat'),
115|   'local:do-rabo-guisado': group('meat', 'stewedMeat'),
116|   'gen:US2706503': group('meat', 'stewedMeat'),
117|   // Ensalada verde.
118|   'local:do-ensalada-verde': exact('salad'),
119|   // Avena cocida con guineo.
120|   'local:dr-avena-caliente': group('oats', 'oats'),
121|   'local:b-avena-cruda': group('oats', 'oats'),
122|   'gen:US173905': group('oats', 'oats'),
123|   // Mango.
124|   'local:fr-mango': exact('fruit'),
125|   'gen:US169910': exact('fruit'),
126|   'gen:US2709242': exact('fruit'),
127|   // Pan de agua.
128|   'local:do-pan-de-agua': exact('bread'),
129|   'gen:US172675': exact('bread'),
130|   'local:do-pan-sobao': group('bread', 'bread'),
131|   // Un vaso de leche y queso blanco: always the group, since it shows both.
132|   'local:b-leche-entera': group('dairy', 'dairy'),
133|   'local:b-leche-descremada': group('dairy', 'dairy'),
134|   'local:b-queso-blanco': group('dairy', 'dairy'),
135|   'local:do-queso-frito': group('dairy', 'dairy'),
136|   'gen:US746782': group('dairy', 'dairy'),
137|   'gen:US2705755': group('dairy', 'dairy'),
138|   'gen:US172223': group('dairy', 'dairy'),
139|   // Jugo de chinola.
140|   'local:dr-jugo-chinola': exact('drink'),
141|   'gen:US169110': exact('drink'),
142|   'gen:US2709328': exact('drink'),
143|   // Café negro.
144|   'local:dr-cafe-negro': exact('coffee'),
145|   'local:dr-cafe-azucar': exact('coffee'),
146|   'gen:US171890': exact('coffee'),
147|   // Flan.
148|   'local:la-flan': exact('sweet'),
149|   'gen:US167574': exact('sweet'),
150| };
151| 
152| /** The photo a food may show, by its key (`local:…`, `gen:…`); null for every other food. */
153| export function foodPhotoFor(key: string | null | undefined, own: ReadonlySet<string> = FOODS_WITH_OWN_PHOTO): FoodPhotoMatch | null {
154|   if (!key) return null;
155|   const curated = BY_KEY[key] ?? null;
156|   if (key.startsWith('local:') && own.has(key.slice(6))) return { food: key.slice(6), kind: curated?.kind };
157|   return curated;
158| }
159| 
160| /**
161|  * A meal's photo. A meal with white rice, beans and chicken or meat is the «bandera»: the photo of
162|  * that plate. Any other meal shows the photo of its food with the most calories (the same food as
163|  * mealArtFor's drawing), or none.
164|  */
165| export function mealPhotoFor(entries: readonly { foodKey: string; kcal: number }[]): FoodPhotoMatch | null {
166|   if (entries.length === 0) return null;
167|   const kinds = new Set(entries.map((e) => foodPhotoFor(e.foodKey)?.kind));
168|   if (kinds.has('rice') && kinds.has('beans') && (kinds.has('chicken') || kinds.has('meat'))) return exact('plate');
169|   const main = entries.reduce((a, b) => (b.kcal > a.kcal ? b : a));
170|   return foodPhotoFor(main.foodKey);
171| }
172| 
173| /** For tests and the audit: every reviewed key. */
174| export const FOOD_PHOTO_KEYS: readonly string[] = Object.keys(BY_KEY);
```

### FILE: src/lib/foodPlausibility.ts (commit adadf8eb)
```ts
 1| /**
 2|  * Plausibility of a product's nutrition per 100 g (point 69, audit B3). The same rules as our products server
 3|  * (`server/products/rows.ts`, `nutrition()`): 0–902 kcal, macros adding up to 101 g at most, and energy consistent
 4|  * with 4-4-9 within 20 % or 30 kcal. Open Food Facts can be edited by anyone, and the text search and the scanner
 5|  * fallback read it directly, so the app applies the same filter on its side.
 6|  */
 7| export const PLAUSIBLE_MAX_KCAL = 902;
 8| export const PLAUSIBLE_MAX_MACRO_SUM = 101;
 9| export const PLAUSIBLE_MAX_MACRO = 100;
10| const KJ_PER_KCAL = 4.184;
11| /** kcal per % vol of alcohol in 100 g (7 kcal/g × 0.789 g/ml). */
12| const KCAL_PER_ALCOHOL_VOL = 7 * 0.789;
13| 
14| export type PlausibilityInput = {
15|   kcal: number;
16|   protein?: number;
17|   carbs?: number;
18|   fat?: number;
19|   /** Alcohol in % vol (Open Food Facts' `alcohol_100g`), so wine and spirits are not taken for errors. */
20|   alcoholVol?: number;
21| };
22| 
23| /** Energy from the macros (4-4-9) and alcohol, or null when a macro is missing. */
24| export function atwaterKcal(n: PlausibilityInput): number | null {
25|   if (n.protein === undefined || n.carbs === undefined || n.fat === undefined) return null;
26|   return 4 * n.protein + 4 * n.carbs + 9 * n.fat + KCAL_PER_ALCOHOL_VOL * (n.alcoholVol ?? 0);
27| }
28| 
29| function energyMatches(kcal: number, atwater: number): boolean {
30|   return Math.abs(atwater - kcal) <= Math.max(0.2 * kcal, 30);
31| }
32| 
33| /**
34|  * True when the values are possible for 100 g. The energy check only runs when the three macros are known: a
35|  * product with a missing macro is shown as «Sin dato», not rejected.
36|  */
37| export function isPlausible(n: PlausibilityInput): boolean {
38|   if (!Number.isFinite(n.kcal) || n.kcal < 0 || n.kcal > PLAUSIBLE_MAX_KCAL) return false;
39|   const macros = [n.protein, n.carbs, n.fat].filter((v): v is number => v !== undefined);
40|   if (macros.some((v) => !Number.isFinite(v) || v < 0 || v > PLAUSIBLE_MAX_MACRO)) return false;
41|   if (macros.reduce((s, v) => s + v, 0) > PLAUSIBLE_MAX_MACRO_SUM) return false;
42|   const atwater = atwaterKcal(n);
43|   return atwater === null || energyMatches(n.kcal, atwater);
44| }
45| 
46| /**
47|  * The kcal to use, or null when the product is implausible. A value that is really kJ written as kcal (a common
48|  * error: 3700 «kcal» with 100 g of fat) is converted, but only when the converted value matches the macros.
49|  */
50| export function plausibleKcal(n: PlausibilityInput): number | null {
51|   if (isPlausible(n)) return n.kcal;
52|   if (atwaterKcal(n) !== null) {
53|     const converted = n.kcal / KJ_PER_KCAL;
54|     if (isPlausible({ ...n, kcal: converted })) return converted;
55|   }
56|   return null;
57| }
58| 
59| /** Longest product name and brand kept from Open Food Facts or the server (backups always restore them). */
60| export const PRODUCT_NAME_MAX = 120;
61| export const PRODUCT_BRAND_MAX = 80;
62| export const PRODUCT_SERVING_LABEL_MAX = 40;
63| 
64| /** Text of a product field: strings and numbers (Open Food Facts sometimes sends `product_name: 123`), trimmed. */
65| export function productText(v: unknown, max: number): string {
66|   const s = typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '';
67|   return s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max).trim();
68| }
69| 
70| /** Product photos are only loaded over https from Open Food Facts' own image hosts. */
71| const SAFE_IMAGE_URL = /^https:\/\/(images|static)\.openfoodfacts\.org\/[^\s@]*$/;
72| 
73| export function safeProductImageUrl(v: unknown): string | undefined {
74|   return typeof v === 'string' && v.length <= 500 && SAFE_IMAGE_URL.test(v) ? v : undefined;
75| }
```

### FILE: src/lib/foodQuality.ts (commit acf75fcb)
```ts
  1| import type { Nutrients } from './types';
  2| 
  3| /**
  4|  * Improvements 24 and 21: the food traffic light and the «Plato Come Feliz».
  5|  *
  6|  * The traffic light is an EXPERIMENTAL criterion of Come Feliz (version in CRITERIA), not a validated
  7|  * one: an adaptation of the Nutrient Rich Foods index (NRF9.3, Drewnowski and Fulgoni) without
  8|  * vitamin E, with the cut points and the caps below pending professional review. Four colors, always
  9|  * with words (never color alone; src/i18n `light.*`). One function decides everything —
 10|  * evaluateFood — and the app and the review workbook use it (src/lib/__tests__/semaforoExport.test.ts).
 11|  *
 12|  * Order, each step final (review of 3 October 2026):
 13|  *   1. criteria that can't be used → no evaluation («invalid»); no group → no color;
 14|  *   2. data that can't be right → no evaluation («invalid»); group «other» (spices, condiments) or
 15|  *      under 5 kcal per 100 g → no color;
 16|  *   3. alcohol (by its content or the record) → red with its own message, before anything else;
 17|  *   4. a nutrient the score needs is missing → «incomplete», naming it (missing is not zero);
 18|  *   5. the score: NRF8.3 per 100 kcal. Added sugars aren't in the data, so the score is a range:
 19|  *      with none of the sugar added and with all of it added (FDA: sugars naturally in milk, fruit
 20|  *      and vegetables are not added). Both ends get a color; if they differ → «incomplete»;
 21|  *   6. color by the cut points; protein foods and dairy turn green from their own (experimental) cut;
 22|  *   7. caps, never a better color than orange (experimental, pending review): drinks and juices
 23|  *      (milk, plant drinks and broths are liquids too, judged by their group), processed meats, sweets and
 24|  *      snacks, sweetened roots, grains and cereals, and battered, breaded or deep-fried foods;
 25|  *   8. sodium and saturated-fat caps (16-b, December 2026; NUTRIENT_CAPS): a food «high» in either, per
 26|  *      100 g, is never green, and a very high one never better than orange. Applied after the protein
 27|  *      cut, so a salty cheese or a fatty dairy can't be green by its group.
 28|  * A group never makes a color better: there are no floors (a group doesn't cancel sodium, saturated
 29|  * fat or sugar). Frying is read from how the record says it was cooked, never from the word alone.
 30|  */
 31| 
 32| /** Food groups (scripts/food-groups.js for the generic list, src/data/foodGroups.ts for the built-in one). */
 33| export const FOOD_GROUPS = ['protein', 'processed', 'dairy', 'veg', 'fruit', 'starch', 'fat', 'treat', 'drink', 'plantDrink', 'mixed', 'other'] as const;
 34| export type FoodGroup = (typeof FOOD_GROUPS)[number];
 35| 
 36| export type Light = 'green' | 'yellow' | 'orange' | 'red';
 37| export const LIGHTS: Light[] = ['green', 'yellow', 'orange', 'red'];
 38| 
 39| /**
 40|  * Per 100 g as eaten: fiber, sugars and saturated fat in g; sodium, vitamin C, calcium, iron,
 41|  * magnesium and potassium in mg; vitamin A in µg RAE (NUTRIENT_UNITS). Fiber, sugars and sodium are
 42|  * only used when the food's own values lack them. Absent = not known (never read as zero).
 43|  */
 44| export type QualityNutrients = {
 45|   fiber?: number;
 46|   sugar?: number;
 47|   sodium?: number;
 48|   satFat?: number;
 49|   vitA?: number;
 50|   vitC?: number;
 51|   calcium?: number;
 52|   iron?: number;
 53|   magnesium?: number;
 54|   potassium?: number;
 55| };
 56| 
 57| /** The nutrients of the score, in the units the data must come in (importers check their columns against these). */
 58| export const NUTRIENT_UNITS = {
 59|   protein: 'g',
 60|   fiber: 'g',
 61|   vitA: 'µg RAE',
 62|   vitC: 'mg',
 63|   calcium: 'mg',
 64|   iron: 'mg',
 65|   magnesium: 'mg',
 66|   potassium: 'mg',
 67|   satFat: 'g',
 68|   sugar: 'g',
 69|   sodium: 'mg',
 70| } as const;
 71| export type ScoreNutrient = keyof typeof NUTRIENT_UNITS;
 72| 
 73| /**
 74|  * How a food was cooked, as its record says (USDA's description or the built-in recipe):
 75|  * battered, breaded or deep-fried; fried or sautéed with fat (the fat is in its values); cooked with
 76|  * no added fat. Absent: the record doesn't say.
 77|  */
 78| export type Preparation = 'deepFried' | 'fried' | 'noAddedFat';
 79| 
 80| /**
 81|  * Whether the food's sugars are added sugars (FDA definition): 'none' = all naturally in it (plain
 82|  * fruit, vegetables, milk, meat, 100 % juice…), 'all' = the food is a sweetener or sweetened only with
 83|  * one (sugar, honey, syrup, regular soda), 'unknown' = some may be added. Absent = 'unknown'.
 84|  */
 85| export type AddedSugar = 'none' | 'all' | 'unknown';
 86| 
 87| export type FoodQuality = {
 88|   group: FoodGroup;
 89|   preparation?: Preparation;
 90|   addedSugar?: AddedSugar;
 91|   /** Beer, wine, rum… (by its alcohol content or its record). */
 92|   alcohol?: boolean;
 93|   /** Drunk rather than eaten (milk, juices, plant drinks…): not on the plate. */
 94|   liquid?: boolean;
 95|   /** Butter, lard, margarine (shown in the review; not a rule: saturated fat is in the score). */
 96|   solidFat?: boolean;
 97|   /** In syrup or sweetened, by its name (its added sugar is unknown; sweetened starches are capped). */
 98|   sweetened?: boolean;
 99|   nutrients?: QualityNutrients;
100| };
101| 
102| export const isFoodGroup = (v: unknown): v is FoodGroup => typeof v === 'string' && (FOOD_GROUPS as readonly string[]).includes(v);
103| 
104| export type NutrientCap = { notGreenAbove: number; orangeAbove: number };
105| export type NutrientCaps = { sodium: NutrientCap; satFat: NutrientCap };
106| /**
107|  * Sodium and saturated-fat caps per 100 g (16-b, experimental, pending the nutritionist's review).
108|  * First tier («never green»): the UK Food Standards Agency front-of-pack «high» thresholds for foods,
109|  * per 100 g — salt > 1.5 g (sodium > 0.6 g = 600 mg) and saturated fat > 5 g (Department of Health /
110|  * FSA, «Guide to creating a front of pack (FoP) nutrition label for pre-packed products sold through
111|  * retail outlets», 2016). Second tier («never better than orange»): Come Feliz's own experimental cut
112|  * (sodium > 1500 mg, saturated fat > 10 g), not an FSA value. A value exactly at a threshold doesn't cap.
113|  */
114| export const NUTRIENT_CAPS: NutrientCaps = {
115|   sodium: { notGreenAbove: 600, orangeAbove: 1500 },
116|   satFat: { notGreenAbove: 5, orangeAbove: 10 },
117| };
118| 
119| /**
120|  * The experimental criterion: its version and its cut points (score per 100 kcal). The general cuts
121|  * were set by looking at how the generic list's scores spread (October 2026): they are not clinical
122|  * thresholds, and the protein cut has no source. Both stay as they were, labelled experimental,
123|  * until a professional reviews them (docs/revision-nutricional).
124|  */
125| export type Criteria = {
126|   version: string;
127|   cuts: { green: number; yellow: number; orange: number };
128|   /** Protein foods and dairy are green from this score (experimental, no source). */
129|   proteinGreenFrom: number;
130|   /** Sodium and saturated-fat caps (16-b); null = without them (only to list what they change). */
131|   nutrientCaps: NutrientCaps | null;
132| };
133| export const CRITERIA: Criteria = {
134|   version: 'semaforo-experimental-2026-12-07',
135|   cuts: { green: 35, yellow: 10, orange: -10 },
136|   proteinGreenFrom: 15,
137|   nutrientCaps: NUTRIENT_CAPS,
138| };
139| 
140| /** What is wrong with a criterion (empty = usable): numbers, and the general cuts in order. */
141| export function criteriaErrors(c: Criteria): string[] {
142|   const errors: string[] = [];
143|   const values = [c.cuts.green, c.cuts.yellow, c.cuts.orange, c.proteinGreenFrom];
144|   if (!values.every((v) => typeof v === 'number' && Number.isFinite(v))) errors.push('cuts_not_numbers');
145|   else if (!(c.cuts.green > c.cuts.yellow && c.cuts.yellow > c.cuts.orange)) errors.push('cuts_out_of_order');
146|   return errors;
147| }
148| 
149| /** Proposed values for the cut points, as the review workbook takes them (column E of «1. Reglas»). */
150| export type Proposals = Partial<Record<'green' | 'yellow' | 'orange' | 'proteinGreenFrom', unknown>>;
151| 
152| /**
153|  * The criterion with the proposals that are numbers (0 too); a blank or a text keeps the current value.
154|  * Same rule as the workbook's formula =IF(ISNUMBER(E3),E3,B3). The result may be out of order:
155|  * criteriaErrors says so and evaluateFood refuses it.
156|  */
157| export function withProposals(c: Criteria, p: Proposals): Criteria {
158|   const pick = (v: unknown, current: number) => (typeof v === 'number' && Number.isFinite(v) ? v : current);
159|   const next: Criteria = {
160|     version: c.version,
161|     cuts: { green: pick(p.green, c.cuts.green), yellow: pick(p.yellow, c.cuts.yellow), orange: pick(p.orange, c.cuts.orange) },
162|     proteinGreenFrom: pick(p.proteinGreenFrom, c.proteinGreenFrom),
163|     nutrientCaps: c.nutrientCaps,
164|   };
165|   const changed =
166|     next.cuts.green !== c.cuts.green || next.cuts.yellow !== c.cuts.yellow || next.cuts.orange !== c.cuts.orange || next.proteinGreenFrom !== c.proteinGreenFrom;
167|   return changed ? { ...next, version: `${c.version}+propuesta` } : next;
168| }
169| 
170| /**
171|  * Daily values (US FDA, 2016) of the Nutrient Rich Foods index (NRF9.3) without vitamin E: NRF8.3.
172|  * Sugars to limit = ADDED sugars (DV 50 g); see AddedSugar for how the range is kept.
173|  */
174| const ENCOURAGE = {
175|   protein: 50,
176|   fiber: 28,
177|   vitA: 900,
178|   vitC: 90,
179|   calcium: 1300,
180|   iron: 18,
181|   magnesium: 420,
182|   potassium: 4700,
183| } as const;
184| const LIMIT = { satFat: 20, sugar: 50, sodium: 2300 } as const;
185| 
186| /** Below this many kcal per 100 g (water, black coffee, diet drinks) there is no color. */
187| export const MIN_KCAL_FOR_LIGHT = 5;
188| 
189| /** Physical limits per 100 g: a value above them can't be right (wrong units or a typo). */
190| const MAX_PER_100G: Record<ScoreNutrient | 'carbs' | 'fat', number> = {
191|   protein: 100,
192|   carbs: 100,
193|   fat: 100,
194|   fiber: 100,
195|   sugar: 100,
196|   satFat: 100,
197|   sodium: 40_000, // table salt: about 38,800 mg
198|   potassium: 60_000,
199|   calcium: 40_000,
200|   iron: 1_000,
201|   magnesium: 30_000,
202|   vitC: 20_000,
203|   vitA: 50_000,
204| };
205| 
206| /** Every rule, in the order the engine can reach them (tests walk this list for ES/EN reason parity). */
207| export const RULE_IDS = [
208|   'invalidCriteria',
209|   'invalidData',
210|   'noGroup',
211|   'otherGroup',
212|   'lowEnergy',
213|   'alcohol',
214|   'missingNutrients',
215|   'addedSugarUnknown',
216|   'score',
217|   'proteinCut',
218|   'drinkCap',
219|   'processedCap',
220|   'treatCap',
221|   'sweetenedCap',
222|   'deepFriedCap',
223|   'sodiumCap',
224|   'satFatCap',
225| ] as const;
226| 
227| export type RuleId = (typeof RULE_IDS)[number];
228| 
229| export type EvaluationStatus = 'complete' | 'incomplete' | 'notApplicable' | 'invalid';
230| 
231| export type FoodDecision = {
232|   status: EvaluationStatus;
233|   /** Only when complete. */
234|   light: Light | null;
235|   /** NRF8.3 per 100 kcal when it is one number (the added sugar is known), else null. */
236|   score: number | null;
237|   /** [all its sugar added, none added]; equal ends when the added sugar is known. */
238|   scoreRange: [number, number] | null;
239|   /** The colors at both ends of the range (for the review, also when they differ). */
240|   lightRange: [Light, Light] | null;
241|   /** The rule that decided. */
242|   rule: RuleId;
243|   /** Nutrients the score needs and the data lacks (missing ≠ zero). */
244|   missing: ScoreNutrient[];
245|   /** Wrong values (for 'invalidData'). */
246|   problems: string[];
247|   version: string;
248| };
249| 
250| type NoColorRule = 'invalidCriteria' | 'invalidData' | 'noGroup' | 'otherGroup' | 'lowEnergy' | 'missingNutrients' | 'addedSugarUnknown';
251| type ColorRule = Exclude<RuleId, NoColorRule>;
252| 
253| /** Stable explanation keys and data; the UI supplies localized wording, not policy. */
254| export type FoodEvaluationReason =
255|   | { kind: 'color'; key: `light.rule.${ColorRule}` }
256|   | { kind: 'noColor'; key: `light.none.${NoColorRule}`; detailKey?: 'light.noGroupHint' }
257|   | { kind: 'missing'; key: 'light.none.missingNutrients'; detailKey: 'light.missing'; nutrients: readonly ScoreNutrient[] }
258|   | { kind: 'range'; key: 'light.none.addedSugarUnknown'; detailKey: 'light.sugarRange'; colors: readonly [Light, Light] };
259| 
260| export type FoodEvaluation = FoodDecision & { reason: FoodEvaluationReason };
261| 
262| type Food = { per100g: Nutrients; quality?: FoodQuality };
263| 
264| const RANK: Record<Light, number> = { green: 0, yellow: 1, orange: 2, red: 3 };
265| /** Never a better color than `cap`. */
266| const capAt = (l: Light, cap: Light): Light => (RANK[l] < RANK[cap] ? cap : l);
267| 
268| /** The values of the score, from the food's own values first, then its nutrient record. */
269| export function scoreValues(food: Food): Record<ScoreNutrient, number | undefined> {
270|   return scoreInputs(food.per100g, food.quality?.nutrients ?? {});
271| }
272| 
273| function scoreInputs(per100g: Nutrients, n: QualityNutrients): Record<ScoreNutrient, number | undefined> {
274|   return {
275|     protein: per100g.protein,
276|     fiber: per100g.fiber ?? n.fiber,
277|     vitA: n.vitA,
278|     vitC: n.vitC,
279|     calcium: n.calcium,
280|     iron: n.iron,
281|     magnesium: n.magnesium,
282|     potassium: n.potassium,
283|     satFat: n.satFat,
284|     sugar: per100g.sugar ?? n.sugar,
285|     sodium: per100g.sodium ?? n.sodium,
286|   };
287| }
288| 
289| /** Values that can't be right: negative, not numbers, above physical limits, or parts above their whole. */
290| function dataProblems(per100g: Nutrients, v: Record<ScoreNutrient, number | undefined>): string[] {
291|   const problems: string[] = [];
292|   const check = (key: ScoreNutrient | 'carbs' | 'fat' | 'kcal', value: unknown) => {
293|     if (value === undefined) return;
294|     if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) problems.push(`${key}_invalid`);
295|     else if (key !== 'kcal' && value > MAX_PER_100G[key]) problems.push(`${key}_too_high`);
296|   };
297|   check('kcal', per100g.kcal);
298|   check('carbs', per100g.carbs);
299|   check('fat', per100g.fat);
300|   for (const k of Object.keys(v) as ScoreNutrient[]) check(k, v[k]);
301|   if (per100g.kcal > 902) problems.push('kcal_too_high');
302|   const macros = (per100g.protein ?? 0) + (per100g.carbs ?? 0) + (per100g.fat ?? 0);
303|   if (Number.isFinite(macros) && macros > 101) problems.push('macros_over_100g');
304|   // A part can't weigh more than its whole (half a gram of rounding allowed): typical of mg given as g.
305|   if (v.satFat !== undefined && Number.isFinite(per100g.fat) && v.satFat > per100g.fat + 0.5) problems.push('satFat_over_fat');
306|   if (v.sugar !== undefined && Number.isFinite(per100g.carbs) && v.sugar > per100g.carbs + 0.5) problems.push('sugar_over_carbs');
307|   return problems;
308| }
309| 
310| /** NRF8.3 per 100 kcal with `added` grams of added sugar per 100 g. */
311| function nrf(per100g: Nutrients, v: Record<ScoreNutrient, number | undefined>, added: number): number {
312|   const per100kcal = 100 / per100g.kcal;
313|   let good = 0;
314|   for (const k of Object.keys(ENCOURAGE) as (keyof typeof ENCOURAGE)[]) good += Math.min(100, ((v[k]! * per100kcal) / ENCOURAGE[k]) * 100);
315|   const bad = ((v.satFat! * per100kcal) / LIMIT.satFat) * 100 + ((added * per100kcal) / LIMIT.sugar) * 100 + ((v.sodium! * per100kcal) / LIMIT.sodium) * 100;
316|   return Math.round((good - bad) * 10) / 10;
317| }
318| 
319| /** Color of one score, and the rule that set it. */
320| function colorOf(score: number, q: FoodQuality, c: Criteria, v: Pick<Record<ScoreNutrient, number | undefined>, 'sodium' | 'satFat'>): { light: Light; rule: RuleId } {
321|   let light: Light = score >= c.cuts.green ? 'green' : score >= c.cuts.yellow ? 'yellow' : score >= c.cuts.orange ? 'orange' : 'red';
322|   let rule: RuleId = 'score';
323|   if ((q.group === 'protein' || q.group === 'dairy') && light !== 'green' && score >= c.proteinGreenFrom) {
324|     light = 'green';
325|     rule = 'proteinCut';
326|   }
327|   const cap = (applies: boolean, id: RuleId, level: Light = 'orange') => {
328|     if (!applies) return;
329|     const capped = capAt(light, level);
330|     if (capped !== light) {
331|       light = capped;
332|       rule = id;
333|     }
334|   };
335|   // Group and format are separate: a liquid milk is dairy AND a drink. Precedence (explicit): the group
336|   // «drink» (coconut water, sodas, coffee with sugar…) and juices (fruit or vegetables, liquid) at most
337|   // orange; milk, plant drinks and broths are judged by their group.
338|   cap(q.group === 'drink' || (q.liquid === true && (q.group === 'fruit' || q.group === 'veg')), 'drinkCap');
339|   cap(q.group === 'processed', 'processedCap');
340|   cap(q.group === 'treat', 'treatCap');
341|   // Kept from the first version: roots, grains and cereals sweetened by their name (granola, frosted cereals).
342|   cap(q.group === 'starch' && q.sweetened === true, 'sweetenedCap');
343|   cap(q.preparation === 'deepFried', 'deepFriedCap');
344|   // 16-b: after the group caps, so a processed meat or a fried food keeps its own reason when both apply.
345|   const nutrientCap = (value: number | undefined, limits: NutrientCap | undefined, id: RuleId) => {
346|     if (value === undefined || !limits) return;
347|     cap(value > limits.orangeAbove, id, 'orange');
348|     cap(value > limits.notGreenAbove, id, 'yellow');
349|   };
350|   nutrientCap(v.sodium, c.nutrientCaps?.sodium, 'sodiumCap');
351|   nutrientCap(v.satFat, c.nutrientCaps?.satFat, 'satFatCap');
352|   return { light, rule };
353| }
354| 
355| /** The traffic light of a food, with the decision trace in the order documented above. */
356| function decideFood(food: Food, c: Criteria): FoodDecision {
357|   const base = { light: null, score: null, scoreRange: null, lightRange: null, missing: [] as ScoreNutrient[], problems: [] as string[], version: c.version };
358|   if (criteriaErrors(c).length > 0) return { ...base, status: 'invalid', rule: 'invalidCriteria', problems: criteriaErrors(c) };
359|   const q = food.quality;
360|   if (!q || !isFoodGroup(q.group)) return { ...base, status: 'notApplicable', rule: 'noGroup' };
361|   const v = scoreInputs(food.per100g, q.nutrients ?? {});
362|   const problems = dataProblems(food.per100g, v);
363|   if (problems.length > 0) return { ...base, status: 'invalid', rule: 'invalidData', problems };
364|   if (q.group === 'other') return { ...base, status: 'notApplicable', rule: 'otherGroup' };
365|   if (!(food.per100g.kcal >= MIN_KCAL_FOR_LIGHT)) return { ...base, status: 'notApplicable', rule: 'lowEnergy' };
366|   if (q.alcohol) return { ...base, status: 'complete', light: 'red', rule: 'alcohol' };
367| 
368|   const addedSugar = q.addedSugar ?? 'unknown';
369|   const needed = (Object.keys(NUTRIENT_UNITS) as ScoreNutrient[]).filter((k) => k !== 'sugar' || addedSugar !== 'none');
370|   const missing = needed.filter((k) => v[k] === undefined);
371|   if (missing.length > 0) return { ...base, status: 'incomplete', rule: 'missingNutrients', missing };
372| 
373|   const lo = nrf(food.per100g, v, addedSugar === 'none' ? 0 : v.sugar!);
374|   const hi = nrf(food.per100g, v, addedSugar === 'all' ? v.sugar! : 0);
375|   const atLo = colorOf(lo, q, c, v);
376|   const atHi = colorOf(hi, q, c, v);
377|   const scoreRange: [number, number] = [lo, hi];
378|   const lightRange: [Light, Light] = [atLo.light, atHi.light];
379|   if (atLo.light !== atHi.light) return { ...base, status: 'incomplete', rule: 'addedSugarUnknown', scoreRange, lightRange };
380|   // Same color at both ends: the rule is the special one if it acted at either end (it was needed there).
381|   const rule = atLo.rule !== 'score' ? atLo.rule : atHi.rule;
382|   return { ...base, status: 'complete', light: atLo.light, rule, score: lo === hi ? lo : null, scoreRange, lightRange };
383| }
384| 
385| /** The reason of a decision (exported for the ES/EN parity test). */
386| export function explainDecision(e: FoodDecision): FoodEvaluationReason {
387|   switch (e.rule) {
388|     case 'missingNutrients':
389|       return { kind: 'missing', key: 'light.none.missingNutrients', detailKey: 'light.missing', nutrients: e.missing };
390|     case 'addedSugarUnknown':
391|       return e.lightRange
392|         ? { kind: 'range', key: 'light.none.addedSugarUnknown', detailKey: 'light.sugarRange', colors: e.lightRange }
393|         : { kind: 'noColor', key: 'light.none.addedSugarUnknown' };
394|     case 'noGroup':
395|       return { kind: 'noColor', key: 'light.none.noGroup', detailKey: 'light.noGroupHint' };
396|     case 'invalidCriteria':
397|     case 'invalidData':
398|     case 'otherGroup':
399|     case 'lowEnergy':
400|       return { kind: 'noColor', key: `light.none.${e.rule}` };
401|     default:
402|       return { kind: 'color', key: `light.rule.${e.rule}` };
403|   }
404| }
405| 
406| /** One decision + its reproducible reason, for lists, detail, and review exports. */
407| export function evaluateFood(food: Food, c: Criteria = CRITERIA): FoodEvaluation {
408|   const decision = decideFood(food, c);
409|   return { ...decision, reason: explainDecision(decision) };
410| }
411| 
412| /** The color alone (null unless the evaluation is complete). */
413| export function foodLight(food: Food, c: Criteria = CRITERIA): Light | null {
414|   return evaluateFood(food, c).light;
415| }
416| 
417| /* ---------- Plato Come Feliz ---------- */
418| 
419| /**
420|  * The parts of the plate, in the order of the 2025–2030 US guidelines' pyramid. What is drunk (milk,
421|  * juices, drinks) isn't on the plate. Foods without a group (own foods, AI photos, recipes without
422|  * known ingredients) are «Sin clasificar»: drawn and counted, never guessed or left out.
423|  */
424| export const PLATE_PARTS = ['protein', 'vegFruit', 'starch', 'fat', 'mixed', 'other', 'unclassified'] as const;
425| export type PlatePart = (typeof PLATE_PARTS)[number];
426| 
427| export function platePart(group: FoodGroup): PlatePart | null {
428|   switch (group) {
429|     case 'protein':
430|     case 'processed':
431|     case 'dairy':
432|       return 'protein';
433|     case 'veg':
434|     case 'fruit':
435|       return 'vegFruit';
436|     case 'starch':
437|       return 'starch';
438|     case 'fat':
439|       return 'fat';
440|     case 'mixed':
441|       return 'mixed';
442|     case 'drink':
443|     case 'plantDrink':
444|       return null;
445|     default:
446|       return 'other';
447|   }
448| }
449| 
450| /** One logged food for the plate: its grams, its group (null = unknown) and whether it is drunk. */
451| export type PlateItem = { grams: number; group: FoodGroup | null; liquid?: boolean; recipe?: string };
452| 
453| export type Plate = {
454|   /** Grams of each part. */
455|   grams: Record<PlatePart, number>;
456|   /** Grams on the plate, «Sin clasificar» included (what is drunk is not). */
457|   total: number;
458|   /** Grams with a known part. */
459|   classified: number;
460|   /** Whole percentage of the plate's grams that is classified, rounded down (never overstated). */
461|   classifiedPct: number;
462|   /** True when every gram on the plate is classified: only then can the plate be judged as a whole. */
463|   complete: boolean;
464|   /** How many logged foods have no group, or recipes with an ingredient of unknown group: their grams are «Sin clasificar». */
465|   unknown: number;
466|   /** Grams left off the plate because they are drunk. */
467|   drunk: number;
468|   /** Recipes split into their ingredients (their names). */
469|   recipes: string[];
470|   /**
471|    * Computed on the classified grams only. With unclassified grams the screen says it can't tell
472|    * whether the meal is balanced and words the hint as a fact about the classified part.
473|    */
474|   hint: 'good' | 'addVeg' | 'addProtein' | 'addFat' | 'lessStarch' | 'mixed' | 'none';
475| };
476| 
477| /**
478|  * A recipe eaten as `grams` (of the finished dish), split among its ingredients by their raw weight.
479|  * Liquid ingredients (water, broth, milk…) are left out of the split: their weight is already in the
480|  * cooked dish (absorbed or evaporated), so counting it again would count it twice. If every
481|  * ingredient is a liquid, the dish is drunk. An approximation, labelled as such on screen: raw weights,
482|  * no yield factor per ingredient. The cooked weight changes the grams of a serving, not the split.
483|  */
484| export function recipePlateItems(grams: number, recipe: { name: string; items: readonly { grams: number; group: FoodGroup | null; liquid?: boolean }[] }): PlateItem[] {
485|   const solid = recipe.items.filter((i) => i.grams > 0 && !i.liquid);
486|   const raw = solid.reduce((s, i) => s + i.grams, 0);
487|   if (!(grams > 0)) return [];
488|   if (raw <= 0) return [{ grams, group: null, liquid: recipe.items.length > 0 && recipe.items.every((i) => i.liquid), recipe: recipe.name }];
489|   return solid.map((i) => ({ grams: (grams * i.grams) / raw, group: i.group, recipe: recipe.name }));
490| }
491| 
492| /**
493|  * What the plate card says (i18n keys), from the plate alone: a verdict only when every gram is
494|  * classified; otherwise that balance can't be told, and a fact about the classified part.
495|  */
496| export function plateMessage(plate: Plate): string[] {
497|   if (plate.complete) return [`plate.hint.${plate.hint}`];
498|   if (plate.hint === 'none') return ['plate.partial.none'];
499|   return ['plate.partial.lead', `plate.partial.${plate.hint}`];
500| }
501| 
502| /**
503|  * The plate of a meal by the weight of each part: only the grams logged, not their calories nor the
504|  * room they take on a plate. Foods without a group go to «Sin clasificar» and stay in the total. No
505|  * plate when nothing is on it (nothing logged, or only drinks). The hint describes the classified part
506|  * without judging it: protein, vegetables and a fat, roots and grains in a small portion (Come Feliz's
507|  * own guide, not an official recommendation; the fat was added by the owner on 5 October 2026).
508|  */
509| export function plateOf(items: readonly PlateItem[]): Plate | null {
510|   const grams = Object.fromEntries(PLATE_PARTS.map((p) => [p, 0])) as Record<PlatePart, number>;
511|   let unknown = 0;
512|   let drunk = 0;
513|   const recipes = new Set<string>();
514|   // A recipe with ingredients of unknown group counts once, as one logged food.
515|   const recipesWithUnknown = new Set<string>();
516|   for (const i of items) {
517|     if (!(i.grams > 0)) continue;
518|     if (i.recipe) recipes.add(i.recipe);
519|     if (i.liquid) {
520|       drunk += i.grams;
521|       continue;
522|     }
523|     if (!i.group) {
524|       if (i.recipe) recipesWithUnknown.add(i.recipe);
525|       else unknown++;
526|       grams.unclassified += i.grams;
527|       continue;
528|     }
529|     const part = platePart(i.group);
530|     if (part) grams[part] += i.grams;
531|     else drunk += i.grams;
532|   }
533|   unknown += recipesWithUnknown.size;
534|   const classified = PLATE_PARTS.reduce((s, p) => s + (p === 'unclassified' ? 0 : grams[p]), 0);
535|   const total = classified + grams.unclassified;
536|   if (total <= 0) return null;
537|   let hint: Plate['hint'] = 'good';
538|   if (classified <= 0) hint = 'none';
539|   else if (grams.mixed >= classified / 2) hint = 'mixed';
540|   else if (grams.vegFruit === 0) hint = 'addVeg';
541|   else if (grams.protein === 0) hint = 'addProtein';
542|   else if (grams.fat === 0) hint = 'addFat';
543|   else if (grams.starch > grams.protein && grams.starch > grams.vegFruit) hint = 'lessStarch';
544|   const complete = grams.unclassified === 0;
545|   return {
546|     grams,
547|     total,
548|     classified,
549|     classifiedPct: complete ? 100 : Math.floor((classified / total) * 100),
550|     complete,
551|     unknown,
552|     drunk,
553|     recipes: [...recipes],
554|     hint,
555|   };
556| }
```

### FILE: src/lib/foodRowLayout.ts (commit 9770723f)
```ts
 1| /**
 2|  * Food list rows (search, recent, favorites): [art | name + details | kcal › ]. With enlarged text on a narrow window the
 3|  * calories column takes so much room that the name is left one word per line and cut off («Arroz / blanco / (con …», audit of
 4|  * 29 Nov 2026, 320 dp, «Muy grande»). From that point the calories go under the details, and the name gets the whole column.
 5|  * Pure so it can be tested without rendering.
 6|  */
 7| 
 8| /** Windows narrower than this (dp) cannot hold the calories beside the name with enlarged text. */
 9| export const FOOD_ROW_NARROW_WIDTH = 400;
10| /** Text scale (the app's size times the phone's) above which the calories no longer fit beside the name. */
11| export const FOOD_ROW_STACK_SCALE = 1.15;
12| 
13| /** True when the calories of a food row must go under its name instead of beside it. */
14| export function shouldStackFoodKcal(width: number, textScale: number): boolean {
15|   const w = Number.isFinite(width) ? width : Infinity;
16|   const k = Number.isFinite(textScale) ? textScale : 1;
17|   return w < FOOD_ROW_NARROW_WIDTH && k > FOOD_ROW_STACK_SCALE;
18| }
```

### FILE: src/lib/foods.ts (commit 9770723f)
```ts
  1| import { LOCAL_FOODS } from '../data/foods-latam';
  2| import { getCachedFood, getCustomFood, getRecipe, listFavoriteKeys, type CustomFood, type Recipe } from '../db/repo';
  3| import { genericDb, getGenericFood } from './genericFoods';
  4| import { per100gFromTotals, sumTotals } from './nutrition';
  5| import { localFoodToItem } from './search';
  6| import type { FoodItem, Locale, LogEntry, MacroTotals } from './types';
  7| 
  8| const localById = new Map(LOCAL_FOODS.map((f) => [f.id, f]));
  9| 
 10| /** In-memory cache for foods that came from the network during this session. */
 11| const sessionFoods = new Map<string, FoodItem>();
 12| /** Foods rebuilt from diary entries (Recents): used only when nothing better is found. */
 13| const entryFoods = new Map<string, FoodItem>();
 14| 
 15| export function rememberFood(item: FoodItem) {
 16|   (item.fromEntry ? entryFoods : sessionFoods).set(item.key, item);
 17| }
 18| 
 19| export function customFoodToItem(food: CustomFood): FoodItem {
 20|   return {
 21|     key: `custom:${food.id}`,
 22|     source: 'custom',
 23|     name: food.name,
 24|     brand: food.brand ?? undefined,
 25|     barcode: food.barcode ?? undefined,
 26|     per100g: per100gFromTotals(food, food.servingGrams),
 27|     servings: [
 28|       { label: food.servingLabel, grams: food.servingGrams },
 29|       ...(food.servingGrams !== 100 ? [{ label: '100 g', grams: 100 }] : []),
 30|     ],
 31|   };
 32| }
 33| 
 34| export function recipeTotalGrams(recipe: Pick<Recipe, 'items'>): number {
 35|   return recipe.items.reduce((sum, i) => sum + i.grams, 0);
 36| }
 37| 
 38| /**
 39|  * Weight of the dish as eaten: the final cooked weight when the user weighed it (water evaporated
 40|  * or absorbed changes it), otherwise the sum of the raw ingredients. Nothing is inferred (oil left in
 41|  * the pan, bones, drained water): only what the user weighed.
 42|  */
 43| export function recipeYieldGrams(recipe: Pick<Recipe, 'items' | 'cookedGrams'>): number {
 44|   return recipe.cookedGrams && recipe.cookedGrams > 0 ? recipe.cookedGrams : recipeTotalGrams(recipe);
 45| }
 46| 
 47| /** Grams and nutrients of one serving. Any number of servings above 0 (e.g. 0.5 or 2.5) works. */
 48| export function recipePerServing(recipe: Pick<Recipe, 'items' | 'cookedGrams' | 'servings'>): MacroTotals & { grams: number } {
 49|   const servings = recipe.servings > 0 ? recipe.servings : 1;
 50|   const totals = sumTotals(recipe.items);
 51|   return {
 52|     grams: recipeYieldGrams(recipe) / servings,
 53|     kcal: totals.kcal / servings,
 54|     protein: totals.protein / servings,
 55|     carbs: totals.carbs / servings,
 56|     fat: totals.fat / servings,
 57|   };
 58| }
 59| 
 60| export function recipeToItem(recipe: Recipe, servingLabel: string): FoodItem {
 61|   return {
 62|     key: `recipe:${recipe.id}`,
 63|     source: 'recipe',
 64|     name: recipe.name,
 65|     // Total nutrients of the ingredients spread over the weight of the finished dish.
 66|     per100g: per100gFromTotals(sumTotals(recipe.items), recipeYieldGrams(recipe)),
 67|     servings: [
 68|       { label: servingLabel, grams: Math.round(recipePerServing(recipe).grams * 10) / 10 },
 69|       { label: '100 g', grams: 100 },
 70|     ],
 71|   };
 72| }
 73| 
 74| /**
 75|  * A food rebuilt from a past diary entry (works for any source, e.g. AI estimates), with the fiber,
 76|  * sugars and sodium the entry has (an absent one stays absent). Marked `fromEntry`: it never replaces
 77|  * the cached product it came from.
 78|  */
 79| export function entryToItem(entry: LogEntry): FoodItem {
 80|   const source = (entry.foodKey.split(':')[0] || 'quick') as FoodItem['source'];
 81|   const perServing = entry.quantity > 0 ? entry.grams / entry.quantity : entry.grams;
 82|   const per100 = (v: number | null | undefined) => (v === null || v === undefined || !Number.isFinite(v) || entry.grams <= 0 ? undefined : (v * 100) / entry.grams);
 83|   const micros = { fiber: per100(entry.fiber), sugar: per100(entry.sugar), sodium: per100(entry.sodium) };
 84|   return {
 85|     key: entry.foodKey,
 86|     source,
 87|     name: entry.name,
 88|     brand: entry.brand ?? undefined,
 89|     fromEntry: true,
 90|     per100g: {
 91|       ...per100gFromTotals(entry, entry.grams),
 92|       ...(micros.fiber !== undefined ? { fiber: micros.fiber } : {}),
 93|       ...(micros.sugar !== undefined ? { sugar: micros.sugar } : {}),
 94|       ...(micros.sodium !== undefined ? { sodium: micros.sodium } : {}),
 95|     },
 96|     servings: [
 97|       { label: entry.servingLabel, grams: Math.round(perServing * 10) / 10 },
 98|       ...(Math.round(perServing) !== 100 ? [{ label: '100 g', grams: 100 }] : []),
 99|     ],
100|   };
101| }
102| 
103| /** Finds a food by key. Returns null if it no longer exists (e.g. a deleted recipe). */
104| export async function resolveFood(key: string, locale: Locale, servingLabel: string): Promise<FoodItem | null> {
105|   const [source, ...rest] = key.split(':');
106|   const id = rest.join(':');
107|   switch (source) {
108|     case 'local': {
109|       const food = localById.get(id);
110|       return food ? localFoodToItem(food, locale) : null;
111|     }
112|     case 'custom': {
113|       const food = await getCustomFood(Number(id));
114|       return food ? customFoodToItem(food) : null;
115|     }
116|     case 'recipe': {
117|       const recipe = await getRecipe(Number(id));
118|       return recipe ? recipeToItem(recipe, servingLabel) : null;
119|     }
120|     case 'gen':
121|       return getGenericFood(await genericDb(), id, locale);
122|     default:
123|       // The product as downloaded or cached first; a copy rebuilt from an entry only if there is none.
124|       return sessionFoods.get(key) ?? (await getCachedFood(key)) ?? entryFoods.get(key) ?? null;
125|   }
126| }
127| 
128| export async function listFavoriteFoods(locale: Locale, servingLabel: string): Promise<FoodItem[]> {
129|   const keys = await listFavoriteKeys();
130|   const items = await Promise.all(keys.map((k) => resolveFood(k, locale, servingLabel)));
131|   return items.filter((i): i is FoodItem => i !== null);
132| }
```

### FILE: src/lib/genericFoods.ts (commit 66d9cc8f)
```ts
  1| import { Platform } from 'react-native';
  2| 
  3| import { DEFAULT_PORTIONS } from '../data/defaultPortions';
  4| import { matchScore, normalizeText, singular } from './search';
  5| import type { FoodItem, Locale } from './types';
  6| import { isFoodGroup, type AddedSugar, type FoodQuality, type Preparation, type QualityNutrients } from './foodQuality';
  7| 
  8| /*
  9|  * 13.5 k generic foods from USDA FoodData Central (public domain), with Spanish and English names,
 10|  * Dominican/Latin synonyms and household portions. They ship inside the app as a read-only SQLite
 11|  * file (assets/data/generic-foods.db, built by scripts/build-generic-foods.js), so they work offline
 12|  * anywhere in the world. Keys: 'gen:<id>', e.g. 'gen:US173735'.
 13|  */
 14| 
 15| /** Bump when assets/data/generic-foods.db changes, so installed apps copy the new file. */
 16| /** 2: food group and nutrients for the traffic light (October 2026). */
 17| /** 3: preparation, added-sugar basis, plant drinks and data set (review of 3 October 2026). */
 18| /** 4: data package v2.1: verified values of popular foods, preferred records, FTS5 search (6 November 2026). */
 19| /** 5: no USDA sugar on foods with UK/AU/BR values; no portions that round to 0 g (7 November 2026). */
 20| export const GENERIC_DB_VERSION = 5;
 21| const DB_NAME = `generic-foods-${GENERIC_DB_VERSION}.db`;
 22| 
 23| /** The subset of expo-sqlite's database used here (also met by node:sqlite in tests). */
 24| export type Queryable = {
 25|   getAllAsync<T>(sql: string, ...params: (string | number)[]): Promise<T[]>;
 26| };
 27| 
 28| export type FoodRow = {
 29|   id: string;
 30|   name_es: string;
 31|   name_en: string;
 32|   kcal: number;
 33|   protein: number;
 34|   carbs: number;
 35|   fat: number;
 36|   fiber: number | null;
 37|   sugar: number | null;
 38|   sodium: number | null;
 39|   popular: number;
 40|   preferred: number;
 41|   ref: string | null;
 42|   grp: string | null;
 43|   prep: string | null;
 44|   added_sugar: string | null;
 45|   flags: string | null;
 46|   data_set: string | null;
 47|   sat_fat: number | null;
 48|   vit_a: number | null;
 49|   vit_c: number | null;
 50|   calcium: number | null;
 51|   iron: number | null;
 52|   magnesium: number | null;
 53|   potassium: number | null;
 54| };
 55| type PortionRow = { food_id: string; label_es: string; label_en: string; grams: number };
 56| 
 57| let opening: Promise<Queryable> | null = null;
 58| 
 59| /**
 60|  * Folder of the copy: the phone's cache, which neither iCloud nor Google back up. Apple asks that data
 61|  * the app can re-create stays out of backups, and the 7 MB would count against the 25 MB that Google
 62|  * keeps per app. If the phone clears its cache, the next use copies the file again. Undefined on the
 63|  * web (expo-sqlite's own folder).
 64|  */
 65| export function genericDbDirectory(platform: string = Platform.OS, cacheUri?: string): string | undefined {
 66|   if (platform === 'web') return undefined;
 67|   /* eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded on first use only */
 68|   const uri = cacheUri ?? (require('expo-file-system') as typeof import('expo-file-system')).Paths.cache.uri;
 69|   return `${decodeURIComponent(uri.replace(/^file:\/\//, '')).replace(/\/+$/, '')}/SQLite`;
 70| }
 71| 
 72| /** Copies the bundled file on first use (once per version) and opens it. */
 73| export function genericDb(): Promise<Queryable> {
 74|   opening ??= (async () => {
 75|     /* eslint-disable @typescript-eslint/no-require-imports -- loaded on first use only (keeps tests and startup light) */
 76|     const SQLite = require('expo-sqlite') as typeof import('expo-sqlite');
 77|     const asset = require('../../assets/data/generic-foods.db') as number;
 78|     /* eslint-enable @typescript-eslint/no-require-imports */
 79|     const dir = genericDbDirectory();
 80|     await SQLite.importDatabaseFromAssetAsync(DB_NAME, { assetId: asset }, dir);
 81|     let db = await SQLite.openDatabaseAsync(DB_NAME, undefined, dir);
 82|     // The copy is not atomic on Android: a full disk or a killed app can leave half a file that would be
 83|     // kept forever. If it doesn't read like this version's list, it is copied again over itself.
 84|     if (!(await isComplete(db))) {
 85|       await db.closeAsync().catch(() => {});
 86|       await SQLite.importDatabaseFromAssetAsync(DB_NAME, { assetId: asset, forceOverwrite: true }, dir);
 87|       db = await SQLite.openDatabaseAsync(DB_NAME, undefined, dir);
 88|       if (!(await isComplete(db))) throw new Error('generic_db_incomplete');
 89|     }
 90|     // Only now, with a good copy, the copies of earlier versions go (6–7 MB each), and on the phone
 91|     // also the ones in expo-sqlite's own folder (before 3 October 2026), which went into backups.
 92|     for (let v = 1; v <= GENERIC_DB_VERSION; v++) {
 93|       const name = `generic-foods-${v}.db`;
 94|       if (v < GENERIC_DB_VERSION) await SQLite.deleteDatabaseAsync(name, dir).catch(() => {});
 95|       if (dir) await SQLite.deleteDatabaseAsync(name).catch(() => {});
 96|     }
 97|     return db;
 98|   })().catch((error) => {
 99|     opening = null;
100|     throw error;
101|   });
102|   return opening;
103| }
104| 
105| /** Number of foods of the bundled list (its `meta` table says the same). */
106| export const GENERIC_FOOD_COUNT = 13552;
107| 
108| /** Whether an opened copy is this version's whole list: its meta count, its last columns and its rows. */
109| export async function isComplete(db: Queryable): Promise<boolean> {
110|   try {
111|     const meta = await db.getAllAsync<{ value: string }>("SELECT value FROM meta WHERE key = 'foods'");
112|     // Fails on an older or broken copy without this version's columns.
113|     await db.getAllAsync('SELECT prep, added_sugar, data_set, preferred, ref FROM foods LIMIT 1');
114|     const rows = await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM foods');
115|     return meta[0]?.value === String(GENERIC_FOOD_COUNT) && rows[0]?.n === GENERIC_FOOD_COUNT;
116|   } catch {
117|     return false;
118|   }
119| }
120| 
121| const optional = (v: number | null) => (v === null || v === undefined ? undefined : v);
122| 
123| const FOOD_COLUMNS =
124|   'id, name_es, name_en, kcal, protein, carbs, fat, fiber, sugar, sodium, popular, preferred, ref, grp, prep, added_sugar, flags, data_set, sat_fat, vit_a, vit_c, calcium, iron, magnesium, potassium';
125| const FOOD_COLUMNS_F = FOOD_COLUMNS.split(', ').map((c) => `f.${c}`).join(', ');
126| 
127| const isPreparation = (v: unknown): v is Preparation => v === 'deepFried' || v === 'fried' || v === 'noAddedFat';
128| const isAddedSugar = (v: unknown): v is AddedSugar => v === 'none' || v === 'all' || v === 'unknown';
129| 
130| /** Group, preparation, added-sugar basis, flags and nutrients for the traffic light (src/lib/foodQuality.ts). */
131| export function qualityOf(row: FoodRow): FoodQuality | undefined {
132|   if (!isFoodGroup(row.grp)) return undefined;
133|   const flags = new Set((row.flags ?? '').split(','));
134|   const nutrients: QualityNutrients = {};
135|   const put = (k: keyof QualityNutrients, v: number | null) => {
136|     if (v !== null && v !== undefined) nutrients[k] = v;
137|   };
138|   put('satFat', row.sat_fat);
139|   put('vitA', row.vit_a);
140|   put('vitC', row.vit_c);
141|   put('calcium', row.calcium);
142|   put('iron', row.iron);
143|   put('magnesium', row.magnesium);
144|   put('potassium', row.potassium);
145|   return {
146|     group: row.grp,
147|     ...(isPreparation(row.prep) ? { preparation: row.prep } : {}),
148|     addedSugar: isAddedSugar(row.added_sugar) ? row.added_sugar : 'unknown',
149|     ...(flags.has('liquid') ? { liquid: true } : {}),
150|     ...(flags.has('solidFat') ? { solidFat: true } : {}),
151|     ...(flags.has('sweetened') ? { sweetened: true } : {}),
152|     ...(flags.has('alcohol') ? { alcohol: true } : {}),
153|     nutrients,
154|   };
155| }
156| 
157| /**
158|  * Sugar is part of the carbohydrates: a food listing more sugar than carbs (sources mixed, or a data error, as in
159|  * 83 USDA records of v5) shows its sugar as «not available» instead of an impossible number. 0.5 g of tolerance for
160|  * rounding.
161|  */
162| export function plausibleSugar(sugar: number | null, carbs: number): number | undefined {
163|   const s = optional(sugar);
164|   if (s === undefined) return undefined;
165|   return s > carbs + 0.5 ? undefined : s;
166| }
167| 
168| /**
169|  * Point 78: the portions in the order the food screen offers them. The first one is what it opens with, so a food listed in
170|  * DEFAULT_PORTIONS gets that stored portion first; the rest keep the database order. An override that no longer matches a
171|  * stored portion changes nothing.
172|  */
173| export function orderPortions<T extends Pick<PortionRow, 'label_en' | 'grams'>>(foodId: string, portions: readonly T[]): T[] {
174|   const want = DEFAULT_PORTIONS[foodId];
175|   const i = want ? portions.findIndex((p) => p.label_en === want.labelEn && Math.abs(p.grams - want.grams) < 0.01) : -1;
176|   return i <= 0 ? portions.slice() : [portions[i]!, ...portions.slice(0, i), ...portions.slice(i + 1)];
177| }
178| 
179| function toItem(row: FoodRow, portionRows: PortionRow[], locale: Locale): FoodItem {
180|   const portions = orderPortions(row.id, portionRows);
181|   const sugar = plausibleSugar(row.sugar, row.carbs);
182|   return {
183|     key: `gen:${row.id}`,
184|     source: 'generic',
185|     name: locale === 'en' ? row.name_en : row.name_es,
186|     per100g: {
187|       kcal: row.kcal,
188|       protein: row.protein,
189|       carbs: row.carbs,
190|       fat: row.fat,
191|       ...(optional(row.fiber) !== undefined ? { fiber: row.fiber! } : {}),
192|       ...(sugar !== undefined ? { sugar } : {}),
193|       ...(optional(row.sodium) !== undefined ? { sodium: row.sodium! } : {}),
194|     },
195|     servings: [
196|       ...portions.map((p) => ({ label: locale === 'en' ? p.label_en : p.label_es, grams: p.grams })),
197|       // Foods without a USDA portion already have «100 g» (weight conversion) from the data package.
198|       ...(portions.some((p) => p.label_es === '100 g') ? [] : [{ label: '100 g', grams: 100 }]),
199|     ],
200|     // The table the value comes from: USDA, or CoFID / AFCD / TACO for some verified popular foods.
201|     reference: row.ref ?? undefined,
202|     quality: qualityOf(row),
203|   };
204| }
205| 
206| async function portionsFor(db: Queryable, ids: string[]): Promise<Map<string, PortionRow[]>> {
207|   const map = new Map<string, PortionRow[]>();
208|   if (ids.length === 0) return map;
209|   const rows = await db.getAllAsync<PortionRow>(
210|     `SELECT food_id, label_es, label_en, grams FROM portions WHERE food_id IN (${ids.map(() => '?').join(',')}) ORDER BY rowid`,
211|     ...ids,
212|   );
213|   for (const r of rows) map.set(r.food_id, [...(map.get(r.food_id) ?? []), r]);
214|   return map;
215| }
216| 
217| /**
218|  * Generic foods for a search, best first: every word must start a word of the name (in either
219|  * language) or a synonym. Only preferred records (one per name); foods popular in the Dominican
220|  * Republic and Latin America first, then the FTS5 relevance (the data package's own rule).
221|  */
222| export async function searchGenericFoods(
223|   db: Queryable,
224|   query: string,
225|   locale: Locale,
226|   limit = 25,
227|   fts = Platform.OS !== 'web',
228| ): Promise<FoodItem[]> {
229|   const words = normalizeText(query)
230|     .split(' ')
231|     .filter((w) => w.length >= 2)
232|     .map(singular)
233|     .slice(0, 6);
234|   if (words.length === 0) return [];
235|   if (fts) {
236|     // normalizeText leaves only letters, digits and spaces, so quoting each word is a safe FTS5 query.
237|     const rows = await db.getAllAsync<FoodRow>(
238|       `SELECT ${FOOD_COLUMNS_F} FROM buscar JOIN foods f ON f.id = buscar.id
239|        WHERE buscar MATCH ? AND f.preferred = 1
240|        ORDER BY f.popular DESC, rank LIMIT ?`,
241|       words.map((w) => `"${w}"*`).join(' '),
242|       limit,
243|     );
244|     const portions = await portionsFor(db, rows.map((r) => r.id));
245|     return rows.map((row) => toItem(row, portions.get(row.id) ?? [], locale));
246|   }
247|   // shortcut: expo-sqlite's web build has no FTS5, so the web keeps the LIKE search; drop it if it ever ships FTS5.
248|   const rows = await db.getAllAsync<FoodRow>(
249|     `SELECT ${FOOD_COLUMNS} FROM foods
250|      WHERE ${words.map(() => 'search LIKE ?').join(' AND ')} AND preferred = 1
251|      ORDER BY popular DESC, length(name_es) LIMIT 300`,
252|     ...words.map((w) => `%${w}%`),
253|   );
254|   const other: Locale = locale === 'es' ? 'en' : 'es';
255|   const ranked = rows
256|     .map((row) => {
257|       const name = locale === 'en' ? row.name_en : row.name_es;
258|       const otherName = other === 'en' ? row.name_en : row.name_es;
259|       const score = Math.max(matchScore(query, name) * 1.2, matchScore(query, otherName), 1);
260|       return { row, score };
261|     })
262|     // Popular foods first, as the phone's full-text search does (ORDER BY popular DESC, rank); then by match.
263|     .sort((a, b) => (b.row.popular ? 1 : 0) - (a.row.popular ? 1 : 0) || b.score - a.score)
264|     .slice(0, limit)
265|     .map((r) => r.row);
266|   const portions = await portionsFor(db, ranked.map((r) => r.id));
267|   return ranked.map((row) => toItem(row, portions.get(row.id) ?? [], locale));
268| }
269| 
270| /** One generic food by id ('US173735'), or null if it isn't in the bundled list. */
271| /** Generic results minus the names already shown above them (the built-in list's "Yuca frita" wins). */
272| export function withoutShownNames(generic: FoodItem[], shown: FoodItem[]): FoodItem[] {
273|   const names = new Set(shown.map((item) => normalizeText(item.name)));
274|   return generic.filter((item) => !names.has(normalizeText(item.name)));
275| }
276| 
277| export async function getGenericFood(db: Queryable, id: string, locale: Locale): Promise<FoodItem | null> {
278|   const [row] = await db.getAllAsync<FoodRow>(
279|     `SELECT ${FOOD_COLUMNS} FROM foods WHERE id = ?`,
280|     id,
281|   );
282|   if (!row) return null;
283|   const portions = await portionsFor(db, [id]);
284|   return toItem(row, portions.get(id) ?? [], locale);
285| }
```

### FILE: src/lib/hideNumbers.ts (commit 9770723f)
```ts
 1| /**
 2|  * «Ocultar calorías y números» (setting `hideNumbers`): the energy and macronutrient figures that are
 3|  * left out wherever the app only shows them (Hoy, Progreso, food lists, meals, comparisons). Screens
 4|  * where the person types numbers themselves (goals, own foods) keep them.
 5|  */
 6| export const HIDDEN_NUTRIENT_KEYS = ['kcal', 'protein', 'carbs', 'fat'] as const;
 7| 
 8| /** Whether a nutrient row (`kcal`, `protein`, `carbs`, `fat`, `fiber`...) is left out when numbers are hidden. */
 9| export function isHiddenNutrient(key: string, hideNumbers: boolean): boolean {
10|   return hideNumbers && (HIDDEN_NUTRIENT_KEYS as readonly string[]).includes(key);
11| }
12| 
13| /** Rows of a comparison table that stay visible. */
14| export function visibleNutrientRows<T extends { key: string }>(rows: readonly T[], hideNumbers: boolean): T[] {
15|   return rows.filter((r) => !isHiddenNutrient(r.key, hideNumbers));
16| }
```

### FILE: src/lib/macrosEstimator.ts (commit 6bc59776)
```ts
 1| import { calculateGoals } from './nutrition';
 2| import type { ActivityLevel, GoalType, Goals, Profile } from './types';
 3| import { calculatedGoalsProblem, sanitizeProfile, type GoalField } from './validate';
 4| 
 5| export type MacrosEstimateDraft = {
 6|   weightKg: number;
 7|   activity: ActivityLevel;
 8|   goal: GoalType;
 9| };
10| 
11| export type MacrosEstimateResult =
12|   | { ok: true; profile: Profile; goals: Goals }
13|   | { ok: false; reason: 'invalid_profile' }
14|   | { ok: false; reason: 'goal_out_of_range'; field: GoalField };
15| 
16| /**
17|  * Thin bridge for the Simple UI. It deliberately delegates all calculation and validation to the
18|  * existing, reviewed app code instead of copying any formula into the component.
19|  */
20| export function estimateMacros(baseProfile: Profile, draft: MacrosEstimateDraft, now = new Date()): MacrosEstimateResult {
21|   const candidate: Profile = {
22|     ...baseProfile,
23|     weightKg: draft.weightKg,
24|     activity: draft.activity,
25|     goal: draft.goal,
26|     // Maintenance has no weekly change. Lose/gain retains the locally saved reviewed rate.
27|     weeklyRateKg: draft.goal === 'maintain' ? 0 : baseProfile.weeklyRateKg,
28|   };
29|   const profile = sanitizeProfile(candidate, now);
30|   if (!profile) return { ok: false, reason: 'invalid_profile' };
31|   const problem = calculatedGoalsProblem(profile, now);
32|   if (problem) return { ok: false, reason: 'goal_out_of_range', field: problem };
33|   return { ok: true, profile, goals: calculateGoals(profile, now) };
34| }
```

### FILE: src/lib/mealIcons.ts (commit 9770723f)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| import type { MealType } from './types';
 4| 
 5| /** The food objects Marcos approved on 29 Nov 2026 (assets/icons/comidas/sha256.json). Decorative: the word names the meal. */
 6| export const MEAL_ART: Record<MealType, ImageSourcePropType> = {
 7|   breakfast: require('../../assets/icons/comidas/comida-desayuno.png') as ImageSourcePropType,
 8|   lunch: require('../../assets/icons/comidas/comida-almuerzo.png') as ImageSourcePropType,
 9|   dinner: require('../../assets/icons/comidas/comida-cena.png') as ImageSourcePropType,
10|   snack: require('../../assets/icons/comidas/comida-meriendas.png') as ImageSourcePropType,
11| };
12| 
13| export const MANUAL_ART = require('../../assets/icons/comidas/registrar-manual.png') as ImageSourcePropType;
```

### FILE: src/lib/mealSlots.ts (commit 58b0572b)
```ts
 1| import type { MealType } from './types';
 2| 
 3| /**
 4|  * Point 81: the meal «¿Qué como ahora?» suggests for, by the clock (local time, minutes included):
 5|  * breakfast 5:00–10:30, lunch 11:30–15:00, dinner 18:00–21:30, both ends included; any other time is
 6|  * a snack (mid-morning, afternoon, late night). Separate from suggestedMeal (src/lib/meals.ts), which
 7|  * picks the meal to log to and has wider hours.
 8|  */
 9| const SLOTS: readonly { meal: MealType; from: number; to: number }[] = [
10|   { meal: 'breakfast', from: 5 * 60, to: 10 * 60 + 30 },
11|   { meal: 'lunch', from: 11 * 60 + 30, to: 15 * 60 },
12|   { meal: 'dinner', from: 18 * 60, to: 21 * 60 + 30 },
13| ];
14| 
15| export function mealSlotAt(now: Date = new Date()): MealType {
16|   const minutes = now.getHours() * 60 + now.getMinutes();
17|   return SLOTS.find((s) => minutes >= s.from && minutes <= s.to)?.meal ?? 'snack';
18| }
```

### FILE: src/lib/meals.ts (commit 9770723f)
```ts
 1| import type { MealType } from './types';
 2| 
 3| /** Meal that most likely fits the current time of day. */
 4| export function suggestedMeal(now = new Date()): MealType {
 5|   const h = now.getHours();
 6|   if (h < 11) return 'breakfast';
 7|   if (h < 15) return 'lunch';
 8|   if (h >= 18 && h < 22) return 'dinner';
 9|   return 'snack';
10| }
11| 
12| export function isMealType(value: unknown): value is MealType {
13|   return value === 'breakfast' || value === 'lunch' || value === 'dinner' || value === 'snack';
14| }
```

### FILE: src/lib/menuShare.ts (commit 9770723f)
```ts
 1| import type { LogEntry } from './types';
 2| 
 3| /*
 4|  * «Mandar el menú a quien cocina» (improvement 2 of the 20 for calories and macros): a meal as plain text for a
 5|  * WhatsApp chat of the person's choice. Foods and portions only: no calories or macros, nothing about the body.
 6|  */
 7| 
 8| export const MENU_MAX_CHARS = 1500;
 9| 
10| export function menuText(title: string, entries: readonly Pick<LogEntry, 'name' | 'servingLabel' | 'quantity'>[], quantityLabel: (q: number, serving: string) => string): string {
11|   const lines = entries.map((e) => `• ${e.name}${e.quantity === 1 ? ` (${e.servingLabel})` : ` (${quantityLabel(e.quantity, e.servingLabel)})`}`);
12|   return [title, ...lines].join('\n').slice(0, MENU_MAX_CHARS);
13| }
14| 
15| /** WhatsApp link with the text ready; the person picks who gets it. */
16| export const whatsappShareUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
```

### FILE: src/lib/nutrition.ts (commit ae622e38)
```ts
  1| import { percentsTo100 } from './format';
  2| import type { ActivityLevel, FoodItem, Goals, MacroStyle, MacroTotals, Nutrients, Profile } from './types';
  3| 
  4| export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  5|   sedentary: 1.2,
  6|   light: 1.375,
  7|   moderate: 1.55,
  8|   active: 1.725,
  9|   very_active: 1.9,
 10| };
 11| 
 12| /** kcal in 1 kg of body weight change (commonly used approximation). */
 13| export const KCAL_PER_KG = 7700;
 14| 
 15| /**
 16|  * Lowest daily target the app will suggest when losing weight. A conservative floor for the
 17|  * calculation, not a medical threshold: people with specific needs should follow a professional.
 18|  */
 19| export const MIN_KCAL = { male: 1500, female: 1200 } as const;
 20| 
 21| export function ageFromBirthYear(birthYear: number, now: Date = new Date()): number {
 22|   return now.getFullYear() - birthYear;
 23| }
 24| 
 25| /** Basal metabolic rate, Mifflin–St Jeor. */
 26| export function bmr(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear'>, now?: Date): number {
 27|   const age = ageFromBirthYear(profile.birthYear, now);
 28|   const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * age;
 29|   return profile.sex === 'male' ? base + 5 : base - 161;
 30| }
 31| 
 32| /** Total daily energy expenditure. */
 33| export function tdee(profile: Profile, now?: Date): number {
 34|   return bmr(profile, now) * ACTIVITY_FACTORS[profile.activity];
 35| }
 36| 
 37| /** Body-mass index (kg/m²). */
 38| export function bmi(profile: Pick<Profile, 'weightKg' | 'heightCm'>): number {
 39|   const m = profile.heightCm / 100;
 40|   return m > 0 ? profile.weightKg / (m * m) : NaN;
 41| }
 42| 
 43| /** Below this BMI the app never calculates a deficit ("Bajar" is not offered; point 68). */
 44| export const UNDERWEIGHT_BMI = 18.5;
 45| 
 46| export function isUnderweight(profile: Pick<Profile, 'weightKg' | 'heightCm'>): boolean {
 47|   return bmi(profile) < UNDERWEIGHT_BMI;
 48| }
 49| 
 50| /**
 51|  * How the calorie target came out (points 67 and 68):
 52|  * - 'normal': maintenance ± the chosen weekly pace;
 53|  * - 'floor': losing, the minimum (MIN_KCAL) stopped the deficit, so the real pace is slower than chosen;
 54|  * - 'no_deficit': losing, but the estimated expenditure is already at or under the minimum: no deficit at all;
 55|  * - 'underweight': losing with a BMI under 18.5: no deficit at all;
 56|  * - 'below_floor': maintaining or gaining with a target under the minimum (informative only).
 57|  */
 58| export type CalorieCase = 'normal' | 'floor' | 'no_deficit' | 'underweight' | 'below_floor';
 59| 
 60| export type CaloriePlan = {
 61|   kcal: number;
 62|   /** Estimated expenditure, rounded like the target. */
 63|   maintenance: number;
 64|   floor: number;
 65|   requestedRateKg: number;
 66|   /** The weekly change the target really gives (kg/week, positive), to show instead of the chosen one. */
 67|   actualRateKg: number;
 68|   case: CalorieCase;
 69| };
 70| 
 71| const round10 = (n: number) => Math.round(n / 10) * 10;
 72| 
 73| /**
 74|  * Daily calorie target and why. "Bajar" never gives more than "Mantener" (the minimum can only shorten the
 75|  * deficit, never turn it into a surplus) and "Subir" never less (audit B1: 45 kg, 150 cm, 80 years, sedentary
 76|  * gave Bajar 1200 · Mantener 990).
 77|  */
 78| export function caloriePlan(profile: Profile, now?: Date): CaloriePlan {
 79|   const exact = tdee(profile, now);
 80|   const maintenance = round10(exact);
 81|   const floor = MIN_KCAL[profile.sex];
 82|   const requestedRateKg = profile.goal === 'maintain' ? 0 : profile.weeklyRateKg;
 83|   const dailyDelta = (requestedRateKg * KCAL_PER_KG) / 7;
 84|   const base = { maintenance, floor, requestedRateKg };
 85|   if (profile.goal === 'lose') {
 86|     if (isUnderweight(profile)) return { ...base, kcal: maintenance, actualRateKg: 0, case: 'underweight' };
 87|     if (maintenance <= floor) return { ...base, kcal: maintenance, actualRateKg: 0, case: 'no_deficit' };
 88|     if (exact - dailyDelta < floor) {
 89|       const kcal = Math.min(maintenance, floor);
 90|       const actualRateKg = Math.max(0, Math.round((((exact - kcal) * 7) / KCAL_PER_KG) * 100) / 100);
 91|       return { ...base, kcal, actualRateKg, case: 'floor' };
 92|     }
 93|     return { ...base, kcal: Math.min(maintenance, round10(exact - dailyDelta)), actualRateKg: requestedRateKg, case: 'normal' };
 94|   }
 95|   const kcal = profile.goal === 'gain' ? Math.max(maintenance, round10(exact + dailyDelta)) : maintenance;
 96|   return { ...base, kcal, actualRateKg: requestedRateKg, case: kcal < floor ? 'below_floor' : 'normal' };
 97| }
 98| 
 99| /** Daily calorie target (see `caloriePlan`). */
100| export function targetCalories(profile: Profile, now?: Date): number {
101|   return caloriePlan(profile, now).kcal;
102| }
103| 
104| /**
105|  * 'high_protein' (the default, the owner's decision as coach): protein at 50 % of calories (his range:
106|  * 45–55 %), carbohydrates at 23 % (his range: 20–26 %), fat the rest (about 27 %, never above 35 %). This is more protein
107|  * than the official guides (1.2–1.6 g/kg in the Dietary Guidelines for Americans 2025–2030; 10–35 % of
108|  * calories in the US National Academies range), so the app shows a warning with it.
109|  */
110| export const HIGH_PROTEIN_SPLIT = {
111|   protein: { min: 0.45, max: 0.55, target: 0.5 },
112|   carbs: { min: 0.2, max: 0.26, target: 0.23 },
113| } as const;
114| /**
115|  * Safety ceiling of the high-protein split: never above 3.75 g of protein per kg of LEAN body mass (owner, 7 Dec 2026: «a su
116|  * peso de músculo, no de grasa total»; see `leanBodyMassKg`). 3.75 g/kg of lean mass is about 3 g/kg of total weight for a
117|  * normal-weight man (the owner's reference profile keeps 239 g of its former 240 g), and the former ceiling of 3 g per kg of
118|  * total weight (MAX_PROTEIN_G_PER_KG) still holds for very lean people, whose lean mass is close to their weight. The calories it
119|  * frees go first to
120|  * carbohydrates, up to the top of their range (26 %), and the rest to fat, but fat never above MAX_FAT_SHARE (point 72):
121|  * beyond that, carbohydrates take the rest. The app then shows the resulting split.
122|  */
123| export const MAX_PROTEIN_G_PER_KG_LEAN = 3.75;
124| /** The safety ceiling on total weight: never above 3 g of protein per kg of body weight, whatever the lean mass. */
125| export const MAX_PROTEIN_G_PER_KG = 3;
126| /**
127|  * And never above 500 g a day. This is NOT a clinical limit: it is GOAL_LIMITS.protein.max
128|  * (validate.ts), the largest protein goal the app stores, accepts when editing goals and restores from
129|  * a backup. The formula stops there so a calculated goal can always be saved and restored. It only
130|  * binds when 50 % of the calories is above 500 g (4000 kcal or more) and 3.75 g/kg of lean mass is too (134 kg of lean
131|  * mass or more). The app then says it is the app's technical maximum (see `proteinCap`).
132|  */
133| export const MAX_PROTEIN_G = 500;
134| 
135| /**
136|  * Body-fat range the estimate is held to (whole %). The upper bound also keeps lean mass rising with weight: the Deurenberg
137|  * estimate grows with BMI, so without it lean mass (weight × (1 − fat)) would start to fall for very high weights.
138|  */
139| export const BODY_FAT_RANGE = { male: { min: 8, max: 42 }, female: { min: 15, max: 48 } } as const;
140| 
141| /**
142|  * Estimated body fat (%), Deurenberg, Weststrate and Seidell (1991, Br J Nutr 65:105–114), from BMI, age and sex:
143|  * 1.20 × BMI + 0.23 × age − 10.8 × sex − 5.4 (sex 1 for men, 0 for women). An estimate, held to BODY_FAT_RANGE.
144|  */
145| export function estimatedBodyFatPct(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear'>, now?: Date): number {
146|   const age = ageFromBirthYear(profile.birthYear, now);
147|   const raw = 1.2 * bmi(profile) + 0.23 * age - 10.8 * (profile.sex === 'male' ? 1 : 0) - 5.4;
148|   const range = BODY_FAT_RANGE[profile.sex];
149|   return Number.isFinite(raw) ? Math.min(range.max, Math.max(range.min, raw)) : range.max;
150| }
151| 
152| /** The body-fat figure a person may type in their profile (whole or decimal %): validate.ts and ProfileForm use the same range. */
153| export const OWN_BODY_FAT_RANGE = { min: 3, max: 60 } as const;
154| 
155| /** Whether `pct` is a body-fat figure the profile accepts (OWN_BODY_FAT_RANGE). */
156| export function isOwnBodyFatPct(pct: unknown): pct is number {
157|   return typeof pct === 'number' && Number.isFinite(pct) && pct >= OWN_BODY_FAT_RANGE.min && pct <= OWN_BODY_FAT_RANGE.max;
158| }
159| 
160| /**
161|  * The body fat protein is calculated with: the profile's own figure when it has one (owner, 7 Dec 2026: lean mass =
162|  * weight × (1 − body fat), with the figure as typed, not held to the estimate's range), else the estimate. The ceiling on
163|  * total weight (MAX_PROTEIN_G_PER_KG) still caps protein for a very lean person.
164|  */
165| export function bodyFatPctForProtein(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear' | 'bodyFatPct'>, now?: Date): number {
166|   return hasOwnBodyFat(profile) ? profile.bodyFatPct : estimatedBodyFatPct(profile, now);
167| }
168| 
169| /** Whether the profile carries the person's own body-fat figure (else protein uses the estimate). */
170| export function hasOwnBodyFat<P extends Pick<Profile, 'bodyFatPct'>>(profile: P): profile is P & { bodyFatPct: number } {
171|   return isOwnBodyFatPct(profile.bodyFatPct);
172| }
173| 
174| /**
175|  * Lean body mass (kg): weight without the body fat. Protein is calculated on it, not on the total weight (owner, 7 Dec 2026),
176|  * which replaces the adjusted-weight rule for a BMI of 30 or more (point 72, audit C3).
177|  */
178| export function leanBodyMassKg(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear' | 'bodyFatPct'>, now?: Date): number {
179|   return profile.weightKg * (1 - bodyFatPctForProtein(profile, now) / 100);
180| }
181| 
182| /**
183|  * Fat never above 35 % of the calories (point 72, audit C1: up to 58 % when the protein ceiling acted). What it
184|  * frees goes to carbohydrates.
185|  */
186| export const MAX_FAT_SHARE = 0.35;
187| 
188| /** Which ceiling lowered the high-protein goal: 3.75 g/kg of lean mass, the app's 500 g maximum, or none. */
189| export type ProteinCap = 'per_kg' | 'app_max' | null;
190| 
191| /**
192|  * Protein of the high-protein split for `kcal`, a lean body mass and (optionally) the total weight, and which ceiling (if any)
193|  * lowered it below 50 % of the calories. When both apply, the lower one wins (equal: 'app_max').
194|  */
195| export function highProteinGrams(kcal: number, leanKg: number, weightKg = Infinity): { protein: number; wanted: number; cap: ProteinCap } {
196|   const wanted = Math.round((kcal * HIGH_PROTEIN_SPLIT.protein.target) / 4);
197|   const perKg = Math.round(Math.min(leanKg * MAX_PROTEIN_G_PER_KG_LEAN, weightKg * MAX_PROTEIN_G_PER_KG));
198|   const protein = Math.min(wanted, perKg, MAX_PROTEIN_G);
199|   const cap: ProteinCap = protein >= wanted ? null : protein === MAX_PROTEIN_G ? 'app_max' : 'per_kg';
200|   return { protein, wanted, cap };
201| }
202| 
203| /**
204|  * 'balanced': protein 2 g per kg of lean body mass, never above 1.6 g per kg of total weight (the top of the Dietary Guidelines
205|  * 2025–2030 range, stated per kg of body weight; 2 g/kg of lean mass is about that for a normal-weight man), and at most 35 % of
206|  * calories.
207|  */
208| export const BALANCED_PROTEIN_G_PER_KG_LEAN = 2;
209| export const BALANCED_PROTEIN_G_PER_KG = 1.6;
210| const BALANCED_MAX_PROTEIN_SHARE = 0.35;
211| /** 'balanced': fat share of calories; carbohydrates fill the rest. */
212| const BALANCED_FAT_SHARE = 0.27;
213| 
214| /** 'balanced' protein before its 35 % limit: 2 g/kg of lean mass, never above 1.6 g/kg of total weight. */
215| function balancedPerKgGrams(leanKg: number, weightKg: number): number {
216|   return Math.min(leanKg * BALANCED_PROTEIN_G_PER_KG_LEAN, weightKg * BALANCED_PROTEIN_G_PER_KG);
217| }
218| 
219| export const DEFAULT_MACRO_STYLE: MacroStyle = 'high_protein';
220| 
221| /** Macro goals for the profile's split (see HIGH_PROTEIN_SPLIT and the 'balanced' constants). */
222| export function calculateGoals(profile: Profile, now?: Date): Goals {
223|   return goalsForCalories(targetCalories(profile, now), profile, now);
224| }
225| 
226| /** The profile's macro split for a given calorie target (the same rules as `calculateGoals`). */
227| export function goalsForCalories(kcal: number, profile: Profile, now?: Date): Goals {
228|   let protein: number;
229|   let carbs: number;
230|   let fat: number;
231|   const leanKg = leanBodyMassKg(profile, now);
232|   if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein') {
233|     const split = highProteinGrams(kcal, leanKg, profile.weightKg);
234|     const wanted = split.wanted;
235|     protein = split.protein;
236|     const freedShare = ((wanted - protein) * 4) / kcal;
237|     const carbShare = Math.min(HIGH_PROTEIN_SPLIT.carbs.max, HIGH_PROTEIN_SPLIT.carbs.target + freedShare);
238|     carbs = Math.round((kcal * carbShare) / 4);
239|     fat = Math.max(0, Math.round((kcal - protein * 4 - carbs * 4) / 9));
240|     const maxFat = Math.round((kcal * MAX_FAT_SHARE) / 9);
241|     if (fat > maxFat) {
242|       fat = maxFat;
243|       carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
244|     }
245|   } else {
246|     protein = Math.min(Math.round(balancedPerKgGrams(leanKg, profile.weightKg)), Math.round((kcal * BALANCED_MAX_PROTEIN_SHARE) / 4));
247|     fat = Math.round((kcal * BALANCED_FAT_SHARE) / 9);
248|     carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
249|   }
250|   const waterMl = Math.round((profile.weightKg * 35) / 50) * 50;
251|   return { kcal, protein, carbs, fat, waterMl: Math.min(Math.max(waterMl, 1500), 4500), custom: false };
252| }
253| 
254| /** True when `goals` are exactly what the app calculates for `profile` now (not hand-set, older or reviewed goals). */
255| export function isCurrentCalculation(goals: Goals | null | undefined, profile: Profile, now?: Date): boolean {
256|   if (!goals || goals.custom) return false;
257|   const c = calculateGoals(profile, now);
258|   return goals.kcal === c.kcal && goals.protein === c.protein && goals.carbs === c.carbs && goals.fat === c.fat;
259| }
260| 
261| /** Which ceiling lowers protein below 50 % for this profile, if any (the app explains each one). */
262| export function proteinCap(profile: Profile, now?: Date): ProteinCap {
263|   if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) !== 'high_protein') return null;
264|   return highProteinGrams(targetCalories(profile, now), leanBodyMassKg(profile, now), profile.weightKg).cap;
265| }
266| 
267| /** True when a ceiling (3.75 g/kg of lean mass or the app's 500 g maximum) lowers protein below 50 % for this profile. */
268| export function proteinCeilingApplies(profile: Profile, now?: Date): boolean {
269|   return proteinCap(profile, now) !== null;
270| }
271| 
272| /**
273|  * True when the calculated protein comes from the lean body mass (the app then says so): high protein held by its ceiling of
274|  * 3.75 g/kg of lean mass, or balanced at its 2 g/kg of lean mass (not at its 35 % limit nor at the total-weight ceiling).
275|  */
276| export function proteinFromLeanMass(profile: Profile, now?: Date): boolean {
277|   const kcal = targetCalories(profile, now);
278|   const leanKg = leanBodyMassKg(profile, now);
279|   const w = profile.weightKg;
280|   if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein') {
281|     return highProteinGrams(kcal, leanKg, w).cap === 'per_kg' && leanKg * MAX_PROTEIN_G_PER_KG_LEAN < w * MAX_PROTEIN_G_PER_KG;
282|   }
283|   const lean = Math.round(leanKg * BALANCED_PROTEIN_G_PER_KG_LEAN);
284|   return leanKg * BALANCED_PROTEIN_G_PER_KG_LEAN < w * BALANCED_PROTEIN_G_PER_KG && lean <= Math.round((kcal * BALANCED_MAX_PROTEIN_SHARE) / 4);
285| }
286| 
287| /** The split actually shown: whole percentages of the calories coming from each macro, adding up to 100. */
288| export function macroPercents(t: MacroTotals): { protein: number; carbs: number; fat: number } {
289|   const [protein = 0, carbs = 0, fat = 0] = percentsTo100([t.protein * 4, t.carbs * 4, t.fat * 9].map((v) => (Number.isFinite(v) ? v : 0)));
290|   return { protein, carbs, fat };
291| }
292| 
293| /** Nutrients for `grams` of a food given its per-100 g values. */
294| export function nutrientsForGrams(per100g: Nutrients, grams: number): MacroTotals {
295|   const f = grams / 100;
296|   return {
297|     kcal: per100g.kcal * f,
298|     protein: per100g.protein * f,
299|     carbs: per100g.carbs * f,
300|     fat: per100g.fat * f,
301|   };
302| }
303| 
304| /** Fiber, sugars and sodium for `grams` of a food, each null when the food has no value for it. */
305| export function microsForGrams(per100g: Nutrients, grams: number): { fiber: number | null; sugar: number | null; sodium: number | null } {
306|   const f = grams / 100;
307|   const scale = (v: number | undefined) => (v === undefined || !Number.isFinite(v) ? null : v * f);
308|   return { fiber: scale(per100g.fiber), sugar: scale(per100g.sugar), sodium: scale(per100g.sodium) };
309| }
310| 
311| export type MicroTotal = { amount: number; withData: number };
312| 
313| /**
314|  * Totals of fiber, sugars and sodium over some entries, counting only those that have each value,
315|  * and how many do (so the screen can say "in 3 of 5 foods" instead of passing a gap off as zero).
316|  */
317| export function sumMicros(entries: readonly { fiber?: number | null; sugar?: number | null; sodium?: number | null }[]): {
318|   fiber: MicroTotal;
319|   sugar: MicroTotal;
320|   sodium: MicroTotal;
321|   total: number;
322| } {
323|   const sum = (key: 'fiber' | 'sugar' | 'sodium'): MicroTotal => {
324|     const known = entries.map((e) => e[key]).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
325|     return { amount: known.reduce((s, v) => s + v, 0), withData: known.length };
326|   };
327|   return { fiber: sum('fiber'), sugar: sum('sugar'), sodium: sum('sodium'), total: entries.length };
328| }
329| 
330| export function sumTotals(items: MacroTotals[]): MacroTotals {
331|   return items.reduce(
332|     (acc, i) => ({
333|       kcal: acc.kcal + i.kcal,
334|       protein: acc.protein + i.protein,
335|       carbs: acc.carbs + i.carbs,
336|       fat: acc.fat + i.fat,
337|     }),
338|     { kcal: 0, protein: 0, carbs: 0, fat: 0 },
339|   );
340| }
341| 
342| /** Per-100 g values from totals for a known weight (used for recipes and custom foods). */
343| export function per100gFromTotals(totals: MacroTotals, grams: number): Nutrients {
344|   if (grams <= 0) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
345|   const f = 100 / grams;
346|   return {
347|     kcal: totals.kcal * f,
348|     protein: totals.protein * f,
349|     carbs: totals.carbs * f,
350|     fat: totals.fat * f,
351|   };
352| }
353| 
354| export function defaultServing(food: FoodItem) {
355|   return food.servings[0] ?? { label: '100 g', grams: 100 };
356| }
357| 
358| /** Share of calories from each macro (0–1), for the macro breakdown chart. */
359| export function macroEnergyShare(t: MacroTotals): { protein: number; carbs: number; fat: number } {
360|   const p = t.protein * 4;
361|   const c = t.carbs * 4;
362|   const f = t.fat * 9;
363|   const total = p + c + f;
364|   if (total <= 0) return { protein: 0, carbs: 0, fat: 0 };
365|   return { protein: p / total, carbs: c / total, fat: f / total };
366| }
367| 
368| /**
369|  * True when a food has clearly more calories than its macros explain (alcohol: 7 kcal/g in no macro). Foods with a
370|  * missing macro are left out: there the gap is missing data, not alcohol.
371|  */
372| export function hasOtherEnergy(food: Pick<FoodItem, 'per100g' | 'missing'>): boolean {
373|   if (food.missing && food.missing.length > 0) return false;
374|   const n = food.per100g;
375|   const atwater = n.protein * 4 + n.carbs * 4 + n.fat * 9;
376|   return n.kcal >= 30 && n.kcal - atwater > Math.max(30, 0.25 * n.kcal);
377| }
```

### FILE: src/lib/openfoodfacts.ts (commit adadf8eb)
```ts
  1| import { OFF_USER_AGENT } from '../config';
  2| import { plausibleKcal, PRODUCT_BRAND_MAX, PRODUCT_NAME_MAX, PRODUCT_SERVING_LABEL_MAX, productText, safeProductImageUrl } from './foodPlausibility';
  3| import type { FoodItem, Locale, MacroKey, Nutrients, Serving } from './types';
  4| 
  5| /**
  6|  * Open Food Facts (free, open database of packaged products).
  7|  * Limits: ~100 product reads/min and ~10 searches/min per user, so searches run only
  8|  * when the user explicitly asks for them.
  9|  */
 10| const BASE = 'https://world.openfoodfacts.org';
 11| const FIELDS = [
 12|   'code',
 13|   'product_name',
 14|   'product_name_es',
 15|   'product_name_en',
 16|   'generic_name',
 17|   'brands',
 18|   'nutriments',
 19|   'serving_size',
 20|   'serving_quantity',
 21|   'image_front_small_url',
 22| ].join(',');
 23| 
 24| type OffNutriments = Record<string, number | string | undefined>;
 25| 
 26| /** As Open Food Facts sends it: any field can come with another type (numbers for names, objects…). */
 27| export type OffProduct = {
 28|   code?: string | number;
 29|   product_name?: unknown;
 30|   product_name_es?: unknown;
 31|   product_name_en?: unknown;
 32|   generic_name?: unknown;
 33|   brands?: unknown;
 34|   nutriments?: OffNutriments;
 35|   serving_size?: unknown;
 36|   serving_quantity?: number | string;
 37|   image_front_small_url?: unknown;
 38| };
 39| 
 40| /** A number from the data; an empty or blank string is missing, not 0 (audit B3: `''` became 0 kcal). */
 41| const num = (v: unknown): number | undefined => {
 42|   const n = typeof v === 'string' ? (v.trim() === '' ? NaN : Number(v)) : v;
 43|   return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : undefined;
 44| };
 45| 
 46| /** Smallest serving weight taken from the data (0.0001 g was accepted). */
 47| const MIN_SERVING_G = 1;
 48| const MAX_SERVING_G = 5000;
 49| 
 50| /** Macros absent from the product data (as opposed to a real 0). */
 51| export function missingMacros(n: OffNutriments | undefined): MacroKey[] {
 52|   const fields: [MacroKey, string][] = [
 53|     ['protein', 'proteins_100g'],
 54|     ['carbs', 'carbohydrates_100g'],
 55|     ['fat', 'fat_100g'],
 56|   ];
 57|   return fields.filter(([, field]) => num(n?.[field]) === undefined).map(([key]) => key);
 58| }
 59| 
 60| /**
 61|  * Nutrients per 100 g, or null when there is no energy or the values are not possible (point 69: the same filter
 62|  * as our products server; kJ written as kcal is converted when the macros confirm it).
 63|  */
 64| export function mapOffNutrients(n: OffNutriments | undefined): Nutrients | null {
 65|   if (!n || typeof n !== 'object') return null;
 66|   let rawKcal = num(n['energy-kcal_100g']);
 67|   if (rawKcal === undefined) {
 68|     const kj = num(n['energy-kj_100g']) ?? num(n['energy_100g']);
 69|     if (kj !== undefined) rawKcal = kj / 4.184;
 70|   }
 71|   if (rawKcal === undefined) return null;
 72|   const protein = num(n['proteins_100g']);
 73|   const carbs = num(n['carbohydrates_100g']);
 74|   const fat = num(n['fat_100g']);
 75|   const alcohol = num(n['alcohol_100g']);
 76|   const kcal = plausibleKcal({ kcal: rawKcal, protein, carbs, fat, alcoholVol: alcohol !== undefined && alcohol <= 100 ? alcohol : undefined });
 77|   if (kcal === null) return null;
 78|   const sodiumG = num(n['sodium_100g']);
 79|   return {
 80|     kcal,
 81|     // A missing macro counts as 0 g in the diary; the product says which ones are missing (`missing`, «Sin dato»).
 82|     protein: protein ?? 0,
 83|     carbs: carbs ?? 0,
 84|     fat: fat ?? 0,
 85|     fiber: num(n['fiber_100g']),
 86|     sugar: num(n['sugars_100g']),
 87|     sodium: sodiumG !== undefined ? sodiumG * 1000 : undefined,
 88|   };
 89| }
 90| 
 91| export function mapOffProduct(p: OffProduct, locale: Locale, servingLabel: string): FoodItem | null {
 92|   if (!p || typeof p !== 'object') return null;
 93|   // Codes come as text or as a number; anything else, or longer than a barcode, is not a usable product.
 94|   const code = productText(p.code, 64);
 95|   const per100g = mapOffNutrients(p.nutriments);
 96|   const name =
 97|     productText(locale === 'es' ? p.product_name_es : p.product_name_en, PRODUCT_NAME_MAX) ||
 98|     productText(p.product_name, PRODUCT_NAME_MAX) ||
 99|     productText(p.generic_name, PRODUCT_NAME_MAX);
100|   if (!code || code.length > 32 || !per100g || !name) return null;
101| 
102|   const servings: Serving[] = [];
103|   const servingGrams = num(p.serving_quantity);
104|   if (servingGrams !== undefined && servingGrams >= MIN_SERVING_G && servingGrams < MAX_SERVING_G) {
105|     const size = productText(p.serving_size, PRODUCT_SERVING_LABEL_MAX);
106|     servings.push({ label: size ? `${servingLabel} (${size})` : servingLabel, grams: servingGrams });
107|   }
108|   servings.push({ label: '100 g', grams: 100 });
109| 
110|   const missing = missingMacros(p.nutriments);
111|   const brand = productText(typeof p.brands === 'string' ? p.brands.split(',')[0] : p.brands, PRODUCT_BRAND_MAX);
112|   const imageUrl = safeProductImageUrl(p.image_front_small_url);
113|   return {
114|     ...(missing.length > 0 ? { missing } : {}),
115|     key: `off:${code}`,
116|     source: 'off',
117|     ...(/^\d+$/.test(code) ? { reference: `off:${code}` } : {}),
118|     name,
119|     brand: brand || undefined,
120|     barcode: code,
121|     ...(imageUrl ? { imageUrl } : {}),
122|     per100g,
123|     servings,
124|   };
125| }
126| 
127| /** A request that gets no answer ends as an error, so the screen shows «Revisa tu conexión» instead of spinning forever. */
128| export const OFF_TIMEOUT_MS = 15_000;
129| 
130| async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
131|   const controller = new AbortController();
132|   const timer = setTimeout(() => controller.abort(), OFF_TIMEOUT_MS);
133|   const abort = () => controller.abort();
134|   if (signal?.aborted) controller.abort();
135|   signal?.addEventListener('abort', abort);
136|   try {
137|     const res = await fetch(url, { headers: { 'User-Agent': OFF_USER_AGENT, Accept: 'application/json' }, signal: controller.signal });
138|     if (!res.ok) throw new Error(`Open Food Facts HTTP ${res.status}`);
139|     return await res.json();
140|   } finally {
141|     clearTimeout(timer);
142|     signal?.removeEventListener('abort', abort);
143|   }
144| }
145| 
146| /** Returns null when the product doesn't exist or has no usable nutrition data. */
147| export async function fetchProductByBarcode(
148|   barcode: string,
149|   locale: Locale,
150|   servingLabel: string,
151|   signal?: AbortSignal,
152| ): Promise<FoodItem | null> {
153|   const code = barcode.replace(/\D/g, '');
154|   if (!code) return null;
155|   const data = (await getJson(`${BASE}/api/v2/product/${code}.json?fields=${FIELDS}`, signal)) as {
156|     status?: number;
157|     product?: OffProduct;
158|   };
159|   if (data.status !== 1 || !data.product) return null;
160|   return mapOffProduct({ ...data.product, code: data.product.code ?? code }, locale, servingLabel);
161| }
162| 
163| export async function searchProducts(
164|   query: string,
165|   locale: Locale,
166|   servingLabel: string,
167|   signal?: AbortSignal,
168| ): Promise<FoodItem[]> {
169|   const params = new URLSearchParams({
170|     search_terms: query,
171|     search_simple: '1',
172|     action: 'process',
173|     json: '1',
174|     page_size: '25',
175|     lc: locale,
176|     fields: FIELDS,
177|   });
178|   const data = (await getJson(`${BASE}/cgi/search.pl?${params.toString()}`, signal)) as { products?: OffProduct[] };
179|   const seen = new Set<string>();
180|   const items: FoodItem[] = [];
181|   for (const p of Array.isArray(data?.products) ? data.products : []) {
182|     // One malformed product never takes the whole search down (audit C5).
183|     let item: FoodItem | null = null;
184|     try {
185|       item = mapOffProduct(p, locale, servingLabel);
186|     } catch {
187|       item = null;
188|     }
189|     if (item && !seen.has(item.key)) {
190|       seen.add(item.key);
191|       items.push(item);
192|     }
193|   }
194|   return items;
195| }
```

### FILE: src/lib/plateDraft.ts (commit defd3a51)
```ts
  1| import type { NewEntry } from '../db/repo';
  2| import { isFoodGroup, plateOf, type FoodGroup, type Plate } from './foodQuality';
  3| import { sumTotals } from './nutrition';
  4| import { MEAL_TYPES, type MacroTotals, type MealType } from './types';
  5| 
  6| /*
  7|  * «Arma tu plato» (improvement 4 of the 20 for calories and macros): several foods are put together
  8|  * first, with the plate's total and the Plato Come Feliz card, and saved to the diary all at once.
  9|  * Nothing is logged until the user taps «Guardar». The plate is also kept on the device (kv, below) until it is
 10|  * saved or discarded, so closing the app doesn't lose it.
 11|  */
 12| 
 13| export const PLATE_DRAFT_MAX = 20;
 14| 
 15| /** One food on the plate: the entry it will become, plus its group for the plate card (null = unknown). */
 16| export type PlateDraftItem = NewEntry & { group: FoodGroup | null; liquid?: boolean };
 17| 
 18| export type PlateDraftView = { totals: MacroTotals; plate: Plate | null; count: number };
 19| 
 20| export function plateDraftView(items: readonly PlateDraftItem[]): PlateDraftView {
 21|   return {
 22|     totals: sumTotals([...items]),
 23|     plate: plateOf(items.map((i) => ({ grams: i.grams, group: i.group, liquid: i.liquid }))),
 24|     count: items.length,
 25|   };
 26| }
 27| 
 28| /** Adds a food, unless the plate is full (then the same list comes back). */
 29| export function addToPlate(items: readonly PlateDraftItem[], item: PlateDraftItem): PlateDraftItem[] {
 30|   return items.length >= PLATE_DRAFT_MAX ? [...items] : [...items, item];
 31| }
 32| 
 33| /** The entries to save: every food in the chosen meal and day, without the plate-only fields. */
 34| export function plateEntries(items: readonly PlateDraftItem[], meal: MealType, date: string): NewEntry[] {
 35|   return items.map(({ group: _group, liquid: _liquid, ...entry }) => ({ ...entry, meal, date }));
 36| }
 37| 
 38| /* ---------- the plate kept on the device ---------- */
 39| 
 40| /** kv key of the unsaved plate. Never exported in backups; a restore keeps it unless it names a custom food or recipe by id (see backup.ts). */
 41| export const PLATE_DRAFT_KV_KEY = 'plateDraft:current';
 42| 
 43| /** Format of the kept plate; a different number (a future or an unknown format) is ignored. */
 44| const PLATE_DRAFT_FORMAT = 1;
 45| 
 46| export type SavedPlateDraft = { version: 1; meal: MealType; date: string; items: PlateDraftItem[]; updatedAt: number };
 47| 
 48| export const savedPlateDraft = (meal: MealType, date: string, items: readonly PlateDraftItem[], updatedAt: number): SavedPlateDraft => ({
 49|   version: PLATE_DRAFT_FORMAT,
 50|   meal,
 51|   date,
 52|   items: [...items],
 53|   updatedAt,
 54| });
 55| 
 56| const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
 57| const inRange = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
 58| const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
 59| /** A date that exists, 'YYYY-MM-DD'. */
 60| const isRealDate = (v: unknown): v is string => {
 61|   if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
 62|   const d = new Date(`${v}T00:00:00Z`);
 63|   return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
 64| };
 65| const MAX_AMOUNT = 1e7;
 66| 
 67| /** A kept plate, or null if it is missing, damaged, empty or of another format (then it is simply not restored). */
 68| export function sanitizePlateDraft(v: unknown): SavedPlateDraft | null {
 69|   if (!isObj(v) || v.version !== PLATE_DRAFT_FORMAT || !Array.isArray(v.items)) return null;
 70|   if (v.items.length === 0 || v.items.length > PLATE_DRAFT_MAX) return null;
 71|   if (!(MEAL_TYPES as readonly unknown[]).includes(v.meal) || !isRealDate(v.date) || !inRange(v.updatedAt, 0, Number.MAX_SAFE_INTEGER)) return null;
 72|   const items: PlateDraftItem[] = [];
 73|   for (const i of v.items) {
 74|     if (!isObj(i) || !text(i.foodKey, 200) || !i.foodKey || !text(i.name, 200) || !text(i.servingLabel, 200)) return null;
 75|     if (!(MEAL_TYPES as readonly unknown[]).includes(i.meal) || !isRealDate(i.date)) return null;
 76|     if (!inRange(i.grams, 0.01, 100_000) || !inRange(i.quantity, 0.0001, 100_000)) return null;
 77|     if (![i.kcal, i.protein, i.carbs, i.fat].every((n) => inRange(n, 0, MAX_AMOUNT))) return null;
 78|     for (const optional of [i.fiber, i.sugar, i.sodium]) {
 79|       if (optional !== undefined && optional !== null && !inRange(optional, 0, MAX_AMOUNT)) return null;
 80|     }
 81|     if (i.brand !== undefined && i.brand !== null && !text(i.brand, 1000)) return null;
 82|     if (i.group !== null && !isFoodGroup(i.group)) return null;
 83|     if (i.liquid !== undefined && typeof i.liquid !== 'boolean') return null;
 84|     items.push({
 85|       date: i.date,
 86|       meal: i.meal as MealType,
 87|       foodKey: i.foodKey,
 88|       name: i.name,
 89|       ...(i.brand !== undefined ? { brand: i.brand as string | null } : {}),
 90|       grams: i.grams,
 91|       servingLabel: i.servingLabel,
 92|       quantity: i.quantity,
 93|       kcal: i.kcal as number,
 94|       protein: i.protein as number,
 95|       carbs: i.carbs as number,
 96|       fat: i.fat as number,
 97|       ...(i.fiber !== undefined ? { fiber: i.fiber as number | null } : {}),
 98|       ...(i.sugar !== undefined ? { sugar: i.sugar as number | null } : {}),
 99|       ...(i.sodium !== undefined ? { sodium: i.sodium as number | null } : {}),
100|       group: i.group,
101|       ...(i.liquid !== undefined ? { liquid: i.liquid } : {}),
102|     });
103|   }
104|   return { version: PLATE_DRAFT_FORMAT, meal: v.meal as MealType, date: v.date, items, updatedAt: v.updatedAt };
105| }
```

### FILE: src/lib/proteinSplit.ts (commit 9770723f)
```ts
 1| import { MEAL_TYPES, type LogEntry, type MealType } from './types';
 2| 
 3| /**
 4|  * Improvement 19 (Avanzado), protein per meal: how much of the day's protein the person wants in each
 5|  * meal. They decide it freely; the app only offers a few ways to split their daily goal. Nothing
 6|  * changes the daily goal itself.
 7|  */
 8| 
 9| /** Grams of protein wanted in each meal. */
10| export type ProteinSplit = Record<MealType, number>;
11| 
12| export const PROTEIN_MEAL_MAX = 300;
13| /** The buttons that change a meal's protein move it by this much. */
14| export const PROTEIN_STEP = 5;
15| 
16| /** Ideas to start from (share of the daily goal per meal). */
17| export const SPLIT_SUGGESTIONS = {
18|   balanced: { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 },
19|   even: { breakfast: 1 / 3, lunch: 1 / 3, dinner: 1 / 3, snack: 0 },
20|   biggerLunch: { breakfast: 0.2, lunch: 0.45, dinner: 0.25, snack: 0.1 },
21| } as const satisfies Record<string, Record<MealType, number>>;
22| 
23| export type SplitSuggestion = keyof typeof SPLIT_SUGGESTIONS;
24| 
25| /**
26|  * A suggestion in grams for a daily protein goal, in steps of 5 g. The meals add up to the goal (itself
27|  * rounded to 5 g): each takes its share rounded down and the leftover steps go to the largest remainders,
28|  * so the suggestion never overshoots the goal (audit L08: 100 g could become 105 g).
29|  */
30| export function suggestSplit(kind: SplitSuggestion, dailyProtein: number): ProteinSplit {
31|   const shares = SPLIT_SUGGESTIONS[kind];
32|   const units = Math.round(Math.max(0, dailyProtein) / PROTEIN_STEP);
33|   const exact = MEAL_TYPES.map((m) => shares[m] * units);
34|   const given = exact.map((v) => Math.floor(v + 1e-9));
35|   let left = units - given.reduce((a, b) => a + b, 0);
36|   const order = exact.map((v, i) => ({ i, rest: v - given[i]! })).sort((x, y) => y.rest - x.rest || x.i - y.i);
37|   for (const { i } of order) {
38|     if (left <= 0) break;
39|     given[i]! += 1;
40|     left -= 1;
41|   }
42|   return Object.fromEntries(MEAL_TYPES.map((m, i) => [m, Math.min(PROTEIN_MEAL_MAX, given[i]! * PROTEIN_STEP)])) as ProteinSplit;
43| }
44| 
45| export const splitTotal = (split: ProteinSplit): number => MEAL_TYPES.reduce((s, m) => s + split[m], 0);
46| 
47| /** The stored split, or null when it is missing or invalid (the feature is then off). */
48| export function sanitizeProteinSplit(v: unknown): ProteinSplit | null {
49|   if (!v || typeof v !== 'object') return null;
50|   const o = v as Record<string, unknown>;
51|   const out = {} as ProteinSplit;
52|   for (const m of MEAL_TYPES) {
53|     const g = o[m];
54|     if (typeof g !== 'number' || !Number.isFinite(g) || g < 0 || g > PROTEIN_MEAL_MAX) return null;
55|     out[m] = Math.round(g);
56|   }
57|   return splitTotal(out) > 0 ? out : null;
58| }
59| 
60| /** Protein logged in each meal. */
61| export function proteinByMeal(entries: readonly Pick<LogEntry, 'meal' | 'protein'>[]): Record<MealType, number> {
62|   const out = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 } as Record<MealType, number>;
63|   for (const e of entries) out[e.meal] += e.protein;
64|   return out;
65| }
66| 
67| /** The split with one meal moved by `delta` grams (kept between 0 and the maximum). */
68| export function stepMeal(split: ProteinSplit, meal: MealType, delta: number): ProteinSplit {
69|   return { ...split, [meal]: Math.min(PROTEIN_MEAL_MAX, Math.max(0, split[meal] + delta)) };
70| }
```

### FILE: src/lib/search.ts (commit 9770723f)
```ts
 1| import type { FoodItem, Locale, LocalFood } from './types';
 2| import { localFoodGroup } from '../data/foodGroups';
 3| import { LOCAL_NUTRIENTS } from '../data/localNutrients';
 4| 
 5| /** Lowercase, no accents, single spaces — so "Plátano" matches "platano". */
 6| export function normalizeText(text: string): string {
 7|   return text
 8|     .normalize('NFD')
 9|     .replace(/[̀-ͯ]/g, '')
10|     .toLowerCase()
11|     .replace(/[^a-z0-9ñ ]+/g, ' ')
12|     .replace(/\s+/g, ' ')
13|     .trim();
14| }
15| 
16| /** "huevos" → "huevo", "tostones" → "toston", "habichuelas" → "habichuela" (a singular also matches plurals). */
17| export function singular(word: string): string {
18|   if (word.length > 4 && /[^aeiou]es$/.test(word)) return word.slice(0, -2);
19|   if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
20|   return word;
21| }
22| 
23| /**
24|  * Relevance of `haystack` for `query` (0 = no match). Every query word must appear;
25|  * matches at the start of the name or of a word score higher.
26|  */
27| export function matchScore(query: string, haystack: string): number {
28|   const q = normalizeText(query);
29|   const h = normalizeText(haystack);
30|   if (!q || !h) return 0;
31|   const words = q.split(' ');
32|   if (!words.every((w) => h.includes(w))) return 0;
33|   let score = 1;
34|   if (h === q) score += 100;
35|   if (h.startsWith(q)) score += 50;
36|   for (const w of words) {
37|     if (h.split(' ').some((hw) => hw.startsWith(w))) score += 10;
38|   }
39|   // Prefer shorter names ("Arroz blanco" over "Arroz con leche de coco ...").
40|   score += Math.max(0, 20 - h.length / 3);
41|   return score;
42| }
43| 
44| export function localFoodToItem(food: LocalFood, locale: Locale): FoodItem {
45|   return {
46|     key: `local:${food.id}`,
47|     source: 'local',
48|     name: food.name[locale],
49|     per100g: food.per100g,
50|     ...(food.source ? { reference: food.source } : {}),
51|     servings: [
52|       ...food.servings.map((s) => ({ label: s.label[locale], grams: s.grams })),
53|       { label: '100 g', grams: 100 },
54|     ],
55|     // Traffic light and plate: the group always; vitamins and minerals only from a USDA record.
56|     quality: {
57|       ...localFoodGroup(food.id, food.category),
58|       ...(LOCAL_NUTRIENTS[food.id] ? { nutrients: LOCAL_NUTRIENTS[food.id] } : {}),
59|     },
60|   };
61| }
62| 
63| /** Relevance of a built-in food for `query`: its name in either language and its aliases (0 = no match). */
64| export function localFoodScore(food: LocalFood, query: string, locale: Locale): number {
65|   const other: Locale = locale === 'es' ? 'en' : 'es';
66|   return Math.max(
67|     matchScore(query, food.name[locale]) * 1.2,
68|     matchScore(query, food.name[other]),
69|     ...(food.aliases ?? []).map((a) => matchScore(query, a) * 0.9),
70|   );
71| }
72| 
73| export function searchLocalFoods(foods: LocalFood[], query: string, locale: Locale, limit = 30): FoodItem[] {
74|   const scored: { food: LocalFood; score: number }[] = [];
75|   for (const food of foods) {
76|     const score = localFoodScore(food, query, locale);
77|     if (score > 0) scored.push({ food, score });
78|   }
79|   return scored
80|     .sort((a, b) => b.score - a.score)
81|     .slice(0, limit)
82|     .map(({ food }) => localFoodToItem(food, locale));
83| }
84| 
85| export function searchItems(items: FoodItem[], query: string): FoodItem[] {
86|   return items
87|     .map((item) => ({ item, score: Math.max(matchScore(query, item.name), matchScore(query, item.brand ?? '') * 0.5) }))
88|     .filter((x) => x.score > 0)
89|     .sort((a, b) => b.score - a.score)
90|     .map((x) => x.item);
91| }
```

### FILE: src/lib/shareCard.ts (commit 9770723f)
```ts
 1| import type { MacroTotals } from './types';
 2| 
 3| /**
 4|  * What goes on the Stories card. Only what the user turns on: a neutral phrase by default (redesign
 5|  * COM01: «Hoy registré mi alimentación»; the owner's phrases are choices), figures are off until
 6|  * chosen, and nothing about weight, health profile or identity (name, email, goal) is ever on it.
 7|  */
 8| export const SHARE_PHRASES = ['logged', 'happy', 'healthy'] as const;
 9| export type SharePhrase = (typeof SHARE_PHRASES)[number];
10| 
11| export type ShareCardOptions = {
12|   /** «Hoy registré mi alimentación», «Hoy comí feliz en RD» or «…feliz y saludable…». */
13|   phrase: SharePhrase;
14|   /** Calories and macros eaten that day. */
15|   numbers: boolean;
16|   /** Logging streak (only for today). */
17|   streak: boolean;
18| };
19| 
20| export const DEFAULT_SHARE_OPTIONS: ShareCardOptions = { phrase: 'logged', numbers: false, streak: true };
21| 
22| export type ShareCardContent = {
23|   headlineKey: `share.phrase.${SharePhrase}`;
24|   numbers: MacroTotals | null;
25|   streakDays: number | null;
26| };
27| 
28| /** `hideNumbers` is the user setting «Ocultar calorías y números»: then the card never carries figures, whatever the options say. */
29| export function shareCardContent(options: ShareCardOptions, totals: MacroTotals, streakDays: number, hideNumbers = false): ShareCardContent {
30|   return {
31|     headlineKey: `share.phrase.${options.phrase}`,
32|     numbers: options.numbers && !hideNumbers ? { kcal: totals.kcal, protein: totals.protein, carbs: totals.carbs, fat: totals.fat } : null,
33|     streakDays: options.streak && streakDays > 0 ? streakDays : null,
34|   };
35| }
36| 
37| /** Stories size (9:16). The preview is drawn smaller and captured at this size. */
38| export const STORY_SIZE = { width: 1080, height: 1920 };
```

### FILE: src/lib/suggest.ts (commit 58b0572b)
```ts
  1| import { mealsOf } from '../data/foodMeals';
  2| import { nutrientsForGrams, sumTotals } from './nutrition';
  3| import { localFoodScore, normalizeText } from './search';
  4| import type { FoodCategory, Goals, Locale, LocalFood, MacroTotals, MealType } from './types';
  5| 
  6| /**
  7|  * Improvement 22, «¿Qué como ahora?»: foods from the app's own list (no AI, no internet) whose usual
  8|  * serving fits in what is left of the day's calories. It only filters and orders real data: it never
  9|  * changes a food's values, a goal or a serving. The serving shown is the food's first one, the same
 10|  * the food screen opens with, where the user reviews it before logging.
 11|  */
 12| 
 13| /** Never offered as "something to eat": oils and condiments, and odds and ends. */
 14| export const NOT_SUGGESTED: readonly FoodCategory[] = ['fat', 'other'];
 15| 
 16| /** Order of the category chips. */
 17| export const CATEGORY_ORDER: readonly FoodCategory[] = [
 18|   'dominican',
 19|   'latin',
 20|   'protein',
 21|   'vegetable',
 22|   'fruit',
 23|   'grain',
 24|   'dairy',
 25|   'snack',
 26|   'drink',
 27|   'sweet',
 28| ];
 29| 
 30| export type Suggestion = {
 31|   key: string;
 32|   name: string;
 33|   category: FoodCategory;
 34|   servingLabel: string;
 35|   grams: number;
 36| } & MacroTotals;
 37| 
 38| /**
 39|  * 'protein': most protein for its calories first (protein still left today), so lean foods come
 40|  * before fatty ones with the same protein. 'light': fewest calories first.
 41|  */
 42| export type SuggestionOrder = 'protein' | 'light';
 43| 
 44| /**
 45|  * What the person chose to see first (redesign, IDE02: the criterion is said and can be changed):
 46|  * 'nutrition' — the order above; 'usual' — the foods they log most; 'local' — Dominican and Latin
 47|  * dishes. Within each, the nutrition order breaks ties. No choice ever hides a food (roots and grains
 48|  * included): it only changes the order.
 49|  */
 50| export type SuggestionSort = 'nutrition' | 'usual' | 'local';
 51| export const SUGGESTION_SORTS: readonly SuggestionSort[] = ['nutrition', 'usual', 'local'];
 52| export const isSuggestionSort = (v: unknown): v is SuggestionSort => typeof v === 'string' && (SUGGESTION_SORTS as readonly string[]).includes(v);
 53| 
 54| /** Goal minus what was eaten (negative when over). */
 55| export function remainingToday(goals: Pick<Goals, 'kcal' | 'protein' | 'carbs' | 'fat'>, eaten: readonly MacroTotals[]): MacroTotals {
 56|   const totals = sumTotals([...eaten]);
 57|   return {
 58|     kcal: goals.kcal - totals.kcal,
 59|     protein: goals.protein - totals.protein,
 60|     carbs: goals.carbs - totals.carbs,
 61|     fat: goals.fat - totals.fat,
 62|   };
 63| }
 64| 
 65| export function suggestFoods(
 66|   foods: readonly LocalFood[],
 67|   remaining: MacroTotals,
 68|   locale: Locale,
 69|   options: {
 70|     query?: string;
 71|     category?: FoodCategory | null;
 72|     limit?: number;
 73|     sort?: SuggestionSort;
 74|     uses?: ReadonlyMap<string, number>;
 75|     /** The person's favorite foods (the same list as the heart on a food's screen), by key. */
 76|     favorites?: ReadonlySet<string>;
 77|     /** Only favorites, instead of a kind of food. */
 78|     onlyFavorites?: boolean;
 79|     /**
 80|      * Point 81: only foods usually eaten at this meal (src/data/foodMeals.ts) — no goat stew at
 81|      * breakfast. A typed search still looks in every food: the person asked for it by name.
 82|      */
 83|     meal?: MealType;
 84|   } = {},
 85| ): { order: SuggestionOrder; categories: FoodCategory[]; hasFavorites: boolean; items: Suggestion[] } {
 86|   const order: SuggestionOrder = remaining.protein > 0 ? 'protein' : 'light';
 87|   if (!(remaining.kcal > 0)) return { order, categories: [], hasFavorites: false, items: [] };
 88| 
 89|   const fitting: { s: Suggestion; food: LocalFood }[] = [];
 90|   for (const food of foods) {
 91|     if (NOT_SUGGESTED.includes(food.category)) continue;
 92|     const serving = food.servings[0];
 93|     if (!serving) continue;
 94|     const n = nutrientsForGrams(food.per100g, serving.grams);
 95|     if (n.kcal > remaining.kcal) continue;
 96|     const s = { key: `local:${food.id}`, name: food.name[locale], category: food.category, servingLabel: serving.label[locale], grams: serving.grams, ...n };
 97|     fitting.push({ s, food });
 98|   }
 99| 
100|   const query = normalizeText(options.query ?? '');
101|   const meal = options.meal;
102|   const forMeal = meal ? fitting.filter((f) => mealsOf(f.food).includes(meal)) : fitting;
103|   // Chips only for categories that have something that fits (before the search, so they don't jump while typing).
104|   const present = new Set(forMeal.map((f) => f.food.category));
105|   const categories = CATEGORY_ORDER.filter((cat) => present.has(cat));
106|   // A favorite is offered like any other idea: only when its serving fits, with the same values.
107|   const isFavorite = (f: { s: Suggestion }) => options.favorites?.has(f.s.key) ?? false;
108|   const hasFavorites = forMeal.some(isFavorite);
109| 
110|   const pool = query ? fitting : forMeal;
111|   const inCategory = options.onlyFavorites
112|     ? pool.filter(isFavorite)
113|     : options.category
114|       ? pool.filter((f) => f.food.category === options.category)
115|       : pool;
116|   const density = (s: Suggestion) => (s.kcal > 0 ? s.protein / s.kcal : 0);
117|   const byNutrition = (a: Suggestion, b: Suggestion) =>
118|     order === 'protein' ? density(b) - density(a) || a.kcal - b.kcal : a.kcal - b.kcal || density(b) - density(a);
119|   const isLocal = (s: Suggestion) => (s.category === 'dominican' || s.category === 'latin' ? 1 : 0);
120|   const uses = (s: Suggestion) => options.uses?.get(s.key) ?? 0;
121|   const byOrder = (a: Suggestion, b: Suggestion) =>
122|     options.sort === 'usual'
123|       ? uses(b) - uses(a) || byNutrition(a, b)
124|       : options.sort === 'local'
125|         ? isLocal(b) - isLocal(a) || byNutrition(a, b)
126|         : byNutrition(a, b);
127| 
128|   const items = query
129|     ? inCategory
130|         .map((f) => ({ s: f.s, score: localFoodScore(f.food, query, locale) }))
131|         .filter((x) => x.score > 0)
132|         .sort((a, b) => b.score - a.score || byOrder(a.s, b.s))
133|         .map((x) => x.s)
134|     : inCategory.map((f) => f.s).sort(byOrder);
135|   return { order, categories, hasFavorites, items: items.slice(0, options.limit ?? 40) };
136| }
```

### FILE: src/lib/units.ts (commit 9770723f)
```ts
 1| import type { UnitSystem } from './types';
 2| 
 3| export const LB_PER_KG = 2.2046226218;
 4| export const CM_PER_IN = 2.54;
 5| 
 6| export const kgToLb = (kg: number) => kg * LB_PER_KG;
 7| export const lbToKg = (lb: number) => lb / LB_PER_KG;
 8| 
 9| export function cmToFtIn(cm: number): { ft: number; inches: number } {
10|   const totalIn = Math.round(cm / CM_PER_IN);
11|   return { ft: Math.floor(totalIn / 12), inches: totalIn % 12 };
12| }
13| 
14| export const ftInToCm = (ft: number, inches: number) => (ft * 12 + inches) * CM_PER_IN;
15| 
16| export const round1 = (n: number) => Math.round(n * 10) / 10;
17| 
18| /** Weight in the user's unit, rounded to 0.1. */
19| export function displayWeight(kg: number, units: UnitSystem): number {
20|   return round1(units === 'imperial' ? kgToLb(kg) : kg);
21| }
22| 
23| /** Converts a weight typed in the user's unit back to kg. */
24| export function inputWeightToKg(value: number, units: UnitSystem): number {
25|   return units === 'imperial' ? lbToKg(value) : value;
26| }
27| 
28| export const weightUnit = (units: UnitSystem) => (units === 'imperial' ? 'lb' : 'kg');
29| 
30| /** Parses user-typed numbers accepting both "1,5" and "1.5". Returns NaN when invalid. */
31| export function parseDecimal(text: string): number {
32|   const cleaned = text.trim().replace(',', '.');
33|   if (!/^\d*\.?\d+$|^\d+\.$/.test(cleaned)) return NaN;
34|   return Number(cleaned);
35| }
36| 
37| /**
38|  * The kilos to save when a weigh-in is edited. If the text is exactly what the field showed, the stored
39|  * value is kept (moving only the date must not round 80.13 kg to 80.1 or 80.15); otherwise the typed value.
40|  */
41| export function editedWeightKg(originalKg: number, typed: string, shown: string, units: UnitSystem): number {
42|   if (typed === shown) return originalKg;
43|   return Math.round(inputWeightToKg(parseDecimal(typed), units) * 100) / 100;
44| }
```

### FILE: src/lib/voice.ts (commit 9770723f)
```ts
  1| import { localFoodToItem, matchScore, normalizeText, singular } from './search';
  2| import type { FoodItem, Locale, LocalFood, MealType } from './types';
  3| 
  4| export { singular };
  5| 
  6| /*
  7|  * «Sabor Latino»: turns what the user said ("Me comí un mofongo con chicharrón y un vaso de jugo de
  8|  * chinola") into foods, portions and grams. It runs on the phone, instantly and offline, against
  9|  * the built-in food list and the user's own foods and recipes: no AI, no credits, nothing sent.
 10|  * The words come from the keyboard's dictation (or typing); the app never records audio.
 11|  *
 12|  * The result is only a proposal. Every item says what was assumed (portion size, which food) and
 13|  * nothing is saved until the user checks and confirms it.
 14|  */
 15| 
 16| export type VoiceConfidence = 'high' | 'medium' | 'low';
 17| 
 18| export type VoiceItem = {
 19|   /** The user's words for this item, as said (for display). */
 20|   phrase: string;
 21|   /** Best match, or null when nothing matched. */
 22|   food: FoodItem | null;
 23|   /** Other likely foods, best first. */
 24|   alternatives: FoodItem[];
 25|   quantity: number;
 26|   /** Grams for the whole item (0 when there is no food). */
 27|   grams: number;
 28|   /** Portion in words, e.g. "1 vaso", "2 × 1 huevo", "150 g". */
 29|   portionLabel: string;
 30|   /** True when the size wasn't said and a typical portion was used. */
 31|   assumedPortion: boolean;
 32|   confidence: VoiceConfidence;
 33|   /** Companions taken as part of the dish (e.g. the chicharrón of a mofongo), as said. */
 34|   inside: string[];
 35|   /**
 36|    * The words name more than one preparation (AMBIGUOUS_DISHES): `food` is null and the user must pick
 37|    * one of these before anything is logged.
 38|    */
 39|   choices?: VoiceChoice[];
 40| };
 41| 
 42| /** One preparation of an ambiguous dish, as the items it would log. */
 43| export type VoiceChoice = {
 44|   /** 'together': cooked together (moro); 'separate': white rice with the stewed beans on the side. */
 45|   kind: 'together' | 'separate';
 46|   items: VoiceItem[];
 47| };
 48| 
 49| export type VoiceResult = { items: VoiceItem[]; meal: MealType | null };
 50| 
 51| type Entry = { item: FoodItem; texts: string[]; id: string; mine?: boolean };
 52| 
 53| export type VoiceCatalog = {
 54|   entries: Entry[];
 55|   /** Multi-word names that contain splitting or number words ("moros y cristianos", "tres leches"). */
 56|   protectedPhrases: string[][];
 57|   /** Every word of the food names, as written and in singular (to read diminutives). */
 58|   words: Set<string>;
 59| };
 60| 
 61| /* ---------- vocabulary (normalized: lowercase, no accents) ---------- */
 62| 
 63| const SEPARATORS = new Set(['y', 'e', 'mas', 'tambien', 'ademas', 'luego', 'despues', 'and', 'plus', 'then', 'also']);
 64| const WITH = new Set(['con', 'with']);
 65| const OF = new Set(['de', 'del', 'of']);
 66| const ARTICLES = new Set(['el', 'la', 'los', 'las', 'mi', 'the', 'my']);
 67| const VAGUE = new Set(['unos', 'unas', 'algunos', 'algunas', 'some']);
 68| const FILLERS = new Set(['poquito', 'poco', 'algo', 'bien', 'rico', 'rica', 'sabroso', 'sabrosa', 'delicioso', 'deliciosa', 'me', 'i']);
 69| 
 70| const NUMBER_WORDS = new Map<string, number>(
 71|   Object.entries({
 72|     un: 1, una: 1, uno: 1, a: 1, an: 1, one: 1,
 73|     dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6,
 74|     siete: 7, seven: 7, ocho: 8, eight: 8, nueve: 9, nine: 9, diez: 10, ten: 10, once: 11, doce: 12, twelve: 12,
 75|     medio: 0.5, media: 0.5, half: 0.5,
 76|   }),
 77| );
 78| 
 79| /** Phrases that set the meal ("para el desayuno", "cené") and are removed from the text. */
 80| const MEAL_CUES: [MealType, string[]][] = [
 81|   ['breakfast', ['para', 'el', 'desayuno']], ['breakfast', ['en', 'el', 'desayuno']], ['breakfast', ['de', 'desayuno']],
 82|   ['breakfast', ['for', 'breakfast']], ['breakfast', ['desayune']], ['breakfast', ['desayuno']], ['breakfast', ['breakfast']],
 83|   ['lunch', ['para', 'el', 'almuerzo']], ['lunch', ['en', 'el', 'almuerzo']], ['lunch', ['de', 'almuerzo']],
 84|   ['lunch', ['for', 'lunch']], ['lunch', ['almorce']], ['lunch', ['almuerzo']], ['lunch', ['lunch']],
 85|   ['dinner', ['para', 'la', 'cena']], ['dinner', ['en', 'la', 'cena']], ['dinner', ['de', 'cena']],
 86|   ['dinner', ['for', 'dinner']], ['dinner', ['cene']], ['dinner', ['cena']], ['dinner', ['dinner']], ['dinner', ['supper']],
 87|   ['snack', ['de', 'merienda']], ['snack', ['for', 'a', 'snack']], ['snack', ['merende']], ['snack', ['merienda']],
 88|   ['snack', ['picadera']], ['snack', ['snack']],
 89| ];
 90| 
 91| /** Lead-in words that say nothing about the food. */
 92| const LEAD_INS: string[][] = [
 93|   ['me', 'comi'], ['me', 'tome'], ['me', 'bebi'], ['me', 'jarte'], ['me', 'servi'], ['comi'], ['tome'], ['bebi'],
 94|   ['comimos'], ['hoy'], ['ahorita'], ['ahora'], ['anoche'], ['esta', 'manana'], ['i', 'ate'], ['i', 'had'], ['i', 'drank'],
 95|   ['ate'], ['had'], ['drank'], ['today'], ['tonight'],
 96| ];
 97| 
 98| /** Units (singular). The first word names the group; labels of servings are searched for any of them. */
 99| const UNITS: { words: string[]; grams: number | 'serving' }[] = [
100|   { words: ['vaso', 'glass'], grams: 240 },
101|   { words: ['taza', 'cup'], grams: 200 },
102|   { words: ['tacita'], grams: 90 },
103|   { words: ['plato', 'plate', 'almuerzo'], grams: 300 },
104|   { words: ['porcion', 'racion', 'serving', 'portion'], grams: 'serving' },
105|   { words: ['pedazo', 'trozo', 'pieza', 'piece'], grams: 'serving' },
106|   { words: ['presa'], grams: 'serving' },
107|   { words: ['rebanada', 'lonja', 'tajada', 'rueda', 'ruedita', 'slice'], grams: 30 },
108|   { words: ['cucharada', 'tbsp', 'tablespoon'], grams: 15 },
109|   { words: ['cucharadita', 'tsp', 'teaspoon'], grams: 5 },
110|   { words: ['cucharon', 'ladle'], grams: 120 },
111|   { words: ['lata', 'can'], grams: 355 },
112|   { words: ['botella', 'bottle'], grams: 355 },
113|   { words: ['funda', 'paquete', 'paquetico', 'bag', 'packet'], grams: 30 },
114|   { words: ['punado', 'handful'], grams: 30 },
115|   { words: ['bola', 'scoop'], grams: 70 },
116|   { words: ['filete', 'fillet'], grams: 150 },
117|   { words: ['unidad', 'unit'], grams: 'serving' },
118| ];
119| 
120| /** Units that are a weight or a volume: the amount is exact, not assumed. */
121| const MEASURES: { words: string[]; grams: number }[] = [
122|   { words: ['g', 'gr', 'gramo', 'gram'], grams: 1 },
123|   { words: ['kg', 'kilo', 'kilogramo'], grams: 1000 },
124|   { words: ['onza', 'oz', 'ounce'], grams: 28.35 },
125|   { words: ['libra', 'lb', 'pound'], grams: 453.6 },
126|   { words: ['ml', 'mililitro', 'milliliter'], grams: 1 },
127|   { words: ['litro', 'liter', 'l'], grams: 1000 },
128| ];
129| 
130| const SIZES = new Map<string, number>(
131|   Object.entries({
132|     grande: 1.5, big: 1.5, large: 1.5, mediano: 1, mediana: 1, medium: 1,
133|     pequeno: 0.6, pequena: 0.6, chiquito: 0.6, chiquita: 0.6, small: 0.6, little: 0.6,
134|   }),
135| );
136| 
137| /** Dishes said as a group. "Los tres golpes": fried salami, cheese and egg. */
138| const TRES_GOLPES = ['do-salami-frito', 'do-queso-frito', 'do-huevo-frito'];
139| const COMBOS = new Map<string, string[]>([
140|   ['tres golpes', TRES_GOLPES],
141|   ['los tres golpes', TRES_GOLPES],
142| ]);
143| 
144| /**
145|  * Phrases said for two different preparations. In the Dominican Republic «arroz con habichuelas» is
146|  * white rice with stewed beans on the side (often with meat: «la bandera»), and some people say it for
147|  * moro, rice cooked together with the beans. The app never picks one silently: the user chooses. The
148|  * user's own food or recipe with exactly that name wins (it is theirs).
149|  */
150| const AMBIGUOUS_DISHES: { phrases: string[]; together: string; separate: [string, string] }[] = [
151|   {
152|     phrases: [
153|       'arroz con habichuelas',
154|       'arroz con habichuelas rojas',
155|       'arroz con frijoles',
156|       'arroz con frijoles rojos',
157|       'arroz con porotos',
158|       'rice and beans',
159|       'rice with beans',
160|       'rice and red beans',
161|       'rice with red beans',
162|     ],
163|     together: 'do-moro-habichuelas-rojas',
164|     separate: ['do-arroz-blanco', 'do-habichuelas-rojas'],
165|   },
166|   {
167|     phrases: ['arroz con habichuelas negras', 'arroz con frijoles negros', 'rice and black beans', 'rice with black beans'],
168|     together: 'do-moro-habichuelas-negras',
169|     separate: ['do-arroz-blanco', 'do-habichuelas-negras'],
170|   },
171| ];
172| 
173| /* ---------- helpers ---------- */
174| 
175| 
176| const singularPhrase = (phrase: string) => phrase.split(' ').map(singular).join(' ');
177| 
178| function unitOf(word: string) {
179|   const w = singular(word);
180|   return UNITS.find((u) => u.words.includes(w)) ?? null;
181| }
182| 
183| function measureOf(word: string) {
184|   const w = singular(word);
185|   return MEASURES.find((m) => m.words.includes(w)) ?? null;
186| }
187| 
188| function round(n: number, step = 1) {
189|   return Math.round(n / step) * step;
190| }
191| 
192| const formatQty = (q: number) => (Number.isInteger(q) ? String(q) : String(Math.round(q * 100) / 100));
193| 
194| /* ---------- catalog ---------- */
195| 
196| const SPECIAL = new Set([...SEPARATORS, ...NUMBER_WORDS.keys()]);
197| 
198| export function buildVoiceCatalog(localFoods: LocalFood[], mine: FoodItem[], locale: Locale): VoiceCatalog {
199|   const other: Locale = locale === 'es' ? 'en' : 'es';
200|   const entries: Entry[] = [
201|     // The user's own foods and recipes first: on equal scores they win.
202|     ...mine.map((item) => ({ item, id: item.key, texts: [normalizeText(item.name)], mine: true })),
203|     ...localFoods.map((food) => ({
204|       item: localFoodToItem(food, locale),
205|       id: food.id,
206|       texts: [food.name[locale], food.name[other], ...(food.aliases ?? [])].map(normalizeText),
207|     })),
208|   ];
209|   const phrases = new Map<string, string[]>();
210|   for (const entry of entries) {
211|     for (const text of entry.texts) {
212|       const words = text.split(' ');
213|       if (words.length > 1 && words.some((w) => SPECIAL.has(w))) phrases.set(text, words);
214|     }
215|   }
216|   for (const combo of COMBOS.keys()) phrases.set(combo, combo.split(' '));
217|   // "rice and beans": the "and" must not split it.
218|   for (const text of AMBIGUOUS_DISHES.flatMap((d) => d.phrases)) {
219|     const words = text.split(' ');
220|     if (words.some((w) => SPECIAL.has(w))) phrases.set(text, words);
221|   }
222|   const words = new Set<string>();
223|   for (const entry of entries) {
224|     for (const word of entry.texts.flatMap((text) => text.split(' '))) {
225|       if (word.length > 1) words.add(word).add(singular(word));
226|     }
227|   }
228|   return { entries, protectedPhrases: [...phrases.values()].sort((a, b) => b.length - a.length), words };
229| }
230| 
231| /* ---------- diminutives ---------- */
232| 
233| const LEAD_IN_WORDS = new Set(LEAD_INS.flat());
234| 
235| /**
236|  * The word a Dominican diminutive stands for ("yuquita" → "yuca", "juguito" → "jugo", "arrocito" →
237|  * "arroz", "habichuelitas" → "habichuelas", "pedacito" → "pedazo"), or null. Only when that word is a
238|  * food word or a unit the app knows, so other words ending in -ito/-ita are left alone.
239|  */
240| export function undiminish(word: string, words: Set<string>): string | null {
241|   const known = (w: string) => words.has(w) || !!unitOf(w);
242|   if (known(word) || SIZES.has(word) || FILLERS.has(word) || NUMBER_WORDS.has(word) || LEAD_IN_WORDS.has(word)) return null;
243|   const m = /^(.{2,}?)(?:it|ic)([oa])(s?)$/.exec(word);
244|   if (!m) return null;
245|   const [, stem, gender, plural] = m as unknown as [string, string, string, string];
246|   const candidates = [stem + gender, stem + 'e', stem + 'i', stem];
247|   if (stem.endsWith('qu')) candidates.push(`${stem.slice(0, -2)}c${gender}`); // yuqu-ita → yuca
248|   if (stem.endsWith('gu')) candidates.push(`${stem.slice(0, -2)}g${gender}`); // jugu-ito → jugo
249|   if (stem.endsWith('c')) {
250|     const base = stem.slice(0, -1);
251|     // pedac-ito → pedazo, arroc-ito → arroz, cafec-ito → cafe, panec-ito → pan
252|     candidates.push(`${base}z${gender}`, `${base}z`, base, base + gender);
253|     if (base.endsWith('e')) candidates.push(base.slice(0, -1));
254|   }
255|   for (const c of candidates) {
256|     if (!plural) {
257|       if (known(c)) return c;
258|       continue;
259|     }
260|     // Keep the plural as the food names write it ("habichuelas", "tostones"), so phrases still match.
261|     const plurals = c.endsWith('z') ? [`${c.slice(0, -1)}ces`] : /[aeiou]$/.test(c) ? [`${c}s`] : [`${c}es`];
262|     const written = plurals.find((p) => words.has(p));
263|     if (written) return written;
264|     if (known(c)) return c;
265|   }
266|   return null;
267| }
268| 
269| type Scored = { entry: Entry; score: number; exact: boolean; prefix: boolean };
270| 
271| function rank(catalog: VoiceCatalog, phrase: string): Scored[] {
272|   const query = singularPhrase(phrase);
273|   const out: Scored[] = [];
274|   for (const entry of catalog.entries) {
275|     let best = 0;
276|     let exact = false;
277|     let prefix = false;
278|     entry.texts.forEach((text, i) => {
279|       // The name in the app's language counts a little more than the other name and the aliases.
280|       const weight = i === 0 ? 1.2 : 1;
281|       const score = Math.max(matchScore(phrase, text), matchScore(query, text)) * weight;
282|       if (score > best) best = score;
283|       if (text === phrase || singularPhrase(text) === query) exact = true;
284|       else if (text.startsWith(phrase) || text.startsWith(query)) prefix = true;
285|     });
286|     if (best > 0) out.push({ entry, score: best, exact, prefix });
287|   }
288|   return out.sort((a, b) => Number(b.exact) - Number(a.exact) || b.score - a.score);
289| }
290| 
291| /* ---------- parsing ---------- */
292| 
293| type Token = { raw: string; norm: string; kind: 'word' | 'number' | 'sep' | 'half' };
294| 
295| const TOKEN_RE = /(\d+\s*\/\s*\d+)|(\d+(?:[.,]\d+)?)|([½¼¾])|([A-Za-zÀ-ÖØ-öø-ÿ']+)|([,;.!?\n]+)/g;
296| 
297| function tokenize(text: string): Token[] {
298|   const out: Token[] = [];
299|   for (const m of text.matchAll(TOKEN_RE)) {
300|     if (m[1]) {
301|       const [a, b] = m[1].split('/').map((s) => Number(s.trim()));
302|       out.push({ raw: m[1], norm: String(b ? a / b : a), kind: 'number' });
303|     } else if (m[2]) out.push({ raw: m[2], norm: m[2].replace(',', '.'), kind: 'number' });
304|     else if (m[3]) out.push({ raw: m[3], norm: String({ '½': 0.5, '¼': 0.25, '¾': 0.75 }[m[3]]), kind: 'number' });
305|     else if (m[4]) {
306|       const norm = normalizeText(m[4]);
307|       if (norm) out.push({ raw: m[4], norm, kind: 'word' });
308|     } else out.push({ raw: m[5], norm: ',', kind: 'sep' });
309|   }
310|   return out;
311| }
312| 
313| const startsWithAt = (tokens: Token[], at: number, words: string[]) =>
314|   words.every((w, k) => tokens[at + k]?.kind === 'word' && tokens[at + k].norm === w);
315| 
316| /** Joins multi-word food names into one token so their inner "y" or "tres" are not taken apart. */
317| function protect(tokens: Token[], phrases: string[][]): Token[] {
318|   const out: Token[] = [];
319|   for (let i = 0; i < tokens.length; ) {
320|     const phrase = phrases.find((p) => startsWithAt(tokens, i, p));
321|     if (phrase) {
322|       const part = tokens.slice(i, i + phrase.length);
323|       out.push({ raw: part.map((t) => t.raw).join(' '), norm: phrase.join(' '), kind: 'word' });
324|       i += phrase.length;
325|     } else out.push(tokens[i++]);
326|   }
327|   return out;
328| }
329| 
330| const isNumberToken = (t: Token | undefined) => !!t && (t.kind === 'number' || (t.kind === 'word' && NUMBER_WORDS.has(t.norm)));
331| const isUnitToken = (t: Token | undefined) => !!t && t.kind === 'word' && (!!unitOf(t.norm) || !!measureOf(t.norm));
332| 
333| /** Removes meal cues (remembering the meal) and lead-ins; turns "y media" after an amount into ½. */
334| function clean(tokens: Token[]): { tokens: Token[]; meal: MealType | null } {
335|   let meal: MealType | null = null;
336|   const out: Token[] = [];
337|   for (let i = 0; i < tokens.length; ) {
338|     const cue = MEAL_CUES.find(([, words]) => startsWithAt(tokens, i, words));
339|     if (cue) {
340|       meal ??= cue[0];
341|       i += cue[1].length;
342|       continue;
343|     }
344|     const lead = LEAD_INS.find((words) => startsWithAt(tokens, i, words));
345|     if (lead) {
346|       i += lead.length;
347|       continue;
348|     }
349|     const t = tokens[i];
350|     // "dos y medio", "una taza y media de arroz", "one and a half cups": a half more of the amount
351|     // just said. After a unit only when nothing else follows ("un vaso y media taza" is two items).
352|     if (t.kind === 'word' && (t.norm === 'y' || t.norm === 'and')) {
353|       const half = startsWithAt(tokens, i + 1, ['media']) || startsWithAt(tokens, i + 1, ['medio']) ? 2 : startsWithAt(tokens, i + 1, ['a', 'half']) ? 3 : 0;
354|       const after = tokens[i + half];
355|       const ends = !after || after.kind === 'sep' || OF.has(after.norm);
356|       if (half && (isNumberToken(out.at(-1)) || (isUnitToken(out.at(-1)) && ends))) {
357|         out.push({ raw: tokens.slice(i, i + half).map((x) => x.raw).join(' '), norm: '+0.5', kind: 'half' });
358|         i += half;
359|         continue;
360|       }
361|     }
362|     out.push(t);
363|     i++;
364|   }
365|   return { tokens: out, meal };
366| }
367| 
368| function splitItems(tokens: Token[]): Token[][] {
369|   const out: Token[][] = [[]];
370|   for (const t of tokens) {
371|     if (t.kind === 'sep' || (t.kind === 'word' && SEPARATORS.has(t.norm))) {
372|       if (out[out.length - 1].length > 0) out.push([]);
373|     } else out[out.length - 1].push(t);
374|   }
375|   return out.filter((part) => part.length > 0);
376| }
377| 
378| type Amount = {
379|   quantity: number;
380|   /** Quantity or unit said explicitly. */
381|   said: boolean;
382|   /** A real count ("dos", "3"), not just "un/una". */
383|   counted: boolean;
384|   unit: (typeof UNITS)[number] | null;
385|   unitWord: string | null;
386|   measureGrams: number | null;
387|   size: number;
388|   /** The size as said ("grande"), for the portion label. */
389|   sizeWord: string | null;
390|   food: Token[];
391| };
392| 
393| const defaultAmount = (): Amount => ({
394|   quantity: 1,
395|   said: false,
396|   counted: false,
397|   unit: null,
398|   unitWord: null,
399|   measureGrams: null,
400|   size: 1,
401|   sizeWord: null,
402|   food: [],
403| });
404| 
405| /** Reads "una taza y media de", "150 gramos de", "dos", "un plato grande de" at the start. */
406| function readAmount(tokens: Token[]): Amount {
407|   const a: Amount = defaultAmount();
408|   let i = 0;
409|   const at = () => tokens[i];
410|   const word = (t: Token | undefined) => (t && t.kind === 'word' ? t.norm : '');
411|   while (ARTICLES.has(word(at()))) i++;
412|   if (VAGUE.has(word(at()))) i++;
413|   else if (at()?.kind === 'number') {
414|     a.quantity = Number(at().norm);
415|     a.said = true;
416|     a.counted = true;
417|     i++;
418|   } else if (NUMBER_WORDS.has(word(at())) && tokens.length > i + 1) {
419|     // "un par de" = 2, "un cuarto de" = ¼, "a couple of" = 2.
420|     const next = word(tokens[i + 1]);
421|     if ((word(at()) === 'un' && next === 'par') || (word(at()) === 'a' && next === 'couple')) {
422|       a.quantity = 2;
423|       i += 2;
424|     } else if ((word(at()) === 'un' || word(at()) === 'a') && (next === 'cuarto' || next === 'quarter')) {
425|       a.quantity = 0.25;
426|       i += 2;
427|     } else {
428|       a.quantity = NUMBER_WORDS.get(word(at())) ?? 1;
429|       i++;
430|     }
431|     a.said = true;
432|     a.counted = a.quantity !== 1;
433|   }
434|   const readSizeOrHalf = () => {
435|     for (;;) {
436|       if (at()?.kind === 'half') {
437|         a.quantity += 0.5;
438|         i++;
439|       } else if (SIZES.has(word(at()))) {
440|         a.size = SIZES.get(word(at())) ?? 1;
441|         a.sizeWord = at().raw;
442|         i++;
443|       } else return;
444|     }
445|   };
446|   readSizeOrHalf();
447|   const measure = measureOf(word(at()));
448|   const unit = measure ? null : unitOf(word(at()));
449|   if ((measure || unit) && tokens.length > i + 1) {
450|     a.unit = unit;
451|     a.unitWord = at().raw;
452|     a.said = true;
453|     i++;
454|     readSizeOrHalf();
455|     if (measure) a.measureGrams = a.quantity * measure.grams;
456|   }
457|   if (OF.has(word(at()))) i++;
458|   a.food = tokens.slice(i).filter((t) => !FILLERS.has(t.norm));
459|   // "un mofongo grande": a size at the end.
460|   const last = a.food.at(-1);
461|   if (last && a.food.length > 1 && SIZES.has(last.norm)) {
462|     a.size = SIZES.get(last.norm) ?? 1;
463|     a.sizeWord = last.raw;
464|     a.food = a.food.slice(0, -1);
465|   }
466|   while (a.food.length > 0 && OF.has(a.food[0].norm)) a.food = a.food.slice(1);
467|   return a;
468| }
469| 
470| const text = (tokens: Token[]) => tokens.map((t) => t.norm).join(' ');
471| const rawText = (tokens: Token[]) => tokens.map((t) => t.raw).join(' ');
472| 
473| /** Grams and label of a portion of `food`. */
474| function portion(food: FoodItem, amount: Amount): Pick<VoiceItem, 'grams' | 'portionLabel' | 'assumedPortion' | 'quantity'> {
475|   const q = amount.quantity;
476|   if (amount.measureGrams !== null) {
477|     const grams = Math.min(5000, round(amount.measureGrams * amount.size));
478|     return { grams, quantity: 1, portionLabel: `${grams} g`, assumedPortion: amount.size !== 1 };
479|   }
480|   const servings = food.servings.filter((s) => s.grams > 0);
481|   const fallback = servings[0] ?? { label: '100 g', grams: 100 };
482|   let serving = fallback;
483|   let assumed = true;
484|   if (amount.unit) {
485|     const found = servings.find((s) => normalizeText(s.label).split(' ').some((w) => amount.unit!.words.includes(singular(w))));
486|     if (found) {
487|       serving = found;
488|       assumed = false;
489|     } else if (typeof amount.unit.grams === 'number') {
490|       serving = { label: `1 ${amount.unitWord ?? amount.unit.words[0]}`.toLowerCase(), grams: amount.unit.grams };
491|     }
492|   }
493|   // "tres tostones", "dos huevos": pieces of the food, from a serving of N pieces ("5 tostones").
494|   const piece = !amount.unit && amount.counted ? pieceOf(servings, amount.food) : null;
495|   if (piece) {
496|     const grams = Math.min(5000, Math.max(1, round(piece.grams * q * amount.size)));
497|     const label = piece.single ?? `${formatQty(q)} ${rawText(amount.food)}`;
498|     return {
499|       grams,
500|       quantity: q,
501|       portionLabel: piece.single ? `${formatQty(q)} × ${label}` : label,
502|       assumedPortion: amount.size !== 1,
503|     };
504|   }
505|   if (amount.size !== 1) assumed = true;
506|   const grams = Math.min(5000, Math.max(1, round(serving.grams * q * amount.size)));
507|   const label = q === 1 ? serving.label : `${formatQty(q)} × ${serving.label}`;
508|   return { grams, quantity: q, portionLabel: amount.sizeWord ? `${label} (${amount.sizeWord.toLowerCase()})` : label, assumedPortion: assumed };
509| }
510| 
511| /** Grams of one piece when a serving counts pieces of this food ("1 huevo", "5 tostones"). */
512| function pieceOf(servings: { label: string; grams: number }[], food: Token[]): { grams: number; single: string | null } | null {
513|   const words = new Set(food.flatMap((t) => t.norm.split(' ')).map(singular));
514|   let best: { grams: number; single: string | null } | null = null;
515|   for (const s of servings) {
516|     const m = /^(\d+)\s+(\S+)/.exec(normalizeText(s.label));
517|     if (!m) continue;
518|     const n = Number(m[1]);
519|     if (n < 1 || !words.has(singular(m[2]))) continue;
520|     if (n === 1) return { grams: s.grams, single: s.label };
521|     best ??= { grams: s.grams / n, single: null };
522|   }
523|   return best;
524| }
525| 
526| function confidenceOf(ranked: Scored[]): VoiceConfidence {
527|   const [best, next] = ranked;
528|   if (!best) return 'low';
529|   const close = !!next && !next.exact && next.score >= best.score * 0.9;
530|   if (best.exact) return 'high';
531|   return best.prefix && !close ? 'medium' : 'low';
532| }
533| 
534| function entryById(catalog: VoiceCatalog, id: string) {
535|   return catalog.entries.find((e) => e.id === id) ?? null;
536| }
537| 
538| function makeItem(phrase: string, ranked: Scored[], amount: Amount, confidence?: VoiceConfidence): VoiceItem {
539|   const best = ranked[0]?.entry.item ?? null;
540|   const alternatives = ranked.slice(1, 5).map((r) => r.entry.item);
541|   if (!best) {
542|     return { phrase, food: null, alternatives, quantity: amount.quantity, grams: 0, portionLabel: '', assumedPortion: true, confidence: 'low', inside: [] };
543|   }
544|   return { phrase, food: best, alternatives, ...portion(best, amount), confidence: confidence ?? confidenceOf(ranked), inside: [] };
545| }
546| 
547| 
548| /** A sure item for a known food (used for the options of an ambiguous dish). */
549| function sureItem(catalog: VoiceCatalog, id: string, phrase: string, amount: Amount): VoiceItem | null {
550|   const entry = entryById(catalog, id);
551|   return entry ? makeItem(phrase, [{ entry, score: 100, exact: true, prefix: false }], amount, 'high') : null;
552| }
553| 
554| /**
555|  * The item for an ambiguous dish: no food, and both preparations to pick from. The amount said goes
556|  * to the moro, or to the rice when separate (the beans get their usual ladle, marked as assumed).
557|  */
558| function ambiguousChoice(catalog: VoiceCatalog, phrase: string, raw: string, amount: Amount): VoiceItem | null {
559|   const query = singularPhrase(phrase);
560|   const dish = AMBIGUOUS_DISHES.find((d) => d.phrases.some((p) => p === phrase || singularPhrase(p) === query));
561|   if (!dish) return null;
562|   const together = sureItem(catalog, dish.together, raw, amount);
563|   const rice = sureItem(catalog, dish.separate[0], raw, amount);
564|   const beans = sureItem(catalog, dish.separate[1], raw, defaultAmount());
565|   if (!together || !rice || !beans) return null;
566|   return {
567|     phrase: raw,
568|     food: null,
569|     alternatives: [],
570|     quantity: amount.quantity,
571|     grams: 0,
572|     portionLabel: '',
573|     assumedPortion: true,
574|     confidence: 'low',
575|     inside: [],
576|     choices: [
577|       { kind: 'together', items: [together] },
578|       { kind: 'separate', items: [rice, beans] },
579|     ],
580|   };
581| }
582| 
583| /** Items for the food words of one part of the sentence. */
584| function interpretPart(catalog: VoiceCatalog, amount: Amount): VoiceItem[] {
585|   const food = amount.food;
586|   if (food.length === 0) return [];
587|   const phrase = text(food);
588| 
589|   const combo = COMBOS.get(phrase);
590|   if (combo) {
591|     return combo.flatMap((id) => {
592|       const entry = entryById(catalog, id);
593|       return entry ? [makeItem(entry.item.name, [{ entry, score: 100, exact: true, prefix: false }], defaultAmount(), 'medium')] : [];
594|     });
595|   }
596| 
597|   // 0. A phrase said for two preparations: the user picks (unless it is exactly one of their own foods).
598|   const whole = rank(catalog, phrase);
599|   if (!(whole[0]?.exact && whole[0].entry.mine)) {
600|     const ambiguous = ambiguousChoice(catalog, phrase, rawText(food), amount);
601|     if (ambiguous) return [ambiguous];
602|   }
603| 
604|   // 1. The whole phrase: "arroz con pollo", "jugo de chinola".
605|   if (whole.length > 0 && (whole[0].exact || !food.some((t) => WITH.has(t.norm)))) {
606|     return [makeItem(rawText(food), whole, amount)];
607|   }
608| 
609|   // 2. "X con Y": Y is part of X when X's names mention it (mofongo con chicharrón); else its own item.
610|   const cut = food.findIndex((t) => WITH.has(t.norm));
611|   if (cut > 0) {
612|     const head = interpretPart(catalog, { ...amount, food: food.slice(0, cut) });
613|     const rest = interpretPart(catalog, readAmount(food.slice(cut + 1)));
614|     const main = head[0];
615|     if (!main?.food) return [...head, ...rest];
616|     const mainEntry = catalog.entries.find((e) => e.item.key === main.food!.key);
617|     const mainText = mainEntry?.texts.join(' ') ?? '';
618|     const companions = rest.filter((item) => {
619|       const words = singularPhrase(normalizeText(item.phrase)).split(' ');
620|       const included = words.every((w) => mainText.includes(w));
621|       if (included) main.inside.push(item.phrase);
622|       return !included;
623|     });
624|     return [...head, ...companions];
625|   }
626| 
627|   // 3. Fewer words: "pollo guisado de mi mamá" → "pollo guisado" (low confidence).
628|   for (let n = food.length - 1; n >= 1; n--) {
629|     const shorter = rank(catalog, text(food.slice(0, n)));
630|     if (shorter.length > 0) return [makeItem(rawText(food), shorter, amount, 'low')];
631|   }
632|   return [makeItem(rawText(food), [], amount)];
633| }
634| 
635| /** Foods, portions and meal in what the user said. Empty when nothing food-like was found. */
636| export function interpretMeal(said: string, catalog: VoiceCatalog): VoiceResult {
637|   const words = tokenize(said).map((t) => (t.kind === 'word' ? { ...t, norm: undiminish(t.norm, catalog.words) ?? t.norm } : t));
638|   const { tokens, meal } = clean(protect(words, catalog.protectedPhrases));
639|   const items = splitItems(tokens).flatMap((part) => interpretPart(catalog, readAmount(part)));
640|   return { items, meal };
641| }
```

### FILE: src/store/addSession.ts (commit 5a7fe86d)
```ts
 1| import { create } from 'zustand';
 2| 
 3| import type { MealType } from '../lib/types';
 4| 
 5| /**
 6|  * The food just saved from the search, for the confirmation shown back on `/add`. `portion` is what was logged («1 taza»,
 7|  * «2 × 1 unidad»), so the confirmation and its «Deshacer» say exactly which entry they are about (L2-02).
 8|  */
 9| export type AddedFood = { id: number; name: string; meal: MealType; date: string; portion: string };
10| 
11| type AddSessionState = {
12|   /** Every entry saved from this search visit, oldest first (what «Listo» offers to undo on Hoy). */
13|   added: AddedFood[];
14|   /** Grows on every save, so `/add` knows to show the confirmation and put the cursor back in the search. */
15|   nonce: number;
16|   /** The food screen saved an entry opened from `/add`. */
17|   record: (food: AddedFood) => void;
18|   /** «Deshacer» on the confirmation removed one of them. */
19|   forget: (id: number) => void;
20|   /** A new visit to `/add`, or «Listo». */
21|   reset: () => void;
22| };
23| 
24| /**
25|  * Logging several foods in a row (audit E1/X1, point 70): after «Agregar» the person stays in the search of the same meal,
26|  * with a confirmation, instead of being sent to Hoy after every food. Kept in memory only: the entries themselves are
27|  * already in the diary.
28|  */
29| export const useAddSession = create<AddSessionState>((set) => ({
30|   added: [],
31|   nonce: 0,
32|   record: (food) => set((s) => ({ added: [...s.added, food], nonce: s.nonce + 1 })),
33|   forget: (id) => set((s) => ({ added: s.added.filter((f) => f.id !== id) })),
34|   reset: () => set({ added: [] }),
35| }));
```

### FILE: src/store/plateDraft.ts (commit a08e1b25)
```ts
  1| import { create } from 'zustand';
  2| 
  3| import { kvDelete, kvGet, kvSet } from '../db/repo';
  4| import { addToPlate, PLATE_DRAFT_KV_KEY, sanitizePlateDraft, savedPlateDraft, type PlateDraftItem } from '../lib/plateDraft';
  5| import type { MealType } from '../lib/types';
  6| 
  7| /**
  8|  * The plate being put together (src/lib/plateDraft.ts). Outside the screen so foods can be picked on others.
  9|  * It is also kept on the device (see below), so it survives the app being closed before saving.
 10|  */
 11| type PlateDraftState = {
 12|   meal: MealType;
 13|   date: string;
 14|   items: PlateDraftItem[];
 15|   /** The foods came back from the device after the app was closed and have not been opened yet. */
 16|   restored: boolean;
 17|   /** Starts a new plate, or goes on with the restored one (then its own meal and day are kept). */
 18|   start: (meal: MealType, date: string) => void;
 19|   add: (item: PlateDraftItem) => void;
 20|   /** «Tu plato de ▾ Almuerzo»: the plate goes to another meal of the same day (point 77). */
 21|   setMeal: (meal: MealType) => void;
 22|   remove: (index: number) => void;
 23|   clear: () => void;
 24| };
 25| 
 26| export const usePlateDraft = create<PlateDraftState>((set, get) => ({
 27|   meal: 'lunch',
 28|   date: '',
 29|   items: [],
 30|   restored: false,
 31|   start: (meal, date) => {
 32|     touched = true;
 33|     if (get().restored && get().items.length > 0) set({ restored: false });
 34|     else set({ meal, date, items: [], restored: false });
 35|   },
 36|   add: (item) => {
 37|     touched = true;
 38|     set((s) => ({ items: addToPlate(s.items, item) }));
 39|   },
 40|   setMeal: (meal) => {
 41|     touched = true;
 42|     set({ meal });
 43|   },
 44|   remove: (index) => {
 45|     touched = true;
 46|     set((s) => ({ items: s.items.filter((_, i) => i !== index) }));
 47|   },
 48|   clear: () => {
 49|     touched = true;
 50|     set({ items: [], restored: false });
 51|   },
 52| }));
 53| 
 54| /*
 55|  * The plate is kept on the device (kv) ~0.3 s after the last change, and forgotten as soon as it is empty:
 56|  * saved to the diary, discarded, or every food removed. Data that is damaged or of another format is ignored.
 57|  */
 58| const SAVE_DELAY_MS = 300;
 59| let saveTimer: ReturnType<typeof setTimeout> | null = null;
 60| /** Set by any change made in this run, so a slow restore never overwrites what the user already did. */
 61| let touched = false;
 62| 
 63| function cancelPendingSave() {
 64|   if (saveTimer) clearTimeout(saveTimer);
 65|   saveTimer = null;
 66| }
 67| 
 68| usePlateDraft.subscribe((state, prev) => {
 69|   if (state.items === prev.items && state.meal === prev.meal && state.date === prev.date) return;
 70|   cancelPendingSave();
 71|   if (state.items.length === 0) {
 72|     kvDelete(PLATE_DRAFT_KV_KEY).catch((error) => console.warn('Plate draft not cleared', error));
 73|     return;
 74|   }
 75|   saveTimer = setTimeout(() => {
 76|     saveTimer = null;
 77|     const s = usePlateDraft.getState();
 78|     if (s.items.length === 0) return;
 79|     kvSet(PLATE_DRAFT_KV_KEY, savedPlateDraft(s.meal, s.date, s.items, Date.now())).catch((error) => console.warn('Plate draft not kept', error));
 80|   }, SAVE_DELAY_MS);
 81| });
 82| 
 83| /**
 84|  * At launch: brings back the plate kept from before the app was closed. A damaged or old-format one is
 85|  * removed; nothing is restored over a plate the user already started in this run.
 86|  */
 87| export async function restorePlateDraft(): Promise<boolean> {
 88|   try {
 89|     const raw = await kvGet<unknown>(PLATE_DRAFT_KV_KEY);
 90|     if (raw === null) return false;
 91|     const saved = sanitizePlateDraft(raw);
 92|     if (!saved) {
 93|       if (!touched) await kvDelete(PLATE_DRAFT_KV_KEY);
 94|       return false;
 95|     }
 96|     if (touched) return false;
 97|     usePlateDraft.setState({ meal: saved.meal, date: saved.date, items: saved.items, restored: true });
 98|     return true;
 99|   } catch (error) {
100|     console.warn('Plate draft not restored', error);
101|     return false;
102|   }
103| }
```

### FILE: src/store/recipeDraft.ts (commit 9770723f)
```ts
  1| import { create } from 'zustand';
  2| 
  3| import { kvDelete, kvGet, kvSet, type RecipeItem } from '../db/repo';
  4| import { RECIPE_DRAFT_KV_PREFIX, sanitizeRecipeDraft, type SavedRecipeDraft } from '../lib/validate';
  5| 
  6| /** Recipe being edited. Lives outside the screen so ingredients can be picked on other screens. */
  7| type RecipeDraftState = {
  8|   id?: number;
  9|   name: string;
 10|   servings: number;
 11|   /** What the user typed in the servings field (may be invalid while typing). */
 12|   servingsText: string;
 13|   /** Final cooked weight, as typed ('' = not weighed). */
 14|   cookedGramsText: string;
 15|   items: RecipeItem[];
 16|   dirty: boolean;
 17|   start: (draft?: { id?: number; name: string; servings: number; cookedGrams: number | null; items: RecipeItem[] }) => void;
 18|   /** Continues a draft kept from before the app was closed. */
 19|   resume: (saved: SavedRecipeDraft) => void;
 20|   update: (patch: Partial<Pick<RecipeDraftState, 'name' | 'servings' | 'servingsText' | 'cookedGramsText'>>) => void;
 21|   addItem: (item: RecipeItem) => void;
 22|   removeItem: (index: number) => void;
 23| };
 24| 
 25| export const useRecipeDraft = create<RecipeDraftState>((set) => ({
 26|   name: '',
 27|   servings: 1,
 28|   servingsText: '1',
 29|   cookedGramsText: '',
 30|   items: [],
 31|   dirty: false,
 32|   start: (draft) => {
 33|     cancelPendingSave();
 34|     set({
 35|       id: draft?.id,
 36|       name: draft?.name ?? '',
 37|       servings: draft?.servings ?? 1,
 38|       servingsText: String(draft?.servings ?? 1),
 39|       cookedGramsText: draft?.cookedGrams ? String(draft.cookedGrams) : '',
 40|       items: draft?.items ?? [],
 41|       dirty: false,
 42|     });
 43|   },
 44|   resume: (saved) =>
 45|     set({
 46|       id: saved.id ?? undefined,
 47|       name: saved.name,
 48|       servings: saved.servings,
 49|       servingsText: saved.servingsText,
 50|       cookedGramsText: saved.cookedGramsText,
 51|       items: saved.items,
 52|       dirty: true,
 53|     }),
 54|   update: (patch) => set({ ...patch, dirty: true }),
 55|   addItem: (item) => set((s) => ({ items: [...s.items, item], dirty: true })),
 56|   removeItem: (index) => set((s) => ({ items: s.items.filter((_, i) => i !== index), dirty: true })),
 57| }));
 58| 
 59| /*
 60|  * Unsaved changes are also kept on the device (kv), one slot per recipe, so they survive the app
 61|  * being closed. Written ~0.5 s after the last change; cleared on save, discard or delete.
 62|  */
 63| const SAVE_DELAY_MS = 500;
 64| let saveTimer: ReturnType<typeof setTimeout> | null = null;
 65| 
 66| export const recipeDraftKey = (id?: number | null) => `${RECIPE_DRAFT_KV_PREFIX}${id ?? 'new'}`;
 67| 
 68| function cancelPendingSave() {
 69|   if (saveTimer) clearTimeout(saveTimer);
 70|   saveTimer = null;
 71| }
 72| 
 73| useRecipeDraft.subscribe((state) => {
 74|   if (!state.dirty) return;
 75|   cancelPendingSave();
 76|   saveTimer = setTimeout(() => {
 77|     saveTimer = null;
 78|     const s = useRecipeDraft.getState();
 79|     if (!s.dirty) return;
 80|     const saved: SavedRecipeDraft = {
 81|       id: s.id ?? null,
 82|       name: s.name,
 83|       servings: s.servings,
 84|       servingsText: s.servingsText,
 85|       cookedGramsText: s.cookedGramsText,
 86|       items: s.items,
 87|       updatedAt: Date.now(),
 88|     };
 89|     kvSet(recipeDraftKey(s.id), saved).catch((error) => console.warn('Recipe draft not kept', error));
 90|   }, SAVE_DELAY_MS);
 91| });
 92| 
 93| /** The unsaved draft kept for this recipe (or for a new one), if any and still valid. */
 94| export async function loadSavedRecipeDraft(id?: number): Promise<SavedRecipeDraft | null> {
 95|   const saved = sanitizeRecipeDraft(await kvGet<unknown>(recipeDraftKey(id)));
 96|   return saved && (saved.id ?? undefined) === id ? saved : null;
 97| }
 98| 
 99| /** Forgets the kept draft of this recipe (after saving, discarding or deleting it). */
100| export function discardSavedRecipeDraft(id?: number): Promise<void> {
101|   cancelPendingSave();
102|   return kvDelete(recipeDraftKey(id));
103| }
```

## Pruebas existentes (solo nombres, sin contenido)
- src/__tests__/screens/addSession.test.tsx
- src/components/__tests__/hideNumbers.test.tsx
- src/components/macros/__tests__/MacrosScreen.test.tsx
- src/components/macros/__tests__/guestMacros.test.ts
- src/components/macros/__tests__/macrosChoiceLabels.test.tsx
- src/components/macros/__tests__/macrosSafetyNotes.test.tsx
- src/components/macros/__tests__/macrosUx.test.tsx
- src/components/macros/__tests__/macrosVisibleLocale.test.tsx
- src/lib/__tests__/bodyFat.test.ts
- src/lib/__tests__/compareFoods.test.ts
- src/lib/__tests__/defaultPortions.test.ts
- src/lib/__tests__/foodArt.test.ts
- src/lib/__tests__/foodCombos.test.ts
- src/lib/__tests__/foodPhotoMatch.test.ts
- src/lib/__tests__/foodQuality.test.ts
- src/lib/__tests__/foodRowLayout.test.ts
- src/lib/__tests__/genericFoods.test.ts
- src/lib/__tests__/hideNumbers.test.ts
- src/lib/__tests__/localNutrients.test.ts
- src/lib/__tests__/macrosEstimator.test.ts
- src/lib/__tests__/mealSlots.test.ts
- src/lib/__tests__/menuShare.test.ts
- src/lib/__tests__/plate.test.ts
- src/lib/__tests__/plateDraft.test.ts
- src/lib/__tests__/recipeDraft.test.ts
- src/lib/__tests__/suggest.test.ts
- src/lib/__tests__/voice.test.ts

