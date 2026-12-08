# Come Feliz — paquete 04-suplementos: Suplementos

Candidato: `wt/cand18` (65185ba7). Parte 1 de 1 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/my-supplements.tsx
- src/app/supplement.tsx
- src/app/supplements.tsx
- src/components/SupplementCategoryIcon.tsx
- src/components/supplementImages.ts
- src/components/supplementsEditorial.tsx
- src/data/supplementsFeatured.ts
- src/lib/supplementCatalog.ts
- src/lib/supplementDisplay.ts
- src/lib/supplementWording.ts
- src/lib/supplements.ts
- src/lib/supplementsTaking.ts
- src/lib/useSupplementsTaking.ts
- src/data/supplements/batch-01.json [SOLO 2 ENTRADAS DE MUESTRA de ~512; numeración de líneas = de esta muestra]

---

### FILE: src/app/my-supplements.tsx (commit 674a5ae5)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useFocusEffect } from 'expo-router';
  3| import { useCallback, useMemo, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, ScrollView, Share, Switch, View } from 'react-native';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| 
  8| import {
  9|   BodyText,
 10|   Meta,
 11|   SuppButton,
 12|   SuppHeader,
 13|   SuppHeading,
 14|   SuppList,
 15|   SuppNotice,
 16|   SuppSection,
 17|   useControlColor,
 18|   useSuppMetrics,
 19| } from '../components/supplementsEditorial';
 20| import { SWITCH_THUMB } from '../components/ui';
 21| import { Text } from '../components/typography';
 22| import { currentLocale } from '../i18n';
 23| import { todayKey } from '../lib/dates';
 24| import { formatTime } from '../lib/format';
 25| import { ensurePermission } from '../lib/notifications';
 26| import { supplementById } from '../lib/supplementCatalog';
 27| import { shownEvidence, supplementName, type Supplement } from '../lib/supplements';
 28| import { canAddToSupplementList, supplementsShareText } from '../lib/supplementsTaking';
 29| import { useSupplementsTaking } from '../lib/useSupplementsTaking';
 30| import { useApp } from '../store/app';
 31| import { CONTENT_MAX_WIDTH, type, useColors } from '../theme';
 32| 
 33| const STEP = 15;
 34| 
 35| /** Round button (±15 min) of the reminder time: 48 dp. */
 36| function StepButton({ icon, label, onPress }: { icon: 'remove-circle-outline' | 'add-circle-outline'; label: string; onPress: () => void }) {
 37|   const c = useColors();
 38|   return (
 39|     <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
 40|       <Ionicons name={icon} size={28} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
 41|     </Pressable>
 42|   );
 43| }
 44| 
 45| /**
 46|  * «Mis suplementos» (audit point 44): what the person says they take (kept only on this phone), an optional daily reminder, the
 47|  * cautions each of their entries already carries (a neutral list: no new medical logic), and a text to share with their doctor.
 48|  */
 49| export default function MySupplementsScreen() {
 50|   const { t } = useTranslation();
 51|   const c = useColors();
 52|   const control = useControlColor();
 53|   const insets = useSafeAreaInsets();
 54|   const { pad, narrow } = useSuppMetrics();
 55|   const locale = currentLocale();
 56|   const { state, reload, setTaking, setReminder } = useSupplementsTaking();
 57|   // Point 32: as on the entry screen, the pregnancy and breastfeeding warning is left out only for a man's profile.
 58|   const sex = useApp((st) => st.profile?.sex);
 59|   const [denied, setDenied] = useState(false);
 60|   useFocusEffect(
 61|     useCallback(() => {
 62|       void reload();
 63|     }, [reload]),
 64|   );
 65| 
 66|   const entries = useMemo(
 67|     () => (state && state !== 'unavailable' ? state.ids.map((id) => supplementById(id)).filter((s): s is Supplement => !!s) : []),
 68|     [state],
 69|   );
 70|   // L2-12: an id the catalog no longer has (an entry retired in an update) is never dropped silently: it stays listed, marked
 71|   // «Ya no está en el catálogo», until the person removes it. Nothing is deleted on its own.
 72|   const retired = useMemo(() => (state && state !== 'unavailable' ? state.ids.filter((id) => !supplementById(id)) : []), [state]);
 73|   const goBack = () => (router.canGoBack() ? router.back() : router.replace('/supplements'));
 74| 
 75|   const share = async () => {
 76|     const message = supplementsShareText(
 77|       entries.map((s) => supplementName(s, locale)),
 78|       { title: t('supplements.mine.shareTitle'), intro: t('supplements.mine.shareIntro'), dateLabel: t('supplements.mine.shareDate'), coachLine: t('supplements.coachLine'), notice: t('supplements.notice') },
 79|       todayKey(),
 80|     );
 81|     try {
 82|       await Share.share({ message });
 83|     } catch {
 84|       /* the person closed the share sheet or this device has none */
 85|     }
 86|   };
 87| 
 88|   const toggleReminder = async (on: boolean) => {
 89|     if (!state || state === 'unavailable') return;
 90|     setDenied(false);
 91|     if (on && !(await ensurePermission())) setDenied(true);
 92|     await setReminder({ ...state.reminder, enabled: on });
 93|   };
 94|   const moveReminder = (delta: number) => {
 95|     if (!state || state === 'unavailable') return;
 96|     const total = (((state.reminder.hour * 60 + state.reminder.minute + delta) % 1440) + 1440) % 1440;
 97|     void setReminder({ ...state.reminder, hour: Math.floor(total / 60), minute: total % 60 });
 98|   };
 99| 
100|   const content = { width: '100%' as const, maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' as const, paddingHorizontal: pad, paddingTop: narrow ? 18 : 20, paddingBottom: 32 + insets.bottom, gap: 24 };
101| 
102|   let body;
103|   if (state === null) {
104|     body = null;
105|   } else if (state === 'unavailable') {
106|     body = <BodyText>{t('supplements.mine.unavailable')}</BodyText>;
107|   } else {
108|     const { reminder } = state;
109|     body = (
110|       <>
111|         {entries.length === 0 && retired.length === 0 ? (
112|           <View style={{ gap: 12 }}>
113|             <BodyText>{t('supplements.mine.empty')}</BodyText>
114|             <SuppButton title={t('supplements.mine.seeCatalog')} onPress={() => router.replace('/supplements')} />
115|           </View>
116|         ) : (
117|           <View testID="my-supplements-list">
118|             {entries.map((s, i) => (
119|               <View key={s.id} testID="my-supplement-row" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.edBorder, minHeight: 64 }}>
120|                 <Pressable
121|                   onPress={() => router.push({ pathname: '/supplement', params: { id: s.id } })}
122|                   accessibilityRole="button"
123|                   accessibilityLabel={t('supplements.ed.openEntry', { name: supplementName(s, locale) })}
124|                   style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: 64, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
125|                 >
126|                   <Text style={{ color: c.text, ...type.subtitle }}>{supplementName(s, locale)}</Text>
127|                   {s.risk ? (
128|                     // Kept from a list saved before risk-flagged entries were blocked (owner, 7 Dec 2026): marked, no reminder, removable.
129|                     <View testID="my-supplement-risk" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 2 }}>
130|                       <Ionicons name="warning-outline" size={18} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
131|                       <Text style={{ flex: 1, minWidth: 0, color: c.text, ...type.bodySmall }}>
132|                         {`${t(s.risk === 'prohibido-dopaje' ? 'supplements.risk.banned.label' : 'supplements.risk.high.label')}. ${t('supplements.mine.blockedInList')}`}
133|                       </Text>
134|                     </View>
135|                   ) : shownEvidence(s.evidence) ? (
136|                     <Meta>{t(`supplements.evidence.${s.evidence}`)}</Meta>
137|                   ) : null}
138|                 </Pressable>
139|                 <Pressable
140|                   testID="my-supplement-remove"
141|                   onPress={() => void setTaking(s.id, false)}
142|                   accessibilityRole="button"
143|                   accessibilityLabel={t('supplements.mine.removeA11y', { name: supplementName(s, locale) })}
144|                   style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingHorizontal: 10, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
145|                 >
146|                   <Text style={{ color: c.edPeach, ...type.bodyStrong, textDecorationLine: 'underline' }}>{t('supplements.mine.remove')}</Text>
147|                 </Pressable>
148|               </View>
149|             ))}
150|             {retired.map((id) => (
151|               <View key={id} testID="my-supplement-retired" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: entries.length === 0 && id === retired[0] ? 0 : 1, borderTopColor: c.edBorder, minHeight: 64 }}>
152|                 <View style={{ flex: 1, minWidth: 0, paddingVertical: 8 }}>
153|                   <Text style={{ color: c.text, ...type.subtitle }}>{id}</Text>
154|                   <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 2 }}>
155|                     <Ionicons name="information-circle-outline" size={18} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
156|                     <Text style={{ flex: 1, minWidth: 0, color: c.text, ...type.bodySmall }}>{t('supplements.mine.retired')}</Text>
157|                   </View>
158|                 </View>
159|                 <Pressable
160|                   testID="my-supplement-retired-remove"
161|                   onPress={() => void setTaking(id, false)}
162|                   accessibilityRole="button"
163|                   accessibilityLabel={t('supplements.mine.removeA11y', { name: id })}
164|                   style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingHorizontal: 10, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
165|                 >
166|                   <Text style={{ color: c.edPeach, ...type.bodyStrong, textDecorationLine: 'underline' }}>{t('supplements.mine.remove')}</Text>
167|                 </Pressable>
168|               </View>
169|             ))}
170|           </View>
171|         )}
172| 
173|         {entries.length > 0 ? (
174|           <SuppSection title={t('supplements.mine.interactionsTitle')} accent>
175|             <Meta>{t('supplements.mine.interactionsNote')}</Meta>
176|             {entries.map((s) => (
177|               <View key={s.id} testID="my-supplement-cautions" style={{ gap: 8 }}>
178|                 <Text style={{ color: c.text, ...type.bodyStrong }}>{supplementName(s, locale)}</Text>
179|                 <Meta>{t('supplements.mine.cautionsOf')}</Meta>
180|                 <SuppList items={s.cautions[locale]} />
181|                 {s.pregnancy && sex !== 'male' ? (
182|                   <>
183|                     <Meta>{t('supplements.ed.pregnancyTitle')}</Meta>
184|                     <SuppList items={[s.pregnancy.text[locale]]} />
185|                   </>
186|                 ) : null}
187|                 {s.interactions ? (
188|                   <>
189|                     <Meta>{t('supplements.mine.interactionsOf')}</Meta>
190|                     <SuppList items={s.interactions[locale]} />
191|                   </>
192|                 ) : null}
193|               </View>
194|             ))}
195|           </SuppSection>
196|         ) : null}
197| 
198|         <SuppSection title={t('supplements.mine.reminderTitle')} rules>
199|           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
200|             <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('supplements.mine.reminderSwitchA11y')}</Text>
201|             <Switch
202|               testID="my-supplements-reminder-switch"
203|               value={reminder.enabled}
204|               onValueChange={(on) => void toggleReminder(on)}
205|               trackColor={{ true: c.edPeach, false: control }}
206|               {...SWITCH_THUMB}
207|               accessibilityLabel={t('supplements.mine.reminderSwitchA11y')}
208|             />
209|           </View>
210|           {reminder.enabled ? (
211|             <>
212|               <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
213|                 <Text style={{ flex: 1, color: c.text, ...type.body }}>{t('supplements.mine.reminderTime')}</Text>
214|                 <StepButton icon="remove-circle-outline" label={t('supplements.mine.reminderEarlier')} onPress={() => moveReminder(-STEP)} />
215|                 <Text testID="my-supplements-reminder-time" accessibilityLiveRegion="polite" style={{ color: c.text, ...type.numMd, minWidth: 72, textAlign: 'center' }}>
216|                   {formatTime(reminder.hour, reminder.minute)}
217|                 </Text>
218|                 <StepButton icon="add-circle-outline" label={t('supplements.mine.reminderLater')} onPress={() => moveReminder(STEP)} />
219|               </View>
220|               {!entries.some((s) => canAddToSupplementList(s.id)) ? <Meta>{t('supplements.mine.reminderNeedsOne')}</Meta> : null}
221|               {denied ? <Meta>{t('supplements.mine.reminderDenied')}</Meta> : null}
222|               <Meta>{t('supplements.mine.reminderQuiet')}</Meta>
223|             </>
224|           ) : null}
225|         </SuppSection>
226| 
227|         {entries.length > 0 ? <SuppButton title={t('supplements.mine.share')} onPress={() => void share()} /> : null}
228|       </>
229|     );
230|   }
231| 
232|   return (
233|     <View style={{ flex: 1, backgroundColor: c.edBackground }}>
234|       <Stack.Screen options={{ headerShown: false }} />
235|       <SuppHeader onBack={goBack} />
236|       <ScrollView testID="my-supplements-scroll" contentContainerStyle={content} keyboardShouldPersistTaps="handled">
237|         <View>
238|           <SuppHeading title={t('supplements.mine.title')} lede={<Meta>{t('supplements.mine.lede')}</Meta>} />
239|           <Meta style={{ marginBottom: 8 }}>{t('supplements.coachLine')}</Meta>
240|           <SuppNotice label={t('supplements.ed.generalInfo')} flush />
241|           <Meta style={{ marginTop: 12 }}>{t('supplements.mine.localOnly')}</Meta>
242|         </View>
243|         {body}
244|       </ScrollView>
245|     </View>
246|   );
247| }
248| 
```

### FILE: src/app/supplement.tsx (commit 3492f0a8)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack, useLocalSearchParams } from 'expo-router';
  3| import { useTranslation } from 'react-i18next';
  4| import { Platform, Pressable, ScrollView, View } from 'react-native';
  5| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  6| 
  7| import { SupplementCategoryIcon } from '../components/SupplementCategoryIcon';
  8| import { approvedSupplementPhoto } from '../components/supplementImages';
  9| import {
 10|   BodyText,
 11|   Meta,
 12|   SuppButton,
 13|   SuppH2,
 14|   SuppHeader,
 15|   SuppHeading,
 16|   SuppLink,
 17|   SuppList,
 18|   SuppNotice,
 19|   SuppPhoto,
 20|   SuppSection,
 21|   useSuppMetrics,
 22| } from '../components/supplementsEditorial';
 23| import { Text } from '../components/typography';
 24| import { currentLocale } from '../i18n';
 25| import { openPage } from '../lib/links';
 26| import { useSupplementsTaking } from '../lib/useSupplementsTaking';
 27| import { allSupplements, supplementById } from '../lib/supplementCatalog';
 28| import { citationTitle, displaySubtitle, distinctNames, evidenceRow, isEvidenceFirst, isPdfUrl, linkSuffixKey, keepCitationTail, keepGroups, latinNames, primarySource, shownAka, sourceType, splitItalic, splitTitle, type SourceType } from '../lib/supplementDisplay';
 29| import { isDsldSearchUrl, isManufacturerOnly, relatedSupplements, shownEvidence, shownUses, sourceDisplayName, supplementName, type Supplement, type SupplementRef, type SupplementSource } from '../lib/supplements';
 30| import { useApp } from '../store/app';
 31| import { CONTENT_MAX_WIDTH, type, useColors } from '../theme';
 32| 
 33| const SOURCE_TYPE_KEY: Record<SourceType, string> = {
 34|   label: 'supplements.ed.sourceTypeLabel',
 35|   publication: 'supplements.ed.sourceTypePublication',
 36|   document: 'supplements.ed.sourceTypeDocument',
 37| };
 38| 
 39| /** Text with the entry's scientific names in italics. */
 40| function RichText({ text, names }: { text: string; names: readonly string[] }) {
 41|   return (
 42|     <BodyText>
 43|       {splitItalic(text, names).map((p, i) => (
 44|         <Text key={i} style={p.italic ? { fontStyle: 'italic' } : undefined}>
 45|           {p.italic ? p.text : keepGroups(p.text)}
 46|         </Text>
 47|       ))}
 48|     </BodyText>
 49|   );
 50| }
 51| 
 52| /** The warning card of a risk-flagged entry (point 30): first thing under the title, with the anti-doping note. */
 53| function RiskCard({ risk }: { risk: NonNullable<Supplement['risk']> }) {
 54|   const { t } = useTranslation();
 55|   const c = useColors();
 56|   const k = risk === 'prohibido-dopaje' ? 'banned' : 'high';
 57|   const title = t(`supplements.risk.${k}.title`);
 58|   const body = t(`supplements.risk.${k}.body`);
 59|   const doping = t('supplements.risk.antidoping');
 60|   return (
 61|     <View
 62|       testID="supplement-risk-card"
 63|       accessible
 64|       accessibilityRole="alert"
 65|       accessibilityLabel={`${title}. ${body} ${doping}`}
 66|       style={{ borderWidth: 2, borderColor: c.edPeach, borderRadius: 13, backgroundColor: c.edCard, padding: 16, gap: 10, marginBottom: 24 }}
 67|     >
 68|       <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
 69|         <Ionicons name="warning-outline" size={24} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
 70|         <Text style={{ flex: 1, minWidth: 0, color: c.text, ...type.subtitle, fontWeight: '600' }}>{title}</Text>
 71|       </View>
 72|       <BodyText>{body}</BodyText>
 73|       <Meta>{doping}</Meta>
 74|     </View>
 75|   );
 76| }
 77| 
 78| /** «Relacionados» (point 43): up to four entries of the same category, never a risk-flagged one. */
 79| function Related({ items, locale }: { items: readonly Supplement[]; locale: 'es' | 'en' }) {
 80|   const { t } = useTranslation();
 81|   const c = useColors();
 82|   if (items.length === 0) return null;
 83|   return (
 84|     <SuppSection title={t('supplements.relatedTitle')}>
 85|       <View testID="supplement-related">
 86|         {items.map((e, i) => (
 87|           <Pressable
 88|             key={e.id}
 89|             onPress={() => router.push({ pathname: '/supplement', params: { id: e.id } })}
 90|             accessibilityRole="button"
 91|             accessibilityLabel={t('supplements.ed.openEntry', { name: supplementName(e, locale) })}
 92|             style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.edBorder, opacity: pressed ? 0.7 : 1 })}
 93|           >
 94|             <View style={{ flex: 1, minWidth: 0 }}>
 95|               <Text style={{ color: c.text, ...type.bodyStrong }}>{supplementName(e, locale)}</Text>
 96|               {shownEvidence(e.evidence) ? <Meta>{t(`supplements.evidence.${e.evidence}`)}</Meta> : null}
 97|             </View>
 98|             <Ionicons name="arrow-forward" size={20} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
 99|           </Pressable>
100|         ))}
101|       </View>
102|     </SuppSection>
103|   );
104| }
105| 
106| /**
107|  * «Lo tomo» (point 44): marks the entry in the person's own list, kept only on this phone. Hidden when this phone has no profile
108|  * owner to keep a list for, and while it loads. A risk-flagged entry cannot be marked (owner, 7 Dec 2026, option A): a short
109|  * neutral note takes the button's place; if an older list already has it, it can be removed here or in «Mis suplementos».
110|  */
111| function TakeToggle({ id, name, risky }: { id: string; name: string; risky: boolean }) {
112|   const { t } = useTranslation();
113|   const c = useColors();
114|   const { state, setTaking } = useSupplementsTaking();
115|   if (risky) {
116|     const kept = state !== null && state !== 'unavailable' && state.ids.includes(id);
117|     return (
118|       <View testID="supplement-take-blocked" style={{ marginBottom: 24, gap: 4 }}>
119|         <Text style={{ color: c.text, ...type.body }}>{t('supplements.mine.blockedNote')}</Text>
120|         {kept ? (
121|           <Pressable
122|             testID="supplement-remove-blocked"
123|             onPress={() => void setTaking(id, false)}
124|             accessibilityRole="button"
125|             accessibilityLabel={t('supplements.mine.removeA11y', { name })}
126|             style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
127|           >
128|             <Text style={{ color: c.edPeach, ...type.bodyStrong, textDecorationLine: 'underline' }}>{t('supplements.mine.remove')}</Text>
129|           </Pressable>
130|         ) : null}
131|       </View>
132|     );
133|   }
134|   if (state === null || state === 'unavailable') return null;
135|   const on = state.ids.includes(id);
136|   return (
137|     <View style={{ marginBottom: 24, gap: 4 }}>
138|       <Pressable
139|         testID="supplement-take-toggle"
140|         onPress={() => void setTaking(id, !on)}
141|         accessibilityRole="switch"
142|         accessibilityLabel={t('supplements.mine.takeA11y', { name })}
143|         accessibilityState={{ checked: on }}
144|         style={({ pressed }) => ({ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: 13, borderWidth: on ? 2 : 1, borderColor: on ? c.edPeach : c.edBorder, backgroundColor: c.edCard, opacity: pressed ? 0.8 : 1 })}
145|       >
146|         <Ionicons name={on ? 'checkbox' : 'square-outline'} size={26} color={on ? c.edPeach : c.text} accessibilityElementsHidden importantForAccessibility="no" />
147|         <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('supplements.mine.take')}</Text>
148|       </Pressable>
149|       {on ? (
150|         <Pressable
151|           testID="supplement-open-mine"
152|           onPress={() => router.push('/my-supplements')}
153|           accessibilityRole="button"
154|           accessibilityLabel={t('supplements.mine.open')}
155|           style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
156|         >
157|           <Meta style={{ textDecorationLine: 'underline' }}>{t('supplements.mine.open')}</Meta>
158|         </Pressable>
159|       ) : null}
160|     </View>
161|   );
162| }
163| 
164| /** One entry: the design's template (approved 27 Nov 2026), filled from the catalog. The same screen serves every supplement. */
165| export default function SupplementScreen() {
166|   const { t } = useTranslation();
167|   const c = useColors();
168|   const insets = useSafeAreaInsets();
169|   const { pad, narrow } = useSuppMetrics();
170|   const locale = currentLocale();
171|   const { id } = useLocalSearchParams<{ id?: string }>();
172|   const s = typeof id === 'string' ? supplementById(id) : undefined;
173|   // Point 32: the pregnancy and breastfeeding block is hidden only when the profile is a man's (shown with no profile).
174|   const sex = useApp((st) => st.profile?.sex);
175| 
176|   const goBack = () => (router.canGoBack() ? router.back() : router.replace('/supplements'));
177|   const content = {
178|     width: '100%' as const,
179|     maxWidth: CONTENT_MAX_WIDTH,
180|     alignSelf: 'center' as const,
181|     paddingHorizontal: pad,
182|     paddingTop: narrow ? 18 : 20,
183|     paddingBottom: 32 + insets.bottom,
184|   };
185|   const accentLine = { color: c.edPeach, ...type.bodyStrong };
186| 
187|   if (!s) {
188|     return (
189|       <View style={{ flex: 1, backgroundColor: c.edBackground }}>
190|         <Stack.Screen options={{ headerShown: false }} />
191|         <SuppHeader onBack={goBack} />
192|         <ScrollView contentContainerStyle={[content, { gap: 16 }]}>
193|           <SuppH2>{t('supplements.notFound')}</SuppH2>
194|           <SuppButton title={t('supplements.backToList')} onPress={() => router.replace('/supplements')} />
195|         </ScrollView>
196|       </View>
197|     );
198|   }
199| 
200|   const names = latinNames(s);
201|   const photo = approvedSupplementPhoto(s.id);
202|   const first = isEvidenceFirst(s.id);
203|   const { title, subtitle: nameSubtitle } = splitTitle(supplementName(s, locale));
204|   const { subtitle, names: subtitleNames, namesFirst } = displaySubtitle(s.id, locale, { subtitle: nameSubtitle, names });
205|   const row = evidenceRow(s.id, s.evidence, locale);
206|   // Owner's decision (7 Dec 2026): only «fuerte» and «moderada» are named on screen, for the entry and for each use.
207|   const level = shownEvidence(s.evidence);
208|   const uses = shownUses(s.evidenceByUse);
209|   const evidenceSource = primarySource(s);
210|   const doseSource = s.dose ? s.sources.find((x) => x.url === s.dose?.source) : undefined;
211|   const related = relatedSupplements(allSupplements(), s, locale);
212| 
213|   const sourceNames = distinctNames(s.sources.map((src) => citationTitle(s.id, src.url, locale, sourceDisplayName(src, t, locale))));
214|   const sourceLink = (src: SupplementSource) => {
215|     const name = sourceNames[s.sources.indexOf(src)] ?? sourceDisplayName(src, t, locale);
216|     const pdf = isPdfUrl(src.url);
217|     return (
218|       <SuppLink
219|         label={pdf ? `${keepCitationTail(name)}${t('supplements.ed.pdfSuffix')}` : keepCitationTail(name)}
220|         accessibilityLabel={t('supplements.sourceA11y', { name }) + t(linkSuffixKey(pdf, Platform.OS))}
221|         onPress={() => void openPage(src.url)}
222|       />
223|     );
224|   };
225| 
226|   // The citation of a per-field block (points 29, 31, 32): its own name and link, apart from the entry's sources.
227|   const refLink = (r: SupplementRef, key?: number) => {
228|     const pdf = isPdfUrl(r.url);
229|     return (
230|       <SuppLink
231|         key={key}
232|         label={pdf ? `${keepCitationTail(r.name)}${t('supplements.ed.pdfSuffix')}` : keepCitationTail(r.name)}
233|         accessibilityLabel={t('supplements.sourceA11y', { name: r.name }) + t(linkSuffixKey(pdf, Platform.OS))}
234|         onPress={() => void openPage(r.url)}
235|       />
236|     );
237|   };
238| 
239|   const optional: { key: string; title: string; items?: readonly string[]; text?: string }[] = [];
240|   if (s.howToTake) optional.push({ key: 'how', title: t('supplements.howToTakeTitle'), text: s.howToTake[locale] });
241|   if (s.sideEffects) optional.push({ key: 'side', title: t('supplements.sideEffectsTitle'), items: s.sideEffects[locale] });
242|   if (s.interactions) optional.push({ key: 'inter', title: t('supplements.interactionsTitle'), items: s.interactions[locale] });
243|   if (s.foods) optional.push({ key: 'foods', title: t('supplements.foodsTitle'), text: s.foods[locale] });
244|   if (s.forms) optional.push({ key: 'forms', title: t('supplements.formsTitle'), text: s.forms[locale] });
245| 
246|   const aka = shownAka(s, locale);
247|   const terms =
248|     aka.length > 0 ? (
249|       <Meta>
250|         {t('supplements.ed.searchTerms')}
251|         {splitItalic(aka.join(', '), names).map((p, i) => (
252|           <Text key={i} style={p.italic ? { fontStyle: 'italic' } : undefined}>
253|             {p.italic ? p.text : keepGroups(p.text)}
254|           </Text>
255|         ))}
256|       </Meta>
257|     ) : null;
258| 
259|   const whatSection = (
260|     <SuppSection title={t('supplements.whatTitle')}>
261|       <RichText text={s.what[locale]} names={names} />
262|     </SuppSection>
263|   );
264| 
265|   const evidenceSection = (
266|     <SuppSection title={row ? '' : t('supplements.evidenceTitle')} hideTitle={!!row}>
267|       {row ? (
268|         <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
269|           <SuppH2 style={{ flexShrink: 1 }}>{row.title}</SuppH2>
270|           {row.level ? (
271|             <Text accessibilityRole="text" style={accentLine}>
272|               {row.level}
273|             </Text>
274|           ) : null}
275|         </View>
276|       ) : level ? (
277|         <Text testID="supplement-evidence-level" accessibilityRole="text" style={accentLine}>
278|           {t(`supplements.evidence.${level}`)}
279|         </Text>
280|       ) : null}
281|       <BodyText>{s.evidenceNote[locale]}</BodyText>
282|       {sourceLink(evidenceSource)}
283|       {level ? <Meta>{t('supplements.ed.levelNote')}</Meta> : null}
284|       {uses.length > 0 ? (
285|         <View testID="supplement-evidence-by-use" style={{ gap: 16, marginTop: 8 }}>
286|           <Text accessibilityRole="header" style={{ color: c.text, ...type.bodyStrong }}>
287|             {t('supplements.ed.byUseTitle')}
288|           </Text>
289|           {uses.map((u, i) => (
290|             <View key={i} style={{ gap: 4 }}>
291|               <Text style={{ color: c.text, ...type.bodyStrong }}>{u.use[locale]}</Text>
292|               <Text style={accentLine}>{t(`supplements.evidence.${u.level}`)}</Text>
293|               <BodyText>{u.note[locale]}</BodyText>
294|               {refLink(u.source)}
295|             </View>
296|           ))}
297|           <Meta>{t('supplements.ed.byUseNote')}</Meta>
298|         </View>
299|       ) : null}
300|     </SuppSection>
301|   );
302| 
303|   // Point 31: the official UL as numbers from the data (never typed into a text), hidden with every other amount while in review.
304|   const ul = s.upperLimit;
305|   const ulSection =
306|     !s.inReview && ul && (ul.status === 'official' || ul.status === 'not-established') ? (
307|       <SuppSection title={t('supplements.ed.ulTitle')}>
308|         <View testID="supplement-ul" style={{ gap: 8 }}>
309|           {ul.status === 'official' ? (
310|             <>
311|               {ul.groups.map((g, i) => (
312|                 <BodyText key={i} style={{ fontWeight: '600' }}>
313|                   {t('supplements.ed.ulRow', {
314|                     group: g.toAge !== undefined ? t('supplements.ed.ulRange', { from: g.fromAge, to: g.toAge }) : t('supplements.ed.ulFrom', { from: g.fromAge }),
315|                     value: g.value,
316|                     unit: ul.unit,
317|                     nutrient: ul.nutrient[locale],
318|                   })}
319|                 </BodyText>
320|               ))}
321|               <Meta>{ul.scope === 'total' ? t('supplements.ed.ulScopeTotal') : t('supplements.ed.ulScopeSupplemental', { nutrient: ul.nutrient[locale] })}</Meta>
322|               <Meta>{t('supplements.ed.ulNote')}</Meta>
323|             </>
324|           ) : (
325|             <BodyText>{t('supplements.ed.ulNotEstablished')}</BodyText>
326|           )}
327|           {refLink(ul.source)}
328|         </View>
329|       </SuppSection>
330|     ) : null;
331| 
332|   // An entry under professional review shows no amounts at all (audit T06–T10): the amount text is not
333|   // yet backed by its cited source.
334|   const doseSection = s.inReview ? (
335|     <SuppSection title={t('supplements.ed.inReviewTitle')} rules>
336|       <BodyText style={{ fontWeight: '600' }}>{t('supplements.ed.inReviewBody')}</BodyText>
337|     </SuppSection>
338|   ) : s.dose ? (
339|     <SuppSection title={t(`supplements.ed.doseTitleKind.${s.dose.kind}`)} rules>
340|       {s.dose.kind === 'reference' ? (
341|         <Text accessibilityRole="text" style={accentLine}>
342|           {t(`supplements.doseKind.${s.dose.kind}`)}
343|         </Text>
344|       ) : null}
345|       <BodyText style={{ fontWeight: '600' }}>{s.dose.text[locale]}</BodyText>
346|       <Meta>
347|         {doseSource?.kind === 'fabricante'
348|           ? t('supplements.ed.doseNoteLabel')
349|           : t('supplements.doseNote', { source: doseSource ? sourceDisplayName(doseSource, t, locale) : '' })}
350|       </Meta>
351|       {/* A DSLD search page lists many labels, so «the linked label» would not be true there (point 28). */}
352|       {s.dose.kind === 'label' ? <Meta>{t(doseSource && isDsldSearchUrl(doseSource.url) ? 'supplements.ed.doseLabelSearch' : 'supplements.ed.doseLabelLinked')}</Meta> : null}
353|       {doseSource ? sourceLink(doseSource) : null}
354|     </SuppSection>
355|   ) : null;
356| 
357|   const cautionsSection = (
358|     <SuppSection title={t('supplements.cautionsTitle')} accent>
359|       <SuppList items={s.cautions[locale]} />
360|     </SuppSection>
361|   );
362| 
363|   const pregnancySection =
364|     s.pregnancy && sex !== 'male' ? (
365|       <SuppSection title={t('supplements.ed.pregnancyTitle')} accent>
366|         <View testID="supplement-pregnancy" style={{ gap: 8 }}>
367|           <BodyText>{s.pregnancy.text[locale]}</BodyText>
368|           {s.pregnancy.sources.map((r, i) => refLink(r, i))}
369|         </View>
370|       </SuppSection>
371|     ) : null;
372| 
373|   const manufacturerLine = isManufacturerOnly(s) ? (
374|     <Text accessibilityRole="text" style={[accentLine, { borderLeftWidth: 2, borderLeftColor: c.edPeach, paddingLeft: 14, marginBottom: 24 }]}>
375|       {t('supplements.manufacturerBadge')}
376|     </Text>
377|   ) : null;
378| 
379|   // Without an approved photograph: the category icon (point 46) beside the approved «Sin fotografía individual.» line.
380|   const noPhoto = (
381|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 }}>
382|       <SupplementCategoryIcon category={s.category} size={40} />
383|       <Meta style={{ flex: 1, minWidth: 0 }}>{t('supplements.ed.noPhoto')}</Meta>
384|     </View>
385|   );
386| 
387|   const riskCard = s.risk ? <RiskCard risk={s.risk} /> : null;
388|   const coachLine = <Meta style={{ marginBottom: 8 }}>{t('supplements.coachLine')}</Meta>;
389| 
390|   const tail = (
391|     <>
392|       <SuppSection title={t('supplements.usedForTitle')}>
393|         <SuppList items={s.usedFor[locale]} />
394|       </SuppSection>
395| 
396|       {optional.map((o) => (
397|         <SuppSection key={o.key} title={o.title}>
398|           {o.items ? <SuppList items={o.items} /> : <RichText text={o.text ?? ''} names={names} />}
399|         </SuppSection>
400|       ))}
401|     </>
402|   );
403| 
404|   const sourcesAndExit = (
405|     <>
406|       <SuppSection title={t('supplements.sourcesTitle')}>
407|         <View>
408|           {s.sources.map((src, i) => (
409|             <View key={i} style={i > 0 ? { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: c.edBorder } : undefined}>
410|               <Meta>{t(SOURCE_TYPE_KEY[sourceType(src)])}</Meta>
411|               {sourceLink(src)}
412|             </View>
413|           ))}
414|         </View>
415|       </SuppSection>
416| 
417|       <Related items={related} locale={locale} />
418| 
419|       <SuppButton title={t('supplements.ed.exploreMore')} onPress={goBack} />
420| 
421|       {/* Point 45: a discreet pointer to the coaches. No product, no sale. */}
422|       <Pressable
423|         testID="supplement-ask-coach"
424|         onPress={() => router.push('/coach')}
425|         accessibilityRole="button"
426|         accessibilityLabel={t('supplements.askCoachA11y')}
427|         style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
428|       >
429|         <Meta style={{ textDecorationLine: 'underline' }}>{t('supplements.askCoachLine')}</Meta>
430|       </Pressable>
431|     </>
432|   );
433| 
434|   return (
435|     <View style={{ flex: 1, backgroundColor: c.edBackground }}>
436|       <Stack.Screen options={{ headerShown: false }} />
437|       <SuppHeader onBack={goBack} />
438|       <ScrollView testID="supplement-scroll" contentContainerStyle={content}>
439|         {first ? (
440|           <>
441|             {/* Designs 39-42: title, subtitle, the short medical line and the photograph (or its absence), then the evidence. */}
442|             <SuppHeading
443|               eyebrow={`${t('supplements.title')} / ${t(`supplements.category.${s.category}`)}`}
444|               title={title}
445|               lede={
446|                 subtitle || subtitleNames.length > 0 ? (
447|                   <Meta>
448|                     {namesFirst ? null : subtitle}
449|                     {!namesFirst && subtitle && subtitleNames.length > 0 ? ' · ' : ''}
450|                     {subtitleNames.map((n, i) => (
451|                       <Text key={n} style={{ fontStyle: 'italic' }}>
452|                         {i > 0 ? ', ' : ''}
453|                         {n}
454|                       </Text>
455|                     ))}
456|                     {namesFirst && subtitle && subtitleNames.length > 0 ? ' · ' : ''}
457|                     {namesFirst ? subtitle : null}
458|                   </Meta>
459|                 ) : undefined
460|               }
461|             />
462|             {riskCard}
463|             <Meta>{t('supplements.ed.noticeLabel')}</Meta>
464|             {coachLine}
465|             {photo ? (
466|               <View style={{ marginTop: 8 }}>
467|                 <SuppPhoto source={photo.large} caption={t('supplements.ed.photoCaption')} />
468|               </View>
469|             ) : (
470|               noPhoto
471|             )}
472|             {manufacturerLine}
473|             <TakeToggle id={s.id} name={supplementName(s, locale)} risky={!!s.risk} />
474|             <View style={{ gap: 24 }}>
475|               {evidenceSection}
476|               {whatSection}
477|               {doseSection}
478|               {ulSection}
479|               {cautionsSection}
480|               {pregnancySection}
481|               <SuppNotice label={t('supplements.ed.noticeFullLabel')} flush />
482|               {terms}
483|               {tail}
484|               {sourcesAndExit}
485|             </View>
486|           </>
487|         ) : (
488|           <>
489|             <SuppHeading eyebrow={t(`supplements.category.${s.category}`)} title={supplementName(s, locale)} />
490|             {terms ? <View style={{ marginTop: -8, marginBottom: 20 }}>{terms}</View> : null}
491|             {riskCard}
492|             {coachLine}
493|             <SuppNotice />
494|             {photo ? (
495|               <View style={{ marginTop: 8 }}>
496|                 <SuppPhoto source={photo.large} caption={t('supplements.ed.photoCaption')} />
497|               </View>
498|             ) : (
499|               noPhoto
500|             )}
501|             {manufacturerLine}
502|             <TakeToggle id={s.id} name={supplementName(s, locale)} risky={!!s.risk} />
503|             <View style={{ gap: 24 }}>
504|               {whatSection}
505|               {evidenceSection}
506|               {doseSection}
507|               {ulSection}
508|               {cautionsSection}
509|               {pregnancySection}
510|               {tail}
511|               {sourcesAndExit}
512|             </View>
513|           </>
514|         )}
515|       </ScrollView>
516|     </View>
517|   );
518| }
```

### FILE: src/app/supplements.tsx (commit 8e73aaae)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router, Stack } from 'expo-router';
  3| import { memo, useCallback, useMemo, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { FlatList, Platform, Pressable, TextInput, useWindowDimensions, View } from 'react-native';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| 
  8| import { SupplementCategoryIcon } from '../components/SupplementCategoryIcon';
  9| import { SUPPLEMENT_CATEGORY_PHOTOS } from '../components/supplementImages';
 10| import {
 11|   BodyText,
 12|   Meta,
 13|   SuppButton,
 14|   SuppH2,
 15|   SuppHeader,
 16|   SuppHeading,
 17|   SuppNotice,
 18|   useControlColor,
 19|   useLargeText,
 20|   useSuppMetrics,
 21| } from '../components/supplementsEditorial';
 22| import { DisplayText } from '../components/editorial';
 23| import { Text } from '../components/typography';
 24| import { currentLocale } from '../i18n';
 25| import { FEATURED_SUPPLEMENT_IDS } from '../data/supplementsFeatured';
 26| import { allSupplements, supplementById } from '../lib/supplementCatalog';
 27| import { webPressed } from '../lib/webA11y';
 28| import { categoryCounts, filterByEvidence, partitionByRisk, resolveFeatured, searchSupplements, SHOWN_EVIDENCE, shownEvidence, sortByEvidence, splitByShownEvidence, SUPPLEMENT_CATEGORIES, supplementName, type Supplement, type SupplementCategory, type SupplementEvidence } from '../lib/supplements';
 29| import { CONTENT_MAX_WIDTH, type, useColors, useIsLight } from '../theme';
 30| import { ScreenImage } from '../components/ScreenImage';
 31| 
 32| type RowProps = { id: string; title: string; meta: string; a11y: string; first: boolean };
 33| 
 34| /** One row of the ingredient index: name, «category · evidence» and an arrow, between hairlines. */
 35| const IndexRow = memo(function IndexRow({ id, title, meta, a11y, first }: RowProps) {
 36|   const c = useColors();
 37|   const onPress = useCallback(() => router.push({ pathname: '/supplement', params: { id } }), [id]);
 38|   return (
 39|     <Pressable
 40|       onPress={onPress}
 41|       testID="supplement-row"
 42|       accessibilityRole="button"
 43|       accessibilityLabel={a11y}
 44|       style={({ pressed }) => ({
 45|         minHeight: 77,
 46|         flexDirection: 'row',
 47|         alignItems: 'center',
 48|         gap: 13,
 49|         paddingVertical: 15,
 50|         borderTopWidth: first ? 0 : 1,
 51|         borderTopColor: c.edBorder,
 52|         opacity: pressed ? 0.7 : 1,
 53|       })}
 54|     >
 55|       <View style={{ flex: 1, minWidth: 0 }}>
 56|         {/* A row of the list: the subtitle size (16/22) in the display serif of DisplayText. */}
 57|         <DisplayText style={{ color: c.text, fontSize: type.subtitle.fontSize, lineHeight: type.subtitle.lineHeight }}>{title}</DisplayText>
 58|         <Meta style={{ marginTop: 4 }}>{meta}</Meta>
 59|       </View>
 60|       <Ionicons name="arrow-forward" size={22} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
 61|     </Pressable>
 62|   );
 63| });
 64| 
 65| /** One entry of «Lo más usado al entrenar»: name and its evidence level as a badge (point 39), only for a level the screens name. */
 66| const FeaturedRow = memo(function FeaturedRow({ id, title, evidence, a11y, first }: { id: string; title: string; evidence: string | null; a11y: string; first: boolean }) {
 67|   const c = useColors();
 68|   const onPress = useCallback(() => router.push({ pathname: '/supplement', params: { id } }), [id]);
 69|   return (
 70|     <Pressable
 71|       onPress={onPress}
 72|       testID="supplement-featured-row"
 73|       accessibilityRole="button"
 74|       accessibilityLabel={a11y}
 75|       style={({ pressed }) => ({ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: first ? 0 : 1, borderTopColor: c.edBorder, opacity: pressed ? 0.7 : 1 })}
 76|     >
 77|       <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
 78|         <DisplayText style={{ color: c.text, fontSize: type.subtitle.fontSize, lineHeight: type.subtitle.lineHeight, fontWeight: '600' }}>{title}</DisplayText>
 79|         {evidence ? (
 80|           <View testID="supplement-evidence-badge" style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: c.edPeach, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
 81|             <Text style={{ color: c.edPeach, ...type.label }}>{evidence}</Text>
 82|           </View>
 83|         ) : null}
 84|       </View>
 85|       <Ionicons name="arrow-forward" size={22} color={c.edPeach} accessibilityElementsHidden importantForAccessibility="no" />
 86|     </Pressable>
 87|   );
 88| });
 89| 
 90| /** «Otras fichas» (DM-07 A): a neutral heading between the named-evidence entries and the rest, with no judgement. */
 91| function OtherEntriesSeparator() {
 92|   const { t } = useTranslation();
 93|   const c = useColors();
 94|   return (
 95|     <View testID="supplements-other-separator" style={{ marginTop: 24, paddingTop: 16, paddingBottom: 4, borderTopWidth: 2, borderTopColor: c.edBorder }}>
 96|       <Text accessibilityRole="header" style={{ color: c.text, ...type.subtitle }}>{t('supplements.ed.otherEntries')}</Text>
 97|     </View>
 98|   );
 99| }
100| 
101| /** A selectable chip (evidence filter, sort): 48 dp tall at least. */
102| function Chip({ label, selected, onPress, testID }: { label: string; selected: boolean; onPress: () => void; testID?: string }) {
103|   const c = useColors();
104|   const control = useControlColor();
105|   return (
106|     <Pressable
107|       testID={testID}
108|       onPress={onPress}
109|       accessibilityRole="button"
110|       accessibilityLabel={label}
111|       accessibilityState={{ selected }}
112|       {...webPressed(selected)}
113|       style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 24, borderWidth: selected ? 2 : 1, borderColor: selected ? c.edPeach : control, backgroundColor: c.edCard, opacity: pressed ? 0.8 : 1 })}
114|     >
115|       <Text style={{ color: selected ? c.edPeach : c.text, ...type.button }}>{label}</Text>
116|     </Pressable>
117|   );
118| }
119| 
120| type TileProps = { category: SupplementCategory; name: string; count: number; a11y: string; selected: boolean; size: number; large: boolean; onPress: (c: SupplementCategory) => void };
121| 
122| /**
123|  * One category tile: its picture, category and count. A press filters the index. The picture is the category's package reference
124|  * photo (rights recorded in assets/supplements/category/sources.json), or the category icon when there is none.
125|  */
126| const CategoryTile = memo(function CategoryTile({ category, name, count, a11y, selected, size, large, onPress }: TileProps) {
127|   const { t } = useTranslation();
128|   const c = useColors();
129|   const isLight = useIsLight();
130|   const photo = SUPPLEMENT_CATEGORY_PHOTOS[category];
131|   return (
132|     <Pressable
133|       onPress={() => onPress(category)}
134|       accessibilityRole="button"
135|       accessibilityLabel={photo ? `${a11y}. ${t('supplements.ed.packageReference')}` : a11y}
136|       accessibilityState={{ selected }}
137|       {...webPressed(selected)}
138|       style={({ pressed }) => ({ width: size, opacity: pressed ? 0.8 : 1 })}
139|     >
140|       {/* The design's thumbnail: 13 radius, hairline border and the soft drop shadow (0 1 0 line, 0 3 6 shadow). */}
141|       <View style={{ width: size, height: size, borderRadius: 13, boxShadow: `0 1px 0 ${c.edBorder}, 0 3px 6px ${isLight ? '#183E3320' : '#00000055'}` }}>
142|         {photo ? (
143|           <ScreenImage resizeMethod="resize"
144|             accessible={false}
145|             source={large ? photo.large : photo.small}
146|             style={{ width: size, height: size, borderRadius: 13, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edChart }}
147|           />
148|         ) : (
149|           <View testID="supplement-category-icon" style={{ width: size, height: size, borderRadius: 13, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edChart, alignItems: 'center', justifyContent: 'center' }}>
150|             <SupplementCategoryIcon category={category} size={Math.round(Math.min(size * 0.5, 160))} />
151|           </View>
152|         )}
153|         {selected ? <View pointerEvents="none" style={{ position: 'absolute', top: -6, left: -6, right: -6, bottom: -6, borderRadius: 16, borderWidth: 3, borderColor: c.edPeach }} /> : null}
154|       </View>
155|       <View style={{ alignItems: 'center', gap: 2, paddingTop: 10, minHeight: 78 }}>
156|         <Text style={{ width: '100%', color: selected ? c.edPeach : c.text, ...type.bodyStrong, textAlign: 'center' }}>{name}</Text>
157|         {photo ? <Meta style={{ ...type.bodySmall, textAlign: 'center' }}>{t('supplements.ed.packageReference')}</Meta> : null}
158|         <Text style={{ color: c.edMuted, ...type.body, fontWeight: '500', fontVariant: ['tabular-nums'], textAlign: 'center' }}>{count}</Text>
159|       </View>
160|     </Pressable>
161|   );
162| });
163| 
164| /**
165|  * «Suplementos»: the catalog, built to the approved designs 37, 38 and 52. Search (no accents or case), the nine categories as
166|  * photographed tiles, and the index of ingredients, each row saying its category and evidence level in words. The medical
167|  * line stays on top. The ~500 rows are virtualized (FlatList); everything above them is the list header.
168|  */
169| export default function SupplementsScreen() {
170|   const { t } = useTranslation();
171|   const locale = currentLocale();
172|   const c = useColors();
173|   const control = useControlColor();
174|   const insets = useSafeAreaInsets();
175|   const { width } = useWindowDimensions();
176|   const { pad, narrow } = useSuppMetrics();
177|   const large = useLargeText();
178|   const all = allSupplements();
179|   const [query, setQuery] = useState('');
180|   const [category, setCategory] = useState<SupplementCategory | null>(null);
181|   const [focused, setFocused] = useState(false);
182|   const [evidence, setEvidence] = useState<SupplementEvidence | null>(null);
183|   const [byEvidence, setByEvidence] = useState(false);
184|   // Risk-flagged entries (point 30) leave the ordinary index and its counts; they are listed apart at the end, under «Evita».
185|   // The evidence filter and sort (point 39) apply before that split, so the count and the «Evita» list follow them.
186|   // DM-07 A (owner, 8 Dec 2026): while browsing (no search text), «fuerte» and «moderada» entries come first and the rest
187|   // follow under «Otras fichas». A search keeps its own order (best match first) and still finds every entry.
188|   const { list, avoid, otherStart } = useMemo(() => {
189|     const found = filterByEvidence(searchSupplements(all, query, category, locale), evidence);
190|     const { normal, avoid: risky } = partitionByRisk(byEvidence ? sortByEvidence(found) : found);
191|     if (query.trim() !== '') return { list: normal, avoid: risky, otherStart: -1 };
192|     const { shown, other } = splitByShownEvidence(normal);
193|     return { list: [...shown, ...other], avoid: risky, otherStart: shown.length > 0 && other.length > 0 ? shown.length : -1 };
194|   }, [all, query, category, locale, evidence, byEvidence]);
195|   const featured = useMemo(() => resolveFeatured(FEATURED_SUPPLEMENT_IDS, supplementById), []);
196|   const browsing = query.trim() === '' && category === null && evidence === null;
197|   const counts = useMemo(() => categoryCounts(all), [all]);
198| 
199|   const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
200|   const toggle = useCallback((k: SupplementCategory) => setCategory((cur) => (cur === k ? null : k)), []);
201|   const clear = () => {
202|     setQuery('');
203|     setCategory(null);
204|     setEvidence(null);
205|     setByEvidence(false);
206|   };
207| 
208|   const column = Math.min(width, CONTENT_MAX_WIDTH) - pad * 2;
209|   const gapX = narrow ? 12 : 14;
210|   const gapY = narrow ? 18 : 20;
211|   const tile = large ? column : Math.floor((column - gapX) / 2);
212| 
213|   const keyExtractor = useCallback((s: Supplement) => s.id, []);
214|   // Owner's decision (7 Dec 2026): only «Evidencia fuerte» and «Evidencia moderada» are named; the other levels get no label.
215|   const evidenceLabel = useCallback((level: SupplementEvidence): string | null => {
216|     const shown = shownEvidence(level);
217|     return shown ? t(`supplements.evidence.${shown}`) : null;
218|   }, [t]);
219|   const renderItem = useCallback(
220|     ({ item: s, index }: { item: Supplement; index: number }) => {
221|       const row = (
222|         <IndexRow
223|           id={s.id}
224|           title={supplementName(s, locale)}
225|           meta={evidenceLabel(s.evidence) ? `${t(`supplements.category.${s.category}`)} · ${evidenceLabel(s.evidence)}` : t(`supplements.category.${s.category}`)}
226|           a11y={t('supplements.ed.openEntry', { name: supplementName(s, locale) })}
227|           first={index === 0 || index === otherStart}
228|         />
229|       );
230|       if (index !== otherStart) return row;
231|       return (
232|         <View>
233|           <OtherEntriesSeparator />
234|           {row}
235|         </View>
236|       );
237|     },
238|     [locale, t, evidenceLabel, otherStart],
239|   );
240| 
241|   const header = (
242|     <View style={{ gap: 24 }}>
243|       <View>
244|         <SuppHeading title={t('supplements.title')} lede={<Meta>{t('supplements.ed.catalogLede')}</Meta>} />
245|         {/* Always visible (point 33): who Marcos is; the full notice unfolds below it. */}
246|         <Meta style={{ marginBottom: 8 }}>{t('supplements.coachLine')}</Meta>
247|         <SuppNotice label={t('supplements.ed.generalInfo')} flush />
248|         {/* Point 44: the person's own list, kept only on this phone. */}
249|         <View style={{ marginTop: 16 }}>
250|           <SuppButton title={t('supplements.mine.open')} onPress={() => router.push('/my-supplements')} />
251|         </View>
252|         {/* 24 above the search, the same space as between the other blocks of the screen. */}
253|         <View style={{ gap: 7, marginTop: 24 }}>
254|           <Text style={{ color: c.text, ...type.bodyStrong }}>{t('supplements.ed.searchLabel')}</Text>
255|           <TextInput
256|             value={query}
257|             onChangeText={setQuery}
258|             onFocus={() => setFocused(true)}
259|             onBlur={() => setFocused(false)}
260|             placeholder={t('supplements.ed.searchPlaceholder')}
261|             placeholderTextColor={c.edMuted}
262|             accessibilityLabel={t('supplements.ed.searchLabel')}
263|             autoCapitalize="none"
264|             autoCorrect={false}
265|             returnKeyType="search"
266|             style={[
267|               {
268|                 minHeight: 54,
269|                 borderWidth: focused ? 2 : 1,
270|                 borderColor: focused ? c.edPeach : control,
271|                 borderRadius: 11,
272|                 backgroundColor: c.edCard,
273|                 paddingVertical: 13,
274|                 paddingHorizontal: focused ? 13 : 14,
275|                 color: c.text,
276|                 fontSize: type.body.fontSize,
277|                 fontFamily: type.body.fontFamily,
278|               },
279|               Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
280|             ]}
281|           />
282|         </View>
283|       </View>
284| 
285|       {browsing && featured.length > 0 ? (
286|         <View testID="supplements-featured" style={{ gap: 8 }}>
287|           <SuppH2>{t('supplements.ed.featuredTitle')}</SuppH2>
288|           <Meta>{t('supplements.ed.featuredNote')}</Meta>
289|           <View>
290|             {featured.map((s, i) => (
291|               <FeaturedRow
292|                 key={s.id}
293|                 id={s.id}
294|                 title={supplementName(s, locale)}
295|                 evidence={evidenceLabel(s.evidence)}
296|                 a11y={[t('supplements.ed.openEntry', { name: supplementName(s, locale) }), evidenceLabel(s.evidence)].filter(Boolean).join(', ')}
297|                 first={i === 0}
298|               />
299|             ))}
300|           </View>
301|         </View>
302|       ) : null}
303| 
304|       <View style={{ gap: 16 }}>
305|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
306|           <SuppH2 style={{ flex: 1, minWidth: 0 }}>{t('supplements.ed.exploreCategories')}</SuppH2>
307|           <Pressable
308|             onPress={() => setCategory(null)}
309|             accessibilityRole="button"
310|             accessibilityLabel={t('supplements.ed.all')}
311|             accessibilityState={{ selected: category === null }}
312|             {...webPressed(category === null)}
313|             style={({ pressed }) => ({ minHeight: 54, minWidth: 48, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
314|           >
315|             <Text style={{ color: c.text, ...type.subtitle, textDecorationLine: 'underline' }}>{t('supplements.ed.all')}</Text>
316|           </Pressable>
317|         </View>
318|         {Object.keys(SUPPLEMENT_CATEGORY_PHOTOS).length > 0 ? <Meta>{t('supplements.ed.photoNote')}</Meta> : null}
319|         <View accessibilityLabel={t('supplements.ed.categoryGroupA11y')} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gapX, rowGap: gapY, marginTop: 20, marginBottom: 26 }}>
320|           {SUPPLEMENT_CATEGORIES.map((k) => (
321|             <CategoryTile
322|               key={k}
323|               category={k}
324|               name={t(`supplements.category.${k}`)}
325|               count={counts[k] ?? 0}
326|               a11y={t('supplements.ed.categoryA11y', { name: t(`supplements.category.${k}`), count: counts[k] ?? 0 })}
327|               selected={category === k}
328|               size={tile}
329|               large={large}
330|               onPress={toggle}
331|             />
332|           ))}
333|         </View>
334|       </View>
335| 
336|       <View style={{ gap: 16, marginBottom: 4 }}>
337|         <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
338|           <SuppH2 style={{ flex: 1, minWidth: 0 }}>{t('supplements.ed.index')}</SuppH2>
339|           {/* The result count is announced from a View region (point 38): Android reads a live View reliably, not a bare Text. */}
340|           <View testID="supplements-count" accessible accessibilityLiveRegion="polite" accessibilityLabel={t('supplements.count', { count: list.length })}>
341|             <Text style={{ color: c.edMuted, ...type.body, fontVariant: ['tabular-nums'] }}>{list.length}</Text>
342|           </View>
343|         </View>
344|         <Meta>{t('supplements.ed.indexNote')}</Meta>
345|         <View testID="supplements-evidence-filter" accessibilityLabel={t('supplements.ed.evidenceFilterLabel')} style={{ gap: 8 }}>
346|           <Text style={{ color: c.text, ...type.bodyStrong }}>{t('supplements.ed.evidenceFilterLabel')}</Text>
347|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
348|             <Chip testID="evidence-chip-all" label={t('supplements.ed.evidenceAll')} selected={evidence === null} onPress={() => setEvidence(null)} />
349|             {SHOWN_EVIDENCE.map((level) => (
350|               <Chip key={level} testID={`evidence-chip-${level}`} label={t(`supplements.evidence.${level}`)} selected={evidence === level} onPress={() => setEvidence((cur) => (cur === level ? null : level))} />
351|             ))}
352|           </View>
353|           <Text style={{ color: c.text, ...type.bodyStrong, marginTop: 4 }}>{t('supplements.ed.sortLabel')}</Text>
354|           <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
355|             <Chip testID="sort-name" label={t('supplements.ed.sortByName')} selected={!byEvidence} onPress={() => setByEvidence(false)} />
356|             <Chip testID="sort-evidence" label={t('supplements.ed.sortByEvidence')} selected={byEvidence} onPress={() => setByEvidence(true)} />
357|           </View>
358|         </View>
359|       </View>
360|     </View>
361|   );
362| 
363|   // «Evita» (point 30): banned or high-risk entries that match the search and the filter, after the ordinary index.
364|   const footer =
365|     avoid.length > 0 ? (
366|       <View testID="supplements-avoid" style={{ gap: 12, marginTop: 32, paddingTop: 20, borderTopWidth: 2, borderTopColor: c.edPeach }}>
367|         <SuppH2>{t('supplements.avoidTitle')}</SuppH2>
368|         <Meta>{t('supplements.avoidNote')}</Meta>
369|         <View>
370|           {avoid.map((s, i) => (
371|             <IndexRow
372|               key={s.id}
373|               id={s.id}
374|               title={supplementName(s, locale)}
375|               meta={`${t(`supplements.category.${s.category}`)} · ${t(s.risk === 'prohibido-dopaje' ? 'supplements.risk.banned.label' : 'supplements.risk.high.label')}`}
376|               a11y={t('supplements.ed.openEntry', { name: supplementName(s, locale) })}
377|               first={i === 0}
378|             />
379|           ))}
380|         </View>
381|       </View>
382|     ) : null;
383| 
384|   const empty = avoid.length > 0 ? null : (
385|     <View style={{ gap: 12, paddingTop: 8 }}>
386|       <Ionicons name="search-outline" size={28} color={c.edMuted} accessibilityElementsHidden importantForAccessibility="no" />
387|       <SuppH2>{t('supplements.ed.noMatchTitle')}</SuppH2>
388|       <BodyText>{t('supplements.ed.noMatchText')}</BodyText>
389|       <SuppButton title={t('supplements.ed.clear')} onPress={clear} />
390|     </View>
391|   );
392| 
393|   return (
394|     <View style={{ flex: 1, backgroundColor: c.edBackground }}>
395|       <Stack.Screen options={{ headerShown: false }} />
396|       <SuppHeader onBack={goBack} backSide="right" />
397|       <FlatList
398|         testID="supplements-list"
399|         style={{ flex: 1 }}
400|         contentContainerStyle={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: pad, paddingTop: narrow ? 18 : 20, paddingBottom: 32 + insets.bottom }}
401|         keyboardShouldPersistTaps="handled"
402|         data={list}
403|         keyExtractor={keyExtractor}
404|         renderItem={renderItem}
405|         ListHeaderComponent={header}
406|         ListEmptyComponent={empty}
407|         ListFooterComponent={footer}
408|         initialNumToRender={12}
409|         maxToRenderPerBatch={12}
410|         windowSize={7}
411|         removeClippedSubviews={Platform.OS === 'android'}
412|       />
413|     </View>
414|   );
415| }
```

### FILE: src/components/SupplementCategoryIcon.tsx (commit 9770723f)
```tsx
 1| import Svg, { Circle, Path } from 'react-native-svg';
 2| 
 3| import type { SupplementCategory } from '../lib/supplements';
 4| import { decorativeSvgProps } from '../lib/decorativeSvg';
 5| 
 6| /*
 7|  * The nine category icons of H7 (ChatGPT, 25 November 2026; assets/ui/h7/icons/*.svg, viewBox 64, no text,
 8|  * no brands). Fixed colors of the brand (cream disc, forest, terracotta, green): the disc keeps them
 9|  * readable in light and dark. Decorative: the category name always sits next to it.
10|  */
11| const FOREST = '#183E33';
12| const TERRACOTTA = '#B74426';
13| const GREEN = '#2E6A4F';
14| const CREAM = '#F5EFE4';
15| 
16| function Glyph({ category }: { category: SupplementCategory }) {
17|   switch (category) {
18|     case 'proteinas':
19|       return (
20|         <>
21|           <Path d="M17 28v8m5-13v18m20-18v18m5-13v8M22 32h20" stroke={FOREST} strokeWidth={4} strokeLinecap="round" fill="none" />
22|           <Circle cx={32} cy={32} r={5} fill={TERRACOTTA} />
23|         </>
24|       );
25|     case 'aminoacidos':
26|       return (
27|         <>
28|           <Circle cx={20} cy={23} r={5} fill={TERRACOTTA} />
29|           <Circle cx={44} cy={23} r={5} fill={GREEN} />
30|           <Circle cx={32} cy={43} r={5} fill={FOREST} />
31|           <Path d="m24 26 6 12m10-12-6 12M25 23h14" stroke={FOREST} strokeWidth={3} fill="none" />
32|         </>
33|       );
34|     case 'vitaminas':
35|       return (
36|         <>
37|           <Circle cx={32} cy={32} r={9} fill={TERRACOTTA} />
38|           <Path d="M32 14v7m0 22v7M14 32h7m22 0h7M19 19l5 5m16 16 5 5m0-26-5 5M24 40l-5 5" stroke={FOREST} strokeWidth={3} strokeLinecap="round" fill="none" />
39|         </>
40|       );
41|     case 'minerales':
42|       return (
43|         <>
44|           <Path d="m32 14 15 14-15 22-15-22 15-14Z" fill="#D9C9B7" stroke={FOREST} strokeWidth={3} />
45|           <Path d="m17 28 15 5 15-5M32 33v17" stroke={TERRACOTTA} strokeWidth={2.5} fill="none" />
46|         </>
47|       );
48|     case 'acidos_grasos':
49|       return (
50|         <>
51|           <Path d="M32 14c7 11 14 18 14 25a14 14 0 1 1-28 0c0-7 7-14 14-25Z" fill={GREEN} stroke={FOREST} strokeWidth={3} />
52|           <Path d="M25 40c2 4 5 6 9 6" stroke={CREAM} strokeWidth={3} strokeLinecap="round" fill="none" />
53|         </>
54|       );
55|     case 'rendimiento':
56|       return <Path d="M36 13 19 36h12l-3 15 17-24H33l3-14Z" fill={TERRACOTTA} stroke={FOREST} strokeWidth={3} strokeLinejoin="round" />;
57|     case 'plantas':
58|       return (
59|         <Path
60|           d="M32 49V30M31 33C20 33 16 25 17 17c9-1 17 4 17 13m-2 8c11 0 16-7 15-16-9-1-16 5-16 14"
61|           fill="#92D3B0"
62|           stroke={FOREST}
63|           strokeWidth={3}
64|           strokeLinecap="round"
65|           strokeLinejoin="round"
66|         />
67|       );
68|     case 'probioticos':
69|       return (
70|         <>
71|           <Path d="M26 15h12m-10 0v9l-9 19a5 5 0 0 0 5 7h16a5 5 0 0 0 5-7l-9-19v-9" stroke={FOREST} strokeWidth={3} strokeLinecap="round" fill="none" />
72|           <Path d="M23 40h18" stroke={TERRACOTTA} strokeWidth={3} />
73|           <Circle cx={29} cy={35} r={2} fill={GREEN} />
74|           <Circle cx={36} cy={43} r={2} fill={GREEN} />
75|         </>
76|       );
77|     default:
78|       return (
79|         <>
80|           <Circle cx={23} cy={32} r={4} fill={FOREST} />
81|           <Circle cx={32} cy={32} r={4} fill={TERRACOTTA} />
82|           <Circle cx={41} cy={32} r={4} fill={GREEN} />
83|         </>
84|       );
85|   }
86| }
87| 
88| export function SupplementCategoryIcon({ category, size = 32 }: { category: SupplementCategory; size?: number }) {
89|   return (
90|     <Svg width={size} height={size} viewBox="0 0 64 64" fill="none" {...decorativeSvgProps}>
91|       <Circle cx={32} cy={32} r={29} fill={CREAM} />
92|       <Circle cx={32} cy={32} r={28} stroke={FOREST} strokeWidth={2} />
93|       <Glyph category={category} />
94|     </Svg>
95|   );
96| }
```

### FILE: src/components/supplementImages.ts (commit 86d9c48b)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| import type { SupplementCategory } from '../lib/supplements';
 4| import type { IconName } from './ui';
 5| 
 6| /*
 7|  * Pictures for the supplements area (owner's decision, 24 November 2026: �tiene que tener imagen�).
 8|  * Every supplement always shows its category's icon; a generic illustration (no brands, no text, no
 9|  * hands, no pills with doses) replaces it when one is delivered. ChatGPT makes them
10|  * (docs/GUIA_AUDITORIA_CHATGPT.md, �Im�genes�): first one per category, then one per supplement,
11|  * as WebP in two sizes like the food photos (thumbs/ 384 px, webp/ 1024 px). Add each file here.
12|  */
13| export type SupplementPhotoFiles = { small: ImageSourcePropType; large: ImageSourcePropType };
14| 
15| export const SUPPLEMENT_CATEGORY_ICONS: Record<SupplementCategory, IconName> = {
16|   proteinas: 'barbell-outline',
17|   aminoacidos: 'git-network-outline',
18|   vitaminas: 'sunny-outline',
19|   minerales: 'diamond-outline',
20|   acidos_grasos: 'water-outline',
21|   rendimiento: 'flash-outline',
22|   plantas: 'leaf-outline',
23|   probioticos: 'flask-outline',
24|   otros: 'ellipse-outline',
25| };
26| 
27| /*
28|  * Category package photographs (audit points 27, 41, 46): nine reference packshots of real brands (assets/supplements/category/),
29|  * shown on the catalog's category tiles with the «Envase de referencia» label and the no-sponsorship note. Their reuse rights are
30|  * recorded as cleared in assets/supplements/category/sources.json (`reuse_rights_clearance`: the owner's statement of 7 Dec 2026
31|  * that he holds the brands' written permissions), and `scripts/supplement-photo-rights.mjs` blocks store builds if that record
32|  * stops covering the exact bytes of these files. A category without a photo here falls back to `SupplementCategoryIcon`.
33|  */
34| export const SUPPLEMENT_CATEGORY_PHOTOS: Partial<Record<SupplementCategory, SupplementPhotoFiles>> = {
35|   'proteinas': { small: require('../../assets/supplements/category/thumbs/proteinas.webp'), large: require('../../assets/supplements/category/webp/proteinas.webp') },
36|   'aminoacidos': { small: require('../../assets/supplements/category/thumbs/aminoacidos.webp'), large: require('../../assets/supplements/category/webp/aminoacidos.webp') },
37|   'vitaminas': { small: require('../../assets/supplements/category/thumbs/vitaminas.webp'), large: require('../../assets/supplements/category/webp/vitaminas.webp') },
38|   'minerales': { small: require('../../assets/supplements/category/thumbs/minerales.webp'), large: require('../../assets/supplements/category/webp/minerales.webp') },
39|   'acidos_grasos': { small: require('../../assets/supplements/category/thumbs/acidos_grasos.webp'), large: require('../../assets/supplements/category/webp/acidos_grasos.webp') },
40|   'rendimiento': { small: require('../../assets/supplements/category/thumbs/rendimiento.webp'), large: require('../../assets/supplements/category/webp/rendimiento.webp') },
41|   'plantas': { small: require('../../assets/supplements/category/thumbs/plantas.webp'), large: require('../../assets/supplements/category/webp/plantas.webp') },
42|   'probioticos': { small: require('../../assets/supplements/category/thumbs/probioticos.webp'), large: require('../../assets/supplements/category/webp/probioticos.webp') },
43|   'otros': { small: require('../../assets/supplements/category/thumbs/otros.webp'), large: require('../../assets/supplements/category/webp/otros.webp') },
44| };
45| 
46| /*
47|  * One illustration per supplement id (assets/supplements/<id>). Only the approved ones are bundled (audit point 41): the other
48|  * 80 delivered illustrations stay on disk, out of the app, until an approved manifest names them. Add the file here together
49|  * with its id in APPROVED_SUPPLEMENT_PHOTO_IDS.
50|  */
51| export const SUPPLEMENT_PHOTOS: Record<string, SupplementPhotoFiles> = {
52|   'spirulina': { small: require('../../assets/supplements/thumbs/spirulina.webp'), large: require('../../assets/supplements/webp/spirulina.webp') },
53| };
54| 
55| /*
56|  * Which individual photographs the entry may show. Marcos approved 62 composed PNGs on 27 Nov 2026 (aprobados/sesion-2-62-pantallas-27/,
57|  * manifiesto.json); that decision "no añade aprobación individual" of loose photographs. The only entry photograph that appears in
58|  * an approved design is spirulina (39, 40, 54; its WebP is in sesion-2-v2/SHA256SUMS.txt). All the other delivered files
59|  * came from ChatGPT deliveries (B1 and H7 batches, docs/diseno/suplementos-manifest.json lists hashes, not approval) and no approved
60|  * manifest includes them, so the entry shows its category icon and the approved «Sin fotografía individual.» line instead. The files
61|  * stay on disk for a later approval: to approve one, add its id here with the manifest that approves it, and its files above.
62|  */
63| export const APPROVED_SUPPLEMENT_PHOTO_IDS: readonly string[] = ['spirulina'];
64| 
65| /** The individual photograph an entry may show: only an approved one, else null (the approved «no individual photograph» line). */
66| export function approvedSupplementPhoto(id: string): SupplementPhotoFiles | null {
67|   return APPROVED_SUPPLEMENT_PHOTO_IDS.includes(id) ? (SUPPLEMENT_PHOTOS[id] ?? null) : null;
68| }
```

### FILE: src/components/supplementsEditorial.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { Children, useState, type ReactNode } from 'react';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, useWindowDimensions, View, type ImageSourcePropType, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
  5| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  6| 
  7| import { BRAND } from '../config';
  8| import { keepGroups } from '../lib/supplementDisplay';
  9| import { CONTENT_MAX_WIDTH, font, isWide, readingWidth, titleType, type, typeSize, useColors, useIsLight } from '../theme';
 10| import { DisplayText } from './editorial';
 11| import { useStackedHeader } from './useStackedHeader';
 12| import { Text } from './typography';
 13| import { ScreenImage } from './ScreenImage';
 14| 
 15| /*
 16|  * Building blocks of the supplements screens (catalog and entry), built to Marcos's approved designs of 27 Nov 2026
 17|  * (assets/ui/revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27/, 01-20, 37-42, 52, 54, 62) and their
 18|  * editable sources (sesion-2-v2/editorial.css, sesion-2-anexo-suplementos/anexo.css). The look is flat: hairline rules,
 19|  * no cards. Sizes follow the CSS (title 36, section 25, body 16/23, 48 pt touch rows); colors come from the `ed*` tokens.
 20|  */
 21| 
 22| /** Phones of 350 px or less use the narrow variant of the design (16 side margin, title 32). */
 23| export const NARROW = 350;
 24| 
 25| /** True when the text size setting is above normal; the category grid then uses one column, as the design does at 200 %. */
 26| export function useLargeText(): boolean {
 27|   return font.body > 16.5;
 28| }
 29| 
 30| export type SuppMetrics = { pad: number; narrow: boolean };
 31| 
 32| export function useSuppMetrics(): SuppMetrics {
 33|   const { width } = useWindowDimensions();
 34|   const narrow = width <= NARROW;
 35|   return { pad: narrow ? 16 : 20, narrow };
 36| }
 37| 
 38| /** The «control» border of the design (fields, the amount rules): stronger than the hairline. */
 39| export function useControlColor(): string {
 40|   return useIsLight() ? '#827564' : '#8EAA98';
 41| }
 42| 
 43| /**
 44|  * The top bar over a hairline. Entry: «Atrás» on the left and COME FELIZ on the right, as designs 39-42 and 54. Catalog (designs
 45|  * 37, 38, 52; the bar is 60 tall there, so the 48 touch row gets 11 of padding): COME FELIZ stays on the left, where the design puts it; «Atrás» (a deliberate navigation exception, the design has
 46|  * none there) takes the right side with the same style.
 47|  */
 48| export function SuppHeader({ onBack, backSide = 'left' }: { onBack?: () => void; backSide?: 'left' | 'right' }) {
 49|   const { t } = useTranslation();
 50|   const c = useColors();
 51|   const insets = useSafeAreaInsets();
 52|   const { pad } = useSuppMetrics();
 53|   // Without a back link there is nothing to stack the brand under.
 54|   const stacked = useStackedHeader() && !!onBack;
 55|   const words = BRAND.appName.split(' ');
 56|   const brandSize = typeSize('subtitle');
 57|   const brand: TextStyle = { fontSize: brandSize, lineHeight: Math.round(brandSize * 1.1), fontWeight: '600', letterSpacing: brandSize * 0.025, textTransform: 'uppercase' };
 58|   const back = onBack ? (
 59|     <Pressable
 60|       onPress={onBack}
 61|       accessibilityRole="button"
 62|       accessibilityLabel={t('common.back')}
 63|       hitSlop={4}
 64|       style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 3, opacity: pressed ? 0.6 : 1 })}
 65|     >
 66|       <Ionicons name="chevron-back" size={22} color={c.text} />
 67|       <Text style={{ color: c.text, ...type.body, fontWeight: '500' }}>{t('common.back')}</Text>
 68|     </Pressable>
 69|   ) : null;
 70|   const logo = (
 71|     <View accessible accessibilityLabel={BRAND.appName} style={stacked ? { flexShrink: 1, minHeight: 48, justifyContent: 'center', marginTop: 8 } : { flexShrink: 0 }}>
 72|       <DisplayText style={[{ color: c.text }, brand]}>
 73|         {words[0]}
 74|         <DisplayText style={[{ color: c.edPeach }, brand]}>{` ${words.slice(1).join(' ')}`}</DisplayText>
 75|       </DisplayText>
 76|     </View>
 77|   );
 78|   const brandFirst = backSide === 'right';
 79|   return (
 80|     <View style={{ backgroundColor: c.edBackground, borderBottomWidth: 1, borderBottomColor: c.edBorder, paddingTop: insets.top + (onBack && brandFirst ? 6 : 7), paddingBottom: onBack && brandFirst ? 5 : 7, paddingHorizontal: pad }}>
 81|       {stacked ? (
 82|         // Large text: «Atrás» on top, the brand on a second row, both flush left.
 83|         <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', alignItems: 'flex-start' }}>
 84|           {back}
 85|           {logo}
 86|         </View>
 87|       ) : (
 88|         <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: onBack ? 'space-between' : 'flex-start', minHeight: 46, gap: 10 }}>
 89|           {brandFirst ? logo : back}
 90|           {brandFirst ? back : logo}
 91|         </View>
 92|       )}
 93|     </View>
 94|   );
 95| }
 96| 
 97| /** Eyebrow, title and lede of a page (the design's `page-heading`). */
 98| export function SuppHeading({ eyebrow, title, lede }: { eyebrow?: string; title: string; lede?: ReactNode }) {
 99|   const c = useColors();
100|   const { narrow } = useSuppMetrics();
101|   const { width } = useWindowDimensions();
102|   // h1, one step up on a laptop or tablet, a little smaller on the narrowest phones.
103|   const h1 = Number(titleType('h1', isWide(width)).fontSize);
104|   const size = narrow ? Math.round(h1 * (32 / 36)) : h1;
105|   return (
106|     <View style={{ marginBottom: 22 }}>
107|       {eyebrow ? (
108|         <Text style={{ color: c.edPeach, ...type.overline, marginBottom: 9 }}>{eyebrow}</Text>
109|       ) : null}
110|       <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: size, lineHeight: Math.round(size * 1.1), fontWeight: '600', letterSpacing: -size * 0.025 }}>
111|         {title}
112|       </DisplayText>
113|       {lede ? <View style={{ marginTop: 7 }}>{lede}</View> : null}
114|     </View>
115|   );
116| }
117| 
118| /**
119|  * The drawn text with its short groups («600 UI», «30 grams a day», «tu médico») joined by no-break spaces. Only the strings
120|  * among the children are touched; accessibility labels are built apart from them and keep their normal spaces.
121|  */
122| function grouped(children: ReactNode): ReactNode {
123|   return Children.map(children, (ch) => (typeof ch === 'string' ? keepGroups(ch) : ch));
124| }
125| 
126| /** Secondary text: the body role in the muted ink, never wider than the reading measure (32 em). */
127| export function Meta({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
128|   const c = useColors();
129|   return <Text style={[{ color: c.edMuted, maxWidth: readingWidth(typeSize('body')) }, type.body, style]}>{grouped(children)}</Text>;
130| }
131| 
132| /** Body text: the body role in the ink, never wider than the reading measure (32 em). */
133| export function BodyText({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
134|   const c = useColors();
135|   return <Text style={[{ color: c.text, maxWidth: readingWidth(typeSize('body')) }, type.body, style]}>{grouped(children)}</Text>;
136| }
137| 
138| /** Heading of a section of the ficha: the title role (display serif, 20/25 at Normal). */
139| export function SuppH2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
140|   const c = useColors();
141|   return (
142|     <DisplayText accessibilityRole="header" style={[{ color: c.text }, type.title, style]}>
143|       {children}
144|     </DisplayText>
145|   );
146| }
147| 
148| /** A section: heading and body 12 apart. `rules` draws the amount's two lines; `accent` the caution's left bar. */
149| export function SuppSection({ title, children, rules, accent, hideTitle }: { title: string; children: ReactNode; rules?: boolean; accent?: boolean; hideTitle?: boolean }) {
150|   const c = useColors();
151|   const control = useControlColor();
152|   const style: ViewStyle = { gap: 12, minWidth: 0 };
153|   if (rules) Object.assign(style, { borderTopWidth: 1, borderBottomWidth: 1, borderColor: control, paddingVertical: 20 });
154|   if (accent) Object.assign(style, { borderLeftWidth: 2, borderLeftColor: c.edPeach, paddingLeft: 14 });
155|   return (
156|     <View style={style}>
157|       {hideTitle ? null : <SuppH2>{title}</SuppH2>}
158|       {children}
159|     </View>
160|   );
161| }
162| 
163| /** A bulleted list: 21 indent, 10 between the items. */
164| export function SuppList({ items }: { items: readonly string[] }) {
165|   const c = useColors();
166|   return (
167|     <View style={{ gap: 10 }}>
168|       {items.map((item, i) => (
169|         <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
170|           <Text accessibilityElementsHidden importantForAccessibility="no" style={{ width: 21, color: c.text, ...type.body }}>
171|             •
172|           </Text>
173|           <BodyText style={{ flex: 1, minWidth: 0 }}>{item}</BodyText>
174|         </View>
175|       ))}
176|     </View>
177|   );
178| }
179| 
180| /** An underlined link with an arrow, at least 48 tall. */
181| export function SuppLink({ label, onPress, accessibilityLabel }: { label: string; onPress: () => void; accessibilityLabel: string }) {
182|   const c = useColors();
183|   return (
184|     <Pressable
185|       onPress={onPress}
186|       accessibilityRole="link"
187|       accessibilityLabel={accessibilityLabel}
188|       style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, opacity: pressed ? 0.6 : 1 })}
189|     >
190|       <Text style={{ flexShrink: 1, color: c.text, ...type.bodyStrong, textDecorationLine: 'underline' }}>{label}</Text>
191|       <Ionicons name="arrow-forward" size={22} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
192|     </Pressable>
193|   );
194| }
195| 
196| /** A secondary button of the design: surface fill, control border, radius 13, at least 54 tall. */
197| export function SuppButton({ title, onPress }: { title: string; onPress: () => void }) {
198|   const c = useColors();
199|   const control = useControlColor();
200|   return (
201|     <Pressable
202|       onPress={onPress}
203|       accessibilityRole="button"
204|       accessibilityLabel={title}
205|       style={({ pressed }) => ({ minHeight: 54, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 13, borderWidth: 1, borderColor: control, backgroundColor: c.edCard, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
206|     >
207|       <Text style={{ color: c.text, ...type.subtitle, textAlign: 'center' }}>{title}</Text>
208|     </Pressable>
209|   );
210| }
211| 
212| /**
213|  * The medical notice of the entry (design `annex-notice`): one line between two rules and a «+» that unfolds the full text.
214|  * The full text is the app's notice, never shortened or removed.
215|  */
216| export function SuppNotice({ label, flush }: { label?: string; flush?: boolean } = {}) {
217|   const { t } = useTranslation();
218|   const c = useColors();
219|   const [open, setOpen] = useState(false);
220|   return (
221|     <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.edBorder, paddingVertical: 4, marginBottom: flush ? 0 : 12 }}>
222|       <Pressable
223|         onPress={() => setOpen((v) => !v)}
224|         accessibilityRole="button"
225|         accessibilityState={{ expanded: open }}
226|         accessibilityLabel={label ?? t('supplements.ed.noticeLabel')}
227|         accessibilityHint={open ? t('supplements.noticeLessA11y') : t('supplements.noticeMoreA11y')}
228|         style={({ pressed }) => ({ minHeight: 52, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.7 : 1 })}
229|       >
230|         <Text style={{ flex: 1, minWidth: 0, color: c.text, ...type.bodyStrong }}>{keepGroups(label ?? t('supplements.ed.noticeLabel'))}</Text>
231|         <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: c.text, fontSize: 24, lineHeight: 28, marginRight: 4 }}>
232|           {open ? '−' : '+'}
233|         </Text>
234|       </Pressable>
235|       {open ? (
236|         <View style={{ paddingTop: 8, paddingBottom: 12, gap: 8 }} accessibilityLiveRegion="polite">
237|           <BodyText>{t('supplements.notice')}</BodyText>
238|           <Meta>{t('supplements.reviewNotice')}</Meta>
239|         </View>
240|       ) : null}
241|     </View>
242|   );
243| }
244| 
245| /** The photograph of an entry: a rounded square on the soft fill, with its caption. Decorative; the caption says what it is. */
246| export function SuppPhoto({ source, caption }: { source: ImageSourcePropType; caption: string }) {
247|   const c = useColors();
248|   const { width } = useWindowDimensions();
249|   const { pad } = useSuppMetrics();
250|   const side = Math.min(width, CONTENT_MAX_WIDTH) - pad * 2;
251|   return (
252|     <View style={{ marginBottom: 22 }}>
253|       <View style={{ overflow: 'hidden', borderRadius: 17, backgroundColor: c.edChart, width: side, height: side }}>
254|         <ScreenImage resizeMethod="resize" accessible={false} source={source} resizeMode="contain" style={{ width: side, height: side }} />
255|       </View>
256|       <Meta style={{ marginTop: 7 }}>{caption}</Meta>
257|     </View>
258|   );
259| }
```

### FILE: src/data/supplementsFeatured.ts (commit 1978e696)
```ts
 1| /**
 2|  * «Lo más usado al entrenar» (audit point 39): the entries shown first in the supplements catalog, in this order.
 3|  * THE ONLY PLACE TO EDIT THE LIST: the owner confirms it; nothing else needs to change.
 4|  *
 5|  * Source of the first list: Dot's proposal of 7 Dec 2026 (Come-Feliz-Reparto-39.json, «ordenPropuesto»), keeping only entries the
 6|  * app itself marks «moderada» or «fuerte» and leaving out sodium bicarbonate (owner's instruction). Dropped for that reason:
 7|  * caffeine, electrolytes, magnesium (limitada), casein, soy protein, beta-alanine, beet-root powder (insuficiente). The owner's rule
 8|  * «el nivel de mejor uso» (7 Dec 2026) later raised caffeine, electrolytes and beta-alanine; the list was not widened for that.
 9|  * `resolveFeatured` (src/lib/supplements.ts) also drops, at run time, any id that is missing, risk-flagged or has fallen below
10|  * «moderada», and `supplementsFeatured.test.ts` fails if this list contains one: the block can never promote a weak entry.
11|  * It is an editorial selection to consult, not a ranking of use or effect. Ids only (no catalog import: the catalog loads lazily).
12|  */
13| export const FEATURED_SUPPLEMENT_IDS: readonly string[] = ['whey-protein', 'creatine', 'vitamin-d', 'omega-3'];
```

### FILE: src/lib/supplementCatalog.ts (commit 016be9ce)
```ts
  1| import { parseSupplements, type Supplement } from './supplements';
  2| 
  3| /**
  4|  * The supplement catalog the app shows. Each batch is a JSON file of entries (see `supplements.ts`
  5|  * for the rules). To add a batch, add its file to `supplementBatches()`; nothing else changes.
  6|  *
  7|  * Validation runs at build/test time, not at app start (audit point 41): `supplementCatalog.test.ts` validates every batch
  8|  * strictly with `loadCatalog` (none may be skipped) and checks that the stored JSON is exactly what the validator returns, so
  9|  * the app can read the files as they are. `loadCatalog` keeps its all-or-nothing rule for tests and tools.
 10|  */
 11| 
 12| export type SupplementBatch = { name: string; data: unknown };
 13| 
 14| let batches: readonly SupplementBatch[] | null = null;
 15| 
 16| /**
 17|  * The batches, read on first use (memory note, A1 of QA 39): expo-router loads every route module at start, and static JSON
 18|  * imports here kept the whole catalog (1.9 MB of JSON, several MB once inflated into JS objects) in the heap from the first
 19|  * frame even for people who never open Suplementos. Same pattern as `libraryExercises()`.
 20|  */
 21| export function supplementBatches(): readonly SupplementBatch[] {
 22|   if (!batches) {
 23|     batches = [
 24|       { name: 'batch-01', data: require('../data/supplements/batch-01.json') as unknown },
 25|       { name: 'batch-02', data: require('../data/supplements/batch-02.json') as unknown },
 26|       { name: 'batch-03', data: require('../data/supplements/batch-03.json') as unknown },
 27|       { name: 'batch-04', data: require('../data/supplements/batch-04.json') as unknown },
 28|       { name: 'batch-05', data: require('../data/supplements/batch-05.json') as unknown },
 29|       { name: 'batch-06', data: require('../data/supplements/batch-06.json') as unknown },
 30|       { name: 'batch-07', data: require('../data/supplements/batch-07.json') as unknown },
 31|       { name: 'batch-08', data: require('../data/supplements/batch-08.json') as unknown },
 32|       { name: 'batch-09', data: require('../data/supplements/batch-09.json') as unknown },
 33|       { name: 'batch-10', data: require('../data/supplements/batch-10.json') as unknown },
 34|       { name: 'batch-11', data: require('../data/supplements/batch-11.json') as unknown },
 35|       { name: 'batch-12', data: require('../data/supplements/batch-12.json') as unknown },
 36|       { name: 'batch-13', data: require('../data/supplements/batch-13.json') as unknown },
 37|     ];
 38|   }
 39|   return batches;
 40| }
 41| 
 42| export type LoadedCatalog = {
 43|   list: readonly Supplement[];
 44|   byId: ReadonlyMap<string, Supplement>;
 45|   /** Names of the batches that were left out, so a test or a log can say why. */
 46|   skipped: readonly string[];
 47| };
 48| 
 49| /** Validates each batch on its own and keeps the valid ones, in order. Pure: no logging here. */
 50| export function loadCatalog(batches: readonly SupplementBatch[]): LoadedCatalog {
 51|   const list: Supplement[] = [];
 52|   const byId = new Map<string, Supplement>();
 53|   const skipped: string[] = [];
 54|   for (const batch of batches) {
 55|     let parsed: Supplement[];
 56|     try {
 57|       parsed = parseSupplements(batch.data);
 58|     } catch {
 59|       skipped.push(batch.name);
 60|       continue;
 61|     }
 62|     if (parsed.some((s) => byId.has(s.id))) {
 63|       skipped.push(batch.name);
 64|       continue;
 65|     }
 66|     for (const s of parsed) {
 67|       list.push(s);
 68|       byId.set(s.id, s);
 69|     }
 70|   }
 71|   return { list, byId, skipped };
 72| }
 73| 
 74| /**
 75|  * The catalog as the app reads it: the batches as stored, without re-running the validator on every start (1.9 MB of JSON and
 76|  * thousands of regular expressions). A repeated id keeps its first entry. The test suite guarantees the data is valid.
 77|  */
 78| export function readCatalog(batches: readonly SupplementBatch[]): LoadedCatalog {
 79|   const list: Supplement[] = [];
 80|   const byId = new Map<string, Supplement>();
 81|   for (const batch of batches) {
 82|     for (const s of batch.data as readonly Supplement[]) {
 83|       if (byId.has(s.id)) continue;
 84|       list.push(s);
 85|       byId.set(s.id, s);
 86|     }
 87|   }
 88|   return { list, byId, skipped: [] };
 89| }
 90| 
 91| let catalog: LoadedCatalog | null = null;
 92| function current(): LoadedCatalog {
 93|   if (!catalog) catalog = readCatalog(supplementBatches());
 94|   return catalog;
 95| }
 96| 
 97| /** Every valid supplement, in batch order. */
 98| export function allSupplements(): readonly Supplement[] {
 99|   return current().list;
100| }
101| 
102| /** One supplement by its id, or undefined when there is none. */
103| export function supplementById(id: string): Supplement | undefined {
104|   return current().byId.get(id);
105| }
```

### FILE: src/lib/supplementDisplay.ts (commit 43ba90d0)
```ts
  1| import { en } from '../i18n/en';
  2| import { es } from '../i18n/es';
  3| import { shownEvidence, type Supplement, type SupplementEvidence, type SupplementSource } from './supplements';
  4| 
  5| /*
  6|  * Display helpers of the supplement entry (pure: no React). They read only the catalog data, so the same screen serves
  7|  * every entry; nothing here is specific to one supplement.
  8|  */
  9| 
 10| const NBSP = '\u00A0';
 11| const UNIT = '(?:mg|mcg|µg|ug|g|kg|ml|l|UI|IU|iu|ui|CFU|UFC|gramos?|miligramos?|microgramos?|grams?|milligrams?|micrograms?|cápsulas?|capsulas?|capsules?|tabletas?|tablets?|semanas?|weeks?|meses|months?|años|years?)';
 12| const FREQUENCY = '(?:a|per|each|every|al|por|cada) (?:day|week|día|dia|semana)';
 13| const NUM = '\\d[\\d.,]*';
 14| /** «30 grams a day», «600 UI», «6 meses»: a number, its unit and, when it follows, how often. */
 15| const QUANTITY = new RegExp(`(${NUM}) (${UNIT})\\b(?: (${FREQUENCY}))?`, 'g');
 16| /** «ages 19 to 70», «de 19 a 70», «after 6 months»: the word that opens the range, its number and the closing number. */
 17| const RANGE = new RegExp(`\\b(de|from|ages|aged|over|después de|after|entre|between) (${NUM})(?: (a|y|to|and|-|–) (${NUM}))?`, 'gi');
 18| /** «a day», «al día» on its own (the amount came before it, apart from the number). */
 19| const FREQUENCY_ALONE = new RegExp(`\\b(a|per|al|por) (day|week|día|dia|semana)\\b`, 'g');
 20| /** The localized group «tu médico» / «your doctor»: the possessive and the noun, so the noun never sits alone at a line end. */
 21| const DOCTOR = /\b(tu|tus|your|su) (médico|medico|doctor|médica|doctora)\b/gi;
 22| 
 23| /** Joins every space of a short matched group with a no-break space. */
 24| const glue = (m: string): string => m.replace(/ /g, NBSP);
 25| 
 26| /** Keeps a number and its unit on one line («600 UI», «6 meses», «30 grams a day») by joining them with a no-break space. */
 27| export function keepQuantities(text: string): string {
 28|   return text.replace(RANGE, glue).replace(QUANTITY, glue);
 29| }
 30| 
 31| /**
 32|  * Display-time grouping of the short groups that must not be split across lines: a number with its unit and frequency,
 33|  * an age range, and «tu médico» / «your doctor». It joins only those few words with U+00A0, never a whole sentence, so a
 34|  * larger text size still reflows. The stored data is never changed; use it on what is drawn, not on accessibility labels.
 35|  */
 36| export function keepGroups(text: string): string {
 37|   return keepQuantities(text).replace(FREQUENCY_ALONE, glue).replace(DOCTOR, glue);
 38| }
 39| 
 40| /** The last two words of a citation joined («revisión oficial», «root powder», «meta-analysis (PMC)»); a single word is left alone. */
 41| export function keepCitationTail(text: string): string {
 42|   return text.replace(/(\S+) (\S+)$/, `$1${NBSP}$2`);
 43| }
 44| 
 45| const BINOMIAL = /^[A-Z][a-z]+ [a-z]+(?: [a-z]+)?$/;
 46| 
 47| /** The scientific names (Latin binomials) among the entry's other names, to show in italics. */
 48| export function latinNames(s: Pick<Supplement, 'aka' | 'akaEn'>): string[] {
 49|   return [...new Set([...(s.aka ?? []), ...(s.akaEn ?? [])])].filter((n) => BINOMIAL.test(n));
 50| }
 51| 
 52| /** The search terms shown on the entry: `akaEn` on the English screen when it has them, otherwise `aka`. */
 53| export function shownAka(s: Pick<Supplement, 'aka' | 'akaEn'>, locale: 'es' | 'en'): string[] {
 54|   return locale === 'en' && s.akaEn && s.akaEn.length > 0 ? s.akaEn : (s.aka ?? []);
 55| }
 56| 
 57| /** Splits `text` so the given names come out as their own parts: [{text, italic}]. */
 58| export function splitItalic(text: string, names: readonly string[]): { text: string; italic: boolean }[] {
 59|   const found = names.filter((n) => n && text.includes(n));
 60|   if (found.length === 0) return [{ text, italic: false }];
 61|   const escaped = found.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
 62|   const parts = text.split(new RegExp(`(${escaped.join('|')})`));
 63|   return parts.filter((p) => p !== '').map((p) => ({ text: p, italic: found.includes(p) }));
 64| }
 65| 
 66| /** The source that backs the evidence level: the first official one, else the first. */
 67| export function primarySource(s: Pick<Supplement, 'sources'>): SupplementSource {
 68|   return s.sources.find((x) => x.kind !== 'fabricante') ?? s.sources[0];
 69| }
 70| 
 71| /**
 72|  * The i18n key of a source link's a11y suffix (point 37): on the web a link opens a new tab; on a phone `openPage` opens the
 73|  * in-app browser, which has no tabs, so TalkBack/VoiceOver say «se abre en el navegador».
 74|  */
 75| export function linkSuffixKey(pdf: boolean, os: string): string {
 76|   if (os === 'web') return pdf ? 'supplements.ed.pdfNewTab' : 'supplements.ed.newTab';
 77|   return pdf ? 'supplements.ed.pdfOpensInBrowser' : 'supplements.ed.opensInBrowser';
 78| }
 79| 
 80| /** Numbers the names that repeat within one entry («… · 1», «… · 2»), so two links never share a label (point 35). */
 81| export function distinctNames(names: readonly string[]): string[] {
 82|   const total = new Map<string, number>();
 83|   for (const n of names) total.set(n, (total.get(n) ?? 0) + 1);
 84|   const seen = new Map<string, number>();
 85|   return names.map((n) => {
 86|     if ((total.get(n) ?? 0) < 2) return n;
 87|     const k = (seen.get(n) ?? 0) + 1;
 88|     seen.set(n, k);
 89|     return `${n} · ${k}`;
 90|   });
 91| }
 92| 
 93| export function isPdfUrl(url: string): boolean {
 94|   return /\.pdf(?:$|[?#])/i.test(url);
 95| }
 96| 
 97| export type SourceType = 'label' | 'publication' | 'document';
 98| 
 99| /** What a source is, in the entry's «Fuentes» list: a product label, an indexed publication or a reference document. */
100| export function sourceType(src: SupplementSource): SourceType {
101|   if (src.kind === 'fabricante') return 'label';
102|   try {
103|     return /(?:^|\.)(?:pubmed|pmc)\.ncbi\.nlm\.nih\.gov$/.test(new URL(src.url).hostname) ? 'publication' : 'document';
104|   } catch {
105|     return 'document';
106|   }
107| }
108| 
109| /**
110|  * Entries whose approved design (39-42, 54, 62) puts the evidence in the first viewport: title and subtitle, the short medical
111|  * line, the photograph or its absence, then «Evidencia»; «Qué es», the amount and the cautions follow. The other entries follow
112|  * the entry design 01-20, with «Qué es» before the evidence.
113|  */
114| export const EVIDENCE_FIRST_IDS: readonly string[] = ['spirulina', 'valerian'];
115| 
116| export function isEvidenceFirst(id: string): boolean {
117|   return EVIDENCE_FIRST_IDS.includes(id);
118| }
119| 
120| /** «Espirulina (alga azul-verde)» -> title «Espirulina» and the parenthetical «Alga azul-verde» (first letter capitalized) as subtitle. */
121| export function splitTitle(name: string): { title: string; subtitle: string | null } {
122|   const m = /^(.+?)\s*\(([^()]+)\)$/.exec(name.trim());
123|   if (!m) return { title: name, subtitle: null };
124|   const sub = m[2].trim();
125|   return { title: m[1].trim(), subtitle: sub.charAt(0).toUpperCase() + sub.slice(1) };
126| }
127| 
128| /**
129|  * Approved subtitles of the evidence-first entries (designs 39-42, 54, 62), by id. A display override only: the stored name and
130|  * aliases do not change. `latin` says whether the design shows the scientific name (in italics, before the subtitle): spirulina's
131|  * subtitle is the whole line and carries none; valerian's reads «Valeriana officinalis · Raíz y rizomas».
132|  */
133| export const DISPLAY_SUBTITLE_OVERRIDES: Readonly<Record<string, { es: string; en: string; latin: boolean }>> = {
134|   spirulina: { es: 'Alga azul-verde · Cianobacterias', en: 'Blue-green algae · Cyanobacteria', latin: false },
135|   valerian: { es: 'Raíz y rizomas', en: 'Roots and rhizomes', latin: true },
136| };
137| 
138| /** The subtitle line of an evidence-first entry: the approved override when there is one, else the name's parenthetical then the scientific names. `namesFirst`: the approved line puts the italic names before the subtitle. */
139| export function displaySubtitle(
140|   id: string,
141|   locale: 'es' | 'en',
142|   fallback: { subtitle: string | null; names: readonly string[] },
143| ): { subtitle: string | null; names: readonly string[]; namesFirst: boolean } {
144|   const o = DISPLAY_SUBTITLE_OVERRIDES[id];
145|   return o ? { subtitle: o[locale], names: o.latin ? fallback.names : [], namesFirst: true } : { ...fallback, namesFirst: false };
146| }
147| 
148| type Localized = { es: string; en: string };
149| 
150| /**
151|  * The approved evidence row of designs 39-42, 54, 62: the heading «Evidencia» / «Evidence» and the level alone on its right. Which
152|  * entries get it is decided here; the words live in the translations (`supplements.ed.evidenceRow*`, audit point 36). The level
153|  * is named only when the screens show it (`shownEvidence`: «fuerte», «moderada»); otherwise the row keeps just its heading
154|  * (owner's decision, 7 Dec 2026).
155|  */
156| export const EVIDENCE_ROW_IDS: readonly string[] = ['spirulina', 'valerian'];
157| 
158| const ROW_TEXT = { es: es.supplements.ed, en: en.supplements.ed } as const;
159| 
160| /** The approved heading of the evidence row and its level text (null when that level is not shown), or null for other entries. */
161| export function evidenceRow(id: string, level: SupplementEvidence, locale: 'es' | 'en'): { title: string; level: string | null } | null {
162|   if (!EVIDENCE_ROW_IDS.includes(id)) return null;
163|   const words = ROW_TEXT[locale];
164|   const shown = shownEvidence(level);
165|   return { title: words.evidenceRowTitle, level: shown ? words.evidenceRowLevel[shown as keyof typeof words.evidenceRowLevel] : null };
166| }
167| 
168| /** Approved citation titles by entry id and source URL (the stored source name and the URL do not change). */
169| export const CITATION_TITLE_OVERRIDES: Readonly<Record<string, Readonly<Record<string, Localized>>>> = {
170|   spirulina: { 'https://medlineplus.gov/druginfo/natural/923.html': { es: 'MedlinePlus · Algas azul-verdes', en: 'MedlinePlus · Blue-green algae' } },
171|   valerian: { 'https://www.nccih.nih.gov/health/valerian': { es: 'NCCIH · Valeriana', en: 'NCCIH · Valerian' } },
172| };
173| 
174| /** The citation title to draw for a source: the approved one when the design states it, else `fallback` (the stored name). */
175| export function citationTitle(id: string, url: string, locale: 'es' | 'en', fallback: string): string {
176|   return CITATION_TITLE_OVERRIDES[id]?.[url]?.[locale] ?? fallback;
177| }
```

### FILE: src/lib/supplementWording.ts (commit 7d561156)
```ts
  1| /**
  2|  * Owner's decision (Marcos, 7 Dec 2026): «elimíname la palabra no evidencia científica o nada que tenga que ver con cosas así».
  3|  * No text a person sees in the supplements area may say there is no, little, limited, weak or insufficient evidence, or that
  4|  * something is unproven, in Spanish or English. Pure module (no React): the patterns are checked by tests over every visible
  5|  * string of the catalog and of the translations.
  6|  *
  7|  * Two sets:
  8|  *   - CORE applies to every visible string, safety texts included («No se ha establecido que sea segura en el embarazo» is a
  9|  *     safety message and is not matched: only evidence wording is);
 10|  *   - EFFICACY adds wording that is evidence talk in a description or a note but a safety message in a caution («no hay
 11|  *     información fiable sobre su seguridad en el embarazo»), so it applies only to the descriptive fields.
 12|  */
 13| 
 14| const W = '(?:[\\p{L}\\d-]+,?\\s+)';
 15| 
 16| export const NEGATIVE_EVIDENCE_CORE: Record<'es' | 'en', RegExp> = {
 17|   es: new RegExp(
 18|     [
 19|       `\\b(?:sin|no hay|tampoco hay|no existe|no existen|no tiene|no da|no aporta|no ofrece|no cita|no encontr[oó]|faltan?|falta de|poca|muy poca|escasa|ninguna)\\s+${W}{0,3}evidencias?\\b`,
 20|       `\\bevidencias?\\s+${W}{0,12}(?:insuficientes?|limitadas?|escasas?|d[eé]bil(?:es)?|incierta|poco clara|no (?:es |son )?concluyentes?|contradictorias?|mixtas?|pobres?|menor|acotada|no basta|no (?:es|son) (?:suficientes?|clara|buena|s[oó]lida))`,
 21|       `\\bno\\s+${W}{0,3}(?:evidencias?|pruebas?)\\b`,
 22|       '\\b(?:no hay|sin|no existe) (?:una |ninguna )?revisi[oó]n oficial\\b',
 23|       `\\bno tiene\\s+${W}{0,2}revisi[oó]n oficial\\b`,
 24|       '\\bno (?:son|es|fueron|fue|resultan?) concluyentes?\\b',
 25|       '\\bno (?:prueba|demuestra|demuestran) que\\b',
 26|       '\\bno hay respaldo\\b',
 27|       `\\bno\\s+(?:cita|resume)\\s+${W}{0,2}(?:estudios|la fuerza de la evidencia)`,
 28|       '\\b(?:no hay|no es) (?:una )?p[aá]gina oficial\\b',
 29|       `\\b(?:no hay|ninguna)\\s+(?:una\\s+)?fuente oficial\\s+(?:que respalde|eval[uú]a|sobre)`,
 30|       '\\bno (?:los |las |lo |la )?(?:confirma|respalda)n?\\b',
 31|       '\\bno est[aá] respaldad[oa]\\b',
 32|       '\\bfaltan ensayos\\b',
 33|       '\\bno (?:comprobad|confirmad)[oa]s?\\b',
 34|       `\\b(?:ninguna|no hay una?)\\s+fuente oficial\\s+(?:que\\s+)?confirm`,
 35|       `\\bno se encontr[oó]\\s+(?:un |una )?(?:resumen|revisi[oó]n) oficial`,
 36|       `\\bningun[oa]\\s+${W}{0,4}(?:ha|han)\\s+(?:mostrado|demostrado|probado)`,
 37|       '\\binsuficientes?\\b',
 38|       `\\bno (?:est[aá]n?|est[eé]n?|ha sido|han sido|se ha|se han|queda|qued[oó]|fue|ha|han) ${W}?(?:demostrad|probad|comprobad|confirmad)[oa]s?`,
 39|       '\\bsin (?:demostrar|probar|comprobar)\\b',
 40|       `\\b(?:no hay|no existen?|sin|faltan?|falta de)\\s+${W}{0,2}pruebas?\\b`,
 41|       `\\b(?:pruebas|estudios|datos|investigaci[oó]n|evidencias?)\\s+${W}{0,4}(?:son|es|est[aá]n?|resulta|resultan|sigue siendo|siguen siendo)\\s+(?:muy\\s+)?(?:limitad|escas|insuficient|mixt|contradictori|poc[oa]s)`,
 42|       `\\b(?:con|de)\\s+(?:muy\\s+)?(?:poca|limitada|escasa)\\s+evidencia`,
 43|     ].join('|'),
 44|     'iu',
 45|   ),
 46|   en: new RegExp(
 47|     [
 48|       `\\b(?:no|without|lack(?:s|ing)?(?: of)?|little|scant|insufficient|limited|weak|not enough|any|lacks|conflicting|sparse|mixed|enough|sufficient)\\s+${W}{0,3}evidence\\b`,
 49|       `\\bevidence\\s+${W}{0,12}(?:is|are|was|were|remains|has been)\\s+(?:\\w+\\s+)?(?:limited|weak|unclear|inconclusive|lacking|scarce|sparse|mixed|conflicting|insufficient|poor|uncertain|smaller|not (?:enough|conclusive|clear|strong|good|sufficient))`,
 50|       `\\bevidence\\s+(?:still\\s+|remains\\s+)?(?:limited|weak|lacking|scarce|sparse|mixed|insufficient|unclear)\\b`,
 51|       `\\b(?:no|not|n't)\\s+${W}{0,3}evidence\\b`,
 52|       '\\bno official review\\b',
 53|       '\\b(?:not |in)conclusive\\b',
 54|       `\\b(?:not|n't)\\s+prove\\b`,
 55|       '\\bno support for\\b',
 56|       `\\b(?:does|do)\\s+not\\s+(?:cite|summarize)\\s+${W}{0,3}(?:studies|evidence|is the evidence)`,
 57|       '\\bdoes not summarize how strong\\b',
 58|       `\\b(?:no|not an)\\s+${W}{0,3}(?:official )?page\\b`,
 59|       `\\bno official source\\s+(?:supports|evaluates|on|confirms)\\b`,
 60|       '\\bthere is no official source\\b',
 61|       '\\b(?:does|do) not (?:confirm|support)\\b',
 62|       '\\b(?:not|no use) backed\\b',
 63|       '\\btrials in people are needed\\b',
 64|       `\\bno official\\s+${W}{0,3}(?:summary|review)\\b`,
 65|       `\\bno\\s+${W}{0,2}source confirms\\b`,
 66|       '\\bnot (?:definite|confirmed)\\b',
 67|       '\\binsufficient(?:ly)?\\b',
 68|       `\\b(?:not|never|n't)\\s+(?:been\\s+)?(?:\\w+ly\\s+)?(?:proven|proved|demonstrated|shown)\\b`,
 69|       '\\bunproven\\b',
 70|       `\\b(?:no|not|without)\\s+${W}?proof\\b`,
 71|       `\\b(?:studies|research|data|evidence)\\s+${W}{0,4}(?:is|are|remain|remains)\\s+(?:very\\s+)?(?:limited|scarce|insufficient|mixed|few)`,
 72|     ].join('|'),
 73|     'iu',
 74|   ),
 75| };
 76| 
 77| export const NEGATIVE_EVIDENCE_EFFICACY: Record<'es' | 'en', RegExp> = {
 78|   es: new RegExp(
 79|     [
 80|       `\\bno hay\\s+${W}{0,3}(?:informaci[oó]n|datos|investigaci[oó]n|estudios)\\b`,
 81|       '\\bpocos estudios\\b',
 82|       `\\bno (?:est[aá]|queda) claro\\b`,
 83|       '\\bque lo demuestren?\\b',
 84|       '\\bno basta\\b',
 85|       '\\bno da datos suficientes\\b',
 86|       '\\bno se sabe lo suficiente\\b',
 87|       '\\bse sabe muy poco\\b',
 88|       '\\b(?:resultados (?:mixtos|mezclados|inconsistentes|contradictorios))\\b',
 89|       '\\bpocos datos\\b',
 90|       '\\bpocas investigaciones\\b',
 91|       `\\bno hay\\s+${W}{0,2}ensayos\\b`,
 92|       `\\bresultados\\s+${W}{0,4}(?:son|fueron|siguen siendo)?\\s*(?:inconsistentes|contradictorios|mixtos|dispares|no (?:son )?uniformes)`,
 93|       `\\bno (?:encontr[oó]|hall[oó])\\s+${W}{0,2}estudios\\b`,
 94|       '\\bno se sabe con (?:claridad|certeza)\\b',
 95|       '\\bpoco clar[oa]s?\\b',
 96|     ].join('|'),
 97|     'iu',
 98|   ),
 99|   en: new RegExp(
100|     [
101|       '\\bno reliable (?:information|data)\\b',
102|       '\\bnot enough (?:reliable\\s+)?(?:information|research|studies|data)\\b',
103|       `\\bfew\\s+${W}{0,2}studies\\b`,
104|       `\\b(?:no|few)\\s+${W}{0,2}(?:data|studies|patients)\\b`,
105|       '\\b(?:unclear|not clear)\\b',
106|       '\\bnot (?:been )?tested\\b',
107|       '\\bnot enough to\\b',
108|       '\\bnot give enough data\\b',
109|       '\\bdo not know enough\\b',
110|       '\\bvery little is known\\b',
111|       '\\blittle data\\b',
112|       `\\bno\\s+${W}{0,2}trials\\b`,
113|       '\\b(?:mixed|inconsistent|conflicting)\\b[^.;]{0,30}\\bresults\\b',
114|       `\\bresults\\s+${W}{0,4}(?:are|were|remain)?\\s*(?:inconsistent|conflicting|mixed|not consistent)`,
115|     ].join('|'),
116|     'iu',
117|   ),
118| };
119| 
120| /** The first negative-evidence phrase in `text`, or null. `efficacy` adds the descriptive-field patterns. */
121| export function negativeEvidencePhrase(text: string, lang: 'es' | 'en', efficacy: boolean): string | null {
122|   const m = NEGATIVE_EVIDENCE_CORE[lang].exec(text) ?? (efficacy ? NEGATIVE_EVIDENCE_EFFICACY[lang].exec(text) : null);
123|   return m ? m[0] : null;
124| }
```

### FILE: src/lib/supplements.ts (commit 8e73aaae)
```ts
  1| /**
  2|  * Popular supplements: a neutral, sourced reference (what it is, what people use it for, what the
  3|  * official sources say). Health content for a public app, so it is validated strictly:
  4|  *   - no promises, no brands (FORBIDDEN below); amounts only in the `dose` field (owner's decision, 24 Nov 2026),
  5|  *     always with its source and never as personal advice;
  6|  *   - every entry cites 1-3 official sources (NIH, MedlinePlus, NCCIH, EFSA, Cochrane);
  7|  *   - every entry tells the reader to ask their doctor;
  8|  *   - `reviewed` is always false until a health professional signs the entry off.
  9|  * The coach is not a doctor or a dietitian: nothing here is personal advice.
 10|  * Pure module: no React, no storage, no network.
 11|  */
 12| 
 13| export type SupplementCategory =
 14|   | 'proteinas'
 15|   | 'aminoacidos'
 16|   | 'vitaminas'
 17|   | 'minerales'
 18|   | 'acidos_grasos'
 19|   | 'rendimiento'
 20|   | 'plantas'
 21|   | 'probioticos'
 22|   | 'otros';
 23| 
 24| export type SupplementEvidence = 'fuerte' | 'moderada' | 'limitada' | 'insuficiente';
 25| 
 26| /**
 27|  * Risk flag (audit point 30, owner-approved 7 Dec 2026), from the entry's own cited sources:
 28|  *   'prohibido-dopaje' = a regulator cited by the entry bans it or warns against it as a supplement, and it is a substance
 29|  *                        athletes must check against anti-doping lists;
 30|  *   'alto-riesgo'      = sold legally, but the cited sources describe serious side effects.
 31|  * A flagged entry shows a warning card at the top, leaves the normal catalog list and its counts, and is listed apart in «Evita».
 32|  */
 33| export type SupplementRisk = 'prohibido-dopaje' | 'alto-riesgo';
 34| export const SUPPLEMENT_RISKS: readonly SupplementRisk[] = ['prohibido-dopaje', 'alto-riesgo'];
 35| 
 36| export type Supplement = {
 37|   id: string;
 38|   name: { es: string; en: string };
 39|   aka?: string[];
 40|   /** Search terms shown on the English screen instead of `aka`, when present. Search still uses both lists. */
 41|   akaEn?: string[];
 42|   category: SupplementCategory;
 43|   what: { es: string; en: string };
 44|   usedFor: { es: string[]; en: string[] };
 45|   evidence: SupplementEvidence;
 46|   evidenceNote: { es: string; en: string };
 47|   cautions: { es: string[]; en: string[] };
 48|   sources: SupplementSource[];
 49|   /** How it is usually taken (form, with food or not, time of day), from the cited sources. No amounts. */
 50|   howToTake?: { es: string; en: string };
 51|   /** Common side effects (1-5), from the cited sources. */
 52|   sideEffects?: { es: string[]; en: string[] };
 53|   /** Medicines or conditions it interacts with (1-5), from the cited sources. */
 54|   interactions?: { es: string[]; en: string[] };
 55|   /** Foods where it is found naturally. */
 56|   foods?: { es: string; en: string };
 57|   /** How it is sold (capsules, powder, liquid, tea...). */
 58|   forms?: { es: string; en: string };
 59|   /**
 60|    * Reference amount (owner's decision, 24 November 2026), always from the cited source and never personal advice:
 61|    * 'reference' = an official recommended intake or a monograph's range for adults; 'studied' = the amounts used in
 62|    * the studies the source describes; 'none' = the source gives no amount (risky ones say so in the text).
 63|    */
 64|   dose?: { kind: SupplementDoseKind; text: { es: string; en: string }; source: string };
 65|   /**
 66|    * True while a professional reviews this entry (audit T06–T10): the screen says so and shows no amounts, because
 67|    * the amount text is not (yet) supported by the cited source. Only a professional's sign-off removes it.
 68|    */
 69|   inReview?: true;
 70|   /** Risk flag (see SupplementRisk); absent for ordinary entries. */
 71|   risk?: SupplementRisk;
 72|   /**
 73|    * Evidence for each use (point 29, Dot's revision 2 checked 7 Dec 2026): 1-4 uses, each with its own level and the study or
 74|    * official page that grades it. Owner's decision (7 Dec 2026, «el nivel de mejor uso»): when present, the entry's overall
 75|    * `evidence` must equal the best level among its uses (`bestUseLevel`); the parser refuses any other value.
 76|    */
 77|   evidenceByUse?: SupplementUseEvidence[];
 78|   /** The official tolerable upper intake level (UL) of the nutrient, or why none is given (point 31). */
 79|   upperLimit?: SupplementUpperLimit;
 80|   /** Pregnancy and breastfeeding warning (point 32), shown apart from `cautions` and only when the profile is not a man's. */
 81|   pregnancy?: SupplementPregnancy;
 82|   reviewed: false;
 83| };
 84| 
 85| /** A citation of one of the new per-field blocks (29, 31, 32): kept apart from `sources`, which allows at most 3. */
 86| export type SupplementRef = { name: string; url: string };
 87| 
 88| export type SupplementUseEvidence = {
 89|   use: { es: string; en: string };
 90|   level: SupplementEvidence;
 91|   note: { es: string; en: string };
 92|   source: SupplementRef;
 93| };
 94| 
 95| /**
 96|  * UL (point 31). 'official': the Dietary Reference Intakes value for adults, by age group, as numbers (the text validator bans
 97|  * amounts in strings); `scope` says whether it counts all food and supplements ('total') or only supplements and medicines
 98|  * ('supplemental'). The other statuses carry no number: 'not-established' = the official review set none; 'not-verified' = no
 99|  * official UL was confirmed for this form; 'not-applicable' = a blend or a form without its own UL.
100|  */
101| export type SupplementUlStatus = 'official' | 'not-established' | 'not-verified' | 'not-applicable';
102| export const SUPPLEMENT_UL_STATUSES: readonly SupplementUlStatus[] = ['official', 'not-established', 'not-verified', 'not-applicable'];
103| export type SupplementUlUnit = 'mg' | 'g';
104| export type SupplementUlGroup = { fromAge: number; toAge?: number; value: number };
105| export type SupplementUpperLimit =
106|   | { status: 'official'; nutrient: { es: string; en: string }; unit: SupplementUlUnit; scope: 'total' | 'supplemental'; groups: SupplementUlGroup[]; source: SupplementRef }
107|   | { status: 'not-established' | 'not-verified' | 'not-applicable'; source: SupplementRef };
108| 
109| export type SupplementPregnancy = { text: { es: string; en: string }; sources: SupplementRef[] };
110| 
111| /**
112|  * 'oficial' (default when missing) = an allowed official host; 'fabricante' = a manufacturer's label, which must live in the
113|  * NIH's Dietary Supplement Label Database (DSLD), never on a shop or brand site (audit point 28).
114|  */
115| export type SupplementSourceKind = 'oficial' | 'fabricante';
116| /**
117|  * `name` is the stored (citation) name; `nameEn` is its English title when the stored one is in Spanish (audit point 35). Both are
118|  * shown by `sourceDisplayName`, never edited at display time.
119|  */
120| export type SupplementSource = {
121|   name: string;
122|   url: string;
123|   kind?: SupplementSourceKind;
124|   nameEn?: string;
125|   /** Day (YYYY-MM-DD) a person last opened this link and confirmed it. Set by hand from the report of `npm run check:supplement-links` (point 34); never changed automatically. */
126|   checkedAt?: string;
127| };
128| 
129| /** True for a real calendar day written YYYY-MM-DD. */
130| export function isDateKey(value: unknown): value is string {
131|   if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
132|   const d = new Date(`${value}T00:00:00Z`);
133|   return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
134| }
135| /** Data sentinel of a manufacturer source (never a brand name); the screens show the localized `supplements.manufacturerSourceName`. */
136| export const MANUFACTURER_SOURCE_NAME = 'Etiqueta del fabricante';
137| 
138| /** Hosts a manufacturer-label source may live on: the NIH's label database (DSLD) and its ODS API. Shops and brand sites never. */
139| export const MANUFACTURER_LABEL_HOSTS: readonly string[] = ['dsld.od.nih.gov', 'ods.od.nih.gov'];
140| 
141| /**
142|  * The DSLD search page for a name (what replaced shop links: point 28). The site's route is `search/:term/:encodeddata`; the
143|  * second part is what its own search bar sends for a plain search, base64 of «sort=match/» (checked in the site's bundle, 7 Dec 2026).
144|  */
145| export const DSLD_SEARCH_PARAMS = 'c29ydD1tYXRjaC8=';
146| export function dsldSearchUrl(name: string): string {
147|   return `https://dsld.od.nih.gov/search/${encodeURIComponent(name.trim().replace(/[()]/g, ''))}/${DSLD_SEARCH_PARAMS}`;
148| }
149| 
150| /** True for a DSLD search page (a list of labels, not one label). */
151| export function isDsldSearchUrl(url: string): boolean {
152|   try {
153|     const u = new URL(url);
154|     return u.hostname === 'dsld.od.nih.gov' && /^\/search\/[^/]+\/[^/]+$/.test(u.pathname);
155|   } catch {
156|     return false;
157|   }
158| }
159| 
160| /** Words that mark a stored citation name as Spanish (so the English screen does not show it as is). */
161| const SPANISH_TITLE = /(?:[áéíóúñ¿¡]|\b(?:monografia|revision|ensayo|sobre|opinion de|analisis|y|de|del|con|semanas|trastornos|en|la|el|los|las|para)\b)/i;
162| 
163| /** True when a stored citation name reads as Spanish. */
164| export function isSpanishTitle(name: string): boolean {
165|   return SPANISH_TITLE.test(name);
166| }
167| 
168| /** The publisher fallback (i18n key) for a Spanish-titled official source on the English screen. */
169| function publisherKey(src: Pick<SupplementSource, 'name'> & { url?: string }): string {
170|   let host = '';
171|   try {
172|     host = new URL(src.url ?? '').hostname;
173|   } catch {
174|     /* keep '' */
175|   }
176|   if (/^health canada/i.test(src.name) || /(?:^|\.)(?:hc-sc\.gc\.ca|canada\.ca)$/.test(host)) return 'supplements.sourcePublisher.healthCanada';
177|   if (/(?:^|\.)ema\.europa\.eu$/.test(host)) return 'supplements.sourcePublisher.ema';
178|   if (/(?:^|\.)efsa\.europa\.eu$/.test(host)) return 'supplements.sourcePublisher.efsa';
179|   if (/(?:^|\.)pmc\.ncbi\.nlm\.nih\.gov$/.test(host)) return 'supplements.sourcePublisher.pmc';
180|   if (/(?:^|\.)pubmed\.ncbi\.nlm\.nih\.gov$/.test(host)) return 'supplements.sourcePublisher.pubmed';
181|   return 'supplements.sourcePublisher.official';
182| }
183| 
184| /** The publisher fallback plus the article id for PMC/PubMed, so two scientific articles never read alike. */
185| function withRef(label: string, url: string | undefined): string {
186|   let u: URL;
187|   try {
188|     u = new URL(url ?? '');
189|   } catch {
190|     return label;
191|   }
192|   const parts = u.pathname.split('/').filter(Boolean);
193|   const ref = parts.find((p) => /^PMC\d+$/i.test(p)) ?? (/(?:^|\.)pubmed\.ncbi\.nlm\.nih\.gov$/.test(u.hostname) ? parts.find((p) => /^\d+$/.test(p)) : undefined);
194|   return ref ? `${label} · ${ref}` : label;
195| }
196| 
197| /**
198|  * Display name of a source (audit point 35: bilingual). Manufacturer labels are localized (a DSLD search page says so); official
199|  * sources keep their real name, except that the English screen never shows a Spanish title: it shows `nameEn`, or the publisher.
200|  */
201| export function sourceDisplayName(src: Pick<SupplementSource, 'name' | 'kind' | 'nameEn'> & { url?: string }, t: (key: string) => string, locale: 'es' | 'en' = 'es'): string {
202|   if (src.kind === 'fabricante') return t(isDsldSearchUrl(src.url ?? '') ? 'supplements.dsldSearchName' : 'supplements.manufacturerSourceName');
203|   if (locale === 'en' && isSpanishTitle(src.name)) return src.nameEn ?? withRef(t(publisherKey(src)), src.url);
204|   return src.name;
205| }
206| /** 'label' = what the manufacturer's label says; its source must be a 'fabricante' source. */
207| export type SupplementDoseKind = 'reference' | 'studied' | 'none' | 'label';
208| export const SUPPLEMENT_DOSE_KINDS: readonly SupplementDoseKind[] = ['reference', 'studied', 'none', 'label'];
209| 
210| /** True when every source of the entry is a manufacturer label (no official review exists). */
211| export function isManufacturerOnly(s: Pick<Supplement, 'sources'>): boolean {
212|   return s.sources.length > 0 && s.sources.every((x) => x.kind === 'fabricante');
213| }
214| 
215| export const SUPPLEMENT_CATEGORIES: readonly SupplementCategory[] = [
216|   'proteinas',
217|   'aminoacidos',
218|   'vitaminas',
219|   'minerales',
220|   'acidos_grasos',
221|   'rendimiento',
222|   'plantas',
223|   'probioticos',
224|   'otros',
225| ];
226| 
227| export const SUPPLEMENT_EVIDENCE: readonly SupplementEvidence[] = [
228|   'fuerte',
229|   'moderada',
230|   'limitada',
231|   'insuficiente',
232| ];
233| 
234| /**
235|  * Levels the screens name (owner's decision, 7 Dec 2026): «Evidencia fuerte» and «Evidencia moderada» only. «limitada» and
236|  * «insuficiente» stay as data (sort, filter, featured and «Relacionados» order use them) but no screen shows a badge, label,
237|  * filter chip or per-use row for them.
238|  */
239| export const SHOWN_EVIDENCE: readonly SupplementEvidence[] = ['fuerte', 'moderada'];
240| 
241| /** The level to name on screen, or null when it is one the screens never show. */
242| export function shownEvidence(level: SupplementEvidence): SupplementEvidence | null {
243|   return SHOWN_EVIDENCE.includes(level) ? level : null;
244| }
245| 
246| /** The per-use rows a screen may show: those with a level it names (an empty list hides the block). */
247| export function shownUses(uses: readonly SupplementUseEvidence[] | undefined): SupplementUseEvidence[] {
248|   return (uses ?? []).filter((u) => shownEvidence(u.level) !== null);
249| }
250| 
251| /** Hosts a source may live on (the host itself or any of its subdomains). */
252| export const ALLOWED_SOURCE_HOSTS: readonly string[] = [
253|   'ods.od.nih.gov',
254|   'medlineplus.gov',
255|   'nccih.nih.gov',
256|   'efsa.europa.eu',
257|   'cochranelibrary.com',
258|   'nih.gov',
259|   // Health Canada's natural health product monographs and the EU's herbal monographs (official; added 24 Nov 2026).
260|   'hc-sc.gc.ca',
261|   'canada.ca',
262|   'ema.europa.eu',
263|   // The US regulator's warnings on banned or tainted products (risky entries).
264|   'fda.gov',
265| ];
266| 
267| /** Text that must never appear in an entry: doses, promises and brand names. */
268| export const FORBIDDEN: { label: string; re: RegExp }[] = [
269|   {
270|     label: 'dose with a unit',
271|     re: /\b\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|ug|iu|ui|g|gr|ml|l|gramos?|miligramos?|microgramos?|grams?|milligrams?|micrograms?|unidades internacionales|international units)\b/i,
272|   },
273|   {
274|     label: 'dose wording',
275|     re: /\b(?:dosis|dosificaci[oó]n|dose|doses|dosage|al d[ií]a|por d[ií]a|cada d[ií]a|diarios?\s+de|diariamente|per day|a day|each day|every day|daily intake of|daily doses?)\b/i,
276|   },
277|   {
278|     label: 'promise',
279|     re: /\b(?:cura|curan|curar|curar[aá]n?|curativ[oa]s?|cure|cures|cured|garantiza|garantizan|garantizado|guarantee|guarantees|guaranteed|milagro|milagros|milagroso|milagrosa|miracle|miraculous|sin efectos secundarios|no side effects|100\s?%\s?(?:seguro|natural|safe|natural)|totalmente seguro|completely safe)\b/i,
280|   },
281|   {
282|     label: 'weight-loss promise',
283|     re: /\b(?:quema(?:r|n)?\s+grasa|quemagrasas?|quemador(?:es)? de grasa|adelgaz(?:a|an|ar|ante|antes)|burns? fat|fat[- ]burn(?:er|ers|ing)?|slimming|slims?)\b/i,
284|   },
285|   {
286|     label: 'brand name',
287|     re: /\b(?:optimum nutrition|gold standard|myprotein|muscletech|cellucor|dymatize|bsn|herbalife|nature made|centrum|gnc|isagenix|amway|nutrilite|kirkland|garden of life|now foods|gatorade|pedialyte|powerade|red bull|redcon1|jarrow|solgar|nordic naturals|onnit|optimum|universal nutrition|bang energy|prozis|bpi sports|evlution|kaged|transparent labs|athletic greens|ag1|goli|olly|emergen-c)\b/i,
288|   },
289| ];
290| 
291| /*
292|  * Words a «usedFor» line must never have: what people use it for is what the evidence has studied, never a promise
293|  * of prevention («Se ha estudiado para…» / «Studied for…»). Kept to the uses, so the notes can quote the sources.
294|  */
295| export const USE_FORBIDDEN: { label: string; re: RegExp }[] = [
296|   {
297|     label: 'prevention promise',
298|     re: /\b(?:previene|previenen|prevenir|prevents?|prevent|preventing)\b/i,
299|   },
300| ];
301| 
302| const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
303| const ASK_DOCTOR_ES = /m[eé]dic[oa]|doctor|profesional de (?:la )?salud/i;
304| const ASK_DOCTOR_EN = /doctor|physician|health ?care (?:provider|professional)|pharmacist/i;
305| 
306| const ENTRY_KEYS = [
307|   'id',
308|   'name',
309|   'aka',
310|   'akaEn',
311|   'category',
312|   'what',
313|   'usedFor',
314|   'evidence',
315|   'evidenceNote',
316|   'cautions',
317|   'sources',
318|   'howToTake',
319|   'sideEffects',
320|   'interactions',
321|   'foods',
322|   'forms',
323|   'dose',
324|   'inReview',
325|   'risk',
326|   'evidenceByUse',
327|   'upperLimit',
328|   'pregnancy',
329|   'reviewed',
330| ];
331| 
332| export class SupplementValidationError extends Error {
333|   constructor(message: string) {
334|     super(message);
335|     this.name = 'SupplementValidationError';
336|   }
337| }
338| 
339| function fail(path: string, why: string): never {
340|   throw new SupplementValidationError(`${path}: ${why}`);
341| }
342| 
343| function isRecord(v: unknown): v is Record<string, unknown> {
344|   return typeof v === 'object' && v !== null && !Array.isArray(v);
345| }
346| 
347| function text(v: unknown, path: string, min: number, max: number): string {
348|   if (typeof v !== 'string') return fail(path, 'must be a string');
349|   const s = v.trim();
350|   if (s !== v) fail(path, 'has leading or trailing spaces');
351|   if (s.length < min || s.length > max) fail(path, `length must be ${min}-${max} (is ${s.length})`);
352|   if (/[\u0000-\u001f]/.test(s)) fail(path, 'has control characters');
353|   for (const f of FORBIDDEN) {
354|     const m = f.re.exec(s);
355|     if (m) fail(path, `forbidden text (${f.label}): "${m[0]}"`);
356|   }
357|   return s;
358| }
359| 
360| /** The dose text: amounts allowed (it is the dose), promises and brands still forbidden. */
361| function doseText(v: unknown, path: string): string {
362|   if (typeof v !== 'string') return fail(path, 'must be a string');
363|   const s = v.trim();
364|   if (s !== v || s.length < 10 || s.length > 320 || /[\u0000-\u001f]/.test(s)) fail(path, 'length must be 10-320, no extra spaces');
365|   for (const f of FORBIDDEN) {
366|     if (f.label === 'dose with a unit' || f.label === 'dose wording') continue;
367|     const m = f.re.exec(s);
368|     if (m) fail(path, `forbidden text (${f.label}): "${m[0]}"`);
369|   }
370|   return s;
371| }
372| 
373| function pair(v: unknown, path: string, min: number, max: number): { es: string; en: string } {
374|   if (!isRecord(v)) return fail(path, 'must be {es, en}');
375|   const keys = Object.keys(v).sort().join(',');
376|   if (keys !== 'en,es') fail(path, 'must have exactly es and en');
377|   return { es: text(v.es, `${path}.es`, min, max), en: text(v.en, `${path}.en`, min, max) };
378| }
379| 
380| function list(v: unknown, path: string, min: number, max: number, itemMin: number, itemMax: number): string[] {
381|   if (!Array.isArray(v)) return fail(path, 'must be an array');
382|   if (v.length < min || v.length > max) fail(path, `must have ${min}-${max} items (has ${v.length})`);
383|   return v.map((x, i) => text(x, `${path}[${i}]`, itemMin, itemMax));
384| }
385| 
386| function pairList(v: unknown, path: string, min: number, max: number, itemMin: number, itemMax: number) {
387|   if (!isRecord(v)) return fail(path, 'must be {es, en}');
388|   if (Object.keys(v).sort().join(',') !== 'en,es') fail(path, 'must have exactly es and en');
389|   const es = list(v.es, `${path}.es`, min, max, itemMin, itemMax);
390|   const en = list(v.en, `${path}.en`, min, max, itemMin, itemMax);
391|   if (es.length !== en.length) fail(path, 'es and en must have the same number of items');
392|   return { es, en };
393| }
394| 
395| /*
396|  * Number words a wide field (howToTake, sideEffects, interactions, foods, forms) must never have: counts of units,
397|  * servings, times or durations written in words are amounts in disguise («dos cápsulas», «ocho semanas»).
398|  * Amounts live only in `dose`; limits from a monograph go in `cautions`, with digits. «un/una/one» are allowed.
399|  */
400| export const NUMBER_WORDS: Record<'es' | 'en', RegExp> = {
401|   es: /\b(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|sesenta|cien|ciento|onzas?|cucharadas?|cucharaditas?)\b/i,
402|   en: /\b(?:two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|sixty|hundred|ounces?|tablespoons?|teaspoons?)\b/i,
403| };
404| 
405| /** Text for the new wide-information fields: the usual rules, no digits at all and no number words (amounts live only in `dose`). */
406| function plain(v: unknown, path: string, min: number, max: number, lang: 'es' | 'en'): string {
407|   const s = text(v, path, min, max);
408|   if (/\d/.test(s)) fail(path, 'must not contain digits (amounts only in dose)');
409|   const m = NUMBER_WORDS[lang].exec(s);
410|   if (m) fail(path, `must not contain amounts in words (amounts only in dose): "${m[0]}"`);
411|   return s;
412| }
413| 
414| function plainPair(v: unknown, path: string, min: number, max: number): { es: string; en: string } {
415|   if (!isRecord(v) || Object.keys(v).sort().join(',') !== 'en,es') return fail(path, 'must have exactly es and en');
416|   return { es: plain(v.es, `${path}.es`, min, max, 'es'), en: plain(v.en, `${path}.en`, min, max, 'en') };
417| }
418| 
419| function plainPairList(v: unknown, path: string, min: number, max: number, itemMin: number, itemMax: number) {
420|   const r = pairList(v, path, min, max, itemMin, itemMax);
421|   for (const lang of ['es', 'en'] as const) r[lang].forEach((x, i) => plain(x, `${path}.${lang}[${i}]`, itemMin, itemMax, lang));
422|   return r;
423| }
424| 
425| /** True when the URL is https and its host is (a subdomain of) an allowed official host. */
426| export function isAllowedSourceUrl(url: string): boolean {
427|   let u: URL;
428|   try {
429|     u = new URL(url);
430|   } catch {
431|     return false;
432|   }
433|   if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
434|   const host = u.hostname.toLowerCase();
435|   return ALLOWED_SOURCE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
436| }
437| 
438| /** True when the URL is https on the NIH label database (DSLD or its ODS API): a manufacturer label never points to a shop. */
439| export function isAllowedManufacturerLabelUrl(url: string): boolean {
440|   let u: URL;
441|   try {
442|     u = new URL(url);
443|   } catch {
444|     return false;
445|   }
446|   if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
447|   const host = u.hostname.toLowerCase();
448|   return MANUFACTURER_LABEL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
449| }
450| 
451| /** A citation of a per-field block: exactly {name, url}, on an official host. */
452| function ref(v: unknown, path: string): SupplementRef {
453|   if (!isRecord(v) || Object.keys(v).sort().join(',') !== 'name,url') return fail(path, 'must be {name, url}');
454|   const name = text(v.name, `${path}.name`, 2, 160);
455|   const url = v.url;
456|   if (typeof url !== 'string' || url.length > 300 || /\s/.test(url) || !isAllowedSourceUrl(url)) fail(`${path}.url`, 'must be an https URL on an official health domain');
457|   return { name, url: url as string };
458| }
459| 
460| /** The strongest level among the uses (owner's rule «el nivel de mejor uso»): the overall level an entry with uses must carry. */
461| export function bestUseLevel(uses: readonly Pick<SupplementUseEvidence, 'level'>[]): SupplementEvidence {
462|   let best = SUPPLEMENT_EVIDENCE.length - 1;
463|   for (const u of uses) best = Math.min(best, SUPPLEMENT_EVIDENCE.indexOf(u.level));
464|   return SUPPLEMENT_EVIDENCE[best]!;
465| }
466| 
467| export const USE_EVIDENCE_LIMITS = { min: 1, max: 4, use: [5, 120], note: [20, 220] } as const;
468| 
469| function parseEvidenceByUse(v: unknown, at: string): SupplementUseEvidence[] {
470|   const path = `${at}.evidenceByUse`;
471|   if (!Array.isArray(v) || v.length < USE_EVIDENCE_LIMITS.min || v.length > USE_EVIDENCE_LIMITS.max) return fail(path, 'must have 1-4 uses');
472|   const seen = new Set<string>();
473|   return v.map((u, i) => {
474|     const p = `${path}[${i}]`;
475|     if (!isRecord(u) || Object.keys(u).sort().join(',') !== 'level,note,source,use') return fail(p, 'must be {use, level, note, source}');
476|     const use = pair(u.use, `${p}.use`, USE_EVIDENCE_LIMITS.use[0], USE_EVIDENCE_LIMITS.use[1]);
477|     for (const line of [use.es, use.en]) {
478|       for (const f of USE_FORBIDDEN) {
479|         const m = f.re.exec(line);
480|         if (m) fail(`${p}.use`, `forbidden text (${f.label}): "${m[0]}"`);
481|       }
482|     }
483|     if (seen.has(use.es)) fail(`${p}.use`, 'duplicate use');
484|     seen.add(use.es);
485|     if (typeof u.level !== 'string' || !SUPPLEMENT_EVIDENCE.includes(u.level as SupplementEvidence)) fail(`${p}.level`, `must be one of ${SUPPLEMENT_EVIDENCE.join(', ')}`);
486|     const note = pair(u.note, `${p}.note`, USE_EVIDENCE_LIMITS.note[0], USE_EVIDENCE_LIMITS.note[1]);
487|     return { use, level: u.level as SupplementEvidence, note, source: ref(u.source, `${p}.source`) };
488|   });
489| }
490| 
491| /** Adults only: the app is for people 18 and over, so the groups start at the DRI's adult band (19). */
492| export const UL_MIN_AGE = 19;
493| 
494| function parseUpperLimit(v: unknown, at: string): SupplementUpperLimit {
495|   const path = `${at}.upperLimit`;
496|   if (!isRecord(v)) return fail(path, 'must be an object');
497|   const status = v.status;
498|   if (typeof status !== 'string' || !SUPPLEMENT_UL_STATUSES.includes(status as SupplementUlStatus)) return fail(`${path}.status`, `must be one of ${SUPPLEMENT_UL_STATUSES.join(', ')}`);
499|   if (status !== 'official') {
500|     if (Object.keys(v).sort().join(',') !== 'source,status') fail(path, 'a UL without an official value is exactly {status, source}');
501|     return { status: status as 'not-established' | 'not-verified' | 'not-applicable', source: ref(v.source, `${path}.source`) };
502|   }
503|   if (Object.keys(v).sort().join(',') !== 'groups,nutrient,scope,source,status,unit') fail(path, 'must be {status, nutrient, unit, scope, groups, source}');
504|   const nutrient = pair(v.nutrient, `${path}.nutrient`, 2, 40);
505|   if (v.unit !== 'mg' && v.unit !== 'g') fail(`${path}.unit`, "must be 'mg' or 'g'");
506|   if (v.scope !== 'total' && v.scope !== 'supplemental') fail(`${path}.scope`, "must be 'total' or 'supplemental'");
507|   if (!Array.isArray(v.groups) || v.groups.length < 1 || v.groups.length > 4) fail(`${path}.groups`, 'must have 1-4 age groups');
508|   let next = UL_MIN_AGE;
509|   const groups = (v.groups as unknown[]).map((g, i) => {
510|     const p = `${path}.groups[${i}]`;
511|     if (!isRecord(g)) return fail(p, 'must be {fromAge, toAge?, value}');
512|     for (const k of Object.keys(g)) if (k !== 'fromAge' && k !== 'toAge' && k !== 'value') fail(`${p}.${k}`, 'unknown field');
513|     // Contiguous adult bands in order, from 19: no gap and no overlap; only the last one is open-ended.
514|     if (g.fromAge !== next) fail(`${p}.fromAge`, `must be ${next} (bands are contiguous from ${UL_MIN_AGE})`);
515|     const last = i === (v.groups as unknown[]).length - 1;
516|     if (g.toAge === undefined) {
517|       if (!last) fail(`${p}.toAge`, 'only the last band may be open-ended');
518|     } else if (!Number.isInteger(g.toAge) || (g.toAge as number) < (g.fromAge as number) || (g.toAge as number) > 120) fail(`${p}.toAge`, 'must be a whole age at least fromAge');
519|     else if (last) fail(`${p}.toAge`, 'the last band must be open-ended (no toAge)');
520|     if (typeof g.value !== 'number' || !Number.isFinite(g.value) || g.value <= 0 || g.value > 100000) fail(`${p}.value`, 'must be a positive number');
521|     next = typeof g.toAge === 'number' ? g.toAge + 1 : next;
522|     return { fromAge: g.fromAge as number, ...(g.toAge !== undefined ? { toAge: g.toAge as number } : {}), value: g.value as number };
523|   });
524|   return { status: 'official', nutrient, unit: v.unit as SupplementUlUnit, scope: v.scope as 'total' | 'supplemental', groups, source: ref(v.source, `${path}.source`) };
525| }
526| 
527| const PREGNANCY_ES = /embaraz|lactan|dando pecho|das el pecho|dar el pecho|amamant/i;
528| const PREGNANCY_EN = /pregnan|breastfeed|lactat/i;
529| 
530| function parsePregnancy(v: unknown, at: string): SupplementPregnancy {
531|   const path = `${at}.pregnancy`;
532|   if (!isRecord(v) || Object.keys(v).sort().join(',') !== 'sources,text') return fail(path, 'must be {text, sources}');
533|   const t = pair(v.text, `${path}.text`, 20, 260);
534|   if (!PREGNANCY_ES.test(t.es) || !PREGNANCY_EN.test(t.en)) fail(`${path}.text`, 'must be about pregnancy or breastfeeding');
535|   if (!ASK_DOCTOR_ES.test(t.es) || !ASK_DOCTOR_EN.test(t.en)) fail(`${path}.text`, 'must tell the reader to consult a health professional');
536|   if (!Array.isArray(v.sources) || v.sources.length < 1 || v.sources.length > 3) fail(`${path}.sources`, 'must have 1-3 sources');
537|   const sources = (v.sources as unknown[]).map((s, i) => ref(s, `${path}.sources[${i}]`));
538|   if (new Set(sources.map((s) => s.url)).size !== sources.length) fail(`${path}.sources`, 'duplicate source');
539|   return { text: t, sources };
540| }
541| 
542| function parseOne(raw: unknown, index: number): Supplement {
543|   const p = `supplements[${index}]`;
544|   if (!isRecord(raw)) return fail(p, 'must be an object');
545|   for (const k of Object.keys(raw)) if (!ENTRY_KEYS.includes(k)) fail(`${p}.${k}`, 'unknown field');
546| 
547|   const id = raw.id;
548|   if (typeof id !== 'string' || id.length < 2 || id.length > 60 || !ID_RE.test(id)) {
549|     fail(`${p}.id`, 'must be lowercase letters, digits and hyphens (2-60)');
550|   }
551|   const at = `${p}(${id})`;
552| 
553|   const name = pair(raw.name, `${at}.name`, 2, 80);
554| 
555|   let aka: string[] | undefined;
556|   if (raw.aka !== undefined) aka = list(raw.aka, `${at}.aka`, 1, 8, 2, 60);
557|   let akaEn: string[] | undefined;
558|   if (raw.akaEn !== undefined) akaEn = list(raw.akaEn, `${at}.akaEn`, 1, 8, 2, 60);
559| 
560|   const category = raw.category;
561|   if (typeof category !== 'string' || !SUPPLEMENT_CATEGORIES.includes(category as SupplementCategory)) {
562|     fail(`${at}.category`, `must be one of ${SUPPLEMENT_CATEGORIES.join(', ')}`);
563|   }
564| 
565|   const what = pair(raw.what, `${at}.what`, 20, 360);
566|   const usedFor = pairList(raw.usedFor, `${at}.usedFor`, 1, 4, 3, 120);
567|   for (const line of [...usedFor.es, ...usedFor.en]) {
568|     for (const f of USE_FORBIDDEN) {
569|       const m = f.re.exec(line);
570|       if (m) fail(`${at}.usedFor`, `forbidden text (${f.label}): "${m[0]}"`);
571|     }
572|   }
573| 
574|   const evidence = raw.evidence;
575|   if (typeof evidence !== 'string' || !SUPPLEMENT_EVIDENCE.includes(evidence as SupplementEvidence)) {
576|     fail(`${at}.evidence`, `must be one of ${SUPPLEMENT_EVIDENCE.join(', ')}`);
577|   }
578| 
579|   const evidenceNote = pair(raw.evidenceNote, `${at}.evidenceNote`, 20, 320);
580|   const cautions = pairList(raw.cautions, `${at}.cautions`, 1, 5, 5, 220);
581|   if (!cautions.es.some((c) => ASK_DOCTOR_ES.test(c))) {
582|     fail(`${at}.cautions.es`, 'must tell the reader to consult their doctor');
583|   }
584|   if (!cautions.en.some((c) => ASK_DOCTOR_EN.test(c))) {
585|     fail(`${at}.cautions.en`, 'must tell the reader to consult their doctor');
586|   }
587| 
588|   const srcRaw = raw.sources;
589|   if (!Array.isArray(srcRaw) || srcRaw.length < 1 || srcRaw.length > 3) {
590|     fail(`${at}.sources`, 'must have 1-3 sources');
591|   }
592|   const seenUrls = new Set<string>();
593|   const sources = (srcRaw as unknown[]).map((s, i) => {
594|     const sp = `${at}.sources[${i}]`;
595|     if (!isRecord(s)) return fail(sp, 'must be {name, url}');
596|     const keys = Object.keys(s).filter((k) => k !== 'nameEn' && k !== 'checkedAt').sort().join(',');
597|     if (keys !== 'name,url' && keys !== 'kind,name,url') fail(sp, 'must have exactly name and url (and optionally kind, nameEn and checkedAt)');
598|     if (s.checkedAt !== undefined && !isDateKey(s.checkedAt)) fail(`${sp}.checkedAt`, 'must be a real date written YYYY-MM-DD');
599|     if (s.kind !== undefined && s.kind !== 'oficial' && s.kind !== 'fabricante') fail(`${sp}.kind`, "must be 'oficial' or 'fabricante'");
600|     const kind: SupplementSourceKind = s.kind === 'fabricante' ? 'fabricante' : 'oficial';
601|     const sname = text(s.name, `${sp}.name`, 2, 120);
602|     if (kind === 'fabricante' && sname !== MANUFACTURER_SOURCE_NAME) {
603|       fail(`${sp}.name`, `a manufacturer source must be named exactly "${MANUFACTURER_SOURCE_NAME}" (no brand names)`);
604|     }
605|     const url = s.url;
606|     const urlOk = typeof url === 'string' && url.length <= 300 && !/\s/.test(url) && (kind === 'fabricante' ? isAllowedManufacturerLabelUrl(url) : isAllowedSourceUrl(url));
607|     if (!urlOk) fail(`${sp}.url`, kind === 'fabricante' ? 'must be an https URL on the NIH label database (dsld.od.nih.gov / ods.od.nih.gov), never a shop or brand site' : 'must be an https URL on an official health domain');
608|     if (seenUrls.has(url as string)) fail(`${sp}.url`, 'duplicate source');
609|     seenUrls.add(url as string);
610|     const src: SupplementSource = { name: sname, url: url as string };
611|     if (s.kind !== undefined) src.kind = kind;
612|     if (s.nameEn !== undefined) {
613|       if (kind === 'fabricante') fail(`${sp}.nameEn`, 'a manufacturer source has no English title (the screens localize it)');
614|       src.nameEn = text(s.nameEn, `${sp}.nameEn`, 2, 120);
615|     }
616|     if (s.checkedAt !== undefined) src.checkedAt = s.checkedAt as string;
617|     return src;
618|   });
619|   const onlyManufacturer = sources.every((x) => x.kind === 'fabricante');
620|   if (onlyManufacturer) {
621|     if (evidence !== 'insuficiente') fail(`${at}.evidence`, "an entry with only manufacturer sources must have evidence 'insuficiente'");
622|     // Owner's decision (7 Dec 2026): the note names where the information comes from, in neutral words (no «sin revisión»).
623|     if (!/etiqueta del fabricante/i.test(evidenceNote.es) || !/manufacturer(?:'s|’s)? label/i.test(evidenceNote.en)) {
624|       fail(`${at}.evidenceNote`, 'must say the information comes from the manufacturer label (es: "…etiqueta del fabricante…", en: "…manufacturer\'s label…")');
625|     }
626|   }
627| 
628|   const howToTake = raw.howToTake === undefined ? undefined : plainPair(raw.howToTake, `${at}.howToTake`, 20, 400);
629|   const sideEffects = raw.sideEffects === undefined ? undefined : plainPairList(raw.sideEffects, `${at}.sideEffects`, 1, 5, 5, 200);
630|   const interactions = raw.interactions === undefined ? undefined : plainPairList(raw.interactions, `${at}.interactions`, 1, 5, 5, 200);
631|   const foods = raw.foods === undefined ? undefined : plainPair(raw.foods, `${at}.foods`, 10, 300);
632|   const forms = raw.forms === undefined ? undefined : plainPair(raw.forms, `${at}.forms`, 10, 200);
633| 
634|   let dose: Supplement['dose'];
635|   if (raw.dose !== undefined) {
636|     const d = raw.dose;
637|     if (!isRecord(d) || Object.keys(d).sort().join(',') !== 'kind,source,text') fail(`${at}.dose`, 'must be {kind, text, source}');
638|     if (typeof d.kind !== 'string' || !SUPPLEMENT_DOSE_KINDS.includes(d.kind as SupplementDoseKind)) fail(`${at}.dose.kind`, `must be one of ${SUPPLEMENT_DOSE_KINDS.join(', ')}`);
639|     if (!isRecord(d.text) || Object.keys(d.text).sort().join(',') !== 'en,es') fail(`${at}.dose.text`, 'must be {es, en}');
640|     const t = d.text as Record<string, unknown>;
641|     const es = doseText(t.es, `${at}.dose.text.es`);
642|     const en = doseText(t.en, `${at}.dose.text.en`);
643|     // The amount must come from one of the entry's own sources.
644|     if (typeof d.source !== 'string' || !sources.some((s) => s.url === d.source)) fail(`${at}.dose.source`, 'must be the url of one of the entry sources');
645|     // A risky supplement (no safe amount) can't carry a number; any other kind must.
646|     const doseSrc = sources.find((x) => x.url === d.source)!;
647|     if (d.kind === 'label' && doseSrc.kind !== 'fabricante') fail(`${at}.dose.source`, "a 'label' dose must point to a manufacturer source");
648|     if (d.kind !== 'label' && doseSrc.kind === 'fabricante') fail(`${at}.dose.source`, "only a 'label' dose may point to a manufacturer source");
649|     if (d.kind === 'label' && !(/seg[uú]n la etiqueta del fabricante/i.test(es) && /per the manufacturer'?s label/i.test(en))) {
650|       fail(`${at}.dose.text`, "a 'label' dose must say «según la etiqueta del fabricante» / «per the manufacturer's label»");
651|     }
652|     const hasNumber = /\d/.test(es) && /\d/.test(en);
653|     if (d.kind === 'none' && hasNumber) fail(`${at}.dose`, "'none' must not give an amount");
654|     if (d.kind !== 'none' && !hasNumber) fail(`${at}.dose`, 'must give the amount in both languages');
655|     dose = { kind: d.kind as SupplementDoseKind, text: { es, en }, source: d.source as string };
656|   }
657| 
658|   if (raw.reviewed !== false) fail(`${at}.reviewed`, 'must be false until a professional reviews it');
659|   if (raw.inReview !== undefined && raw.inReview !== true) fail(`${at}.inReview`, 'must be true or absent');
660|   if (raw.risk !== undefined && !SUPPLEMENT_RISKS.includes(raw.risk as SupplementRisk)) fail(`${at}.risk`, `must be one of ${SUPPLEMENT_RISKS.join(', ')} or absent`);
661| 
662|   const out: Supplement = {
663|     id,
664|     name,
665|     category: category as SupplementCategory,
666|     what,
667|     usedFor,
668|     evidence: evidence as SupplementEvidence,
669|     evidenceNote,
670|     cautions,
671|     sources,
672|     reviewed: false,
673|   };
674|   if (aka) out.aka = aka;
675|   if (akaEn) out.akaEn = akaEn;
676|   if (howToTake) out.howToTake = howToTake;
677|   if (sideEffects) out.sideEffects = sideEffects;
678|   if (interactions) out.interactions = interactions;
679|   if (foods) out.foods = foods;
680|   if (forms) out.forms = forms;
681|   if (dose) out.dose = dose;
682|   if (raw.inReview === true) out.inReview = true;
683|   if (raw.risk !== undefined) out.risk = raw.risk as SupplementRisk;
684|   if (raw.evidenceByUse !== undefined) {
685|     out.evidenceByUse = parseEvidenceByUse(raw.evidenceByUse, at);
686|     const best = bestUseLevel(out.evidenceByUse);
687|     if (out.evidence !== best) fail(`${at}.evidence`, `must be the best level of its evidenceByUse ('${best}'), the owner's rule «el nivel de mejor uso»`);
688|   }
689|   if (raw.upperLimit !== undefined) out.upperLimit = parseUpperLimit(raw.upperLimit, at);
690|   if (raw.pregnancy !== undefined) out.pregnancy = parsePregnancy(raw.pregnancy, at);
691|   return out;
692| }
693| 
694| /**
695|  * Validates a whole supplement list (strictly) and returns it typed. Throws
696|  * SupplementValidationError at the first problem: wrong shape or length, an unknown enum value,
697|  * a source that is not https on an official domain, a repeated id, `reviewed` not false, or text
698|  * with a dose, a promise or a brand name.
699|  */
700| export function parseSupplements(raw: unknown): Supplement[] {
701|   if (!Array.isArray(raw)) return fail('supplements', 'must be an array');
702|   const seen = new Set<string>();
703|   return raw.map((r, i) => {
704|     const s = parseOne(r, i);
705|     if (seen.has(s.id)) fail(`supplements[${i}].id`, `duplicate id "${s.id}"`);
706|     seen.add(s.id);
707|     return s;
708|   });
709| }
710| 
711| /** Lowercase, no accents, single spaces — so "Vitamina Ñ" and "vitamina n" both find "vitamina". */
712| function norm(s: string): string {
713|   return s
714|     .normalize('NFD')
715|     .replace(/[̀-ͯ]/g, '')
716|     .toLowerCase()
717|     .replace(/[^a-z0-9 ]+/g, ' ')
718|     .replace(/\s+/g, ' ')
719|     .trim();
720| }
721| 
722| /**
723|  * Approved visible names that differ from the stored one, by id (Marcos's approved annex, 27 Nov 2026): «ZMA» is a brand-like
724|  * label, so the screens show the generic composition. The stored name stays (the record, the ids and the amounts do not change)
725|  * and still takes part in the search, so «ZMA» finds it.
726|  */
727| export const DISPLAY_NAME_OVERRIDES: Readonly<Record<string, { es: string; en: string }>> = {
728|   zma: { es: 'Zinc, magnesio y vitamina B6', en: 'Zinc, magnesium and vitamin B6' },
729| };
730| 
731| /** The name the screens show (and read aloud) for an entry. */
732| export function supplementName(s: Pick<Supplement, 'id' | 'name'>, locale: 'es' | 'en'): string {
733|   return DISPLAY_NAME_OVERRIDES[s.id]?.[locale] ?? s.name[locale];
734| }
735| 
736| /**
737|  * Local words people type that the entries do not carry (audit point 40), each mapped to the search words it stands for. A query
738|  * word matches when it, or one of its synonyms, matches. Kept here, not in `aka` (content shown on the entry). Never a synonym
739|  * for «quemar grasa» or any promise: `FORBIDDEN` rules out those words.
740|  */
741| export const SEARCH_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
742|   batida: ['proteina', 'protein', 'whey'],
743|   batidas: ['proteina', 'protein', 'whey'],
744|   batido: ['proteina', 'protein', 'whey'],
745|   batidos: ['proteina', 'protein', 'whey'],
746|   licuado: ['proteina', 'protein', 'whey'],
747|   licuados: ['proteina', 'protein', 'whey'],
748|   merengada: ['proteina', 'protein', 'whey'],
749|   shake: ['proteina', 'protein', 'whey'],
750|   shakes: ['proteina', 'protein', 'whey'],
751|   preentreno: ['entreno', 'workout'],
752|   preworkout: ['entreno', 'workout'],
753| };
754| 
755| /**
756|  * Finds supplements by name, other names, or what they are used for, with no accents or case.
757|  * Every word of the query (or one of its SEARCH_SYNONYMS) must appear. `category` null/undefined = all. Name matches come first.
758|  */
759| export function searchSupplements(
760|   list: readonly Supplement[],
761|   query: string,
762|   category: SupplementCategory | null | undefined,
763|   locale: 'es' | 'en',
764| ): Supplement[] {
765|   const words = norm(query).split(' ').filter(Boolean);
766|   const pool = category ? list.filter((s) => s.category === category) : list.slice();
767|   const sortKey = (s: Supplement) => norm(supplementName(s, locale));
768|   if (words.length === 0) {
769|     return pool.sort((a, b) => sortKey(a).localeCompare(sortKey(b), locale));
770|   }
771|   const scored: { s: Supplement; score: number }[] = [];
772|   for (const s of pool) {
773|     const names = norm([s.name[locale], supplementName(s, locale), ...(s.aka ?? []), ...(s.akaEn ?? [])].join(' '));
774|     const other = norm(
775|       [s.name[locale === 'es' ? 'en' : 'es'], s.what[locale], ...s.usedFor[locale]].join(' '),
776|     );
777|     let score = 0;
778|     let ok = true;
779|     const nameWords = names.split(' ');
780|     for (const w of words) {
781|       const alts = [w, ...(SEARCH_SYNONYMS[w] ?? [])];
782|       if (alts.some((a) => nameWords.some((n) => n.startsWith(a)))) score += 10;
783|       else if (alts.some((a) => names.includes(a))) score += 6;
784|       else if (alts.some((a) => other.includes(a))) score += 1;
785|       else {
786|         ok = false;
787|         break;
788|       }
789|     }
790|     if (ok) scored.push({ s, score });
791|   }
792|   scored.sort((a, b) => b.score - a.score || sortKey(a.s).localeCompare(sortKey(b.s), locale));
793|   return scored.map((x) => x.s);
794| }
795| 
796| /** Splits a list into the ordinary entries and the risk-flagged ones (point 30: «Evita»), keeping the order of each. */
797| export function partitionByRisk<T extends Pick<Supplement, 'risk'>>(list: readonly T[]): { normal: T[]; avoid: T[] } {
798|   const normal: T[] = [];
799|   const avoid: T[] = [];
800|   for (const s of list) (s.risk ? avoid : normal).push(s);
801|   return { normal, avoid };
802| }
803| 
804| /** Entries per category, without the risk-flagged ones (the catalog tiles count only the ordinary list). */
805| export function categoryCounts(list: readonly Pick<Supplement, 'category' | 'risk'>[]): Record<SupplementCategory, number> {
806|   const out = Object.fromEntries(SUPPLEMENT_CATEGORIES.map((c) => [c, 0])) as Record<SupplementCategory, number>;
807|   for (const s of list) if (!s.risk) out[s.category] += 1;
808|   return out;
809| }
810| 
811| /**
812|  * «Relacionados» of an entry (point 43): up to `max` other entries of the same category, never a risk-flagged one, strongest
813|  * evidence first, then by name. A risk-flagged entry gets none (nothing should look like an alternative to it).
814|  */
815| export function relatedSupplements(list: readonly Supplement[], s: Supplement, locale: 'es' | 'en', max = 4): Supplement[] {
816|   if (s.risk) return [];
817|   const rank = (e: Supplement) => SUPPLEMENT_EVIDENCE.indexOf(e.evidence);
818|   return list
819|     .filter((e) => e.id !== s.id && e.category === s.category && !e.risk)
820|     .sort((a, b) => rank(a) - rank(b) || norm(supplementName(a, locale)).localeCompare(norm(supplementName(b, locale)), locale))
821|     .slice(0, max);
822| }
823| 
824| /** Evidence levels the featured block may show: the app's own «fuerte» and «moderada», nothing weaker. */
825| export const FEATURED_MIN_EVIDENCE: readonly SupplementEvidence[] = ['fuerte', 'moderada'];
826| 
827| /**
828|  * «Lo más usado al entrenar» (point 39): the configured ids in their order, as entries. An id that is missing from the catalog,
829|  * risk-flagged, or whose evidence is below «moderada» is left out, so a data change can never promote a weak entry.
830|  */
831| export function resolveFeatured(ids: readonly string[], byId: (id: string) => Supplement | undefined): Supplement[] {
832|   const out: Supplement[] = [];
833|   for (const id of ids) {
834|     const s = byId(id);
835|     if (s && !s.risk && FEATURED_MIN_EVIDENCE.includes(s.evidence) && !out.includes(s)) out.push(s);
836|   }
837|   return out;
838| }
839| 
840| /** Keeps only the entries of one evidence level; `null` keeps all (point 39). */
841| export function filterByEvidence<T extends Pick<Supplement, 'evidence'>>(list: readonly T[], level: SupplementEvidence | null | undefined): T[] {
842|   return level ? list.filter((s) => s.evidence === level) : list.slice();
843| }
844| 
845| /**
846|  * The list order the owner chose (DM-07 A, 8 Dec 2026): the entries with a level the screens name («fuerte», «moderada»)
847|  * first, then every other entry under a neutral «Otras fichas» separator. Both keep the order they came in (stable). Nothing
848|  * is hidden or dropped, and no negative words are shown for the second group.
849|  */
850| export function splitByShownEvidence<T extends Pick<Supplement, 'evidence'>>(list: readonly T[]): { shown: T[]; other: T[] } {
851|   const shown: T[] = [];
852|   const other: T[] = [];
853|   for (const s of list) (shownEvidence(s.evidence) ? shown : other).push(s);
854|   return { shown, other };
855| }
856| 
857| /** Strongest evidence first; entries of the same level keep the order they came in (stable), which is already by name or by relevance. */
858| export function sortByEvidence<T extends Pick<Supplement, 'evidence'>>(list: readonly T[]): T[] {
859|   const rank = (e: SupplementEvidence) => SUPPLEMENT_EVIDENCE.indexOf(e);
860|   return list.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s.evidence) - rank(b.s.evidence) || a.i - b.i).map((x) => x.s);
861| }
```

### FILE: src/lib/supplementsTaking.ts (commit 3492f0a8)
```ts
  1| import { kvGet, kvSet } from '../db/repo';
  2| import { getActiveAppUserId } from './accountState';
  3| 
  4| /**
  5|  * «Mis suplementos» (audit point 44): the supplements a person says they take, and an optional daily reminder. HEALTH DATA THAT
  6|  * STAYS ON THIS PHONE: one kv row per profile owner (`suppTaking.v1:<owner id>`, like the exercise favourites), never sent to the
  7|  * server, the coach or the AI; it travels only in the person's own backup file, and «Borrar todos mis datos» removes it.
  8|  * With no profile owner (web, or the secure storage is unavailable) nothing can be stored: `read` returns null and writes throw.
  9|  */
 10| 
 11| export const SUPPLEMENTS_TAKING_KEY_PREFIX = 'suppTaking.v1:';
 12| export const MAX_TAKING = 60;
 13| export const SUPPLEMENT_ID_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;
 14| 
 15| export type SupplementReminder = { enabled: boolean; hour: number; minute: number };
 16| export type SupplementsTaking = { ids: string[]; reminder: SupplementReminder };
 17| 
 18| export const DEFAULT_SUPPLEMENT_REMINDER: SupplementReminder = { enabled: false, hour: 9, minute: 0 };
 19| 
 20| /**
 21|  * The risk-flagged entries of the catalog (`risk` set: high risk or banned in sport; the «Evita» list of partitionByRisk). Owner's
 22|  * decision (7 Dec 2026, option A): they cannot be marked «Lo tomo», added to «Mis suplementos» or reminded. Their sheet stays
 23|  * readable with its warning. A list saved before this keeps them (nothing of the person's is deleted): they are shown with
 24|  * the warning, never counted for the reminder, and can be removed. Kept here as ids so the reminder planner does not load the
 25|  * whole catalog; supplementsTaking.test.ts checks it is exactly the catalog's risk-flagged set.
 26|  */
 27| export const RISK_FLAGGED_SUPPLEMENT_IDS: ReadonlySet<string> = new Set(['dmaa', 'ephedra', 'sarms', 'yohimbe']);
 28| 
 29| /** Whether an entry may be added to the list (and reminded): never a risk-flagged one. */
 30| export function canAddToSupplementList(id: string): boolean {
 31|   return !RISK_FLAGGED_SUPPLEMENT_IDS.has(id);
 32| }
 33| 
 34| const isInt = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
 35| 
 36| /** Anything stored (or restored from a file) becomes a valid value: unknown shapes give the empty state, never an error. */
 37| export function sanitizeTaking(raw: unknown): SupplementsTaking {
 38|   const out: SupplementsTaking = { ids: [], reminder: { ...DEFAULT_SUPPLEMENT_REMINDER } };
 39|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
 40|   const r = raw as Record<string, unknown>;
 41|   if (Array.isArray(r.ids)) {
 42|     out.ids = [...new Set(r.ids.filter((id): id is string => typeof id === 'string' && SUPPLEMENT_ID_RE.test(id)))].slice(0, MAX_TAKING);
 43|   }
 44|   const rem = r.reminder as Record<string, unknown> | undefined;
 45|   if (rem && typeof rem === 'object' && isInt(rem.hour, 0, 23) && isInt(rem.minute, 0, 59)) {
 46|     out.reminder = { enabled: rem.enabled === true, hour: rem.hour, minute: rem.minute };
 47|   }
 48|   return out;
 49| }
 50| 
 51| let writes: Promise<unknown> = Promise.resolve();
 52| 
 53| /** The active profile's list and reminder, or null when this phone has no profile owner. Re-checks the owner after the read. */
 54| export async function readSupplementsTaking(): Promise<SupplementsTaking | null> {
 55|   const owner = await getActiveAppUserId();
 56|   if (!owner) return null;
 57|   const value = sanitizeTaking(await kvGet<unknown>(SUPPLEMENTS_TAKING_KEY_PREFIX + owner));
 58|   // The profile can change during the read: never show the previous profile's list.
 59|   return (await getActiveAppUserId()) === owner ? value : null;
 60| }
 61| 
 62| async function mutate(change: (current: SupplementsTaking) => SupplementsTaking): Promise<SupplementsTaking> {
 63|   const owner = await getActiveAppUserId();
 64|   if (!owner) throw new Error('Supplements list unavailable');
 65|   const op = writes.then(async () => {
 66|     const before = sanitizeTaking(await kvGet<unknown>(SUPPLEMENTS_TAKING_KEY_PREFIX + owner));
 67|     if ((await getActiveAppUserId()) !== owner) throw new Error('Supplements profile changed');
 68|     const next = sanitizeTaking(change(before));
 69|     await kvSet(SUPPLEMENTS_TAKING_KEY_PREFIX + owner, next);
 70|     return next;
 71|   });
 72|   writes = op.catch(() => undefined);
 73|   return op;
 74| }
 75| 
 76| /** Marks or unmarks «Lo tomo». Returns the new state. A risk-flagged entry can be removed but never added. */
 77| export function setSupplementTaking(id: string, taking: boolean): Promise<SupplementsTaking> {
 78|   if (!SUPPLEMENT_ID_RE.test(id)) return Promise.reject(new Error('Invalid supplement id'));
 79|   if (taking && !canAddToSupplementList(id)) return Promise.reject(new Error('Risk-flagged supplement cannot be added'));
 80|   return mutate((cur) => {
 81|     const ids = taking ? [...new Set([...cur.ids, id])] : cur.ids.filter((x) => x !== id);
 82|     if (ids.length > MAX_TAKING) throw new Error('Supplements list capacity reached');
 83|     return { ...cur, ids };
 84|   });
 85| }
 86| 
 87| /** Saves the daily reminder (time and on/off). */
 88| export function setSupplementReminder(reminder: SupplementReminder): Promise<SupplementsTaking> {
 89|   return mutate((cur) => ({ ...cur, reminder }));
 90| }
 91| 
 92| /**
 93|  * When the daily reminder should go off, or null: only with the reminder on AND at least one supplement marked that is not
 94|  * risk-flagged (a kept, older risk-flagged item never makes it sound), and only for the active profile. Read by the reminder planner (src/lib/notifications.ts), which applies the quiet hours and days.
 95|  */
 96| export async function supplementReminderTime(): Promise<{ hour: number; minute: number } | null> {
 97|   const taking = await readSupplementsTaking();
 98|   if (!taking || !taking.reminder.enabled || !taking.ids.some(canAddToSupplementList)) return null;
 99|   return { hour: taking.reminder.hour, minute: taking.reminder.minute };
100| }
101| 
102| /**
103|  * The plain text a person can share with their doctor through the phone's share sheet. Names only, from the catalog: no amounts
104|  * (the app gives none for a person), nothing about the body, and the app's own notice at the end.
105|  */
106| export function supplementsShareText(
107|   names: readonly string[],
108|   strings: { title: string; intro: string; dateLabel: string; coachLine: string; notice: string },
109|   date: string,
110| ): string {
111|   return [
112|     strings.title,
113|     `${strings.dateLabel}: ${date}`,
114|     '',
115|     strings.intro,
116|     ...names.map((n) => `• ${n}`),
117|     '',
118|     strings.coachLine,
119|     strings.notice,
120|   ].join('\n');
121| }
```

### FILE: src/lib/useSupplementsTaking.ts (commit b6e431b5)
```ts
 1| import { useCallback, useEffect, useRef, useState } from 'react';
 2| import { useTranslation } from 'react-i18next';
 3| 
 4| import { useApp } from '../store/app';
 5| import { applyReminders, reminderTexts } from './notifications';
 6| import {
 7|   readSupplementsTaking,
 8|   setSupplementReminder,
 9|   setSupplementTaking,
10|   type SupplementReminder,
11|   type SupplementsTaking,
12| } from './supplementsTaking';
13| 
14| /** `null` while it loads, `'unavailable'` with no profile owner on this phone (nothing can be saved), else the person's list. */
15| export type TakingState = SupplementsTaking | 'unavailable' | null;
16| 
17| /**
18|  * «Mis suplementos» for a screen (point 44): the active profile's list and reminder, with the changes that save it and plan the
19|  * daily reminder again (the plan changes when the list becomes empty or the reminder is edited). A failed read is «unavailable».
20|  */
21| export function useSupplementsTaking() {
22|   const { t } = useTranslation();
23|   const [state, setState] = useState<TakingState>(null);
24|   const alive = useRef(true);
25|   useEffect(() => {
26|     alive.current = true;
27|     return () => {
28|       alive.current = false;
29|     };
30|   }, []);
31| 
32|   const reload = useCallback(async () => {
33|     const value = await readSupplementsTaking().catch(() => null);
34|     if (alive.current) setState(value ?? 'unavailable');
35|   }, []);
36|   useEffect(() => {
37|     void reload();
38|   }, [reload]);
39| 
40|   const replan = useCallback(() => {
41|     applyReminders(useApp.getState().reminders, reminderTexts(t)).catch((e) => console.warn('Reminders', e));
42|   }, [t]);
43| 
44|   const setTaking = useCallback(
45|     async (id: string, taking: boolean) => {
46|       try {
47|         const next = await setSupplementTaking(id, taking);
48|         if (alive.current) setState(next);
49|         replan();
50|       } catch (e) {
51|         console.warn('Supplements list', e);
52|         await reload();
53|       }
54|     },
55|     [reload, replan],
56|   );
57| 
58|   const setReminder = useCallback(
59|     async (reminder: SupplementReminder) => {
60|       try {
61|         const next = await setSupplementReminder(reminder);
62|         if (alive.current) setState(next);
63|         replan();
64|       } catch (e) {
65|         console.warn('Supplements reminder', e);
66|         await reload();
67|       }
68|     },
69|     [reload, replan],
70|   );
71| 
72|   return { state, reload, setTaking, setReminder };
73| }
```

### FILE: src/data/supplements/batch-01.json [SOLO 2 ENTRADAS DE MUESTRA de ~512; numeración de líneas = de esta muestra] (commit 7d561156)
```json
  1| [
  2|   {
  3|     "id": "whey-protein",
  4|     "name": {
  5|       "es": "Proteína de suero de leche (whey)",
  6|       "en": "Whey protein"
  7|     },
  8|     "aka": [
  9|       "whey",
 10|       "proteína de suero",
 11|       "suero de leche"
 12|     ],
 13|     "akaEn": [
 14|       "whey",
 15|       "whey protein",
 16|       "milk whey"
 17|     ],
 18|     "category": "proteinas",
 19|     "what": {
 20|       "es": "Proteína que sale del suero, el líquido que queda cuando la leche se separa al hacer queso. Se vende sobre todo en polvo.",
 21|       "en": "Protein taken from whey, the liquid left when milk separates during cheese making. It is sold mostly as a powder."
 22|     },
 23|     "usedFor": {
 24|       "es": [
 25|         "Sumar proteína a lo que comes",
 26|         "Apoyar la masa muscular junto con ejercicio de fuerza"
 27|       ],
 28|       "en": [
 29|         "Adding protein to your diet",
 30|         "Supporting muscle mass together with resistance exercise"
 31|       ]
 32|     },
 33|     "evidence": "moderada",
 34|     "evidenceNote": {
 35|       "es": "MedlinePlus la califica como posiblemente eficaz contra la pérdida de músculo y fuerza por la edad, junto con ejercicio de fuerza.",
 36|       "en": "MedlinePlus rates it as possibly effective for age-related loss of muscle and strength, together with resistance exercise."
 37|     },
 38|     "cautions": {
 39|       "es": [
 40|         "Evítala si eres alérgico a la leche de vaca.",
 41|         "En cantidades altas puede causar gases, hinchazón, náuseas, acné o dolor de cabeza.",
 42|         "Puede reducir la absorción de algunos medicamentos, como ciertos antibióticos, la levodopa y los bisfosfonatos.",
 43|         "Si tomas medicamentos, estás embarazada o dando pecho, consulta con tu médico."
 44|       ],
 45|       "en": [
 46|         "Avoid it if you are allergic to cow's milk.",
 47|         "In large amounts it can cause gas, bloating, nausea, acne or headache.",
 48|         "It may reduce the absorption of some medicines, such as certain antibiotics, levodopa and bisphosphonates.",
 49|         "If you take medicines, are pregnant or are breastfeeding, talk with your doctor."
 50|       ]
 51|     },
 52|     "sources": [
 53|       {
 54|         "name": "MedlinePlus: Whey Protein",
 55|         "url": "https://medlineplus.gov/druginfo/natural/833.html"
 56|       },
 57|       {
 58|         "name": "Etiqueta del fabricante",
 59|         "url": "https://dsld.od.nih.gov/search/Whey%20protein/c29ydD1tYXRjaC8=",
 60|         "kind": "fabricante"
 61|       }
 62|     ],
 63|     "dose": {
 64|       "kind": "studied",
 65|       "text": {
 66|         "es": "Adultos: según la fuente, se han usado hasta 30 gramos al día por hasta 6 meses.",
 67|         "en": "Adults: according to the source, studies have used up to 30 grams a day for up to 6 months."
 68|       },
 69|       "source": "https://medlineplus.gov/druginfo/natural/833.html"
 70|     },
 71|     "inReview": true,
 72|     "evidenceByUse": [
 73|       {
 74|         "use": {
 75|           "es": "Aporte de proteína con entrenamiento de fuerza",
 76|           "en": "Adding protein during resistance training"
 77|         },
 78|         "level": "moderada",
 79|         "note": {
 80|           "es": "La respuesta depende del entrenamiento y de la proteína total que ya se consume.",
 81|           "en": "Effects depend on training and total baseline protein intake."
 82|         },
 83|         "source": {
 84|           "name": "Miller et al., 2014 · PubMed 24724774",
 85|           "url": "https://pubmed.ncbi.nlm.nih.gov/24724774/"
 86|         }
 87|       }
 88|     ],
 89|     "upperLimit": {
 90|       "status": "not-applicable",
 91|       "source": {
 92|         "name": "NASEM: Dietary Reference Intakes summary tables (NCBI Bookshelf)",
 93|         "url": "https://www.ncbi.nlm.nih.gov/books/NBK545442/"
 94|       }
 95|     },
 96|     "reviewed": false,
 97|     "howToTake": {
 98|       "es": "Se toma por vía oral como suplemento de proteína. El fabricante indica tomarlo con un vaso de agua, o como te indique tu profesional de salud.",
 99|       "en": "Taken by mouth as a protein supplement. The manufacturer says to take it with a glass of water, or as your health professional directs."
100|     },
101|     "sideEffects": {
102|       "es": [
103|         "Más evacuaciones, hinchazón o gases",
104|         "Náuseas, acné o dolor de cabeza",
105|         "Sed, poco apetito o cansancio"
106|       ],
107|       "en": [
108|         "More bowel movements, bloating or gas",
109|         "Nausea, acne or headache",
110|         "Thirst, reduced appetite or tiredness"
111|       ]
112|     },
113|     "interactions": {
114|       "es": [
115|         "Puede reducir la absorción de la levodopa; no la tomes al mismo tiempo",
116|         "Puede reducir el efecto de algunos antibióticos y de los bisfosfonatos",
117|         "Evítala si eres alérgico a la leche de vaca"
118|       ],
119|       "en": [
120|         "May reduce how much levodopa is absorbed; do not take them at the same time",
121|         "May reduce the effect of some antibiotics and of bisphosphonates",
122|         "Avoid it if you are allergic to cow's milk"
123|       ]
124|     },
125|     "foods": {
126|       "es": "Se obtiene del suero: la parte acuosa de la leche que se separa de la cuajada al hacer queso.",
127|       "en": "It comes from whey: the watery part of milk that separates from the curds when cheese is made."
128|     },
129|     "forms": {
130|       "es": "Polvo, en tipos como aislado, concentrado e hidrolizado.",
131|       "en": "Powder, in types such as isolate, concentrate and hydrolyzed."
132|     }
133|   },
134|   {
135|     "id": "creatine",
136|     "name": {
137|       "es": "Creatina monohidrato",
138|       "en": "Creatine monohydrate"
139|     },
140|     "aka": [
141|       "creatina",
142|       "creatine"
143|     ],
144|     "akaEn": [
145|       "creatine"
146|     ],
147|     "category": "rendimiento",
148|     "what": {
149|       "es": "Sustancia que el cuerpo produce y que también está en la carne roja y los mariscos. Casi toda se guarda en los músculos, donde ayuda a producir energía.",
150|       "en": "A substance the body makes and that is also found in red meat and seafood. Most of it is stored in muscle, where it helps produce energy."
151|     },
152|     "usedFor": {
153|       "es": [
154|         "Mejorar el rendimiento en el ejercicio",
155|         "Apoyar la fuerza y la masa muscular"
156|       ],
157|       "en": [
158|         "Improving exercise performance",
159|         "Supporting strength and muscle mass"
160|       ]
161|     },
162|     "evidence": "fuerte",
163|     "evidenceNote": {
164|       "es": "MedlinePlus la califica como posiblemente eficaz para el rendimiento deportivo y la fuerza muscular.",
165|       "en": "MedlinePlus rates it as possibly effective for athletic performance and muscle strength."
166|     },
167|     "cautions": {
168|       "es": [
169|         "Puede causar deshidratación, malestar de estómago o calambres.",
170|         "Puede empeorar la manía en el trastorno bipolar y la enfermedad del riñón.",
171|         "La cafeína podría reducir su efecto en el rendimiento.",
172|         "Si tomas medicamentos, estás embarazada o dando pecho, consulta con tu médico."
173|       ],
174|       "en": [
175|         "It can cause dehydration, stomach upset or cramps.",
176|         "It might worsen mania in bipolar disorder and kidney disease.",
177|         "Caffeine might reduce its effect on performance.",
178|         "If you take medicines, are pregnant or are breastfeeding, talk with your doctor."
179|       ]
180|     },
181|     "sources": [
182|       {
183|         "name": "MedlinePlus: Creatine",
184|         "url": "https://medlineplus.gov/druginfo/natural/873.html"
185|       },
186|       {
187|         "name": "Etiqueta del fabricante",
188|         "url": "https://dsld.od.nih.gov/search/Creatine%20monohydrate/c29ydD1tYXRjaC8=",
189|         "kind": "fabricante"
190|       }
191|     ],
192|     "dose": {
193|       "kind": "studied",
194|       "text": {
195|         "es": "Adultos: según la fuente, se han usado una dosis de carga de hasta 20 gramos al día por hasta 7 días.",
196|         "en": "Adults: according to the source, studies have used a loading dose of up to 20 grams a day for up to 7 days."
197|       },
198|       "source": "https://medlineplus.gov/druginfo/natural/873.html"
199|     },
200|     "evidenceByUse": [
201|       {
202|         "use": {
203|           "es": "Fuerza y potencia",
204|           "en": "Strength and power"
205|         },
206|         "level": "fuerte",
207|         "note": {
208|           "es": "La evidencia más sólida corresponde al monohidrato y a esfuerzos intensos repetidos.",
209|           "en": "Evidence is strongest for monohydrate and repeated high-intensity work."
210|         },
211|         "source": {
212|           "name": "Kreider et al., 2017 · PubMed 28615996",
213|           "url": "https://pubmed.ncbi.nlm.nih.gov/28615996/"
214|         }
215|       },
216|       {
217|         "use": {
218|           "es": "Masa muscular con entrenamiento de fuerza",
219|           "en": "Muscle mass with resistance training"
220|         },
221|         "level": "fuerte",
222|         "note": {
223|           "es": "El respaldo es para monohidrato junto con entrenamiento, no para creatina sola.",
224|           "en": "Evidence supports monohydrate combined with training, not creatine alone."
225|         },
226|         "source": {
227|           "name": "Kreider et al., 2017 · PubMed 28615996",
228|           "url": "https://pubmed.ncbi.nlm.nih.gov/28615996/"
229|         }
230|       }
231|     ],
232|     "upperLimit": {
233|       "status": "not-verified",
234|       "source": {
235|         "name": "NIH ODS: Dietary Supplements for Exercise and Athletic Performance (health professionals)",
236|         "url": "https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/"
237|       }
238|     },
239|     "reviewed": false,
240|     "howToTake": {
241|       "es": "Se toma por vía oral, con una fase inicial de carga seguida de una fase de mantenimiento. El fabricante indica tomarlo con un vaso de agua, o como te indique tu profesional de salud.",
242|       "en": "Taken by mouth, with an initial loading phase followed by a maintenance phase. The manufacturer says to take it with a glass of water, or as your health professional directs."
243|     },
244|     "sideEffects": {
245|       "es": [
246|         "Deshidratación, malestar de estómago o calambres musculares",
247|         "Puede empeorar la enfermedad del riñón en quien ya la tiene"
248|       ],
249|       "en": [
250|         "Dehydration, stomach upset or muscle cramps",
251|         "May worsen kidney disease in people who already have it"
252|       ]
253|     },
254|     "interactions": {
255|       "es": [
256|         "No se sabe si interactúa con medicamentos; pregunta a tu médico si tomas alguno",
257|         "La cafeína junto con la creatina puede empeorar síntomas de la enfermedad de Parkinson"
258|       ],
259|       "en": [
260|         "It is not known whether it interacts with medicines; ask your doctor if you take any",
261|         "Caffeine together with creatine may worsen symptoms of Parkinson disease"
262|       ]
263|     },
264|     "foods": {
265|       "es": "Se encuentra de forma natural en la carne roja y los mariscos.",
266|       "en": "It is found naturally in red meat and seafood."
267|     },
268|     "forms": {
269|       "es": "Se vende en cápsulas y en polvo, y está en muchos suplementos deportivos.",
270|       "en": "Sold as capsules and powder, and found in many sports supplements."
271|     }
272|   }
273| ]
```

## Pruebas existentes (solo nombres, sin contenido)
- src/__tests__/screens/supplement.test.tsx
- src/__tests__/screens/supplements.test.tsx
- src/lib/__tests__/supplementCatalog.test.ts
- src/lib/__tests__/supplementDisplay.test.ts
- src/lib/__tests__/supplementWording.test.ts
- src/lib/__tests__/supplements.test.ts
- src/lib/__tests__/supplementsFeatured.test.ts
- src/lib/__tests__/supplementsTaking.test.ts

